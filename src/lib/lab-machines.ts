import * as THREE from "three";
import { HardwareKit, type AxisDirection, type MachineModel } from "@/lib/lab-kit";

const DEG2RAD = Math.PI / 180;

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

function approach(current: number, target: number, speed: number, dt: number): number {
  const diff = target - current;
  const step = speed * dt;
  return Math.abs(diff) <= step ? target : current + Math.sign(diff) * step;
}

export type MachineRuntimeState = {
  joints: Record<string, number>;
  drive: number;
  turn: number;
  gait: string;
  gaitSpeed: number;
  height: number;
  throttle: number;
  armed: boolean;
  blink: number;
  exploded: number;
  reduced: boolean;
  sonarPing: boolean;
  wallCm: number;
  sweep?: boolean;
  armDemo?: boolean;
  ledMode?: "auto" | "on" | "off";
  ledBlinkUntil?: number;
  txFlashUntil?: number;
  flyIn?: Record<string, number>;
};

export type BuiltMachine = {
  model: MachineModel;
  center: [number, number, number];
  distance: number;
  update: (dt: number, elapsed: number, state: MachineRuntimeState) => void;
  setExtraPartVisibility?: (shown: Set<string> | null) => void;
};

/* =====================================================================
 * SERVO HELPER (MG996R / SG90)
 * ===================================================================== */
function createServoModule(kit: HardwareKit, scale = 1, kind: "mg996r" | "sg90" = "mg996r"): THREE.Group {
  const g = new THREE.Group();
  const caseMat =
    kind === "mg996r"
      ? kit.mat(0x18181b, { roughness: 0.42 })
      : kit.mat(0x285dd0, { roughness: 0.28, opacity: 0.92 });

  kit.addMesh(kit.geom.roundedBox(0.2 * scale, 0.4 * scale, 0.4 * scale, 0.025 * scale, 3), caseMat, 0, 0, 0, g);
  kit.addMesh(kit.geom.roundedBox(0.19 * scale, 0.028 * scale, 0.56 * scale, 0.008 * scale, 2), caseMat, 0, 0.1 * scale, 0, g);

  for (const zOff of [-0.245, 0.245]) {
    for (const xOff of [-0.045, 0.045]) {
      kit.addMesh(kit.geom.cylinder(0.018 * scale, 0.018 * scale, 0.036 * scale, 14), kit.pal.brass, xOff * scale, 0.1 * scale, zOff * scale, g);
      kit.phillipsScrew(g, xOff * scale, 0.12 * scale, zOff * scale, 0.7 * scale, "y");
    }
  }

  // Output gearbox boss & spline
  kit.addMesh(kit.geom.roundedBox(0.035 * scale, 0.2 * scale, 0.22 * scale, 0.028 * scale, 3), caseMat, 0.11 * scale, 0.09 * scale, 0.07 * scale, g);
  kit.addMesh(kit.geom.cylinder(0.075 * scale, 0.075 * scale, 0.03 * scale, 28), caseMat, 0.135 * scale, 0.12 * scale, 0.1 * scale, g, 0, 0, Math.PI / 2);
  kit.addMesh(
    kit.geom.cylinder(0.03 * scale, 0.03 * scale, 0.035 * scale, 20),
    kind === "mg996r" ? kit.pal.brass : kit.pal.whitePlastic,
    0.16 * scale,
    0.12 * scale,
    0.1 * scale,
    g,
    0,
    0,
    Math.PI / 2,
  );

  const labelTex = kit.silkscreenTexture(
    kind === "mg996r" ? ["MG996R", "METAL GEAR · 180°"] : ["SG90", "MICRO SERVO 9g"],
    {
      width: 256,
      height: 128,
      bg: kind === "mg996r" ? "#26282c" : undefined,
      border: kind === "mg996r" ? "#8b9098" : undefined,
      fg: "#ebebeb",
      size: 42,
    },
  );
  kit.decal(g, labelTex, 0.3 * scale, 0.15 * scale, 0, -0.04 * scale, 0.2015 * scale, 0, 0, Math.PI / 2);
  kit.decal(g, labelTex, 0.3 * scale, 0.15 * scale, 0, -0.04 * scale, -0.2015 * scale, 0, Math.PI, -Math.PI / 2);

  for (const yOff of [-0.15, 0.15]) {
    for (const zOff of [-0.15, 0.15]) {
      kit.phillipsScrew(g, -0.1 * scale, yOff * scale, zOff * scale, 0.55 * scale, "-x");
    }
  }

  kit.wireRibbon(
    g,
    [
      [-0.04 * scale, -0.17 * scale, -0.19 * scale],
      [-0.04 * scale, -0.19 * scale, -0.27 * scale],
      [-0.03 * scale, -0.27 * scale, -0.33 * scale],
      [-0.02 * scale, -0.36 * scale, -0.34 * scale],
    ],
    [kit.pal.wireBrown, kit.pal.wireRed, kit.pal.wireOrange],
    0.011 * scale,
    0.023 * scale,
    [1, 0, 0],
  );
  return g;
}

function createServoHorn(kit: HardwareKit, scale = 1): THREE.Group {
  const g = new THREE.Group();
  kit.addMesh(kit.geom.cylinder(0.05 * scale, 0.05 * scale, 0.04 * scale, 20), kit.pal.whitePlastic, 0, 0, 0, g, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.roundedBox(0.03 * scale, 0.3 * scale, 0.065 * scale, 0.012 * scale, 2), kit.pal.whitePlastic, 0, 0, 0, g);
  kit.holeRow(g, 3, 0.016 * scale, 0.08 * scale, 0, "y", 0.035 * scale, 0.008 * scale, "x");
  kit.holeRow(g, 3, 0.016 * scale, -0.08 * scale, 0, "y", 0.035 * scale, 0.008 * scale, "x");
  kit.socketBolt(g, 0.02 * scale, 0, 0, 0.8 * scale, "x");
  return g;
}

/* =====================================================================
 * 1. ROVER WITH 4-AXIS ARM (16 named parts)
 * ===================================================================== */
