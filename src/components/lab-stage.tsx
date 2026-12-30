"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { HardwareKit } from "@/lib/lab-kit";
import { partsFor, type MachineId } from "@/lib/lab-data";
import { buildDogMachine, buildMachineById, type BuiltMachine } from "@/lib/lab-machines";
import { currentTheme, THEME_EVENT } from "@/lib/theme";

export type StagePose = {
  joints: Record<string, number>;
  drive: number;
  turn: number;
  gait: string;
  gaitSpeed: number;
  height: number;
  throttle: number;
  armed: boolean;
  blink: number;
  exploded: boolean;
  labels: boolean;
  highlight: string | null;
  selected: string | null;
  shown: string[] | null;
  reduced: boolean;
  sonarPing?: boolean;
  wallCm?: number;
};

export type StageView = "three" | "front" | "side" | "top";

const ACCENT_COLOR = new THREE.Color(0x1a73e8);

type CameraPreset = { pos: [number, number, number]; target: [number, number, number] };

function presetsForMachine(id: MachineId, built: BuiltMachine): Record<StageView, CameraPreset> {
  if (id === "rover") {
    return {
      three: { pos: [4.8, 3.25, 5.1], target: [0, 1.0, 0] },
      front: { pos: [0, 1.6, 6.4], target: [0, 1.0, 0] },
      side: { pos: [6.4, 1.6, 0], target: [0, 1.0, 0] },
      top: { pos: [0.01, 7.6, 0.25], target: [0, 0.6, 0] },
    };
  }
  const [cx, cy, cz] = built.center;
  const d = built.distance;
  if (id === "board") {
    return {
      three: { pos: [cx + d * 0.44, cy + d * 0.72, cz + d * 0.56], target: [cx, cy, cz] },
      front: { pos: [cx, cy + d * 0.26, cz + d * 0.92], target: [cx, cy, cz] },
      side: { pos: [cx + d * 0.92, cy + d * 0.26, cz], target: [cx, cy, cz] },
      top: { pos: [cx + 0.01, cy + d * 0.98, cz + 0.12], target: [cx, cy, cz] },
    };
  }
  return {
    three: { pos: [cx + d * 0.62, cy + d * 0.44, cz + d * 0.68], target: [cx, cy, cz] },
    front: { pos: [cx, cy + d * 0.14, cz + d], target: [cx, cy, cz] },
    side: { pos: [cx + d, cy + d * 0.14, cz], target: [cx, cy, cz] },
    top: { pos: [cx + 0.01, cy + d * 1.12, cz + 0.24], target: [cx, cy - 0.2, cz] },
  };
}

function isObjectVisible(obj: THREE.Object3D | null): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

