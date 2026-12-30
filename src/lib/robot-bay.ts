import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HardwareKit } from "@/lib/lab-kit";

export type RobotKind = "ground" | "air" | "water" | "space" | "humanoids";
export type BayParams = Record<string, number>;

type BayHandle = {
  setParams: (params: BayParams) => void;
  setTheme: (theme: "light" | "dark") => void;
  dispose: () => void;
};

function buildGroundBay(kit: HardwareKit) {
  const root = new THREE.Group();
  const deckMat = kit.mat(0x222428, { metalness: 0.52, roughness: 0.38 });
  kit.addMesh(kit.geom.roundedBox(1.5, 0.08, 0.9, 0.025, 2), deckMat, 0, 0.44, 0, root);
  kit.addMesh(kit.geom.roundedBox(1.22, 0.05, 0.68, 0.02, 2), kit.pal.brushedAluminum, 0, 0.54, 0, root);
  for (const [sx, sz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) {
    kit.standoff(root, sx, 0.49, sz, 0.08, 0.022);
    kit.socketBolt(root, sx, 0.565, sz, 0.85);
  }
  kit.addMesh(kit.geom.roundedBox(0.42, 0.12, 0.28, 0.02, 2), kit.mat(0x14161a, { roughness: 0.55 }), -0.25, 0.59, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.38, 0.025, 0.26, 0.008, 2), kit.mat(0x00838c, { roughness: 0.42 }), 0.24, 0.58, 0, root);
  kit.icChip(root, 0.12, 0.12, 0.24, 0.592, 0, "MCU", { pinCount: 8, fontSize: 34 });
  kit.addMesh(kit.geom.cylinder(0.14, 0.15, 0.07, 28), kit.pal.anodizedBlack, 0, 0.6, 0, root);
  const lidar = kit.group(root, 0, 0.66, 0);
  kit.addMesh(kit.geom.cylinder(0.11, 0.12, 0.07, 28), kit.mat(0x23252a, { metalness: 0.45, roughness: 0.32 }), 0, 0, 0, lidar);
  kit.addMesh(kit.geom.roundedBox(0.08, 0.035, 0.025, 0.005, 1), kit.pal.lensGlass, 0, 0, 0.11, lidar);

  const wheels: THREE.Group[] = [];
  for (const [x, z] of [[-0.48, 0.52], [0.48, 0.52], [-0.48, -0.52], [0.48, -0.52]] as const) {
    const wg = kit.group(root, x, 0.22, z);
    kit.addMesh(kit.geom.cylinder(0.22, 0.22, 0.14, 32), kit.pal.rubber, 0, 0, 0, wg, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.cylinder(0.14, 0.14, 0.15, 24), kit.pal.aluminum, 0, 0, 0, wg, Math.PI / 2, 0, 0);
    kit.socketBolt(wg, 0, 0, z > 0 ? 0.08 : -0.08, 0.9, z > 0 ? "z" : "-z");
    wheels.push(wg);
  }
  return { root, wheels, lidar };
}