export function buildRoverMachine(kit: HardwareKit): BuiltMachine {
  const model = kit.createModel("rover");
  const root = model.root;
  const deckMat = kit.mat(0x222428, { roughness: 0.38, metalness: 0.56 });

  // ---------- chassis
  const chassis = kit.group(root);
  kit.addMesh(kit.geom.roundedBox(1.7, 0.07, 2.3, 0.035, 3), deckMat, 0, 0.5, 0, chassis);
  const slotList: Array<[number, number, number]> = [];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      if (i === 1 && j > 0 && j < 5) continue;
      slotList.push([-0.3 + i * 0.3, 0.5355, -0.95 + j * 0.38]);
    }
  }
  kit.instanced(chassis, kit.geom.roundedBox(0.2, 0.004, 0.05, 0.02, 1), kit.pal.hole, slotList);
  const rimHoles: Array<[number, number, number]> = [];
  for (let i = 0; i < 11; i += 1) {
    rimHoles.push([-0.78, 0.536, -1.0 + i * 0.2], [0.78, 0.536, -1.0 + i * 0.2]);
  }
  kit.instanced(chassis, kit.geom.cylinder(0.016, 0.016, 0.004, 12), kit.pal.hole, rimHoles);
  for (const [bx, bz] of [[-0.74, -1.08], [0.74, -1.08], [-0.74, 1.08], [0.74, 1.08]]) {
    kit.socketBolt(chassis, bx, 0.535, bz, 1.1);
  }
  kit.addMesh(kit.geom.roundedBox(1.5, 0.06, 0.06, 0.02, 2), kit.pal.brushedAluminum, 0, 0.47, 1.15, chassis);
  kit.addMesh(kit.geom.roundedBox(1.5, 0.06, 0.06, 0.02, 2), kit.pal.brushedAluminum, 0, 0.47, -1.15, chassis);
  kit.decal(
    chassis,
    kit.silkscreenTexture(["RA-01", "ROVER CHASSIS"], { width: 256, height: 96, fg: "#9aa0a8", size: 38 }),
    0.42,
    0.16,
    -0.3,
    0.536,
    1.02,
  );
  model.registerPart("chassis", chassis, [0, -0.55, 0]);

  // ---------- rear swivel caster
  const casters = kit.group(root, 0, 0.46, -1.02);
  kit.addMesh(kit.geom.roundedBox(0.24, 0.02, 0.2, 0.006, 2), kit.pal.steel, 0, 0, 0, casters);
  for (const sx of [-0.08, 0.08]) {
    for (const sz of [-0.06, 0.06]) {
      kit.socketBolt(casters, sx, 0.01, sz, 0.6);
    }
  }
  kit.addMesh(kit.geom.cylinder(0.065, 0.075, 0.05, 20), kit.pal.darkSteel, 0, -0.035, 0, casters);
  for (const sx of [-0.065, 0.065]) {
    kit.addMesh(kit.geom.roundedBox(0.018, 0.14, 0.06, 0.005, 1), kit.pal.steel, sx, -0.11, -0.02, casters);
  }
  kit.addMesh(kit.geom.cylinder(0.012, 0.012, 0.16, 12), kit.pal.darkSteel, 0, -0.15, -0.02, casters, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.sphere(0.078, 22), kit.pal.rubberTread, 0, -0.15, -0.02, casters);
  model.registerPart("casters", casters, [0, -0.45, -0.75]);

  // ---------- TT motors + lathe treaded wheels
  const motors = kit.group(root);
  const wheels = kit.group(root);
  const wheelEntries: Array<{ group: THREE.Group; base: THREE.Vector3; explodeDir: THREE.Vector3 }> = [];

  const tireProfile = [
    [0.215, -0.1],
    [0.285, -0.102],
    [0.31, -0.09],
    [0.322, -0.06],
    [0.325, 0],
    [0.322, 0.06],
    [0.31, 0.09],
    [0.285, 0.102],
    [0.215, 0.1],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const tireGeo = kit.trackGeometry(new THREE.LatheGeometry(tireProfile, 56));
  const rimInnerMat = kit.mat(0xd99d12, { roughness: 0.45, doubleSide: true });
  const rimDarkCore = kit.mat(0x0c0c0c, { roughness: 0.9 });
  const rimSpokeMat = kit.mat(0xf2b51d, { roughness: 0.38, metalness: 0.05 });

  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const mg = kit.group(motors, sx * 0.62, 0.33, sz * 0.72);
      kit.addMesh(kit.geom.roundedBox(0.22, 0.2, 0.46, 0.03, 3), kit.pal.yellowGearbox, 0, 0, -sz * 0.13, mg);
      kit.addMesh(kit.geom.box(0.226, 0.205, 0.008), kit.pal.yellowSeam, 0, 0, -sz * 0.13, mg);
      for (const zOff of [0.0, -0.24]) {
        kit.phillipsScrew(mg, sx * 0.112, -0.05, -sz * 0.13 + zOff * sz + 0.06 * sz, 0.75, sx > 0 ? "x" : "-x");
      }
      for (const zOff of [0.06, -0.2]) {
        kit.addMesh(kit.geom.cylinder(0.02, 0.02, 0.23, 14), kit.pal.hole, 0, 0.055, -sz * 0.13 + zOff, mg, 0, 0, Math.PI / 2);
      }
      kit.addMesh(kit.geom.cylinder(0.028, 0.028, 0.16, 6), kit.pal.whitePlastic, sx * 0.17, 0, 0, mg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.028, 0.028, 0.05, 6), kit.pal.whitePlastic, -sx * 0.13, 0, 0, mg, 0, 0, Math.PI / 2);

      const canZ = -sz * 0.3;
      kit.addMesh(kit.geom.cylinder(0.085, 0.085, 0.2, 28), kit.pal.steel, -sx * 0.2, 0, canZ, mg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.087, 0.087, 0.012, 28), kit.pal.darkSteel, -sx * 0.13, 0, canZ, mg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.08, 0.08, 0.03, 28), kit.pal.rubberTread, -sx * 0.31, 0, canZ, mg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.022, 0.022, 0.02, 14), kit.pal.brass, -sx * 0.33, 0, canZ, mg, 0, 0, Math.PI / 2);
      for (const yOff of [-0.045, 0.045]) {
        kit.addMesh(kit.geom.box(0.02, 0.03, 0.012), kit.pal.brass, -sx * 0.335, yOff, canZ, mg);
      }
      kit.addMesh(kit.geom.roundedBox(0.03, 0.2, 0.2, 0.01, 2), kit.pal.whitePlastic, -sx * 0.11, 0, canZ, mg);
      kit.cableTube(mg, [[-sx * 0.345, 0.045, canZ], [-sx * 0.38, 0.08, canZ], [-sx * 0.36, 0.13, canZ * 0.6]], 0.012, kit.pal.wireRed, 16);
      kit.cableTube(mg, [[-sx * 0.345, -0.045, canZ], [-sx * 0.4, 0.02, canZ], [-sx * 0.38, 0.13, canZ * 0.5]], 0.012, kit.pal.wireBlack, 16);
      kit.addMesh(kit.geom.roundedBox(0.18, 0.025, 0.3, 0.006, 2), kit.pal.aluminum, 0, 0.115, -sz * 0.12, mg);
      kit.socketBolt(motors, sx * 0.62, 0.535, sz * 0.72 - sz * 0.02, 0.9);
      kit.socketBolt(motors, sx * 0.62, 0.535, sz * 0.72 - sz * 0.25, 0.9);

      // Wheel
      const wg = kit.group(wheels, sx * 0.98, 0.33, sz * 0.72);
      kit.addMesh(tireGeo, kit.pal.rubber, 0, 0, 0, wg, 0, 0, Math.PI / 2);
      const treadList: Array<[number, number, number, number, number, number]> = [];
      const treadCount = 22;
      for (let k = 0; k < treadCount; k += 1) {
        for (const side of [-1, 1]) {
          const a = ((k + (side > 0 ? 0.5 : 0)) / treadCount) * Math.PI * 2;
          treadList.push([side * 0.045, Math.cos(a) * 0.332, Math.sin(a) * 0.332, -a, side * 0.45, 0]);
        }
      }
      kit.instanced(wg, kit.geom.roundedBox(0.07, 0.03, 0.05, 0.008, 1), kit.pal.rubberTread, treadList);
      for (const side of [-1, 1]) {
        kit.addMesh(kit.geom.torus(0.265, 0.005, 6, 48), kit.pal.rubberTread, side * 0.101, 0, 0, wg, 0, Math.PI / 2, 0);
      }
      kit.addMesh(kit.geom.cylinder(0.216, 0.216, 0.17, 40, true), rimInnerMat, 0, 0, 0, wg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.2, 0.2, 0.02, 40), rimDarkCore, sx * 0.04, 0, 0, wg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.torus(0.205, 0.02, 10, 48), rimSpokeMat, sx * 0.075, 0, 0, wg, 0, Math.PI / 2, 0);
      for (let k = 0; k < 6; k += 1) {
        const sp = kit.group(wg, sx * 0.06, 0, 0);
        sp.rotation.x = (k * Math.PI) / 3;
        kit.addMesh(kit.geom.roundedBox(0.035, 0.16, 0.042, 0.012, 2), rimSpokeMat, 0, 0.12, 0, sp);
      }
      kit.addMesh(kit.geom.cylinder(0.075, 0.08, 0.06, 32), rimSpokeMat, sx * 0.07, 0, 0, wg, 0, 0, Math.PI / 2);
      kit.addMesh(kit.geom.cylinder(0.04, 0.04, 0.02, 24), kit.pal.steel, sx * 0.105, 0, 0, wg, 0, 0, Math.PI / 2);
      kit.socketBolt(wg, sx * 0.112, 0, 0, 0.9, sx > 0 ? "x" : "-x");
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2 + 0.3;
        kit.hexBolt(wg, sx * 0.1, Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0.45, sx > 0 ? "x" : "-x");
      }
      wheelEntries.push({
        group: wg,
        base: wg.position.clone(),
        explodeDir: new THREE.Vector3(Math.sign(wg.position.x) * 0.85, 0, 0),
      });
    }
  }
  model.registerPart("motors", motors, [0, -0.5, 0], motors.children[0]);
  model.registerPart("wheels", wheels, [0, 0, 0], wheelEntries[3].group);

  // ---------- 18650 twin-cell battery holder
  const battery = kit.group(root, 0, 0.62, -0.78);
  const holderMat = kit.mat(0x121316, { roughness: 0.6 });
  kit.addMesh(kit.geom.roundedBox(0.84, 0.03, 0.46, 0.008, 2), holderMat, 0, -0.07, 0, battery);
  for (const zOff of [-0.225, 0.225]) {
    kit.addMesh(kit.geom.roundedBox(0.84, 0.12, 0.02, 0.006, 2), holderMat, 0, -0.02, zOff, battery);
  }
  kit.addMesh(kit.geom.roundedBox(0.02, 0.06, 0.46, 0.006, 2), holderMat, 0, -0.04, 0, battery);
  for (const xOff of [-0.41, 0.41]) {
    kit.addMesh(kit.geom.roundedBox(0.025, 0.2, 0.46, 0.008, 2), holderMat, xOff, 0.01, 0, battery);
  }
  const cellGreen = kit.mat(0x1c7a47, { roughness: 0.32 });
  const bandGreen = kit.mat(0x2fa864, { roughness: 0.35 });
  for (const zOff of [-0.108, 0.108]) {
    kit.addMesh(kit.geom.cylinder(0.095, 0.095, 0.7, 36), cellGreen, 0, 0.03, zOff, battery, 0, 0, Math.PI / 2);
    kit.addMesh(kit.geom.cylinder(0.0962, 0.0962, 0.16, 36, true), bandGreen, 0.1, 0.03, zOff, battery, 0, 0, Math.PI / 2);
    kit.addMesh(kit.geom.torus(0.094, 0.006, 6, 36), kit.pal.whitePlastic, 0.34, 0.03, zOff, battery, 0, Math.PI / 2, 0);
    kit.addMesh(kit.geom.cylinder(0.03, 0.03, 0.02, 18), kit.pal.steel, 0.36, 0.03, zOff, battery, 0, 0, Math.PI / 2);
    kit.addMesh(kit.geom.cylinder(0.012, 0.035, 0.04, 10), kit.pal.steel, -0.375, 0.03, zOff, battery, 0, 0, Math.PI / 2);
    kit.decal(
      battery,
      kit.silkscreenTexture(["18650", "Li-ion 3.7 V"], { width: 256, height: 96, fg: "#e8f3ec", size: 40 }),
      0.28,
      0.1,
      -0.12,
      0.1255,
      zOff,
    );
  }
  kit.cableTube(battery, [[0.42, 0.06, -0.12], [0.5, 0.08, -0.2], [0.5, 0.0, -0.24]], 0.014, kit.pal.wireRed, 20);
  kit.cableTube(battery, [[-0.42, 0.06, 0.12], [-0.47, 0.06, 0.24], [-0.46, -0.02, 0.44]], 0.014, kit.pal.wireBlack, 20);
  model.registerPart("battery", battery, [0, 0.8, -0.55]);

  // ---------- rocker power switch
  const powerSwitch = kit.group(root, 0.5, 0.535, -1.0);
  kit.addMesh(kit.geom.roundedBox(0.14, 0.07, 0.09, 0.01, 2), kit.pal.anodizedBlack, 0, 0.035, 0, powerSwitch);
  kit.addMesh(kit.geom.roundedBox(0.17, 0.016, 0.115, 0.006, 2), kit.pal.anodizedBlack, 0, 0.078, 0, powerSwitch);
  kit.addMesh(kit.geom.roundedBox(0.11, 0.03, 0.075, 0.01, 2), kit.mat(0xd42a2a, { roughness: 0.35 }), 0, 0.095, 0, powerSwitch, 0, 0, 0.18);
  kit.decal(powerSwitch, kit.silkscreenTexture(["I   O"], { width: 128, height: 64, fg: "#ffffff", size: 40 }), 0.08, 0.04, 0, 0.1125, 0, -Math.PI / 2, 0, 0);
  model.registerPart("switch", powerSwitch, [0.4, 0.5, -0.4]);

  // ---------- L298N motor driver module
  const driver = kit.group(root, -0.45, 0.6, -0.12);
  kit.addMesh(kit.geom.roundedBox(0.5, 0.025, 0.5, 0.008, 2), kit.mat(0xb3232c, { roughness: 0.45 }), 0, 0, 0, driver);
  for (const xOff of [-0.21, 0.21]) {
    for (const zOff of [-0.21, 0.21]) {
      kit.standoff(driver, xOff, -0.04, zOff, 0.055, 0.02);
      kit.addMesh(kit.geom.torus(0.017, 0.006, 6, 16), kit.pal.solder, xOff, 0.013, zOff, driver, Math.PI / 2, 0, 0);
      kit.socketBolt(driver, xOff, 0.0125, zOff, 0.8);
    }
  }
  const heatsink = kit.group(driver, 0, 0.0125, -0.06);
  const hsMat = kit.mat(0x1b1c1e, { metalness: 0.68, roughness: 0.4 });
  kit.addMesh(kit.geom.roundedBox(0.34, 0.04, 0.12, 0.006, 2), hsMat, 0, 0.02, 0, heatsink);
  const fins: Array<[number, number, number]> = [];
  for (let i = 0; i < 11; i += 1) fins.push([-0.16 + i * 0.032, 0.14, 0]);
  kit.instanced(heatsink, kit.geom.roundedBox(0.012, 0.2, 0.12, 0.003, 1), hsMat, fins);
  kit.addMesh(kit.geom.roundedBox(0.22, 0.12, 0.03, 0.004, 2), kit.pal.chipBody, 0, 0.07, 0.075, heatsink);
  kit.decal(heatsink, kit.silkscreenTexture(["L298N"], { width: 256, height: 96, fg: "#c8c8c8", size: 54 }), 0.16, 0.05, 0, 0.08, 0.0905, 0, 0, 0);
  const icPins: Array<[number, number, number]> = [];
  for (let i = 0; i < 15; i += 1) icPins.push([-0.1 + i * (0.2 / 14), 0.008, 0.1 + (i % 2) * 0.02]);
  kit.instanced(heatsink, kit.geom.box(0.006, 0.02, 0.025), kit.pal.solder, icPins);
  kit.socketBolt(heatsink, 0, 0.13, 0.091, 0.8, "z");

  kit.screwTerminal(driver, 2, -0.2, 0.0125, 0.0, "z");
  kit.screwTerminal(driver, 2, 0.2, 0.0125, 0.0, "z").rotation.y = Math.PI;
  kit.screwTerminal(driver, 3, -0.12, 0.0125, 0.2, "x").rotation.y = Math.PI;
  kit.pinHeader(driver, 6, 0.12, 0.0125, 0.21, "x", { pitch: 0.038, height: 0.1 });
  for (const jx of [0.12 - 0.095, 0.12 + 0.095]) {
    kit.addMesh(kit.geom.roundedBox(0.034, 0.06, 0.036, 0.006, 1), kit.pal.anodizedBlack, jx, 0.1, 0.21, driver);
  }
  kit.electrolyticCap(driver, -0.08, 0.0125, 0.1, 0.03, 0.1);
  kit.electrolyticCap(driver, 0.08, 0.0125, 0.1, 0.03, 0.1);
  for (let i = 0; i < 8; i += 1) {
    kit.smdPart(driver, -0.15 + i * 0.043, 0.0125, -0.19, 0.03, 0.016, kit.pal.chipBody);
  }
  kit.icChip(driver, 0.06, 0.05, 0.21, 0.0125, -0.19, "78M05", { legs: "none", fontSize: 30 });
  kit.smdLed(driver, -0.21, 0.0125, -0.2, 0xff2a1a);
  kit.decal(driver, kit.silkscreenTexture(["OUT1 OUT2"], { width: 256, height: 64, fg: "#ffffff", size: 34 }), 0.16, 0.04, -0.17, 0.0135, -0.16, -Math.PI / 2, 0, Math.PI / 2);
  kit.decal(driver, kit.silkscreenTexture(["12V  GND  5V"], { width: 256, height: 64, fg: "#ffffff", size: 34 }), 0.2, 0.05, -0.12, 0.0135, 0.14);
  kit.decal(driver, kit.silkscreenTexture(["ENA IN1 IN2 IN3 IN4 ENB"], { width: 512, height: 64, fg: "#ffffff", size: 32 }), 0.24, 0.03, 0.12, 0.0135, 0.165);
  model.registerPart("driver", driver, [-0.85, 0.6, 0]);

  // ---------- Arduino Nano + sensor carrier shield
  const controller = kit.group(root, 0.45, 0.6, -0.12);
  kit.addMesh(kit.geom.roundedBox(0.42, 0.025, 0.6, 0.008, 2), kit.mat(0x0e4d43, { roughness: 0.45 }), 0, 0, 0, controller);
  for (const xOff of [-0.18, 0.18]) {
    for (const zOff of [-0.27, 0.27]) {
      kit.standoff(controller, xOff, -0.04, zOff, 0.055, 0.02);
      kit.socketBolt(controller, xOff, 0.0125, zOff, 0.75);
    }
  }
  kit.femaleHeader(controller, 15, -0.073, 0.0125, 0, "z", 0.0244);
  kit.femaleHeader(controller, 15, 0.073, 0.0125, 0, "z", 0.0244);

  const nano = kit.group(controller, 0, 0.1, 0);
  kit.addMesh(kit.geom.roundedBox(0.18, 0.016, 0.43, 0.004, 2), kit.mat(0x1b4ea3, { roughness: 0.42 }), 0, 0, 0, nano);
  const nanoHoles: Array<[number, number, number]> = [];
  for (let i = 0; i < 15; i += 1) {
    for (const xOff of [-0.073, 0.073]) {
      nanoHoles.push([xOff, 0.0085, -0.171 + i * 0.0244]);
    }
  }
  kit.instanced(nano, kit.geom.cylinder(0.007, 0.007, 0.002, 10), kit.pal.gold, nanoHoles);
  kit.icChip(nano, 0.07, 0.07, 0, 0.008, 0.04, "ATMEGA328P", { pinCount: 8, fontSize: 22 }).rotation.y = Math.PI / 4;
  kit.icChip(nano, 0.05, 0.03, 0.02, 0.008, -0.1, "CH340", { legs: "dual", pinCount: 8, fontSize: 30 });
  kit.addMesh(kit.geom.roundedBox(0.075, 0.04, 0.07, 0.004, 2), kit.pal.steel, 0, 0.028, -0.2, nano);
  kit.addMesh(kit.geom.box(0.05, 0.016, 0.004), kit.pal.hole, 0, 0.028, -0.236, nano);
  kit.addMesh(kit.geom.roundedBox(0.05, 0.02, 0.035, 0.003, 2), kit.pal.steel, -0.04, 0.018, -0.03, nano);
  kit.addMesh(kit.geom.cylinder(0.011, 0.011, 0.01, 14), kit.pal.whitePlastic, -0.04, 0.03, -0.03, nano);
  kit.addMesh(kit.geom.roundedBox(0.024, 0.016, 0.06, 0.008, 2), kit.pal.steel, 0.045, 0.016, 0.12, nano);
  const nanoLeds: Record<string, THREE.Mesh> = {};
  (
    [
      ["pwr", 0x2ee36b, -0.05],
      ["l", 0xff7a1a, -0.075],
      ["tx", 0xff2a1a, -0.1],
      ["rx", 0xffd21a, -0.125],
    ] as const
  ).forEach(([key, color, zOff]) => {
    nanoLeds[key] = kit.smdLed(nano, -0.05, 0.008, zOff, color);
  });
  for (let i = 0; i < 9; i += 1) {
    kit.smdPart(nano, 0.045, 0.008, -0.06 + i * 0.018, 0.022, 0.011, kit.mat(0x5a4a3a, { roughness: 0.5 }));
  }
  kit.decal(nano, kit.silkscreenTexture(["NANO", "V3"], { width: 256, height: 128, fg: "#ffffff", size: 46 }), 0.07, 0.035, -0.035, 0.0085, 0.17);

  kit.pinHeader(controller, 8, 0.125, 0.0125, 0.02, "z", { pitch: 0.036, height: 0.1, baseMaterial: kit.mat(0xd9b21c, { roughness: 0.5 }) });
  kit.pinHeader(controller, 8, 0.155, 0.0125, 0.02, "z", { pitch: 0.036, height: 0.1, baseMaterial: kit.mat(0xc42a2a, { roughness: 0.5 }) });
  kit.pinHeader(controller, 8, 0.185, 0.0125, 0.02, "z", { pitch: 0.036, height: 0.1 });
  kit.decal(controller, kit.silkscreenTexture(["S  V  G"], { width: 128, height: 48, fg: "#ffffff", size: 30 }), 0.09, 0.03, 0.155, 0.0135, -0.15);
  kit.addMesh(kit.geom.roundedBox(0.09, 0.1, 0.13, 0.008, 2), kit.pal.anodizedBlack, -0.13, 0.0625, 0.23, controller);
  kit.addMesh(kit.geom.cylinder(0.025, 0.025, 0.01, 16), kit.pal.hole, -0.13, 0.08, 0.296, controller, Math.PI / 2, 0, 0);
  kit.screwTerminal(controller, 2, 0.08, 0.0125, 0.255, "x");
  kit.smdLed(controller, -0.17, 0.0125, -0.25, 0xff2a1a);
  kit.icChip(controller, 0.06, 0.05, -0.15, 0.0125, -0.18, "AMS1117", { legs: "none", fontSize: 26 });
  kit.electrolyticCap(controller, -0.16, 0.0125, 0.08, 0.026, 0.07);
  kit.decal(
    controller,
    kit.silkscreenTexture(["NANO SHIELD", "SERVO · I2C · BT"], { width: 256, height: 96, fg: "#e8e8e8", size: 34 }),
    0.16,
    0.06,
    -0.15,
    0.0135,
    -0.05,
    -Math.PI / 2,
    0,
    Math.PI / 2,
  );
  model.registerPart("controller", controller, [0.85, 0.6, 0]);

  // ---------- IMU (MPU-6050 / GY-521)
  const imu = kit.group(root, 0, 0.59, -0.27);
  for (const xOff of [-0.08, 0.08]) kit.standoff(imu, xOff, -0.028, 0, 0.04, 0.014);
  kit.addMesh(kit.geom.roundedBox(0.21, 0.016, 0.16, 0.006, 2), kit.mat(0x2457b8, { roughness: 0.42 }), 0, 0, 0, imu);
  kit.icChip(imu, 0.045, 0.045, 0, 0.008, -0.01, "MPU", { pinCount: 6, fontSize: 40 });
  kit.pinHeader(imu, 8, 0, 0.008, 0.06, "x", { pitch: 0.024, height: 0.07 });
  kit.smdLed(imu, 0.075, 0.008, -0.05, 0x2ee36b);
  kit.smdPart(imu, -0.07, 0.008, -0.05);
  kit.smdPart(imu, -0.07, 0.008, -0.02);
  kit.icChip(imu, 0.03, 0.02, 0.07, 0.008, -0.015, "", { legs: "none" });
  kit.decal(imu, kit.silkscreenTexture(["GY-521"], { width: 256, height: 64, fg: "#ffffff", size: 44 }), 0.08, 0.02, 0, 0.0085, 0.032);
  model.registerPart("imu", imu, [0, 0.9, -0.2]);

  // ---------- ultrasonic sensor HC-SR04
  const sonar = kit.group(root, 0, 0.66, 1.18);
  kit.addMesh(kit.geom.roundedBox(0.26, 0.025, 0.14, 0.006, 2), kit.pal.aluminum, 0, -0.112, -0.06, sonar);
  kit.addMesh(kit.geom.roundedBox(0.26, 0.2, 0.025, 0.006, 2), kit.pal.aluminum, 0, -0.02, -0.03, sonar);
  kit.socketBolt(sonar, -0.08, -0.1, -0.09, 0.8);
  kit.socketBolt(sonar, 0.08, -0.1, -0.09, 0.8);
  kit.addMesh(kit.geom.roundedBox(0.56, 0.24, 0.02, 0.008, 2), kit.mat(0x1d4b9e, { roughness: 0.42 }), 0, 0.06, 0, sonar);
  const grilleMat = kit.mat(0xffffff, { map: kit.acousticGrilleTexture(), roughness: 0.78 });
  for (const xOff of [-0.15, 0.15]) {
    kit.addMesh(kit.geom.cylinder(0.085, 0.085, 0.12, 36), kit.pal.steel, xOff, 0.06, 0.07, sonar, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.cylinder(0.074, 0.074, 0.004, 36), grilleMat, xOff, 0.06, 0.131, sonar, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.torus(0.079, 0.007, 8, 36), kit.pal.steel, xOff, 0.06, 0.13, sonar);
  }
  kit.addMesh(kit.geom.roundedBox(0.075, 0.034, 0.02, 0.012, 2), kit.pal.steel, 0, 0.15, 0.02, sonar);
  kit.pinHeader(sonar, 4, 0, 0.17, 0.0, "x", { pitch: 0.05, height: 0.1 });
  kit.decal(sonar, kit.silkscreenTexture(["T"], { width: 64, height: 64, fg: "#ffffff", size: 48 }), 0.03, 0.03, -0.15, -0.045, 0.011, 0, 0, 0);
  kit.decal(sonar, kit.silkscreenTexture(["R"], { width: 64, height: 64, fg: "#ffffff", size: 48 }), 0.03, 0.03, 0.15, -0.045, 0.011, 0, 0, 0);
  kit.decal(sonar, kit.silkscreenTexture(["HC-SR04"], { width: 256, height: 64, fg: "#ffffff", size: 44 }), 0.12, 0.03, 0, 0.0, 0.011, 0, 0, 0);
  kit.decal(sonar, kit.silkscreenTexture(["Vcc Trig Echo Gnd"], { width: 512, height: 64, fg: "#ffffff", size: 40 }), 0.22, 0.028, 0, 0.12, 0.011, 0, 0, 0);
  kit.icChip(sonar, 0.08, 0.05, -0.12, 0.06, -0.01, "EM78", { legs: "dual", pinCount: 7 }).rotation.set(-Math.PI / 2, 0, 0);
  kit.icChip(sonar, 0.08, 0.05, 0.12, 0.06, -0.01, "LM324", { legs: "dual", pinCount: 7 }).rotation.set(-Math.PI / 2, 0, 0);
  model.registerPart("sonar", sonar, [0, 0.3, 0.85]);

  const beamMat = kit.trackMaterial(
    new THREE.MeshBasicMaterial({ color: 0x1a73e8, transparent: true, opacity: 0, depthWrite: false }),
  );
  const beamGeo = kit.trackGeometry(new THREE.ConeGeometry(0.35, 1, 32, 1, true));
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.rotation.x = -Math.PI / 2;
  beam.userData.noPick = true;
  sonar.add(beam);

  // Movable ultrasonic target wall positioned ahead of the rover in rangefinder mode
  const sonarWall = kit.group(root, 0, 0.7, 3.6);
  kit.addMesh(kit.geom.roundedBox(2.8, 1.36, 0.14, 0.03, 2), kit.mat(0x7c7f85, { roughness: 0.78 }), 0, 0, 0, sonarWall);
  for (const fx of [-1.05, 1.05]) {
    kit.addMesh(kit.geom.roundedBox(0.18, 0.08, 0.42, 0.02, 1), kit.pal.darkSteel, fx, -0.66, 0, sonarWall);
  }
  kit.decal(
    sonarWall,
    kit.silkscreenTexture(["HC-SR04", "TARGET WALL"], { width: 512, height: 128, fg: "#f2f2f2", size: 42 }),
    0.84,
    0.22,
    0,
    0.24,
    -0.072,
    0,
    Math.PI,
    0,
  );
  sonarWall.traverse((obj) => {
    obj.userData.noPick = true;
  });
  sonarWall.visible = false;

  // ---------- 4-axis arm
  const armRoot = kit.group(root, 0, 0.54, 0.5);
  const baseServo = kit.group(armRoot);
  {
    const s = createServoModule(kit, 1, "mg996r");
    s.rotation.z = Math.PI / 2;
    s.position.y = 0.12;
    baseServo.add(s);
    kit.addMesh(kit.geom.cylinder(0.36, 0.38, 0.06, 48), kit.mat(0x1b1c1e, { roughness: 0.5 }), 0, 0.26, 0, baseServo);
    const bearings: Array<[number, number, number]> = [];
    for (let k = 0; k < 24; k += 1) {
      const a = (k / 24) * Math.PI * 2;
      bearings.push([Math.cos(a) * 0.33, 0.29, Math.sin(a) * 0.33]);
    }
    kit.instanced(baseServo, kit.geom.sphere(0.018, 10), kit.pal.steel, bearings);
  }
  model.registerPart("baseServo", baseServo, [0, -0.1, 1.0]);

  const yawGroup = kit.group(armRoot, 0, 0.3, 0);
  const turntable = kit.addMesh(kit.geom.cylinder(0.32, 0.32, 0.05, 48), kit.pal.whitePlastic, 0, 0.02, 0, yawGroup);
  turntable.userData.part = "baseServo";
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const b = kit.socketBolt(yawGroup, Math.cos(a) * 0.26, 0.045, Math.sin(a) * 0.26, 0.8);
    model.assignPartTag("baseServo", b);
  }

  const shoulderServo = kit.group(yawGroup, 0, 0.28, 0);
  {
    shoulderServo.add(createServoModule(kit, 1, "mg996r"));
    for (const xOff of [-0.14, 0.14]) {
      kit.addMesh(kit.geom.roundedBox(0.02, 0.5, 0.42, 0.006, 2), kit.pal.aluminum, xOff, -0.02, 0, shoulderServo);
      kit.holeRow(shoulderServo, 4, xOff * 1.08, -0.15, 0, "z", 0.09, 0.014, "x");
    }
    kit.addMesh(kit.geom.roundedBox(0.3, 0.02, 0.42, 0.006, 2), kit.pal.aluminum, 0, -0.26, 0, shoulderServo);
    for (const zOff of [-0.15, 0.15]) kit.socketBolt(shoulderServo, 0, -0.25, zOff, 0.8);
  }
  model.registerPart("shoulderServo", shoulderServo, [0, 0.2, -0.75]);

  const shoulderGroup = kit.group(yawGroup, 0, 0.4, 0);
  const upperGroup = kit.group(shoulderGroup);
  for (const xOff of [-0.17, 0.17]) {
    kit.addMesh(kit.geom.roundedBox(0.025, 1.05, 0.14, 0.01, 2), kit.pal.aluminum, xOff, 0.5, 0, upperGroup);
    kit.holeRow(upperGroup, 9, xOff * 1.08, 0.5, 0, "y", 0.1, 0.014, "x");
    kit.socketBolt(upperGroup, xOff * 1.1, 0.0, 0, 0.9, xOff > 0 ? "x" : "-x");
    kit.socketBolt(upperGroup, xOff * 1.1, 1.0, 0, 0.9, xOff > 0 ? "x" : "-x");
  }
  for (const yOff of [0.3, 0.7]) {
    kit.addMesh(kit.geom.roundedBox(0.32, 0.03, 0.1, 0.008, 2), kit.pal.brushedAluminum, 0, yOff, -0.03, upperGroup);
  }
  const hornS = createServoHorn(kit, 1);
  hornS.position.x = 0.13;
  upperGroup.add(hornS);

  const elbowServo = kit.group(upperGroup, 0, 1.0, 0);
  {
    const s = createServoModule(kit, 1, "mg996r");
    s.rotation.x = Math.PI / 2;
    elbowServo.add(s);
  }
  model.registerPart("elbowServo", elbowServo, [0.85, 0, 0]);

  const elbowGroup = kit.group(upperGroup, 0, 1.0, 0);
  const foreGroup = kit.group(elbowGroup);
  for (const xOff of [-0.15, 0.15]) {
    kit.addMesh(kit.geom.roundedBox(0.025, 0.9, 0.12, 0.01, 2), kit.pal.aluminum, xOff, 0.43, 0, foreGroup);
    kit.holeRow(foreGroup, 7, xOff * 1.09, 0.45, 0, "y", 0.1, 0.013, "x");
    kit.socketBolt(foreGroup, xOff * 1.12, 0.0, 0, 0.85, xOff > 0 ? "x" : "-x");
  }
  kit.addMesh(kit.geom.roundedBox(0.32, 0.03, 0.12, 0.01, 2), kit.pal.aluminum, 0, 0.82, 0, foreGroup);

  const wristServo = kit.group(foreGroup, 0, 0.85, 0);
  wristServo.add(createServoModule(kit, 0.55, "sg90"));
  model.registerPart("wristServo", wristServo, [-0.8, 0.2, 0]);

  const wristGroup = kit.group(foreGroup, 0, 0.9, 0);
  const gripper = kit.group(wristGroup);
  kit.addMesh(kit.geom.roundedBox(0.36, 0.05, 0.2, 0.01, 2), kit.pal.aluminum, 0, 0.05, 0, gripper);
  for (const xOff of [-0.14, 0.14]) kit.socketBolt(gripper, xOff, 0.075, 0.06, 0.6);
  {
    const s = createServoModule(kit, 0.55, "sg90");
    s.scale.setScalar(0.8);
    s.position.set(0, 0.17, -0.09);
    gripper.add(s);
  }
  kit.spurGear(gripper, 0.045, 0.025, 14, kit.pal.whitePlastic, -0.05, 0.09, 0.05);
  kit.spurGear(gripper, 0.045, 0.025, 14, kit.pal.whitePlastic, 0.05, 0.09, 0.05).rotation.y = 0.11;
  const fingers: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const f = kit.group(gripper, sx * 0.08, 0.08, 0.05);
    kit.addMesh(kit.geom.roundedBox(0.035, 0.36, 0.1, 0.008, 2), kit.pal.aluminum, 0, 0.18, 0, f);
    kit.holeRow(f, 3, sx * 0.019, 0.14, 0, "y", 0.07, 0.012, "x");
    kit.addMesh(kit.geom.roundedBox(0.03, 0.14, 0.1, 0.008, 2), kit.pal.rubberTread, -sx * 0.025, 0.29, 0, f);
    const ridges: Array<[number, number, number]> = [];
    for (let i = 0; i < 6; i += 1) ridges.push([-sx * 0.042, 0.235 + i * 0.022, 0]);
    kit.instanced(f, kit.geom.box(0.008, 0.008, 0.096), kit.pal.rubberTread, ridges);
    fingers.push(f);
  }
  model.registerPart("gripper", gripper, [0, 0.7, 0]);

  // Register upperArm as virtual part covering upper + forearm punched aluminum rails (preserves joint hierarchy)
  model.parts.upperArm = {
    group: upperGroup,
    home: upperGroup.position.clone(),
    dir: new THREE.Vector3(0, 0, 0),
    anchor: upperGroup,
    extra: [],
    meshes: [],
    materials: [],
    localCenter: new THREE.Vector3(),
    size: 1,
    virtual: true,
  };
  [upperGroup, foreGroup].forEach((g) => model.assignPartTag("upperArm", g));
  hornS.traverse((o) => {
    o.userData.part = "upperArm";
  });

  // ---------- routed wiring harness
  const wires = kit.group(root);
  const addWire = (pts: Array<[number, number, number]>, mat: THREE.Material, radius = 0.016) =>
    kit.cableTube(wires, pts, radius, mat, 28);
  addWire([[0.58, 0.68, -0.04], [0.36, 0.86, 0.3], [0.06, 0.75, 0.5], [0.0, 0.7, 0.42]], kit.pal.wireOrange);
  addWire([[0.61, 0.68, -0.01], [0.46, 0.88, 0.5], [0.12, 0.78, 1.0], [0.1, 0.83, 1.17]], kit.pal.wireGreen);
  addWire([[0.64, 0.68, 0.02], [0.48, 0.84, 0.6], [-0.08, 0.76, 1.05], [-0.05, 0.83, 1.17]], kit.pal.wireYellow);
  addWire([[0.32, 0.72, -0.4], [0.0, 0.85, -0.45], [-0.3, 0.72, -0.35]], kit.pal.wireWhite);
  addWire([[0.5, 0.62, -0.96], [0.3, 0.7, -0.9], [-0.3, 0.68, -0.6], [-0.3, 0.68, -0.38]], kit.pal.wireRed);
  addWire([[-0.25, 0.68, -0.6], [-0.1, 0.78, -0.7], [-0.22, 0.68, -0.38]], kit.pal.wireBlack);
  addWire([[-0.07, 0.62, -0.21], [-0.05, 0.7, -0.25], [0.1, 0.72, -0.2], [0.3, 0.7, -0.1]], kit.pal.wireBlue, 0.012);
  addWire([[0.07, 0.62, -0.21], [0.05, 0.69, -0.28], [0.2, 0.71, -0.24], [0.32, 0.7, -0.12]], kit.pal.wireGreen, 0.012);
  for (const sz of [-1, 1]) {
    addWire([[-0.65, 0.62, 0.05], [-0.75, 0.55, sz * 0.4], [-0.8, 0.45, sz * 0.45]], kit.pal.wireRed);
    addWire([[-0.62, 0.62, 0.08], [-0.72, 0.55, sz * 0.42], [-0.78, 0.45, sz * 0.48]], kit.pal.wireBlack);
    addWire([[0.6, 0.62, 0.05], [0.75, 0.55, sz * 0.4], [0.8, 0.45, sz * 0.45]], kit.pal.wireRed);
  }
  for (const [dx, dz] of [[0.1, 1.17], [-0.05, 1.17]]) {
    kit.dupontHousing(wires, dx, 0.83, dz - 0.04);
  }
  for (const p of [[0.2, 0.86, 0.35], [-0.2, 0.75, -0.65], [0.15, 0.8, 0.8]]) {
    kit.addMesh(kit.geom.torus(0.04, 0.008, 6, 16), kit.pal.anodizedBlack, p[0], p[1], p[2], wires);
  }
  model.registerPart("wires", wires, [0, 1.35, 0]);

  const smoothJ = { base: 90, shoulder: 75, elbow: 120, wrist: 100, grip: 40 };
  const pose = { x: 0, z: 0, heading: 0 };

  const setExtraPartVisibility = (shown: Set<string> | null) => {
    const showUpper = shown === null || shown.has("upperArm");
    [upperGroup, foreGroup].forEach((g) => {
      g.children.forEach((child) => {
        if (child.userData.part === "upperArm") child.visible = showUpper;
      });
    });
    const showBase = shown === null || shown.has("baseServo");
    yawGroup.children.forEach((child) => {
      if (child.userData.part === "baseServo") child.visible = showBase;
    });
    wires.visible = shown === null || shown.has("wires");
  };

  const update = (dt: number, elapsed: number, state: MachineRuntimeState) => {
    const keys = ["base", "shoulder", "elbow", "wrist", "grip"] as const;
    for (const key of keys) {
      let target = state.joints[key] ?? smoothJ[key];
      if (key === "base" && state.sweep && !state.reduced) {
        target = 90 + Math.sin(elapsed * 2) * 70;
      }
      smoothJ[key] = state.reduced ? target : approach(smoothJ[key], target, key === "grip" ? 210 : 140, dt);
    }
    yawGroup.rotation.y = (smoothJ.base - 90) * DEG2RAD;
    shoulderGroup.rotation.x = (90 - smoothJ.shoulder) * DEG2RAD;
    elbowGroup.rotation.x = (180 - smoothJ.elbow) * DEG2RAD;
    wristGroup.rotation.x = (smoothJ.wrist - 90) * DEG2RAD;
    const gOff = 0.03 + (smoothJ.grip / 100) * 0.1;
    fingers[0].position.x = -gOff - 0.05;
    fingers[1].position.x = gOff + 0.05;

    if (!state.reduced) {
      pose.heading -= state.turn * 1.6 * dt;
      pose.x = Math.max(-8, Math.min(8, pose.x + Math.sin(pose.heading) * state.drive * 1.4 * dt));
      pose.z = Math.max(-8, Math.min(8, pose.z + Math.cos(pose.heading) * state.drive * 1.4 * dt));
      const spinL = (state.drive + state.turn * 0.6) * 4.2 * dt;
      const spinR = (state.drive - state.turn * 0.6) * 4.2 * dt;
      wheelEntries.forEach((w) => {
        w.group.rotation.x += w.base.x < 0 ? spinR : spinL;
      });
    }
    root.position.x = pose.x;
    root.position.z = pose.z;
    root.rotation.y = pose.heading;

    for (const id of Object.keys(model.parts)) {
      const entry = model.parts[id];
      if (entry.virtual || id === "wheels") continue;
      const fly = state.flyIn?.[id] ?? 0;
      const amt = state.exploded + fly * fly * 2.1;
      entry.group.position.copy(entry.home).addScaledVector(entry.dir, amt);
    }
    const wheelsFly = state.flyIn?.wheels ?? 0;
    const wheelsAmt = state.exploded + wheelsFly * wheelsFly * 2.1;
    wheelEntries.forEach((w) => {
      w.group.position.copy(w.base).addScaledVector(w.explodeDir, wheelsAmt);
    });

    const nowMs = Date.now();
    const pwrMat = nanoLeds.pwr.material as THREE.MeshStandardMaterial;
    pwrMat.emissive.setHex(0x2ee36b);
    pwrMat.emissiveIntensity = 1.6;
    const fastBlinking = nowMs < (state.ledBlinkUntil ?? 0);
    const lLit =
      state.ledMode === "on"
        ? true
        : state.ledMode === "off" && !fastBlinking
          ? false
          : fastBlinking
            ? Math.sin(elapsed * 14) > 0
            : state.blink % 2 === 0;
    const lMat = nanoLeds.l.material as THREE.MeshStandardMaterial;
    lMat.emissive.setHex(lLit ? 0xff7a1a : 0x000000);
    lMat.emissiveIntensity = lLit ? 3.0 : 0;

    const uploading = nowMs < (state.txFlashUntil ?? 0);
    const txMat = nanoLeds.tx.material as THREE.MeshStandardMaterial;
    const rxMat = nanoLeds.rx.material as THREE.MeshStandardMaterial;
    txMat.emissive.setHex(0xff2a1a);
    rxMat.emissive.setHex(0xffd21a);
    txMat.emissiveIntensity = uploading && Math.sin(elapsed * 28) > 0 ? 2.6 : 0;
    rxMat.emissiveIntensity = uploading && Math.sin(elapsed * 28 + 1.8) > 0 ? 2.6 : 0;

    if (state.sonarPing) {
      const len = Math.max(0.35, Math.min(5.5, state.wallCm / 22));
      beam.scale.set(len * 0.16 + 0.2, len, len * 0.16 + 0.2);
      beam.position.z = 0.13 + len / 2;
      beamMat.opacity = 0.14 + 0.1 * Math.abs(Math.sin(elapsed * 6));
      sonarWall.visible = true;
      sonarWall.position.set(0, 0.7, 1.31 + len + 0.08);
    } else {
      beamMat.opacity = 0;
      sonarWall.visible = false;
    }
  };

  return { model, center: [0, 0.9, 0], distance: 4.8, update, setExtraPartVisibility };
}

