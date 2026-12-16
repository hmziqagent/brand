import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import base from "../oxlint.js";
import typeAware from "../oxlint/type-aware.js";
import { runInit } from "../src/cli/init.ts";
import { mergeFmtConfig } from "../src/cli/fmt.ts";
import { extendsPreset, prepareLint, typescriptConfigError } from "../src/cli/lint.ts";
import server, { serverOverride } from "../oxlint/server.js";
import { parseJsonc } from "../src/cli/tools.ts";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const repository = fileURLToPath(new URL("../../..", import.meta.url));
const bin = join(packageRoot, "bin/brand.ts");

const read = (dir: string, path: string): string => readFileSync(join(dir, path), "utf8");
const write = (dir: string, path: string, text: string): void => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
};

function run(dir: string, args: string[]) {
  const result = Bun.spawnSync([process.execPath, bin, ...args], { cwd: dir, stdout: "pipe", stderr: "pipe" });
  return { status: result.exitCode, output: `${result.stdout.toString()}${result.stderr.toString()}` };
}

let root = "";

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "brand-cli-"));
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

let counter = 0;
function fixture(links: readonly string[] = []): string {
  counter++;
  const dir = join(root, `case-${counter}`);
  const modules = join(dir, "node_modules");
  mkdirSync(join(modules, "@hmziqrs"), { recursive: true });
  for (const name of links) {
    const target = name === "brand-check" ? packageRoot : join(repository, "node_modules", name);
    const link = name === "brand-check" ? join(modules, "@hmziqrs", name) : join(modules, name);
    symlinkSync(target, link, "dir");
  }
  write(dir, "package.json", '{"name":"fixture","private":true,"type":"module"}\n');
  return dir;
}

describe("presets", () => {
  test("the base config keeps consumer-safe overrides", () => {
    expect(base.plugins).toEqual(["typescript", "oxc", "import", "unicorn", "promise"]);
    for (const override of base.overrides ?? []) {
      for (const pattern of override.files) expect(pattern.startsWith("**/")).toBe(true);
    }
    const text = JSON.stringify(base);
    expect(text).not.toContain("packages/brand-check");
    expect(text).not.toContain("brand-core");
  });

  test("type-aware rules live only in the type-aware preset", () => {
    const baseRules = Object.keys(base.rules ?? {});
    const aware = Object.keys(typeAware.rules ?? {});
    for (const rule of [
      "typescript/no-floating-promises",
      "typescript/await-thenable",
      "typescript/switch-exhaustiveness-check",
    ]) {
      expect(baseRules).not.toContain(rule);
      expect(aware).toContain(rule);
    }
    expect(aware).toContain("typescript/consistent-return");
  });

  test("the server preset turns no-console off in src", () => {
    expect(server.overrides).toEqual([{ files: ["**/src/**"], rules: { "no-console": "off" } }]);
    expect(serverOverride(["apps/api/src/**"])).toEqual({ files: ["apps/api/src/**"], rules: { "no-console": "off" } });
  });

  test("the strict tsconfig carries only strictness flags", () => {
    const strict = JSON.parse(read(packageRoot, "tsconfig.strict.json")) as {
      compilerOptions: Record<string, unknown>;
    };
    expect(Object.keys(strict.compilerOptions).sort()).toEqual([
      "noFallthroughCasesInSwitch",
      "noImplicitReturns",
      "noUncheckedIndexedAccess",
      "noUnusedLocals",
      "noUnusedParameters",
      "strict",
      "verbatimModuleSyntax",
    ]);
    expect(Object.values(strict.compilerOptions).every((value) => value === true)).toBe(true);
  });

  test("the formatter config matches the repo style", () => {
    const oxfmt = JSON.parse(read(packageRoot, "oxfmt.json")) as Record<string, unknown>;
    expect(oxfmt.singleQuote).toBe(false);
    expect(oxfmt.semi).toBe(true);
    expect(oxfmt.printWidth).toBe(120);
    expect(oxfmt.trailingComma).toBe("all");
    expect(oxfmt.ignorePatterns).toEqual([
      "**/dist/**",
      "**/.astro/**",
      "**/.svelte-kit/**",
      "**/storybook-static/**",
      "**/.expo/**",
      "**/.turbo/**",
      "**/.wrangler/**",
    ]);
  });
});

