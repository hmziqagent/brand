import { runInNewContext } from "node:vm";
import { Window } from "happy-dom";
import { afterEach, describe, expect, it } from "vitest";
import {
  TWEAKS_CHANGE,
  TWEAKS_DEFAULT_STORAGE_KEY,
  getTweaksRuntime,
  loadTweaks,
  mergeTweaks,
  onTweaksChange,
  parseTweaks,
  saveTweaks,
  serializeTweaks,
  setTweakValue,
  storageKeyFor,
  tweaksInitScript,
  tweaksRuntime,
  validateTweaksState,
  type TweakField,
  type TweaksConfig,
  type TweaksRuntime,
  type TweaksState,
} from "../src/tweaks";

const fields: TweakField[] = [
  {
    key: "density",
    kind: "segmented",
    label: "Density",
    applyTo: "--tweak-density",
    options: [
      {
        value: "comfortable",
        label: "Comfortable",
        tokens: { "--tweak-gap": "1rem", "--tweak-pad": "2rem", "--tweak-density": "comfortable" },
      },
      { value: "compact", label: "Compact", tokens: { "--tweak-gap": "0.5rem" } },
    ],
  },
  { key: "intensity", kind: "slider", label: "Intensity", min: 0, max: 1, step: 0.1, applyTo: "--tweak-intensity" },
  { key: "motion", kind: "toggle", label: "Motion", datasetKey: "motionEnabled" },
  { key: "accent", kind: "color", label: "Accent", applyTo: "--tweak-accent" },
  {
    key: "hue",
    kind: "color",
    label: "Hue",
    options: [
      { value: "#ff0000", label: "Red" },
      { value: "#00ff00", label: "Green" },
    ],
  },
];

const defaultState: TweaksState = {
  density: "comfortable",
  intensity: 0.5,
  motion: true,
  accent: "#111111",
};

const config: TweaksConfig = { fields, defaults: defaultState };

function evaluate(script: string, win: Window, doc: unknown) {
  runInNewContext(script, { window: win, document: doc, CustomEvent: win.CustomEvent });
}

function boot(options: { stored?: string; config?: TweaksConfig } = {}) {
  const win = new Window({ url: "https://example.com/" });
  const doc = win.document;
  doc.write("<!doctype html><html><head></head><body></body></html>");
  const cfg = options.config ?? config;
  if (options.stored !== undefined) win.localStorage.setItem(storageKeyFor(cfg), options.stored);
  const changes: TweaksState[] = [];
  win.addEventListener("brand:tweaks-change", (e) => changes.push((e as unknown as CustomEvent<TweaksState>).detail));
  const run = () => evaluate(tweaksInitScript(cfg), win, doc);
  run();
  const runtime = () => (win as unknown as { __brandTweaks?: TweaksRuntime }).__brandTweaks as TweaksRuntime;
  return { win, doc, root: doc.documentElement, changes, run, runtime, cfg };
}

function pageshow(win: Window, persisted: boolean) {
  const event = new win.Event("pageshow") as unknown as Event & { persisted: boolean };
  Object.defineProperty(event, "persisted", { value: persisted });
  win.dispatchEvent(event as never);
}

