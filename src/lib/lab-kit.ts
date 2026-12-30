import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";

export type AxisDirection = "x" | "-x" | "y" | "-y" | "z" | "-z";

export type MaterialOptions = {
  roughness?: number;
  metalness?: number;
  doubleSide?: boolean;
  emissive?: number;
  emissiveIntensity?: number;
  map?: THREE.Texture;
  opacity?: number;
  alphaTest?: number;
};

export type PartEntry = {
  group: THREE.Group;
  home: THREE.Vector3;
  dir: THREE.Vector3;
  anchor: THREE.Object3D;
  extra: Array<{ group: THREE.Group; home: THREE.Vector3; dir: THREE.Vector3 }>;
  meshes: THREE.Mesh[];
  materials: THREE.MeshStandardMaterial[];
  localCenter: THREE.Vector3;
  size: number;
  virtual?: boolean;
};

export type MachineModel = {
  id: string;
  root: THREE.Group;
  parts: Record<string, PartEntry>;
  registerPart: (
    partId: string,
    group: THREE.Group,
    explodeDir?: [number, number, number],
    anchor?: THREE.Object3D,
  ) => THREE.Group;
  assignPartTag: (partId: string, obj: THREE.Object3D) => void;
  finalize: () => void;
  dispose: () => void;
};

const AXIS_ROTATION: Record<AxisDirection, [number, number, number]> = {
  x: [0, 0, -Math.PI / 2],
  "-x": [0, 0, Math.PI / 2],
  y: [0, 0, 0],
  "-y": [Math.PI, 0, 0],
  z: [Math.PI / 2, 0, 0],
  "-z": [-Math.PI / 2, 0, 0],
};

export function createStandardMaterial(color: number, opts: MaterialOptions = {}): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.04,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    ...(opts.emissive !== undefined
      ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 1 }
      : {}),
    ...(opts.map ? { map: opts.map } : {}),
    ...(opts.opacity !== undefined
      ? { transparent: true, opacity: opts.opacity, depthWrite: opts.opacity > 0.9 }
      : {}),
    ...(opts.alphaTest !== undefined ? { alphaTest: opts.alphaTest, transparent: false } : {}),
  });
  return material;
}

export class GeometryCache {
  private readonly cache = new Map<string, THREE.BufferGeometry>();

  private getOrCreate(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
    const existing = this.cache.get(key);
    if (existing) return existing;
    const created = build();
    this.cache.set(key, created);
    return created;
  }

  roundedBox(w: number, h: number, d: number, radius = 0.02, segments = 2): THREE.BufferGeometry {
    const safeR = Math.max(0.0008, Math.min(radius, w / 2.05, h / 2.05, d / 2.05));
    return this.getOrCreate(
      `rb:${w}:${h}:${d}:${safeR.toFixed(4)}:${segments}`,
      () => new RoundedBoxGeometry(w, h, d, segments, safeR),
    );
  }

