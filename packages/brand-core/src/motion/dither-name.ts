import { onThemeChange, reducedMotion, sansFamily } from "./canvas.ts";

type DitherState = {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  name: string;
  block: number;
  onHeight?: (height: number) => void;
  colors: { fresh: string; light: string };
  size: number;
  w: number;
  h: number;
  cols: number;
  rows: number;
  cover: Float32Array;
  mark: Float32Array;
  t: number;
  pointer: { x: number; y: number; k: number } | null;
};

function layoutDither(state: DitherState) {
  const { host, canvas, ctx, name, block, onHeight } = state;
  state.w = Math.max(1, Math.round(host.getBoundingClientRect().width));
  state.size = ditherBlock(state.w, block);
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return;
  probe.font = `600 100px ${sansFamily(host)}`;
  const m = probe.measureText(name);
  const sq = 100 * 0.36 + 100 * 0.08;
  const fs = (state.w * 0.98) / ((m.width + sq) / 100);
  const asc = (m.actualBoundingBoxAscent / 100) * fs;
  const desc = (Math.max(0, m.actualBoundingBoxDescent) / 100) * fs;
  state.h = Math.ceil(asc + desc + state.size * 4);
  onHeight?.(state.h);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.w * dpr);
  canvas.height = Math.round(state.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  state.cols = Math.ceil(state.w / state.size);
  state.rows = Math.ceil(state.h / state.size);
  const off = document.createElement("canvas");
  off.width = state.cols;
  off.height = state.rows;
  const o = off.getContext("2d", { willReadFrequently: true });
  if (!o) return;
  const s = fs / state.size;
  o.font = `600 ${s}px ${sansFamily(host)}`;
  o.textBaseline = "alphabetic";
  const x0 = (state.w - ((m.width + sq) / 100) * fs) / 2 / state.size;
  const base = (asc + state.size * 2) / state.size;
  o.fillStyle = "rgb(255,0,0)";
  o.fillText(name, x0, base);
  const q = s * 0.36;
  o.fillStyle = "rgb(0,255,0)";
  o.fillRect(x0 + (m.width / 100) * s + s * 0.07, base - q, q, q);
  const data = o.getImageData(0, 0, state.cols, state.rows).data;
  state.cover = new Float32Array(state.cols * state.rows);
  state.mark = new Float32Array(state.cols * state.rows);
  for (let i = 0; i < state.cols * state.rows; i++) {
    state.cover[i] = (data[i * 4] ?? 0) / 255;
    state.mark[i] = (data[i * 4 + 1] ?? 0) / 255;
  }
  drawDither(state);
}

const numAt = (arr: ArrayLike<number>, i: number): number => arr[i] ?? 0;

function drawDither(state: DitherState) {
  const { ctx, size, cols, rows, cover, mark, colors, t, pointer, w, h } = state;
  ctx.clearRect(0, 0, w, h);
  const gap = size >= 5 ? 1 : 0;
  for (let y = 0; y < rows; y++) {
    const fall = 1 - Math.pow(y / rows, 1.6) * 0.75;
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const c = numAt(cover, i);
      const q = numAt(mark, i);
      const th = numAt(bayer, (y % 4) * 4 + (x % 4));
      const ox = fbm(x * 0.045 + t * 0.18, y * 0.09 - t * 0.05);
      let boost = 0;
      if (pointer) {
        const d = Math.hypot(x * size - pointer.x, y * size - pointer.y);
        boost = Math.max(0, 1 - d / 150) * pointer.k;
      }
      if (q > 0.05 && q * (0.55 + fall * 0.45) + boost * 0.4 > th * 0.9) {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = colors.fresh;
        ctx.fillRect(x * size, y * size, size - gap, size - gap);
        continue;
      }
      if (q > 0.05) continue;
      const rusty = ox + boost * 0.6 > 0.53;
      const tone = c * (0.28 + fall * 0.6) * (0.55 + ox * 0.7) + boost * 0.55;
      if (c > 0.02 && tone > th) {
        ctx.globalAlpha = rusty ? 0.92 : 0.5 + ox * 0.35;
        ctx.fillStyle = rusty ? colors.fresh : colors.light;
        ctx.fillRect(x * size, y * size, size - gap, size - gap);
        continue;
      }
      if (c > 0.02) continue;
      const n = hash(x, y + 97);
      if (n > 0.985 - boost * 0.08 && ox > 0.5) {
        ctx.globalAlpha = 0.28 + boost * 0.5;
        ctx.fillStyle = colors.fresh;
        ctx.fillRect(x * size, y * size, size - gap, size - gap);
      }
    }
  }
  ctx.globalAlpha = 1;
}
export type DitherNameOptions = {
  name: string;
  block?: number;
  animate?: boolean;
  hover?: boolean;
  fresh?: string;
  light?: string;
  onHeight?: (height: number) => void;
};

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number) {
  return vnoise(x, y) * 0.55 + vnoise(x * 2.1, y * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3) * 0.15;
}

