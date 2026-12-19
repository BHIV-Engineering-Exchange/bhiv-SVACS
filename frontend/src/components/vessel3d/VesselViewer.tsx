import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { resolveVesselModel } from "@/domain/vesselModels";
import { buildProceduralVessel, disposeObject, MODEL_LENGTH } from "./buildVessel";

export interface VesselDimensions {
  lengthM?: number | null;
  beamM?: number | null;
  heightM?: number | null;
}

interface VesselViewerProps {
  vesselClass: string | null | undefined;
  height?: number;
  // Dimensions drawn on the model. Values not given fall back to the approximate class values
  // in domain/vesselModels.ts. The height line is drawn only when heightM is given.
  dimensions?: VesselDimensions;
}

const DIM_COLOUR = 0xff4d4d;

function formatMetres(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} m`;
}

// A text label that always faces the camera and is drawn on top of the model.
function makeLabel(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 120;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(10, 20, 26, 0.88)";
    ctx.strokeStyle = "#ff4d4d";
    ctx.lineWidth = 4;
    const r = 18;
    ctx.beginPath();
    ctx.moveTo(r, 4);
    ctx.lineTo(canvas.width - r, 4);
    ctx.quadraticCurveTo(canvas.width - 4, 4, canvas.width - 4, r);
    ctx.lineTo(canvas.width - 4, canvas.height - r);
    ctx.quadraticCurveTo(canvas.width - 4, canvas.height - 4, canvas.width - r, canvas.height - 4);
    ctx.lineTo(r, canvas.height - 4);
    ctx.quadraticCurveTo(4, canvas.height - 4, 4, canvas.height - r);
    ctx.lineTo(4, r);
    ctx.quadraticCurveTo(4, 4, r, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }),
  );
  // Constant size on screen (sizeAttenuation is off), so labels stay small when zoomed in.
  sprite.scale.set(0.155, 0.058, 1);
  sprite.renderOrder = 1000;
  return sprite;
}

// A fine one-pixel line between two points, drawn on top of the model.
function makeBar(a: THREE.Vector3, b: THREE.Vector3): THREE.Line {
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([a, b]),
    new THREE.LineBasicMaterial({ color: DIM_COLOUR, depthTest: false, depthWrite: false }),
  );
  line.renderOrder = 999;
  return line;
}

// Draws the length (along the hull), the width (across the stern) and, when known, the height
// as red dimension lines with a label on each, around the model.
function buildDimensionAnnotations(model: THREE.Object3D, dims: Required<{ [K in keyof VesselDimensions]: number | null }>): THREE.Group {
  const group = new THREE.Group();
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const y0 = 0.06;
  const tick = 0.22;

  if (dims.lengthM) {
    const z = box.max.z + 0.4;
    const a = new THREE.Vector3(box.min.x, y0, z);
    const b = new THREE.Vector3(box.max.x, y0, z);
    group.add(makeBar(a, b));
    group.add(makeBar(new THREE.Vector3(a.x, y0, z - tick), new THREE.Vector3(a.x, y0, z + tick)));
    group.add(makeBar(new THREE.Vector3(b.x, y0, z - tick), new THREE.Vector3(b.x, y0, z + tick)));
    const label = makeLabel(formatMetres(dims.lengthM));
    label.position.set((a.x + b.x) / 2, y0 + 0.55, z);
    group.add(label);
  }

  if (dims.beamM) {
    const x = box.min.x - 0.4;
    const a = new THREE.Vector3(x, y0, box.min.z);
    const b = new THREE.Vector3(x, y0, box.max.z);
    group.add(makeBar(a, b));
    group.add(makeBar(new THREE.Vector3(x - tick, y0, a.z), new THREE.Vector3(x + tick, y0, a.z)));
    group.add(makeBar(new THREE.Vector3(x - tick, y0, b.z), new THREE.Vector3(x + tick, y0, b.z)));
    const label = makeLabel(formatMetres(dims.beamM));
    label.position.set(x - 0.3, y0 + 0.55, (a.z + b.z) / 2);
    group.add(label);
  }

  if (dims.heightM) {
    const x = box.max.x + 0.4;
    const z = box.max.z;
    const a = new THREE.Vector3(x, 0, z);
    const b = new THREE.Vector3(x, box.max.y, z);
    group.add(makeBar(a, b));
    group.add(makeBar(new THREE.Vector3(x - tick, a.y, z), new THREE.Vector3(x + tick, a.y, z)));
    group.add(makeBar(new THREE.Vector3(x - tick, b.y, z), new THREE.Vector3(x + tick, b.y, z)));
    const label = makeLabel(formatMetres(dims.heightM));
    label.position.set(x, (a.y + b.y) / 2, z + 0.3);
    group.add(label);
  }

  return group;
}

// Frees the textures of a loaded model file (disposeObject frees only geometry and materials).
function disposeModelTextures(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const mat of mats) {
      for (const value of Object.values(mat as unknown as Record<string, unknown>)) {
        if (value && (value as THREE.Texture).isTexture) (value as THREE.Texture).dispose();
      }
    }
  });
}

function disposeDimensionAnnotations(group: THREE.Object3D) {
  group.traverse((child) => {
    const sprite = child as THREE.Sprite;
    if (sprite.isSprite) {
      const mat = sprite.material as THREE.SpriteMaterial;
      mat.map?.dispose();
    }
  });
  disposeObject(group);
}

// Fits a loaded OBJ model to the same scale and orientation as the generic hulls:
// length MODEL_LENGTH along +x, waterline at y = 0.
function normaliseLoadedModel(obj: THREE.Object3D, flip = false): THREE.Group {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const wrapper = new THREE.Group();
  wrapper.add(obj);
  if (size.z > size.x) {
    wrapper.rotation.y = Math.PI / 2;
    wrapper.updateMatrixWorld(true);
  }
  if (flip) {
    wrapper.rotation.y += Math.PI;
    wrapper.updateMatrixWorld(true);
  }
  const fitted = new THREE.Box3().setFromObject(wrapper);
  const fsize = fitted.getSize(new THREE.Vector3());
  const scale = MODEL_LENGTH / Math.max(fsize.x, 0.0001);
  wrapper.scale.setScalar(scale);
  wrapper.updateMatrixWorld(true);
  const final = new THREE.Box3().setFromObject(wrapper);
  const centre = final.getCenter(new THREE.Vector3());
  wrapper.position.x -= centre.x;
  wrapper.position.z -= centre.z;
  wrapper.position.y -= final.min.y + (final.max.y - final.min.y) * 0.3;
  const root = new THREE.Group();
  root.add(wrapper);
  return root;
}

export default function VesselViewer({ vesselClass, height = 300, dimensions }: VesselViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const spec = resolveVesselModel(vesselClass);
  const [failed, setFailed] = useState(false);
  const [usingAsset, setUsingAsset] = useState(false);
  const specKey = spec?.key ?? null;
  const lengthM = dimensions?.lengthM ?? spec?.lengthM ?? null;
  const beamM = dimensions?.beamM ?? spec?.beamM ?? null;
  const heightM = dimensions?.heightM ?? null;
  const dimKey = `${lengthM}|${beamM}|${heightM}`;

  useEffect(() => {
    const mount = mountRef.current;
    if (!spec || !mount) return;

    setFailed(false);
    setUsingAsset(false);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }

    const width = () => Math.max(mount.clientWidth, 200);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width(), height);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width() / height, 0.1, 200);
    camera.position.set(MODEL_LENGTH * 0.86, MODEL_LENGTH * 0.38, MODEL_LENGTH * 0.86);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    // Zoom range: the default camera sits about 1.3 model lengths away. Keeping the range narrow
    // and the scroll step small gives a smooth in-between instead of jumping from tiny to huge.
    controls.minDistance = MODEL_LENGTH * 0.9;
    controls.maxDistance = MODEL_LENGTH * 1.7;
    controls.zoomSpeed = 0.5;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.55;

    scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x1b2a36, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(6, 10, 5);
    scene.add(sun);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(MODEL_LENGTH * 2.4, MODEL_LENGTH * 1.6),
      new THREE.MeshBasicMaterial({ color: 0x0a4a5e, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
    );
    water.rotation.x = -Math.PI / 2;
    scene.add(water);
    const grid = new THREE.GridHelper(MODEL_LENGTH * 2.4, 24, 0x2dd4e0, 0x2dd4e0);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.18;
    grid.position.y = 0.002;
    scene.add(grid);

    let model: THREE.Object3D = buildProceduralVessel(spec);
    scene.add(model);

    let dimGroup: THREE.Group | null = null;
    const refreshDimensions = () => {
      if (dimGroup) {
        scene.remove(dimGroup);
        disposeDimensionAnnotations(dimGroup);
      }
      dimGroup = buildDimensionAnnotations(model, { lengthM, beamM, heightM });
      scene.add(dimGroup);
    };
    refreshDimensions();

    let cancelled = false;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTexture: THREE.Texture | null = null;
    if (spec.modelUrl) {
      const isGltf = /\.(glb|gltf)$/i.test(spec.modelUrl);
      const onLoaded = (obj: THREE.Object3D) => {
        if (cancelled) return;
        if (isGltf) {
          // Keep the file's own materials and textures; give them light to reflect.
          pmrem = new THREE.PMREMGenerator(renderer);
          envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environment = envTexture;
        } else {
          obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.material = new THREE.MeshStandardMaterial({
                color: 0x8d97a1,
                roughness: 0.75,
                metalness: 0.15,
                side: THREE.DoubleSide,
              });
            }
          });
        }
        scene.remove(model);
        disposeObject(model);
        model = normaliseLoadedModel(obj, spec.modelFlip === true);
        scene.add(model);
        refreshDimensions();
        setUsingAsset(true);
      };
      const onError = () => {
        // The file is missing or invalid: keep the generic hull.
      };
      if (isGltf) {
        new GLTFLoader().load(spec.modelUrl, (gltf) => onLoaded(gltf.scene), undefined, onError);
      } else {
        new OBJLoader().load(spec.modelUrl, onLoaded, undefined, onError);
      }
    }

    let frame = 0;
    const tick = () => {
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    tick();

    const observer = new ResizeObserver(() => {
      renderer.setSize(width(), height);
      camera.aspect = width() / height;
      camera.updateProjectionMatrix();
    });
    observer.observe(mount);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      if (dimGroup) {
        scene.remove(dimGroup);
        disposeDimensionAnnotations(dimGroup);
        dimGroup = null;
      }
      disposeModelTextures(scene);
      disposeObject(scene);
      envTexture?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
    // The model is rebuilt only when the resolved class changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specKey, height, dimKey]);

  if (!spec) {
    return (
      <p className="text-xs text-fg-2">
        No 3D reference model is registered for this class
        {vesselClass ? ` (${vesselClass})` : ""}.
      </p>
    );
  }

  if (failed) {
    return (
      <p className="text-xs text-fg-2">
        The 3D view could not start because WebGL is not available in this browser.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={mountRef}
        className="w-full overflow-hidden rounded border border-line bg-bg-0"
        style={{ height }}
      />
      <p className="text-2xs text-fg-2">
        {usingAsset
          ? `Reference model file${spec.modelCredit ? ` (${spec.modelCredit})` : ""} for ${spec.label}.`
          : `Representative model: a generic ${spec.category} hull proportioned to about ${spec.lengthM} m by ${spec.beamM} m.`}{" "}
        The red lines show the vessel dimensions. It is not an exact 3D reconstruction of the photographed vessel. Drag to rotate, scroll to zoom.
      </p>
    </div>
  );
}
