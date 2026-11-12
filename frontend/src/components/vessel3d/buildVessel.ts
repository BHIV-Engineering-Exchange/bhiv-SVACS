import * as THREE from "three";
import type { VesselModelSpec } from "@/domain/vesselModels";

// Scene units: every model is scaled so that its length is MODEL_LENGTH units.
// The bow points along +x, up is +y, starboard is +z.
export const MODEL_LENGTH = 10;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const C = {
  hull: 0x76808a,
  deck: 0x59626b,
  superstructure: 0xa4adb5,
  dark: 0x363c42,
  light: 0xc9d0d6,
  sub: 0x56677a,
};

function material(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.15, side: THREE.DoubleSide });
}

function box(
  group: THREE.Group,
  sx: number,
  sy: number,
  sz: number,
  color: number,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material(color));
  m.position.set(x, y + sy / 2, z);
  group.add(m);
  return m;
}

function cylinder(
  group: THREE.Group,
  radius: number,
  height: number,
  color: number,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 16), material(color));
  m.position.set(x, y + height / 2, z);
  group.add(m);
  return m;
}

function widthProfile(u: number): number {
  if (u < 0.12) return 0.72 + 0.28 * (u / 0.12);
  if (u < 0.62) return 1;
  const t = (u - 0.62) / 0.38;
  return Math.max(0.03, 1 - Math.pow(t, 1.7));
}

function bowRise(u: number): number {
  return clamp((u - 0.7) / 0.3, 0, 1);
}

// Height of the main deck at a position u along the hull (0 stern, 1 bow).
function deckY(u: number, depth: number): number {
  const t = bowRise(u);
  return depth * 0.5 * t * t;
}

