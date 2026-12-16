import type { ReleaseInstaller } from "./data.ts";

export type AssetHint = {
  platform?: string;
  arch?: string;
};

type AssetOs = ReleaseInstaller["os"];

const ARCH_ALIASES: Record<string, string> = {
  arm64: "arm64",
  aarch64: "arm64",
  arm: "arm64",
  x64: "x64",
  x86_64: "x64",
  amd64: "x64",
  ia32: "x86",
  x86: "x86",
  i386: "x86",
  i686: "x86",
};

function wantedOs(platform: string | undefined): AssetOs | undefined {
  const value = platform?.toLowerCase();
  if (!value) return undefined;
  if (value.includes("mac") || value.includes("darwin")) return "mac";
  if (value.includes("win")) return "windows";
  if (value.includes("linux")) return "linux";
  return undefined;
}

function wantedArch(arch: string | undefined): string | undefined {
  const value = arch?.toLowerCase().trim();
  if (!value) return undefined;
  return ARCH_ALIASES[value] ?? value;
}

function targetArch(target: string): string | undefined {
  const value = target.toLowerCase();
  for (const token of ["aarch64", "arm64", "x86_64", "amd64", "i686", "i386"]) {
    if (value.includes(token)) return ARCH_ALIASES[token];
  }
  return undefined;
}

function score(asset: ReleaseInstaller, os: AssetOs | undefined, arch: string | undefined): number {
  let value = 0;
  if (os !== undefined && asset.os === os) value += 2;
  if (arch !== undefined && targetArch(asset.target) === arch) value += 1;
  return value;
}

export function pickAsset(assets: readonly ReleaseInstaller[], hint: AssetHint = {}): ReleaseInstaller | undefined {
  const os = wantedOs(hint.platform);
  const arch = wantedArch(hint.arch);
  let best: ReleaseInstaller | undefined;
  let bestScore = -1;
  for (const asset of assets) {
    const value = score(asset, os, arch);
    if (value > bestScore) {
      best = asset;
      bestScore = value;
    }
  }
  return best;
}