function buildAirBay(kit: HardwareKit) {
  const root = new THREE.Group();
  const carbon = kit.mat(0xffffff, { map: kit.carbonWeaveTexture(), roughness: 0.35, metalness: 0.3 });
  kit.addMesh(kit.geom.roundedBox(0.6, 0.04, 0.84, 0.02, 2), carbon, 0, 0.72, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.54, 0.03, 0.76, 0.02, 2), carbon, 0, 0.96, 0, root);
  for (const [sx, sz] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) {
    kit.standoff(root, sx, 0.84, sz, 0.22, 0.02, kit.pal.brushedAluminum);
    kit.socketBolt(root, sx, 0.975, sz, 0.7);
  }
  kit.addMesh(kit.geom.roundedBox(0.32, 0.14, 0.52, 0.03, 2), kit.mat(0x1f2126, { roughness: 0.5 }), 0, 1.04, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.14, 0.14, 0.14, 0.02, 2), kit.pal.anodizedBlack, 0, 0.84, 0.36, root);
  kit.addMesh(kit.geom.cylinder(0.05, 0.055, 0.05, 24), kit.pal.lensGlass, 0, 0.84, 0.44, root, Math.PI / 2, 0, 0);

  const props: THREE.Group[] = [];
  for (const [x, z] of [[-0.68, 0.68], [0.68, 0.68], [-0.68, -0.68], [0.68, -0.68]] as const) {
    kit.addMesh(kit.geom.roundedBox(0.96, 0.04, 0.11, 0.015, 2), carbon, x * 0.5, 0.72, z * 0.5, root, 0, -Math.atan2(z, x), 0);
    kit.addMesh(kit.geom.cylinder(0.1, 0.1, 0.09, 24), kit.pal.copper, x, 0.77, z, root);
    kit.addMesh(kit.geom.cylinder(0.11, 0.11, 0.04, 24), kit.pal.accentBlue, x, 0.82, z, root);
    const hub = kit.group(root, x, 0.86, z);
    kit.addMesh(kit.geom.cylinder(0.04, 0.04, 0.03, 18), kit.pal.steel, 0, 0, 0, hub);
    for (let k = 0; k < 3; k += 1) {
      const b = kit.group(hub);
      b.rotation.y = (k * Math.PI * 2) / 3;
      kit.addMesh(kit.geom.roundedBox(0.38, 0.01, 0.07, 0.005, 1), kit.pal.accentBlue, 0.22, 0, 0, b, 0.25, 0, 0);
    }
    props.push(hub);
  }
  return { root, props };
}

function buildWaterBay(kit: HardwareKit) {
  const root = new THREE.Group();
  const hullMat = kit.mat(0xf2b51d, { roughness: 0.36, metalness: 0.12 });
  kit.addMesh(kit.geom.roundedBox(1.2, 0.1, 0.65, 0.02, 2), kit.pal.anodizedBlack, 0, 0.94, 0, root);
  kit.addMesh(kit.geom.cylinder(0.26, 0.26, 0.95, 28), hullMat, 0, 0.7, 0, root, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.sphere(0.24, 24), kit.pal.lensGlass, 0.48, 0.7, 0, root);
  for (const sx of [-0.3, 0.3]) {
    kit.addMesh(kit.geom.roundedBox(0.06, 0.32, 0.56, 0.02, 2), kit.pal.brushedAluminum, sx, 0.72, 0, root);
    kit.socketBolt(root, sx, 0.99, 0.22, 0.8);
    kit.socketBolt(root, sx, 0.99, -0.22, 0.8);
  }
  const thrusters: THREE.Mesh[] = [];
  for (const [y, z] of [[0.56, 0.36], [0.56, -0.36], [0.84, 0.36], [0.84, -0.36]] as const) {
    const t = kit.addMesh(kit.geom.cylinder(0.09, 0.09, 0.22, 24), kit.pal.darkSteel, -0.66, y, z, root, 0, 0, Math.PI / 2);
    kit.addMesh(kit.geom.torus(0.09, 0.015, 8, 24), kit.pal.accentBlue, -0.56, y, z, root, 0, Math.PI / 2, 0);
    thrusters.push(t);
  }
  kit.cableTube(root, [[-0.55, 0.92, 0], [-0.3, 1.35, 0], [0.1, 1.75, 0]], 0.018, kit.pal.wireYellow, 20);
  return { root, thrusters };
}

