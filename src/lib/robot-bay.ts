import * as THREE from "three";

export type RobotKind = "ground" | "air" | "water" | "space" | "humanoids";
export type BayParams = Record<string, number>;

type BayHandle = {
  setParams: (params: BayParams) => void;
  setTheme: (theme: "light" | "dark") => void;
  dispose: () => void;
};

function material(color: string, metal = 0.28, rough = 0.46) {
  return new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough });
}

function enableShadows(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

function box(w: number, h: number, d: number, color: string) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
}

function cyl(r: number, h: number, color: string, segments = 20) {
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segments), material(color, 0.5, 0.35));
}

function buildGround() {
  const root = new THREE.Group();
  const chassis = box(1.5, 0.28, 0.9, "#1b2833");
  chassis.position.y = 0.38;
  const bumper = box(1.56, 0.08, 0.96, "#243240");
  bumper.position.y = 0.28;
  const deck = box(1.18, 0.07, 0.68, "#c5d0d8");
  deck.position.y = 0.56;
  const lidarBase = cyl(0.18, 0.05, "#243140");
  lidarBase.position.y = 0.62;
  const lidar = cyl(0.15, 0.12, "#3dbe9a");
  lidar.position.y = 0.7;
  const wheels: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.48, 0.52], [0.48, 0.52], [-0.48, -0.52], [0.48, -0.52]] as const) {
    const wheel = cyl(0.22, 0.16, "#3d474f");
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.22, z);
    const hub = cyl(0.08, 0.18, "#d5dee4");
    wheel.add(hub);
    wheels.push(wheel);
    root.add(wheel);
  }
  root.add(chassis, bumper, deck, lidarBase, lidar);
  return { root, wheels, lidar };
}

function buildAir() {
  const root = new THREE.Group();
  const body = box(0.72, 0.2, 0.46, "#243140");
  body.position.y = 0.92;
  const canopy = box(0.42, 0.1, 0.28, "#d5dee4");
  canopy.position.y = 1.06;
  const camera = box(0.16, 0.12, 0.16, "#0d1216");
  camera.position.set(0, 0.76, 0.2);
  const props: THREE.Group[] = [];
  for (const [x, z] of [[-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]] as const) {
    const arm = box(0.78, 0.05, 0.08, "#8aa0ad");
    arm.position.set(x / 2, 0.94, z / 2);
    arm.rotation.y = -Math.atan2(z, x);
    const hub = new THREE.Group();
    hub.position.set(x, 1.0, z);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.015, 28), material("#c5d0d6", 0.15, 0.35));
    const blade = box(0.62, 0.02, 0.06, "#e7eef2");
    const motor = cyl(0.07, 0.08, "#3dbe9a");
    hub.add(disc, blade, motor);
    props.push(hub);
    root.add(arm, hub);
  }
  for (const side of [-1, 1] as const) {
    const skid = box(0.08, 0.04, 0.72, "#8aa0ad");
    skid.position.set(side * 0.28, 0.52, 0);
    const strutA = cyl(0.02, 0.28, "#8aa0ad");
    strutA.position.set(side * 0.28, 0.68, 0.22);
    const strutB = cyl(0.02, 0.28, "#8aa0ad");
    strutB.position.set(side * 0.28, 0.68, -0.22);
    root.add(skid, strutA, strutB);
  }
  root.add(body, canopy, camera);
  return { root, props };
}

function buildWater() {
  const root = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.1, 6, 16), material("#d6a23a", 0.18, 0.38));
  hull.rotation.z = Math.PI / 2;
  hull.position.y = 0.7;
  const frame = box(1.15, 0.08, 0.5, "#1b242c");
  frame.position.y = 0.98;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), material("#9fd7ff", 0.1, 0.15));
  dome.position.set(0.62, 0.7, 0);
  const thrusters: THREE.Mesh[] = [];
  for (const [y, z] of [[0.55, 0.38], [0.55, -0.38], [0.85, 0.38], [0.85, -0.38]] as const) {
    const thruster = cyl(0.08, 0.22, "#1b242c");
    thruster.rotation.z = Math.PI / 2;
    thruster.position.set(-0.7, y, z);
    thrusters.push(thruster);
    root.add(thruster);
  }
  const tether = cyl(0.015, 1.4, "#c5d0d6");
  tether.position.set(-0.1, 1.5, 0);
  root.add(hull, frame, dome, tether);
  return { root, thrusters, hull };
}

function buildSpace() {
  const root = new THREE.Group();
  const body = box(1.3, 0.32, 0.8, "#e8edf2");
  body.position.y = 0.48;
  const mast = cyl(0.04, 0.7, "#9aa7b2");
  mast.position.set(0.2, 0.95, 0);
  const head = box(0.28, 0.16, 0.2, "#1b242c");
  head.position.set(0.2, 1.32, 0);
  const panel = box(1.1, 0.04, 0.55, "#1d4f8f");
  panel.position.set(-0.1, 0.7, 0);
  const wheels: THREE.Mesh[] = [];
  for (const x of [-0.48, 0, 0.48]) {
    for (const z of [-0.52, 0.52]) {
      const wheel = cyl(0.2, 0.16, "#6b7782");
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.2, z);
      const hub = cyl(0.07, 0.18, "#d5dee4");
      wheel.add(hub);
      wheels.push(wheel);
      root.add(wheel);
    }
  }
  root.add(body, mast, head, panel);
  return { root, wheels, head };
}

