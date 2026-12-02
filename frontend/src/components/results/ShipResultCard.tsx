import VesselViewer from "@/components/vessel3d/VesselViewer";
import VesselSpecPanel from "@/components/vessel3d/VesselSpecPanel";
import { resolveVesselModel } from "@/domain/vesselModels";

// One detected vessel, shown in the same layout the page used for its single main result.
// The fields risk_level, top_predictions and ocr_text are added to each ship by the backend.

export interface ShipResult {
  detection_id: string;
  label: string;
  confidence: number;
  bounding_box?: { x_min: number; y_min: number; x_max: number; y_max: number };
  crop_image_url?: string | null;
  risk_level?: string;
  ocr_text?: string | null;
  top_predictions?: Array<{ class: string; confidence: number }>;
  ship_identification?: any;
  pennant_type_check?: any;
  class_specs?: {
    class_name?: string;
    vessel_names?: string[];
    length_m?: number | null;
    beam_m?: number | null;
    draft_m?: number | null;
    height_m?: number | null;
    displacement_tons?: number | null;
    verified?: boolean;
  } | null;
}

interface ShipResultCardProps {
  ship: ShipResult;
  index: number;
  total: number;
  show3d: boolean;
  onToggle3d: () => void;
  fallbackImageUrl?: string | null;
}

const RISK_COLOR: Record<string, string> = {
  LOW: "text-green-400",
  MEDIUM: "text-yellow-400",
  HIGH: "text-orange-400",
  CRITICAL: "text-red-500",
};

const round = (n: number) => Math.round(n);

export default function ShipResultCard({
  ship,
  index,
  total,
  show3d,
  onToggle3d,
  fallbackImageUrl,
}: ShipResultCardProps) {
  const image = ship.crop_image_url || fallbackImageUrl || null;
  const id = ship.ship_identification;
  const check = ship.pennant_type_check;
  const box = ship.bounding_box;
  const specs = ship.class_specs ?? null;
  const approx = specs ? null : resolveVesselModel(ship.label);

  return (
    <div className="flex flex-col gap-3 rounded border border-line bg-bg-2/40 p-4 text-sm sm:flex-row">
      <div className="flex shrink-0 flex-col gap-2 sm:w-64">
        {image ? (
          <img
            src={image}
            alt={`${ship.label} detection`}
            className="h-44 w-full rounded border border-line bg-black object-contain"
          />
        ) : (
          <div className="flex h-44 items-center justify-center rounded border border-line text-xs text-fg-2">
            No crop available
          </div>
        )}
        <div className="font-mono text-2xs text-fg-2">
          {ship.detection_id}
          {box && (
            <span>
              {" "}
              [{round(box.x_min)}, {round(box.y_min)}] - [{round(box.x_max)}, {round(box.y_max)}]
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-fg-2">
            Vessel Identification{total > 1 ? ` ${index + 1} of ${total}` : ""}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono">
          <span className="text-fg-2">Ship Type</span>
          <span className="font-bold uppercase text-fg-0">{ship.label}</span>

          <span className="text-fg-2">Confidence</span>
          <span className="text-fg-0">{(ship.confidence * 100).toFixed(1)}%</span>

          {ship.top_predictions && ship.top_predictions.length > 0 && (
            <>
              <span className="mt-2 text-fg-2">Top Predictions</span>
              <div className="mt-2 flex flex-col">
                {ship.top_predictions.map((p, i) => (
                  <span key={i} className="text-xs text-fg-1">
                    {i + 1}. {p.class} ({Number(p.confidence).toFixed(1)}%)
                  </span>
                ))}
              </div>
            </>
          )}

          <span className="mt-2 text-fg-2">Risk Level</span>
          <span className={`mt-2 font-bold ${RISK_COLOR[ship.risk_level ?? ""] ?? "text-fg-0"}`}>
            {ship.risk_level ?? "n/a"}
          </span>

          <span className="mt-2 text-fg-2">OCR Text</span>
          <span className="mt-2 text-fg-0">{ship.ocr_text ? ship.ocr_text : "-"}</span>
        </div>

        {id && id.method !== "not_applicable" && (
          <div className="mt-1 border-t border-line pt-2">
            <p className="mb-1 text-xs text-fg-2">Ship Identification</p>
            {id.matched ? (
              <p className="text-sm text-fg-0">
                <span className="font-bold">{id.ship_name}</span> ({id.pennant}), identified via hull pennant number
              </p>
            ) : (
              <div className="text-xs text-fg-1">
                <p className="mb-1 italic text-fg-2">Pennant number not legible. Possible ships in this class:</p>
                <ul className="list-inside list-disc">
                  {(id.roster ?? []).map((s: any, i: number) => (
                    <li key={i}>
                      {s.name} ({s.pennant})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {check?.checked && !check.consistent && (
          <div className="border-t border-line pt-2">
            <p className="mb-1 text-xs font-bold text-red-400">Possible Misclassification</p>
            <p className="text-xs text-fg-1">
              Pennant <span className="font-bold">{check.pennant}</span> denotes a{" "}
              <span className="font-bold">{check.ocr_implied_type}</span>, but the model predicted a{" "}
              <span className="font-bold">{check.predicted_class_type}</span>.
            </p>
          </div>
        )}

        <div className="mt-1 border-t border-line pt-2">
          <button onClick={onToggle3d} className="text-xs text-accent-cyan hover:underline">
            {show3d ? "Hide 3D reference model" : "Show 3D reference model"}
          </button>
          {show3d && (
            <div className="mt-2">
              <VesselViewer
                vesselClass={ship.label}
                dimensions={{
                  lengthM: specs ? specs.length_m : approx?.lengthM,
                  beamM: specs ? specs.beam_m : approx?.beamM,
                  heightM: specs ? specs.height_m : null,
                }}
              />
              <VesselSpecPanel
                className={ship.label}
                shipName={id?.matched ? id.ship_name : null}
                lengthM={specs ? specs.length_m : approx?.lengthM}
                beamM={specs ? specs.beam_m : approx?.beamM}
                heightM={specs ? specs.height_m : null}
                draftM={specs ? specs.draft_m : null}
                displacementTons={specs ? specs.displacement_tons : null}
                source={specs ? "pack" : "approx"}
                verified={specs?.verified}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