  box(w: number, h: number, d: number): THREE.BufferGeometry {
    return this.getOrCreate(`bx:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d));
  }

  cylinder(
    radiusTop: number,
    radiusBottom: number,
    height: number,
    radialSegments = 24,
    openEnded = false,
  ): THREE.BufferGeometry {
    return this.getOrCreate(
      `cy:${radiusTop}:${radiusBottom}:${height}:${radialSegments}:${openEnded}`,
      () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1, openEnded),
    );
  }

  arcCylinder(
    radius: number,
    height: number,
    radialSegments = 24,
    thetaLength = 0.9,
  ): THREE.BufferGeometry {
    return this.getOrCreate(
      `ac:${radius}:${height}:${radialSegments}:${thetaLength}`,
      () => new THREE.CylinderGeometry(radius, radius, height, radialSegments, 1, true, 0, thetaLength),
    );
  }

  sphere(radius: number, segments = 20): THREE.BufferGeometry {
    const vSeg = Math.max(8, Math.round(segments * 0.7));
    return this.getOrCreate(`sp:${radius}:${segments}:${vSeg}`, () => new THREE.SphereGeometry(radius, segments, vSeg));
  }

  torus(radius: number, tubeRadius: number, radialSeg = 10, tubularSeg = 32, arc = Math.PI * 2): THREE.BufferGeometry {
    return this.getOrCreate(
      `tr:${radius}:${tubeRadius}:${radialSeg}:${tubularSeg}:${arc}`,
      () => new THREE.TorusGeometry(radius, tubeRadius, radialSeg, tubularSeg, arc),
    );
  }

  plane(w: number, h: number): THREE.BufferGeometry {
    return this.getOrCreate(`pl:${w}:${h}`, () => new THREE.PlaneGeometry(w, h));
  }

  dispose() {
    for (const geometry of this.cache.values()) {
      geometry.dispose();
    }
    this.cache.clear();
  }
}

export type LabPalette = {
  steel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  matteBlack: THREE.MeshStandardMaterial;
  anodizedBlack: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  rubberTread: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  whitePlastic: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  yellowGearbox: THREE.MeshStandardMaterial;
  yellowSeam: THREE.MeshStandardMaterial;
  hole: THREE.MeshStandardMaterial;
  chipBody: THREE.MeshStandardMaterial;
  solder: THREE.MeshStandardMaterial;
  redPlastic: THREE.MeshStandardMaterial;
  wireRed: THREE.MeshStandardMaterial;
  wireBlack: THREE.MeshStandardMaterial;
  wireOrange: THREE.MeshStandardMaterial;
  wireYellow: THREE.MeshStandardMaterial;
  wireGreen: THREE.MeshStandardMaterial;
  wireBlue: THREE.MeshStandardMaterial;
  wireBrown: THREE.MeshStandardMaterial;
  wireWhite: THREE.MeshStandardMaterial;
  lensGlass: THREE.MeshStandardMaterial;
  capStripe: THREE.MeshStandardMaterial;
  accentBlue: THREE.MeshStandardMaterial;
};

export function createLabPalette(): LabPalette {
  return {
    steel: createStandardMaterial(0xcfd3d8, { metalness: 0.94, roughness: 0.22 }),
    darkSteel: createStandardMaterial(0x4e5259, { metalness: 0.88, roughness: 0.32 }),
    aluminum: createStandardMaterial(0xc3c8ce, { metalness: 0.86, roughness: 0.3 }),
    brushedAluminum: createStandardMaterial(0x9aa0a8, { metalness: 0.82, roughness: 0.36 }),
    matteBlack: createStandardMaterial(0x0f1012, { roughness: 0.84 }),
    anodizedBlack: createStandardMaterial(0x17181b, { roughness: 0.48, metalness: 0.14 }),
    rubber: createStandardMaterial(0x1a1b1d, { roughness: 0.92, doubleSide: true }),
    rubberTread: createStandardMaterial(0x25272a, { roughness: 0.95 }),
    brass: createStandardMaterial(0xc9a23c, { metalness: 0.94, roughness: 0.3 }),
    gold: createStandardMaterial(0xe3bd57, { metalness: 0.98, roughness: 0.2 }),
    copper: createStandardMaterial(0xc4793f, { metalness: 0.94, roughness: 0.28 }),
    whitePlastic: createStandardMaterial(0xefefef, { roughness: 0.4 }),
    ceramicWhite: createStandardMaterial(0xe9e6dc, { roughness: 0.48 }),
    yellowGearbox: createStandardMaterial(0xf2b51d, { roughness: 0.42 }),
    yellowSeam: createStandardMaterial(0xc98e10, { roughness: 0.5 }),
    hole: createStandardMaterial(0x040404, { roughness: 1 }),
    chipBody: createStandardMaterial(0x1c1d20, { roughness: 0.36 }),
    solder: createStandardMaterial(0xdadcdf, { metalness: 0.98, roughness: 0.22 }),
    redPlastic: createStandardMaterial(0xd22f2f, { roughness: 0.44 }),
    wireRed: createStandardMaterial(0xd8312c, { roughness: 0.5 }),
    wireBlack: createStandardMaterial(0x1d1d1f, { roughness: 0.5 }),
    wireOrange: createStandardMaterial(0xff8a1f, { roughness: 0.5 }),
    wireYellow: createStandardMaterial(0xf5c518, { roughness: 0.5 }),
    wireGreen: createStandardMaterial(0x2eb872, { roughness: 0.5 }),
    wireBlue: createStandardMaterial(0x2f74d0, { roughness: 0.5 }),
    wireBrown: createStandardMaterial(0x6b4226, { roughness: 0.55 }),
    wireWhite: createStandardMaterial(0xeeeeee, { roughness: 0.5 }),
    lensGlass: createStandardMaterial(0x111821, { roughness: 0.08, metalness: 0.42 }),
    capStripe: createStandardMaterial(0x9aa3b5, { roughness: 0.4, doubleSide: true }),
    accentBlue: createStandardMaterial(0x1a73e8, { roughness: 0.38, metalness: 0.08 }),
  };
}

export class HardwareKit {
  readonly geom = new GeometryCache();
  readonly pal = createLabPalette();
  private readonly trackedTextures: THREE.Texture[] = [];
  private readonly trackedMaterials: THREE.Material[] = [];
  private readonly trackedGeometries: THREE.BufferGeometry[] = [];

  constructor() {
    for (const mat of Object.values(this.pal)) {
      this.trackedMaterials.push(mat);
    }
  }

  trackMaterial<T extends THREE.Material>(mat: T): T {
    this.trackedMaterials.push(mat);
    return mat;
  }

  trackGeometry<T extends THREE.BufferGeometry>(geo: T): T {
    this.trackedGeometries.push(geo);
    return geo;
  }

  mat(color: number, opts: MaterialOptions = {}): THREE.MeshStandardMaterial {
    return this.trackMaterial(createStandardMaterial(color, opts));
  }

  group(parent?: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (parent) parent.add(g);
    return g;
  }

  addMesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    parent?: THREE.Object3D,
    rx = 0,
    ry = 0,
    rz = 0,
  ): THREE.Mesh {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }

  alignAxis(obj: THREE.Object3D, axis: AxisDirection): THREE.Object3D {
    const [rx, ry, rz] = AXIS_ROTATION[axis];
    obj.rotation.set(rx, ry, rz);
    return obj;
  }

  instanced(
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    transforms: Array<[number, number, number, number?, number?, number?, number?, number?, number?]>,
  ): THREE.InstancedMesh {
    const im = new THREE.InstancedMesh(geometry, material, transforms.length);
    const dummy = new THREE.Object3D();
    transforms.forEach((entry, index) => {
      dummy.position.set(entry[0], entry[1], entry[2]);
      dummy.rotation.set(entry[3] ?? 0, entry[4] ?? 0, entry[5] ?? 0);
      dummy.scale.set(entry[6] ?? 1, entry[7] ?? 1, entry[8] ?? 1);
      dummy.updateMatrix();
      im.setMatrixAt(index, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = true;
    im.receiveShadow = true;
    parent.add(im);
    return im;
  }

  // ---------- procedural canvas textures & decals ----------
  canvasTexture(
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    repeat?: [number, number],
  ): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (ctx) draw(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    this.trackedTextures.push(tex);
    return tex;
  }

  silkscreenTexture(
    lines: string | string[],
    opts: {
      width?: number;
      height?: number;
      bg?: string;
      border?: string;
      fg?: string;
      align?: CanvasTextAlign;
      size?: number;
      subRatio?: number;
      weight?: number;
      font?: string;
    } = {},
  ): THREE.CanvasTexture {
    const w = opts.width ?? 256;
    const h = opts.height ?? 128;
    return this.canvasTexture(w, h, (ctx) => {
      if (opts.bg) {
        ctx.fillStyle = opts.bg;
        ctx.fillRect(0, 0, w, h);
      }
      if (opts.border) {
        ctx.strokeStyle = opts.border;
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      const list = Array.isArray(lines) ? lines : [lines];
      const baseSize = opts.size ?? Math.floor(h / (list.length + 0.65));
      ctx.fillStyle = opts.fg ?? "#ffffff";
      ctx.textAlign = opts.align ?? "center";
      ctx.textBaseline = "middle";
      list.forEach((line, idx) => {
        const fontSize = idx === 0 ? baseSize : Math.floor(baseSize * (opts.subRatio ?? 0.62));
        ctx.font = `${opts.weight ?? 700} ${fontSize}px ${opts.font ?? "Inter, system-ui, sans-serif"}`;
        const tx = opts.align === "left" ? 12 : w / 2;
        const ty = h / 2 + (idx - (list.length - 1) / 2) * fontSize * 1.05;
        ctx.fillText(line, tx, ty);
      });
    });
  }

  decal(
    parent: THREE.Object3D,
    texture: THREE.Texture,
    width: number,
    height: number,
    x: number,
    y: number,
    z: number,
    rx = -Math.PI / 2,
    ry = 0,
    rz = 0,
  ): THREE.Mesh {
    const mat = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        roughness: 0.58,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    const plane = new THREE.Mesh(this.geom.plane(width, height), mat);
    plane.position.set(x, y, z);
    plane.rotation.set(rx, ry, rz);
    plane.receiveShadow = true;
    plane.userData.decal = true;
    parent.add(plane);
    return plane;
  }

  acousticGrilleTexture(): THREE.CanvasTexture {
    return this.canvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#d9dcdf";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#18191b";
      for (let row = 0; row < 16; row += 1) {
        for (let col = 0; col < 16; col += 1) {
          ctx.beginPath();
          ctx.arc(4 + row * 8 + (col % 2) * 4, 4 + col * 8, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }

  carbonWeaveTexture(): THREE.CanvasTexture {
    return this.canvasTexture(
      64,
      64,
      (ctx) => {
        for (let i = 0; i < 8; i += 1) {
          for (let j = 0; j < 8; j += 1) {
            const grad = ctx.createLinearGradient(i * 8, j * 8, i * 8 + 8, j * 8 + 8);
            const odd = (i + j) % 2 === 1;
            grad.addColorStop(0, odd ? "#151618" : "#24262a");
            grad.addColorStop(1, odd ? "#2c2e33" : "#111214");
            ctx.fillStyle = grad;
            ctx.fillRect(i * 8, j * 8, 8, 8);
          }
        }
      },
      [6, 6],
    );
  }

  // ---------- mechanical & electronic micro-parts ----------
  socketBolt(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    scale = 1,
    axis: AxisDirection = "y",
    material: THREE.Material = this.pal.steel,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    this.addMesh(this.geom.cylinder(0.022 * scale, 0.022 * scale, 0.016 * scale, 18), material, 0, 0.008 * scale, 0, g);
    this.addMesh(this.geom.cylinder(0.0095 * scale, 0.0095 * scale, 0.004, 6), this.pal.hole, 0, 0.0162 * scale, 0, g);
    this.alignAxis(g, axis);
    return g;
  }

  hexBolt(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    scale = 1,
    axis: AxisDirection = "y",
    material: THREE.Material = this.pal.steel,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    this.addMesh(this.geom.cylinder(0.026 * scale, 0.026 * scale, 0.006 * scale, 20), material, 0, 0.003 * scale, 0, g);
    this.addMesh(this.geom.cylinder(0.02 * scale, 0.02 * scale, 0.014 * scale, 6), material, 0, 0.012 * scale, 0, g);
    this.alignAxis(g, axis);
    return g;
  }

  phillipsScrew(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    scale = 1,
    axis: AxisDirection = "y",
    material: THREE.Material = this.pal.steel,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    const head = this.addMesh(this.geom.sphere(0.02 * scale, 14), material, 0, 0, 0, g);
    head.scale.set(1, 0.45, 1);
    this.addMesh(this.geom.box(0.026 * scale, 0.006, 0.005 * scale), this.pal.hole, 0, 0.008 * scale, 0, g);
    this.addMesh(this.geom.box(0.005 * scale, 0.006, 0.026 * scale), this.pal.hole, 0, 0.008 * scale, 0, g);
    this.alignAxis(g, axis);
    return g;
  }

  boltRing(
    parent: THREE.Object3D,
    count: number,
    radius: number,
    offset: number,
    scale = 0.8,
    axis: AxisDirection = "y",
    startAngle = 0,
  ) {
    for (let i = 0; i < count; i += 1) {
      const a = startAngle + (i / count) * Math.PI * 2;
      if (axis === "y" || axis === "-y") {
        this.socketBolt(parent, Math.cos(a) * radius, offset, Math.sin(a) * radius, scale, axis);
      } else if (axis === "z" || axis === "-z") {
        this.socketBolt(parent, Math.cos(a) * radius, Math.sin(a) * radius, offset, scale, axis);
      } else {
        this.socketBolt(parent, offset, Math.cos(a) * radius, Math.sin(a) * radius, scale, axis);
      }
    }
  }

  standoff(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    height: number,
    radius = 0.028,
    material: THREE.Material = this.pal.brass,
  ): THREE.Mesh {
    return this.addMesh(this.geom.cylinder(radius, radius, height, 6), material, x, y, z, parent);
  }

  pinHeader(
    parent: THREE.Object3D,
    count: number,
    x: number,
    y: number,
    z: number,
    along: "x" | "z" = "x",
    opts: { pitch?: number; height?: number; down?: boolean; baseMaterial?: THREE.Material } = {},
  ): THREE.Group {
    const pitch = opts.pitch ?? 0.05;
    const height = opts.height ?? 0.12;
    const g = this.group(parent, x, y, z);
    const span = (count - 1) * pitch;
    this.addMesh(
      this.geom.roundedBox(along === "x" ? count * pitch : 0.05, 0.04, along === "x" ? 0.05 : count * pitch, 0.004, 1),
      opts.baseMaterial ?? this.pal.anodizedBlack,
      0,
      0.02,
      0,
      g,
    );
    const transforms: Array<[number, number, number]> = [];
    const pinY = opts.down ? -height / 2 + 0.04 : height / 2 - 0.01;
    for (let i = 0; i < count; i += 1) {
      const d = -span / 2 + i * pitch;
      transforms.push(along === "x" ? [d, pinY, 0] : [0, pinY, d]);
    }
    this.instanced(g, this.geom.box(0.012, height, 0.012), this.pal.gold, transforms);
    return g;
  }

  femaleHeader(
    parent: THREE.Object3D,
    count: number,
    x: number,
    y: number,
    z: number,
    along: "x" | "z" = "x",
    pitch = 0.05,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    const span = (count - 1) * pitch;
    this.addMesh(
      this.geom.roundedBox(along === "x" ? count * pitch : 0.05, 0.08, along === "x" ? 0.05 : count * pitch, 0.004, 1),
      this.pal.anodizedBlack,
      0,
      0.04,
      0,
      g,
    );
    const sockets: Array<[number, number, number]> = [];
    for (let i = 0; i < count; i += 1) {
      const d = -span / 2 + i * pitch;
      sockets.push(along === "x" ? [d, 0.081, 0] : [0, 0.081, d]);
    }
    this.instanced(g, this.geom.box(0.016, 0.002, 0.016), this.pal.hole, sockets);
    return g;
  }

  icChip(
    parent: THREE.Object3D,
    width: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    label: string,
    opts: {
      height?: number;
      material?: THREE.Material;
      legs?: "qfp" | "dual" | "none";
      pinCount?: number;
      fontSize?: number;
    } = {},
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    const h = opts.height ?? 0.02;
    this.addMesh(this.geom.roundedBox(width, h, depth, 0.003, 1), opts.material ?? this.pal.chipBody, 0, h / 2, 0, g);
    const legsMode = opts.legs ?? "qfp";
    const n = opts.pinCount ?? 8;
    const legList: Array<[number, number, number, number?, number?, number?]> = [];
    if (legsMode === "qfp") {
      for (let i = 0; i < n; i += 1) {
        const t = -0.42 + (i * 0.84) / Math.max(1, n - 1);
        legList.push(
          [t * width, 0.004, depth / 2 + 0.008, 0, 0, 0],
          [t * width, 0.004, -depth / 2 - 0.008, 0, 0, 0],
          [width / 2 + 0.008, 0.004, t * depth, 0, Math.PI / 2, 0],
          [-width / 2 - 0.008, 0.004, t * depth, 0, Math.PI / 2, 0],
        );
      }
      this.instanced(g, this.geom.box(Math.min(width, depth) / (n * 2.2), 0.005, 0.016), this.pal.solder, legList);
    } else if (legsMode === "dual") {
      for (let i = 0; i < n; i += 1) {
        const t = -0.44 + (i * 0.88) / Math.max(1, n - 1);
        legList.push([t * width, 0.006, depth / 2 + 0.01], [t * width, 0.006, -depth / 2 - 0.01]);
      }
      this.instanced(g, this.geom.box(width / (n * 2.4), 0.008, 0.02), this.pal.solder, legList);
    }
    const dotR = Math.min(width, depth) * 0.06;
    this.addMesh(this.geom.cylinder(dotR, dotR, 0.002, 12), this.pal.darkSteel, -width * 0.38, h + 0.0005, -depth * 0.36, g);
    if (label) {
      this.decal(
        g,
        this.silkscreenTexture(label, { width: 256, height: 128, fg: "#c5c8ce", weight: 600, size: opts.fontSize ?? 34 }),
        width * 0.92,
        depth * 0.8,
        0,
        h + 0.001,
        0,
      );
    }
    return g;
  }

  smdPart(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    width = 0.024,
    depth = 0.012,
    bodyMat?: THREE.Material,
    ry = 0,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    g.rotation.y = ry;
    this.addMesh(this.geom.box(width * 0.62, 0.008, depth), bodyMat ?? this.pal.chipBody, 0, 0.004, 0, g);
    this.addMesh(this.geom.box(width, 0.007, depth * 0.96), this.pal.solder, 0, 0.0035, 0, g);
    return g;
  }

  electrolyticCap(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    radius = 0.03,
    height = 0.08,
    sleeveColor = 0x14183a,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    this.addMesh(this.geom.cylinder(radius, radius, height, 24), this.mat(sleeveColor, { roughness: 0.35 }), 0, height / 2, 0, g);
    this.addMesh(this.geom.cylinder(radius * 0.92, radius * 0.92, 0.004, 24), this.pal.steel, 0, height + 0.001, 0, g);
    this.addMesh(this.geom.box(radius * 0.9, 0.002, 0.004), this.pal.darkSteel, 0, height + 0.004, 0, g);
    this.addMesh(this.geom.box(0.004, 0.002, radius * 0.9), this.pal.darkSteel, 0, height + 0.004, 0, g);
    this.addMesh(this.geom.arcCylinder(radius * 1.01, height * 0.8, 24, 0.9), this.pal.capStripe, 0, height / 2, 0, g);
    return g;
  }

  smdLed(parent: THREE.Object3D, x: number, y: number, z: number, color = 0xff3b1f): THREE.Mesh {
    const mat = this.mat(color, { roughness: 0.3, emissive: 0x000000, emissiveIntensity: 0 });
    const led = this.addMesh(this.geom.roundedBox(0.024, 0.012, 0.014, 0.003, 1), mat, x, y + 0.006, z, parent);
    led.userData.ledColor = color;
    return led;
  }

  screwTerminal(
    parent: THREE.Object3D,
    positions: number,
    x: number,
    y: number,
    z: number,
    along: "x" | "z" = "x",
    housingColor = 0x266dc4,
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    const pitch = 0.07;
    const length = positions * pitch;
    const bodyMat = this.mat(housingColor, { roughness: 0.45 });
    this.addMesh(
      this.geom.roundedBox(along === "x" ? length : 0.09, 0.09, along === "x" ? 0.09 : length, 0.008, 1),
      bodyMat,
      0,
      0.045,
      0,
      g,
    );
    for (let i = 0; i < positions; i += 1) {
      const d = -length / 2 + pitch / 2 + i * pitch;
      const sx = along === "x" ? d : 0;
      const sz = along === "x" ? 0 : d;
      this.addMesh(this.geom.cylinder(0.02, 0.02, 0.012, 16), this.pal.steel, sx, 0.092, sz, g);
      this.addMesh(this.geom.box(along === "x" ? 0.03 : 0.006, 0.006, along === "x" ? 0.006 : 0.03), this.pal.hole, sx, 0.099, sz, g);
      this.addMesh(
        this.geom.box(along === "x" ? 0.034 : 0.012, 0.03, along === "x" ? 0.012 : 0.034),
        this.pal.hole,
        along === "x" ? sx : 0.045,
        0.045,
        along === "x" ? 0.045 : sz,
        g,
      );
    }
    return g;
  }

  cableTube(
    parent: THREE.Object3D,
    points: Array<[number, number, number]>,
    radius: number,
    material: THREE.Material,
    tubularSegments = 48,
  ): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = this.trackGeometry(new THREE.TubeGeometry(curve, tubularSegments, radius, 8));
    return this.addMesh(geo, material, 0, 0, 0, parent);
  }

  wireRibbon(
    parent: THREE.Object3D,
    points: Array<[number, number, number]>,
    materials: THREE.Material[],
    radius = 0.012,
    spacing = 0.026,
    offsetAxis: [number, number, number] = [1, 0, 0],
  ): THREE.Mesh[] {
    return materials.map((mat, idx) => {
      const off = (idx - (materials.length - 1) / 2) * spacing;
      return this.cableTube(
        parent,
        points.map((p) => [p[0] + offsetAxis[0] * off, p[1] + offsetAxis[1] * off, p[2] + offsetAxis[2] * off]),
        radius,
        mat,
        32,
      );
    });
  }

  dupontHousing(parent: THREE.Object3D, x: number, y: number, z: number, ry = 0): THREE.Mesh {
    return this.addMesh(this.geom.roundedBox(0.03, 0.03, 0.08, 0.004, 1), this.pal.anodizedBlack, x, y, z, parent, 0, ry, 0);
  }

  spurGear(
    parent: THREE.Object3D,
    radius: number,
    thickness: number,
    teeth: number,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    axis: AxisDirection = "y",
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    this.addMesh(this.geom.cylinder(radius, radius, thickness, 32), material, 0, 0, 0, g);
    const toothList: Array<[number, number, number, number, number, number]> = [];
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * Math.PI * 2;
      toothList.push([Math.cos(a) * radius, 0, Math.sin(a) * radius, 0, -a, 0]);
    }
    this.instanced(g, this.geom.box(radius * 0.22, thickness, radius * 0.16), material, toothList);
    this.addMesh(this.geom.cylinder(radius * 0.25, radius * 0.25, thickness * 1.05, 16), this.pal.darkSteel, 0, 0, 0, g);
    this.alignAxis(g, axis);
    return g;
  }

  holeRow(
    parent: THREE.Object3D,
    count: number,
    x: number,
    y: number,
    z: number,
    along: "x" | "y" | "z" = "y",
    step = 0.08,
    radius = 0.016,
    normalAxis: "x" | "y" | "z" = "x",
  ): THREE.Group {
    const g = this.group(parent, x, y, z);
    const holes: Array<[number, number, number, number, number, number]> = [];
    for (let i = 0; i < count; i += 1) {
      const d = (i - (count - 1) / 2) * step;
      holes.push([
        along === "x" ? d : 0,
        along === "y" ? d : 0,
        along === "z" ? d : 0,
        normalAxis === "z" ? Math.PI / 2 : 0,
        0,
        normalAxis === "x" ? Math.PI / 2 : 0,
      ]);
    }
    this.instanced(g, this.geom.cylinder(radius, radius, 0.004, 12), this.pal.hole, holes);
    return g;
  }

  createModel(id: string): MachineModel {
    const root = new THREE.Group();
    root.name = id;
    const parts: Record<string, PartEntry> = {};

    const registerPart = (
      partId: string,
      group: THREE.Group,
      explodeDir: [number, number, number] = [0, 0, 0],
      anchor?: THREE.Object3D,
    ): THREE.Group => {
      group.traverse((obj) => {
        if (obj.userData.part === undefined) obj.userData.part = partId;
      });
      const dirVec = new THREE.Vector3(...explodeDir);
      if (parts[partId]) {
        parts[partId].extra.push({ group, home: group.position.clone(), dir: dirVec });
        return group;
      }
      parts[partId] = {
        group,
        home: group.position.clone(),
        dir: dirVec,
        anchor: anchor ?? group,
        extra: [],
        meshes: [],
        materials: [],
        localCenter: new THREE.Vector3(),
        size: 1,
      };
      return group;
    };

    const assignPartTag = (partId: string, obj: THREE.Object3D) => {
      obj.traverse((node) => {
        if (node.userData.part === undefined) node.userData.part = partId;
      });
    };

    const finalize = () => {
      root.updateMatrixWorld(true);
      const perPartMats: Record<string, Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>> = {};
      root.traverse((obj) => {
        const meshObj = obj as THREE.Mesh;
        if (!meshObj.isMesh || !meshObj.userData.part || meshObj.userData.noPick) return;
        const pid = String(meshObj.userData.part);
        const entry = parts[pid];
        if (!entry) return;
        const map = (perPartMats[pid] ??= new Map());
        const baseMat = meshObj.material as THREE.MeshStandardMaterial;
        if (!map.has(baseMat)) {
          const cloned = baseMat.clone();
          cloned.userData.baseEmissive = cloned.emissive ? cloned.emissive.clone() : new THREE.Color(0x000000);
          cloned.userData.baseEmissiveIntensity = cloned.emissiveIntensity ?? 0;
          this.trackedMaterials.push(cloned);
          map.set(baseMat, cloned);
        }
        meshObj.material = map.get(baseMat)!;
        entry.meshes.push(meshObj);
      });

      for (const pid of Object.keys(parts)) {
        const entry = parts[pid];
        entry.materials = perPartMats[pid] ? Array.from(perPartMats[pid].values()) : [];
        const box3 = new THREE.Box3();
        const isUnderAnchor = (m: THREE.Mesh) => {
          let cur: THREE.Object3D | null = m;
          while (cur) {
            if (cur === entry.anchor) return true;
            cur = cur.parent;
          }
          return false;
        };
        let list = entry.meshes;
        if (entry.anchor && list.some(isUnderAnchor)) {
          list = list.filter(isUnderAnchor);
        }
        list.forEach((m) => {
          if (m.userData.decal) return;
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
          if (m.geometry.boundingBox) {
            const transformed = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
            box3.union(transformed);
          }
        });
        const worldCenter = box3.isEmpty() ? new THREE.Vector3() : box3.getCenter(new THREE.Vector3());
        entry.localCenter = entry.anchor.worldToLocal(worldCenter.clone());
        entry.size = box3.isEmpty() ? 1 : box3.getSize(new THREE.Vector3()).length();
      }
    };

    const dispose = () => {
      this.dispose();
    };

    return { id, root, parts, registerPart, assignPartTag, finalize, dispose };
  }

  dispose() {
    this.geom.dispose();
    for (const geo of this.trackedGeometries) geo.dispose();
    for (const mat of this.trackedMaterials) mat.dispose();
    for (const tex of this.trackedTextures) tex.dispose();
    this.trackedGeometries.length = 0;
    this.trackedMaterials.length = 0;
    this.trackedTextures.length = 0;
  }
}

export function createOutlineComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
  outlineOptions?: { hiddenColor?: number | string },
): { composer: EffectComposer; outline: OutlinePass } {
  const dpr = renderer.getPixelRatio();
  const rw = Math.max(1, Math.round(width * dpr));
  const rh = Math.max(1, Math.round(height * dpr));
  let rt: THREE.WebGLRenderTarget | undefined;
  if (renderer.capabilities.isWebGL2) {
    const samples = Math.min(4, renderer.capabilities.maxSamples || 4);
    if (samples > 1) {
      rt = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType, samples });
    }
  }
  let composer: EffectComposer;
  try {
    composer = new EffectComposer(renderer, rt);
  } catch {
    rt?.dispose();
    composer = new EffectComposer(renderer);
  }
  composer.setPixelRatio(dpr);
  composer.setSize(Math.max(1, width), Math.max(1, height));
  composer.addPass(new RenderPass(scene, camera));

  const outline = new OutlinePass(new THREE.Vector2(Math.max(1, width), Math.max(1, height)), scene, camera);
  outline.edgeStrength = 5;
  outline.edgeGlow = 0.35;
  outline.edgeThickness = 1.6;
  outline.pulsePeriod = 0;
  outline.visibleEdgeColor.set(0x1a73e8);
  outline.hiddenEdgeColor.set(outlineOptions?.hiddenColor ?? 0x174ea6);
  composer.addPass(outline);
  composer.addPass(new OutputPass());
  return { composer, outline };
}