/* =====================================================================
 * 2. 6-AXIS INDUSTRIAL ARM (9 named parts)
 * ===================================================================== */
export function buildArm6Machine(kit: HardwareKit): BuiltMachine {
  const model = kit.createModel("arm");
  const root = model.root;

  const shellMat = kit.mat(0xe9e9e6, { roughness: 0.35, metalness: 0.05 });
  const jointMat = kit.mat(0x2b2d31, { roughness: 0.4, metalness: 0.35 });
  const darkMat = kit.mat(0x18191b, { roughness: 0.5 });

  const ringOfBolts = (parent: THREE.Object3D, n: number, r: number, off: number, s = 0.8, axis: AxisDirection = "y") => {
    kit.boltRing(parent, n, r, off, s, axis);
  };

  // Base + J1 turntable
  const armBase = kit.group(root);
  kit.addMesh(kit.geom.roundedBox(1.7, 0.06, 1.7, 0.02, 2), kit.pal.darkSteel, 0, 0.03, 0, armBase);
  for (const xOff of [-0.72, 0.72]) {
    for (const zOff of [-0.72, 0.72]) {
      kit.hexBolt(armBase, xOff, 0.06, zOff, 1.6);
    }
  }
  kit.addMesh(kit.geom.cylinder(0.6, 0.66, 0.3, 48), jointMat, 0, 0.21, 0, armBase);
  kit.addMesh(kit.geom.cylinder(0.62, 0.62, 0.04, 48), shellMat, 0, 0.38, 0, armBase);
  ringOfBolts(armBase, 12, 0.56, 0.4, 0.9);
  kit.addMesh(kit.geom.roundedBox(0.3, 0.22, 0.24, 0.03, 2), darkMat, -0.62, 0.2, 0, armBase);
  kit.addMesh(kit.geom.cylinder(0.07, 0.07, 0.1, 20), kit.pal.steel, -0.8, 0.2, 0, armBase, 0, 0, Math.PI / 2);
  kit.decal(armBase, kit.silkscreenTexture(["RA-6", "6 AXIS"], { width: 256, height: 128, fg: "#1a73e8", size: 50 }), 0.36, 0.18, 0, 0.27, 0.655, 0, 0, 0);

  const yawGroup = kit.group(root, 0, 0.4, 0);
  const j1Shell = kit.group(yawGroup);
  kit.addMesh(kit.geom.cylinder(0.5, 0.55, 0.36, 48), shellMat, 0, 0.18, 0, j1Shell);
  kit.addMesh(kit.geom.torus(0.52, 0.025, 8, 48), kit.pal.accentBlue, 0, 0.36, 0, j1Shell, Math.PI / 2, 0, 0);
  kit.addMesh(kit.geom.roundedBox(0.42, 0.42, 0.5, 0.08, 3), shellMat, -0.42, 0.42, 0, j1Shell);
  kit.addMesh(kit.geom.cylinder(0.16, 0.16, 0.36, 28), jointMat, -0.62, 0.42, 0, j1Shell, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.cylinder(0.12, 0.12, 0.04, 28), kit.pal.steel, -0.82, 0.42, 0, j1Shell, 0, 0, Math.PI / 2);
  kit.decal(j1Shell, kit.silkscreenTexture(["J1"], { width: 128, height: 128, fg: "#222222", size: 80 }), 0.16, 0.16, 0.42, 0.2, 0.32, 0, 0.9, 0);
  model.registerPart("armBase", armBase, [0, -0.45, 0]);
  model.assignPartTag("armBase", j1Shell);

  // J2 shoulder + strain-wave cover
  const shoulderPivot = kit.group(yawGroup, 0, 0.62, 0);
  const j2 = kit.group(shoulderPivot);
  kit.addMesh(kit.geom.cylinder(0.3, 0.3, 0.62, 40), jointMat, 0, 0, 0, j2, Math.PI / 2, 0, 0);
  kit.addMesh(kit.geom.torus(0.3, 0.02, 8, 40), kit.pal.accentBlue, 0, 0, 0.3, j2);
  const driveCover = kit.group(j2, 0, 0, 0.33);
  kit.addMesh(kit.geom.cylinder(0.24, 0.24, 0.06, 40), shellMat, 0, 0, 0, driveCover, Math.PI / 2, 0, 0);
  ringOfBolts(driveCover, 10, 0.2, 0.03, 0.75, "z");
  kit.addMesh(kit.geom.cylinder(0.07, 0.07, 0.03, 24), kit.pal.steel, 0, 0, 0.04, driveCover, Math.PI / 2, 0, 0);
  kit.decal(driveCover, kit.silkscreenTexture(["J2"], { width: 128, height: 128, fg: "#222222", size: 80 }), 0.075, 0.075, 0, -0.125, 0.031, 0, 0, 0);
  model.registerPart("j2", j2, [0, 0, 0.7]);

  // Lower / upper reach link (`upper`)
  const lowerPivot = kit.group(shoulderPivot);
  const upperLink = kit.group(lowerPivot);
  {
    const linkShape = new THREE.Shape();
    linkShape.moveTo(-0.24, 0);
    linkShape.lineTo(0.24, 0);
    linkShape.lineTo(0.17, 1.5);
    linkShape.lineTo(-0.17, 1.5);
    linkShape.closePath();
    const extrudeGeo = kit.trackGeometry(
      new THREE.ExtrudeGeometry(linkShape, {
        depth: 0.4,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 3,
      }),
    );
    extrudeGeo.translate(0, 0, -0.2);
    kit.addMesh(extrudeGeo, shellMat, 0, 0, 0, upperLink);
  }
  kit.addMesh(kit.geom.roundedBox(0.2, 1.0, 0.02, 0.01, 2), darkMat, 0, 0.75, 0.25, upperLink);
  kit.addMesh(kit.geom.roundedBox(0.2, 1.0, 0.02, 0.01, 2), darkMat, 0, 0.75, -0.25, upperLink);
  for (const yOff of [0.35, 1.15]) {
    for (const zOff of [0.26, -0.26]) {
      kit.phillipsScrew(upperLink, 0, yOff, zOff, 0.8, zOff > 0 ? "z" : "-z");
    }
  }
  // Cable conduit along lower link (bound to upperLink)
  const conduitMat = kit.mat(0x1d1d1f, { roughness: 0.7 });
  kit.cableTube(upperLink, [[-0.2, 0, 0], [-0.32, 0.5, 0], [-0.3, 1.0, 0], [-0.25, 1.42, 0]], 0.045, conduitMat);
  for (const yOff of [0.4, 0.9, 1.3]) {
    kit.addMesh(kit.geom.roundedBox(0.06, 0.03, 0.14, 0.01, 2), kit.pal.aluminum, -0.3 + (yOff > 1 ? 0.04 : 0), yOff, 0, upperLink);
  }
  model.registerPart("upper", upperLink, [0.65, 0, 0]);

  // J3 elbow
  const elbowPivot = kit.group(lowerPivot, 0, 1.5, 0);
  const j3 = kit.group(elbowPivot);
  kit.addMesh(kit.geom.cylinder(0.24, 0.24, 0.52, 40), jointMat, 0, 0, 0, j3, Math.PI / 2, 0, 0);
  for (const zOff of [0.27, -0.27]) {
    kit.addMesh(kit.geom.cylinder(0.18, 0.18, 0.03, 32), shellMat, 0, 0, zOff, j3, Math.PI / 2, 0, 0);
    ringOfBolts(j3, 8, 0.14, zOff + (zOff > 0 ? 0.015 : -0.015), 0.6, zOff > 0 ? "z" : "-z");
  }
  kit.addMesh(kit.geom.roundedBox(0.5, 0.36, 0.38, 0.08, 3), shellMat, -0.3, 0.1, 0, j3);
  kit.addMesh(kit.geom.cylinder(0.13, 0.13, 0.3, 28), jointMat, -0.62, 0.12, 0, j3, 0, 0, Math.PI / 2);
  kit.cableTube(j3, [[-0.25, -0.1, 0], [-0.3, 0.3, 0.05], [0.0, 0.34, 0.05], [0.4, 0.3, 0.0]], 0.04, conduitMat);
  model.registerPart("j3", j3, [-0.55, 0.35, 0]);

  // J4 wrist roll collar + forearm
  const rollPivot = kit.group(elbowPivot, 0.2, 0.12, 0);
  const j4 = kit.group(rollPivot);
  kit.addMesh(kit.geom.cylinder(0.18, 0.18, 0.12, 40), jointMat, 0.0, 0, 0, j4, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.torus(0.17, 0.018, 8, 40), kit.pal.accentBlue, 0.06, 0, 0, j4, 0, Math.PI / 2, 0);
  model.registerPart("j4", j4, [0.25, 0.45, 0]);

  const fore = kit.group(rollPivot);
  kit.addMesh(kit.geom.cylinder(0.17, 0.15, 1.0, 40), shellMat, 0.56, 0, 0, fore, 0, 0, Math.PI / 2);
  kit.decal(fore, kit.silkscreenTexture(["J4 · J5 · J6"], { width: 256, height: 64, fg: "#444444", size: 36 }), 0.36, 0.09, 0.58, 0.0, 0.162, 0, 0, 0);
  model.registerPart("fore", fore, [0.55, 0.45, 0]);

  // J5 wrist pitch
  const pitchPivot = kit.group(rollPivot, 1.12, 0, 0);
  const j5 = kit.group(pitchPivot);
  for (const zOff of [-0.13, 0.13]) {
    kit.addMesh(kit.geom.roundedBox(0.22, 0.24, 0.05, 0.03, 2), shellMat, -0.04, 0, zOff, j5);
  }
  kit.addMesh(kit.geom.cylinder(0.11, 0.11, 0.22, 32), jointMat, 0.02, 0, 0, j5, Math.PI / 2, 0, 0);
  for (const zOff of [-0.16, 0.16]) {
    kit.addMesh(kit.geom.cylinder(0.07, 0.07, 0.02, 24), kit.pal.steel, 0.02, 0, zOff, j5, Math.PI / 2, 0, 0);
  }
  model.registerPart("j5", j5, [0.55, 0.55, 0]);

  // J6 tool flange
  const flangePivot = kit.group(pitchPivot, 0.16, 0, 0);
  const j6 = kit.group(flangePivot);
  kit.addMesh(kit.geom.cylinder(0.1, 0.1, 0.06, 32), jointMat, 0.03, 0, 0, j6, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.cylinder(0.1, 0.1, 0.03, 32), kit.pal.steel, 0.075, 0, 0, j6, 0, 0, Math.PI / 2);
  ringOfBolts(j6, 6, 0.075, 0.09, 0.45, "x");
  model.registerPart("j6", j6, [0.6, 0.15, 0]);

  // Parallel gripper (`armGrip`)
  const armGrip = kit.group(flangePivot, 0.14, 0, 0);
  kit.addMesh(kit.geom.roundedBox(0.1, 0.3, 0.14, 0.02, 2), darkMat, 0, 0, 0, armGrip);
  const armFingers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const f = kit.group(armGrip, 0.11, s * 0.08, 0);
    kit.addMesh(kit.geom.roundedBox(0.2, 0.04, 0.1, 0.01, 2), kit.pal.aluminum, 0, 0, 0, f);
    kit.addMesh(kit.geom.roundedBox(0.08, 0.03, 0.1, 0.01, 2), kit.pal.rubberTread, 0.06, -s * 0.03, 0, f);
    armFingers.push(f);
  }
  model.registerPart("armGrip", armGrip, [0.75, 0, 0]);

  const smoothJ = { j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90, armGrip: 60 };
  const demoPoses: Array<typeof smoothJ> = [
    { j1: 125, j2: 45, j3: 130, j4: 90, j5: 55, j6: 90, armGrip: 90 },
    { j1: 125, j2: 38, j3: 135, j4: 90, j5: 45, j6: 90, armGrip: 12 },
    { j1: 125, j2: 72, j3: 108, j4: 90, j5: 75, j6: 90, armGrip: 12 },
    { j1: 52, j2: 72, j3: 108, j4: 130, j5: 75, j6: 160, armGrip: 12 },
    { j1: 52, j2: 40, j3: 132, j4: 90, j5: 45, j6: 160, armGrip: 12 },
    { j1: 52, j2: 40, j3: 132, j4: 90, j5: 45, j6: 160, armGrip: 92 },
    { j1: 90, j2: 70, j3: 110, j4: 90, j5: 90, j6: 90, armGrip: 60 },
  ];
  let demoStep = 0;
  let demoTimer = 0;
  let wasDemo = false;

  const update = (dt: number, _elapsed: number, state: MachineRuntimeState) => {
    if (state.armDemo && !state.reduced) {
      if (!wasDemo) {
        demoStep = 0;
        demoTimer = 1.25;
        wasDemo = true;
      }
      demoTimer += dt;
      if (demoTimer >= 1.25) {
        demoTimer = 0;
        demoStep = (demoStep + 1) % demoPoses.length;
      }
      const targetPose = demoPoses[demoStep];
      for (const k of ["j1", "j2", "j3", "j4", "j5", "j6", "armGrip"] as const) {
        smoothJ[k] = approach(smoothJ[k], targetPose[k], k === "armGrip" ? 130 : 88, dt);
      }
    } else {
      wasDemo = false;
      for (const k of ["j1", "j2", "j3", "j4", "j5", "j6"] as const) {
        const tgt = state.joints[k] ?? smoothJ[k];
        smoothJ[k] = state.reduced ? tgt : damp(smoothJ[k], tgt, 7, dt);
      }
      const gripTgt = state.joints.armGrip ?? 60;
      smoothJ.armGrip = state.reduced ? gripTgt : damp(smoothJ.armGrip, gripTgt, 7, dt);
    }

    yawGroup.rotation.y = (smoothJ.j1 - 90) * DEG2RAD;
    lowerPivot.rotation.z = -(smoothJ.j2 - 90) * DEG2RAD;
    elbowPivot.rotation.z = -(smoothJ.j3 - 90) * DEG2RAD;
    rollPivot.rotation.x = (smoothJ.j4 - 90) * DEG2RAD;
    pitchPivot.rotation.z = (90 - smoothJ.j5) * DEG2RAD;
    flangePivot.rotation.x = (smoothJ.j6 - 90) * DEG2RAD;
    const jawOffset = 0.04 + (smoothJ.armGrip / 100) * 0.07;
    armFingers[0].position.y = -jawOffset;
    armFingers[1].position.y = jawOffset;

    for (const id of Object.keys(model.parts)) {
      const entry = model.parts[id];
      entry.group.position.copy(entry.home).addScaledVector(entry.dir, state.exploded);
    }
  };

  return { model, center: [0.3, 1.35, 0], distance: 6.2, update };
}

