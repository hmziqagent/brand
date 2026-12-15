import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exec, packPackages, root } from "./fresh-site-lib.ts";

const dir = mkdtempSync(join(tmpdir(), "brand-packed-"));
const fail = (message: string): never => {
  console.error(message);
  rmSync(dir, { recursive: true, force: true });
  process.exit(1);
};
const run = (command: string, args: string[], cwd: string): string => {
  const result = exec(command, args, cwd);
  if (result.status !== 0) fail(`${command} ${args.join(" ")} failed in ${cwd}:\n${result.stdout}${result.stderr}`);
  return result.stdout;
};

const checks = ["check-fresh-package", "check-third-party", "check-neutral", "check-exports", "check-i18n-fixture"];
packPackages(dir, run, fail);
console.log(`Packed once in ${(performance.now() / 1000).toFixed(1)}s.`);

const results = await Promise.all(
  checks.map(async (name) => {
    const started = performance.now();
    const proc = Bun.spawn(["bun", join(root, "scripts", `${name}.ts`)], {
      cwd: root,
      env: { ...process.env, BRAND_TARBALLS: dir },
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stdout, stderr, status] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);
    console.log(`${name}: exit ${status} in ${((performance.now() - started) / 1000).toFixed(1)}s\n${stdout}${stderr}`);
    return status;
  }),
);
rmSync(dir, { recursive: true, force: true });
process.exit(results.every((status) => status === 0) ? 0 : 1);
