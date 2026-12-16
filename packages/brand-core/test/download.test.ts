import { describe, expect, it } from "vitest";
import { pickAsset } from "../src/download";
import type { ReleaseInstaller } from "../src/data";

const assets: ReleaseInstaller[] = [
  { os: "mac", target: "aarch64-apple-darwin", file: "app-arm64.dmg", sign: "signed", size: "1 MB" },
  { os: "mac", target: "x86_64-apple-darwin", file: "app-x64.dmg", sign: "signed", size: "1 MB" },
  { os: "windows", target: "x86_64-pc-windows-msvc", file: "app-x64.msi", sign: "signed", size: "1 MB" },
  { os: "linux", target: "x86_64-unknown-linux-gnu", file: "app.AppImage", sign: "signed", size: "1 MB" },
  { os: "linux", target: "aarch64-unknown-linux-gnu", file: "app-arm64.AppImage", sign: "signed", size: "1 MB" },
];

describe("pickAsset", () => {
  it("prefers an exact os and arch match", () => {
    expect(pickAsset(assets, { platform: "macOS", arch: "arm64" })?.file).toBe("app-arm64.dmg");
    expect(pickAsset(assets, { platform: "Linux", arch: "aarch64" })?.file).toBe("app-arm64.AppImage");
  });

  it("falls back to an os match when the arch is unknown", () => {
    expect(pickAsset(assets, { platform: "Windows" })?.file).toBe("app-x64.msi");
    expect(pickAsset(assets, { platform: "Darwin" })?.file).toBe("app-arm64.dmg");
  });

  it("reads os names from platform strings", () => {
    expect(pickAsset(assets, { platform: "win32" })?.os).toBe("windows");
    expect(pickAsset(assets, { platform: "mac" })?.os).toBe("mac");
    expect(pickAsset(assets, { platform: "linux" })?.os).toBe("linux");
  });

  it("matches arch aliases against the target", () => {
    expect(pickAsset(assets, { arch: "x64" })?.target).toContain("x86_64");
    expect(pickAsset(assets, { arch: "amd64" })?.target).toContain("x86_64");
  });

  it("returns the first asset when nothing matches", () => {
    expect(pickAsset(assets, { platform: "FreeBSD", arch: "sparc64" })?.file).toBe("app-arm64.dmg");
    expect(pickAsset(assets)?.file).toBe("app-arm64.dmg");
  });

  it("returns undefined for an empty list", () => {
    expect(pickAsset([], { platform: "Linux", arch: "arm64" })).toBeUndefined();
    expect(pickAsset([])).toBeUndefined();
  });
});