/* =====================================================================
 * 3. QUADRUPED ROBOT DOG (11 named parts)
 * ===================================================================== */
export function buildDogMachine(kit: HardwareKit): BuiltMachine {
  const model = kit.createModel("dog");
  const root = model.root;

  const shellMat = kit.mat(0x2a2c30, { roughness: 0.42, metalness: 0.25 });
  const coverMat = kit.mat(0xdedfe2, { roughness: 0.4 });
  const motorMat = kit.mat(0x1a1b1d, { roughness: 0.38, metalness: 0.5 });
  const legMat = kit.mat(0xbfc3c8, { metalness: 0.8, roughness: 0.32 });

  const bodyPivot = kit.group(root, 0, 1.15, 0);

  // Body shell + top LiDAR
  const dogBody = kit.group(bodyPivot);
  kit.addMesh(kit.geom.roundedBox(0.72, 0.3, 1.7, 0.08, 3), shellMat, 0, 0, 0, dogBody);
  kit.addMesh(kit.geom.roundedBox(0.66, 0.06, 1.3, 0.03, 2), coverMat, 0, 0.17, -0.05, dogBody);
  const vents: Array<[number, number, number]> = [];
  for (let i = 0; i < 9; i += 1) vents.push([0, 0.202, -0.55 + i * 0.07]);
  kit.instanced(dogBody, kit.geom.roundedBox(0.3, 0.008, 0.025, 0.006, 1), kit.pal.hole, vents);
  for (const xOff of [-0.37, 0.37]) {
    kit.addMesh(kit.geom.roundedBox(0.02, 0.18, 1.1, 0.01, 2), kit.pal.accentBlue, xOff, 0, 0, dogBody);
    kit.decal(
      dogBody,
      kit.silkscreenTexture(["RD-12"], { width: 256, height: 64, fg: "#ffffff", size: 44 }),
      0.3,
      0.075,
      xOff * 1.03,
      0.0,
      0.35,
      0,
      xOff > 0 ? Math.PI / 2 : -Math.PI / 2,
      0,
    );
  }
  for (const xOff of [-0.25, 0.25]) {
    for (const zOff of [-0.7, 0.7]) kit.phillipsScrew(dogBody, xOff, 0.2, zOff, 0.9);
  }
  kit.addMesh(kit.geom.roundedBox(0.08, 0.06, 0.3, 0.02, 2), kit.pal.aluminum, 0, 0.22, -0.72, dogBody);
  // Top spinning LiDAR puck integrated onto dogBody
  kit.addMesh(kit.geom.cylinder(0.11, 0.12, 0.08, 32), kit.pal.anodizedBlack, 0, 0.25, 0.55, dogBody);
  const lidarTurret = kit.group(dogBody, 0, 0.32, 0.55);
  kit.addMesh(kit.geom.cylinder(0.09, 0.1, 0.06, 32), kit.mat(0x222428, { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, lidarTurret);
  kit.addMesh(kit.geom.roundedBox(0.06, 0.03, 0.02, 0.005, 1), kit.pal.lensGlass, 0, 0, 0.09, lidarTurret);
  model.registerPart("dogBody", dogBody, [0, 0.35, 0]);

  // Under-belly battery
  const dogBattery = kit.group(bodyPivot, 0, -0.21, 0);
  kit.addMesh(kit.geom.roundedBox(0.46, 0.12, 1.0, 0.03, 2), kit.mat(0x111214, { roughness: 0.6 }), 0, 0, 0, dogBattery);
  kit.addMesh(kit.geom.roundedBox(0.1, 0.05, 0.06, 0.01, 2), kit.pal.accentBlue, 0, 0, -0.52, dogBattery);
  kit.decal(
    dogBattery,
    kit.silkscreenTexture(["BATTERY", "swap from below"], { width: 256, height: 96, fg: "#cfcfcf", size: 36 }),
    0.36,
    0.12,
    0,
    -0.0605,
    0.2,
    Math.PI / 2,
    0,
    Math.PI,
  );
  model.registerPart("dogBattery", dogBattery, [0, -0.55, 0]);

  // Onboard compute module with heatsink + cooling fan
  const dogCompute = kit.group(bodyPivot, 0, 0.22, -0.45);
  kit.addMesh(kit.geom.roundedBox(0.4, 0.03, 0.34, 0.01, 2), kit.mat(0x0f4f45, { roughness: 0.45 }), 0, 0, 0, dogCompute);
  const compFins: Array<[number, number, number]> = [];
  for (let i = 0; i < 9; i += 1) compFins.push([-0.12 + i * 0.03, 0.06, 0]);
  kit.instanced(dogCompute, kit.geom.roundedBox(0.012, 0.09, 0.22, 0.003, 1), kit.mat(0x2a2a2c, { metalness: 0.7, roughness: 0.4 }), compFins);
  const fanHousing = kit.group(dogCompute, 0, 0.12, 0);
  kit.addMesh(kit.geom.cylinder(0.09, 0.09, 0.02, 28), kit.pal.anodizedBlack, 0, 0, 0, fanHousing);
  const fanBlades = kit.group(fanHousing, 0, 0.012, 0);
  const bladeMat = kit.mat(0x3a3a3d, { roughness: 0.5 });
  for (let k = 0; k < 7; k += 1) {
    kit.addMesh(kit.geom.roundedBox(0.07, 0.004, 0.025, 0.003, 1), bladeMat, Math.cos(k * 0.9) * 0.04, 0, Math.sin(k * 0.9) * 0.04, fanBlades, 0, -k * 0.9, 0.25);
  }
  kit.pinHeader(dogCompute, 10, 0, 0.015, 0.15, "x", { pitch: 0.03, height: 0.06 });
  model.registerPart("dogCompute", dogCompute, [0, 0.7, -0.3]);

  // Body IMU
  const dogImu = kit.group(bodyPivot, 0, 0.21, 0.25);
  kit.addMesh(kit.geom.roundedBox(0.16, 0.014, 0.12, 0.005, 1), kit.mat(0x2457b8, { roughness: 0.4 }), 0, 0, 0, dogImu);
  kit.icChip(dogImu, 0.04, 0.04, 0, 0.007, 0, "IMU", { pinCount: 6, fontSize: 40 });
  kit.smdLed(dogImu, 0.055, 0.007, -0.04, 0x2ee36b);
  model.registerPart("dogImu", dogImu, [0, 0.6, 0.2]);

  // Front sensor head + stereo camera
  const dogHead = kit.group(bodyPivot, 0, 0.02, 0.9);
  kit.addMesh(kit.geom.roundedBox(0.5, 0.22, 0.2, 0.05, 3), shellMat, 0, 0, 0, dogHead);
  kit.addMesh(kit.geom.roundedBox(0.44, 0.13, 0.02, 0.03, 2), kit.pal.lensGlass, 0, 0, 0.1, dogHead);
  const lensCoatMat = kit.mat(0x3b4b8a, { roughness: 0.06, metalness: 0.6 });
  for (const xOff of [-0.14, 0.14]) {
    kit.addMesh(kit.geom.cylinder(0.035, 0.035, 0.02, 20), kit.pal.anodizedBlack, xOff, 0, 0.112, dogHead, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.cylinder(0.02, 0.02, 0.022, 20), lensCoatMat, xOff, 0, 0.114, dogHead, Math.PI / 2, 0, 0);
  }
  kit.addMesh(kit.geom.cylinder(0.022, 0.022, 0.02, 16), kit.mat(0x5a1010, { roughness: 0.2 }), 0, 0, 0.113, dogHead, Math.PI / 2, 0, 0);
  const headEye = kit.smdLed(dogHead, -0.2, 0.06, 0.1, 0x37d7ff);
  headEye.rotation.x = Math.PI / 2;
  model.registerPart("dogHead", dogHead, [0, 0.1, 0.7]);

  // 4 legs (mapped cleanly to flHip, frHip, rlHip, rrHip, flLeg, frLeg)
  type LegRig = {
    sx: number;
    sz: number;
    ab: THREE.Group;
    pitch: THREE.Group;
    knee: THREE.Group;
    cur: { ab: number; th: number; kn: number };
  };
  const legs: LegRig[] = [];
  const legConfig: Array<[number, number, string, string]> = [
    [-1, 1, "flHip", "flLeg"],
    [1, 1, "frHip", "frLeg"],
    [-1, -1, "rlHip", "rlHip"],
    [1, -1, "rrHip", "rrHip"],
  ];

  for (const [sx, sz, hipId, legId] of legConfig) {
    const ab = kit.group(bodyPivot, sx * 0.3, -0.02, sz * 0.62);
    const hipGroup = kit.group(ab);
    kit.addMesh(kit.geom.cylinder(0.11, 0.11, 0.24, 28), motorMat, 0, 0, 0, hipGroup, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.torus(0.11, 0.012, 8, 28), kit.pal.accentBlue, 0, 0, sz * 0.12, hipGroup);
    kit.addMesh(kit.geom.cylinder(0.07, 0.07, 0.02, 24), kit.pal.steel, 0, 0, sz * 0.125, hipGroup, Math.PI / 2, 0, 0);
    model.registerPart(hipId, hipGroup, [sx * 0.25, 0.25, sz * 0.25]);

    const pitch = kit.group(ab, sx * 0.17, 0, 0);
    const legAssembly = kit.group(pitch);
    // Thigh motor housing
    kit.addMesh(kit.geom.cylinder(0.12, 0.12, 0.14, 28), motorMat, 0, 0, 0, legAssembly, 0, 0, Math.PI / 2);
    kit.addMesh(kit.geom.cylinder(0.085, 0.085, 0.02, 24), kit.pal.steel, sx * 0.075, 0, 0, legAssembly, 0, 0, Math.PI / 2);
    kit.boltRing(legAssembly, 6, 0.06, sx * 0.086, 0.5, "x");
    // Thigh strut + wire
    kit.addMesh(kit.geom.roundedBox(0.08, 0.55, 0.13, 0.03, 2), legMat, sx * 0.05, -0.27, 0, legAssembly);
    kit.addMesh(kit.geom.roundedBox(0.02, 0.4, 0.08, 0.008, 2), kit.pal.anodizedBlack, sx * 0.093, -0.27, 0, legAssembly);
    kit.addMesh(kit.geom.cylinder(0.06, 0.06, 0.1, 24), motorMat, sx * 0.05, -0.55, 0, legAssembly, 0, 0, Math.PI / 2);
    kit.cableTube(legAssembly, [[sx * 0.1, -0.05, -0.05], [sx * 0.12, -0.3, -0.07], [sx * 0.1, -0.5, -0.04]], 0.012, kit.pal.wireBlack, 16);

    const knee = kit.group(pitch, sx * 0.05, -0.55, 0);
    kit.addMesh(kit.geom.cylinder(0.035, 0.028, 0.55, 18), kit.mat(0x2a2c30, { metalness: 0.6, roughness: 0.35 }), 0, -0.27, 0, knee);
    kit.addMesh(kit.geom.roundedBox(0.05, 0.1, 0.07, 0.02, 2), motorMat, 0, -0.05, 0, knee);
    kit.addMesh(kit.geom.sphere(0.065, 20), kit.pal.matteBlack, 0, -0.57, 0, knee);
    kit.addMesh(kit.geom.torus(0.05, 0.012, 8, 20), kit.pal.accentBlue, 0, -0.54, 0, knee, Math.PI / 2, 0, 0);

    // Keep rear leg assemblies tagged to their hip ID so clicking rear legs resolves cleanly
    if (legId === "flLeg" || legId === "frLeg") {
      model.registerPart(legId, legAssembly, [sx * 0.65, -0.1, 0]);
      model.assignPartTag(legId, knee);
    } else {
      model.assignPartTag(hipId, legAssembly);
      model.assignPartTag(hipId, knee);
    }

    legs.push({ sx, sz, ab, pitch, knee, cur: { ab: 0, th: -0.55, kn: 1.1 } });
  }

  let gaitTime = 0;
  const update = (dt: number, elapsed: number, state: MachineRuntimeState) => {
    const mode = state.gait.toLowerCase();
    gaitTime += dt * (mode === "trot" ? state.gaitSpeed : 1);
    if (!state.reduced) {
      fanBlades.rotation.y += dt * 30;
      lidarTurret.rotation.y += dt * 6;
    }

    const hk = 0.75 + state.height * 0.7;
    let bodyY = 1.15 - (state.height < 0.5 ? (0.5 - state.height) * 0.4 : -(state.height - 0.5) * 0.25);
    let pitch = 0;
    let roll = 0;

    legs.forEach((L) => {
      let th = -hk / 2;
      let kn = hk;
      let ab = 0;
      if (mode === "trot" && !state.reduced) {
        const ph = gaitTime * Math.PI * 2 * 1.4 + (L.sx * L.sz > 0 ? 0 : Math.PI);
        const sw = Math.sin(ph);
        th += Math.cos(ph) * 0.32;
        kn += Math.max(0, sw) * 0.55;
      } else if (mode === "sit") {
        if (L.sz < 0) {
          th = -1.45;
          kn = 2.3;
        } else {
          th = 0.15;
          kn = 0.5;
        }
        pitch = -0.32;
        bodyY = 0.92;
      } else if (mode === "wave") {
        if (L.sx > 0 && L.sz > 0) {
          const waveAnim = state.reduced ? 0 : Math.sin(gaitTime * 8);
          th = -2.0 + waveAnim * 0.25;
          kn = 0.6 + waveAnim * 0.35;
          ab = -0.25;
        }
        roll = -0.06;
      } else if (mode.startsWith("lie")) {
        th = -1.35;
        kn = 2.6;
        bodyY = 0.45;
      }

      if (state.reduced) {
        L.cur.ab = ab;
        L.cur.th = th;
        L.cur.kn = kn;
      } else {
        const k = Math.min(1, dt * 8);
        L.cur.ab = THREE.MathUtils.lerp(L.cur.ab, ab, k);
        L.cur.th = THREE.MathUtils.lerp(L.cur.th, th, k);
        L.cur.kn = THREE.MathUtils.lerp(L.cur.kn, kn, k);
      }
      L.ab.rotation.z = L.cur.ab * L.sx;
      L.pitch.rotation.x = L.cur.th;
      L.knee.rotation.x = L.cur.kn;
    });

    if (mode === "trot" && !state.reduced) {
      bodyY += Math.abs(Math.sin(gaitTime * Math.PI * 2 * 1.4)) * 0.025;
    }

    bodyPivot.position.y = state.reduced ? bodyY : damp(bodyPivot.position.y, bodyY, 6, dt);
    bodyPivot.rotation.x = state.reduced ? pitch : damp(bodyPivot.rotation.x, pitch, 5, dt);
    bodyPivot.rotation.z = state.reduced ? roll : damp(bodyPivot.rotation.z, roll, 5, dt);

    const eyeMat = headEye.material as THREE.MeshStandardMaterial;
    eyeMat.emissive.setHex(0x37d7ff);
    eyeMat.emissiveIntensity = 1 + (0.5 + 0.5 * Math.sin(elapsed * 3)) * 1.8;

    for (const id of Object.keys(model.parts)) {
      const entry = model.parts[id];
      entry.group.position.copy(entry.home).addScaledVector(entry.dir, state.exploded);
    }
  };

  return { model, center: [0, 0.9, 0], distance: 5.5, update };
}

/* =====================================================================
 * 4. 5-INCH QUADCOPTER DRONE (10 named parts)
 * ===================================================================== */
export function buildDroneMachine(kit: HardwareKit): BuiltMachine {
  const model = kit.createModel("drone");
  const root = model.root;

  const carbonMat = kit.mat(0xffffff, { map: kit.carbonWeaveTexture(), roughness: 0.35, metalness: 0.3 });
  const airframe = kit.group(root, 0, 0.12, 0);

  // Carbon frame + ESC + VTX + GPS
  const droneFrame = kit.group(airframe);
  kit.addMesh(kit.geom.roundedBox(0.62, 0.04, 0.9, 0.02, 2), carbonMat, 0, 0, 0, droneFrame);
  kit.addMesh(kit.geom.roundedBox(0.58, 0.03, 0.82, 0.02, 2), carbonMat, 0, 0.36, 0, droneFrame);
  const standoffMat = kit.mat(0x6b6f76, { metalness: 0.85, roughness: 0.3 });
  for (const [sx, sz] of [[-0.24, -0.36], [0.24, -0.36], [-0.24, 0.36], [0.24, 0.36]]) {
    kit.addMesh(kit.geom.cylinder(0.025, 0.025, 0.34, 12), standoffMat, sx, 0.18, sz, droneFrame);
    kit.socketBolt(droneFrame, sx, 0.375, sz, 0.8);
  }
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    kit.addMesh(kit.geom.roundedBox(1.12, 0.05, 0.15, 0.02, 2), carbonMat, sx * 0.4, 0, sz * 0.4, droneFrame, 0, -Math.atan2(sz, sx), 0);
    for (const t of [0.15, 0.3]) kit.socketBolt(droneFrame, sx * t, 0.025, sz * t, 0.7);
  }
  for (const [fx, fz] of [[-0.25, -0.3], [0.25, -0.3], [-0.25, 0.3], [0.25, 0.3]]) {
    kit.addMesh(kit.geom.sphere(0.04, 12), kit.pal.rubberTread, fx, -0.04, fz, droneFrame);
  }
  kit.decal(droneFrame, kit.silkscreenTexture(["QX-5"], { width: 256, height: 96, fg: "#1a73e8", size: 60 }), 0.24, 0.09, 0, 0.3765, 0.33);

  // 4-in-1 ESC integrated on lower stack
  const esc = kit.group(droneFrame, 0, 0.06, 0);
  kit.addMesh(kit.geom.roundedBox(0.36, 0.02, 0.36, 0.006, 2), kit.mat(0x1d2d5c, { roughness: 0.45 }), 0, 0, 0, esc);
  for (let i = 0; i < 8; i += 1) {
    kit.icChip(esc, 0.05, 0.05, -0.13 + (i % 4) * 0.087, 0.01, i < 4 ? -0.12 : 0.12, "", { legs: "none" });
  }
  kit.icChip(esc, 0.06, 0.06, 0, 0.01, 0, "BLH", { pinCount: 6, fontSize: 30 });
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) kit.addMesh(kit.geom.box(0.05, 0.004, 0.05), kit.pal.solder, s * 0.15, 0.012, t * 0.15, esc);
  }
  const bigCap = kit.electrolyticCap(esc, 0, -0.01, -0.5, 0.04, 0.16, 0x111111);
  bigCap.rotation.x = Math.PI / 2;

  // VTX + mushroom antenna & GPS mast
  const vtx = kit.group(droneFrame, 0.1, 0.22, -0.32);
  kit.addMesh(kit.geom.roundedBox(0.2, 0.02, 0.2, 0.005, 2), kit.mat(0x0f3d6a, { roughness: 0.45 }), 0, 0, 0, vtx);
  kit.icChip(vtx, 0.06, 0.06, 0, 0.01, 0, "VTX", { pinCount: 5, fontSize: 30 });
  kit.cableTube(vtx, [[0.05, 0.02, -0.08], [0.1, 0.1, -0.25], [0.12, 0.35, -0.3]], 0.015, kit.pal.anodizedBlack, 16);
  kit.addMesh(kit.geom.sphere(0.045, 16), kit.mat(0x1a1a1d, { roughness: 0.5 }), 0.12, 0.38, -0.3, vtx);

  const gps = kit.group(droneFrame, 0, 0.36, -0.44);
  kit.addMesh(kit.geom.cylinder(0.015, 0.015, 0.3, 10), kit.mat(0x444444, { roughness: 0.4 }), 0, 0.15, 0, gps);
  const puck = kit.group(gps, 0, 0.33, 0);
  kit.addMesh(kit.geom.cylinder(0.12, 0.12, 0.05, 32), kit.mat(0x151518, { roughness: 0.4 }), 0, 0, 0, puck);
  kit.addMesh(kit.geom.cylinder(0.1, 0.1, 0.005, 32), kit.pal.accentBlue, 0, 0.028, 0, puck);
  kit.decal(puck, kit.silkscreenTexture(["GPS ▲"], { width: 128, height: 64, fg: "#ffffff", size: 40 }), 0.14, 0.07, 0, 0.031, 0);
  model.registerPart("droneFrame", droneFrame, [0, -0.5, 0]);

  // 4 Brushless motors (`m1`..`m4`) & 3-blade props (`props`)
  const motorLayout: Array<[string, number, number, number, number]> = [
    ["m1", -0.78, 0.78, -1, 0],
    ["m2", 0.78, 0.78, 1, 1],
    ["m3", -0.78, -0.78, 1, 2],
    ["m4", 0.78, -0.78, -1, 3],
  ];
  const propsGroup = kit.group(airframe);
  const propItems: Array<{ hub: THREE.Group; dir: number; blurMat: THREE.MeshBasicMaterial }> = [];
  const bellMat = kit.mat(0x1e1f22, { metalness: 0.75, roughness: 0.3 });
  const bellSideMat = kit.mat(0x2a2b2e, { metalness: 0.8, roughness: 0.3, doubleSide: true });
  const propBlueMat = kit.mat(0x1a73e8, { roughness: 0.35, opacity: 0.95 });
  const propDarkMat = kit.mat(0x2b2d30, { roughness: 0.35, opacity: 0.95 });

  motorLayout.forEach(([motorId, mx, mz, dir, idx]) => {
    const mg = kit.group(airframe, mx, 0.025, mz);
    kit.addMesh(kit.geom.cylinder(0.13, 0.14, 0.03, 32), bellMat, 0, 0.015, 0, mg);
    kit.addMesh(kit.geom.cylinder(0.11, 0.11, 0.1, 32), kit.pal.copper, 0, 0.08, 0, mg);
    kit.addMesh(kit.geom.cylinder(0.135, 0.135, 0.11, 36, true), bellSideMat, 0, 0.09, 0, mg);
    const statorVents: Array<[number, number, number, number, number, number]> = [];
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2;
      statorVents.push([Math.cos(a) * 0.136, 0.09, Math.sin(a) * 0.136, 0, -a, 0]);
    }
    kit.instanced(mg, kit.geom.box(0.006, 0.07, 0.04), kit.pal.hole, statorVents);
    kit.addMesh(kit.geom.cylinder(0.135, 0.135, 0.02, 36), idx % 2 ? kit.pal.accentBlue : bellMat, 0, 0.155, 0, mg);
    kit.addMesh(kit.geom.cylinder(0.02, 0.02, 0.08, 12), kit.pal.steel, 0, 0.2, 0, mg);
    kit.addMesh(kit.geom.cylinder(0.035, 0.035, 0.03, 6), kit.pal.steel, 0, 0.23, 0, mg);
    kit.decal(mg, kit.silkscreenTexture(["2306"], { width: 128, height: 64, fg: "#ffffff", size: 40 }), 0.1, 0.05, 0, 0.1655, 0.06);
    kit.cableTube(mg, [[0, 0.02, 0], [-mx * 0.15, 0, -mz * 0.15], [-mx * 0.4, -0.01, -mz * 0.4]], 0.012, kit.pal.wireBlack, 12);
    model.registerPart(motorId, mg, [mx * 0.35, 0.1, mz * 0.35]);

    const pg = kit.group(propsGroup, mx, 0.245, mz);
    const hub = kit.group(pg);
    kit.addMesh(kit.geom.cylinder(0.05, 0.05, 0.04, 24), kit.mat(0x2a2a2d, { roughness: 0.4 }), 0, 0, 0, hub);
    const bladeMat = idx % 2 ? propBlueMat : propDarkMat;
    for (let k = 0; k < 3; k += 1) {
      const armB = kit.group(hub);
      armB.rotation.y = (k * Math.PI * 2) / 3;
      const blade = kit.addMesh(kit.geom.roundedBox(0.46, 0.012, 0.09, 0.006, 1), bladeMat, 0.27, 0, 0, armB);
      blade.rotation.x = dir * 0.28;
      const tip = kit.addMesh(kit.geom.roundedBox(0.08, 0.012, 0.06, 0.006, 1), bladeMat, 0.52, 0, 0, armB);
      tip.rotation.x = dir * 0.2;
    }
    const blurMat = kit.trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: 0, depthWrite: false }),
    );
    const blurDisc = new THREE.Mesh(kit.geom.cylinder(0.56, 0.56, 0.004, 48), blurMat);
    blurDisc.userData.noPick = true;
    pg.add(blurDisc);
    propItems.push({ hub, dir, blurMat });
  });
  model.registerPart("props", propsGroup, [0, 0.55, 0]);

  // Flight controller (`fc`)
  const fc = kit.group(airframe, 0, 0.16, 0);
  kit.addMesh(kit.geom.roundedBox(0.34, 0.02, 0.34, 0.006, 2), kit.mat(0x111214, { roughness: 0.4 }), 0, 0, 0, fc);
  kit.icChip(fc, 0.08, 0.08, 0, 0.01, 0, "STM32", { pinCount: 10, fontSize: 24 }).rotation.y = Math.PI / 4;
  kit.icChip(fc, 0.035, 0.035, 0.09, 0.01, -0.09, "GYRO", { pinCount: 5, fontSize: 22 });
  const gummyMat = kit.mat(0x5a2a8a, { roughness: 0.7 });
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) kit.addMesh(kit.geom.cylinder(0.025, 0.025, 0.03, 16), gummyMat, s * 0.125, 0, t * 0.125, fc);
  }
  const fcLed = kit.smdLed(fc, -0.1, 0.01, 0.12, 0x2ee36b);
  kit.femaleHeader(fc, 6, 0, 0.01, -0.14, "x", 0.03);
  model.registerPart("fc", fc, [0, 0.25, 0]);

  // LiPo 4S flight battery (`droneBatt`)
  const droneBatt = kit.group(airframe, 0, 0.5, -0.02);
  kit.addMesh(kit.geom.roundedBox(0.36, 0.22, 0.84, 0.04, 2), kit.mat(0x202226, { roughness: 0.55 }), 0, 0, 0, droneBatt);
  kit.decal(droneBatt, kit.silkscreenTexture(["LiPo 4S", "14.8 V · 1500 mAh"], { width: 256, height: 128, fg: "#f2f2f2", size: 44 }), 0.32, 0.16, 0, 0.111, 0);
  kit.addMesh(kit.geom.roundedBox(0.38, 0.03, 0.06, 0.01, 2), kit.pal.accentBlue, 0, 0.12, 0.25, droneBatt);
  kit.addMesh(kit.geom.roundedBox(0.38, 0.03, 0.06, 0.01, 2), kit.pal.accentBlue, 0, 0.12, -0.25, droneBatt);
  kit.wireRibbon(droneBatt, [[0, -0.05, -0.42], [0, -0.04, -0.52], [0, -0.1, -0.6]], [kit.pal.wireRed, kit.pal.wireBlack], 0.022, 0.05);
  kit.addMesh(kit.geom.roundedBox(0.14, 0.06, 0.08, 0.01, 2), kit.mat(0xf2c418, { roughness: 0.4 }), 0, -0.12, -0.64, droneBatt);
  model.registerPart("droneBatt", droneBatt, [0, 0.75, 0]);

  // FPV Camera (`droneCam`)
  const droneCam = kit.group(airframe, 0, 0.18, 0.43);
  const camTilt = kit.group(droneCam);
  camTilt.rotation.x = -0.4;
  kit.addMesh(kit.geom.roundedBox(0.18, 0.18, 0.16, 0.03, 2), kit.mat(0x151518, { roughness: 0.5 }), 0, 0, 0, camTilt);
  kit.addMesh(kit.geom.cylinder(0.065, 0.07, 0.08, 28), kit.pal.anodizedBlack, 0, 0, 0.11, camTilt, Math.PI / 2, 0, 0);
  kit.addMesh(kit.geom.cylinder(0.048, 0.048, 0.01, 28), kit.pal.lensGlass, 0, 0, 0.152, camTilt, Math.PI / 2, 0, 0);
  for (const xOff of [-0.11, 0.11]) {
    kit.addMesh(kit.geom.roundedBox(0.02, 0.22, 0.12, 0.005, 2), kit.pal.accentBlue, xOff, 0, 0, droneCam);
  }
  model.registerPart("droneCam", droneCam, [0, 0, 0.6]);

  // Receiver (`droneRx`)
  const droneRx = kit.group(airframe, -0.12, 0.22, -0.32);
  kit.addMesh(kit.geom.roundedBox(0.12, 0.02, 0.16, 0.005, 2), kit.mat(0x1a1a1d, { roughness: 0.45 }), 0, 0, 0, droneRx);
  kit.smdLed(droneRx, 0.03, 0.01, 0.05, 0x37d7ff);
  for (const sx of [-1, 1]) {
    kit.cableTube(droneRx, [[0, 0.01, -0.07], [sx * 0.1, 0.05, -0.25], [sx * 0.3, 0.06, -0.42]], 0.008, kit.pal.wireWhite, 12);
  }
  model.registerPart("droneRx", droneRx, [-0.5, 0.3, -0.5]);

  const spin = [0, 0, 0, 0];
  let alt = 0;

  const update = (dt: number, elapsed: number, state: MachineRuntimeState) => {
    const throttlePct = state.armed ? state.throttle * 100 : 0;
    const targetRate = state.armed ? 10 + throttlePct * 0.9 : 0;
    propItems.forEach((p, i) => {
      spin[i] = state.reduced ? targetRate : THREE.MathUtils.lerp(spin[i], targetRate, Math.min(1, dt * 3));
      if (!state.reduced) p.hub.rotation.y += p.dir * spin[i] * dt;
      p.blurMat.opacity = Math.min(0.26, Math.max(0, (spin[i] - 30) / 200));
    });

    const targetAlt = state.armed && throttlePct > 35 ? ((throttlePct - 35) / 65) * 1.4 : 0;
    alt = state.reduced ? targetAlt : THREE.MathUtils.lerp(alt, targetAlt, Math.min(1, dt * 1.8));
    airframe.position.y = 0.12 + alt + (alt > 0.05 && !state.reduced ? Math.sin(elapsed * 2.2) * 0.03 : 0);
    const pitchTilt = alt > 0.05 ? state.drive * 0.28 : 0;
    const rollTilt = alt > 0.05 ? state.turn * 0.3 : 0;
    airframe.rotation.x = state.reduced ? pitchTilt : damp(airframe.rotation.x, pitchTilt, 4, dt);
    airframe.rotation.z = state.reduced ? rollTilt : damp(airframe.rotation.z, rollTilt, 4, dt);

    const ledMat = fcLed.material as THREE.MeshStandardMaterial;
    ledMat.emissive.setHex(state.armed ? 0xff2a1a : 0x2ee36b);
    ledMat.emissiveIntensity = Math.sin(elapsed * (state.armed ? 10 : 3)) > 0 ? 2.4 : 0.35;

    for (const id of Object.keys(model.parts)) {
      const entry = model.parts[id];
      entry.group.position.copy(entry.home).addScaledVector(entry.dir, state.exploded);
    }
  };

  return { model, center: [0, 0.55, 0], distance: 4.8, update };
}

