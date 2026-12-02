// Name and dimensions shown beside the 3D reference model.
// Values come from the knowledge pack (backend/maritime_knowledge) when the class is in it.
// Classes that are not in the pack fall back to the approximate values in domain/vesselModels.ts,
// and the panel says so. Height is shown only if the knowledge pack has a height_m field for the class.

export interface VesselSpecPanelProps {
  className: string;
  shipName?: string | null;
  lengthM?: number | null;
  beamM?: number | null;
  heightM?: number | null;
  draftM?: number | null;
  displacementTons?: number | null;
  source: "pack" | "approx";
  verified?: boolean;
}

function fmt(value: number | null | undefined, unit: string): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "Not available";
  return `${Number(value)} ${unit}`;
}

export default function VesselSpecPanel(p: VesselSpecPanelProps) {
  const note =
    p.source === "pack"
      ? p.verified
        ? "Source: SVACS naval knowledge pack."
        : "Source: SVACS naval knowledge pack (unverified, pending domain review)."
      : "Approximate reference values for the 3D model. Not verified.";

  return (
    <div className="mt-2 rounded border border-line bg-bg-2/40 p-3 text-xs">
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono sm:grid-cols-4">
        <span className="text-fg-2">Name</span>
        <span className="col-span-1 font-bold text-fg-0 sm:col-span-3">
          {p.shipName ? `${p.shipName} (${p.className})` : p.className}
        </span>

        <span className="text-fg-2">Length</span>
        <span className="text-fg-0">{fmt(p.lengthM, "m")}</span>

        <span className="text-fg-2">Width (beam)</span>
        <span className="text-fg-0">{fmt(p.beamM, "m")}</span>

        <span className="text-fg-2">Height</span>
        <span className="text-fg-0">{fmt(p.heightM, "m")}</span>

        <span className="text-fg-2">Draught</span>
        <span className="text-fg-0">{fmt(p.draftM, "m")}</span>

        {p.displacementTons !== undefined && p.displacementTons !== null && (
          <>
            <span className="text-fg-2">Displacement</span>
            <span className="text-fg-0">{Number(p.displacementTons).toLocaleString()} t</span>
          </>
        )}
      </div>
      <p className="mt-2 text-2xs text-fg-2">{note}</p>
    </div>
  );
}
