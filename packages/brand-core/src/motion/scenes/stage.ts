import * as THREE from "three";
import * as THREE_LineMaterial from "three/examples/jsm/lines/LineMaterial.js";
import type { InterleavedBufferAttribute, Material, Mesh, Object3D } from "three";
import type { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { hash, rng } from "../rings.ts";

export type Role = "ink" | "muted" | "accent" | "paper";
export type Palette = Record<Role, THREE.Color>;

export const FAINT = 0.22;

export type Stage = {
  scene: THREE.Scene;
  host: HTMLElement;
  camera: THREE.PerspectiveCamera;
  seed: string;
  random: () => number;
  settings?: Record<string, unknown>;
  moving: boolean;
};

export type Built = {
  size: [width: number, height: number];
  fov?: number;
  shadows?: boolean;
  update(t: number, dt: number): void;
  dispose?(): void;
  apply?(settings: Record<string, unknown>, animate: boolean): boolean;
};

export type SceneBuilder = (stage: Stage) => Built;

export type SceneHandle = {
  readonly moving: boolean;
  play(): void;
  pause(): void;
  set(settings: Record<string, unknown>): void;
  dispose(): void;
};

export type SceneOptions = {
  seed?: string;
  still?: boolean;
  settings?: Record<string, unknown>;
};

export function line(role: Role, width: number, strength = 1) {
  const material = new THREE_LineMaterial.LineMaterial({ linewidth: width, fog: true });
  Object.assign(material.userData, { role, strength });
  return material;
}

export function flat(role: Role, strength = 1) {
  const material = new THREE.MeshBasicMaterial();
  Object.assign(material.userData, { role, strength });
  return material;
}

export function lit(role: Role, strength = 1, roughness = 0.6) {
  const material = new THREE.MeshStandardMaterial({ roughness, metalness: 0 });
  Object.assign(material.userData, { role, strength });
  return material;
}

export function movePoints(geometry: LineSegmentsGeometry, points: ArrayLike<number>, closed = false) {
  const buffer = (geometry.attributes.instanceStart as InterleavedBufferAttribute).data;
  const out = buffer.array as Float32Array;
  const n = points.length / 3;
  const segments = out.length / 6;
  for (let i = 0; i < segments; i++) {
    const a = i * 3;
    const b = closed ? ((i + 1) % n) * 3 : (i + 1) * 3;
    out[i * 6] = points[a] ?? 0;
    out[i * 6 + 1] = points[a + 1] ?? 0;
    out[i * 6 + 2] = points[a + 2] ?? 0;
    out[i * 6 + 3] = points[b] ?? 0;
    out[i * 6 + 4] = points[b + 1] ?? 0;
    out[i * 6 + 5] = points[b + 2] ?? 0;
  }
  buffer.needsUpdate = true;
}

export function moveSegments(geometry: LineSegmentsGeometry, positions: ArrayLike<number>) {
  const buffer = (geometry.attributes.instanceStart as InterleavedBufferAttribute).data;
  (buffer.array as Float32Array).set(positions);
  buffer.needsUpdate = true;
}

let probe: CanvasRenderingContext2D | null = null;

function toRgba(value: string): [number, number, number, number] | null {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  if (!probe || !value) return null;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "transparent";
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a];
}

function setColor(color: THREE.Color, value: string) {
  const rgba = toRgba(value);
  if (rgba) color.setRGB(rgba[0] / 255, rgba[1] / 255, rgba[2] / 255, THREE.SRGBColorSpace);
}

const from = { r: 0, g: 0, b: 0 };
const to = { r: 0, g: 0, b: 0 };

function mix(out: THREE.Color, paper: THREE.Color, color: THREE.Color, strength: number) {
  paper.getRGB(from, THREE.SRGBColorSpace);
  color.getRGB(to, THREE.SRGBColorSpace);
  const at = (a: number, b: number) => a + (b - a) * strength;
  out.setRGB(at(from.r, to.r), at(from.g, to.g), at(from.b, to.b), THREE.SRGBColorSpace);
}