export function LabStage({
  machine,
  pose,
  view,
  autoRotate,
  focusPartId,
  focusTick = 0,
  onSelect,
}: {
  machine: MachineId;
  pose: StagePose;
  view: StageView;
  autoRotate: boolean;
  focusPartId?: string | null;
  focusTick?: number;
  onSelect: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const hoverPillRef = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState(false);

  const poseRef = useRef(pose);
  const viewRef = useRef(view);
  const machineRef = useRef(machine);
  const autoRotateRef = useRef(autoRotate);
  const onSelectRef = useRef(onSelect);
  poseRef.current = pose;
  viewRef.current = view;
  machineRef.current = machine;
  autoRotateRef.current = autoRotate;
  onSelectRef.current = onSelect;

  const controllerRef = useRef<{
    switchMachine: (id: MachineId) => void;
    applyView: (v: StageView) => void;
    focusPart: (partId: string) => void;
    syncShown: (shown: string[] | null) => void;
    syncHighlight: () => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const labelsHost = labelsRef.current;
    const hoverPill = hoverPillRef.current;
    if (!container || !canvas) return;

    const isMobile =
      window.matchMedia("(max-width: 800px), (pointer: coarse)").matches ||
      /iPad|iPhone|iPod/.test(navigator.userAgent);
    const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        preserveDrawingBuffer: true,
        powerPreference: isMobile ? "default" : "high-performance",
      });
    } catch {
      setRenderError(true);
      return;
    }

    renderer.setPixelRatio(getDpr());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();

    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.55;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      // Fallback to direct studio lights when PMREM is unavailable
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 200);
    camera.position.set(4.8, 3.25, 5.1);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 0.9;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.49;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 0.6);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-5, 3, -4);
    const rimLight = new THREE.DirectionalLight(0xffe3d6, 0.35);
    rimLight.position.set(-2, 4, 7);
    scene.add(hemi, keyLight, keyLight.target, fillLight, rimLight);

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95 });
    const floorGeo = new THREE.PlaneGeometry(80, 80);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    let grid = new THREE.GridHelper(60, 120, 0x2e2e2e, 0x1a1a1a);
    grid.position.y = 0.002;
    scene.add(grid);

    const bgDark = new THREE.Color(0x050505);
    const bgLight = new THREE.Color(0xf4f4f4);
    scene.background = bgDark.clone();
    scene.fog = new THREE.Fog(0x050505, 16, 42);

    let composer: EffectComposer | null = null;
    let outline: OutlinePass | null = null;
    let directRender = isMobile;
    try {
      if (!isMobile) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        outline = new OutlinePass(new THREE.Vector2(512, 512), scene, camera);
        outline.edgeStrength = 5;
        outline.edgeGlow = 0.35;
        outline.edgeThickness = 1.6;
        outline.pulsePeriod = 0;
        outline.visibleEdgeColor.set(0x1a73e8);
        outline.hiddenEdgeColor.set(0x174ea6);
        composer.addPass(outline);
        composer.addPass(new OutputPass());
      }
    } catch {
      directRender = true;
    }

    const applyThemeColors = () => {
      const dark = currentTheme() === "dark";
      const bg = dark ? bgDark : bgLight;
      (scene.background as THREE.Color).copy(bg);
      if (scene.fog) scene.fog.color.copy(bg);
      floorMat.color.setHex(dark ? 0x0c0c0c : 0xe9e9e9);
      scene.remove(grid);
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
      grid = new THREE.GridHelper(60, 120, dark ? 0x2e2e2e : 0xc4c4c4, dark ? 0x1a1a1a : 0xdadada);
      grid.position.y = 0.002;
      scene.add(grid);
      if (outline) outline.hiddenEdgeColor.set(dark ? "#174ea6" : "#aecbfa");
    };
    applyThemeColors();
    window.addEventListener(THEME_EVENT, applyThemeColors);

    const kit = new HardwareKit();
    const machines: Record<MachineId, BuiltMachine> = {
      rover: buildMachineById(kit, "rover"),
      arm: buildMachineById(kit, "arm"),
      dog: buildMachineById(kit, "dog"),
      drone: buildMachineById(kit, "drone"),
      board: buildMachineById(kit, "board"),
    };

    for (const id of Object.keys(machines) as MachineId[]) {
      const built = machines[id];
      scene.add(built.model.root);
      built.model.finalize();
      built.model.root.visible = id === machineRef.current;
    }

    let currentId: MachineId = machineRef.current;
    let currentBuilt = machines[currentId];
    let hoveredId: string | null = null;
    let explodedVal = poseRef.current.exploded ? 1 : 0;
    let camTween: {
      p0: THREE.Vector3;
      t0: THREE.Vector3;
      p1: THREE.Vector3;
      t1: THREE.Vector3;
      k: number;
    } | null = null;

    const labelButtons = new Map<string, HTMLButtonElement>();
    const prevShown = new Set<string>();
    const flyIn: Record<string, number> = {};

    const syncLabelsDom = () => {
      if (!labelsHost) return;
      labelsHost.innerHTML = "";
      labelButtons.clear();
      const partList = partsFor(currentId);
      partList.forEach((item, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lab-label-chip";
        const num = document.createElement("b");
        num.textContent = String(index + 1);
        const text = document.createElement("span");
        text.textContent = item.name;
        btn.append(num, text);
        btn.onclick = (ev) => {
          ev.stopPropagation();
          onSelectRef.current(item.id);
        };
        btn.onmouseenter = () => {
          hoveredId = item.id;
          syncHighlight();
        };
        btn.onmouseleave = () => {
          hoveredId = null;
          syncHighlight();
        };
        labelsHost.appendChild(btn);
        labelButtons.set(item.id, btn);
      });
    };

    const syncHighlight = () => {
      const parts = currentBuilt.model.parts;
      const selId = poseRef.current.selected || poseRef.current.highlight;
      for (const pid of Object.keys(parts)) {
        const entry = parts[pid];
        const isSelected = pid === selId;
        const isHovered = pid === hoveredId;
        entry.materials.forEach((mat) => {
          const base = mat.userData.baseEmissive as THREE.Color | undefined;
          const baseInt = (mat.userData.baseEmissiveIntensity as number | undefined) ?? 0;
          if (isSelected) {
            mat.emissive.copy(ACCENT_COLOR);
            mat.emissiveIntensity = 0.42;
          } else if (isHovered) {
            mat.emissive.copy(ACCENT_COLOR);
            mat.emissiveIntensity = 0.22;
          } else if (base) {
            mat.emissive.copy(base);
            mat.emissiveIntensity = baseInt;
          }
        });
      }
      if (outline) {
        const selectedObjects = new Set<THREE.Object3D>();
        [selId, hoveredId].forEach((pid) => {
          if (pid && parts[pid]) {
            parts[pid].meshes.forEach((m) => {
              if (!m.userData.decal) selectedObjects.add(m);
            });
          }
        });
        outline.selectedObjects = Array.from(selectedObjects);
        outline.visibleEdgeColor.copy(ACCENT_COLOR);
      }
    };

    const syncShown = (shown: string[] | null) => {
      const parts = currentBuilt.model.parts;
      if (!shown) {
        prevShown.clear();
        for (const pid of Object.keys(parts)) {
          parts[pid].group.visible = true;
          parts[pid].extra.forEach((e) => {
            e.group.visible = true;
          });
        }
        currentBuilt.setExtraPartVisibility?.(null);
        return;
      }

      const activeSet = new Set<string>(shown);
      if (currentId === "rover") {
        if (activeSet.has("chassis")) activeSet.add("casters");
        if (activeSet.has("battery")) activeSet.add("switch");
        if (activeSet.has("controller")) activeSet.add("imu");
        if (activeSet.has("elbowServo")) activeSet.add("upperArm");
        if (shown.length >= 13) activeSet.add("wires");
      }

      for (const pid of Object.keys(parts)) {
        const visible = activeSet.has(pid);
        if (visible && !prevShown.has(pid) && !poseRef.current.reduced) {
          flyIn[pid] = 1;
        }
        if (!visible) delete flyIn[pid];
        if (!parts[pid].virtual) {
          parts[pid].group.visible = visible;
          parts[pid].extra.forEach((e) => {
            e.group.visible = visible;
          });
        }
      }
      currentBuilt.setExtraPartVisibility?.(activeSet);
      prevShown.clear();
      activeSet.forEach((id) => prevShown.add(id));
    };

    const applyView = (v: StageView, instant = false) => {
      const presets = presetsForMachine(currentId, currentBuilt);
      const preset = presets[v] ?? presets.three;
      const offset = currentId === "rover" ? currentBuilt.model.root.position.clone() : new THREE.Vector3();
      const nextPos = new THREE.Vector3(...preset.pos).add(offset);
      const nextTarget = new THREE.Vector3(...preset.target).add(offset);
      if (instant || poseRef.current.reduced) {
        camera.position.copy(nextPos);
        controls.target.copy(nextTarget);
        controls.update();
        camTween = null;
      } else {
        camTween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: nextPos, t1: nextTarget, k: 0 };
      }
    };

    const tmpAnchor = new THREE.Vector3();
    const getAnchorWorld = (partId: string): THREE.Vector3 => {
      const entry = currentBuilt.model.parts[partId];
      if (!entry) return tmpAnchor.set(0, 0, 0);
      return entry.anchor.localToWorld(tmpAnchor.copy(entry.localCenter));
    };

    const focusPart = (partId: string) => {
      const entry = currentBuilt.model.parts[partId];
      if (!entry) return;
      const targetPos = getAnchorWorld(partId).clone();
      const dir =
        entry.dir.lengthSq() > 0.01
          ? entry.dir.clone()
          : camera.position.clone().sub(controls.target);
      if (currentId === "rover") {
        dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), currentBuilt.model.root.rotation.y);
      }
      dir.y = Math.max(dir.y, 0.35) + 0.55;
      dir.normalize();
      const dist = Math.max(1.25, Math.min(4.6, (entry.size || 1) * 2.15 + 0.75));
      const nextPos = targetPos.clone().addScaledVector(dir, dist);
      if (poseRef.current.reduced) {
        camera.position.copy(nextPos);
        controls.target.copy(targetPos);
        controls.update();
        camTween = null;
      } else {
        camTween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: nextPos, t1: targetPos, k: 0 };
      }
    };

    const switchMachine = (id: MachineId) => {
      if (id === currentId) return;
      currentBuilt.model.root.visible = false;
      hoveredId = null;
      currentId = id;
      currentBuilt = machines[id];
      currentBuilt.model.root.visible = true;
      const c = new THREE.Vector3(...currentBuilt.center);
      keyLight.target.position.copy(c);
      keyLight.position.copy(c).add(new THREE.Vector3(4, 8, 5));
      syncLabelsDom();
      syncShown(poseRef.current.shown);
      syncHighlight();
      applyView(viewRef.current, false);
    };

    controllerRef.current = { switchMachine, applyView, focusPart, syncShown, syncHighlight };
    syncLabelsDom();
    syncShown(poseRef.current.shown);
    syncHighlight();
    applyView(viewRef.current, true);

    // Expose read-only inspection helpers for headless verification without affecting production UX
    (window as unknown as Record<string, unknown>).__ROBOATLAS_STAGE__ = {
      setView: (v: StageView) => applyView(v, true),
      focusPart: (pid: string) => {
        const entry = currentBuilt.model.parts[pid];
        if (!entry) return false;
        const targetPos = getAnchorWorld(pid).clone();
        const dir =
          entry.dir.lengthSq() > 0.01
            ? entry.dir.clone()
            : new THREE.Vector3(0.55, 0.75, 0.65);
        dir.y = Math.max(dir.y, 0.45) + 0.55;
        dir.normalize();
        const dist = Math.max(1.15, Math.min(3.8, (entry.size || 1) * 1.9 + 0.55));
        camera.position.copy(targetPos).addScaledVector(dir, dist);
        controls.target.copy(targetPos);
        controls.update();
        return true;
      },
      setCamera: (pos: [number, number, number], target: [number, number, number]) => {
        camera.position.set(...pos);
        controls.target.set(...target);
        controls.update();
      },
      partIds: () => Object.keys(currentBuilt.model.parts),
      machineId: () => currentId,
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointerDownXY: [number, number] | null = null;

    const pickAtPointer = (ev: PointerEvent): string | null => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(currentBuilt.model.root, true);
      for (const hit of hits) {
        const obj = hit.object;
        if (obj.userData.noPick || !obj.userData.part) continue;
        const pid = String(obj.userData.part);
        if (!currentBuilt.model.parts[pid]) continue;
        if (!isObjectVisible(obj)) continue;
        const meshObj = obj as THREE.Mesh;
        if (meshObj.material && !Array.isArray(meshObj.material) && meshObj.material.opacity === 0) continue;
        return pid;
      }
      return null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownXY = [ev.clientX, ev.clientY];
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (!pointerDownXY) return;
      const distMoved = Math.hypot(ev.clientX - pointerDownXY[0], ev.clientY - pointerDownXY[1]);
      pointerDownXY = null;
      if (distMoved < 6) {
        const pid = pickAtPointer(ev);
        if (pid) onSelectRef.current(pid);
        if (ev.pointerType !== "mouse") {
          hoveredId = pid;
          syncHighlight();
        }
      }
    };
    const onPointerMove = (ev: PointerEvent) => {
      if (pointerDownXY || ev.pointerType === "touch") return;
      const pid = pickAtPointer(ev);
      if (pid !== hoveredId) {
        hoveredId = pid;
        canvas.style.cursor = pid ? "pointer" : "grab";
        syncHighlight();
      }
    };
    const onPointerLeave = () => {
      hoveredId = null;
      canvas.style.cursor = "grab";
      syncHighlight();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = getDpr();
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      renderer.setSize(rect.width, rect.height, false);
      if (composer) {
        composer.setPixelRatio(dpr);
        composer.setSize(rect.width, rect.height);
      }
      camera.aspect = rect.width / rect.height;
      camera.fov = rect.width < 600 ? 48 : 36;
      camera.updateProjectionMatrix();
    };
    let resizeRaf = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    });
    resizeObserver.observe(container);
    resize();

    const liftBounds = new THREE.Box3();
    const meshBounds = new THREE.Box3();
    const liftAboveFloor = () => {
      const rootObj = currentBuilt.model.root;
      rootObj.position.y = 0;
      if (explodedVal < 0.002) return;
      rootObj.updateMatrixWorld(true);
      liftBounds.makeEmpty();
      rootObj.traverseVisible((obj) => {
        const m = obj as THREE.Mesh;
        if (!m.isMesh || m.userData.noPick || m.userData.decal) return;
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (mat && mat.transparent && mat.opacity < 0.05) return;
        if ((m as THREE.InstancedMesh).isInstancedMesh) {
          const im = m as THREE.InstancedMesh;
          if (!im.boundingBox) im.computeBoundingBox();
          if (im.boundingBox) meshBounds.copy(im.boundingBox).applyMatrix4(im.matrixWorld);
        } else {
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
          if (m.geometry.boundingBox) meshBounds.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
        }
        liftBounds.union(meshBounds);
      });
      if (liftBounds.isEmpty()) return;
      const lift = Math.max(0, 0.01 - liftBounds.min.y);
      rootObj.position.y = lift * Math.min(1, explodedVal * 3);
      rootObj.updateMatrixWorld(true);
    };

    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    const rotAxis = new THREE.Vector3(0, 1, 0);
    let rafId = 0;
    let disposed = false;

    const placeDomAtPart = (el: HTMLElement, partId: string, rect: DOMRect) => {
      const worldPt = getAnchorWorld(partId);
      projVec.copy(worldPt).project(camera);
      if (projVec.z > 1) {
        el.style.display = "none";
        return;
      }
      el.style.display = "";
      const sx = (projVec.x * 0.5 + 0.5) * rect.width;
      const sy = (-projVec.y * 0.5 + 0.5) * rect.height;
      el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%)`;
    };

    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = poseRef.current;

      const targetExp = p.exploded ? 1 : 0;
      explodedVal = p.reduced ? targetExp : explodedVal + (targetExp - explodedVal) * Math.min(1, dt * 5);

      for (const fid of Object.keys(flyIn)) {
        flyIn[fid] = Math.max(0, flyIn[fid] - dt * 1.4);
        if (flyIn[fid] <= 0) delete flyIn[fid];
      }

      currentBuilt.update(dt, elapsed, {
        joints: p.joints,
        drive: p.drive,
        turn: p.turn,
        gait: p.gait,
        gaitSpeed: p.gaitSpeed,
        height: p.height,
        throttle: p.throttle,
        armed: p.armed,
        blink: p.blink,
        exploded: explodedVal,
        reduced: p.reduced,
        sonarPing: Boolean(p.sonarPing),
        wallCm: p.wallCm ?? 60,
        flyIn,
      });

      if (currentId === "rover" && !p.reduced && (p.drive !== 0 || p.turn !== 0)) {
        const rp = currentBuilt.model.root.position;
        controls.target.x += (rp.x - controls.target.x) * 0.05;
        controls.target.z += (rp.z - controls.target.z) * 0.05;
        keyLight.target.position.set(rp.x, 0.8, rp.z);
        keyLight.position.set(rp.x + 4, 8, rp.z + 5);
      }

      liftAboveFloor();

      if (autoRotateRef.current && !p.reduced) {
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(rotAxis, 0.25 * dt);
        camera.position.copy(controls.target).add(offset);
      }

      if (camTween) {
        camTween.k = Math.min(1, camTween.k + dt * 1.7);
        const eased = 1 - Math.pow(1 - camTween.k, 3);
        camera.position.lerpVectors(camTween.p0, camTween.p1, eased);
        controls.target.lerpVectors(camTween.t0, camTween.t1, eased);
        if (camTween.k >= 1) camTween = null;
      }

      controls.update();

      const rect = container.getBoundingClientRect();
      if (labelsHost) {
        labelsHost.style.display = p.labels ? "" : "none";
        if (p.labels) {
          labelButtons.forEach((btn, pid) => {
            const entry = currentBuilt.model.parts[pid];
            const vis = entry && (entry.virtual ? isObjectVisible(entry.group) : entry.group.visible);
            if (!vis) {
              btn.style.display = "none";
              return;
            }
            placeDomAtPart(btn, pid, rect);
            btn.classList.toggle("is-active", pid === p.selected || pid === p.highlight);
            btn.classList.toggle("is-hover", pid === hoveredId);
          });
        }
      }

      if (hoverPill) {
        if (hoveredId && !p.labels && currentBuilt.model.parts[hoveredId]) {
          const list = partsFor(currentId);
          const idx = list.findIndex((item) => item.id === hoveredId);
          const name = idx >= 0 ? list[idx].name : hoveredId;
          hoverPill.innerHTML = "";
          const badge = document.createElement("b");
          badge.textContent = String(idx >= 0 ? idx + 1 : "•");
          const label = document.createElement("span");
          label.textContent = name;
          const hint = document.createElement("i");
          hint.textContent = "click to inspect";
          hoverPill.append(badge, label, hint);
          placeDomAtPart(hoverPill, hoveredId, rect);
        } else {
          hoverPill.style.display = "none";
        }
      }

      if (directRender || !composer) {
        renderer.render(scene, camera);
      } else {
        try {
          composer.render();
        } catch {
          directRender = true;
          renderer.setRenderTarget(null);
          renderer.render(scene, camera);
        }
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener(THEME_EVENT, applyThemeColors);
      cancelAnimationFrame(resizeRaf);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      controls.dispose();
      composer?.dispose();
      kit.dispose();
      envRT?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
      renderer.dispose();
      delete (window as unknown as Record<string, unknown>).__ROBOATLAS_STAGE__;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.switchMachine(machine);
  }, [machine]);

  useEffect(() => {
    controllerRef.current?.applyView(view);
  }, [view]);

  useEffect(() => {
    controllerRef.current?.syncShown(pose.shown);
  }, [pose.shown, machine]);

  useEffect(() => {
    controllerRef.current?.syncHighlight();
  }, [pose.selected, pose.highlight, machine]);

  useEffect(() => {
    if (focusTick > 0 && focusPartId) {
      controllerRef.current?.focusPart(focusPartId);
    }
  }, [focusTick, focusPartId]);

  if (renderError) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center bg-[#050505] p-6 text-center text-white">
        <p className="text-sm font-medium">3D WebGL stage unavailable in this browser.</p>
        <p className="mt-1 text-xs text-[#9a9a9a]">All wiring, coding, schematic, calculator, and catalog modes remain active.</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full min-h-[420px] w-full overflow-hidden bg-[#050505] dark:bg-[#050505]">
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
        aria-label="3D robot workbench. Drag to rotate, scroll to zoom, click any part."
      />
      <div ref={labelsRef} className="pointer-events-none absolute inset-0" style={{ display: "none" }} />
      <div ref={hoverPillRef} className="lab-hover-pill" style={{ display: "none" }} />
    </div>
  );
}

export function SimDogStage({
  friction,
  payload,
  reduced,
}: {
  friction: number;
  payload: number;
  reduced: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ friction, payload, reduced });
  stateRef.current = { friction, payload, reduced };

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
    scene.fog = new THREE.Fog(0x050505, 10, 24);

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
      // Ignore PMREM failure
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 80);
    camera.position.set(2.8, 1.8, 3.2);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.target.set(0, 0.85, 0);
    controls.maxPolarAngle = Math.PI * 0.49;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x3a3a3a, 0.6);
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(4, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    const fill = new THREE.DirectionalLight(0xffffff, 0.45);
    fill.position.set(-4, 2, -3);
    scene.add(hemi, key, fill);

    const floorGeo = new THREE.PlaneGeometry(30, 30);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(20, 40, 0x2e2e2e, 0x1a1a1a);
    grid.position.y = 0.002;
    scene.add(grid);

    const kit = new HardwareKit();
    const dog = buildDogMachine(kit);
    scene.add(dog.model.root);
    dog.model.finalize();

    const payloadBox = kit.addMesh(
      kit.geom.roundedBox(0.32, 0.12, 0.46, 0.02, 2),
      kit.mat(0x1a73e8, { roughness: 0.42 }),
      0,
      1.42,
      0,
      dog.model.root,
    );

    const resize = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 288;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const clock = new THREE.Clock();
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      floorMat.color.setHex(st.friction < 0.4 ? 0x191612 : 0x0c0c0c);
      payloadBox.visible = st.payload > 0.15;
      payloadBox.scale.set(0.8 + st.payload * 0.12, 0.6 + st.payload * 0.25, 0.8 + st.payload * 0.12);

      dog.update(dt, elapsed, {
        joints: {},
        drive: 0,
        turn: 0,
        gait: "Trot",
        gaitSpeed: 0.65 + st.friction,
        height: 0.5,
        throttle: 0,
        armed: false,
        blink: 0,
        exploded: 0,
        reduced: st.reduced,
        sonarPing: false,
        wallCm: 60,
      });

      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      kit.dispose();
      envRT?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="h-72 overflow-hidden rounded-xl border border-border bg-[#050505]">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" aria-label="Sim-to-Real quadruped preview" />
    </div>
  );
}