function hullGeometry(length: number, beam: number, depth: number): THREE.BufferGeometry {
  const stations = 28;
  const pts = 7;
  const pos: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= stations; i++) {
    const u = i / stations;
    const x = -length / 2 + u * length;
    const w = (beam / 2) * widthProfile(u);
    const t = bowRise(u);
    const deckRise = depth * 0.5 * t * t;
    const keelRise = depth * 0.95 * Math.pow(t, 1.6);
    const section: Array<[number, number]> = [
      [-w, 0],
      [-w * 0.93, -depth * 0.4],
      [-w * 0.62, -depth * 0.82],
      [0, -depth],
      [w * 0.62, -depth * 0.82],
      [w * 0.93, -depth * 0.4],
      [w, 0],
    ];
    for (const [z, y] of section) {
      const f = Math.min(1, -y / depth);
      pos.push(x, y + deckRise * (1 - f) + keelRise * f, z);
    }
  }

  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < pts - 1; j++) {
      const a = i * pts + j;
      const b = i * pts + j + 1;
      const c = (i + 1) * pts + j + 1;
      const d = (i + 1) * pts + j;
      idx.push(a, b, c, a, c, d);
    }
    const a = i * pts;
    const b = i * pts + pts - 1;
    const c = (i + 1) * pts + pts - 1;
    const d = (i + 1) * pts;
    idx.push(a, b, c, a, c, d);
  }
  for (let j = 1; j < pts - 1; j++) {
    idx.push(0, j, j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

interface WarshipLayout {
  bridgeU: number;
  bridgeLen: number;
  bridgeWidth: number;
  bridgeHeight: number;
  funnels: number[];
  funnelHeight: number;
  hangar: boolean;
  vls: boolean;
}

const LAYOUTS: Record<"destroyer" | "frigate" | "corvette", WarshipLayout> = {
  destroyer: {
    bridgeU: 0.56,
    bridgeLen: 0.16,
    bridgeWidth: 0.62,
    bridgeHeight: 0.085,
    funnels: [0.4, 0.31],
    funnelHeight: 0.06,
    hangar: true,
    vls: true,
  },
  frigate: {
    bridgeU: 0.55,
    bridgeLen: 0.15,
    bridgeWidth: 0.6,
    bridgeHeight: 0.08,
    funnels: [0.39, 0.3],
    funnelHeight: 0.05,
    hangar: true,
    vls: true,
  },
  corvette: {
    bridgeU: 0.58,
    bridgeLen: 0.2,
    bridgeWidth: 0.62,
    bridgeHeight: 0.095,
    funnels: [0.4],
    funnelHeight: 0.05,
    hangar: false,
    vls: false,
  },
};

function addMast(group: THREE.Group, L: number, x: number, baseY: number, height: number, z = 0) {
  cylinder(group, 0.006 * L, height, C.dark, x, baseY, z);
  box(group, 0.012 * L, 0.012 * L, 0.07 * L, C.dark, x, baseY + height * 0.72, z);
  box(group, 0.03 * L, 0.02 * L, 0.05 * L, C.light, x + 0.005 * L, baseY + height - 0.01 * L, z);
}

function addGun(group: THREE.Group, L: number, D: number, u: number) {
  const x = -L / 2 + u * L;
  const y = deckY(u, D);
  cylinder(group, 0.02 * L, 0.014 * L, C.superstructure, x, y, 0);
  box(group, 0.05 * L, 0.005 * L, 0.005 * L, C.dark, x + 0.032 * L, y + 0.009 * L, 0);
}

function buildWarship(spec: VesselModelSpec, L: number, B: number, D: number): THREE.Group {
  const kind = spec.category === "destroyer" || spec.category === "frigate" ? spec.category : "corvette";
  const lay = LAYOUTS[kind];
  const g = new THREE.Group();
  g.add(new THREE.Mesh(hullGeometry(L, B, D), material(C.hull)));

  const x0 = -L / 2;
  box(g, 0.1 * L, 0.003 * L, 0.7 * B, C.deck, x0 + 0.07 * L, 0.0005 * L, 0);

  const bx = x0 + lay.bridgeU * L;
  box(g, lay.bridgeLen * L, lay.bridgeHeight * L, lay.bridgeWidth * B, C.superstructure, bx, 0, 0);
  addMast(g, L, bx - 0.01 * L, lay.bridgeHeight * L, 0.12 * L);

  for (const fu of lay.funnels) {
    box(g, 0.05 * L, lay.funnelHeight * L, 0.3 * B, C.superstructure, x0 + fu * L, 0, 0);
  }
  if (lay.hangar) {
    box(g, 0.14 * L, 0.05 * L, 0.6 * B, C.superstructure, x0 + 0.2 * L, 0, 0);
  }
  if (lay.vls) {
    box(g, 0.07 * L, 0.006 * L, 0.3 * B, C.dark, x0 + 0.72 * L, deckY(0.72, D), 0);
  }
  addGun(g, L, D, 0.8);
  return g;
}

function buildCarrier(spec: VesselModelSpec, L: number, deckWidth: number, D: number): THREE.Group {
  const g = new THREE.Group();
  const hullBeam = deckWidth * 0.55;
  g.add(new THREE.Mesh(hullGeometry(L, hullBeam, D), material(C.hull)));

  const thick = 0.022 * L;
  const deckLen = 0.94 * L;
  const deck = box(g, deckLen, thick, deckWidth, C.deck, -0.01 * L, 0, 0);
  deck.position.y = thick / 2 + 0.002 * L;
  box(g, deckLen * 0.96, 0.002 * L, 0.012 * deckWidth, C.light, -0.01 * L, thick + 0.002 * L, 0);

  if (spec.skiJump) {
    const rampLen = 0.13 * L;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(rampLen, 0);
    shape.lineTo(rampLen, 0.04 * L);
    shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: deckWidth * 0.5, bevelEnabled: false });
    geo.translate(0, 0, -deckWidth * 0.25);
    const ramp = new THREE.Mesh(geo, material(C.deck));
    ramp.position.set(-0.01 * L + deckLen / 2 - rampLen, thick + 0.002 * L, 0);
    g.add(ramp);
  }

  const ix = -0.06 * L;
  const iz = deckWidth * 0.36;
  box(g, 0.1 * L, 0.075 * L, 0.1 * deckWidth, C.superstructure, ix, thick + 0.002 * L, iz);
  addMast(g, L, ix, thick + 0.077 * L, 0.1 * L, iz);
  return g;
}

