import { onPage } from "./page.ts";
import type { ResolvedTheme, ThemeMode } from "./theme.ts";

export type FirebaseAnalyticsConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
  performance?: boolean;
};

export type FirebaseAnalyticsInput = Partial<FirebaseAnalyticsConfig> | false;

export type FirebaseAnalyticsEnv = Record<string, string | undefined>;

export type FirebaseAnalyticsCodeOptions = {
  version?: string;
  performance?: boolean;
  consent?: boolean;
};

export type AnalyticsParamValue = string | number | boolean;

export interface AnalyticsEventMap {
  page_view: {
    page_title?: string;
    page_path: string;
    page_location: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
  post_view: { slug: string; topic?: string };
  search: { surface: string; result_count: number; query_length: number; locale?: string };
  search_result_click: { surface: string; page_path: string };
  install_copy: { manager: string; pkg?: string };
  manager_change: { manager: string };
  download_click: { asset: string; platform?: string };
  outbound_click: { network: string; domain?: string };
  share: { method: string; page_path: string };
  theme_change: { mode: ThemeMode; resolved: ResolvedTheme };
  locale_change: { from_locale?: string; to_locale: string };
  feedback: { helpful: boolean; page_path: string };
  toc_click: { section: string; page_path: string };
  code_copy: { lang?: string };
  accordion_open: { item: string };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;

export type AnalyticsQueueEntry = {
  name: AnalyticsEventName;
  params: Record<string, AnalyticsParamValue>;
};

export type BrandAnalyticsBridge = {
  queue: AnalyticsQueueEntry[];
  started?: boolean;
};

export type BrandAnalyticsEventDetail = {
  name: AnalyticsEventName;
  params: Record<string, AnalyticsParamValue>;
};

type FirebaseAnalyticsHandle = {
  analytics: unknown;
  logEvent: (analytics: unknown, name: string, params: Record<string, AnalyticsParamValue>) => void;
};

type FirebaseAppModule = {
  initializeApp: (config: Record<string, string>) => unknown;
};

type FirebaseAnalyticsModule = {
  isSupported: () => Promise<boolean>;
  initializeAnalytics: (app: unknown, options: unknown) => unknown;
  logEvent: FirebaseAnalyticsHandle["logEvent"];
};

type FirebaseAnalyticsRuntimePayload = {
  config: Record<string, string>;
  version: string;
  appUrl?: string;
  analyticsUrl?: string;
  consent?: boolean;
};

type AnalyticsRuntimeContext = {
  config: Record<string, string>;
  version: string;
  appUrl: string;
  analyticsUrl: string;
  queue: AnalyticsQueueEntry[];
  firebase: FirebaseAnalyticsHandle | null;
  loading: Promise<void> | null;
  lastPageKey: string | null;
  pageTimer: number | null;
  themeSeen: boolean;
  consent: boolean;
  consentGranted: boolean;
  consentWaiting: boolean;
};

const FIREBASE_CONFIG_FIELDS = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId",
  "measurementId",
] as const;

export function firebaseAnalyticsEnabled(prod: boolean, flag?: string): boolean {
  return flag === undefined ? prod : flag === "true";
}

function trimmedString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function isPlaceholderValue(value: string): boolean {
  const upper = value.toUpperCase();
  return (
    upper.startsWith("YOUR_") ||
    upper.startsWith("YOUR-") ||
    upper.startsWith("REPLACE") ||
    upper.startsWith("EXAMPLE") ||
    /^G-X+$/i.test(value)
  );
}

function pickFirebaseField(
  env: FirebaseAnalyticsEnv,
  input: Partial<FirebaseAnalyticsConfig>,
  field: keyof FirebaseAnalyticsConfig,
  envName: string,
): string | undefined {
  const fromPublic = trimmedString(env[`PUBLIC_FIREBASE_${envName}`]);
  if (fromPublic !== undefined) return fromPublic;
  const fromVite = trimmedString(env[`VITE_FIREBASE_${envName}`]);
  if (fromVite !== undefined) return fromVite;
  return trimmedString(input[field]);
}

function firebaseRequiredFields(
  env: FirebaseAnalyticsEnv,
  input: Partial<FirebaseAnalyticsConfig>,
): { apiKey: string; projectId: string; appId: string; measurementId: string } | null {
  const apiKey = pickFirebaseField(env, input, "apiKey", "API_KEY");
  const projectId = pickFirebaseField(env, input, "projectId", "PROJECT_ID");
  const appId = pickFirebaseField(env, input, "appId", "APP_ID");
  const measurementId = pickFirebaseField(env, input, "measurementId", "MEASUREMENT_ID");
  if (!apiKey || isPlaceholderValue(apiKey)) return null;
  if (!projectId || isPlaceholderValue(projectId)) return null;
  if (!appId || isPlaceholderValue(appId)) return null;
  if (!measurementId || isPlaceholderValue(measurementId)) return null;
  return { apiKey, projectId, appId, measurementId };
}

function derivedFirebaseField(picked: string | undefined, derived: string): string {
  return picked && !isPlaceholderValue(picked) ? picked : derived;
}

function firebasePerformanceFlag(
  env: FirebaseAnalyticsEnv,
  input: Partial<FirebaseAnalyticsConfig>,
): boolean | undefined {
  const envValue = trimmedString(env.PUBLIC_FIREBASE_PERFORMANCE) ?? trimmedString(env.VITE_FIREBASE_PERFORMANCE);
  if (envValue !== undefined) return envValue === "true";
  return typeof input.performance === "boolean" ? input.performance : undefined;
}

export function resolveFirebaseConfig(
  input?: FirebaseAnalyticsInput | null,
  env?: FirebaseAnalyticsEnv,
): FirebaseAnalyticsConfig | null {
  if (input === false) return null;
  const sourceEnv: FirebaseAnalyticsEnv = env ?? (typeof process !== "undefined" ? process.env : {});
  const source: Partial<FirebaseAnalyticsConfig> = input ?? {};
  const required = firebaseRequiredFields(sourceEnv, source);
  if (!required) return null;
  const appMatch = /^1:([^:\s]+):web:([A-Za-z0-9]+)$/.exec(required.appId);
  const senderFromApp = appMatch?.[1];
  if (!senderFromApp) return null;
  const resolved: FirebaseAnalyticsConfig = {
    apiKey: required.apiKey,
    authDomain: derivedFirebaseField(
      pickFirebaseField(sourceEnv, source, "authDomain", "AUTH_DOMAIN"),
      `${required.projectId}.firebaseapp.com`,
    ),
    projectId: required.projectId,
    storageBucket: derivedFirebaseField(
      pickFirebaseField(sourceEnv, source, "storageBucket", "STORAGE_BUCKET"),
      `${required.projectId}.firebasestorage.app`,
    ),
    messagingSenderId: derivedFirebaseField(
      pickFirebaseField(sourceEnv, source, "messagingSenderId", "MESSAGING_SENDER_ID"),
      senderFromApp,
    ),
    appId: required.appId,
    measurementId: required.measurementId,
  };
  const performance = firebasePerformanceFlag(sourceEnv, source);
  if (performance !== undefined) resolved.performance = performance;
  return resolved;
}

function analyticsTextValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  var trimmed = value.trim().slice(0, 100);
  return trimmed === "" ? null : trimmed;
}

function analyticsSlugValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  var trimmed = value.trim();
  return /^[a-z0-9][a-z0-9_\-./]{0,99}$/.test(trimmed) ? trimmed : null;
}

function analyticsPathValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  var bare = value.trim().split(/[?#]/)[0] ?? "";
  if (bare === "" || bare.charAt(0) !== "/" || bare.indexOf("//") === 0 || /\s/.test(bare)) {
    return null;
  }
  return bare.slice(0, 100);
}

function analyticsLocationValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  var bare = value.trim().split(/[?#]/)[0] ?? "";
  if (!/^https?:\/\/[^\s/?#]+(\/[^\s?#]*)?$/.test(bare)) return null;
  return bare.slice(0, 100);
}

function analyticsIntValue(value: unknown, max: number): number | null {
  var num: number | null = null;
  if (typeof value === "number") num = value;
  else if (typeof value === "string" && value.trim() !== "") num = Number(value.trim());
  if (num === null || !Number.isFinite(num)) return null;
  return Math.max(0, Math.min(max, Math.trunc(num)));
}

function analyticsBoolValue(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    var lowered = value.trim().toLowerCase();
    if (lowered === "true") return true;
    if (lowered === "false") return false;
  }
  return null;
}

function analyticsLocaleValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  var trimmed = value.trim();
  return /^[a-z]{2}(-[A-Z]{2})?$/.test(trimmed) ? trimmed : null;
}

function analyticsEventSpecs(): Record<string, Record<string, string>> {
  return {
    page_view: {
      page_title: "text",
      page_path: "path",
      page_location: "location",
      utm_source: "text",
      utm_medium: "text",
      utm_campaign: "text",
    },
    post_view: { slug: "slug", topic: "text" },
    search: { surface: "slug", result_count: "int10000", query_length: "int200", locale: "locale" },
    search_result_click: { surface: "slug", page_path: "path" },
    install_copy: { manager: "manager", pkg: "text" },
    manager_change: { manager: "text" },
    download_click: { asset: "text", platform: "text" },
    outbound_click: { network: "slug", domain: "slug" },
    share: { method: "text", page_path: "path" },
    theme_change: { mode: "mode", resolved: "resolved" },
    locale_change: { from_locale: "locale", to_locale: "locale" },
    feedback: { helpful: "bool", page_path: "path" },
    toc_click: { section: "slug", page_path: "path" },
    code_copy: { lang: "text" },
    accordion_open: { item: "slug" },
  };
}

function analyticsCleanValue(kind: string, raw: unknown): AnalyticsParamValue | null {
  var handlers: Record<string, (value: unknown) => AnalyticsParamValue | null> = {
    text: analyticsTextValue,
    slug: analyticsSlugValue,
    path: analyticsPathValue,
    location: analyticsLocationValue,
    int10000: function (value) {
      return analyticsIntValue(value, 10000);
    },
    int200: function (value) {
      return analyticsIntValue(value, 200);
    },
    bool: analyticsBoolValue,
    locale: analyticsLocaleValue,
    mode: function (value) {
      var text = analyticsTextValue(value);
      return text === "dark" || text === "light" || text === "system" ? text : null;
    },
    resolved: function (value) {
      var text = analyticsTextValue(value);
      return text === "dark" || text === "light" ? text : null;
    },
    manager: function (value) {
      var manager = typeof value === "string" ? value.trim() : "";
      return manager === "bun" || manager === "npm" || manager === "cargo" ? manager : "other";
    },
  };
  var handler = handlers[kind];
  return handler ? handler(raw) : null;
}

export function sanitizeAnalyticsEvent(
  name: string,
  params?: Record<string, unknown> | null,
): Record<string, AnalyticsParamValue> | null {
  var spec = analyticsEventSpecs()[name];
  if (!spec) return null;
  var source: Record<string, unknown> = params && typeof params === "object" && !Array.isArray(params) ? params : {};
  var out: Record<string, AnalyticsParamValue> = {};
  for (var key in spec) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
    var cleaned = analyticsCleanValue(spec[key] ?? "", source[key]);
    if (cleaned !== null) out[key] = cleaned;
  }
  if (name === "install_copy" && !Object.prototype.hasOwnProperty.call(out, "manager")) {
    out.manager = "other";
  }
  return out;
}

export function analyticsPageKey(href: string): string {
  var raw = typeof href === "string" ? href.trim() : "";
  var path = raw;
  var isAbsolute = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) || raw.indexOf("//") === 0;
  if (isAbsolute) {
    try {
      path = new URL(raw.indexOf("//") === 0 ? "https:" + raw : raw).pathname;
    } catch (_error) {
      path = raw.split(/[?#]/)[0] ?? "";
    }
  } else {
    path = raw.split(/[?#]/)[0] ?? "";
  }
  if (path === "") return "/";
  if (path.charAt(0) !== "/") path = "/" + path;
  if (path.length > 1) path = path.replace(/\/+$/, "") || "/";
  return path;
}

function analyticsFirstText(...values: unknown[]): string {
  for (var i = 0; i < values.length; i++) {
    var value = values[i];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
  }
  return "";
}

function classifyOutboundNetwork(hostname: string): string {
  var host = (typeof hostname === "string" ? hostname : "").trim().toLowerCase();
  if (host === "github.com" || host.slice(-11) === ".github.com") return "github";
  if (
    host === "npmjs.org" ||
    host.slice(-10) === ".npmjs.org" ||
    host === "npmjs.com" ||
    host.slice(-10) === ".npmjs.com"
  ) {
    return "npm";
  }
  if (host === "crates.io" || host.slice(-10) === ".crates.io") return "crates";
  if (host === "x.com" || host.slice(-6) === ".x.com" || host === "twitter.com" || host.slice(-12) === ".twitter.com") {
    return "x";
  }
  return "other";
}

function analyticsExplicitParams(element: Element): Record<string, string> {
  var out: Record<string, string> = {};
  var attrs = element.attributes;
  for (var i = 0; i < attrs.length; i++) {
    var attr = attrs[i];
    if (!attr) continue;
    if (attr.name.indexOf("data-analytics-") !== 0) continue;
    var key = attr.name.slice("data-analytics-".length).replace(/-/g, "_");
    if (key !== "") out[key] = attr.value;
  }
  return out;
}

function analyticsDownloadAsset(anchor: HTMLAnchorElement): string {
  var downloadName = (anchor.getAttribute("download") ?? "").trim();
  var named = downloadName.split(/[?#]/)[0] ?? "";
  var pathPart = named;
  if (pathPart === "") {
    try {
      pathPart = new URL(anchor.href).pathname;
    } catch (_error) {
      pathPart = (anchor.getAttribute("href") ?? "").split(/[?#]/)[0] ?? "";
    }
  }
  var segments = pathPart.split("/").filter(function (part) {
    return part !== "";
  });
  var segment = segments.length > 0 ? (segments[segments.length - 1] ?? "") : pathPart;
  try {
    segment = decodeURIComponent(segment);
  } catch (_error) {}
  return segment;
}

function analyticsLocaleParams(anchor: HTMLAnchorElement): Record<string, string> | null {
  function normalize(value: string): string {
    var parts = value.trim().replace(/_/g, "-").toLowerCase().split("-");
    var lang = parts[0] ?? "";
    if (lang === "") return "";
    var region = parts[1] ?? "";
    if (/^[a-z]{2}$/.test(region)) return lang + "-" + region.toUpperCase();
    return lang;
  }
  var to = normalize(analyticsFirstText(anchor.getAttribute("hreflang"), anchor.lang));
  if (to === "") return null;
  var switcher = anchor.closest("[data-slot='locale-switcher']");
  var fromRaw = analyticsFirstText(
    switcher ? switcher.getAttribute("data-locale") : null,
    document.documentElement.lang,
  );
  var from = normalize(fromRaw);
  if (from !== "" && from === to) return null;
  var out: Record<string, string> = { to_locale: to };
  if (from !== "") out.from_locale = from;
  return out;
}

function analyticsTocSection(anchor: HTMLAnchorElement): string {
  var hash = "";
  try {
    hash = new URL(anchor.href).hash;
  } catch (_error) {
    hash = anchor.getAttribute("href") ?? "";
  }
  if (hash.charAt(0) === "#") hash = hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch (_error) {}
  return hash;
}

function analyticsAnchorClick(
  anchor: HTMLAnchorElement,
  enqueue: (name: string, params: Record<string, unknown>) => void,
  classify: (hostname: string) => string,
): void {
  if (anchor.closest("[data-slot='toc']")) {
    var section = analyticsTocSection(anchor);
    if (section !== "") {
      enqueue("toc_click", { section: section, page_path: window.location.pathname });
    }
    return;
  }
  if (anchor.closest("[data-slot='locale-switcher-item']")) {
    var localeParams = analyticsLocaleParams(anchor);
    if (localeParams) enqueue("locale_change", localeParams);
    return;
  }
  if (anchor.hasAttribute("download")) {
    enqueue("download_click", { asset: analyticsDownloadAsset(anchor) });
    return;
  }
  var url: URL | null = null;
  try {
    url = new URL(anchor.href);
  } catch (_error) {}
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) return;
  if (url.host === window.location.host) return;
  enqueue("outbound_click", { network: classify(url.hostname), domain: url.hostname });
}

function analyticsClickEvent(
  event: Event,
  enqueue: (name: string, params: Record<string, unknown>) => void,
  classify: (hostname: string) => string,
): void {
  var target = event.target as (Node & { parentElement?: Element | null }) | null;
  var element: Element | null = null;
  if (target && target.nodeType === 1) element = target as Element;
  else if (target && target.parentElement) element = target.parentElement;
  if (!element || typeof element.closest !== "function") return;
  var explicit = element.closest("[data-analytics]");
  if (explicit) {
    enqueue(explicit.getAttribute("data-analytics") ?? "", analyticsExplicitParams(explicit));
    return;
  }
  var anchor = element.closest("a");
  if (!anchor) return;
  analyticsAnchorClick(anchor, enqueue, classify);
}

function analyticsAttr(element: Element | null, name: string): string {
  return element ? (element.getAttribute(name) ?? "").trim() : "";
}

function analyticsSegmentedManager(segmented: Element): string {
  var direct = analyticsFirstText(
    analyticsAttr(segmented, "data-analytics-manager"),
    analyticsAttr(segmented, "data-value"),
  );
  if (direct !== "") return direct;
  var pressed = segmented.querySelector("[aria-pressed='true']");
  if (!pressed) return "";
  return analyticsFirstText(analyticsAttr(pressed, "data-value"), pressed.textContent);
}

function installBlockInfo(root: Element, source: Element | null): { manager: string; pkg?: string } {
  var manager = analyticsFirstText(
    analyticsAttr(source, "data-analytics-manager"),
    analyticsAttr(root, "data-analytics-manager"),
  );
  if (manager === "") {
    var segmented = root.querySelector("[data-slot='segmented']");
    if (segmented) manager = analyticsSegmentedManager(segmented);
  }
  var pkg = analyticsFirstText(analyticsAttr(source, "data-analytics-pkg"), analyticsAttr(root, "data-analytics-pkg"));
  var info: { manager: string; pkg?: string } = { manager: manager === "" ? "other" : manager };
  if (pkg !== "") info.pkg = pkg;
  return info;
}

function analyticsHasLaterPageView(queue: AnalyticsQueueEntry[], index: number): boolean {
  for (var i = index + 1; i < queue.length; i++) {
    var entry = queue[i];
    if (entry && entry.name === "page_view") return true;
  }
  return false;
}

function analyticsEnqueue(ctx: AnalyticsRuntimeContext, name: string, params: Record<string, unknown>): void {
  var clean = sanitizeAnalyticsEvent(name, params);
  if (!clean) return;
  ctx.queue.push({ name: name as AnalyticsEventName, params: clean });
  while (ctx.queue.length > 100) ctx.queue.shift();
  analyticsFlushQueue(ctx);
}

function analyticsFlushQueue(ctx: AnalyticsRuntimeContext): void {
  if (!ctx.firebase) return;
  var firebase = ctx.firebase;
  while (ctx.queue.length > 0) {
    var entry = ctx.queue[0];
    if (!entry) break;
    if (entry.name === "page_view") {
      if (analyticsHasLaterPageView(ctx.queue, 0)) {
        ctx.queue.shift();
        continue;
      }
      var pageValue = analyticsFirstText(entry.params.page_path, entry.params.page_location, "/");
      var key = analyticsPageKey(pageValue);
      if (key === ctx.lastPageKey) {
        ctx.queue.shift();
        continue;
      }
      ctx.lastPageKey = key;
    }
    ctx.queue.shift();
    try {
      firebase.logEvent(firebase.analytics, entry.name, entry.params);
    } catch (_error) {}
  }
}

function analyticsConsentGranted(): boolean {
  try {
    var raw = window.localStorage.getItem("consent");
    if (!raw) return false;
    var parsed: unknown = JSON.parse(raw);
    return (
      parsed !== null &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      (parsed as Record<string, unknown>).analytics === true
    );
  } catch (_error) {
    return false;
  }
}

function analyticsAwaitConsent(ctx: AnalyticsRuntimeContext): void {
  if (ctx.consentGranted || ctx.consentWaiting) return;
  if (analyticsConsentGranted()) {
    ctx.consentGranted = true;
    return;
  }
  ctx.consentWaiting = true;
  var stop = function (): void {
    window.removeEventListener("consent:change", onChange);
    window.removeEventListener("storage", onStorage);
  };
  var check = function (): void {
    if (!analyticsConsentGranted()) return;
    ctx.consentWaiting = false;
    ctx.consentGranted = true;
    stop();
    analyticsLoadFirebase(ctx);
  };
  var onChange = function (event: Event): void {
    var detail = (event as CustomEvent<{ key?: unknown }>).detail;
    if (detail && detail.key && detail.key !== "consent") return;
    check();
  };
  var onStorage = function (event: Event): void {
    var key = (event as StorageEvent).key;
    if (key !== null && key !== "consent") return;
    check();
  };
  window.addEventListener("consent:change", onChange);
  window.addEventListener("storage", onStorage);
}

function analyticsLoadFirebase(ctx: AnalyticsRuntimeContext): void {
  if (ctx.consent && !ctx.consentGranted) {
    if (analyticsConsentGranted()) ctx.consentGranted = true;
    else {
      analyticsAwaitConsent(ctx);
      return;
    }
  }
  if (ctx.firebase || ctx.loading) return;
  ctx.loading = Promise.all([
    import(ctx.appUrl) as Promise<FirebaseAppModule>,
    import(ctx.analyticsUrl) as Promise<FirebaseAnalyticsModule>,
  ])
    .then(function (modules) {
      var appModule = modules[0];
      var analyticsModule = modules[1];
      return analyticsModule.isSupported().then(function (supported) {
        if (!supported) return null;
        var app = appModule.initializeApp(ctx.config);
        var analytics = analyticsModule.initializeAnalytics(app, {
          config: { send_page_view: false },
        });
        return { analytics: analytics, logEvent: analyticsModule.logEvent };
      });
    })
    .then(function (handle) {
      ctx.firebase = handle;
      analyticsFlushQueue(ctx);
    })
    .catch(function () {
      ctx.firebase = null;
      ctx.loading = null;
    });
}

function analyticsLogPageView(ctx: AnalyticsRuntimeContext): void {
  var loc = window.location;
  var path = loc.pathname || "/";
  if (ctx.firebase && analyticsPageKey(path) === ctx.lastPageKey) return;
  var params: Record<string, unknown> = {};
  params.page_path = path;
  params.page_location =
    loc.origin && loc.origin !== "null" ? loc.origin + path : loc.protocol + "//" + loc.host + path;
  if (document.title) params.page_title = document.title;
  try {
    var search = new URLSearchParams(loc.search || "");
    var keys = ["utm_source", "utm_medium", "utm_campaign"];
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i] ?? "";
      var value = search.get(key);
      if (value) params[key] = value;
    }
  } catch (_error) {}
  analyticsEnqueue(ctx, "page_view", params);
}

function analyticsSchedulePageView(ctx: AnalyticsRuntimeContext): void {
  analyticsLoadFirebase(ctx);
  if (ctx.pageTimer !== null) return;
  ctx.pageTimer = window.setTimeout(function () {
    ctx.pageTimer = null;
    analyticsLogPageView(ctx);
  }, 0);
}

function analyticsPatchHistory(ctx: AnalyticsRuntimeContext): void {
  var history = window.history;
  if (!history) return;
  var marker = history as unknown as { __brandAnalyticsPatched?: boolean };
  if (marker.__brandAnalyticsPatched) return;
  var boundPush = history.pushState.bind(history);
  var boundReplace = history.replaceState.bind(history);
  var patchedPush = function (...args: Parameters<History["pushState"]>) {
    var result = boundPush(...args);
    analyticsSchedulePageView(ctx);
    return result;
  };
  var patchedReplace = function (...args: Parameters<History["replaceState"]>) {
    var result = boundReplace(...args);
    analyticsSchedulePageView(ctx);
    return result;
  };
  marker.__brandAnalyticsPatched = true;
  history.pushState = patchedPush;
  history.replaceState = patchedReplace;
}

function analyticsOnBridge(ctx: AnalyticsRuntimeContext, seenBridge: WeakSet<object> | null, event: Event): void {
  if (seenBridge && seenBridge.has(event)) return;
  if (seenBridge) seenBridge.add(event);
  var detail = (event as CustomEvent<{ name?: unknown; params?: unknown; entry?: unknown }>).detail;
  try {
    if (detail && detail.entry && ctx.queue.indexOf(detail.entry as AnalyticsQueueEntry) !== -1) {
      analyticsLoadFirebase(ctx);
      analyticsFlushQueue(ctx);
      return;
    }
    if (detail && typeof detail.name === "string") {
      analyticsEnqueue(ctx, detail.name, (detail.params as Record<string, unknown> | undefined) ?? {});
      return;
    }
    analyticsFlushQueue(ctx);
  } catch (_error) {}
}

function analyticsOnTheme(ctx: AnalyticsRuntimeContext, event: Event): void {
  if (!ctx.themeSeen) {
    ctx.themeSeen = true;
    return;
  }
  var detail = (event as CustomEvent<{ mode?: unknown; resolved?: unknown }>).detail ?? {};
  analyticsEnqueue(ctx, "theme_change", { mode: detail.mode, resolved: detail.resolved });
}

function analyticsOnCopied(ctx: AnalyticsRuntimeContext, event: Event): void {
  var rawTarget = event.target as (Node & { closest?: unknown }) | null;
  var source: Element | null = rawTarget && rawTarget.nodeType === 1 ? (rawTarget as Element) : null;
  if (!source || typeof source.closest !== "function") return;
  var root = source.closest("[data-slot='install-block']");
  if (!root) return;
  analyticsEnqueue(ctx, "install_copy", installBlockInfo(root, source));
}

function analyticsStart(ctx: AnalyticsRuntimeContext, seenBridge: WeakSet<object> | null): void {
  analyticsPatchHistory(ctx);
  function enqueue(name: string, params: Record<string, unknown>): void {
    analyticsEnqueue(ctx, name, params);
  }
  function schedule(): void {
    analyticsSchedulePageView(ctx);
  }
  window.addEventListener("popstate", schedule);
  onPage(schedule);
  document.addEventListener("brand:analytics", function (event) {
    analyticsOnBridge(ctx, seenBridge, event);
  });
  window.addEventListener("brand:analytics", function (event) {
    analyticsOnBridge(ctx, seenBridge, event);
  });
  document.addEventListener("click", function (event) {
    analyticsClickEvent(event, enqueue, classifyOutboundNetwork);
  });
  document.addEventListener("brand:theme-change", function (event) {
    analyticsOnTheme(ctx, event);
  });
  document.addEventListener("brand:copied", function (event) {
    analyticsOnCopied(ctx, event);
  });
  schedule();
}

function firebaseAnalyticsRuntime(payload: FirebaseAnalyticsRuntimePayload): void {
  var w = window as Window & { __brandAnalytics?: BrandAnalyticsBridge };
  var doc = document;
  if (!w || !doc) return;
  var bridge = w.__brandAnalytics;
  if (!bridge || !Array.isArray(bridge.queue)) {
    bridge = { queue: [] };
    w.__brandAnalytics = bridge;
  }
  if (bridge.started) return;
  bridge.started = true;
  var version = analyticsFirstText(payload.version, "13.5.1");
  var base = "https://www.gstatic.com/firebasejs/" + version;
  var ctx: AnalyticsRuntimeContext = {
    config: payload.config ?? {},
    version: version,
    appUrl: analyticsFirstText(payload.appUrl, base + "/firebase-app.js"),
    analyticsUrl: analyticsFirstText(payload.analyticsUrl, base + "/firebase-analytics.js"),
    queue: bridge.queue,
    firebase: null,
    loading: null,
    lastPageKey: null,
    pageTimer: null,
    themeSeen: false,
    consent: payload.consent === true,
    consentGranted: payload.consent === true ? analyticsConsentGranted() : false,
    consentWaiting: false,
  };
  var seenBridge: WeakSet<object> | null = typeof WeakSet === "function" ? new WeakSet<object>() : null;
  function start(): void {
    analyticsStart(ctx, seenBridge);
  }
  if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 1000);
}

function analyticsBridgeSingleton(): BrandAnalyticsBridge | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { __brandAnalytics?: BrandAnalyticsBridge };
  if (!w.__brandAnalytics || !Array.isArray(w.__brandAnalytics.queue)) {
    w.__brandAnalytics = { queue: [] };
  }
  return w.__brandAnalytics;
}

export function logAnalyticsEvent<E extends AnalyticsEventName>(name: E, params: AnalyticsEventMap[E]): void {
  try {
    if (typeof window === "undefined") return;
    const clean = sanitizeAnalyticsEvent(name, params);
    if (!clean) return;
    const bridge = analyticsBridgeSingleton();
    if (!bridge) return;
    const entry: AnalyticsQueueEntry = { name: name, params: clean };
    bridge.queue.push(entry);
    while (bridge.queue.length > 100) bridge.queue.shift();
    const detail: BrandAnalyticsEventDetail & { entry?: AnalyticsQueueEntry } = {
      name: name,
      params: clean,
    };
    Object.defineProperty(detail, "entry", { value: entry, enumerable: false });
    const hub = typeof document !== "undefined" ? document : window;
    hub.dispatchEvent(new CustomEvent("brand:analytics", { detail: detail, bubbles: true }));
  } catch (_error) {}
}

function cleanFirebaseConfig(config: FirebaseAnalyticsConfig): Record<string, string> {
  const out: Record<string, string> = {};
  for (const field of FIREBASE_CONFIG_FIELDS) {
    const value = config[field];
    if (typeof value === "string" && value.trim() !== "") out[field] = value.trim();
  }
  return out;
}

function analyticsVersion(options?: string | FirebaseAnalyticsCodeOptions): string {
  const raw = typeof options === "string" ? options : options?.version;
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  return trimmed !== "" && /^[0-9A-Za-z.+_-]+$/.test(trimmed) ? trimmed : "13.5.1";
}

export function initFirebaseAnalytics(
  config: FirebaseAnalyticsConfig,
  options?: string | FirebaseAnalyticsCodeOptions,
): void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const version = analyticsVersion(options);
    firebaseAnalyticsRuntime({
      config: cleanFirebaseConfig(config),
      version: version,
      appUrl: `https://www.gstatic.com/firebasejs/${version}/firebase-app.js`,
      analyticsUrl: `https://www.gstatic.com/firebasejs/${version}/firebase-analytics.js`,
      consent: typeof options === "object" && options?.consent === true,
    });
  } catch (_error) {}
}

export function firebaseAnalyticsCode(
  config: FirebaseAnalyticsConfig,
  options?: string | FirebaseAnalyticsCodeOptions,
): string {
  const version = analyticsVersion(options);
  const appUrl = `https://www.gstatic.com/firebasejs/${version}/firebase-app.js`;
  const analyticsUrl = `https://www.gstatic.com/firebasejs/${version}/firebase-analytics.js`;
  const json = (value: unknown): string => JSON.stringify(value).replace(/</g, "\\u003c");
  const parts = [
    analyticsTextValue,
    analyticsSlugValue,
    analyticsPathValue,
    analyticsLocationValue,
    analyticsIntValue,
    analyticsBoolValue,
    analyticsLocaleValue,
    analyticsEventSpecs,
    analyticsCleanValue,
    sanitizeAnalyticsEvent,
    analyticsPageKey,
    analyticsFirstText,
    classifyOutboundNetwork,
    analyticsExplicitParams,
    analyticsDownloadAsset,
    analyticsLocaleParams,
    analyticsTocSection,
    analyticsAnchorClick,
    analyticsClickEvent,
    analyticsAttr,
    analyticsSegmentedManager,
    installBlockInfo,
    analyticsHasLaterPageView,
    analyticsEnqueue,
    analyticsFlushQueue,
    analyticsConsentGranted,
    analyticsAwaitConsent,
    analyticsLoadFirebase,
    analyticsLogPageView,
    analyticsSchedulePageView,
    analyticsPatchHistory,
    analyticsOnBridge,
    analyticsOnTheme,
    analyticsOnCopied,
    onPage,
    analyticsStart,
    firebaseAnalyticsRuntime,
  ].map((fn) => fn.toString());
  const runtimeName = firebaseAnalyticsRuntime.name || "firebaseAnalyticsRuntime";
  const embedded = parts.join("\n").replace(/send_page_view:\s*!1/g, "send_page_view: false");
  const consent = typeof options === "object" && options?.consent === true ? ",consent:true" : "";
  return `(function(){${embedded}\n${runtimeName}({config:${json(cleanFirebaseConfig(config))},version:${json(version)},appUrl:${json(appUrl)},analyticsUrl:${json(analyticsUrl)}${consent}});})();`;
}
