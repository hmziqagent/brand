import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { kitRoot, resolveFrom } from "./paths.ts";
import type { BrandBuildDoneContext, ResolvedBrandOptions } from "./types.ts";

function isPagefindPackage(dir: string): boolean {
  const pkg = join(dir, "package.json");
  if (!existsSync(pkg)) return false;
  try {
    return (JSON.parse(readFileSync(pkg, "utf8")) as { name?: string }).name === "pagefind";
  } catch {
    return false;
  }
}

function pagefindPackageRoot(root: string): string | null {
  const entry = resolveFrom("pagefind", root);
  if (!entry) return null;
  let dir = entry;
  for (let i = 0; i < 6; i++) {
    if (isPagefindPackage(dir)) return dir;
    const parent = resolve(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

export function resolvePagefindBinary(root: string): string | null {
  const candidates = [join(root, "node_modules/.bin/pagefind"), join(kitRoot, "node_modules/.bin/pagefind")];
  const pkgRoot = pagefindPackageRoot(root);
  if (pkgRoot) {
    candidates.push(join(pkgRoot, "bin/pagefind"), join(pkgRoot, "bin/pagefind.exe"));
    const pkg = JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8")) as {
      bin?: string | Record<string, string>;
    };
    const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.pagefind;
    if (bin) candidates.push(join(pkgRoot, bin));
  }
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

export function runPagefind(args: {
  options: ResolvedBrandOptions;
  dir: URL;
  root: string;
  logger: BrandBuildDoneContext["logger"];
}): void {
  const { options, dir, root, logger } = args;
  if (!options.search) return;
  const siteDir = options.search.siteDir
    ? isAbsolute(options.search.siteDir)
      ? options.search.siteDir
      : resolve(root, options.search.siteDir)
    : fileURLToPath(dir);
  if (!existsSync(siteDir)) {
    logger.warn(`brand search: site directory ${siteDir} does not exist, so no search index was built.`);
    return;
  }
  const outputPath = options.search.outputPath
    ? isAbsolute(options.search.outputPath)
      ? options.search.outputPath
      : resolve(root, options.search.outputPath)
    : join(siteDir, "pagefind");
  const binary = resolvePagefindBinary(root);
  if (!binary) {
    logger.warn(
      "brand search: the pagefind binary is not installed, so no search index was built. Install pagefind in the site to enable it.",
    );
    return;
  }
  try {
    const result = spawnSync(binary, ["--site", siteDir, "--output-path", outputPath], { stdio: "inherit" });
    if (result.error) {
      logger.warn(`brand search: pagefind could not run (${result.error.message}), so no search index was built.`);
      return;
    }
    if (result.status !== 0) {
      logger.warn(
        `brand search: pagefind exited with ${result.status ?? "an unknown status"}, so the index may be incomplete.`,
      );
      return;
    }
    logger.info(`Built the pagefind index in ${outputPath}.`);
  } catch (error) {
    logger.warn(
      `brand search: pagefind could not run (${error instanceof Error ? error.message : String(error)}), so no search index was built.`,
    );
  }
}
