// Registry of 3D reference models, keyed by the class names the classifier can return.
//
// IMPORTANT: lengthM, beamM and category below are approximate reference values used only to
// proportion a generic hull. They are NOT taken from the knowledge pack and must be verified
// against it before being quoted anywhere. The viewer always labels its output as a
// representative model, never as an exact reconstruction of the photographed vessel.
//
// To use a real model file for a class, put the OBJ file under frontend/public/models/ and set
// modelUrl (for example "/models/kolkata.obj"). The viewer falls back to the generic hull if the
// file is missing or fails to load.

export type VesselCategory =
  | "destroyer"
  | "frigate"
  | "corvette"
  | "carrier"
  | "submarine"
  | "support";

export interface VesselModelSpec {
  key: string;
  label: string;
  category: VesselCategory;
  lengthM: number;
  beamM: number;
  // Carriers only: the hull is narrower than the flight deck, beamM is the flight deck width.
  hump?: boolean; // Submarines only: missile compartment behind the sail.
  skiJump?: boolean; // Carriers only.
  // A 3D model file for this class, for example "/models/kolkata.glb" (GLB, GLTF or OBJ), placed
  // under frontend/public/models. Record its source and licence in docs/3D_MODEL_GUIDE.md.
  modelUrl?: string;
  modelCredit?: string; // Shown under the viewer, for example "model by <author>, CC BY 4.0".
  modelFlip?: boolean; // Turn the loaded model 180 degrees if its bow points the wrong way.
}

const SPECS: VesselModelSpec[] = [
  { key: "arihant", label: "Arihant Class", category: "submarine", lengthM: 111, beamM: 15, hump: true },
  { key: "arnala", label: "Arnala Class", category: "corvette", lengthM: 77, beamM: 10.5 },
  { key: "brahmaputra", label: "Brahmaputra Class", category: "frigate", lengthM: 126, beamM: 14.5 },
  { key: "delhi", label: "Delhi Class", category: "destroyer", lengthM: 163, beamM: 17 },
  { key: "kalvari", label: "Kalvari Class", category: "submarine", lengthM: 67, beamM: 6.2 },
  { key: "kamorta", label: "Kamorta Class", category: "corvette", lengthM: 109, beamM: 13.7 },
  { key: "khukri", label: "Khukri Class", category: "corvette", lengthM: 91, beamM: 10.5 },
  { key: "kolkata", label: "Kolkata Class", category: "destroyer", lengthM: 163, beamM: 17.4 },
  { key: "kora", label: "Kora Class", category: "corvette", lengthM: 91, beamM: 10.5 },
  { key: "mahe", label: "Mahe Class", category: "corvette", lengthM: 78, beamM: 11 },
  { key: "nilgiri", label: "Nilgiri Class", category: "frigate", lengthM: 149, beamM: 17.8 },
  { key: "osv", label: "OSV Class", category: "support", lengthM: 80, beamM: 17 },
  { key: "rajput", label: "Rajput Class", category: "destroyer", lengthM: 147, beamM: 15.8 },
  { key: "shishumar", label: "Shishumar Class", category: "submarine", lengthM: 64, beamM: 6.5 },
  { key: "shivalik", label: "Shivalik Class", category: "frigate", lengthM: 143, beamM: 16.9 },
  { key: "sindhughosh", label: "Sindhughosh Class", category: "submarine", lengthM: 73, beamM: 9.9 },
  { key: "talwar", label: "Talwar Class", category: "frigate", lengthM: 125, beamM: 15.2 },
  { key: "veer", label: "Veer Class", category: "corvette", lengthM: 56, beamM: 10.5 },
  { key: "vikramaditya", label: "Vikramaditya", category: "carrier", lengthM: 284, beamM: 60, skiJump: true },
  { key: "vikrant", label: "Vikrant", category: "carrier", lengthM: 262, beamM: 62, skiJump: true },
  { key: "visakhapatnam", label: "Visakhapatnam Class", category: "destroyer", lengthM: 163, beamM: 17.4 },
];

const ALIASES: Record<string, string> = {
  vishakhapatnam: "visakhapatnam",
  offshoresupportvessel: "osv",
  offshoresupport: "osv",
};

function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/\bins\b/g, "")
    .replace(/\bclass\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export function resolveVesselModel(vesselClass: string | null | undefined): VesselModelSpec | null {
  if (!vesselClass) return null;
  const n = normalise(vesselClass);
  if (!n) return null;
  const direct = ALIASES[n] ?? n;
  const exact = SPECS.find((s) => s.key === direct);
  if (exact) return exact;
  for (const [alias, key] of Object.entries(ALIASES)) {
    if (n.includes(alias)) return SPECS.find((s) => s.key === key) ?? null;
  }
  return SPECS.find((s) => n.includes(s.key)) ?? null;
}

export const ALL_VESSEL_MODELS = SPECS;