function buildSubmarine(spec: VesselModelSpec, L: number, B: number): THREE.Group {
  const g = new THREE.Group();
  const r = B / 2;
  const cap = new THREE.CapsuleGeometry(r, Math.max(0.01, L - 2 * r), 10, 24);
  cap.rotateZ(Math.PI / 2);
  const hull = new THREE.Mesh(cap, material(C.sub));
  hull.position.y = -r * 0.25;
  g.add(hull);

  const topY = -r * 0.25 + r * 0.92;
  const sailX = -L / 2 + 0.58 * L;
  box(g, 0.1 * L, 1.5 * r, 0.7 * r, C.sub, sailX, topY - 0.2 * r, 0);
  box(g, 0.05 * L, 0.35 * r, 0.1 * r, C.sub, sailX + 0.01 * L, topY + 1.2 * r, 0);
  if (spec.hump) {
    box(g, 0.2 * L, 0.5 * r, 1.1 * r, C.sub, -L / 2 + 0.42 * L, topY - 0.3 * r, 0);
  }
  const tailX = -L / 2 + 0.05 * L;
  box(g, 0.05 * L, 1.8 * r, 0.12 * r, C.sub, tailX, -r * 0.25 - 0.9 * r, 0);
  box(g, 0.05 * L, 0.12 * r, 2.2 * r, C.sub, tailX, -r * 0.25 - 0.06 * r, 0);
  return g;
}

function buildSupportVessel(spec: VesselModelSpec, L: number, B: number, D: number): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(hullGeometry(L, B, D), material(C.hull)));
  const x0 = -L / 2;
  box(g, 0.5 * L, 0.004 * L, 0.9 * B, C.deck, x0 + 0.38 * L, 0.0005 * L, 0);
  box(g, 0.16 * L, 0.11 * L, 0.9 * B, C.superstructure, x0 + 0.8 * L, deckY(0.8, D), 0);
  box(g, 0.06 * L, 0.04 * L, 0.5 * B, C.superstructure, x0 + 0.8 * L, deckY(0.8, D) + 0.11 * L, 0);
  cylinder(g, 0.04 * L, 0.06 * L, C.dark, x0 + 0.62 * L, 0, 0.3 * B);
  const crane = box(g, 0.03 * L, 0.12 * L, 0.03 * L, C.dark, x0 + 0.25 * L, 0, 0.4 * B);
  crane.position.y = 0.06 * L;
  const arm = box(g, 0.14 * L, 0.012 * L, 0.012 * L, C.dark, x0 + 0.2 * L, 0.11 * L, 0.4 * B);
  arm.rotation.z = 0.25;
  return g;
}

// Class-specific builders. Each one returns a model built to the same conventions as the generic
// ones: length MODEL_LENGTH along +x, bow towards +x, deck level at y = 0 before the waterline
// shift below, starboard towards +z. Register a builder under the class key used in
// domain/vesselModels.ts (for example "kolkata") and it replaces the generic category model for
// that class. See docs/3D_MODEL_GUIDE.md.
export type ClassBuilder = (spec: VesselModelSpec, length: number, beam: number) => {
  model: THREE.Group;
  waterline: number;
};

export const classBuilders: Record<string, ClassBuilder> = {};

export function buildProceduralVessel(spec: VesselModelSpec): THREE.Group {
  const s = MODEL_LENGTH / spec.lengthM;
  const L = MODEL_LENGTH;
  const beam = spec.beamM * s;
  let model: THREE.Group;
  let waterline: number;

  const custom = classBuilders[spec.key];
  if (custom) {
    const built = custom(spec, L, beam);
    const root = new THREE.Group();
    root.add(built.model);
    built.model.position.y = -built.waterline;
    return root;
  }

  switch (spec.category) {
    case "carrier": {
      const D = 0.075 * L;
      model = buildCarrier(spec, L, beam, D);
      waterline = -D * 0.42;
      break;
    }
    case "submarine": {
      model = buildSubmarine(spec, L, beam);
      waterline = 0;
      break;
    }
    case "support": {
      const D = 0.075 * L;
      model = buildSupportVessel(spec, L, beam, D);
      waterline = -D * 0.42;
      break;
    }
    default: {
      const D = 0.06 * L;
      model = buildWarship(spec, L, beam, D);
      waterline = -D * 0.42;
    }
  }

  const root = new THREE.Group();
  root.add(model);
  model.position.y = -waterline;
  return root;
}

export function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}
