export type TweakValue = string | number | boolean;
export type TweaksState = Record<string, TweakValue>;
export type TweakKind = "segmented" | "slider" | "toggle" | "color";

export interface TweakOption {
  value: string;
  label: string;
  tokens?: Record<string, string>;
}

export interface TweakField {
  key: string;
  kind: TweakKind;
  label: string;
  options?: TweakOption[];
  min?: number;
  max?: number;
  step?: number;
  applyTo?: string;
  datasetKey?: string;
}

export interface TweaksConfig {
  storageKey?: string;
  fields: TweakField[];
  defaults?: TweaksState;
}

export interface TweaksRuntime {
  storageKey: string;
  get(): TweaksState;
  set(patch: TweaksState): TweaksState;
  apply(state: TweaksState): TweaksState;
}

export type TweaksChangeDetail = TweaksState;

export const TWEAKS_CHANGE = "brand:tweaks-change";
export const TWEAKS_DEFAULT_STORAGE_KEY = "brand:tweaks";

type RuntimeWindow = Window & { __brandTweaks?: TweaksRuntime };

interface ResolvedTweaksConfig {
  storageKey: string;
  fields: TweakField[];
  defaults: TweaksState;
}

interface TweaksPaintBatch {
  tokenNames: string[];
  currentVars: string[];
  removals: string[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const finiteNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

const isTweakValue = (value: unknown): value is TweakValue =>
  typeof value === "string" || typeof value === "boolean" || finiteNumber(value) !== undefined;

function snapSliderValue(field: TweakField, value: number): number {
  const min = finiteNumber(field.min);
  const max = finiteNumber(field.max);
  const step = finiteNumber(field.step);
  let next = value;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  if (step !== undefined && step > 0) {
    const base = min ?? 0;
    next = Number((base + Math.round((next - base) / step) * step).toFixed(10));
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
  }
  return next;
}

const toggleTweakValue = (value: unknown): TweakValue | undefined => (typeof value === "boolean" ? value : undefined);

const sliderTweakValue = (field: TweakField, value: unknown): TweakValue | undefined =>
  typeof value === "number" && Number.isFinite(value) ? snapSliderValue(field, value) : undefined;

function choiceTweakValue(field: TweakField, value: unknown): TweakValue | undefined {
  if (typeof value !== "string") return undefined;
  if (field.options && field.options.length > 0) {
    if (!field.options.some((option) => option && option.value === value)) return undefined;
  }
  return value;
}

function validatedTweakValue(field: TweakField, value: unknown): TweakValue | undefined {
  if (field.kind === "toggle") return toggleTweakValue(value);
  if (field.kind === "slider") return sliderTweakValue(field, value);
  if (field.kind === "segmented" || field.kind === "color") return choiceTweakValue(field, value);
  return undefined;
}

export function validateTweaksState(fields: readonly TweakField[] | null | undefined, raw: unknown): TweaksState {
  const out: TweaksState = {};
  if (!fields || !isRecord(raw)) return out;
  for (const field of fields) {
    if (!field || typeof field.key !== "string" || field.key === "") continue;
    if (!Object.prototype.hasOwnProperty.call(raw, field.key)) continue;
    const validated = validatedTweakValue(field, raw[field.key]);
    if (validated !== undefined) out[field.key] = validated;
  }
  return out;
}

export function mergeTweaks(
  defaults: TweaksState | null | undefined,
  stored: TweaksState | null | undefined,
): TweaksState {
  const out: TweaksState = {};
  if (isRecord(defaults)) {
    for (const key of Object.keys(defaults)) {
      const value = defaults[key];
      if (isTweakValue(value)) out[key] = value;
    }
  }
  if (isRecord(stored)) {
    for (const key of Object.keys(stored)) {
      const value = stored[key];
      if (isTweakValue(value)) out[key] = value;
    }
  }
  return out;
}

export function serializeTweaks(state: TweaksState): string {
  try {
    return JSON.stringify(state ?? {});
  } catch {
    return "{}";
  }
}

export function parseTweaks(raw: unknown): TweaksState {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    if (raw.trim() === "") return {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!isRecord(parsed)) return {};
  const out: TweaksState = {};
  for (const key of Object.keys(parsed)) {
    const value = parsed[key];
    if (isTweakValue(value)) out[key] = value;
  }
  return out;
}

export function storageKeyFor(
  config?: Pick<TweaksConfig, "storageKey"> | null,
  fallback: string = TWEAKS_DEFAULT_STORAGE_KEY,
): string {
  if (typeof config?.storageKey === "string" && config.storageKey !== "") return config.storageKey;
  return typeof fallback === "string" && fallback !== "" ? fallback : TWEAKS_DEFAULT_STORAGE_KEY;
}

export function tweaksRuntime(config: TweaksConfig): void {
  var w = window as unknown as RuntimeWindow;
  var doc = document;
  if (w.__brandTweaks) return;
  var key = config && typeof config.storageKey === "string" && config.storageKey ? config.storageKey : "brand:tweaks";
  var fields: TweakField[] = config && config.fields ? config.fields : [];
  var appliedTokens: string[] = [];
  var finiteOr = function (value: unknown): number | undefined {
    return typeof value === "number" && isFinite(value) ? value : undefined;
  };
  var remember = function (list: string[], name: string): void {
    if (list.indexOf(name) < 0) list.push(name);
  };
  var clampValue = function (value: number, min: number | undefined, max: number | undefined): number {
    var next = value;
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    return next;
  };
  var sliderValue = function (field: TweakField, value: unknown): number | undefined {
    if (typeof value !== "number" || !isFinite(value)) return undefined;
    var min = finiteOr(field.min);
    var max = finiteOr(field.max);
    var stepRaw = finiteOr(field.step);
    var step: number | undefined;
    if (stepRaw !== undefined && stepRaw > 0) step = stepRaw;
    var nextValue = clampValue(value, min, max);
    if (step !== undefined) {
      var base = 0;
      if (min !== undefined) base = min;
      nextValue = base + Math.round((nextValue - base) / step) * step;
      nextValue = clampValue(Number(nextValue.toFixed(10)), min, max);
    }
    return nextValue;
  };
  var choiceValue = function (field: TweakField, value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    if (field.options && field.options.length > 0) {
      var allowed = false;
      for (var o = 0; o < field.options.length; o++) {
        var option = field.options[o];
        if (option && option.value === value) allowed = true;
      }
      if (!allowed) return undefined;
    }
    return value;
  };
  var validatedValue = function (field: TweakField, value: unknown): TweakValue | undefined {
    if (field.kind === "toggle") return typeof value === "boolean" ? value : undefined;
    if (field.kind === "slider") return sliderValue(field, value);
    if (field.kind === "segmented" || field.kind === "color") return choiceValue(field, value);
    return undefined;
  };
  var validate = function (raw: unknown): TweaksState {
    var out: TweaksState = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    var record = raw as Record<string, unknown>;
    for (var f = 0; f < fields.length; f++) {
      var field = fields[f];
      if (!field || typeof field.key !== "string" || field.key === "") continue;
      if (!Object.prototype.hasOwnProperty.call(record, field.key)) continue;
      var validated = validatedValue(field, record[field.key]);
      if (validated !== undefined) out[field.key] = validated;
    }
    return out;
  };
  var merge = function (base: TweaksState, over: TweaksState): TweaksState {
    var out: TweaksState = {};
    var baseKeys = Object.keys(base || {});
    for (var b = 0; b < baseKeys.length; b++) {
      var baseKey = baseKeys[b] as string;
      var baseValue = base[baseKey];
      if (baseValue !== undefined) out[baseKey] = baseValue;
    }
    var overKeys = Object.keys(over || {});
    for (var n = 0; n < overKeys.length; n++) {
      var overKey = overKeys[n] as string;
      var overValue = over[overKey];
      if (overValue !== undefined) out[overKey] = overValue;
    }
    return out;
  };
  var read = function (): TweaksState {
    try {
      var stored = w.localStorage.getItem(key);
      if (!stored) return {};
      var parsed: unknown = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      return validate(parsed);
    } catch (_error) {
      return {};
    }
  };
  var paintTokens = function (root: HTMLElement, field: TweakField, value: TweakValue, batch: TweaksPaintBatch): void {
    if (!field.options) return;
    for (var o = 0; o < field.options.length; o++) {
      var option = field.options[o];
      if (!option || option.value !== value || !option.tokens) continue;
      var tokenNames = Object.keys(option.tokens);
      for (var t = 0; t < tokenNames.length; t++) {
        var tokenName = tokenNames[t] as string;
        root.style.setProperty(tokenName, String(option.tokens[tokenName]));
        remember(batch.tokenNames, tokenName);
        remember(batch.currentVars, tokenName);
      }
    }
  };
  var paintField = function (
    root: HTMLElement,
    field: TweakField,
    value: TweakValue | undefined,
    batch: TweaksPaintBatch,
  ): void {
    var dataset = root.dataset as Record<string, string | undefined>;
    var prop = typeof field.datasetKey === "string" && field.datasetKey ? field.datasetKey : field.key;
    if (value === undefined) {
      delete dataset[prop];
      if (field.applyTo) remember(batch.removals, field.applyTo);
      return;
    }
    dataset[prop] = String(value);
    if (field.applyTo) {
      root.style.setProperty(field.applyTo, String(value));
      remember(batch.currentVars, field.applyTo);
    }
    paintTokens(root, field, value, batch);
  };
  var removeStale = function (root: HTMLElement, batch: TweaksPaintBatch, previousTokens: string[]): void {
    for (var r = 0; r < batch.removals.length; r++) {
      var removal = batch.removals[r] as string;
      if (batch.currentVars.indexOf(removal) < 0) root.style.removeProperty(removal);
    }
    for (var s = 0; s < previousTokens.length; s++) {
      var applied = previousTokens[s] as string;
      if (batch.tokenNames.indexOf(applied) < 0 && batch.currentVars.indexOf(applied) < 0) {
        root.style.removeProperty(applied);
      }
    }
  };
  var paint = function (next: TweaksState): void {
    var root = doc.documentElement;
    if (!root) return;
    var batch: TweaksPaintBatch = { tokenNames: [], currentVars: [], removals: [] };
    for (var f = 0; f < fields.length; f++) {
      var field = fields[f];
      if (!field || typeof field.key !== "string" || field.key === "") continue;
      paintField(root, field, next[field.key], batch);
    }
    removeStale(root, batch, appliedTokens);
    appliedTokens = batch.tokenNames;
  };
  var announce = function (): void {
    w.dispatchEvent(new CustomEvent("brand:tweaks-change", { detail: Object.assign({}, state) }));
  };
  var write = function (): void {
    try {
      w.localStorage.setItem(key, JSON.stringify(state));
    } catch (_error) {}
  };
  var defaults = validate(config && config.defaults ? config.defaults : {});
  var state = merge(defaults, read());
  w.__brandTweaks = {
    storageKey: key,
    get: function (): TweaksState {
      return Object.assign({}, state);
    },
    set: function (patch: TweaksState): TweaksState {
      state = merge(state, validate(patch));
      write();
      paint(state);
      announce();
      return Object.assign({}, state);
    },
    apply: function (nextState: TweaksState): TweaksState {
      state = merge(defaults, validate(nextState));
      paint(state);
      announce();
      return Object.assign({}, state);
    },
  };
  w.addEventListener("storage", function (event: StorageEvent) {
    if (event.key !== null && event.key !== key) return;
    state = merge(defaults, read());
    paint(state);
    announce();
  });
  w.addEventListener("pageshow", function (event: PageTransitionEvent) {
    if (!event.persisted) return;
    state = merge(defaults, read());
    paint(state);
    announce();
  });
  paint(state);
}

function cleanTweakOption(option: unknown): TweakOption | undefined {
  if (!isRecord(option) || typeof option.value !== "string") return undefined;
  const clean: TweakOption = {
    value: option.value,
    label: typeof option.label === "string" ? option.label : option.value,
  };
  if (isRecord(option.tokens)) {
    const tokens: Record<string, string> = {};
    for (const name of Object.keys(option.tokens)) {
      const tokenValue = option.tokens[name];
      if (typeof tokenValue === "string") tokens[name] = tokenValue;
    }
    clean.tokens = tokens;
  }
  return clean;
}

function cleanTweakOptions(raw: unknown): TweakOption[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const options: TweakOption[] = [];
  for (const option of raw) {
    const clean = cleanTweakOption(option);
    if (clean) options.push(clean);
  }
  return options;
}

function applyFieldLimits(clean: TweakField, field: Record<string, unknown>): void {
  const min = finiteNumber(field.min);
  if (min !== undefined) clean.min = min;
  const max = finiteNumber(field.max);
  if (max !== undefined) clean.max = max;
  const step = finiteNumber(field.step);
  if (step !== undefined && step > 0) clean.step = step;
  if (typeof field.applyTo === "string" && field.applyTo !== "") clean.applyTo = field.applyTo;
  if (typeof field.datasetKey === "string" && field.datasetKey !== "") clean.datasetKey = field.datasetKey;
}

function cleanTweakField(raw: unknown): TweakField | undefined {
  if (!isRecord(raw) || typeof raw.key !== "string" || raw.key === "") return undefined;
  if (raw.kind !== "segmented" && raw.kind !== "slider" && raw.kind !== "toggle" && raw.kind !== "color") {
    return undefined;
  }
  const clean: TweakField = {
    key: raw.key,
    kind: raw.kind,
    label: typeof raw.label === "string" ? raw.label : "",
  };
  const options = cleanTweakOptions(raw.options);
  if (options) clean.options = options;
  applyFieldLimits(clean, raw);
  return clean;
}

function resolvedTweaksConfig(config: TweaksConfig): ResolvedTweaksConfig {
  const fields: TweakField[] = [];
  const rawFields: unknown[] = isRecord(config) && Array.isArray(config.fields) ? config.fields : [];
  for (const field of rawFields) {
    const clean = cleanTweakField(field);
    if (clean) fields.push(clean);
  }
  return {
    storageKey: storageKeyFor(config),
    fields,
    defaults: validateTweaksState(fields, isRecord(config) ? config.defaults : undefined),
  };
}

export function tweaksInitScript(config: TweaksConfig): string {
  const json = JSON.stringify(resolvedTweaksConfig(config)).replace(/</g, "\\u003c");
  return "(" + tweaksRuntime.toString() + ")(" + json + ");";
}

const runtimeOf = (): TweaksRuntime | undefined =>
  typeof window === "undefined" ? undefined : (window as unknown as RuntimeWindow).__brandTweaks;

export function getTweaksRuntime(): TweaksRuntime | undefined {
  return runtimeOf();
}

const defaultsOf = (config: TweaksConfig): TweaksState => validateTweaksState(config?.fields, config?.defaults);

function readStored(config: TweaksConfig): TweaksState {
  if (typeof window === "undefined") return {};
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(storageKeyFor(config));
  } catch {
    return {};
  }
  return validateTweaksState(config.fields, parseTweaks(raw));
}

export function loadTweaks(config: TweaksConfig): TweaksState {
  return mergeTweaks(defaultsOf(config), readStored(config));
}

export function saveTweaks(config: TweaksConfig, state: TweaksState): TweaksState {
  const next = mergeTweaks(defaultsOf(config), validateTweaksState(config.fields, state));
  if (typeof window === "undefined") return next;
  const key = storageKeyFor(config);
  const runtime = getTweaksRuntime();
  if (runtime && runtime.storageKey === key) {
    const applied = runtime.apply(next);
    try {
      window.localStorage.setItem(key, serializeTweaks(applied));
    } catch {}
    return applied;
  }
  try {
    window.localStorage.setItem(key, serializeTweaks(next));
  } catch {}
  window.dispatchEvent(new CustomEvent<TweaksChangeDetail>(TWEAKS_CHANGE, { detail: { ...next } }));
  return next;
}

export function setTweakValue(config: TweaksConfig, key: string, value: TweakValue): TweaksState {
  const patch = validateTweaksState(config.fields, { [key]: value });
  const keyFor = storageKeyFor(config);
  const runtime = getTweaksRuntime();
  if (!Object.prototype.hasOwnProperty.call(patch, key)) {
    return runtime && runtime.storageKey === keyFor ? runtime.get() : loadTweaks(config);
  }
  if (runtime && runtime.storageKey === keyFor) return runtime.set(patch);
  return saveTweaks(config, mergeTweaks(loadTweaks(config), patch));
}

export function onTweaksChange(callback: (state: TweaksState) => void): () => void;
export function onTweaksChange(config: TweaksConfig, callback: (state: TweaksState) => void): () => void;
export function onTweaksChange(
  configOrCallback: TweaksConfig | ((state: TweaksState) => void),
  maybeCallback?: (state: TweaksState) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const config = typeof configOrCallback === "function" ? undefined : configOrCallback;
  const callback = typeof configOrCallback === "function" ? configOrCallback : maybeCallback;
  if (!callback) return () => {};
  if (config && !getTweaksRuntime()) tweaksRuntime(config);
  const key = config ? storageKeyFor(config) : (getTweaksRuntime()?.storageKey ?? TWEAKS_DEFAULT_STORAGE_KEY);
  const onEvent = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (config) {
      callback(mergeTweaks(defaultsOf(config), validateTweaksState(config.fields, detail)));
    } else if (isRecord(detail)) {
      callback(parseTweaks(detail));
    } else {
      callback(getTweaksRuntime()?.get() ?? {});
    }
  };
  const onStorage = (event: Event) => {
    const runtime = getTweaksRuntime();
    if (config) {
      if (runtime && runtime.storageKey === key) return;
    } else if (runtime) {
      return;
    }
    const change = event as StorageEvent;
    if (change.key !== null && change.key !== key) return;
    callback(config ? loadTweaks(config) : parseTweaks(change.newValue));
  };
  window.addEventListener(TWEAKS_CHANGE, onEvent);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(TWEAKS_CHANGE, onEvent);
    window.removeEventListener("storage", onStorage);
  };
}