/* =====================================================================
 * 5. CONTROLLER BOARD (Uno R3 authentic layout, 13 named parts)
 * ===================================================================== */
export function buildUnoBoardMachine(kit: HardwareKit): BuiltMachine {
  const model = kit.createModel("board");
  const root = model.root;

  const S = 0.05; // 1 mm = 0.05 scene units
  const W = 68.6;
  const H = 53.4;
  const X = (mm: number) => (mm - W / 2) * S;
  const Z = (mm: number) => (H / 2 - mm) * S;
  const topY = 0.06 + 0.08;
  const tealPcb = kit.mat(0x00838c, { roughness: 0.42 });

  // PCB base (`pcb`)
  const pcb = kit.group(root);
  {
    const contour = new THREE.Shape();
    const pts: Array<[number, number]> = [
      [0, 0],
      [66.04, 0],
      [66.04, 1.27],
      [68.58, 3.81],
      [68.58, 37.15],
      [66.04, 39.69],
      [66.04, 50.8],
      [64.52, 53.34],
      [0, 53.34],
    ];
    pts.forEach(([px, py], idx) => {
      const sx = px * S - (W * S) / 2;
      const sy = py * S - (H * S) / 2;
      if (idx === 0) contour.moveTo(sx, sy);
      else contour.lineTo(sx, sy);
    });
    const pcbGeo = kit.trackGeometry(new THREE.ExtrudeGeometry(contour, { depth: 0.08, bevelEnabled: false }));
    pcbGeo.rotateX(-Math.PI / 2);
    kit.addMesh(pcbGeo, tealPcb, 0, 0.06, 0, pcb);
  }
  const holeFootMat = kit.mat(0x1a1a1d, { roughness: 0.9 });
  const mountingHoles: Array<[number, number]> = [
    [13.97, 2.54],
    [15.24, 50.8],
    [66.04, 7.62],
    [66.04, 35.56],
  ];
  for (const [hx, hy] of mountingHoles) {
    kit.addMesh(kit.geom.torus(0.08, 0.03, 8, 20), kit.pal.solder, X(hx), topY + 0.001, Z(hy), pcb, Math.PI / 2, 0, 0);
    kit.addMesh(kit.geom.cylinder(0.065, 0.065, 0.085, 16), kit.pal.hole, X(hx), 0.1, Z(hy), pcb);
    kit.addMesh(kit.geom.cylinder(0.09, 0.09, 0.06, 16), holeFootMat, X(hx), 0.03, Z(hy), pcb);
  }
  // Copper traces
  const traceList: Array<[number, number, number]> = [];
  for (let i = 0; i < 26; i += 1) {
    traceList.push([X(20 + (i % 13) * 3.4), topY + 0.0008, Z(20 + Math.floor(i / 13) * 9)]);
  }
  kit.instanced(pcb, kit.geom.box(0.03, 0.001, 0.5), kit.mat(0x00737b, { roughness: 0.4 }), traceList);

  // Crisp silkscreen decals
  kit.decal(pcb, kit.silkscreenTexture(["UNO"], { width: 256, height: 128, fg: "#ffffff", size: 100, weight: 800 }), 0.75, 0.37, X(36), topY + 0.002, Z(31));
  kit.decal(pcb, kit.silkscreenTexture(["R3 · ATmega328P · 16 MHz"], { width: 512, height: 64, fg: "#e8f6f6", size: 36 }), 1.0, 0.12, X(37), topY + 0.002, Z(26));
  kit.decal(pcb, kit.silkscreenTexture(["DIGITAL (PWM ~)"], { width: 512, height: 64, fg: "#ffffff", size: 40 }), 0.9, 0.11, X(45), topY + 0.002, Z(45.5));
  kit.decal(pcb, kit.silkscreenTexture(["POWER          ANALOG IN"], { width: 512, height: 64, fg: "#ffffff", size: 40 }), 1.5, 0.12, X(46), topY + 0.002, Z(7.4));
  kit.decal(
    pcb,
    kit.silkscreenTexture(["SCL SDA AREF GND 13 12 ~11 ~10 ~9 8    7 ~6 ~5 4 ~3 2 TX1 RX0"], { width: 1024, height: 48, fg: "#ffffff", size: 28, weight: 600 }),
    2.35,
    0.11,
    X(42.2),
    topY + 0.002,
    Z(48.6),
  );
  kit.decal(
    pcb,
    kit.silkscreenTexture(["IOREF RESET 3V3 5V GND GND VIN   A0 A1 A2 A3 A4 A5"], { width: 1024, height: 48, fg: "#ffffff", size: 28, weight: 600 }),
    2.1,
    0.1,
    X(46),
    topY + 0.002,
    Z(4.6),
  );

  // ATmega16U2 USB bridge + ICSP header + SMD passives mounted on PCB
  kit.icChip(pcb, 0.26, 0.26, X(22), topY, Z(37), "16U2", { pinCount: 8, fontSize: 44 });
  for (let row = 0; row < 2; row += 1) {
    kit.pinHeader(pcb, 3, X(64) + (row - 0.5) * 0.127, topY, Z(27.9), "z", { pitch: 0.127, height: 0.42 });
  }
  const smdMat = kit.mat(0x2a2a2d, { roughness: 0.4 });
  for (let i = 0; i < 18; i += 1) {
    kit.smdPart(pcb, X(30 + (i % 6) * 4.2), topY, Z(9.5 + Math.floor(i / 6) * 2.4), 0.11, 0.055, smdMat);
  }
  model.registerPart("pcb", pcb, [0, -0.5, 0]);

  // Digital & analog female headers
  const pitchMM = 2.54 * S;
  const digital = kit.group(root);
  kit.femaleHeader(digital, 10, X(18.8 + 4.5 * 2.54), topY, Z(51.4), "x", pitchMM);
  kit.femaleHeader(digital, 8, X(50.8 + 3.5 * 2.54), topY, Z(51.4), "x", pitchMM);
  model.registerPart("digital", digital, [0, 0.35, 0.45]);

  const analog = kit.group(root);
  kit.femaleHeader(analog, 6, X(50.8 + 2.5 * 2.54), topY, Z(2.54), "x", pitchMM);
  model.registerPart("analog", analog, [0, 0.35, -0.45]);

  // Power header pins segmented into pcb (IOREF, RESET, VIN), pin3v3, pin5v, pinGnd
  const powerAux = kit.group(pcb);
  kit.femaleHeader(powerAux, 2, X(27.9 + 0.5 * 2.54), topY, Z(2.54), "x", pitchMM); // IOREF, RESET
  kit.femaleHeader(powerAux, 2, X(27.9 + 6.5 * 2.54), topY, Z(2.54), "x", pitchMM); // VIN, NC
  const pin3v3 = kit.group(root);
  kit.femaleHeader(pin3v3, 1, X(27.9 + 2 * 2.54), topY, Z(2.54), "x", pitchMM);
  model.registerPart("pin3v3", pin3v3, [0, 0.38, -0.45]);

  const pin5v = kit.group(root);
  kit.femaleHeader(pin5v, 1, X(27.9 + 3 * 2.54), topY, Z(2.54), "x", pitchMM);
  model.registerPart("pin5v", pin5v, [0, 0.42, -0.45]);

  const pinGnd = kit.group(root);
  kit.femaleHeader(pinGnd, 2, X(27.9 + 4.5 * 2.54), topY, Z(2.54), "x", pitchMM);
  model.registerPart("pinGnd", pinGnd, [0, 0.46, -0.45]);

  // USB-B jack
  const usb = kit.group(root, X(4.5), topY, Z(38.1));
  kit.addMesh(kit.geom.roundedBox(0.8, 0.55, 0.6, 0.02, 2), kit.pal.steel, 0, 0.275, 0, usb);
  kit.addMesh(kit.geom.roundedBox(0.05, 0.38, 0.42, 0.02, 1), kit.pal.hole, -0.39, 0.28, 0, usb);
  kit.addMesh(kit.geom.roundedBox(0.06, 0.18, 0.26, 0.01, 1), kit.pal.whitePlastic, -0.37, 0.28, 0, usb);
  model.registerPart("usb", usb, [-0.85, 0.2, 0]);

  // DC Barrel jack
  const barrel = kit.group(root, X(5.5), topY, Z(7.6));
  kit.addMesh(kit.geom.roundedBox(0.72, 0.55, 0.45, 0.03, 2), kit.pal.anodizedBlack, 0, 0.275, 0, barrel);
  kit.addMesh(kit.geom.cylinder(0.16, 0.16, 0.06, 24), kit.pal.hole, -0.36, 0.3, 0, barrel, 0, 0, Math.PI / 2);
  kit.addMesh(kit.geom.cylinder(0.05, 0.05, 0.07, 12), kit.pal.steel, -0.355, 0.3, 0, barrel, 0, 0, Math.PI / 2);
  model.registerPart("barrel", barrel, [-0.85, 0.2, 0]);

  // ATmega328P-PU DIP microcontroller
  const mcu = kit.group(root, X(47), topY, Z(17));
  kit.addMesh(kit.geom.roundedBox(1.95, 0.08, 0.5, 0.01, 2), kit.pal.anodizedBlack, 0, 0.04, 0, mcu);
  kit.addMesh(kit.geom.roundedBox(1.78, 0.17, 0.38, 0.015, 2), kit.pal.chipBody, 0, 0.165, 0, mcu);
  const dipPins: Array<[number, number, number]> = [];
  for (let i = 0; i < 14; i += 1) {
    for (const s of [-1, 1]) dipPins.push([-0.83 + i * 0.127, 0.12, s * 0.205]);
  }
  kit.instanced(mcu, kit.geom.box(0.03, 0.09, 0.02), kit.pal.solder, dipPins);
  kit.addMesh(kit.geom.cylinder(0.05, 0.05, 0.005, 16), kit.mat(0x111113, { roughness: 0.3 }), -0.89, 0.252, 0, mcu);
  kit.decal(mcu, kit.silkscreenTexture(["ATMEGA328P-PU"], { width: 512, height: 64, fg: "#cfcfcf", size: 40 }), 1.2, 0.15, 0.05, 0.252, 0);
  model.registerPart("mcu", mcu, [0, 0.75, 0]);

  // 16.000 MHz crystal
  const crystal = kit.group(root, X(26), topY, Z(31));
  kit.addMesh(kit.geom.roundedBox(0.55, 0.18, 0.2, 0.09, 3), kit.pal.steel, 0, 0.09, 0, crystal);
  kit.decal(crystal, kit.silkscreenTexture(["16.000"], { width: 256, height: 64, fg: "#666666", size: 40 }), 0.4, 0.1, 0, 0.181, 0);
  model.registerPart("crystal", crystal, [0, 0.65, 0]);

  // AMS1117 regulator + electrolytic capacitors
  const reg = kit.group(root, X(13), topY, Z(16));
  kit.icChip(reg, 0.32, 0.18, 0, 0, 0, "1117", { legs: "none", fontSize: 50 });
  kit.addMesh(kit.geom.roundedBox(0.32, 0.04, 0.12, 0.005, 1), kit.pal.solder, 0, 0.005, -0.15, reg);
  for (let i = 0; i < 3; i += 1) {
    kit.addMesh(kit.geom.box(0.04, 0.02, 0.06), kit.pal.solder, -0.1 + i * 0.1, 0.01, 0.12, reg);
  }
  kit.electrolyticCap(reg, 0.42, 0, -0.05, 0.13, 0.26, 0x111111);
  kit.electrolyticCap(reg, 0.42, 0, 0.32, 0.13, 0.26, 0x111111);
  model.registerPart("reg", reg, [0, 0.65, -0.3]);

  // Tactile reset button
  const reset = kit.group(root, X(6.3), topY, Z(49));
  kit.addMesh(kit.geom.roundedBox(0.3, 0.12, 0.3, 0.02, 2), kit.pal.steel, 0, 0.06, 0, reset);
  kit.addMesh(kit.geom.cylinder(0.08, 0.08, 0.06, 20), kit.mat(0xd8d8d8, { roughness: 0.35 }), 0, 0.15, 0, reset);
  kit.decal(reset, kit.silkscreenTexture(["RESET"], { width: 256, height: 64, fg: "#ffffff", size: 44 }), 0.3, 0.075, 0, 0.0025, 0.24);
  model.registerPart("reset", reset, [-0.3, 0.55, 0.3]);

  // Status LEDs (L, TX, RX, ON)
  const ledsGroup = kit.group(root);
  const boardLeds: Record<string, THREE.Mesh> = {};
  (
    [
      ["L", 0xff7a1a, 26, 43.5],
      ["TX", 0xffd21a, 26, 41],
      ["RX", 0xffd21a, 26, 38.6],
      ["ON", 0x2ee36b, 58.5, 33],
    ] as const
  ).forEach(([key, color, lx, ly]) => {
    const m = kit.smdLed(ledsGroup, X(lx), topY - 0.006, Z(ly), color);
    m.scale.setScalar(4);
    const labelX = key === "ON" ? X(lx) - 0.17 : X(lx) + 0.17;
    kit.decal(ledsGroup, kit.silkscreenTexture([key], { width: 64, height: 64, fg: "#ffffff", size: 40 }), 0.09, 0.09, labelX, topY + 0.002, Z(ly));
    boardLeds[key] = m;
  });
  model.registerPart("led", ledsGroup, [0, 0.45, 0]);

  const update = (_dt: number, elapsed: number, state: MachineRuntimeState) => {
    const setLed = (m: THREE.Mesh, on: boolean, intensity = 3) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(m.userData.ledColor as number);
      mat.emissiveIntensity = on ? intensity : 0;
    };
    const nowMs = Date.now();
    const uploading = nowMs < (state.txFlashUntil ?? 0);
    const fastBlink = nowMs < (state.ledBlinkUntil ?? 0);
    const lOn =
      state.ledMode === "on"
        ? true
        : state.ledMode === "off" && !fastBlink
          ? false
          : fastBlink
            ? Math.sin(elapsed * 14) > 0
            : state.blink % 2 === 0;
    setLed(boardLeds.ON, true, 1.8);
    setLed(boardLeds.L, lOn, 3.2);
    setLed(boardLeds.TX, uploading && Math.sin(elapsed * 30) > 0, 2.8);
    setLed(boardLeds.RX, uploading && Math.sin(elapsed * 30 + 1.8) > 0, 2.8);

    for (const id of Object.keys(model.parts)) {
      const entry = model.parts[id];
      entry.group.position.copy(entry.home).addScaledVector(entry.dir, state.exploded);
    }
  };

  return { model, center: [0, 0.15, 0], distance: 6.4, update };
}

export function buildMachineById(
  kit: HardwareKit,
  id: "rover" | "arm" | "dog" | "drone" | "board",
): BuiltMachine {
  if (id === "rover") return buildRoverMachine(kit);
  if (id === "arm") return buildArm6Machine(kit);
  if (id === "dog") return buildDogMachine(kit);
  if (id === "drone") return buildDroneMachine(kit);
  return buildUnoBoardMachine(kit);
}