function buildSpaceBay(kit: HardwareKit) {
  const root = new THREE.Group();
  kit.addMesh(kit.geom.roundedBox(1.3, 0.32, 0.8, 0.04, 3), kit.pal.ceramicWhite, 0, 0.5, 0, root);
  kit.addMesh(kit.geom.roundedBox(1.1, 0.04, 0.55, 0.01, 2), kit.mat(0x1b4586, { metalness: 0.4, roughness: 0.25 }), -0.1, 0.69, 0, root);
  kit.addMesh(kit.geom.cylinder(0.04, 0.045, 0.72, 18), kit.pal.brushedAluminum, 0.24, 0.98, 0, root);
  const head = kit.group(root, 0.24, 1.34, 0);
  kit.addMesh(kit.geom.roundedBox(0.28, 0.16, 0.22, 0.03, 2), kit.pal.anodizedBlack, 0, 0, 0, head);
  for (const zOff of [-0.055, 0.055]) {
    kit.addMesh(kit.geom.cylinder(0.032, 0.032, 0.02, 18), kit.pal.lensGlass, 0.145, 0, zOff, head, 0, 0, Math.PI / 2);
  }
  const wheels: THREE.Mesh[] = [];
  for (const x of [-0.48, 0, 0.48]) {
    for (const z of [-0.52, 0.52]) {
      const wheel = kit.addMesh(kit.geom.cylinder(0.2, 0.2, 0.15, 28), kit.pal.darkSteel, x, 0.2, z, root, Math.PI / 2, 0, 0);
      kit.addMesh(kit.geom.cylinder(0.08, 0.08, 0.17, 18), kit.pal.aluminum, 0, 0, 0, wheel);
      wheels.push(wheel);
    }
  }
  return { root, wheels, head };
}

function buildHumanoidBay(kit: HardwareKit) {
  const root = new THREE.Group();
  const shell = kit.mat(0xe4e6e9, { roughness: 0.38, metalness: 0.08 });
  const joint = kit.mat(0x222428, { metalness: 0.5, roughness: 0.35 });
  kit.addMesh(kit.geom.roundedBox(0.42, 0.18, 0.24, 0.04, 2), shell, 0, 1.05, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.5, 0.55, 0.28, 0.06, 3), joint, 0, 1.42, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.28, 0.16, 0.05, 0.02, 2), kit.pal.accentBlue, 0, 1.48, 0.15, root);
  kit.addMesh(kit.geom.sphere(0.16, 24), shell, 0, 1.85, 0, root);
  kit.addMesh(kit.geom.roundedBox(0.22, 0.07, 0.04, 0.02, 2), kit.pal.lensGlass, 0, 1.86, 0.14, root);
  const limbs: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const thigh = kit.addMesh(kit.geom.roundedBox(0.12, 0.42, 0.12, 0.03, 2), kit.pal.brushedAluminum, side * 0.12, 0.78, 0, root);
    const shin = kit.addMesh(kit.geom.roundedBox(0.1, 0.4, 0.1, 0.03, 2), shell, side * 0.12, 0.38, 0, root);
    kit.addMesh(kit.geom.roundedBox(0.12, 0.06, 0.22, 0.02, 2), joint, side * 0.12, 0.16, 0.04, root);
    const arm = kit.addMesh(kit.geom.roundedBox(0.1, 0.48, 0.1, 0.03, 2), kit.pal.brushedAluminum, side * 0.36, 1.38, 0, root);
    limbs.push(thigh, shin, arm);
  }
  return { root, limbs };
}

