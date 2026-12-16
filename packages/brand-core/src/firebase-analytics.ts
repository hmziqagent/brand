export type FirebaseAnalyticsConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
};

export function firebaseAnalyticsEnabled(prod: boolean, flag?: string): boolean {
  return flag === undefined ? prod : flag === "true";
}

export function firebaseAnalyticsCode(config: FirebaseAnalyticsConfig, version = "13.5.1"): string {
  const base = `https://www.gstatic.com/firebasejs/${version}`;
  return `
(() => {
  const firebaseConfig = ${JSON.stringify(config)};
  let analyticsPromise;
  let lastPageLocation;
  async function getFirebaseAnalytics() {
    if (typeof window === "undefined") return null;
    analyticsPromise ??= Promise.all([
      import("${base}/firebase-app.js"),
      import("${base}/firebase-analytics.js"),
    ]).then(async ([appModule, analyticsModule]) => {
      if (!(await analyticsModule.isSupported())) return null;
      const app = appModule.initializeApp(firebaseConfig);
      return {
        analytics: analyticsModule.initializeAnalytics(app, { config: { send_page_view: false } }),
        logEvent: analyticsModule.logEvent,
      };
    }).catch(() => null);
    return analyticsPromise;
  }
  async function logPageView() {
    const firebase = await getFirebaseAnalytics();
    if (!firebase || typeof window === "undefined") return;
    const pageLocation = window.location.href;
    if (pageLocation === lastPageLocation) return;
    lastPageLocation = pageLocation;
    firebase.logEvent(firebase.analytics, "page_view", {
      page_title: document.title,
      page_location: pageLocation,
      page_path: window.location.pathname + window.location.search,
    });
  }
  function start() {
    const logAfterNavigation = () => {
      window.setTimeout(() => { void logPageView(); }, 0);
    };
    const pushState = window.history.pushState;
    const replaceState = window.history.replaceState;
    window.history.pushState = function (...args) {
      const result = pushState.apply(this, args);
      logAfterNavigation();
      return result;
    };
    window.history.replaceState = function (...args) {
      const result = replaceState.apply(this, args);
      logAfterNavigation();
      return result;
    };
    window.addEventListener("popstate", logAfterNavigation);
    logAfterNavigation();
  }
  if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2000 });
  else window.setTimeout(start, 1000);
})();
`.trim();
}
