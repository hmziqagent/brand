import { Window } from "happy-dom";
import { Script, runInNewContext } from "node:vm";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  analyticsPageKey,
  firebaseAnalyticsCode,
  firebaseAnalyticsEnabled,
  initFirebaseAnalytics,
  logAnalyticsEvent,
  resolveFirebaseConfig,
  sanitizeAnalyticsEvent,
  type AnalyticsEventMap,
  type BrandAnalyticsBridge,
  type FirebaseAnalyticsConfig,
  type FirebaseAnalyticsInput,
} from "../src/firebase-analytics";

const config: FirebaseAnalyticsConfig = {
  apiKey: "key",
  authDomain: "project.firebaseapp.com",
  projectId: "project",
  storageBucket: "project.firebasestorage.app",
  messagingSenderId: "1",
  appId: "1:1:web:1",
  measurementId: "G-TEST",
};

const minimal: FirebaseAnalyticsInput = {
  apiKey: "AIza-test-key",
  projectId: "my-project",
  appId: "1:123456789012:web:abcdef123456",
  measurementId: "G-ABC123XYZ",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("firebaseAnalyticsEnabled", () => {
  it("runs in production builds unless explicitly disabled, and stays off in dev unless enabled", () => {
    expect(firebaseAnalyticsEnabled(true)).toBe(true);
    expect(firebaseAnalyticsEnabled(false)).toBe(false);
    expect(firebaseAnalyticsEnabled(false, "true")).toBe(true);
    expect(firebaseAnalyticsEnabled(false, "false")).toBe(false);
    expect(firebaseAnalyticsEnabled(true, "false")).toBe(false);
    expect(firebaseAnalyticsEnabled(true, "true")).toBe(true);
  });
});

describe("resolveFirebaseConfig", () => {
  it("derives authDomain, storageBucket and messagingSenderId from the required fields", () => {
    expect(resolveFirebaseConfig(minimal, {})).toEqual({
      apiKey: "AIza-test-key",
      authDomain: "my-project.firebaseapp.com",
      projectId: "my-project",
      storageBucket: "my-project.firebasestorage.app",
      messagingSenderId: "123456789012",
      appId: "1:123456789012:web:abcdef123456",
      measurementId: "G-ABC123XYZ",
    });
  });

  it("keeps explicit authDomain, storageBucket and messagingSenderId", () => {
    expect(
      resolveFirebaseConfig(
        {
          ...minimal,
          authDomain: "custom.example.com",
          storageBucket: "custom.bucket",
          messagingSenderId: "999",
        },
        {},
      ),
    ).toMatchObject({
      authDomain: "custom.example.com",
      storageBucket: "custom.bucket",
      messagingSenderId: "999",
    });
  });

  it("returns null for a false input even when env is complete", () => {
    expect(
      resolveFirebaseConfig(false, {
        PUBLIC_FIREBASE_API_KEY: "AIza-env",
        PUBLIC_FIREBASE_PROJECT_ID: "env-project",
        PUBLIC_FIREBASE_APP_ID: "1:42:web:abc",
        PUBLIC_FIREBASE_MEASUREMENT_ID: "G-ENV123",
      }),
    ).toBeNull();
  });

  it("resolves from env alone when no input is given", () => {
    expect(
      resolveFirebaseConfig(undefined, {
        PUBLIC_FIREBASE_API_KEY: "AIza-env",
        PUBLIC_FIREBASE_PROJECT_ID: "env-project",
        PUBLIC_FIREBASE_APP_ID: "1:42:web:abc",
        PUBLIC_FIREBASE_MEASUREMENT_ID: "G-ENV123",
      }),
    ).toEqual({
      apiKey: "AIza-env",
      authDomain: "env-project.firebaseapp.com",
      projectId: "env-project",
      storageBucket: "env-project.firebasestorage.app",
      messagingSenderId: "42",
      appId: "1:42:web:abc",
      measurementId: "G-ENV123",
    });
  });

  it.each([
    ["apiKey", { projectId: "p", appId: "1:1:web:a", measurementId: "G-1" }],
    ["projectId", { apiKey: "k", appId: "1:1:web:a", measurementId: "G-1" }],
    ["appId", { apiKey: "k", projectId: "p", measurementId: "G-1" }],
    ["measurementId", { apiKey: "k", projectId: "p", appId: "1:1:web:a" }],
  ])("returns null when %s is missing", (_field, input) => {
    expect(resolveFirebaseConfig(input, {})).toBeNull();
  });

  it.each([
    ["apiKey YOUR_", { ...minimal, apiKey: "YOUR_API_KEY" }],
    ["apiKey REPLACE", { ...minimal, apiKey: "REPLACE_ME" }],
    ["apiKey example", { ...minimal, apiKey: "example-key" }],
    ["projectId YOUR_", { ...minimal, projectId: "YOUR_PROJECT" }],
    ["projectId example", { ...minimal, projectId: "example-project" }],
    ["appId REPLACE", { ...minimal, appId: "REPLACE_APP_ID" }],
    ["appId YOUR_", { ...minimal, appId: "YOUR_APP_ID" }],
    ["measurementId placeholder", { ...minimal, measurementId: "G-XXXXXXXXXX" }],
    ["measurementId example", { ...minimal, measurementId: "example-measurement" }],
  ])("returns null for placeholder %s", (_label, input) => {
    expect(resolveFirebaseConfig(input as FirebaseAnalyticsInput, {})).toBeNull();
  });

  it.each(["1:123:ios:abc", "not-an-app-id", "1::web:abc", "2:123:web:abc", "1:123:web:"])(
    "returns null for malformed appId %s",
    (appId) => {
      expect(resolveFirebaseConfig({ ...minimal, appId }, {})).toBeNull();
    },
  );

  it("overlays env per field with PUBLIC_ ahead of VITE_ ahead of input, treating empty as unset", () => {
    const resolved = resolveFirebaseConfig(minimal, {
      PUBLIC_FIREBASE_API_KEY: "public-key",
      VITE_FIREBASE_API_KEY: "vite-key",
      VITE_FIREBASE_PROJECT_ID: "vite-project",
      PUBLIC_FIREBASE_MEASUREMENT_ID: "",
      VITE_FIREBASE_MEASUREMENT_ID: "   ",
    });
    expect(resolved?.apiKey).toBe("public-key");
    expect(resolved?.projectId).toBe("vite-project");
    expect(resolved?.authDomain).toBe("vite-project.firebaseapp.com");
    expect(resolved?.measurementId).toBe("G-ABC123XYZ");
  });

  it("lets placeholders from env override a valid input and fail the resolve", () => {
    expect(resolveFirebaseConfig(minimal, { VITE_FIREBASE_API_KEY: "YOUR_SECRET_KEY" })).toBeNull();
  });

  it("trims whitespace from resolved fields", () => {
    const resolved = resolveFirebaseConfig(
      { ...minimal, apiKey: "  spaced-key  " },
      { PUBLIC_FIREBASE_PROJECT_ID: "  env-project  " },
    );
    expect(resolved?.apiKey).toBe("spaced-key");
    expect(resolved?.projectId).toBe("env-project");
  });

  it("keeps a boolean performance flag from input or env and omits it otherwise", () => {
    expect(resolveFirebaseConfig({ ...minimal, performance: true }, {})?.performance).toBe(true);
    expect(resolveFirebaseConfig(minimal, { PUBLIC_FIREBASE_PERFORMANCE: "false" })?.performance).toBe(false);
    expect(resolveFirebaseConfig(minimal, { VITE_FIREBASE_PERFORMANCE: "true" })?.performance).toBe(true);
    expect("performance" in (resolveFirebaseConfig(minimal, {}) ?? {})).toBe(false);
  });
});

describe("sanitizeAnalyticsEvent", () => {
  it("returns null for unknown events", () => {
    expect(sanitizeAnalyticsEvent("not_an_event", { slug: "a" })).toBeNull();
    expect(sanitizeAnalyticsEvent("", {})).toBeNull();
    expect(sanitizeAnalyticsEvent("Page_View", {})).toBeNull();
  });

  it("drops non-allowlisted params", () => {
    expect(
      sanitizeAnalyticsEvent("page_view", {
        page_path: "/docs",
        page_location: "https://example.com/docs",
        href: "https://example.com/docs?token=secret",
        search: "secret query",
        utm_term: "dropped",
        utm_source: "news",
      }),
    ).toEqual({
      page_path: "/docs",
      page_location: "https://example.com/docs",
      utm_source: "news",
    });
  });

  it("trims text params and caps them at 100 chars, dropping empty and non-string values", () => {
    expect(sanitizeAnalyticsEvent("page_view", { page_title: "  Hello  " })).toEqual({
      page_title: "Hello",
    });
    expect(sanitizeAnalyticsEvent("page_view", { page_title: "x".repeat(150) })?.page_title).toHaveLength(100);
    expect(sanitizeAnalyticsEvent("page_view", { page_title: "   " })).toEqual({});
    expect(sanitizeAnalyticsEvent("page_view", { page_title: 42 })).toEqual({});
    expect(sanitizeAnalyticsEvent("search", { surface: "docs", query_length: 3 })).toEqual({
      surface: "docs",
      query_length: 3,
    });
  });

  it("keeps utm_source, utm_medium and utm_campaign on page_view only", () => {
    expect(
      sanitizeAnalyticsEvent("page_view", {
        page_path: "/a",
        utm_source: "  src ",
        utm_medium: "cpc",
        utm_campaign: "launch",
      }),
    ).toEqual({ page_path: "/a", utm_source: "src", utm_medium: "cpc", utm_campaign: "launch" });
    expect(sanitizeAnalyticsEvent("post_view", { slug: "a", utm_source: "dropped" })).toEqual({ slug: "a" });
  });

  it("validates slug params against the slug pattern and drops failures", () => {
    expect(sanitizeAnalyticsEvent("post_view", { slug: "hello-world_1/x.y" })).toEqual({
      slug: "hello-world_1/x.y",
    });
    expect(sanitizeAnalyticsEvent("post_view", { slug: "a".repeat(100) })).toEqual({
      slug: "a".repeat(100),
    });
    for (const bad of ["../etc", "Hello", "-bad", "a b", "", "a".repeat(101), "under_score?no"]) {
      expect(sanitizeAnalyticsEvent("post_view", { slug: bad })).toEqual({});
    }
    expect(sanitizeAnalyticsEvent("post_view", { slug: "ok", topic: "  Web Dev  " })).toEqual({
      slug: "ok",
      topic: "Web Dev",
    });
  });

  it("strips query and hash from page_path and rejects non-path values", () => {
    expect(sanitizeAnalyticsEvent("page_view", { page_path: "/docs/guide?token=secret#frag" })).toEqual({
      page_path: "/docs/guide",
    });
    expect(sanitizeAnalyticsEvent("page_view", { page_path: "/" })).toEqual({ page_path: "/" });
    for (const bad of ["docs", "//evil.com/x", "https://evil.com/x", "/has space", ""]) {
      expect(sanitizeAnalyticsEvent("page_view", { page_path: bad })).toEqual({});
    }
  });

  it("strips query and hash from page_location and rejects relative or non-http values", () => {
    expect(
      sanitizeAnalyticsEvent("page_view", {
        page_location: "https://example.com/docs?x=1#frag",
      }),
    ).toEqual({ page_location: "https://example.com/docs" });
    for (const bad of ["/docs", "javascript:alert(1)", "example.com/docs", ""]) {
      expect(sanitizeAnalyticsEvent("page_view", { page_location: bad })).toEqual({});
    }
  });

  it("clamps and truncates numeric params and drops non-numeric values", () => {
    expect(
      sanitizeAnalyticsEvent("search", {
        surface: "docs",
        result_count: 3.9,
        query_length: 12.7,
      }),
    ).toEqual({ surface: "docs", result_count: 3, query_length: 12 });
    expect(sanitizeAnalyticsEvent("search", { surface: "docs", result_count: -5, query_length: 500 })).toEqual({
      surface: "docs",
      result_count: 0,
      query_length: 200,
    });
    expect(sanitizeAnalyticsEvent("search", { surface: "docs", result_count: 99999 })).toEqual({
      surface: "docs",
      result_count: 10000,
    });
    expect(sanitizeAnalyticsEvent("search", { surface: "docs", result_count: "42", query_length: "7" })).toEqual({
      surface: "docs",
      result_count: 42,
      query_length: 7,
    });
    expect(
      sanitizeAnalyticsEvent("search", {
        surface: "docs",
        result_count: "lots",
        query_length: Number.NaN,
      }),
    ).toEqual({ surface: "docs" });
    expect(sanitizeAnalyticsEvent("search", { surface: "docs", result_count: Infinity })).toEqual({ surface: "docs" });
  });

  it("validates locale params strictly", () => {
    expect(
      sanitizeAnalyticsEvent("search", { surface: "docs", result_count: 1, query_length: 1, locale: "en" }),
    ).toMatchObject({ locale: "en" });
    expect(
      sanitizeAnalyticsEvent("search", { surface: "docs", result_count: 1, query_length: 1, locale: "en-US" }),
    ).toMatchObject({ locale: "en-US" });
    for (const bad of ["en_US", "EN", "eng", "en-us", "e1", ""]) {
      expect(sanitizeAnalyticsEvent("locale_change", { to_locale: bad })).toEqual({});
    }
    expect(sanitizeAnalyticsEvent("locale_change", { from_locale: "sr", to_locale: "de-DE" })).toEqual({
      from_locale: "sr",
      to_locale: "de-DE",
    });
  });

  it("coerces install_copy manager to other outside bun, npm and cargo", () => {
    expect(sanitizeAnalyticsEvent("install_copy", { manager: "bun" })).toEqual({ manager: "bun" });
    expect(sanitizeAnalyticsEvent("install_copy", { manager: "cargo", pkg: "@scope/pkg" })).toEqual({
      manager: "cargo",
      pkg: "@scope/pkg",
    });
    expect(sanitizeAnalyticsEvent("install_copy", { manager: "pnpm" })).toEqual({
      manager: "other",
    });
    expect(sanitizeAnalyticsEvent("install_copy", { manager: "BUN" })).toEqual({ manager: "other" });
    expect(sanitizeAnalyticsEvent("install_copy", {})).toEqual({ manager: "other" });
    expect(sanitizeAnalyticsEvent("install_copy", { manager: 3 })).toEqual({ manager: "other" });
    expect(sanitizeAnalyticsEvent("manager_change", { manager: "pnpm" })).toEqual({
      manager: "pnpm",
    });
  });

  it("validates theme_change enums", () => {
    expect(sanitizeAnalyticsEvent("theme_change", { mode: "system", resolved: "dark" })).toEqual({
      mode: "system",
      resolved: "dark",
    });
    expect(sanitizeAnalyticsEvent("theme_change", { mode: "blue", resolved: "auto" })).toEqual({});
    expect(sanitizeAnalyticsEvent("theme_change", { mode: "light", resolved: "system" })).toEqual({
      mode: "light",
    });
  });

  it("keeps boolean helpful and converts explicit true/false strings only", () => {
    expect(sanitizeAnalyticsEvent("feedback", { helpful: true, page_path: "/docs" })).toEqual({
      helpful: true,
      page_path: "/docs",
    });
    expect(sanitizeAnalyticsEvent("feedback", { helpful: "false", page_path: "/docs" })).toEqual({
      helpful: false,
      page_path: "/docs",
    });
    expect(sanitizeAnalyticsEvent("feedback", { helpful: "yes" })).toEqual({});
    expect(sanitizeAnalyticsEvent("feedback", { helpful: 1 })).toEqual({});
  });

  it("applies slug rules to surface, domain, network, section and item but text rules elsewhere", () => {
    expect(sanitizeAnalyticsEvent("outbound_click", { network: "github", domain: "github.com" })).toEqual({
      network: "github",
      domain: "github.com",
    });
    expect(sanitizeAnalyticsEvent("outbound_click", { network: "Git Hub", domain: "GitHub.com" })).toEqual({});
    expect(sanitizeAnalyticsEvent("toc_click", { section: "getting-started", page_path: "/docs" })).toEqual({
      section: "getting-started",
      page_path: "/docs",
    });
    expect(sanitizeAnalyticsEvent("toc_click", { section: "Section 1", page_path: "/docs" })).toEqual({
      page_path: "/docs",
    });
    expect(sanitizeAnalyticsEvent("accordion_open", { item: "faq-1" })).toEqual({ item: "faq-1" });
    expect(sanitizeAnalyticsEvent("accordion_open", { item: "FAQ 1" })).toEqual({});
    expect(sanitizeAnalyticsEvent("code_copy", { lang: "c++" })).toEqual({ lang: "c++" });
    expect(sanitizeAnalyticsEvent("download_click", { asset: "MyApp-1.0.zip", platform: "macOS" })).toEqual({
      asset: "MyApp-1.0.zip",
      platform: "macOS",
    });
    expect(sanitizeAnalyticsEvent("share", { method: "copy link", page_path: "/docs" })).toEqual({
      method: "copy link",
      page_path: "/docs",
    });
    expect(sanitizeAnalyticsEvent("search_result_click", { surface: "Docs Search", page_path: "/a" })).toEqual({
      page_path: "/a",
    });
  });

  it("treats missing or non-object params as empty while still coercing install_copy manager", () => {
    expect(sanitizeAnalyticsEvent("page_view")).toEqual({});
    expect(sanitizeAnalyticsEvent("page_view", null)).toEqual({});
    expect(sanitizeAnalyticsEvent("page_view", [] as unknown as Record<string, unknown>)).toEqual({});
    expect(sanitizeAnalyticsEvent("install_copy", null)).toEqual({ manager: "other" });
  });
});

describe("analyticsPageKey", () => {
  it.each([
    ["https://example.com/docs/guide/?q=1#frag", "/docs/guide"],
    ["https://example.com/docs/guide", "/docs/guide"],
    ["/docs/guide/", "/docs/guide"],
    ["/docs/guide///", "/docs/guide"],
    ["/", "/"],
    ["https://example.com", "/"],
    ["", "/"],
    ["#section", "/"],
    ["?query=1", "/"],
    ["docs/guide", "/docs/guide"],
    ["//example.com/a/b/?x=1", "/a/b"],
    ["/Docs/Guide/", "/Docs/Guide"],
    ["/assets/app.zip?dl=1", "/assets/app.zip"],
  ])("normalizes %s to %s", (href, expected) => {
    expect(analyticsPageKey(href)).toBe(expected);
  });

  it("dedupes trailing slash, query and hash variants of the same page", () => {
    const key = analyticsPageKey("/docs/guide");
    expect(analyticsPageKey("/docs/guide/")).toBe(key);
    expect(analyticsPageKey("https://example.com/docs/guide?x=1#y")).toBe(key);
    expect(analyticsPageKey("/docs/other")).not.toBe(key);
  });
});

describe("logAnalyticsEvent", () => {
  function stubBridge() {
    const win = new EventTarget() as EventTarget & { __brandAnalytics?: BrandAnalyticsBridge };
    const doc = new EventTarget();
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", doc);
    return { win, doc };
  }

  function bridgeOf(win: EventTarget & { __brandAnalytics?: BrandAnalyticsBridge }) {
    if (!win.__brandAnalytics) throw new Error("Missing analytics bridge");
    return win.__brandAnalytics;
  }

  it("is a no-op without window and never throws", () => {
    expect(() => logAnalyticsEvent("post_view", { slug: "hello" })).not.toThrow();
    expect(typeof window).toBe("undefined");
  });

  it("queues sanitized entries on the window singleton and dispatches the bridge event", () => {
    const { win, doc } = stubBridge();
    const heard: unknown[] = [];
    doc.addEventListener("brand:analytics", (event) => {
      heard.push((event as CustomEvent).detail);
    });
    logAnalyticsEvent("post_view", { slug: "hello-world", topic: "News" });
    expect(bridgeOf(win).queue).toEqual([{ name: "post_view", params: { slug: "hello-world", topic: "News" } }]);
    expect(heard).toEqual([{ name: "post_view", params: { slug: "hello-world", topic: "News" } }]);
    const detail = heard[0] as Record<string, unknown>;
    expect(Object.keys(detail).sort()).toEqual(["name", "params"]);
  });

  it("drops non-allowlisted params before queueing", () => {
    const { win } = stubBridge();
    logAnalyticsEvent("page_view", {
      page_path: "/docs?token=secret",
      page_location: "https://example.com/docs?token=secret",
      href: "https://example.com/docs?token=secret",
    } as unknown as AnalyticsEventMap["page_view"]);
    expect(bridgeOf(win).queue).toEqual([
      {
        name: "page_view",
        params: { page_path: "/docs", page_location: "https://example.com/docs" },
      },
    ]);
  });

  it("preserves a pre-existing singleton queue", () => {
    const { win } = stubBridge();
    win.__brandAnalytics = { queue: [{ name: "post_view", params: { slug: "old" } }] };
    logAnalyticsEvent("post_view", { slug: "new" });
    expect(bridgeOf(win).queue.map((entry) => entry.params.slug)).toEqual(["old", "new"]);
  });

  it("caps the queue at 100 entries dropping the oldest", () => {
    const { win } = stubBridge();
    for (let i = 0; i < 105; i++) {
      logAnalyticsEvent("post_view", { slug: `post-${i}` });
    }
    const queue = bridgeOf(win).queue;
    expect(queue).toHaveLength(100);
    expect(queue[0]?.params.slug).toBe("post-5");
    expect(queue[99]?.params.slug).toBe("post-104");
  });

  it("still queues when dispatching the bridge event throws", () => {
    const { win } = stubBridge();
    vi.stubGlobal("document", {
      dispatchEvent() {
        throw new Error("dispatch failed");
      },
    });
    expect(() => logAnalyticsEvent("post_view", { slug: "held" })).not.toThrow();
    expect(bridgeOf(win).queue).toEqual([{ name: "post_view", params: { slug: "held" } }]);
  });
});

describe("firebaseAnalyticsCode", () => {
  it("builds an idle-loaded analytics module with manual page views", () => {
    const code = firebaseAnalyticsCode(config, "12.0.0");
    expect(code).toContain("https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js");
    expect(code).toContain("https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js");
    expect(code).toContain("G-TEST");
    expect(code).toContain("send_page_view: false");
    expect(code).toContain("requestIdleCallback");
    expect(code).toContain('"page_view"');
  });

  it("defaults to firebasejs 13.5.1 and accepts a version through options", () => {
    expect(firebaseAnalyticsCode(config)).toContain("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js");
    expect(firebaseAnalyticsCode(config, { version: "9.9.9" })).toContain(
      "https://www.gstatic.com/firebasejs/9.9.9/firebase-analytics.js",
    );
  });

  it("imports only app and analytics, never auth, firestore or performance modules", () => {
    const code = firebaseAnalyticsCode(config, { performance: true });
    expect(code).not.toContain("firebase-auth");
    expect(code).not.toContain("firestore");
    expect(code).not.toContain("firebase-performance");
    expect(code).not.toContain("getAuth");
    expect(code).not.toContain("getFirestore");
  });

  it("embeds the sanitizer and bridge runtime without a script breakout from config values", () => {
    const hostile = { ...config, apiKey: "</script><script>alert(1)</script>" };
    const code = firebaseAnalyticsCode(hostile);
    expect(code).not.toContain("</script>");
    expect(code).toContain("\\u003c/script>");
    expect(code).toContain("query_length");
    expect(code).toContain("10000");
    expect(code).toContain("__brandAnalytics");
    expect(code).toContain("brand:analytics");
    expect(() => new Script(code)).not.toThrow();
  });

  it("embeds navigation, theme, locale, toc, download, outbound and install instrumentation", () => {
    const code = firebaseAnalyticsCode(config);
    for (const marker of [
      "pushState",
      "popstate",
      "astro:page-load",
      "astro:after-swap",
      "brand:theme-change",
      "brand:copied",
      "data-analytics",
      "locale-switcher-item",
      "install-block",
      "outbound_click",
      "download_click",
      "toc_click",
      "locale_change",
      "install_copy",
      "theme_change",
    ]) {
      expect(code).toContain(marker);
    }
  });

  it("executes far enough to install the started bridge without loading firebase before idle", () => {
    const code = firebaseAnalyticsCode(config);
    const fakeWindow: Record<string, unknown> = {
      requestIdleCallback: () => {},
      addEventListener: () => {},
    };
    runInNewContext(code, {
      window: fakeWindow,
      document: { addEventListener: () => {} },
    });
    const bridge = fakeWindow.__brandAnalytics as BrandAnalyticsBridge;
    expect(bridge.queue).toEqual([]);
    expect(bridge.started).toBe(true);
    runInNewContext(code, {
      window: fakeWindow,
      document: { addEventListener: () => {} },
    });
    expect(bridge.queue).toEqual([]);
  });
});

describe("initFirebaseAnalytics auto-instrumentation", () => {
  it("queues page_view and delegated clicks while firebase is unavailable", async () => {
    const win = new Window({ url: "https://example.com/docs" });
    const doc = win.document;
    doc.write(
      `<!doctype html><html><head><title>Docs</title></head><body>
        <button id="explicit" data-analytics="search" data-analytics-surface="docs" data-analytics-result-count="5" data-analytics-query-length="3"></button>
        <div data-slot="toc"><a id="toc-link" href="#getting-started">toc</a></div>
        <details data-slot="locale-switcher" data-locale="en"><a id="locale-link" href="/de/docs" hreflang="de" lang="de" data-slot="locale-switcher-item">Deutsch</a></details>
        <a id="download-link" href="https://example.com/files/app-1.2.zip" download>download</a>
        <a id="external-link" href="https://github.com/hmziqrs/brand/releases">github</a>
        <div data-slot="install-block" data-analytics-pkg="@scope/pkg">
          <div data-slot="segmented" data-value="bun">
            <button type="button" data-value="bun" aria-pressed="true"></button>
            <button type="button" data-value="npm" aria-pressed="false"></button>
          </div>
          <button id="copy-button" type="button">copy</button>
        </div>
      </body></html>`,
    );
    const fakeWindow = win as unknown as {
      __brandAnalytics?: BrandAnalyticsBridge;
      requestIdleCallback: (callback: () => void) => number;
    };
    fakeWindow.requestIdleCallback = (callback) => {
      callback();
      return 1;
    };
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", doc);
    initFirebaseAnalytics(config);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const bridge = fakeWindow.__brandAnalytics;
    if (!bridge) throw new Error("Missing analytics bridge");
    expect(bridge.queue).toContainEqual({
      name: "page_view",
      params: {
        page_title: "Docs",
        page_path: "/docs",
        page_location: "https://example.com/docs",
      },
    });
    const click = (id: string) => {
      const element = doc.querySelector(id);
      if (!element) throw new Error("Missing element " + id);
      element.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true }));
    };
    click("#explicit");
    click("#toc-link");
    click("#locale-link");
    click("#download-link");
    click("#external-link");
    doc.dispatchEvent(new win.CustomEvent("brand:theme-change", { detail: { mode: "dark", resolved: "dark" } }));
    doc.dispatchEvent(new win.CustomEvent("brand:theme-change", { detail: { mode: "light", resolved: "light" } }));
    const copyButton = doc.querySelector("#copy-button");
    if (!copyButton) throw new Error("Missing copy button");
    copyButton.dispatchEvent(
      new win.CustomEvent("brand:copied", { bubbles: true, detail: { text: "bun add @scope/pkg" } }),
    );
    expect(bridge.queue).toContainEqual({
      name: "search",
      params: { surface: "docs", result_count: 5, query_length: 3 },
    });
    expect(bridge.queue).toContainEqual({
      name: "toc_click",
      params: { section: "getting-started", page_path: "/docs" },
    });
    expect(bridge.queue).toContainEqual({
      name: "locale_change",
      params: { to_locale: "de", from_locale: "en" },
    });
    expect(bridge.queue).toContainEqual({
      name: "download_click",
      params: { asset: "app-1.2.zip" },
    });
    expect(bridge.queue).toContainEqual({
      name: "outbound_click",
      params: { network: "github", domain: "github.com" },
    });
    expect(bridge.queue.filter((entry) => entry.name === "theme_change")).toEqual([
      { name: "theme_change", params: { mode: "light", resolved: "light" } },
    ]);
    expect(bridge.queue).toContainEqual({
      name: "install_copy",
      params: { manager: "bun", pkg: "@scope/pkg" },
    });
  });
});
describe("initFirebaseAnalytics", () => {
  it("is a no-op on the server and never throws", () => {
    expect(() => initFirebaseAnalytics(config)).not.toThrow();
    expect(typeof window).toBe("undefined");
  });
});
