import os
from pydantic_settings import BaseSettings

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_YOLO_MODEL_PATH = os.path.join(BASE_DIR, "vessel_front_model.pt")
DEFAULT_CLASSIFIER_MODEL_PATH = os.path.join(BASE_DIR, "efficientnet_vessel_best.pth")

class Settings(BaseSettings):
    PROJECT_NAME: str = "BHIV Vision Intelligence Runtime"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Model config
    YOLO_MODEL_PATH: str = os.getenv("YOLO_MODEL_PATH", DEFAULT_YOLO_MODEL_PATH)
    YOLO_IMAGE_SIZE: int = int(os.getenv("YOLO_IMAGE_SIZE", "640"))
    YOLO_CONFIDENCE_THRESHOLD: float = float(os.getenv("YOLO_CONFIDENCE_THRESHOLD", "0.35"))
    YOLO_FALLBACK_CONFIDENCE_THRESHOLD: float = float(os.getenv("YOLO_FALLBACK_CONFIDENCE_THRESHOLD", "0.25"))
    YOLO_USE_FALLBACK: bool = str(os.getenv("YOLO_USE_FALLBACK", "true")).lower() in ("1", "true", "yes")
    YOLO_IOU_THRESHOLD: float = float(os.getenv("YOLO_IOU_THRESHOLD", "0.45"))
    YOLO_MAX_DETECTIONS: int = int(os.getenv("YOLO_MAX_DETECTIONS", "100"))
    YOLO_MIN_ACCEPTED_CONFIDENCE: float = float(os.getenv("YOLO_MIN_ACCEPTED_CONFIDENCE", "0.25"))
    # Detection recovery. The detector is the stock COCO model, which misses
    # distant, hazy, grainy and low-profile naval hulls, so when it finds
    # nothing (or, with YOLO_RECOVERY_ALWAYS, on every image) an enhanced,
    # larger-input and tiled pass is run. A box found only by that pass is
    # kept only if the classifier is confident about its crop.
    YOLO_RECOVERY_ENABLED: bool = str(os.getenv("YOLO_RECOVERY_ENABLED", "true")).lower() in ("1", "true", "yes")
    YOLO_RECOVERY_ALWAYS: bool = str(os.getenv("YOLO_RECOVERY_ALWAYS", "true")).lower() in ("1", "true", "yes")
    YOLO_RECOVERY_CONFIDENCE: float = float(os.getenv("YOLO_RECOVERY_CONFIDENCE", "0.12"))
    YOLO_RECOVERY_IMAGE_SIZE: int = int(os.getenv("YOLO_RECOVERY_IMAGE_SIZE", "1280"))
    YOLO_RECOVERY_MAX_ADDED: int = int(os.getenv("YOLO_RECOVERY_MAX_ADDED", "4"))
    YOLO_TILE_ROWS: int = int(os.getenv("YOLO_TILE_ROWS", "2"))
    YOLO_TILE_COLS: int = int(os.getenv("YOLO_TILE_COLS", "3"))
    YOLO_TILE_OVERLAP: float = float(os.getenv("YOLO_TILE_OVERLAP", "0.25"))
    # Last resort when no vessel can be localized: classify the whole frame and
    # report it as an unlocalized (FLAG) result if the classifier is confident.
    WHOLE_IMAGE_FALLBACK: bool = str(os.getenv("WHOLE_IMAGE_FALLBACK", "true")).lower() in ("1", "true", "yes")

    CLASSIFIER_MODEL_PATH: str = os.getenv(
        "CLASSIFIER_MODEL_PATH", DEFAULT_CLASSIFIER_MODEL_PATH
    )
    CLASSIFIER_MIN_CONFIDENCE: float = float(
        os.getenv("CLASSIFIER_MIN_CONFIDENCE", "0.60")
    )

    # OCR config
    OCR_LANGUAGES: list[str] = ["en"]
    OCR_ENABLED: bool = str(os.getenv("OCR_ENABLED", "true")).lower() in (
        "1",
        "true",
        "yes",
    )

    # Replay storage — use /tmp on Render (ephemeral but writable); override via env var
    REPLAY_STORAGE_DIR: str = os.getenv("REPLAY_STORAGE_DIR", "/tmp/svacs_replays")

    class Config:
        case_sensitive = True

settings = Settings()

# Ensure replay directory exists — wrapped so a failure here never prevents startup
try:
    os.makedirs(settings.REPLAY_STORAGE_DIR, exist_ok=True)
except Exception:
    pass  # Non-fatal: replays will be skipped gracefully if the directory is not writable
