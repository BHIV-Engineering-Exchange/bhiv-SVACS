import { useState } from "react";
import Panel from "@/components/primitives/Panel";
import VesselViewer from "@/components/vessel3d/VesselViewer";
import { ALL_VESSEL_MODELS, resolveVesselModel } from "@/domain/vesselModels";

// Developer page for working on the 3D models without uploading a photograph.
// It is not linked in the sidebar. Open it at /model-preview.
export default function ModelPreview() {
  const [key, setKey] = useState(ALL_VESSEL_MODELS[0].key);
  const spec = resolveVesselModel(key);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="3D Model Preview (developer page)">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-fg-2">
            Pick a class to see its current model. Use this page while improving models, then compare the
            result with the reference photographs listed in docs/3D_MODEL_GUIDE.md.
          </p>
          <div className="flex items-center gap-3">
            <label className="text-xs uppercase tracking-widest text-fg-2">Class</label>
            <select value={key} onChange={(e) => setKey(e.target.value)} className="input">
              {ALL_VESSEL_MODELS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {spec && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs sm:grid-cols-4">
              <dt className="text-fg-2">Category</dt>
              <dd className="text-fg-0">{spec.category}</dd>
              <dt className="text-fg-2">Length (m, approx.)</dt>
              <dd className="text-fg-0">{spec.lengthM}</dd>
              <dt className="text-fg-2">Beam (m, approx.)</dt>
              <dd className="text-fg-0">{spec.beamM}</dd>
              <dt className="text-fg-2">Model file</dt>
              <dd className="text-fg-0">{spec.modelUrl ?? "none (generated)"}</dd>
            </dl>
          )}
          <VesselViewer vesselClass={key} height={480} />
        </div>
      </Panel>
    </div>
  );
}
