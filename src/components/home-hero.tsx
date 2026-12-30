"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HardwareKit } from "@/lib/lab-kit";
import { buildRoverMachine } from "@/lib/lab-machines";

export function HomeHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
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
    scene.fog = new THREE.Fog(0x050505, 14, 38);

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
      // Continue with studio lights
    }

    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 120);
    camera.position.set(4.1, 2.7, 4.9);
    camera.lookAt(-0.4, 0.95, 0);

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
    const grid = new THREE.GridHelper(50, 100, 0x2e2e2e, 0x1a1a1a);
    grid.position.y = 0.002;
    scene.add(grid);

    const kit = new HardwareKit();
    const rover = buildRoverMachine(kit);
    rover.model.root.position.set(0.85, 0, 0);
    rover.model.root.rotation.y = -0.55;
    scene.add(rover.model.root);
    rover.model.finalize();

    const resize = () => {
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 640;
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
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const baseAngle = reduced ? 90 : 90 + Math.sin(elapsed * 0.45) * 28;
      rover.update(dt, elapsed, {
        joints: { base: baseAngle, shoulder: 75, elbow: 118, wrist: 98, grip: 42 },
        drive: 0,
        turn: 0,
        gait: "Stand",
        gaitSpeed: 1,
        height: 0.5,
        throttle: 0,
        armed: false,
        blink: Math.floor(elapsed * 2),
        exploded: 0,
        reduced,
        sonarPing: false,
        wallCm: 60,
      });
      rover.model.root.position.set(0.85, 0, 0);
      rover.model.root.rotation.y = reduced ? -0.55 : -0.55 + Math.sin(elapsed * 0.25) * 0.22;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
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
    <div className="absolute inset-0">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden />
    </div>
  );
}
