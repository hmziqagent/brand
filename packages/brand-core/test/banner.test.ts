import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BANNER_EVENT, clearDismissed, dismissBanner, onDismissed, readDismissed } from "../src/banner";
import { CONSENT_OPEN_EVENT, onConsentOpen, openConsent } from "../src/consent";

class MemoryStorage {
  map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

let fake: EventTarget & { localStorage: MemoryStorage; document: EventTarget };

const storage = (key: string, newValue: string | null) => Object.assign(new Event("storage"), { key, newValue });

beforeEach(() => {
  fake = Object.assign(new EventTarget(), { localStorage: new MemoryStorage(), document: new EventTarget() });
  vi.stubGlobal("window", fake);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("banner dismissal", () => {
  it("is not dismissed until dismissBanner writes the key", () => {
    expect(readDismissed("promo")).toBe(false);
    dismissBanner(new EventTarget(), "promo");
    expect(readDismissed("promo")).toBe(true);
    clearDismissed("promo");
    expect(readDismissed("promo")).toBe(false);
  });

  it("writes nothing for a banner without a key, but still announces it", () => {
    const root = new EventTarget();
    const heard: unknown[] = [];
    root.addEventListener(BANNER_EVENT, (event) => heard.push((event as CustomEvent).detail));
    dismissBanner(root);
    expect(fake.localStorage.map.size).toBe(0);
    expect(heard).toEqual([{ key: undefined }]);
  });

  it("hears same-page dismissals of the same key only", () => {
    const run = vi.fn();
    const stop = onDismissed("promo", run);
    fake.document.dispatchEvent(new CustomEvent(BANNER_EVENT, { detail: { key: "other" } }));
    expect(run).not.toHaveBeenCalled();
    fake.document.dispatchEvent(new CustomEvent(BANNER_EVENT, { detail: { key: "promo" } }));
    expect(run).toHaveBeenCalledTimes(1);
    stop();
    fake.document.dispatchEvent(new CustomEvent(BANNER_EVENT, { detail: { key: "promo" } }));
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("hears another tab's dismissal, and ignores a cleared key", () => {
    const run = vi.fn();
    onDismissed("promo", run);
    fake.dispatchEvent(storage("promo", null));
    expect(run).not.toHaveBeenCalled();
    fake.dispatchEvent(storage("other", "2026-01-01"));
    expect(run).not.toHaveBeenCalled();
    fake.dispatchEvent(storage("promo", "2026-01-01"));
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("does nothing without a window", () => {
    vi.unstubAllGlobals();
    expect(readDismissed("promo")).toBe(false);
    expect(onDismissed("promo", () => {})).toBeTypeOf("function");
  });
});

describe("consent reopen", () => {
  it("reopens only the banner with the same key", () => {
    const run = vi.fn();
    const stop = onConsentOpen("site", run);
    openConsent("other");
    expect(run).not.toHaveBeenCalled();
    openConsent("site");
    expect(run).toHaveBeenCalledTimes(1);
    stop();
    openConsent("site");
    expect(run).toHaveBeenCalledTimes(1);
    expect(CONSENT_OPEN_EVENT).toBe("consent:open");
  });
});
