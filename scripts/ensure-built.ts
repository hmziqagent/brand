import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const shown = (file: string): string => {
  const rel = relative(process.cwd(), file);
  return rel && !rel.startsWith("..") ? rel : file;
};

type Target = { name: string; dir: string; inputs: readonly string[] };

const targets: readonly Target[] = [
  {
    name: "@hmziqrs/brand-core",
    dir: join(root, "packages/brand-core"),
    inputs: [
      "src",
      "package.json",
      "tsconfig.json",
      "../../tsconfig.base.json",
      "tsup.config.ts",
      "scripts/sync-assets.ts",
      "../../assets/fonts",
      "../../assets/social/source",
    ],
  },
  {
    name: "@hmziqrs/brand-check",
    dir: join(root, "packages/brand-check"),
    inputs: ["src", "bin", "index.ts", "package.json", "tsconfig.json", "../../tsconfig.base.json", "tsup.config.ts"],
  },
  {
    name: "@hmziqrs/brand-astro",
    dir: join(root, "packages/brand-astro"),
    inputs: ["integration", "package.json", "../../tsconfig.base.json", "tsup.config.ts"],
  },
];

const hashFile = (target: Target): string => join(target.dir, "dist", ".source-hash");
const lockFile = (target: Target): string => join(target.dir, "node_modules", ".build-lock");

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

export function sourceHash(target: Target): string {
  const found = target.inputs.flatMap((input) => {
    const path = join(target.dir, input);
    const stats = statSync(path, { throwIfNoEntry: false });
    if (stats === undefined) return [];
    return stats.isDirectory() ? [...files(path)] : [path];
  });
  const inputs = found
    .map((file) => [relative(target.dir, file).split(sep).join("/"), file] as const)
    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const hash = createHash("sha256");
  for (const [name, file] of inputs) {
    hash.update(name).update("\0").update(readFileSync(file)).update("\0");
  }
  return hash.digest("hex");
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

function lock(target: Target): () => void {
  mkdirSync(join(target.dir, "node_modules"), { recursive: true });
  const pause = new Int32Array(new SharedArrayBuffer(4));
  const deadline = Date.now() + 120_000;
  for (;;) {
    try {
      writeFileSync(lockFile(target), String(process.pid), { flag: "wx" });
      return () => rmSync(lockFile(target), { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    if (Date.now() > deadline) throw new Error(`Timed out waiting for build lock ${lockFile(target)}`);
    let holder: number;
    try {
      holder = Number(readFileSync(lockFile(target), "utf8"));
    } catch {
      continue;
    }
    const orphan =
      holder > 0
        ? !alive(holder)
        : Date.now() - (statSync(lockFile(target), { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 10_000;
    if (orphan) rmSync(lockFile(target), { force: true });
    else Atomics.wait(pause, 0, 0, 200);
  }
}

function stamped(target: Target): { want: string; have: string; fresh: boolean } {
  const want = sourceHash(target);
  const have = existsSync(hashFile(target)) ? readFileSync(hashFile(target), "utf8").trim() : "";
  return { want, have, fresh: have === want && existsSync(join(target.dir, "dist")) };
}

function build(target: Target, force: boolean): number {
  const { want, have, fresh } = stamped(target);
  if (fresh && !force) return 0;
  console.log(`Building ${target.name} (${have ? "source changed" : "no build stamp"})...`);
  // why: tsup's clean skips dot-files, so a stamp left in place would vouch for a failed build.
  rmSync(hashFile(target), { force: true });
  const result = spawnSync("bun", ["run", "build"], { cwd: target.dir, stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`${target.name} build failed.`);
    return result.status ?? 1;
  }
  if (sourceHash(target) !== want) {
    console.log(`${target.name} source changed during the build; left unstamped so the next run rebuilds.`);
    return 0;
  }
  writeFileSync(hashFile(target), `${want}\n`);
  console.log(`${target.name} is built.`);
  return 0;
}

if (import.meta.main) {
  const check = process.argv.includes("--check");
  const force = process.argv.includes("--force");
  if (check) {
    const stale = targets.filter((target) => !stamped(target).fresh);
    for (const target of stale) {
      const { have } = stamped(target);
      console.error(
        `${target.name} dist is ${have ? "stale" : "missing or unstamped"}: run bun ${shown(fileURLToPath(import.meta.url))}`,
      );
    }
    process.exit(stale.length === 0 ? 0 : 1);
  }
  for (const target of targets) {
    if (!force && stamped(target).fresh) continue;
    const release = lock(target);
    let status = 1;
    try {
      status = build(target, force);
    } finally {
      release();
    }
    if (status !== 0) process.exit(status);
  }
  const { compileI18n } = await import("./compile-i18n.ts");
  const compiled = await compileI18n({ force });
  if (compiled.length) console.log(`Compiled messages: ${compiled.join(", ")}`);
  process.exit(0);
}
