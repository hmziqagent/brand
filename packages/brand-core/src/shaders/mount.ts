import { normalizeShaderRecipe, shaderLooks, type ShaderRecipe } from "./catalog.ts";
import type { ShaderHandle, ShaderRenderOptions } from "./renderer.ts";

export type ShaderStatus = "loading" | "ready" | "fallback";
export type ShaderExport = (width: number) => Promise<Blob>;
export type ShaderMountLabels = {
  play: string;
  pause: string;
  playLabel: string;
  pauseLabel: string;
  waiting: string;
  starting: string;
  ready: string;
  staticImage: string;
  posterFailed: string;
  gpuUnavailable: string;
  invalidRecipe: string;
};
export type ShaderMountOptions = {
  labels: ShaderMountLabels;
  onStatus?: (status: ShaderStatus, message: string) => void;
  onTime?: (time: number) => void;
  onExport?: (exportPng: ShaderExport | undefined) => void;
};

type ShaderRoot = HTMLElement & { exportPng?: ShaderExport };
type Posters = Record<string, [string, string]>;

const REDUCED = "(prefers-reduced-motion: reduce)";
const WATCHED = [
  "data-preset",
  "data-recipe",
  "data-time",
  "data-animated",
  "data-quality",
  "data-output",
  "data-compare",
];
const detail = (error: unknown, fallback: string): string => (error instanceof Error ? error.message : fallback);

function safeJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function finiteNumber(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function recipeOf(root: HTMLElement): ShaderRecipe {
  const look = shaderLooks.find((entry) => entry.id === root.dataset.preset) ?? shaderLooks[0];
  const recipe = normalizeShaderRecipe(safeJson(root.dataset.recipe, look));
  const time = finiteNumber(root.dataset.time, recipe.time);
  recipe.time = Math.max(0, Math.min(60, time));
  return recipe;
}

function readPosters(root: HTMLElement): Posters {
  const map: Posters = safeJson<Posters>(root.dataset.posterFallback, {});
  const first = root.dataset.posterPreset;
  if (first && root.dataset.posterSrc && !map[first])
    map[first] = [root.dataset.posterSrc, root.dataset.posterSrcset ?? ""];
  return map;
}

type ReportParts = {
  shader: ShaderRoot;
  canvas: HTMLCanvasElement | null;
  image: HTMLImageElement | null;
  button: HTMLButtonElement | null;
  badge: HTMLElement | null;
  media: MediaQueryList;
  options: ShaderMountOptions;
  signal: AbortSignal;
};

function reportShader(parts: ReportParts, next: ShaderStatus, text: string) {
  const { shader, canvas, image, button, badge, media, options, signal } = parts;
  if (signal.aborted) return;
  shader.dataset.status = shader.dataset.rendering === "image" && next === "ready" ? "image" : next;
  shader.dataset.imageStatus = next;
  shader.dataset.imageMessage = text;
  shader.dispatchEvent(new CustomEvent("shader:status", { bubbles: true, detail: { status: next, message: text } }));
  options.onStatus?.(next, text);
  if (canvas) canvas.style.visibility = next === "ready" ? "visible" : "hidden";
  if (image) image.hidden = next === "ready" && shader.dataset.rendering === "live";
  if (button) button.hidden = next !== "ready" || shader.dataset.animated !== "true" || media.matches;
  if (!badge) return;
  badge.hidden = next !== "fallback";
  badge.title = text;
}

function pauseUi(button: HTMLButtonElement | null, paused: boolean, labels: ShaderMountLabels) {
  if (!button) return;
  button.setAttribute("aria-label", paused ? labels.play : labels.pause);
  button.setAttribute("aria-pressed", String(paused));
  button.querySelector<SVGElement>("svg:first-of-type")?.classList.toggle("hidden", paused);
  button.querySelector<SVGElement>("svg:last-of-type")?.classList.toggle("hidden", !paused);
  const label = button.querySelector<HTMLElement>("[data-shader-label]");
  if (label) label.textContent = paused ? labels.playLabel : labels.pauseLabel;
}

function swapPosterFor(shader: ShaderRoot, image: HTMLImageElement | null, posters: Posters) {
  const look = shaderLooks.find((entry) => entry.id === shader.dataset.preset) ?? shaderLooks[0];
  if (!look) return;
  const next = posters[look.id];
  shader.dataset.posterPreset = look.id;
  if (!next) return;
  shader.dataset.posterSrc = next[0];
  shader.dataset.posterSrcset = next[1];
  if (!image || shader.dataset.posterCustom === "true") return;
  image.srcset = next[1];
  image.src = next[0];
}

function posterFails(
  shader: ShaderRoot,
  image: HTMLImageElement | null,
  report: (status: ShaderStatus, text: string) => void,
  labels: ShaderMountLabels,
) {
  if (!image || shader.dataset.posterState === "failed") return;
  const src = shader.dataset.posterSrc ?? "";
  if (shader.dataset.posterCustom === "true" && shader.dataset.posterState === "source" && src) {
    shader.dataset.posterState = "fallback";
    image.srcset = shader.dataset.posterSrcset ?? "";
    image.src = src;
    return;
  }
  shader.dataset.posterState = "failed";
  report("fallback", labels.posterFailed);
}

function shaderRenderOptions(shader: HTMLElement, paused: boolean): ShaderRenderOptions {
  return {
    recipe: recipeOf(shader),
    animated: shader.dataset.animated === "true" && !paused,
    quality: Math.max(0.25, Math.min(1, finiteNumber(shader.dataset.quality, 0.75))),
    output: finiteNumber(shader.dataset.output, 0),
    compare: finiteNumber(shader.dataset.compare, -1),
  };
}

async function startShader(
  canvas: HTMLCanvasElement,
  initial: ShaderRenderOptions,
  signal: AbortSignal,
  fail: (text: string) => void,
  onTime: (time: number) => void,
): Promise<ShaderHandle | undefined> {
  const { mountShader } = await import("./renderer.js");
  return mountShader(canvas, initial, signal, fail, onTime);
}

function initialOptions(
  renderOptions: () => ShaderRenderOptions,
  fail: (text: string) => void,
  labels: ShaderMountLabels,
): ShaderRenderOptions | undefined {
  try {
    return renderOptions();
  } catch (error) {
    fail(detail(error, labels.invalidRecipe));
    return undefined;
  }
}

function autoStart(
  shader: ShaderRoot,
  canvas: HTMLCanvasElement | null,
  report: (status: ShaderStatus, text: string) => void,
  start: () => void,
  labels: ShaderMountLabels,
): IntersectionObserver | undefined {
  if (shader.dataset.rendering === "image") {
    report("ready", labels.staticImage);
    return undefined;
  }
  if (!canvas) return undefined;
  report("loading", labels.waiting);
  if (shader.dataset.loading === "eager") {
    start();
    return undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    },
    { rootMargin: "200px" },
  );
  observer.observe(shader);
  return observer;
}

