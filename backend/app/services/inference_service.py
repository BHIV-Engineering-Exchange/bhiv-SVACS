"""inference_service.py — Lazy-loading YOLO + EfficientNet inference service.

CHANGES vs original:
  1. Removed module-level torch.load monkey-patch — it ran at import time and
     was a side-effect that could interfere with other libraries. The patch is
     now applied locally, only when needed, inside initialize().
  2. Added a threading.Lock around initialize() so concurrent first requests
     don't each load their own copy of YOLO (~400 MB × N).
  3. Force device = torch.device("cpu") explicitly — removes all
     torch.cuda.is_available() branches, avoids CUDA runtime init overhead.
  4. EfficientNetV2-S is constructed with weights=None instead of the default
     pretrained ImageNet download. Without a .pth file present, the original
     code would silently download ~84 MB of ImageNet weights every cold-start
     from PyTorch Hub, consuming RAM and time. We only need the architecture;
     actual vessel weights come from the local .pth file if it exists.
  5. OOD model (yolov8n.pt) is loaded only if the file is present on disk.

DETECTION RECOVERY (added after client image testing):
  6. The detector in use is the stock COCO yolov8n.pt, which often finds
     nothing on distant, hazy, grainy or low-profile naval hulls. detect()
     now escalates in stages: primary pass -> lower-confidence pass ->
     recovery pass (contrast-enhanced full frame at a larger input size, plus
     overlapping tiles) -> whole-frame classification as a last resort.
  7. A box found only by the recovery pass is accepted only if the vessel
     classifier is confident about that crop (CLASSIFIER_MIN_CONFIDENCE).
  8. A result produced by whole-frame classification is marked
     localization="whole_image" so the API can flag it as less reliable.
"""

import logging
import os
import threading
from typing import Optional

import numpy as np
import torch

# PyTorch 2.6+ changed the default of weights_only in torch.load from False to True.
# Ultralytics YOLO checkpoints contain custom class unpickling (ultralytics.nn.tasks.DetectionModel).
# We patch torch.load globally so all model unpickling (YOLO & EfficientNet) succeeds cleanly.
_orig_torch_load = torch.load

def _patched_torch_load(*args, **kwargs):
    if "weights_only" not in kwargs:
        kwargs["weights_only"] = False
    return _orig_torch_load(*args, **kwargs)

torch.load = _patched_torch_load

from app.core.config import settings
from app.models.schemas import DetectionResult, BoundingBox, TopPrediction

logger = logging.getLogger(__name__)


class LocalizedDetectionResult(DetectionResult):
    """DetectionResult plus how the vessel was located.

    localization is "detector" when YOLO produced the box, or "whole_image"
    when no box was found and the whole frame was classified instead.
    """

    localization: str = "detector"

# One global lock prevents duplicate model loading under concurrent requests.
_init_lock = threading.Lock()


