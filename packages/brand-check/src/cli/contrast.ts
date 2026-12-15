import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { findConfig } from "../config.ts";
import { contrastPassSummary, contrastRows } from "../contrast-summary.ts";
import type { ContrastReport } from "@hmziqrs/brand-core/contrast";
import type { Command } from "./command.ts";

export const contrastUsage = `Usage: hmziq-brand contrast [options]

Measures the brand's contrast pairs against @hmziqrs/brand-core system.css and a palette.
  With --theme, that palette.css runs in light and dark against system.css.
  Without it, brand.config.ts theme is used; with neither, hmziq's own palette.

Options:
  --theme <palette.css>  the palette to measure (repeatable, overrides config theme)
  --format text|json     output format, default text
  -h, --help             show this

Kit status pairs are included when @hmziqrs/brand-astro is installed.
Every palette must set the tokens exported as paletteTokens from @hmziqrs/brand-core/palette.
Requires @hmziqrs/brand-core to be installed next to @hmziqrs/brand-check.
A pair drawn in the brand color may miss AA in light only. It prints as waived
and does not fail, but it still fails when it misses AA in dark.
Exit 1 when a pair is below AA in dark, or in light without that exception,
a required palette token is missing, or the themes disagree.`;

type Report = ContrastReport;
type Core = { contrastReport(css: string, options?: { palette?: string; kit?: string }): Report };
type Exit = { kind: "exit"; code: number; stream: "out" | "err"; text: string };
type Input = { themes: readonly string[]; format: "text" | "json" };

const stop = (code: number, text: string, stream: "out" | "err" = "err"): Exit => ({
  kind: "exit",
  code,
  stream,
  text,
});
const isExit = (value: unknown): value is Exit =>
  typeof value === "object" && value !== null && "kind" in value && value.kind === "exit";

function parseCli(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h", default: false },
      theme: { type: "string", multiple: true },
      format: { type: "string", default: "text" },
    },
  });
}

function readThemes(files: readonly string[], cwd: string): string[] | Exit {
  const css: string[] = [];
  for (const file of files) {
    const path = resolve(cwd, file);
    try {
      css.push(readFileSync(path, "utf8"));
    } catch {
      return stop(2, `Theme not found: ${file}`);
    }
  }
  return css;
}

async function loadCore(): Promise<Core | Exit> {
  try {
    return await import("@hmziqrs/brand-core/contrast");
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
    if (code === "ERR_MODULE_NOT_FOUND" || code === "MODULE_NOT_FOUND") {
      return stop(2, "The contrast command needs @hmziqrs/brand-core: bun add @hmziqrs/brand-core");
    }
    return stop(2, `Could not load @hmziqrs/brand-core: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function optionalCss(specifier: string, cwd: string): string | undefined {
  const require = createRequire(join(cwd, "package.json"));
  for (const path of [() => fileURLToPath(import.meta.resolve(specifier)), () => require.resolve(specifier)]) {
    try {
      return readFileSync(path(), "utf8");
    } catch {}
  }
  return undefined;
}

function coreCss(file: "system.css" | "palette.css", cwd: string): string | Exit {
  const css = optionalCss(`@hmziqrs/brand-core/${file}`, cwd);
  return css ?? stop(2, `@hmziqrs/brand-core ships no ${file}`);
}

async function resolveInput(argv: string[], cwd: string): Promise<Input | Exit> {
  let parsed: ReturnType<typeof parseCli>;
  try {
    parsed = parseCli(argv);
  } catch (error) {
    return stop(2, `${error instanceof Error ? error.message : String(error)}\n${contrastUsage}`);
  }
  if (parsed.values.help) return stop(0, contrastUsage, "out");
  if (parsed.positionals.length > 0)
    return stop(2, `Unexpected path ${parsed.positionals.join(", ")}. Pass palettes with --theme.\n${contrastUsage}`);
  const format = parsed.values.format;
  if (format !== "text" && format !== "json") return stop(2, "--format must be text or json");
  if (parsed.values.theme !== undefined && parsed.values.theme.length > 0) {
    return { themes: parsed.values.theme.map((file) => resolve(cwd, file)), format };
  }
  let loaded: Awaited<ReturnType<typeof findConfig>>;
  try {
    loaded = await findConfig(cwd, cwd);
  } catch (error) {
    return stop(2, error instanceof Error ? error.message : String(error));
  }
  const configured =
    loaded?.config.theme === undefined
      ? []
      : typeof loaded.config.theme === "string"
        ? [loaded.config.theme]
        : loaded.config.theme;
  return { themes: configured.map((file) => resolve(loaded?.dir ?? cwd, file)), format };
}

function printText(input: Input, report: Report): number {
  for (const row of contrastRows(report.results)) console.log(row);
  for (const gap of report.gaps) console.error(`missing ${gap.mode}: ${gap.tokens.join(", ")}`);
  for (const problem of report.parity) console.error(`parity  ${problem}`);
  if (!report.pass) {
    const counts = [
      report.failed.length > 0 ? `${report.failed.length} pair(s) below AA` : "",
      report.gaps.length > 0 ? "missing palette tokens" : "",
      report.parity.length > 0 ? "theme parity" : "",
    ].filter(Boolean);
    console.error(
      `\nContrast failed: ${counts.join(", ")}. Themes: ${input.themes.length > 0 ? input.themes.join(", ") : "hmziq palette"}.`,
    );
    return 1;
  }
  console.log(`\n${contrastPassSummary(report.results)}`);
  console.log("Light, dark and glass-dark agree on every non-color token.");
  return 0;
}

async function runContrast(argv: string[], cwd: string): Promise<number> {
  const input = await resolveInput(argv, cwd);
  if (isExit(input)) {
    (input.stream === "out" ? console.log : console.error)(input.text);
    return input.code;
  }
  const core = await loadCore();
  if (isExit(core)) {
    console.error(core.text);
    return core.code;
  }
  const system = coreCss("system.css", cwd);
  if (typeof system !== "string") {
    console.error(system.text);
    return system.code;
  }
  const palette = input.themes.length > 0 ? readThemes(input.themes, cwd) : coreCss("palette.css", cwd);
  if (typeof palette !== "string" && !Array.isArray(palette)) {
    console.error(palette.text);
    return palette.code;
  }
  const paletteCss = Array.isArray(palette) ? palette.join("\n") : palette;
  const css = `${paletteCss}\n${system}`;
  const kit = optionalCss("@hmziqrs/brand-astro/styles/kit.css", cwd);
  let report: Report;
  try {
    report = core.contrastReport(css, kit === undefined ? { palette: paletteCss } : { palette: paletteCss, kit });
  } catch (error) {
    console.error(`The theme could not be measured: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }
  if (input.format === "json") {
    console.log(
      JSON.stringify(
        { pass: report.pass, themes: input.themes, results: report.results, gaps: report.gaps, parity: report.parity },
        null,
        2,
      ),
    );
    return report.pass ? 0 : 1;
  }
  return printText(input, report);
}

export const contrast: Command = {
  name: "contrast",
  summary: "measure the contrast pairs in a palette, light and dark",
  usage: contrastUsage,
  run: runContrast,
};