describe("init", () => {
  test("scaffolds the UI configs", () => {
    const dir = fixture();
    write(dir, "src/styles/global.css", '@import "tailwindcss";\n');
    const result = run(dir, ["init"]);
    expect(result.status).toBe(0);
    const config = read(dir, "brand.config.ts");
    expect(config).toContain('name: "ui"');
    expect(config).toContain('html: "dist"');
    expect(config).toContain('stylesheet: "src/styles/global.css"');
    expect(config).toContain('name: "repo"');
    expect(config).toContain('enable: ["comments"]');
    expect(config).toContain(
      'rules: ["colors", "motion", "labels", "scale", "scale-names", "radius-nesting", "classes", "above-h1"]',
    );
    expect(config).not.toContain('rules: ["colors", "motion", "labels", "scale", "scale-names", "classes", "comments"');
    expect(read(dir, "oxlint.config.ts")).toContain("@hmziqrs/brand-check/oxlint/type-aware");
    expect(JSON.parse(read(dir, ".oxfmtrc.json")).printWidth).toBe(120);
    expect(result.output).toContain("@hmziqrs/brand-check/tsconfig.strict.json");
  });

  test("UI init without Tailwind leaves the classes rule off", () => {
    const dir = fixture(["brand-check"]);
    write(dir, "src/clean.ts", 'export const accent = "text-foreground";\n');
    expect(run(dir, ["init"]).status).toBe(0);
    const config = read(dir, "brand.config.ts");
    expect(config).not.toContain("classes");
    expect(config).not.toContain("stylesheet");
    const checked = run(dir, ["check", "src/clean.ts"]);
    expect(checked.status).toBe(0);
    expect(checked.output).not.toContain("classes rule");
  });

  test("UI init ignores a stylesheet without Tailwind", () => {
    const dir = fixture();
    write(dir, "src/styles/global.css", "body { color: black; }\n");
    expect(run(dir, ["init"]).status).toBe(0);
    const config = read(dir, "brand.config.ts");
    expect(config).not.toContain("classes");
    expect(config).not.toContain("stylesheet");
  });

  test("non-ui keeps only comments and suppressions", () => {
    const dir = fixture();
    const result = run(dir, ["init", "--non-ui"]);
    expect(result.status).toBe(0);
    const config = read(dir, "brand.config.ts");
    expect(config).toContain('rules: ["suppressions"]');
    expect(config).toContain('enable: ["comments"]');
    expect(config).not.toContain("html:");
    expect(config).not.toContain("stylesheet:");
  });

  test("adds the i18n scope when the project has project.inlang", () => {
    const dir = fixture();
    write(dir, "project.inlang/settings.json", "{}\n");
    expect(runInit(["--non-ui"], dir, false)).toBe(0);
    const config = read(dir, "brand.config.mjs");
    expect(config).toContain('enable: ["messages", "locale-links", "intl", "rtl", "literal-text"]');
    expect(config).toContain('warn: ["rtl", "literal-text"]');
    expect(config).toContain('"**/paraglide/**"');
    write(dir, "src/clean.ts", "export const total = 1;\n");
    expect(run(dir, ["check", "src/clean.ts"]).status).toBe(0);
  });

  test("leaves the i18n scope out without project.inlang", () => {
    const dir = fixture();
    expect(runInit([], dir, false)).toBe(0);
    expect(read(dir, "brand.config.mjs")).not.toContain("literal-text");
  });

  test("--hook writes a PostToolUse hook", () => {
    const dir = fixture();
    expect(run(dir, ["init", "--non-ui", "--hook"]).status).toBe(0);
    const settings = JSON.parse(read(dir, ".claude/settings.json")) as {
      hooks: { PostToolUse: Array<{ hooks: Array<{ command: string }> }> };
    };
    expect(settings.hooks.PostToolUse[0]?.hooks[0]?.command).toBe(
      'cd "$CLAUDE_PROJECT_DIR" && ./node_modules/.bin/hmziq-brand hook',
    );
  });

  test("uses JavaScript configs without type stripping", () => {
    const dir = fixture(["brand-check"]);
    write(dir, "src/clean.ts", 'export const accent = "text-foreground";\n');
    expect(runInit(["--non-ui"], dir, false)).toBe(0);
    expect(read(dir, "brand.config.mjs")).toContain("export default");
    expect(read(dir, "oxlint.config.mjs")).toContain("defineConfig");
    expect(() => read(dir, "brand.config.ts")).toThrow();
    expect(() => read(dir, "oxlint.config.ts")).toThrow();
    expect(run(dir, ["check", "src/clean.ts"]).status).toBe(0);
  });

  test("does not add a second brand config", () => {
    const dir = fixture();
    write(dir, "brand.config.ts", "keep me\n");
    expect(runInit(["--non-ui"], dir, false)).toBe(0);
    expect(read(dir, "brand.config.ts")).toBe("keep me\n");
    expect(() => read(dir, "brand.config.mjs")).toThrow();
  });

  test("does not add a second oxlint config", () => {
    const dir = fixture();
    write(dir, ".oxlintrc.json", '{"rules":{"no-debugger":"error"}}\n');
    const result = run(dir, ["init", "--non-ui"]);
    expect(result.status).toBe(0);
    expect(result.output).toContain("skipped oxlint.config.ts (.oxlintrc.json exists");
    expect(read(dir, ".oxlintrc.json")).toContain("no-debugger");
    expect(() => read(dir, "oxlint.config.ts")).toThrow();
  });

  test("never overwrites without --force", () => {
    const dir = fixture();
    write(dir, "brand.config.ts", "keep me\n");
    const result = run(dir, ["init", "--non-ui"]);
    expect(result.status).toBe(0);
    expect(read(dir, "brand.config.ts")).toBe("keep me\n");
    expect(result.output).toContain("skipped brand.config.ts");
    expect(run(dir, ["init", "--non-ui", "--force"]).status).toBe(0);
    expect(read(dir, "brand.config.ts")).not.toBe("keep me\n");
  });
});