export function mountRobotBay(
  canvas: HTMLCanvasElement,
  kind: RobotKind,
  theme: "light" | "dark",
  reducedMotion: boolean,
): BayHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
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

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 100);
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

  const floorGeo = new THREE.PlaneGeometry(60, 60);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  let grid = new THREE.GridHelper(40, 80, 0x2e2e2e, 0x1a1a1a);
  grid.position.y = 0.002;
  scene.add(grid);

  const kit = new HardwareKit();
  const ground = kind === "ground" ? buildGroundBay(kit) : null;
  const air = kind === "air" ? buildAirBay(kit) : null;
  const water = kind === "water" ? buildWaterBay(kit) : null;
  const space = kind === "space" ? buildSpaceBay(kit) : null;
  const human = kind === "humanoids" ? buildHumanoidBay(kit) : null;
  const modelRoot = ground?.root || air?.root || water?.root || space?.root || human?.root;
  if (modelRoot) scene.add(modelRoot);

  const applyTheme = (next: "light" | "dark") => {
    const dark = next === "dark";
    const bg = dark ? 0x050505 : 0xf4f4f4;
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, 14, 34);
    floorMat.color.setHex(dark ? 0x0c0c0c : 0xe9e9e9);
    scene.remove(grid);
    grid.geometry.dispose();
    (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
    grid = new THREE.GridHelper(40, 80, dark ? 0x2e2e2e : 0xc4c4c4, dark ? 0x1a1a1a : 0xdadada);
    grid.position.y = 0.002;
    scene.add(grid);
  };
  applyTheme(theme);

  let params: BayParams = {};
  let yaw = 0.72;
  let pitch = 0.38;
  const dist = kind === "humanoids" ? 4.4 : 3.8;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let frame = 0;
  let raf = 0;

  const resize = () => {
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 420;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const placeCamera = () => {
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist + 0.7,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(0, kind === "humanoids" ? 1 : 0.55, 0);
  };

  const onPointerDown = (event: PointerEvent) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) return;
    yaw -= (event.clientX - lastX) * 0.008;
    pitch = Math.min(1.1, Math.max(0.08, pitch + (event.clientY - lastY) * 0.006));
    lastX = event.clientX;
    lastY = event.clientY;
  };
  const onPointerUp = () => {
    dragging = false;
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerUp);
  window.addEventListener("resize", resize);

  const tick = () => {
    const t = reducedMotion ? 0.4 : frame / 60;
    if (ground) {
      const left = params.leftRpm ?? 40;
      const right = params.rightRpm ?? 40;
      ground.wheels.forEach((wheel, index) => {
        const rpm = index % 2 === 0 ? left : right;
        wheel.rotation.x = reducedMotion ? 0.4 : t * rpm * 0.12;
      });
      ground.lidar.rotation.y = reducedMotion ? 0 : t * 2.4;
      ground.root.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.25) * 0.15;
    }
    if (air) {
      const throttle = Math.min(1, Math.max(0.15, (params.throttle ?? 55) / 100));
      air.props.forEach((prop, index) => {
        prop.rotation.y = reducedMotion ? index : t * (8 + throttle * 22) * (index % 2 === 0 ? 1 : -1);
      });
      air.root.position.y = reducedMotion ? 0.15 : 0.15 + Math.sin(t * 1.6) * 0.05;
      air.root.rotation.z = -((params.roll ?? 0) * Math.PI) / 180;
      air.root.rotation.x = ((params.pitch ?? 0) * Math.PI) / 180;
    }
    if (water) {
      const surge = params.surge ?? 0.4;
      water.thrusters.forEach((thruster, index) => {
        thruster.rotation.x = reducedMotion ? 0 : t * (3 + surge * 6) * (index % 2 === 0 ? 1 : -1);
      });
      water.root.position.y = reducedMotion ? 0 : Math.sin(t * 1.2) * 0.06;
    }
    if (space) {
      const slope = ((params.slope ?? 10) * Math.PI) / 180;
      const speed = params.speed ?? 0.2;
      space.root.rotation.z = Math.max(-0.55, Math.min(0.55, slope * 0.45));
      space.wheels.forEach((wheel) => {
        wheel.rotation.x = reducedMotion ? 0.2 : t * speed * 4;
      });
      space.head.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.6) * 0.35;
    }
    if (human) {
      const cadence = params.cadence ?? 1.5;
      const lean = ((params.lean ?? 4) * Math.PI) / 180;
      human.root.rotation.z = -lean * 0.6;
      human.limbs.forEach((limb, index) => {
        limb.rotation.x = reducedMotion ? 0 : Math.sin(t * cadence * 3 + index) * 0.22;
      });
    }
    frame += 1;
    placeCamera();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };

  resize();
  tick();

  return {
    setParams(next) {
      params = next;
    },
    setTheme(next) {
      applyTheme(next);
    },
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerUp);
      window.removeEventListener("resize", resize);
      kit.dispose();
      envRT?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