function buildHumanoid() {
  const root = new THREE.Group();
  const pelvis = box(0.42, 0.18, 0.24, "#d5dee4");
  pelvis.position.y = 1.05;
  const torso = box(0.5, 0.55, 0.28, "#243140");
  torso.position.y = 1.42;
  const chest = box(0.28, 0.18, 0.08, "#3dbe9a");
  chest.position.set(0, 1.48, 0.16);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), material("#e7efe8", 0.2, 0.4));
  head.position.y = 1.84;
  const visor = box(0.2, 0.06, 0.04, "#1b242c");
  visor.position.set(0, 1.86, 0.14);
  const limbs: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const thigh = box(0.12, 0.42, 0.12, "#8aa0ad");
    thigh.position.set(side * 0.12, 0.78, 0);
    const shin = box(0.1, 0.4, 0.1, "#c5d0d6");
    shin.position.set(side * 0.12, 0.38, 0);
    const foot = box(0.12, 0.06, 0.22, "#243140");
    foot.position.set(side * 0.12, 0.16, 0.04);
    const arm = box(0.1, 0.48, 0.1, "#8aa0ad");
    arm.position.set(side * 0.36, 1.38, 0);
    limbs.push(thigh, shin, arm);
    root.add(thigh, shin, foot, arm);
  }
  root.add(pelvis, torso, chest, head, visor);
  return { root, limbs, torso, head };
}

export function mountRobotBay(
  canvas: HTMLCanvasElement,
  kind: RobotKind,
  theme: "light" | "dark",
  reducedMotion: boolean,
): BayHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x2a343d, 1.05);
  const key = new THREE.DirectionalLight(0xffffff, 1.45);
  key.position.set(3.2, 5.4, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 16;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  const rim = new THREE.DirectionalLight(0x9fd7ff, 0.35);
  rim.position.set(-3, 2, -2);
  scene.add(hemi, key, rim);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 48),
    new THREE.MeshStandardMaterial({ color: theme === "dark" ? "#151c22" : "#e4ecef", roughness: 0.92 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(8, 16, theme === "dark" ? 0x8cb4e0 : 0x1a4f8b, theme === "dark" ? 0x243038 : 0xc5d0d6);
  grid.position.y = 0.01;
  scene.add(grid);

  let params: BayParams = {};
  let yaw = 0.7;
  let pitch = 0.38;
  const dist = kind === "humanoids" ? 3.8 : 3.3;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let frame = 0;
  let raf = 0;

  const ground = kind === "ground" ? buildGround() : null;
  const air = kind === "air" ? buildAir() : null;
  const water = kind === "water" ? buildWater() : null;
  const space = kind === "space" ? buildSpace() : null;
  const human = kind === "humanoids" ? buildHumanoid() : null;
  const model = ground?.root || air?.root || water?.root || space?.root || human?.root;
  if (model) {
    enableShadows(model);
    scene.add(model);
  }

  const applyTheme = (next: "light" | "dark") => {
    scene.background = new THREE.Color(next === "dark" ? "#10161c" : "#e7eef0");
    scene.fog = new THREE.Fog(next === "dark" ? "#10161c" : "#e7eef0", 8, 16);
    (floor.material as THREE.MeshStandardMaterial).color.set(next === "dark" ? "#1c262e" : "#e4ecef");
    hemi.intensity = next === "dark" ? 1.15 : 0.85;
    key.intensity = next === "dark" ? 1.55 : 1.15;
  };
  applyTheme(theme);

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
    camera.lookAt(0, kind === "humanoids" ? 1 : 0.5, 0);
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
      air.root.rotation.z = ((params.roll ?? 0) * Math.PI) / 180;
      air.root.rotation.x = ((params.pitch ?? 0) * Math.PI) / 180;
    }
    if (water) {
      const depth = Math.min(2.2, Math.max(0.2, (params.depth ?? 8) / 12));
      water.root.position.y = 0.2 - depth * 0.15;
      water.root.rotation.z = Math.sin(t * 0.8) * 0.04;
      water.thrusters.forEach((thruster) => {
        thruster.rotation.x = reducedMotion ? 0 : t * (params.surge ?? 0.4) * 8;
      });
    }
    if (space) {
      space.root.rotation.x = -(((params.slope ?? 8) * Math.PI) / 180) * 0.35;
      space.wheels.forEach((wheel) => {
        wheel.rotation.x = reducedMotion ? 0.2 : t * (params.speed ?? 0.2) * 6;
      });
      space.head.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.6) * 0.5;
    }
    if (human) {
      const cadence = params.cadence ?? 1.4;
      const swing = reducedMotion ? 0.15 : Math.sin(t * cadence * 2.2);
      human.limbs[0].rotation.x = swing * 0.45;
      human.limbs[1].rotation.x = swing * 0.3;
      human.limbs[3].rotation.x = -swing * 0.45;
      human.limbs[4].rotation.x = -swing * 0.3;
      human.limbs[2].rotation.x = -swing * 0.35;
      human.limbs[5].rotation.x = swing * 0.35;
      human.root.rotation.z = ((params.lean ?? 0) * Math.PI) / 180;
      human.root.position.y = reducedMotion ? 0 : Math.abs(swing) * 0.03;
    }
    placeCamera();
    renderer.render(scene, camera);
    frame += 1;
    raf = requestAnimationFrame(tick);
  };

  resize();
  tick();

  return {
    setParams(next) {
      params = next;
    },
    setTheme: applyTheme,
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerUp);
      window.removeEventListener("resize", resize);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((item) => item.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    },
  };
}
