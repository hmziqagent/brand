import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { packCore, serveRegistries, type PackedCore } from "./local-kit.ts";
import { REGISTRY_BASE } from "../registry-lib.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));

const parsed = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    keep: { type: "boolean", default: false },
    static: { type: "boolean", default: false },
    core: { type: "string" },
  },
});
const kind = parsed.positionals[0];
if (kind !== "svelte" && kind !== "astro") {
  console.error("Usage: bun run check:fresh-copy <svelte|astro> [--keep] [--static] [--core <spec>]");
  process.exit(1);
}
const keep = parsed.values.keep;
const isStatic = parsed.values.static;

console.log("== Building the registries");
run("bun", [join(root, "scripts/generator/build-registries.ts")], root);

const forcedCore = parsed.values.core;
const packed: PackedCore | undefined = forcedCore ? undefined : packCore();
const coreSpec = forcedCore ?? packed?.spec ?? "";
const coreNote = forcedCore ? `forced to ${forcedCore}` : "this checkout, packed as publish would upload it";
const serverArgs = forcedCore ? [] : ["--without-core"];
console.log(`== @hmziqrs/brand-core: ${coreNote}`);

const server = await serveRegistries(serverArgs).catch((error) => {
  packed?.cleanup();
  throw error;
});
const registry = server.url;
console.log(`== Serving dist/registries at ${registry}`);

const workDir = mkdtempSync(join(tmpdir(), `brand-fresh-${kind}-`));
const dest = join(workDir, "app");
console.log(`== Fresh ${kind} copy at ${dest}`);
try {
  run(
    "bun",
    [
      join(root, "scripts/generator/new-project.ts"),
      kind,
      dest,
      "--registry",
      registry,
      "--core",
      coreSpec,
      "--keep-failed",
      ...(isStatic ? ["--static"] : []),
    ],
    root,
  );
  console.log("== Building the copy (bun run build)");
  run("bun", ["run", "build"], dest);
  if (kind === "astro") {
    console.log("== Type-checking the copy (bun run typecheck)");
    run("bun", ["run", "typecheck"], dest);
  } else {
    console.log("== Type-checking the copy (bun run check)");
    run("bun", ["run", "check"], dest);
  }
  if (isStatic) checkLocales(join(dest, kind === "astro" ? "dist" : "build"));
  console.log(`\ncheck:fresh-copy ${kind}: PASS`);
  console.log(
    `(registry served from the local dist/registries build; core: ${coreNote}; the live registry is ${REGISTRY_BASE}/r/${kind}/)`,
  );
  if (keep) console.log(`Kept ${dest} (--keep).`);
  else rmSync(workDir, { recursive: true, force: true });
} catch {
  console.error(`\ncheck:fresh-copy ${kind}: FAIL`);
  console.error(`The copy is kept at ${dest} for inspection.`);
  process.exitCode = 1;
} finally {
  server.kill();
  packed?.cleanup();
}

function checkLocales(out: string): void {
  const settings = JSON.parse(readFileSync(join(dest, "project.inlang/settings.json"), "utf8")) as {
    baseLocale: string;
    locales: string[];
  };
  const rtl = new Set(["ar", "fa", "he", "ur"]);
  const pages = settings.locales.map((locale) => {
    const page =
      locale === settings.baseLocale
        ? "index.html"
        : [`${locale}/index.html`, `${locale}.html`].find((file) => existsSync(join(out, file)));
    if (page === undefined || !existsSync(join(out, page)))
      throw new Error(`the static build wrote no ${locale} home page`);
    const html = readFileSync(join(out, page), "utf8").match(/<html[^>]*>/)?.[0] ?? "";
    const dir = rtl.has(locale.split("-")[0] ?? locale) ? "rtl" : "ltr";
    if (!html.includes(`lang="${locale}"`) || !html.includes(`dir="${dir}"`))
      throw new Error(`${page} opens with ${html || "no <html>"}, not lang="${locale}" dir="${dir}"`);
    if (locale !== settings.baseLocale) {
      const inner = [`${locale}/about/index.html`, `${locale}/about.html`].find((file) => existsSync(join(out, file)));
      if (inner === undefined) throw new Error(`the static build wrote no ${locale} /about page`);
    }
    return page;
  });
  console.log(`== Static build has ${pages.join(", ")} with the right lang and dir`);
}

function run(command: string, argv: string[], cwd: string): void {
  const result = spawnSync(command, argv, { cwd, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`\`${command} ${argv.join(" ")}\` failed in ${cwd}`);
}