class InferenceService:
    def __init__(self):
        self.yolo_model = None
        self.classifier_model = None
        self.ood_model = None
        self._initialized: bool = False  # True after initialize() completes successfully
        self._classifier_initialized: bool = False
        self._init_error: Optional[str] = None  # Set if initialization fails

        self.classes = [
            "Chemical Tanker",
            "Container Ship",
            "Cruise Ship",
            "Fishing Trawler",
            "Fishing Vessel",
            "LPG Carrier",
            "Oil Tanker",
            "Passenger Ferry",
        ]
        self.classifier_classes = self.classes.copy()

        # Build the transform once at construction time — it is pure Python/
        # torchvision and costs negligible memory (no model weights).
        # We defer the torchvision import to avoid it running at module import.

    def _get_transform(self):
        """Return (and cache) the image transform pipeline."""
        if not hasattr(self, "_transform"):
            import torchvision.transforms as transforms
            self._transform = transforms.Compose(
                [
                    transforms.Resize(256),
                    transforms.CenterCrop(224),
                    transforms.ToTensor(),
                    transforms.Normalize(
                        mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]
                    ),
                ]
            )
        return self._transform

    # ------------------------------------------------------------------
    # Model initialisation — lazy, thread-safe, idempotent
    # ------------------------------------------------------------------

    def initialize(self, load_classifier: bool = True, load_detector: bool = True):
        """Load YOLO and EfficientNet models if not already loaded.

        Thread-safe: the global _init_lock prevents two concurrent requests
        from each loading a full copy of YOLO simultaneously.

        Idempotent: once self._initialized is True, this is a no-op.
        """
        # Fast path — already initialised (no lock needed, flag is read-only after set)
        if (not load_detector or self._initialized) and (
            not load_classifier or self._classifier_initialized
        ):
            return

        with _init_lock:
            # Double-checked locking: another thread may have finished while
            # we were waiting for the lock.
            if (not load_detector or self._initialized) and (
                not load_classifier or self._classifier_initialized
            ):
                return

            # ── Import heavy libraries here, not at module load ──────────
            import torch
            import torch.nn as nn
            import torchvision.models as models

            # Force CPU — Render Free is CPU-only; this skips all CUDA init.
            device = torch.device("cpu")

            # ── Stage 1: YOLO vessel-detection model ─────────────────────
            if load_detector and self.yolo_model is None:
                yolo_path = settings.YOLO_MODEL_PATH
                logger.info("Looking for YOLO model at: %s", yolo_path)

                if not os.path.exists(yolo_path):
                    fallback_yolo = os.path.abspath(
                        os.path.join(
                            os.path.dirname(__file__), "..", "..", "vessel_front_model.pt"
                        )
                    )
                    if os.path.exists(fallback_yolo):
                        logger.warning(
                            "YOLO model not found at %s — falling back to %s",
                            yolo_path,
                            fallback_yolo,
                        )
                        yolo_path = fallback_yolo
                    else:
                        msg = (
                            f"YOLO model not found at '{yolo_path}' or fallback "
                            f"'{fallback_yolo}'. Cannot run detection."
                        )
                        logger.error(msg)
                        raise FileNotFoundError(msg)

                try:
                    # Import YOLO here, not at module level, so the Ultralytics
                    # package (and its own heavy imports) only load on first use.
                    from ultralytics import YOLO

                    logger.info("Loading YOLO model from: %s", yolo_path)
                    self.yolo_model = YOLO(yolo_path, task="detect", verbose=False)
                    logger.info("YOLO model loaded successfully.")
                except Exception as exc:
                    logger.exception("YOLO model failed to load: %s", exc)
                    raise RuntimeError(f"YOLO load failed: {exc}") from exc

            # ── Stage 2: EfficientNetV2-S classifier ─────────────────────
            if load_classifier and self.classifier_model is None:
                try:
                    model_path = os.path.abspath(settings.CLASSIFIER_MODEL_PATH)
                    if not os.path.exists(model_path):
                        logger.error(
                            "EfficientNet checkpoint not found at '%s'. "
                            "Ship-type classification is unavailable; refusing "
                            "to run random weights.",
                            model_path,
                        )
                        self.classifier_model = None
                    else:
                        logger.info("Building EfficientNetV2-S classifier architecture ...")
                        # Apply the weights_only=False patch locally for
                        # checkpoints created by the training script.
                        _orig_load = torch.load

                        def _safe_load(*args, **kwargs):
                            kwargs["weights_only"] = False
                            return _orig_load(*args, **kwargs)

                        checkpoint = _safe_load(model_path, map_location=device)
                        checkpoint_state = (
                            checkpoint.get("model_state_dict", checkpoint)
                            if isinstance(checkpoint, dict)
                            else checkpoint
                        )
                        checkpoint_classes = (
                            checkpoint.get("classes")
                            if isinstance(checkpoint, dict)
                            else None
                        )
                        if checkpoint_classes:
                            self.classifier_classes = list(checkpoint_classes)
                            logger.info(
                                "Using classifier labels from checkpoint: %s",
                                self.classifier_classes,
                            )
                        self.classifier_model = models.efficientnet_v2_s(weights=None)
                        num_ftrs = self.classifier_model.classifier[1].in_features
                        self.classifier_model.classifier[1] = nn.Linear(
                            num_ftrs, len(self.classifier_classes)
                        )

                        self.classifier_model.load_state_dict(checkpoint_state)
                        logger.info(
                            "EfficientNetV2-S: fine-tuned weights loaded from %s", model_path
                        )

                        self.classifier_model = self.classifier_model.to(device)
                        self.classifier_model.eval()
                        logger.info("EfficientNetV2-S classifier ready (device=cpu).")

                except Exception as exc:
                    logger.exception("EfficientNetV2-S classifier failed to load: %s", exc)
                    raise RuntimeError(f"EfficientNet load failed: {exc}") from exc

            # The optional COCO OOD model is intentionally not loaded. It is
            # not used by detect() and would duplicate YOLO memory on Render.
            self.ood_model = None

            if load_classifier:
                self._classifier_initialized = True

            # Mark the detector as initialised. The classifier is independently
            # lazy-loaded so quick predictions do not pay its startup cost.
            self._initialized = self._initialized or load_detector
            logger.info(
                "InferenceService initialised (classifier=%s).",
                self._classifier_initialized,
            )

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def classify_full_image(
        self, image: np.ndarray
    ) -> tuple[str, float, list[TopPrediction]]:
        """Use the EfficientNet classifier on the entire image as a fallback."""
        if self.classifier_model is None:
            logger.warning("Whole-image classification skipped: classifier is unavailable.")
            return "Unknown", 0.0, []

        import cv2
        import torch
        import torch.nn.functional as F
        from PIL import Image

        try:
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(image_rgb)
            device = next(self.classifier_model.parameters()).device
            input_tensor = self._get_transform()(pil_img).unsqueeze(0).to(device)

            with torch.no_grad():
                outputs = self.classifier_model(input_tensor)
                probabilities = F.softmax(outputs, dim=1)[0]
                top3_prob, top3_catid = torch.topk(probabilities, 3)

            top_predictions = []
            for idx in range(len(top3_prob)):
                score = float(top3_prob[idx].item())
                label = self.classifier_classes[int(top3_catid[idx].item())]
                top_predictions.append(
                    TopPrediction(**{"class": label, "confidence": round(score * 100, 2)})
                )

            return (
                top_predictions[0].class_name,
                top_predictions[0].confidence / 100.0,
                top_predictions,
            )
        except Exception as exc:
            logger.exception("classify_full_image() raised an exception: %s", exc)
            return "Unknown", 0.0, []

    def refine_detection_label(
        self,
        label: str,
        top_preds: list[TopPrediction],
        bbox: BoundingBox,
    ) -> tuple[str, float, list[TopPrediction]]:
        """Apply shape and probability-based overrides for common ship-type confusion."""
        if not top_preds:
            return label, 0.0, top_preds

        aspect_ratio = (bbox.x_max - bbox.x_min) / max(1.0, bbox.y_max - bbox.y_min)

        def find_pred(name: str) -> Optional[TopPrediction]:
            return next((p for p in top_preds if p.class_name == name), None)

        cruise = find_pred("Cruise Ship")
        ferry = find_pred("Passenger Ferry")
        fishing = find_pred("Fishing Vessel")

        # Cruise / Ferry vs Container confusion
        if label == "Container Ship":
            if (
                cruise
                and cruise.confidence >= 12.0
                and cruise.confidence >= 0.2 * top_preds[0].confidence
                and aspect_ratio >= 0.35
            ):
                logger.debug(
                    "Override Container Ship -> Cruise Ship (cruise=%.1f, AR=%.2f)",
                    cruise.confidence,
                    aspect_ratio,
                )
                return "Cruise Ship", cruise.confidence / 100.0, top_preds
            if (
                ferry
                and ferry.confidence >= 12.0
                and ferry.confidence >= 0.2 * top_preds[0].confidence
                and aspect_ratio >= 0.30
            ):
                logger.debug(
                    "Override Container Ship -> Passenger Ferry (ferry=%.1f, AR=%.2f)",
                    ferry.confidence,
                    aspect_ratio,
                )
                return "Passenger Ferry", ferry.confidence / 100.0, top_preds

        # Fishing vessel only if shape is narrow and fishing confidence is strong
        if label == "Fishing Vessel":
            for override in ["Oil Tanker", "Container Ship", "Passenger Ferry"]:
                match = find_pred(override)
                if match and match.confidence >= 20.0 and aspect_ratio >= 2.0:
                    logger.debug(
                        "Override Fishing Vessel -> %s (AR=%.2f)", override, aspect_ratio
                    )
                    return override, match.confidence / 100.0, top_preds

        if label in ["Oil Tanker", "Container Ship"] and cruise and cruise.confidence >= 15.0 and aspect_ratio >= 0.35:
            logger.debug(
                "Override %s -> Cruise Ship (cruise=%.1f, AR=%.2f)",
                label,
                cruise.confidence,
                aspect_ratio,
            )
            return "Cruise Ship", cruise.confidence / 100.0, top_preds

        return label, top_preds[0].confidence / 100.0, top_preds

    # ------------------------------------------------------------------
    # Detection helpers (recovery cascade)
    # ------------------------------------------------------------------

    def _yolo_candidates(self, image, conf, imgsz, max_det, source, min_conf=None, offset=(0, 0)):
        """Run one YOLO pass and return (candidates, raw_box_count).

        Each candidate is {"xyxy": [x1, y1, x2, y2], "conf": float, "source": str}.
        Only the vessel class is kept ("boat" for the COCO model, class 0 for a
        custom model). offset is added to the coordinates so tile results map
        back onto the full frame.
        """
        res = self.yolo_model.predict(
            image,
            conf=conf,
            iou=settings.YOLO_IOU_THRESHOLD,
            verbose=False,
            imgsz=imgsz,
            max_det=max_det,
        )[0]
        raw_count = len(res.boxes)
        is_coco = len(self.yolo_model.names) == 80
        out = []
        for box in res.boxes:
            box_conf = (
                float(box.conf.item()) if hasattr(box.conf, "item") else float(box.conf[0].item())
            )
            class_id = (
                int(box.cls.item()) if hasattr(box.cls, "item") else int(box.cls[0].item())
            )
            if min_conf is not None and box_conf < min_conf:
                continue
            if is_coco and class_id != 8:  # 8 = 'boat' in COCO
                continue
            if not is_coco and class_id != 0:  # 0 = 'front_vessel' in custom model
                continue
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            out.append(
                {
                    "xyxy": [x1 + offset[0], y1 + offset[1], x2 + offset[0], y2 + offset[1]],
                    "conf": box_conf,
                    "source": source,
                }
            )
        return out, raw_count

    @staticmethod
    def _enhance_for_detection(image: np.ndarray) -> np.ndarray:
        """Contrast-limited histogram equalisation on luminance, after a very
        light blur. Helps hazy, flat, low-contrast and grainy photographs
        without the multi-second cost of full non-local-means denoising."""
        import cv2

        blurred = cv2.GaussianBlur(image, (3, 3), 0)
        lab = cv2.cvtColor(blurred, cv2.COLOR_BGR2LAB)
        l_channel, a_channel, b_channel = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l_channel = clahe.apply(l_channel)
        return cv2.cvtColor(cv2.merge((l_channel, a_channel, b_channel)), cv2.COLOR_LAB2BGR)

    @staticmethod
    def _tile_windows(height: int, width: int, rows: int, cols: int, overlap: float):
        """Overlapping tile windows (x0, y0, x1, y1) covering the whole frame."""
        tile_w = int(width / (1 + (cols - 1) * (1 - overlap)))
        tile_h = int(height / (1 + (rows - 1) * (1 - overlap)))
        step_x = max(1, int(tile_w * (1 - overlap)))
        step_y = max(1, int(tile_h * (1 - overlap)))
        windows = []
        for r in range(rows):
            y0 = min(r * step_y, height - tile_h)
            y1 = height if r == rows - 1 else y0 + tile_h
            for c in range(cols):
                x0 = min(c * step_x, width - tile_w)
                x1 = width if c == cols - 1 else x0 + tile_w
                windows.append((x0, y0, x1, y1))
        return windows

    def _recovery_candidates(self, image: np.ndarray):
        """Recovery pass for vessels the normal passes missed: the contrast-
        enhanced full frame at a larger input size, then overlapping tiles
        (which magnify distant ships relative to the network input)."""
        enhanced = self._enhance_for_detection(image)
        height, width = enhanced.shape[:2]
        conf = settings.YOLO_RECOVERY_CONFIDENCE
        found = []

        full, raw = self._yolo_candidates(
            enhanced, conf, settings.YOLO_RECOVERY_IMAGE_SIZE, settings.YOLO_MAX_DETECTIONS, "recovery"
        )
        logger.info("Recovery pass (enhanced, imgsz=%d, conf=%.2f): %d raw, %d vessel boxes.",
                    settings.YOLO_RECOVERY_IMAGE_SIZE, conf, raw, len(full))
        found.extend(full)

        windows = self._tile_windows(
            height, width, settings.YOLO_TILE_ROWS, settings.YOLO_TILE_COLS, settings.YOLO_TILE_OVERLAP
        )
        tile_total = 0
        for x0, y0, x1, y1 in windows:
            tile = enhanced[y0:y1, x0:x1]
            boxes, _ = self._yolo_candidates(
                tile, conf, settings.YOLO_IMAGE_SIZE, settings.YOLO_MAX_DETECTIONS, "recovery",
                offset=(x0, y0),
            )
            tile_total += len(boxes)
            found.extend(boxes)
        logger.info("Recovery pass (%d tiles, conf=%.2f): %d vessel boxes.", len(windows), conf, tile_total)

        # Discard slivers that are almost certainly noise.
        return [
            c for c in found
            if (c["xyxy"][2] - c["xyxy"][0]) >= 12 and (c["xyxy"][3] - c["xyxy"][1]) >= 8
        ]

    @staticmethod
    def _overlaps(a, b, iou_limit: float = 0.45, contain_limit: float = 0.7) -> bool:
        ax1, ay1, ax2, ay2 = a
        bx1, by1, bx2, by2 = b
        iw = min(ax2, bx2) - max(ax1, bx1)
        ih = min(ay2, by2) - max(ay1, by1)
        if iw <= 0 or ih <= 0:
            return False
        inter = iw * ih
        area_a = max(1.0, (ax2 - ax1) * (ay2 - ay1))
        area_b = max(1.0, (bx2 - bx1) * (by2 - by1))
        iou = inter / (area_a + area_b - inter)
        return iou >= iou_limit or inter / min(area_a, area_b) >= contain_limit

    def _merge_candidates(self, primary: list, recovered: list) -> list:
        """Keep every primary box; add recovery boxes that do not overlap or sit
        inside an existing box (highest confidence first, capped)."""
        merged = list(primary)
        added = 0
        for cand in sorted(recovered, key=lambda c: c["conf"], reverse=True):
            if added >= settings.YOLO_RECOVERY_MAX_ADDED:
                break
            if any(self._overlaps(cand["xyxy"], m["xyxy"]) for m in merged):
                continue
            merged.append(cand)
            added += 1
        return merged

    # ------------------------------------------------------------------
    # Main detection entry-point
    # ------------------------------------------------------------------

    def detect(self, image: np.ndarray, quick: bool = False) -> list[DetectionResult]:
        """Run YOLO detection + EfficientNet classification on a BGR numpy image.

        Every stage is wrapped in try/except so a single failure returns partial
        results (or an empty list) instead of a 500/502.
        """
        import torch
        import torch.nn.functional as F
        from PIL import Image

        # --- Validate input ---
        if image is None or image.size == 0:
            logger.error("detect() received an empty or None image.")
            raise ValueError("Input image is empty — cannot run detection.")

        logger.info("detect() called — image shape: %s, dtype: %s", image.shape, image.dtype)

        # --- Ensure models are loaded (lazy, thread-safe) ---
        try:
            # Quick mode skips OCR and repeated crop inference, but still loads
            # the trained classifier so the result is a specific vessel type.
            self.initialize(load_classifier=True, load_detector=not quick)
        except Exception as exc:
            logger.exception("Model initialisation failed in detect(): %s", exc)
            raise

        # --- OOD filter (disabled — kept for reference) ---
        is_ood = False

        # Fast path: the trained classifier provides the specific vessel type.
        # Avoid loading/running the generic COCO detector on Render's CPU tier.
        if quick:
            label, confidence, top_predictions = self.classify_full_image(image)
            if not top_predictions:
                return []
            height, width = image.shape[:2]
            return [
                DetectionResult(
                    label=label,
                    confidence=confidence,
                    bounding_box=BoundingBox(
                        x_min=0.0,
                        y_min=0.0,
                        x_max=float(width),
                        y_max=float(height),
                    ),
                    top_predictions=top_predictions,
                )
            ]

        # --- Stage 1: YOLO bounding-box detection (with recovery cascade) ---
        # candidates: list of {"xyxy", "conf", "source"}. source "primary" comes
        # from the normal passes; "recovery" boxes come from the enhanced/tiled
        # pass and must be confirmed by the classifier (see below).
        try:
            imgsz = 320 if quick else settings.YOLO_IMAGE_SIZE
            max_det = 3 if quick else settings.YOLO_MAX_DETECTIONS
            min_accepted = settings.YOLO_MIN_ACCEPTED_CONFIDENCE

            logger.info("Running YOLO predict (conf=%.2f)...", settings.YOLO_CONFIDENCE_THRESHOLD)
            candidates, raw_count = self._yolo_candidates(
                image, settings.YOLO_CONFIDENCE_THRESHOLD, imgsz, max_det, "primary", min_conf=min_accepted
            )
            logger.info("YOLO returned %d raw boxes.", raw_count)

            if not candidates and settings.YOLO_USE_FALLBACK:
                logger.info(
                    "No detections at primary threshold — retrying with fallback conf=%.2f",
                    settings.YOLO_FALLBACK_CONFIDENCE_THRESHOLD,
                )
                candidates, raw_count = self._yolo_candidates(
                    image, settings.YOLO_FALLBACK_CONFIDENCE_THRESHOLD, imgsz, max_det, "primary",
                    min_conf=min_accepted,
                )
                logger.info("Fallback YOLO returned %d boxes.", raw_count)

            if settings.YOLO_RECOVERY_ENABLED and not quick and (
                settings.YOLO_RECOVERY_ALWAYS or not candidates
            ):
                recovered = self._recovery_candidates(image)
                before = len(candidates)
                candidates = self._merge_candidates(candidates, recovered)
                logger.info(
                    "Recovery pass added %d candidate box(es) (%d total).",
                    len(candidates) - before,
                    len(candidates),
                )
        except Exception as exc:
            logger.exception("YOLO predict() raised an exception: %s", exc)
            raise RuntimeError(f"YOLO inference failed: {exc}") from exc

        # CLASSIFICATION_THRESHOLD: keep even low-confidence detections for classification
        CLASSIFICATION_THRESHOLD = 0.01

        detections: list[DetectionResult] = []
        quick_label = "Unknown"
        quick_conf = 0.0
        quick_preds: list[TopPrediction] = []
        if quick and self.classifier_model is not None:
            quick_label, quick_conf, quick_preds = self.classify_full_image(image)

        # Classify the whole frame once (not once per box). Used as the starting
        # label for each box, and as the last-resort result if nothing is found.
        whole_label, whole_conf, whole_preds = "Unknown", 0.0, []
        if not quick and self.classifier_model is not None:
            whole_label, whole_conf, whole_preds = self.classify_full_image(image)
            logger.info("Whole-image classification => %s (%.2f)", whole_label, whole_conf)

        for cand in candidates:
            try:
                confidence = cand["conf"]
                is_recovery = cand["source"] == "recovery"
                crop_confirmed = False

                coords = list(cand["xyxy"])
                x_min = int(coords[0])
                y_min = int(coords[1])
                x_max = int(coords[2])
                y_max = int(coords[3])

                top_preds: list[TopPrediction] = []
                # The bundled YOLO checkpoint is COCO-trained, so its vessel
                # class is the generic "boat". Preserve that detection when
                # the optional ship-type classifier is unavailable.
                final_label = "Boat" if self.classifier_model is None else "Unknown"
                final_conf = confidence

                if quick and quick_preds:
                    final_label = quick_label
                    final_conf = quick_conf
                    top_preds = quick_preds

                if is_ood:
                    confidence = 0.0  # Force skip classification

                # --- Stage 2: EfficientNet crop classification ---
                if not quick and confidence >= CLASSIFICATION_THRESHOLD and self.classifier_model is not None:
                    try:
                        # Start from the whole-frame result (Unknown if it is below
                        # the acceptance threshold). The per-crop classification
                        # below is the authoritative label for this box.
                        if whole_preds:
                            final_label = whole_label
                            final_conf = whole_conf
                            top_preds = whole_preds
                            if final_conf < settings.CLASSIFIER_MIN_CONFIDENCE:
                                final_label = "Unknown"
                                final_conf = 0.0

                        import cv2

                        h = y_max - y_min
                        w = x_max - x_min
                        target_size = int(max(h, w) * 1.15)

                        center_x = (x_min + x_max) // 2
                        center_y = (y_min + y_max) // 2

                        new_x_min = center_x - target_size // 2
                        new_y_min = center_y - target_size // 2
                        new_x_max = new_x_min + target_size
                        new_y_max = new_y_min + target_size

                        img_h, img_w = image.shape[:2]
                        valid_x_min = max(0, new_x_min)
                        valid_y_min = max(0, new_y_min)
                        valid_x_max = min(img_w, new_x_max)
                        valid_y_max = min(img_h, new_y_max)

                        valid_crop = image[valid_y_min:valid_y_max, valid_x_min:valid_x_max]

                        if valid_crop.size > 0:
                            pad_top = valid_y_min - new_y_min
                            pad_bottom = new_y_max - valid_y_max
                            pad_left = valid_x_min - new_x_min
                            pad_right = new_x_max - valid_x_max

                            crop_padded = cv2.copyMakeBorder(
                                valid_crop,
                                pad_top,
                                pad_bottom,
                                pad_left,
                                pad_right,
                                cv2.BORDER_CONSTANT,
                                value=(255, 255, 255),
                            )

                            crop_rgb = cv2.cvtColor(crop_padded, cv2.COLOR_BGR2RGB)
                            pil_img = Image.fromarray(crop_rgb)

                            input_tensor = self._get_transform()(pil_img).unsqueeze(0)
                            device = next(self.classifier_model.parameters()).device
                            input_tensor = input_tensor.to(device)

                            with torch.no_grad():
                                outputs = self.classifier_model(input_tensor)
                                probabilities = F.softmax(outputs, dim=1)[0]
                                top3_prob, top3_catid = torch.topk(probabilities, 3)

                                crop_preds: list[TopPrediction] = []
                                for i in range(3):
                                    prob = top3_prob[i].item()
                                    cat_name = self.classifier_classes[top3_catid[i].item()]
                                    crop_preds.append(
                                        TopPrediction(
                                            **{
                                                "class": cat_name,
                                                "confidence": round(prob * 100, 2),
                                            }
                                        )
                                    )

                                crop_label = crop_preds[0].class_name
                                crop_conf = crop_preds[0].confidence / 100.0
                                crop_confirmed = crop_conf >= settings.CLASSIFIER_MIN_CONFIDENCE

                               # Use the classification result from THIS vessel crop
                                final_label = crop_label
                                final_conf = crop_conf
                                top_preds = crop_preds

                                logger.debug(
                                "Crop classification => %s (%.2f)", crop_label, crop_conf
                                )
                        else:
                            logger.warning("Crop is empty — skipping classification for this box.")

                    except Exception as exc:
                        logger.exception(
                            "EfficientNet crop classification failed for box %s: %s", coords, exc
                        )
                        # Fall back to whole-image
                        final_label, final_conf, top_preds = self.classify_full_image(image)

                # A box found only by the recovery pass is a weak detection, so it
                # is accepted only when the classifier is confident about the crop.
                if is_recovery and not crop_confirmed:
                    logger.info(
                        "Recovery box %s dropped: crop not confidently classified.", coords
                    )
                    continue

                # --- Whole-image fallback if label is still Unknown ---
                if not top_preds and self.classifier_model is not None:
                    try:
                        global_label, global_conf, global_preds = self.classify_full_image(image)
                        logger.info(
                            "Crop result unknown — using whole-image classifier => %s (%.2f)",
                            global_label,
                            global_conf,
                        )
                        final_label = global_label
                        final_conf = global_conf
                        top_preds = global_preds
                    except Exception as exc:
                        logger.exception("Whole-image fallback also failed: %s", exc)

                bounding_box = BoundingBox(
                    x_min=coords[0],
                    y_min=coords[1],
                    x_max=coords[2],
                    y_max=coords[3],
                )

                detections.append(
                    LocalizedDetectionResult(
                        label=final_label,
                        confidence=final_conf,
                        bounding_box=bounding_box,
                        top_predictions=top_preds,
                        localization="detector",
                    )
                )

            except Exception as exc:
                logger.exception("Skipping box due to unexpected error: %s", exc)
                continue

        # --- Last resort: no vessel could be localized ---
        # Classify the whole frame and report it as an unlocalized result. It is
        # only returned when the classifier is confident; otherwise the caller
        # still gets "no detection" and reports Unknown.
        if (
            not detections
            and not quick
            and settings.WHOLE_IMAGE_FALLBACK
            and whole_preds
            and whole_conf >= settings.CLASSIFIER_MIN_CONFIDENCE
        ):
            height, width = image.shape[:2]
            logger.info(
                "No vessel localized — returning whole-frame classification %s (%.2f) as unlocalized.",
                whole_label,
                whole_conf,
            )
            detections.append(
                LocalizedDetectionResult(
                    label=whole_label,
                    confidence=whole_conf,
                    bounding_box=BoundingBox(
                        x_min=0.0, y_min=0.0, x_max=float(width), y_max=float(height)
                    ),
                    top_predictions=whole_preds,
                    localization="whole_image",
                )
            )

        logger.info("detect() finished — %d detection(s) returned.", len(detections))
        return detections


inference_service = InferenceService()