describe("validateTweaksState", () => {
  it("drops unknown keys and non-object raw values", () => {
    expect(validateTweaksState(fields, { density: "compact", nope: "x", other: 1 })).toEqual({
      density: "compact",
    });
    expect(validateTweaksState(fields, null)).toEqual({});
    expect(validateTweaksState(fields, undefined)).toEqual({});
    expect(validateTweaksState(fields, [1, 2])).toEqual({});
    expect(validateTweaksState(fields, "compact")).toEqual({});
    expect(validateTweaksState(fields, 42)).toEqual({});
    expect(validateTweaksState(null, { density: "compact" })).toEqual({});
    expect(validateTweaksState(undefined, { density: "compact" })).toEqual({});
  });

  it("clamps and snaps slider numbers, dropping non-numbers", () => {
    expect(validateTweaksState(fields, { intensity: 2 })).toEqual({ intensity: 1 });
    expect(validateTweaksState(fields, { intensity: -1 })).toEqual({ intensity: 0 });
    expect(validateTweaksState(fields, { intensity: 0.37 })).toEqual({ intensity: 0.4 });
    expect(validateTweaksState(fields, { intensity: 0.34 })).toEqual({ intensity: 0.3 });
    expect(validateTweaksState(fields, { intensity: "0.5" })).toEqual({});
    expect(validateTweaksState(fields, { intensity: Number.NaN })).toEqual({});
    expect(validateTweaksState(fields, { intensity: true })).toEqual({});
  });

  it("snaps slider values relative to min", () => {
    const stepped: TweakField[] = [{ key: "level", kind: "slider", label: "Level", min: 10, max: 20, step: 5 }];
    expect(validateTweaksState(stepped, { level: 12 })).toEqual({ level: 10 });
    expect(validateTweaksState(stepped, { level: 13 })).toEqual({ level: 15 });
    expect(validateTweaksState(stepped, { level: 99 })).toEqual({ level: 20 });
    const unbounded: TweakField[] = [{ key: "free", kind: "slider", label: "Free" }];
    expect(validateTweaksState(unbounded, { free: -3.25 })).toEqual({ free: -3.25 });
  });

  it("requires segmented and color values to be in options when options are present", () => {
    expect(validateTweaksState(fields, { density: "compact" })).toEqual({ density: "compact" });
    expect(validateTweaksState(fields, { density: "roomy" })).toEqual({});
    expect(validateTweaksState(fields, { density: 1 })).toEqual({});
    expect(validateTweaksState(fields, { hue: "#ff0000" })).toEqual({ hue: "#ff0000" });
    expect(validateTweaksState(fields, { hue: "#0000ff" })).toEqual({});
    expect(validateTweaksState(fields, { accent: "#abcdef" })).toEqual({ accent: "#abcdef" });
    expect(validateTweaksState(fields, { accent: 42 })).toEqual({});
  });

  it("coerces toggles strictly to booleans", () => {
    expect(validateTweaksState(fields, { motion: true })).toEqual({ motion: true });
    expect(validateTweaksState(fields, { motion: false })).toEqual({ motion: false });
    expect(validateTweaksState(fields, { motion: "true" })).toEqual({});
    expect(validateTweaksState(fields, { motion: 1 })).toEqual({});
    expect(validateTweaksState(fields, { motion: 0 })).toEqual({});
    expect(validateTweaksState(fields, { motion: null })).toEqual({});
  });

  it("does not fill defaults", () => {
    expect(validateTweaksState(fields, {})).toEqual({});
    expect(validateTweaksState([], { density: "compact" })).toEqual({});
  });
});

describe("mergeTweaks / serializeTweaks / parseTweaks / storageKeyFor", () => {
  it("merges with stored values winning over defaults", () => {
    expect(mergeTweaks({ a: "x", b: 1, c: true }, { b: 2 })).toEqual({ a: "x", b: 2, c: true });
    expect(mergeTweaks({ a: "x" }, { a: "y", b: "z" })).toEqual({ a: "y", b: "z" });
    expect(mergeTweaks({}, {})).toEqual({});
  });

  it("tolerates non-object inputs and drops non-scalar values", () => {
    const defaults: TweaksState = { a: "x", b: 1 };
    const merged = mergeTweaks(defaults, null);
    expect(merged).toEqual(defaults);
    expect(merged).not.toBe(defaults);
    expect(mergeTweaks(null, { a: "y" })).toEqual({ a: "y" });
    expect(mergeTweaks(undefined, undefined)).toEqual({});
    expect(mergeTweaks(defaults, { b: { nested: true } } as unknown as TweaksState)).toEqual(defaults);
    const copy = mergeTweaks(defaults, {});
    copy.a = "mutated";
    expect(defaults.a).toBe("x");
  });

  it("round-trips serialize and parse", () => {
    const state: TweaksState = { density: "compact", intensity: 0.5, motion: false };
    expect(serializeTweaks(state)).toBe('{"density":"compact","intensity":0.5,"motion":false}');
    expect(parseTweaks(serializeTweaks(state))).toEqual(state);
    expect(parseTweaks(state)).toEqual(state);
  });

  it("parses corrupt JSON to an empty state", () => {
    expect(parseTweaks("{}")).toEqual({});
    expect(parseTweaks("{nope")).toEqual({});
    expect(parseTweaks("")).toEqual({});
    expect(parseTweaks(null)).toEqual({});
    expect(parseTweaks(undefined)).toEqual({});
    expect(parseTweaks("[1,2]")).toEqual({});
    expect(parseTweaks('"text"')).toEqual({});
    expect(parseTweaks("42")).toEqual({});
  });

  it("keeps only scalar values when parsing", () => {
    expect(parseTweaks('{"a":{"b":1},"c":[1],"d":"x","e":2,"f":true,"g":null}')).toEqual({
      d: "x",
      e: 2,
      f: true,
    });
    expect(parseTweaks('{"a":1e999}')).toEqual({});
  });

  it("serializes circular state to an empty object", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(serializeTweaks(circular as unknown as TweaksState)).toBe("{}");
  });

  it("resolves the storage key with the brand:tweaks fallback", () => {
    expect(TWEAKS_DEFAULT_STORAGE_KEY).toBe("brand:tweaks");
    expect(storageKeyFor()).toBe("brand:tweaks");
    expect(storageKeyFor({})).toBe("brand:tweaks");
    expect(storageKeyFor(null)).toBe("brand:tweaks");
    expect(storageKeyFor({ storageKey: "site:tweaks" })).toBe("site:tweaks");
    expect(storageKeyFor({ storageKey: "" })).toBe("brand:tweaks");
    expect(storageKeyFor({}, "custom:fallback")).toBe("custom:fallback");
    expect(storageKeyFor({ storageKey: "" }, "")).toBe("brand:tweaks");
  });
});

