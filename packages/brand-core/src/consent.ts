export const CONSENT_KEY = "consent";

export const CONSENT_EVENT = "consent:change";

export const CONSENT_OPEN_EVENT = "consent:open";

export type ConsentChoices = Readonly<Record<string, boolean>>;

type ConsentWindow = Pick<Window, "addEventListener" | "removeEventListener" | "dispatchEvent"> & {
  localStorage?: Storage;
};

type ConsentDetail = { key: string; choices: ConsentChoices };

let writes = 0;
const order = new WeakMap<object, number>();
const newest = new Map<string, { at: number; choices: ConsentChoices }>();

const win = (): ConsentWindow | undefined => (typeof window === "undefined" ? undefined : window);

function parse(raw: string | null | undefined): ConsentChoices | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(value)) if (typeof v === "boolean") out[k] = v;
    return out;
  } catch {
    return null;
  }
}

export function readConsent(key: string = CONSENT_KEY): ConsentChoices | null {
  try {
    return parse(win()?.localStorage?.getItem(key));
  } catch {
    return null;
  }
}

export function writeConsent(choices: ConsentChoices, key: string = CONSENT_KEY): void {
  const w = win();
  if (!w) return;
  try {
    w.localStorage?.setItem(key, JSON.stringify(choices));
  } catch {}
  const detail: ConsentDetail = { key, choices };
  const at = ++writes;
  order.set(detail, at);
  newest.set(key, { at, choices });
  w.dispatchEvent(new CustomEvent<ConsentDetail>(CONSENT_EVENT, { detail }));
}

export function onConsent(kind: string, run: () => void, key: string = CONSENT_KEY): () => void {
  const w = win();
  if (!w) return () => {};
  if (readConsent(key)?.[kind] === true) {
    run();
    return () => {};
  }
  const check = () => {
    if (readConsent(key)?.[kind] !== true) return;
    stop();
    run();
  };
  const onChange = (event: Event) => {
    const detail = (event as CustomEvent<Partial<ConsentDetail>>).detail;
    if (detail?.key && detail.key !== key) return;
    const at = detail ? order.get(detail) : undefined;
    const latest = newest.get(key);
    if (at !== undefined && latest && latest.at > at) {
      if (latest.choices[kind]) {
        stop();
        run();
      }
      return;
    }
    if (detail?.choices?.[kind] === true) {
      stop();
      run();
    } else check();
  };
  const onStorage = (event: Event) => {
    if ((event as StorageEvent).key === key) check();
  };
  const stop = () => {
    w.removeEventListener(CONSENT_EVENT, onChange);
    w.removeEventListener("storage", onStorage);
  };
  w.addEventListener(CONSENT_EVENT, onChange);
  w.addEventListener("storage", onStorage);
  return stop;
}

export function openConsent(key: string = CONSENT_KEY): void {
  win()?.dispatchEvent(new CustomEvent<{ key: string }>(CONSENT_OPEN_EVENT, { detail: { key } }));
}

export function onConsentOpen(key: string, run: () => void): () => void {
  const w = win();
  if (!w) return () => {};
  const listener = (event: Event) => {
    if ((event as CustomEvent<{ key?: string }>).detail?.key === key) run();
  };
  w.addEventListener(CONSENT_OPEN_EVENT, listener);
  return () => w.removeEventListener(CONSENT_OPEN_EVENT, listener);
}