function paperOf(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const bg = getComputedStyle(node).backgroundColor;
    const rgba = toRgba(bg);
    if (rgba && rgba[3] > 250) return bg;
  }
  return getComputedStyle(el).getPropertyValue("--background");
}

function readPalette(host: HTMLElement, palette: Palette) {
  const style = getComputedStyle(host);
  setColor(palette.ink, style.getPropertyValue("--foreground"));
  setColor(palette.muted, style.getPropertyValue("--muted-foreground"));
  setColor(palette.accent, style.getPropertyValue("--primary"));
  setColor(palette.paper, paperOf(host));
}

function materialsOf(object: Object3D) {
  const found = new Set<Material>();
  object.traverse((o) => {
    const m = (o as Mesh).material;
    if (Array.isArray(m)) m.forEach((x) => found.add(x));
    else if (m) found.add(m);
  });
  return found;
}

function paintStage(host: HTMLElement, palette: Palette, scene: THREE.Scene) {
  readPalette(host, palette);
  if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(palette.paper);
  for (const m of materialsOf(scene)) {
    const { role, strength = 1 } = m.userData as { role?: Role; strength?: number };
    if (role && "color" in m) mix(m.color as THREE.Color, palette.paper, palette[role], strength);
  }
}

function fitStage(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  host: HTMLElement,
  { size, shadows, fov }: Built,
) {
  camera.fov = fov ?? 35;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.enabled = Boolean(shadows);
  const width = Math.max(1, host.clientWidth);
  const height = Math.max(1, host.clientHeight);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const [w, h] = size;
  camera.position.set(0, 0, Math.max(h / 2 / tan, w / 2 / (tan * camera.aspect)));
  camera.updateProjectionMatrix();
}

function freeStage(scene: THREE.Scene, built: ReturnType<SceneBuilder>) {
  scene.traverse((o) => (o as Mesh).geometry?.dispose());
  for (const m of materialsOf(scene)) m.dispose();
  built.dispose?.();
}

function createStageRenderer(host: HTMLElement): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    return renderer;
  } catch {
    return null;
  }
}

function freshPalette(): Palette {
  return { ink: new THREE.Color(), muted: new THREE.Color(), accent: new THREE.Color(), paper: new THREE.Color() };
}

export function mountStage(
  host: HTMLElement,
  build: SceneBuilder,
  { seed = "brand", still, settings }: SceneOptions = {},
): SceneHandle | null {
  const renderer = createStageRenderer(host);
  if (!renderer) return null;
  const canvas = renderer.domElement;

  let scene = new THREE.Scene();
  const moving = !(still ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
  let built = build({ scene, host, camera, seed, random: rng(hash(seed)), settings, moving });
  const palette = freshPalette();

  const paint = () => paintStage(host, palette, scene);
  const fit = () => fitStage(renderer, camera, host, built);
  const free = () => freeStage(scene, built);

  let t = 0,
    last = 0,
    frame = 0,
    onScreen = false,
    paused = false;

  const draw = () => renderer.render(scene, camera);
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    built.update(t, dt);
    draw();
  }
  function sync() {
    const run = moving && onScreen && !paused && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  paint();
  fit();
  built.update(0, 0);
  draw();

  const resize = new ResizeObserver(() => {
    fit();
    draw();
  });
  resize.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry) return;
    onScreen = entry.isIntersecting;
    sync();
  });
  visibility.observe(host);
  const theme = new MutationObserver(() => {
    paint();
    draw();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  document.addEventListener("visibilitychange", sync);

  return {
    moving,
    set(next) {
      if (built.apply?.(next, frame !== 0)) {
        paint();
        built.update(t, 0);
        draw();
        return;
      }
      if (moving) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "ease-out" });
      free();
      scene = new THREE.Scene();
      built = build({ scene, host, camera, seed, random: rng(hash(seed)), settings: next, moving });
      paint();
      fit();
      built.update(t, 0);
      draw();
    },
    play() {
      paused = false;
      sync();
    },
    pause() {
      paused = true;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      free();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