function animatedTurnedOn(records: MutationRecord[], shader: ShaderRoot): boolean {
  return records.some(
    (record) =>
      record.attributeName === "data-animated" && record.oldValue !== "true" && shader.dataset.animated === "true",
  );
}

export function mountShaderMaterial(root: HTMLElement, options: ShaderMountOptions): () => void {
  const labels = options.labels;
  const shader = root as ShaderRoot;
  const image = shader.querySelector<HTMLImageElement>("[data-shader-poster]");
  const canvas = shader.querySelector<HTMLCanvasElement>("[data-shader-canvas]");
  const button = shader.querySelector<HTMLButtonElement>("[data-shader-pause]");
  const badge = shader.querySelector<HTMLElement>("[data-shader-static]");
  const posters = readPosters(shader);
  const controller = new AbortController();
  const { signal } = controller;
  const media = matchMedia(REDUCED);
  let handle: ShaderHandle | undefined;
  let paused = false;
  let started = false;

  const setExport = (next: ShaderExport | undefined) => {
    shader.exportPng = next;
    options.onExport?.(next);
  };
  const parts: ReportParts = { shader, canvas, image, button, badge, media, options, signal };
  const report = (next: ShaderStatus, text: string) => reportShader(parts, next, text);
  const fail = (text: string) => {
    if (signal.aborted) return;
    handle?.dispose();
    handle = undefined;
    setExport(undefined);
    report("fallback", text);
  };
  const setPauseUi = () => pauseUi(button, paused, labels);
  const renderOptions = () => shaderRenderOptions(shader, paused);
  const push = () => {
    if (!handle) return;
    try {
      handle.update(renderOptions());
    } catch (error) {
      fail(detail(error, labels.invalidRecipe));
    }
  };
  const swapPoster = () => swapPosterFor(shader, image, posters);
  const posterFailed = () => posterFails(shader, image, report, labels);
  const togglePause = () => {
    if (!handle) return;
    paused = !paused;
    push();
    setPauseUi();
  };
  const motionChanged = () => {
    push();
    report((shader.dataset.imageStatus as ShaderStatus | undefined) ?? "loading", shader.dataset.imageMessage ?? "");
  };
  const start = () => {
    if (started || signal.aborted || !canvas) return;
    started = true;
    report("loading", labels.starting);
    const initial = initialOptions(renderOptions, fail, labels);
    if (!initial) return;
    void startShader(canvas, initial, signal, fail, (time) => {
      shader.dispatchEvent(new CustomEvent("shader:time", { bubbles: true, detail: { time } }));
      options.onTime?.(time);
    })
      .then((mounted) => {
        if (!mounted) return;
        if (signal.aborted || !shader.isConnected) return mounted.dispose();
        handle = mounted;
        push();
        setExport((width) => mounted.png(width));
        report("ready", labels.ready);
        setPauseUi();
      })
      .catch((error: unknown) => fail(detail(error, labels.gpuUnavailable)));
  };
  const watched = new MutationObserver((records) => {
    if (records.some((record) => record.attributeName === "data-preset")) swapPoster();
    if (animatedTurnedOn(records, shader)) {
      paused = false;
      setPauseUi();
    }
    push();
  });

  media.addEventListener("change", motionChanged);
  button?.addEventListener("click", togglePause);
  image?.addEventListener("error", posterFailed);
  watched.observe(shader, { attributes: true, attributeOldValue: true, attributeFilter: WATCHED });
  const observer = autoStart(shader, canvas, report, start, labels);
  if (image && image.complete && image.naturalWidth === 0 && image.getAttribute("src")) posterFailed();

  return () => {
    controller.abort();
    observer?.disconnect();
    watched.disconnect();
    media.removeEventListener("change", motionChanged);
    button?.removeEventListener("click", togglePause);
    image?.removeEventListener("error", posterFailed);
    handle?.dispose();
    handle = undefined;
    setExport(undefined);
  };
}
