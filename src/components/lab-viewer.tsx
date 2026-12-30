"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { type EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { type OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import type { LabRecipe } from "@/lib/lab";
import type { MachineId } from "@/lib/lab-data";
import { createOutlineComposer, HardwareKit } from "@/lib/lab-kit";
import { buildMachineById } from "@/lib/lab-machines";

function machineForRecipe(recipe: LabRecipe): MachineId {
  if (recipe.domain === "air") return "drone";
  if (recipe.domain === "humanoids") return "dog";
  if (recipe.domain === "core-stack") return "arm";
  return "rover";
}

export function LabViewer({
  recipe,
  assembled,
  exploded,
  selected,
  onSelect,
}: {
  recipe: LabRecipe;
  assembled: number;
  exploded: boolean;
  selected: string | null;
  onSelect: (name: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ recipe, assembled, exploded, selected, onSelect });
  propsRef.current = { recipe, assembled, exploded, selected, onSelect };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.Fog(0x050505, 14, 36);

    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      envRT = pmrem.fromScene(room, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.55;
      room.dispose();
      pmrem.dispose();
    } catch {
      // Studio lights remain active
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 120);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.49;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 0.6);
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(4, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 4;
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    fill.position.set(-5, 3, -4);
    const rim = new THREE.DirectionalLight(0xffe3d6, 0.35);
    rim.position.set(-2, 4, 7);
    scene.add(hemi, key, fill, rim);

    const floorGeo = new THREE.PlaneGeometry(50, 50);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(40, 80, 0x2e2e2e, 0x1a1a1a);
    grid.position.y = 0.002;
    scene.add(grid);

    const kit = new HardwareKit();
    const machineId = machineForRecipe(recipe);
    const built = buildMachineById(kit, machineId);
    scene.add(built.model.root);
    built.model.finalize();

    const defaultState = {
      joints: { base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90 },
      drive: 0,
      turn: 0,
      gait: "Stand",
      gaitSpeed: 1,
      height: 0.5,
      throttle: 0.45,
      armed: false,
      blink: 0,
      exploded: propsRef.current.exploded ? 1 : 0,
      reduced: true,
      sonarPing: false,
      wallCm: 60,
    };
    built.update(0.016, 0, defaultState);
    built.model.root.updateMatrixWorld(true);

    const modelBounds = new THREE.Box3();
    const meshBox = new THREE.Box3();
    built.model.root.traverseVisible((obj) => {
      const meshObj = obj as THREE.Mesh;
      if (!meshObj.isMesh || meshObj.userData.noPick || meshObj.userData.decal) return;
      if (!meshObj.geometry.boundingBox) meshObj.geometry.computeBoundingBox();
      if (meshObj.geometry.boundingBox) {
        meshBox.copy(meshObj.geometry.boundingBox).applyMatrix4(meshObj.matrixWorld);
        modelBounds.union(meshBox);
      }
    });
    const boundsCenter = modelBounds.isEmpty() ? new THREE.Vector3(...built.center) : modelBounds.getCenter(new THREE.Vector3());
    const boundsSize = modelBounds.isEmpty() ? new THREE.Vector3(2, 2, 2) : modelBounds.getSize(new THREE.Vector3());
    const viewDir = new THREE.Vector3(0.62, 0.36, 0.68).normalize();
    let userOrbited = false;
    const onControlStart = () => {
      userOrbited = true;
    };
    controls.addEventListener("start", onControlStart);

    const applyFraming = (w: number, h: number) => {
      const aspect = Math.max(0.5, w / Math.max(1, h));
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const halfY = boundsSize.y * 0.5;
      const halfXZ = Math.hypot(boundsSize.x, boundsSize.z) * 0.45;
      const distV = (halfY * 1.32) / Math.tan(vFov / 2);
      const distH = (halfXZ * 1.25) / Math.tan(hFov / 2);
      const fitDist = Math.max(built.distance * 1.05, Math.max(distV, distH) + halfXZ * 0.55);
      controls.target.copy(boundsCenter);
      camera.position.copy(boundsCenter).addScaledVector(viewDir, fitDist);
      controls.update();
    };
    applyFraming(canvas.clientWidth || 800, canvas.clientHeight || 460);

    let composer: EffectComposer | null = null;
    let outline: OutlinePass | null = null;
    try {
      const created = createOutlineComposer(
        renderer,
        scene,
        camera,
        canvas.clientWidth || 800,
        canvas.clientHeight || 460,
      );
      composer = created.composer;
      outline = created.outline;
    } catch {
      composer = null;
    }

    const partKeys = Object.keys(built.model.parts);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downXY: [number, number] | null = null;

    const onPointerDown = (ev: PointerEvent) => {
      downXY = [ev.clientX, ev.clientY];
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (!downXY) return;
      const moved = Math.hypot(ev.clientX - downXY[0], ev.clientY - downXY[1]);
      downXY = null;
      if (moved >= 6) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(built.model.root, true);
      const hit = hits.find((h) => h.object.userData.part && !h.object.userData.noPick);
      if (hit) {
        const pid = String(hit.object.userData.part);
        const idx = Math.max(0, partKeys.indexOf(pid));
        const recipePart = propsRef.current.recipe.parts[idx % propsRef.current.recipe.parts.length];
        if (recipePart) propsRef.current.onSelect(recipePart.name);
      }
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);

    const resize = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 420;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      if (composer) {
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);
      }
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!userOrbited) applyFraming(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const clock = new THREE.Clock();
    let expVal = propsRef.current.exploded ? 1 : 0;
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = propsRef.current;

      const ratio = p.recipe.parts.length ? p.assembled / p.recipe.parts.length : 1;
      const visibleCount = Math.max(0, Math.round(ratio * partKeys.length));
      partKeys.forEach((pid, index) => {
        const entry = built.model.parts[pid];
        if (!entry.virtual) entry.group.visible = index < visibleCount;
      });

      const targetExp = p.exploded ? 1 : 0;
      expVal += (targetExp - expVal) * Math.min(1, dt * 5);

      if (outline) {
        const selIdx = p.recipe.parts.findIndex((item) => item.name === p.selected);
        const mappedKey = selIdx >= 0 ? partKeys[selIdx % partKeys.length] : null;
        const entry = mappedKey ? built.model.parts[mappedKey] : null;
        outline.selectedObjects = entry ? entry.meshes.filter((m) => !m.userData.decal) : [];
      }

      built.update(dt, elapsed, {
        joints: { base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40, j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90 },
        drive: 0,
        turn: 0,
        gait: "Stand",
        gaitSpeed: 1,
        height: 0.5,
        throttle: 0.45,
        armed: false,
        blink: Math.floor(elapsed * 2),
        exploded: expVal,
        reduced: false,
        sonarPing: false,
        wallCm: 60,
      });

      controls.update();
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener("start", onControlStart);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      composer?.dispose();
      kit.dispose();
      envRT?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [recipe]);

  return (
    <div className="h-[340px] overflow-hidden rounded-xl border border-border bg-[#050505] sm:h-[460px]">
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab touch-none" aria-label="Recipe 3D bench" />
    </div>
  );
}
