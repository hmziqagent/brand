import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { formatBytes, formatDate } from "../src/i18n/format";

describe("formatBytes", () => {
  it("uses bytes below a kilobyte and bigger units after", () => {
    expect(formatBytes(0, "en")).toBe("0 byte");
    expect(formatBytes(500, "en")).toBe("500 byte");
    expect(formatBytes(1023, "en")).toBe("1,023 byte");
    expect(formatBytes(1024, "en")).toBe("1 kB");
    expect(formatBytes(1536, "en")).toBe("1.5 kB");
    expect(formatBytes(1048576, "en")).toBe("1 MB");
  });

  it("speaks the locale and keeps Western digits for Arabic", () => {
    expect(formatBytes(500, "ar")).toBe("500 بايت");
    expect(formatBytes(1536, "ar")).toBe("1.5 كيلوبايت");
  });
});

describe("formatDate", () => {
  it("formats date-only strings in UTC in every time zone", () => {
    const format = fileURLToPath(new URL("../src/i18n/format.ts", import.meta.url));
    const result = spawnSync(
      "bun",
      [
        "-e",
        `import { formatDate } from ${JSON.stringify(format)}; console.log(formatDate("2026-12-14", "en", { dateStyle: "long" }))`,
      ],
      { env: { ...process.env, TZ: "America/Los_Angeles" }, encoding: "utf8" },
    );
    if (result.status !== 0) throw new Error(result.stderr);
    expect(result.stdout.trim()).toBe("December 14, 2026");
  });

  it("rejects impossible calendar days", () => {
    expect(formatDate("2026-02-30", "en")).toBe("");
  });
});
