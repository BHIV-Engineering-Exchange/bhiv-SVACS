import { useEffect, useState, useRef } from "react";
import Panel from "@/components/primitives/Panel";
import ShipResultCard, { ShipResult } from "@/components/results/ShipResultCard";
import { truncId } from "@/lib/format";
import { Upload, Loader2, Camera, Image as ImageIcon, File as FileIcon, Scan, X } from "lucide-react";

import { env } from "@/env";

const rawApi = env.api.intelligence || env.api.signal;
const SVACS_API = rawApi.replace(/\/+$/, "");
const API_KEY: string = import.meta.env.VITE_API_KEY ?? "";
const API_HEADERS: Record<string, string> = API_KEY ? { "X-API-Key": API_KEY } : {};

export default function Signals() {
  const [uploading, setUploading]     = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [uploadError, setUploadError]   = useState<string | null>(null);
  const [previewUrl, setPreviewUrl]     = useState<string | null>(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoLibRef = useRef<HTMLInputElement>(null);

  const [pendingFile, setPendingFile] = useState<globalThis.File | null>(null);
  const [navalLength, setNavalLength] = useState("");
  const [navalBeam, setNavalBeam] = useState("");
  const [navalDisplacement, setNavalDisplacement] = useState("");
  const [navalVesselType, setNavalVesselType] = useState("");
  const [navalHullColor, setNavalHullColor] = useState("");
  const [navalDescription, setNavalDescription] = useState("");

  const [openModelFor, setOpenModelFor] = useState<string | null>(null);

  const hasAnyNavalField = Boolean(
    navalLength || navalBeam || navalDisplacement || navalVesselType || navalHullColor || navalDescription
  );
  const canAnalyze = Boolean(pendingFile || hasAnyNavalField);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    setShowUploadMenu(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch (err) {
      console.error("Failed to access camera", err);
      alert("Failed to access camera. Please ensure permissions are granted.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.pause();
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: "image/jpeg" });
            selectFile(file);
            stopCamera();
          }
        }, "image/jpeg", 0.9);
      }
    }
  };

  useEffect(() => {
    if (isCameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  function selectFile(file: globalThis.File) {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file.");
      return;
    }
    if (file.size === 0) {
      setUploadError("The selected image is empty.");
      return;
    }
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadResult(null);
    setUploadError(null);
  }

  function clearAll() {
    setPendingFile(null);
    setPreviewUrl(null);
    setOpenModelFor(null);
    setUploadResult(null);
    setUploadError(null);
    setNavalLength("");
    setNavalBeam("");
    setNavalDisplacement("");
    setNavalVesselType("");
    setNavalHullColor("");
    setNavalDescription("");
  }

  async function analyzeWithImage() {
    if (!pendingFile) return;
    const file = pendingFile;

    setUploadResult(null);
    setUploadError(null);
    setOpenModelFor(null);
    setUploading(true);

    const endpoints = SVACS_API
      ? [`${SVACS_API}/intelligence/image`]
      : ["http://localhost:8000/intelligence/image"];

    const uniqueEndpoints = Array.from(new Set(endpoints));

    let lastError: Error | null = null;
    let successResult = null;

    for (const endpoint of uniqueEndpoints) {
      try {
        const form = new FormData();
        form.append("file", file);
        if (navalLength) form.append("length_m", navalLength);
        if (navalBeam) form.append("beam_m", navalBeam);
        if (navalDisplacement) form.append("displacement_tons", navalDisplacement);
        if (navalVesselType) form.append("vessel_type", navalVesselType);
        if (navalHullColor) form.append("hull_color", navalHullColor);
        if (navalDescription) form.append("description", navalDescription);

        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 150000);
        const res = await fetch(endpoint, {
          method: "POST",
          headers: API_HEADERS,
          body: form,
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);

        const payload = await res.json().catch(() => null);

        if (res.ok) {
          successResult = { ...payload, isTextOnly: false };
          break;
        } else {
          const detail = payload?.detail;
          const message = typeof detail === "string" ? detail : detail?.message || detail?.error;
          lastError = new Error(message || `Server returned HTTP ${res.status}`);
        }
      } catch (err: any) {
        lastError = err?.name === "AbortError"
          ? new Error("Backend image analysis timed out after 150 seconds. Check that the SVACS backend is running.")
          : err;
      }
    }

    if (successResult !== null) {
      setUploadResult(successResult);
      // Open the 3D reference model automatically for the first (or only) detected vessel.
      const firstShip = successResult?.ship_crops?.[0];
      setOpenModelFor(firstShip?.detection_id ?? (successResult?.vessel_class ? "detection-1" : null));
      if (successResult.explainable_image_base64) {
        setPreviewUrl(`data:image/jpeg;base64,${successResult.explainable_image_base64}`);
      }
    } else {
      setUploadError(
        lastError?.message === "Failed to fetch"
          ? `Cannot connect to the configured backend at ${SVACS_API || "the local API"}. Check the frontend API URL and backend CORS settings.`
          : lastError?.message || "Upload failed"
      );
    }
    setUploading(false);
  }

  async function analyzeTextOnly() {
    setUploadResult(null);
    setUploadError(null);
    setUploading(true);

    const endpoint = SVACS_API
      ? `${SVACS_API}/naval/identify`
      : "http://localhost:8000/naval/identify";

    try {
      const form = new FormData();
      if (navalLength) form.append("length_m", navalLength);
      if (navalBeam) form.append("beam_m", navalBeam);
      if (navalDisplacement) form.append("displacement_tons", navalDisplacement);
      if (navalVesselType) form.append("vessel_type", navalVesselType);
      if (navalHullColor) form.append("hull_color", navalHullColor);
      if (navalDescription) form.append("description", navalDescription);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 30000);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: API_HEADERS,
        body: form,
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      const payload = await res.json().catch(() => null);

      if (res.ok && payload) {
        setUploadResult({
          isTextOnly: true,
          naval_knowledge_candidates: payload.candidates,
          naval_knowledge_note:
            "These are knowledge-based candidate matches from curated Indian Naval specs, based on the details you provided. No image was analyzed.",
        });
      } else {
        setUploadError(payload?.detail || `Server returned HTTP ${res.status}`);
      }
    } catch (err: any) {
      setUploadError(
        err?.name === "AbortError"
          ? "Request timed out."
          : err?.message === "Failed to fetch"
          ? `Cannot connect to the configured backend at ${SVACS_API || "the local API"}. Check the frontend API URL and backend CORS settings.`
          : err?.message || "Request failed"
      );
    }
    setUploading(false);
  }

  function analyze() {
    if (pendingFile) {
      analyzeWithImage();
    } else if (hasAnyNavalField) {
      analyzeTextOnly();
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    selectFile(file);
    e.target.value = "";
  }

  // One entry per detected vessel. If the backend returned no crops, fall back to the
  // overall result so that something is always shown.
  const ships: ShipResult[] =
    uploadResult && !uploadResult.isTextOnly
      ? uploadResult.ship_crops?.length > 0
        ? uploadResult.ship_crops
        : [
            {
              detection_id: "detection-1",
              label: uploadResult.vessel_class,
              confidence: uploadResult.confidence_score ?? 0,
              risk_level: uploadResult.risk_level,
              ocr_text: uploadResult.ocr_text,
              top_predictions: uploadResult.top_predictions,
              ship_identification: uploadResult.ship_identification,
              pennant_type_check: uploadResult.pennant_type_check,
            },
          ]
      : [];

  const riskColor: Record<string, string> = {
    LOW:      "text-green-400",
    MEDIUM:   "text-yellow-400",
    HIGH:     "text-orange-400",
    CRITICAL: "text-red-500",
  };

  const validationBg: Record<string, string> = {
    ALLOW: "bg-green-500/20 text-green-400",
    FLAG:  "bg-yellow-500/20 text-yellow-400",
    DENY:  "bg-red-500/20 text-red-400",
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Vessel Image Intelligence" noPad={false} overflowVisible className="relative z-30">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-fg-2">
            Upload a vessel photograph, and/or tell us what you know, to identify vessel class, operator, and risk level. An image is not required.
          </p>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowUploadMenu(!showUploadMenu)}
                disabled={uploading}
                className="flex items-center gap-2 rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-5 py-2.5 text-sm font-medium text-accent-cyan hover:bg-accent-cyan/20 disabled:opacity-50 transition-all shadow-sm"
              >
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploading ? "Analysing..." : "Upload Vessel Image (optional)"}
              </button>

              {showUploadMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowUploadMenu(false)} />
                  <div className="absolute top-full left-0 mt-2 w-56 rounded-xl border border-line bg-bg-1 shadow-2xl z-20 overflow-hidden flex flex-col py-2 animate-in fade-in slide-in-from-top-2">
                    <button className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-bg-2/50 text-left transition-colors" onClick={() => { fileInputRef.current?.click(); setShowUploadMenu(false); }}>
                      <FileIcon size={18} className="text-fg-1" />
                      <span className="font-medium text-fg-0">Attach File</span>
                    </button>
                    <button className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-bg-2/50 text-left transition-colors" onClick={() => { fileInputRef.current?.click(); setShowUploadMenu(false); }}>
                      <Scan size={18} className="text-fg-1" />
                      <span className="font-medium text-fg-0">Scan Document</span>
                    </button>
                    <button className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-bg-2/50 text-left transition-colors" onClick={() => { photoLibRef.current?.click(); setShowUploadMenu(false); }}>
                      <ImageIcon size={18} className="text-fg-1" />
                      <span className="font-medium text-fg-0">Photo Library</span>
                    </button>
                    <button className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-bg-2/50 text-left transition-colors" onClick={startCamera}>
                      <Camera size={18} className="text-fg-1" />
                      <span className="font-medium text-fg-0">Take Photo</span>
                    </button>
                  </div>
                </>
              )}
            </div>
            <span className="text-xs text-fg-2">
              JPG or PNG. The image is analysed locally by the SVACS vision runtime.
            </span>
            <input ref={fileInputRef} type="file" accept="image/*,image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleImageUpload} />
            <input ref={photoLibRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </div>

          {isCameraOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-0/80 backdrop-blur-sm p-4">
              <div className="flex flex-col gap-4 rounded-2xl border border-line bg-bg-1 p-6 shadow-2xl animate-in zoom-in-95 max-w-3xl w-full">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-fg-0 flex items-center gap-2">
                    <Camera size={20} className="text-accent-cyan" />
                    Take Photo
                  </h3>
                  <button onClick={stopCamera} className="rounded-full p-2 text-fg-2 hover:bg-bg-2 hover:text-fg-0 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <div className="relative overflow-hidden rounded-xl bg-black aspect-video w-full flex items-center justify-center">
                  <video ref={videoRef} autoPlay playsInline className="h-full w-full object-contain" />
                </div>
                <div className="flex justify-center mt-4 gap-4">
                  <button onClick={stopCamera} className="flex items-center gap-2 rounded-full border border-line bg-bg-2 px-6 py-3 font-bold text-fg-1 hover:text-fg-0 hover:bg-bg-3 transition-all active:scale-95">
                    <X size={20} />
                    Close Camera
                  </button>
                  <button onClick={capturePhoto} className="flex items-center gap-2 rounded-full bg-accent-cyan px-8 py-3 font-bold text-bg-0 hover:bg-accent-cyan/90 transition-all active:scale-95 shadow-lg shadow-accent-cyan/20">
                    <Camera size={20} />
                    Capture Photo
                  </button>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </div>
            </div>
          )}

          {!uploadResult && (
            <div className="rounded-xl border border-line bg-bg-2/40 p-4 flex flex-col gap-3">
              <p className="text-xs text-fg-2">
                Optional — add any details you know, with or without an image. All fields are optional.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Approx. Length (m)</label>
                  <input type="number" value={navalLength} onChange={(e) => setNavalLength(e.target.value)} placeholder="e.g. 160" className="input w-full mt-1" disabled={uploading} />
                </div>
                <div>
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Approx. Beam / Width (m)</label>
                  <input type="number" value={navalBeam} onChange={(e) => setNavalBeam(e.target.value)} placeholder="e.g. 17.4" className="input w-full mt-1" disabled={uploading} />
                </div>
                <div>
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Approx. Displacement (tonnes)</label>
                  <input type="number" value={navalDisplacement} onChange={(e) => setNavalDisplacement(e.target.value)} placeholder="e.g. 7500" className="input w-full mt-1" disabled={uploading} />
                </div>
                <div>
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Vessel Type</label>
                  <select value={navalVesselType} onChange={(e) => setNavalVesselType(e.target.value)} className="input w-full mt-1" disabled={uploading}>
                    <option value="">Unknown / not sure</option>
                    <option value="destroyer">Destroyer</option>
                    <option value="frigate">Frigate</option>
                    <option value="corvette">Corvette</option>
                    <option value="carrier">Aircraft Carrier</option>
                    <option value="submarine">Submarine</option>
                  </select>
                </div>
                <div>
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Hull Colour</label>
                  <input type="text" value={navalHullColor} onChange={(e) => setNavalHullColor(e.target.value)} placeholder="e.g. grey" className="input w-full mt-1" disabled={uploading} />
                </div>
                <div className="col-span-2">
                  <label className="text-2xs uppercase tracking-widest text-fg-2">Description (funnels, mast, superstructure, etc.)</label>
                  <textarea value={navalDescription} onChange={(e) => setNavalDescription(e.target.value)} placeholder="e.g. single funnel, angled stealth superstructure" className="input w-full mt-1" rows={2} disabled={uploading} />
                </div>
              </div>

              {pendingFile && (
                <p className="text-2xs text-fg-2">
                  Image staged: <span className="text-fg-0">{pendingFile.name}</span> — will be analyzed by the trained vision model, alongside any details above.
                </p>
              )}
              {!pendingFile && (
                <p className="text-2xs text-fg-2 italic">
                  No image selected — submitting will match only against the details above using the knowledge pack (no vision-model result).
                </p>
              )}

              <div className="flex gap-2">
                <button onClick={analyze} disabled={uploading || !canAnalyze} className="flex items-center gap-2 rounded-full bg-accent-cyan px-5 py-2 text-sm font-bold text-bg-0 hover:bg-accent-cyan/90 disabled:opacity-50 transition-all active:scale-95">
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <Scan size={14} />}
                  {uploading ? "Analysing..." : "Analyze"}
                </button>
                <button onClick={clearAll} disabled={uploading} className="rounded-full border border-line px-5 py-2 text-sm text-fg-1 hover:bg-bg-2 disabled:opacity-50 transition-all">
                  Clear
                </button>
              </div>
              {!canAnalyze && (
                <p className="text-2xs text-fg-2">Select an image and/or fill in at least one detail above to enable Analyze.</p>
              )}
            </div>
          )}

          {(previewUrl || uploadResult || uploadError) && (
            <div className="flex gap-4">
              {previewUrl && (
                <img src={previewUrl} alt="Vessel" className="h-40 w-60 rounded border border-line object-cover" />
              )}

              {uploading && (
                <div className="flex items-center gap-2 text-sm text-fg-2">
                  <Loader2 size={14} className="animate-spin" />
                  {pendingFile ? "Analysing image: detection, OCR and classification..." : "Matching against Indian Naval knowledge pack..."}
                </div>
              )}

              {uploadError && (
                <div className="rounded border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                  {uploadError}
                </div>
              )}

              {uploadResult && (
                <div className="flex flex-1 flex-col gap-3 text-sm">
                  {!uploadResult.isTextOnly && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-line bg-bg-2/40 px-4 py-2">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs">
                          <span className="uppercase tracking-widest text-fg-2">Analysis</span>
                          <span className="text-fg-0">
                            {ships.length} {ships.length === 1 ? "vessel" : "vessels"} detected
                          </span>
                          <span className="text-fg-2">
                            Trace ID <span className="text-accent-cyan">{truncId(uploadResult.trace_id)}</span>
                          </span>
                        </div>
                        <span className={`rounded px-2 py-0.5 text-xs font-bold ${validationBg[uploadResult.validation_status] ?? ""}`}>
                          {uploadResult.validation_status}
                        </span>
                      </div>

                      {ships.map((ship, i) => (
                        <ShipResultCard
                          key={ship.detection_id}
                          ship={ship}
                          index={i}
                          total={ships.length}
                          show3d={openModelFor === ship.detection_id}
                          onToggle3d={() =>
                            setOpenModelFor(openModelFor === ship.detection_id ? null : ship.detection_id)
                          }
                          fallbackImageUrl={ships.length === 1 ? previewUrl : null}
                        />
                      ))}

                      <div className="rounded border border-line bg-bg-2/40 p-4">
                        <p className="mb-1 text-xs text-fg-2">Explanation</p>
                        <ul className="list-inside list-disc space-y-0.5 text-xs text-fg-1">
                          {Array.isArray(uploadResult.explanation)
                            ? uploadResult.explanation.map((e: string, i: number) => <li key={i}>{e}</li>)
                            : <li>{uploadResult.explanation}</li>}
                        </ul>
                        {uploadResult.evidence_chain?.length > 0 && (
                          <div className="mt-3 border-t border-line pt-2">
                            <p className="mb-1 text-xs text-fg-2">Evidence Chain</p>
                            <ul className="space-y-0.5 text-xs text-fg-1">
                              {uploadResult.evidence_chain.map((e: string, i: number) => (
                                <li key={i} className="flex gap-1">
                                  <span className="text-accent-cyan">-</span> {e}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {uploadResult.naval_knowledge_candidates && uploadResult.naval_knowledge_candidates.length > 0 && (
                    <div className="rounded border border-line bg-bg-2/40 p-4">
                      <p className="mb-1 text-xs text-fg-2">Naval Knowledge Pack: Candidate Matches</p>
                      {uploadResult.naval_knowledge_note && (
                        <p className="mb-1 text-2xs italic text-fg-2">{uploadResult.naval_knowledge_note}</p>
                      )}
                      <ul className="space-y-1 text-xs text-fg-1">
                        {uploadResult.naval_knowledge_candidates.map((c: any, i: number) => (
                          <li key={i}>
                            <span className="font-bold text-fg-0">{c.class_name ?? "No match"}</span>
                            {c.confidence_pct != null && (
                              <span className="text-accent-cyan"> - {c.confidence_pct}%</span>
                            )}
                            {c.risk_level && (
                              <span className={`ml-2 font-bold ${riskColor[c.risk_level] ?? ""}`}>
                                [{c.risk_level}]
                              </span>
                            )}
                            {c.reasoning && c.reasoning.length > 0 && (
                              <ul className="ml-3 list-inside list-disc text-fg-2">
                                {c.reasoning.map((r: string, j: number) => <li key={j}>{r}</li>)}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <button onClick={clearAll} className="text-xs text-accent-cyan hover:underline">
                      Start a new search
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