describe("tweaksInitScript", () => {
  it("is a self-contained script embedding the resolved config", () => {
    const script = tweaksInitScript(config);
    expect(script).not.toMatch(/__name\(|__publicField|__spread|__defProp/);
    expect(script).not.toMatch(/\?\./);
    expect(script).not.toMatch(/\?\?/);
    expect(script).not.toMatch(/catch\s*\{/);
    expect(script).toContain('"storageKey":"brand:tweaks"');
    expect(script).toContain("dataset");
    expect(script).toContain('"--tweak-intensity"');
    expect(tweaksRuntime.toString()).not.toContain("__name(");
  });

  it("embeds a custom storage key", () => {
    const script = tweaksInitScript({ ...config, storageKey: "site:tweaks" });
    expect(script).toContain('"storageKey":"site:tweaks"');
  });

  it("embeds validated defaults, clamped to field ranges", () => {
    const script = tweaksInitScript({
      fields,
      defaults: { ...defaultState, intensity: 5, density: "roomy", bogus: "x" },
    });
    expect(script).toContain('"intensity":1');
    expect(script).not.toContain("roomy");
    expect(script).not.toContain("bogus");
  });

  it("drops fields with unknown kinds from the embedded config", () => {
    const bogus = { key: "bogusKey", kind: "bogus", label: "Bogus" } as unknown as TweakField;
    const script = tweaksInitScript({ fields: [...fields, bogus] });
    expect(script).not.toContain("bogusKey");
  });

  it("escapes < in labels and quotes so the script cannot break out", () => {
    const evil: TweaksConfig = {
      ...config,
      fields: fields.map((field) =>
        field.key === "intensity"
          ? { ...field, label: 'Intensity "quoted" </script><script>alert(1)</script>' }
          : field,
      ),
    };
    const script = tweaksInitScript(evil);
    expect(script).not.toContain("</script>");
    expect(script).not.toContain("<script>alert");
    expect(script).toContain("\\u003c/script>");
    const t = boot({ config: evil });
    expect(t.root.dataset.intensity).toBe("0.5");
  });
});

describe("tweaks runtime (init script)", () => {
  it("paints defaults pre-paint without dispatching a change", () => {
    const t = boot();
    const root = t.root;
    expect(t.changes).toEqual([]);
    expect(t.runtime().get()).toEqual(defaultState);
    expect(root.dataset.density).toBe("comfortable");
    expect(root.getAttribute("data-density")).toBe("comfortable");
    expect(root.dataset.intensity).toBe("0.5");
    expect(root.dataset["motionEnabled"]).toBe("true");
    expect(root.getAttribute("data-motion-enabled")).toBe("true");
    expect(root.dataset.accent).toBe("#111111");
    expect(root.dataset.hue).toBeUndefined();
    expect(root.style.getPropertyValue("--tweak-density")).toBe("comfortable");
    expect(root.style.getPropertyValue("--tweak-intensity")).toBe("0.5");
    expect(root.style.getPropertyValue("--tweak-accent")).toBe("#111111");
    expect(root.style.getPropertyValue("--tweak-gap")).toBe("1rem");
    expect(root.style.getPropertyValue("--tweak-pad")).toBe("2rem");
  });

  it("reads stored values, drops invalid ones back to defaults, and clamps sliders", () => {
    const t = boot({
      stored: JSON.stringify({
        density: "compact",
        intensity: 1.7,
        motion: "yes",
        accent: 42,
        hue: "#0000ff",
        extra: "x",
      }),
    });
    expect(t.runtime().get()).toEqual({ density: "compact", intensity: 1, motion: true, accent: "#111111" });
    expect(t.root.dataset.density).toBe("compact");
    expect(t.root.dataset.intensity).toBe("1");
    expect(t.root.dataset["motionEnabled"]).toBe("true");
    expect(t.root.style.getPropertyValue("--tweak-gap")).toBe("0.5rem");
    expect(t.root.style.getPropertyValue("--tweak-pad")).toBe("");
    expect(t.root.style.getPropertyValue("--tweak-density")).toBe("compact");
  });

  it("falls back to defaults on corrupt stored JSON", () => {
    const t = boot({ stored: "{{{corrupt" });
    expect(t.runtime().get()).toEqual(defaultState);
    expect(t.root.dataset.density).toBe("comfortable");
  });

  it("uses a custom storage key", () => {
    const cfg: TweaksConfig = { ...config, storageKey: "site:tweaks" };
    const t = boot({ config: cfg, stored: JSON.stringify({ intensity: 0.2 }) });
    expect(t.root.dataset.intensity).toBe("0.2");
    expect(t.win.localStorage.getItem("brand:tweaks")).toBeNull();
    t.runtime().set({ intensity: 0.9 });
    expect(JSON.parse(t.win.localStorage.getItem("site:tweaks") ?? "{}")).toEqual({
      ...defaultState,
      intensity: 0.9,
    });
    expect(t.win.localStorage.getItem("brand:tweaks")).toBeNull();
  });

  it("set validates, persists, applies tokens, and announces exactly one change", () => {
    const t = boot();
    const runtime = t.runtime();
    const next = runtime.set({ intensity: 0.86, density: "bogus", accent: "#222222" });
    expect(next).toEqual({ ...defaultState, intensity: 0.9, accent: "#222222" });
    expect(t.root.dataset.intensity).toBe("0.9");
    expect(t.root.dataset.density).toBe("comfortable");
    expect(t.root.style.getPropertyValue("--tweak-gap")).toBe("1rem");
    expect(JSON.parse(t.win.localStorage.getItem("brand:tweaks") ?? "{}")).toEqual(next);
    expect(t.changes).toEqual([next]);
    const copy = runtime.get();
    copy.intensity = 0;
    expect(runtime.get().intensity).toBe(0.9);
  });

  it("switching segmented options removes stale tokens but keeps the applyTo var", () => {
    const t = boot();
    t.runtime().set({ density: "compact" });
    expect(t.root.style.getPropertyValue("--tweak-gap")).toBe("0.5rem");
    expect(t.root.style.getPropertyValue("--tweak-pad")).toBe("");
    expect(t.root.style.getPropertyValue("--tweak-density")).toBe("compact");
    expect(t.root.dataset.density).toBe("compact");
  });

  it("apply replaces state over defaults without persisting", () => {
    const t = boot();
    const runtime = t.runtime();
    runtime.set({ intensity: 0.9, density: "compact" });
    const storedBefore = t.win.localStorage.getItem("brand:tweaks");
    const applied = runtime.apply({ intensity: 0.2 });
    expect(applied).toEqual({ ...defaultState, intensity: 0.2 });
    expect(t.root.dataset.intensity).toBe("0.2");
    expect(t.root.dataset.density).toBe("comfortable");
    expect(t.win.localStorage.getItem("brand:tweaks")).toBe(storedBefore);
    expect(t.changes.at(-1)).toEqual(applied);
  });

  it("installs once per window", () => {
    const t = boot();
    const runtime = t.runtime();
    t.run();
    expect(t.runtime()).toBe(runtime);
    const before = t.changes.length;
    runtime.set({ intensity: 0.4 });
    expect(t.changes.length).toBe(before + 1);
  });

  it("syncs from other tabs through the storage event", () => {
    const t = boot();
    t.win.localStorage.setItem("brand:tweaks", JSON.stringify({ intensity: 0.2 }));
    t.win.dispatchEvent(new t.win.StorageEvent("storage", { key: "brand:tweaks", newValue: '{"intensity":0.2}' }));
    expect(t.root.dataset.intensity).toBe("0.2");
    expect(t.root.dataset.density).toBe("comfortable");
    expect(t.changes.at(-1)).toEqual({ ...defaultState, intensity: 0.2 });
    const before = t.changes.length;
    t.win.dispatchEvent(new t.win.StorageEvent("storage", { key: "other", newValue: "{}" }));
    expect(t.changes.length).toBe(before);
    t.win.localStorage.clear();
    t.win.dispatchEvent(new t.win.StorageEvent("storage", { key: undefined, newValue: undefined }));
    expect(t.root.dataset.intensity).toBe("0.5");
    expect(t.changes.at(-1)).toEqual(defaultState);
  });

  it("re-reads storage on pageshow only when persisted", () => {
    const t = boot();
    t.win.localStorage.setItem("brand:tweaks", JSON.stringify({ intensity: 0.3 }));
    pageshow(t.win, false);
    expect(t.root.dataset.intensity).toBe("0.5");
    pageshow(t.win, true);
    expect(t.root.dataset.intensity).toBe("0.3");
    expect(t.changes.at(-1)).toEqual({ ...defaultState, intensity: 0.3 });
  });

  it("survives blocked storage", () => {
    const win = new Window({ url: "https://example.com/" });
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    Object.defineProperty(win, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
    const changes: TweaksState[] = [];
    win.addEventListener("brand:tweaks-change", (e) => changes.push((e as unknown as CustomEvent<TweaksState>).detail));
    expect(() => evaluate(tweaksInitScript(config), win, win.document)).not.toThrow();
    const root = win.document.documentElement;
    expect(root.dataset.density).toBe("comfortable");
    const runtime = (win as unknown as { __brandTweaks: TweaksRuntime }).__brandTweaks;
    runtime.set({ intensity: 0.8 });
    expect(root.dataset.intensity).toBe("0.8");
    expect(changes.at(-1)).toEqual({ ...defaultState, intensity: 0.8 });
  });
});

let cleanupGlobals: (() => void) | undefined;

function stubGlobals(win: Window) {
  const g = globalThis as unknown as Record<string, unknown>;
  g.window = win;
  g.document = win.document;
  g.localStorage = win.localStorage;
  g.CustomEvent = win.CustomEvent;
  cleanupGlobals = () => {
    delete g.window;
    delete g.document;
    delete g.localStorage;
    delete g.CustomEvent;
  };
  return win;
}

afterEach(() => {
  cleanupGlobals?.();
  cleanupGlobals = undefined;
});

describe("bundled helpers", () => {
  it("load and save return validated defaults without a window", () => {
    expect(getTweaksRuntime()).toBeUndefined();
    expect(loadTweaks(config)).toEqual(defaultState);
    expect(saveTweaks(config, { intensity: 0.86, nope: "x" })).toEqual({
      ...defaultState,
      intensity: 0.9,
    });
  });

  it("save/load round-trips through storage and announces the change", () => {
    const win = stubGlobals(new Window({ url: "https://example.com/" }));
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    const seen: TweaksState[] = [];
    win.addEventListener(TWEAKS_CHANGE, (e) => seen.push((e as unknown as CustomEvent<TweaksState>).detail));
    const saved = saveTweaks(config, {
      density: "compact",
      intensity: 0.87,
      motion: false,
      accent: "#222222",
      bogus: "x",
    });
    expect(saved).toEqual({ density: "compact", intensity: 0.9, motion: false, accent: "#222222" });
    expect(JSON.parse(win.localStorage.getItem("brand:tweaks") ?? "{}")).toEqual(saved);
    expect(seen).toEqual([saved]);
    expect(loadTweaks(config)).toEqual(saved);
  });

  it("loadTweaks merges stored values over validated defaults", () => {
    const win = stubGlobals(new Window({ url: "https://example.com/" }));
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    win.localStorage.setItem(
      "brand:tweaks",
      JSON.stringify({ density: "compact", intensity: 9, motion: "yes", extra: 1 }),
    );
    expect(loadTweaks(config)).toEqual({ density: "compact", intensity: 1, motion: true, accent: "#111111" });
    win.localStorage.setItem("brand:tweaks", "{corrupt");
    expect(loadTweaks(config)).toEqual(defaultState);
  });

  it("saveTweaks delegates to an installed runtime with matching key", () => {
    const win = new Window({ url: "https://example.com/" });
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    evaluate(tweaksInitScript(config), win, win.document);
    stubGlobals(win);
    const seen: TweaksState[] = [];
    win.addEventListener(TWEAKS_CHANGE, (e) => seen.push((e as unknown as CustomEvent<TweaksState>).detail));
    const saved = saveTweaks(config, { intensity: 0.1 });
    expect(saved).toEqual({ ...defaultState, intensity: 0.1 });
    expect(win.document.documentElement.dataset.intensity).toBe("0.1");
    expect(JSON.parse(win.localStorage.getItem("brand:tweaks") ?? "{}")).toEqual(saved);
    expect(seen).toEqual([saved]);
    expect(getTweaksRuntime()?.get()).toEqual(saved);
  });

  it("setTweakValue patches stored state without a runtime and ignores invalid values", () => {
    const win = stubGlobals(new Window({ url: "https://example.com/" }));
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    win.localStorage.setItem("brand:tweaks", JSON.stringify({ density: "compact", intensity: 0.4 }));
    const next = setTweakValue(config, "intensity", 0.66);
    expect(next).toEqual({ density: "compact", intensity: 0.7, motion: true, accent: "#111111" });
    expect(JSON.parse(win.localStorage.getItem("brand:tweaks") ?? "{}")).toEqual(next);
    const before = win.localStorage.getItem("brand:tweaks");
    expect(setTweakValue(config, "density", "bogus")).toEqual(next);
    expect(setTweakValue(config, "motion", "yes")).toEqual(next);
    expect(win.localStorage.getItem("brand:tweaks")).toBe(before);
  });

  it("setTweakValue drives an installed runtime", () => {
    const win = new Window({ url: "https://example.com/" });
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    evaluate(tweaksInitScript(config), win, win.document);
    stubGlobals(win);
    const next = setTweakValue(config, "motion", false);
    expect(next).toEqual({ ...defaultState, motion: false });
    expect(win.document.documentElement.dataset["motionEnabled"]).toBe("false");
    expect(getTweaksRuntime()?.get()).toEqual(next);
    expect(JSON.parse(win.localStorage.getItem("brand:tweaks") ?? "{}")).toEqual(next);
  });

  it("onTweaksChange with a config installs the runtime and fires once per change", () => {
    const win = stubGlobals(new Window({ url: "https://example.com/" }));
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    const seen: TweaksState[] = [];
    const off = onTweaksChange(config, (state) => seen.push(state));
    expect(getTweaksRuntime()).toBeDefined();
    saveTweaks(config, { intensity: 0.3 });
    expect(seen).toEqual([{ ...defaultState, intensity: 0.3 }]);
    win.localStorage.setItem("brand:tweaks", JSON.stringify({ density: "compact" }));
    win.dispatchEvent(new win.StorageEvent("storage", { key: "brand:tweaks", newValue: '{"density":"compact"}' }));
    expect(seen).toEqual([
      { ...defaultState, intensity: 0.3 },
      { ...defaultState, density: "compact" },
    ]);
    off();
    setTweakValue(config, "intensity", 0.8);
    expect(seen.length).toBe(2);
  });

  it("onTweaksChange without a config follows the installed runtime", () => {
    const win = new Window({ url: "https://example.com/" });
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    evaluate(tweaksInitScript(config), win, win.document);
    stubGlobals(win);
    const seen: TweaksState[] = [];
    const off = onTweaksChange((state) => seen.push(state));
    getTweaksRuntime()?.set({ intensity: 0.8 });
    expect(seen).toEqual([{ ...defaultState, intensity: 0.8 }]);
    off();
    getTweaksRuntime()?.set({ intensity: 0.6 });
    expect(seen.length).toBe(1);
  });

  it("onTweaksChange without a config falls back to storage events", () => {
    const win = stubGlobals(new Window({ url: "https://example.com/" }));
    win.document.write("<!doctype html><html><head></head><body></body></html>");
    const seen: TweaksState[] = [];
    const off = onTweaksChange((state) => seen.push(state));
    win.localStorage.setItem("brand:tweaks", '{"intensity":0.4}');
    win.dispatchEvent(new win.StorageEvent("storage", { key: "brand:tweaks", newValue: '{"intensity":0.4}' }));
    expect(seen).toEqual([{ intensity: 0.4 }]);
    off();
  });
});
