export const BANNER_EVENT = "banner:dismiss";

export type BannerDetail = { key?: string };

type BannerWindow = Pick<Window, "addEventListener" | "removeEventListener"> & {
  localStorage?: Storage;
  document?: Pick<Document, "addEventListener" | "removeEventListener">;
};

const win = (): BannerWindow | undefined => (typeof window === "undefined" ? undefined : window);

export function readDismissed(key: string): boolean {
  try {
    return win()?.localStorage?.getItem(key) != null;
  } catch {
    return false;
  }
}

export function writeDismissed(key: string): void {
  try {
    win()?.localStorage?.setItem(key, new Date().toISOString());
  } catch {}
}

export function clearDismissed(key: string): void {
  try {
    win()?.localStorage?.removeItem(key);
  } catch {}
}

export function dismissBanner(root: EventTarget, key?: string): void {
  if (key) writeDismissed(key);
  root.dispatchEvent(new CustomEvent<BannerDetail>(BANNER_EVENT, { bubbles: true, detail: { key } }));
}

export function onDismissed(key: string, run: () => void): () => void {
  const w = win();
  if (!w?.document) return () => {};
  const doc = w.document;
  const onEvent = (event: Event) => {
    if ((event as CustomEvent<BannerDetail>).detail?.key === key) run();
  };
  const onStorage = (event: Event) => {
    const change = event as StorageEvent;
    if (change.key === key && change.newValue !== null) run();
  };
  doc.addEventListener(BANNER_EVENT, onEvent);
  w.addEventListener("storage", onStorage);
  return () => {
    doc.removeEventListener(BANNER_EVENT, onEvent);
    w.removeEventListener("storage", onStorage);
  };
}