describe("lint", () => {
  test("runs the shared rules and merges a consumer config", () => {
    const dir = fixture(["brand-check", "oxlint"]);
    expect(run(dir, ["init", "--non-ui"]).status).toBe(0);
    write(dir, "src/bad.ts", "export const value: any = 1;\n");
    write(dir, "src/clean.ts", "export function add(a: number): number {\n  return a + 1;\n}\n");
    const bad = run(dir, ["lint", "src/bad.ts"]);
    expect(bad.status).toBe(1);
    expect(bad.output).toContain("no-explicit-any");
    expect(run(dir, ["lint", "src/clean.ts"]).status).toBe(0);
    write(dir, ".oxlintrc.json", '{\n  // consumer rules\n  "rules": { "no-debugger": "error" },\n}\n');
    write(dir, "src/debug.ts", "debugger;\n");
    const merged = run(dir, ["lint", "src/debug.ts"]);
    expect(merged.status).toBe(1);
    expect(merged.output).toContain("no-debugger");
  });

  test("a consumer oxlint config can extend the preset directly", () => {
    const dir = fixture(["brand-check", "oxlint"]);
    write(
      dir,
      "oxlint.config.ts",
      'import { defineConfig } from "oxlint";\nimport base from "@hmziqrs/brand-check/oxlint";\n\nexport default defineConfig({ extends: [base] });\n',
    );
    write(dir, "src/bad.ts", "export const value: any = 1;\n");
    const result = Bun.spawnSync([process.execPath, join(dir, "node_modules/oxlint/bin/oxlint"), "src/bad.ts"], {
      cwd: dir,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.exitCode).toBe(1);
    expect(`${result.stdout.toString()}${result.stderr.toString()}`).toContain("no-explicit-any");
  });

  test("adds the type-aware preset only when oxlint-tsgolint is installed", async () => {
    for (const [links, aware] of [
      [["brand-check", "oxlint"], false],
      [["brand-check", "oxlint", "oxlint-tsgolint"], true],
    ] as const) {
      const dir = fixture(links);
      const setup = await prepareLint(["src"], dir);
      if (typeof setup === "string") throw new Error(setup);
      const config = setup.args[setup.args.indexOf("-c") + 1] ?? "";
      const source = read(dir, basename(config));
      setup.cleanup();
      expect(source).toContain('/oxlint.js"');
      expect(source.includes("type-aware.js")).toBe(aware);
      expect(setup.args.includes("--type-aware")).toBe(aware);
      expect(existsSync(config)).toBe(false);
    }
  });

  test("passes a consumer config that extends the preset with -c instead of wrapping it", async () => {
    const aware = fixture(["brand-check", "oxlint", "oxlint-tsgolint"]);
    write(
      aware,
      "oxlint.config.mjs",
      'import base from "@hmziqrs/brand-check/oxlint";\nimport typeAware from "@hmziqrs/brand-check/oxlint/type-aware";\n\nexport default { extends: [base, typeAware] };\n',
    );
    const awareSetup = await prepareLint(["src"], aware);
    if (typeof awareSetup === "string") throw new Error(awareSetup);
    awareSetup.cleanup();
    expect(awareSetup.args).toContain(join(aware, "oxlint.config.mjs"));
    expect(awareSetup.args).toContain("--type-aware");

    const dir = fixture(["brand-check", "oxlint"]);
    write(
      dir,
      "oxlint.config.mjs",
      'import base from "@hmziqrs/brand-check/oxlint";\n\nexport default { extends: [base], overrides: [{ files: ["**/src/**"], rules: { "no-console": "off" } }] };\n',
    );
    const setup = await prepareLint(["src"], dir);
    if (typeof setup === "string") throw new Error(setup);
    setup.cleanup();
    expect(setup.args).toContain(join(dir, "oxlint.config.mjs"));
    expect(readdirSync(dir).filter((name: string) => name.startsWith(".hmziq-brand-oxlint-"))).toEqual([]);
    write(dir, "src/log.ts", "console.log(1);\n");
    write(dir, "src/bad.ts", "export const value: any = 1;\n");
    expect(run(dir, ["lint", "src/log.ts"]).status).toBe(0);
    expect(run(dir, ["lint", "src/bad.ts"]).output).toContain("no-explicit-any");
  });

  test("wraps a consumer config with only the presets it does not extend", async () => {
    const dir = fixture(["brand-check", "oxlint", "oxlint-tsgolint"]);
    write(
      dir,
      "oxlint.config.mjs",
      'import base from "@hmziqrs/brand-check/oxlint";\n\nexport default { extends: [{ extends: [base] }] };\n',
    );
    const setup = await prepareLint(["src"], dir);
    if (typeof setup === "string") throw new Error(setup);
    const source = read(dir, basename(setup.args[setup.args.indexOf("-c") + 1] ?? ""));
    setup.cleanup();
    expect(source).toContain("type-aware.js");
    expect(source).not.toContain('/oxlint.js"');
    expect(source).toContain("oxlint.config.mjs");
  });

  test("extendsPreset matches by identity, by value and through nested extends", () => {
    expect(extendsPreset({ extends: [base] }, base)).toBe(true);
    expect(extendsPreset({ extends: [structuredClone(base)] }, base)).toBe(true);
    expect(extendsPreset({ extends: [{ extends: [base] }] }, base)).toBe(true);
    expect(extendsPreset({ extends: [typeAware] }, base)).toBe(false);
    expect(extendsPreset({ rules: {} }, base)).toBe(false);
    expect(extendsPreset(null, base)).toBe(false);
  });

  test("reports a TypeScript config Node cannot load", () => {
    expect(typescriptConfigError("/repo/oxlint.config.ts", false)).toContain("Node >=22.18");
    expect(typescriptConfigError("/repo/oxlint.config.ts", "strip")).toBeNull();
    expect(typescriptConfigError("/repo/oxlint.config.mjs", false)).toBeNull();
    expect(typescriptConfigError("/repo/.oxlintrc.json", false)).toBeNull();
  });

  test("honors a config passed on the command line", () => {
    const dir = fixture(["brand-check", "oxlint"]);
    write(dir, "custom.json", '{"rules":{"no-debugger":"error"}}\n');
    write(dir, "src/debug.ts", "debugger;\n");
    const result = run(dir, ["lint", "-c", "custom.json", "src/debug.ts"]);
    expect(result.status).toBe(1);
    expect(result.output).toContain("no-debugger");
  });

  test("explains how to install oxlint", () => {
    const dir = fixture();
    const result = run(dir, ["lint"]);
    expect(result.status).toBe(2);
    expect(result.output).toContain("bun add -D oxlint");
  });
});

describe("fmt", () => {
  test("formats and checks with the shared config", () => {
    const dir = fixture(["oxfmt"]);
    write(dir, "src/messy.ts", "const value={a:1,b:2}\n");
    expect(run(dir, ["fmt", "--check", "src/messy.ts"]).status).toBe(1);
    expect(run(dir, ["fmt", "src/messy.ts"]).status).toBe(0);
    expect(read(dir, "src/messy.ts")).toBe("const value = { a: 1, b: 2 };\n");
    expect(run(dir, ["fmt", "--check", "src/messy.ts"]).status).toBe(0);
  });

  test("a consumer config wins over the shared config", () => {
    const dir = fixture(["oxfmt"]);
    write(dir, ".oxfmtrc.json", '{ "singleQuote": true }\n');
    write(dir, "src/quotes.ts", 'const value = "hi";\n');
    expect(run(dir, ["fmt", "src/quotes.ts"]).status).toBe(0);
    expect(read(dir, "src/quotes.ts")).toBe("const value = 'hi';\n");
  });

  test("a local .oxfmtrc.json is merged on top of the shared config", () => {
    const dir = fixture(["oxfmt"]);
    write(dir, ".oxfmtrc.json", '{\n  // only ignores\n  "ignorePatterns": ["generated/**"],\n}\n');
    const long = `export const value = [${Array.from({ length: 9 }, (_, index) => `"item-${index}"`).join(", ")}];\n`;
    expect(long.length).toBeGreaterThan(100);
    expect(long.length).toBeLessThan(120);
    write(dir, "src/long.ts", long);
    write(dir, "generated/messy.ts", "const value={a:1}\n");
    write(dir, "dist/messy.js", "const value={a:1}\n");
    write(dir, ".astro/messy.ts", "const value={a:1}\n");
    const result = run(dir, ["fmt", "--check", "src", "generated", "dist", ".astro"]);
    expect(result.output).not.toContain("messy");
    expect(result.status).toBe(0);
    expect(read(dir, "src/long.ts")).toBe(long);
    expect(readdirSync(dir).filter((name: string) => name.startsWith(".hmziq-brand-oxfmt-"))).toEqual([]);
  });

  test("a local .oxfmtrc.json ignorePatterns still leaves the other files reported", () => {
    const dir = fixture(["oxfmt"]);
    write(dir, ".oxfmtrc.json", '{ "ignorePatterns": ["generated/**"] }\n');
    write(dir, "src/messy.ts", "const value={a:1}\n");
    write(dir, "generated/messy.ts", "const value={a:1}\n");
    const result = run(dir, ["fmt", "--check", "src", "generated"]);
    expect(result.status).toBe(1);
    expect(result.output).toContain("src/messy.ts");
    expect(result.output).not.toContain("generated/messy.ts");
    expect(readdirSync(dir).filter((name: string) => name.startsWith(".hmziq-brand-"))).toEqual([]);
  });

  test("the default ignores apply without a local config", () => {
    const dir = fixture(["oxfmt"]);
    write(dir, "src/clean.ts", "export const value = 1;\n");
    write(dir, "dist/messy.js", "const value={a:1}\n");
    write(dir, ".wrangler/messy.js", "const value={a:1}\n");
    const result = run(dir, ["fmt", "--check", "src", "dist", ".wrangler"]);
    expect(result.output).not.toContain("messy");
    expect(result.status).toBe(0);
  });

  test("mergeFmtConfig layers local keys and unions ignorePatterns", () => {
    const merged = mergeFmtConfig(
      { printWidth: 120, semi: true, ignorePatterns: ["**/dist/**"] },
      { semi: false, ignorePatterns: ["gen/**", "**/dist/**"] },
      ["tmp.json"],
    );
    expect(merged).toEqual({ printWidth: 120, semi: false, ignorePatterns: ["**/dist/**", "gen/**", "tmp.json"] });
  });

  test("explains how to install oxfmt", () => {
    const dir = fixture();
    const result = run(dir, ["fmt"]);
    expect(result.status).toBe(2);
    expect(result.output).toContain("bun add -D oxfmt");
  });
});

describe("an interrupted run", () => {
  const tempConfigs = (dir: string): string[] =>
    readdirSync(dir).filter((name: string) => name.startsWith(".hmziq-brand-"));

  function slowTool(name: "oxfmt" | "oxlint"): string {
    const dir = fixture(["brand-check"]);
    write(
      dir,
      `node_modules/${name}/package.json`,
      JSON.stringify({ name, version: "0.0.0", bin: { [name]: `bin/${name}.js` } }),
    );
    write(dir, `node_modules/${name}/bin/${name}.js`, "setTimeout(() => {}, 30000);\n");
    return dir;
  }

  async function interrupt(command: "fmt" | "lint", signal: "SIGINT" | "SIGTERM" | "SIGHUP") {
    const dir = slowTool(command === "fmt" ? "oxfmt" : "oxlint");
    const cli = Bun.spawn([process.execPath, bin, command], { cwd: dir, stdout: "ignore", stderr: "ignore" });
    const started = Date.now();
    while (tempConfigs(dir).length === 0 && Date.now() - started < 10000) await Bun.sleep(20);
    const during = tempConfigs(dir);
    cli.kill(signal);
    const exitCode = await cli.exited;
    return { during, after: tempConfigs(dir), exitCode };
  }

  for (const command of ["fmt", "lint"] as const) {
    for (const [signal, code] of [
      ["SIGINT", 130],
      ["SIGTERM", 143],
      ["SIGHUP", 129],
    ] as const) {
      test(`${command} leaves no temp config in the project root after ${signal}`, async () => {
        const result = await interrupt(command, signal);
        expect(result.during).toHaveLength(1);
        expect(result.after).toEqual([]);
        expect(result.exitCode).toBe(code);
      });
    }
  }
});

describe("parseJsonc", () => {
  test("strips comments and trailing commas without touching strings", () => {
    const value = parseJsonc('{\n  // line\n  "a": "// not a comment",\n  /* block */ "b": 2,\n}\n');
    expect(value).toEqual({ a: "// not a comment", b: 2 });
  });
});
