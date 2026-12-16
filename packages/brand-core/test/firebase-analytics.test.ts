import { describe, expect, it } from "vitest";
import { firebaseAnalyticsCode, firebaseAnalyticsEnabled } from "../src/firebase-analytics";

const config = {
  apiKey: "key",
  authDomain: "project.firebaseapp.com",
  projectId: "project",
  storageBucket: "project.firebasestorage.app",
  messagingSenderId: "1",
  appId: "1:1:web:1",
  measurementId: "G-TEST",
};

describe("firebase analytics", () => {
  it("runs in production builds unless explicitly disabled, and stays off in dev unless enabled", () => {
    expect(firebaseAnalyticsEnabled(true)).toBe(true);
    expect(firebaseAnalyticsEnabled(false)).toBe(false);
    expect(firebaseAnalyticsEnabled(false, "true")).toBe(true);
    expect(firebaseAnalyticsEnabled(false, "false")).toBe(false);
    expect(firebaseAnalyticsEnabled(true, "false")).toBe(false);
    expect(firebaseAnalyticsEnabled(true, "true")).toBe(true);
  });

  it("builds an idle-loaded analytics module with manual page views", () => {
    const code = firebaseAnalyticsCode(config, "12.0.0");
    expect(code).toContain("https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js");
    expect(code).toContain("https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js");
    expect(code).toContain("G-TEST");
    expect(code).toContain("send_page_view: false");
    expect(code).toContain("requestIdleCallback");
    expect(code).toContain('"page_view"');
  });
});