export const ditherBlock = (w: number, block: number) => Math.max(2, Math.min(block, Math.round(w / 210)));

function initialDitherState(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  options: Pick<DitherNameOptions, "name" | "block" | "onHeight">,
): DitherState {
  const block = options.block ?? 6;
  return {
    host,
    canvas,
    ctx,
    name: options.name,
    block,
    onHeight: options.onHeight,
    colors: { fresh: "", light: "" },
    size: block,
    w: 0,
    h: 0,
    cols: 0,
    rows: 0,
    cover: new Float32Array(0),
    mark: new Float32Array(0),
    t: 0,
    pointer: null,
  };
}

export function mountDitherName(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  {
    name,
    block = 6,
    animate = false,
    hover = false,
    fresh = "--brand",
    light = "--foreground",
    onHeight,
  }: DitherNameOptions,
) {
  const raw = canvas.getContext("2d");
  if (!raw) return () => {};
  const ctx = raw;
  const family = sansFamily(host);
  const font = (s: number) => `600 ${s}px ${family}`;
  const reduced = reducedMotion();
  const moving = animate && !reduced;
  const touchy = hover && !reduced;

  let colors = { fresh: "", light: "" };
  let t = 0;
  let raf = 0;
  let visible = false;
  let last = 0;
  let pointer: { x: number; y: number; k: number } | null = null;

  function read() {
    const cs = getComputedStyle(host);
    colors = { fresh: cs.getPropertyValue(fresh).trim(), light: cs.getPropertyValue(light).trim() };
  }

  const state = initialDitherState(host, canvas, ctx, { name, block, onHeight });
  const layout = () => layoutDither(state);
  const draw = () => {
    Object.assign(state, { colors, t, pointer });
    drawDither(state);
  };

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (moving) t += dt;
    if (pointer && pointer.k < 1) pointer.k = Math.min(1, pointer.k + dt * 4);
    draw();
    if (visible && !document.hidden && (moving || pointer)) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function onMove(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < -60 || y < -60 || x > r.width + 60 || y > r.height + 60) {
      if (pointer) {
        pointer = null;
        kick();
      }
      return;
    }
    pointer = { x, y, k: pointer?.k ?? 0 };
    kick();
  }

  read();
  let alive = true;
  const ready = document.fonts?.load ? document.fonts.load(font(100)) : Promise.resolve();
  ready
    .catch(() => {})
    .finally(() => {
      if (alive) layout();
    });
  const ro = new ResizeObserver(() => layout());
  ro.observe(host);
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && moving) kick();
  });
  io.observe(host);
  const off = onThemeChange(() => {
    read();
    draw();
  });
  if (touchy) window.addEventListener("pointermove", onMove, { passive: true });

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    off();
    window.removeEventListener("pointermove", onMove);
  };
}
