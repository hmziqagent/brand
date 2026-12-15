import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
export const packages = ["brand-core", "brand-check", "brand-astro", "brand-svelte"] as const;
export type PackageName = (typeof packages)[number];
export type Manifest = {
  name: string;
  version: string;
  private?: boolean;
  exports?: Record<string, unknown>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};
export type RunResult = { status: number | null; stdout: string; stderr: string };

export const packageManifest = (dir: string): Manifest =>
  JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as Manifest;

export function exec(command: string, args: string[], cwd: string): RunResult {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

export interface FreshSite {
  temp: string;
  app: string;
  tarballs: Record<string, string>;
  run(command: string, args: string[], cwd?: string): string;
  exec(command: string, args: string[], cwd?: string): RunResult;
  write(path: string, text: string): void;
  fail(message?: string): never;
  done(): void;
}

export function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function exportTargets(value: unknown, out: string[]): string[] {
  if (typeof value === "string") out.push(value);
  else if (value !== null && typeof value === "object")
    for (const nested of Object.values(value)) exportTargets(nested, out);
  return out;
}

function inspectTarball(
  name: PackageName,
  tarball: string,
  scratch: string,
  source: Manifest,
  fail: (message: string) => never,
): void {
  const extracted = join(scratch, "unpacked", name);
  mkdirSync(extracted, { recursive: true });
  const untar = spawnSync("tar", ["-xzf", tarball, "-C", extracted], { encoding: "utf8" });
  if (untar.status !== 0) fail(`Could not extract ${tarball}:\n${untar.stderr ?? ""}`);
  const packed = packageManifest(join(extracted, "package"));
  if (packed.version !== source.version)
    fail(`${packed.name} packs ${packed.version} but its manifest says ${source.version}.`);
  if (packed.private === true) fail(`${packed.name} still packs "private": true.`);
  const serialized = JSON.stringify(packed);
  if (serialized.includes("workspace:"))
    fail(`${packed.name} still packs a workspace: range:
${serialized.match(/"workspace:[^"]*"/g)?.join(", ")}`);
  const files = new Set(
    [...walk(join(extracted, "package"))].map((file) =>
      relative(join(extracted, "package"), file).split("\\").join("/"),
    ),
  );
  for (const target of exportTargets(packed.exports, [])) {
    const path = target.replace(/^\.\//, "");
    const star = path.indexOf("*");
    const present = star === -1 ? files.has(path) : [...files].some((file) => file.startsWith(path.slice(0, star)));
    if (!present) fail(`${packed.name} exports ${target} but the tarball has no such file.`);
  }
}

export function readPackedTarballs(dir: string): Record<string, string> {
  return JSON.parse(readFileSync(join(dir, "tarballs.json"), "utf8")) as Record<string, string>;
}

export function packPackages(
  dir: string,
  run: (command: string, args: string[], cwd: string) => string,
  fail: (message: string) => never,
): Record<string, string> {
  run("bun", [join(root, "scripts/ensure-built.ts")], root);
  mkdirSync(dir, { recursive: true });
  const tarballs: Record<string, string> = {};
  for (const name of packages) {
    const source = join(root, "packages", name);
    if (name === "brand-svelte") run("bun", ["run", "prepack"], source);
    const before = new Set(readdirSync(dir));
    run("bun", ["pm", "pack", "--ignore-scripts", "--destination", dir], source);
    const made = readdirSync(dir).find((file) => !before.has(file) && file.endsWith(".tgz"));
    if (made === undefined) return fail(`bun pm pack wrote no tarball for ${name}`);
    const tarball = join(dir, made);
    inspectTarball(name, tarball, dir, packageManifest(source), fail);
    tarballs[packageManifest(source).name] = `file:${tarball}`;
  }
  writeFileSync(join(dir, "tarballs.json"), JSON.stringify(tarballs));
  return tarballs;
}

export const FRESH_PACKS = [
  "common",
  "kit",
  "comments",
  "notifications",
  "command",
  "questionnaire",
  "donate",
  "live",
  "cv",
  "pricing",
] as const;

export function freshInlangSettings(packs: readonly string[] = FRESH_PACKS): string {
  return `${JSON.stringify(
    {
      $schema: "https://inlang.com/schema/project-settings",
      baseLocale: "en",
      locales: ["en"],
      modules: ["./node_modules/@inlang/plugin-message-format/dist/index.js"],
      "plugin.inlang.messageFormat": {
        pathPattern: [
          ...packs.map((pack) => `./node_modules/@hmziqrs/brand-core/messages/${pack}/{locale}.json`),
          "./messages/{locale}.json",
        ],
      },
    },
    null,
    2,
  )}\n`;
}

export function freshSite(options: { prefix: string; name: string; keep: boolean }): FreshSite {
  const { keep } = options;
  let temp = "";
  const fail = (message?: string): never => {
    if (message) console.error(message);
    if (temp) console.error(keep ? `Temp project kept at ${temp}` : `Rerun with --keep to look at the temp project.`);
    if (temp && !keep) rmSync(temp, { recursive: true, force: true });
    process.exit(1);
  };
  const run = (command: string, args: string[], cwd: string = app): string => {
    const result = exec(command, args, cwd);
    if (result.status !== 0) {
      console.error(`${command} ${args.join(" ")} failed in ${cwd}:\n${result.stdout}${result.stderr}`);
      fail();
    }
    return result.stdout;
  };

  temp = mkdtempSync(join(tmpdir(), options.prefix));
  const app = join(temp, "site");
  mkdirSync(join(app, "src/pages"), { recursive: true });

  const packed = process.env.BRAND_TARBALLS;
  const tarballs = packed ? readPackedTarballs(packed) : packPackages(join(temp, "tarballs"), run, fail);

  const astroKit = packageManifest(join(root, "packages/brand-astro"));
  const pin = (dep: string): string => astroKit.devDependencies?.[dep] ?? astroKit.peerDependencies?.[dep] ?? "latest";
  const repo = packageManifest(root);
  const rootPin = (dep: string): string => repo.devDependencies?.[dep] ?? pin(dep);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(app, path)), { recursive: true });
    writeFileSync(join(app, path), text);
  };
  write(
    "package.json",
    JSON.stringify(
      {
        name: options.name,
        private: true,
        type: "module",
        scripts: { build: "astro build" },
        imports: { "#brand/*": "@hmziqrs/brand-astro/*" },
        dependencies: {
          "@hmziqrs/brand-astro": tarballs["@hmziqrs/brand-astro"],
          "@hmziqrs/brand-check": tarballs["@hmziqrs/brand-check"],
          "@hmziqrs/brand-core": tarballs["@hmziqrs/brand-core"],
          astro: pin("astro"),
          tailwindcss: pin("tailwindcss"),
          "@tailwindcss/vite": pin("@tailwindcss/vite"),
          "@inlang/paraglide-js": rootPin("@inlang/paraglide-js"),
          "@inlang/plugin-message-format": rootPin("@inlang/plugin-message-format"),
        },
        overrides: {
          "@hmziqrs/brand-core": tarballs["@hmziqrs/brand-core"],
          "@hmziqrs/brand-check": tarballs["@hmziqrs/brand-check"],
        },
      },
      null,
      2,
    ),
  );
  write("src/styles/global.css", `@import "tailwindcss";\n@import "#brand/styles/index.css";\n`);
  write("project.inlang/settings.json", freshInlangSettings());
  write("messages/en.json", `{ "$schema": "https://inlang.com/schema/inlang-message-format" }\n`);

  console.log(`Fresh package site at ${temp}`);
  run("bun", ["install"], app);

  return {
    temp,
    app,
    tarballs,
    run,
    exec: (command, args, cwd = app) => exec(command, args, cwd),
    write,
    fail,
    done: () => {
      if (!keep) rmSync(temp, { recursive: true, force: true });
    },
  };
}

export function assertInstalled(dir: string, names: readonly string[], fail: (message: string) => never): void {
  for (const name of names) {
    const path = join(dir, "node_modules", ...name.split("/"));
    if (!existsSync(path)) fail(`${name} is not installed in ${dir}.`);
    if (lstatSync(path).isSymbolicLink()) fail(`${name} in ${dir} is a workspace symlink, not a packed tarball.`);
  }
}
