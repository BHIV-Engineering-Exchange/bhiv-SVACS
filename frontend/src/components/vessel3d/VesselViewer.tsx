import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { resolveVesselModel } from "@/domain/vesselModels";
import { buildProceduralVessel, disposeObject, MODEL_LENGTH } from "./buildVessel";

interface VesselViewerProps {
  vesselClass: string | null | undefined;
  height?: number;
}

// Fits a loaded OBJ model to the same scale and orientation as the generic hulls:
// length MODEL_LENGTH along +x, waterline at y = 0.
function normaliseLoadedModel(obj: THREE.Object3D): THREE.Group {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const wrapper = new THREE.Group();
  wrapper.add(obj);
  if (size.z > size.x) {
    wrapper.rotation.y = Math.PI / 2;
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

export default function VesselViewer({ vesselClass, height = 300 }: VesselViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const spec = resolveVesselModel(vesselClass);
  const [failed, setFailed] = useState(false);
  const [usingAsset, setUsingAsset] = useState(false);
  const specKey = spec?.key ?? null;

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
    camera.position.set(MODEL_LENGTH * 0.72, MODEL_LENGTH * 0.34, MODEL_LENGTH * 0.72);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controls.minDistance = MODEL_LENGTH * 0.5;
    controls.maxDistance = MODEL_LENGTH * 3;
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

    let cancelled = false;
    if (spec.modelUrl) {
      new OBJLoader().load(
        spec.modelUrl,
        (obj) => {
          if (cancelled) return;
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
          scene.remove(model);
          disposeObject(model);
          model = normaliseLoadedModel(obj);
          scene.add(model);
          setUsingAsset(true);
        },
        undefined,
        () => {
          // The file is missing or invalid: keep the generic hull.
        },
      );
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
      disposeObject(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
    // The model is rebuilt only when the resolved class changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specKey, height]);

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
        It is not an exact 3D reconstruction of the photographed vessel. Drag to rotate, scroll to zoom.
      </p>
    </div>
  );
}
