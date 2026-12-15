import { parseArgs } from "node:util";
import { checkI18n, i18nFailed, type I18nFinding } from "../i18n.ts";
import type { Command } from "./command.ts";

export const i18nUsage = `Usage: hmziq-brand i18n [options]

Checks a project's Paraglide catalog against the brand message packs:
pathPattern order and plugin version, brand messages present in every locale,
placeholders and plural forms (every variant), overrides of removed keys,
brandkit_* keys outside messages/brand/, region locales brand does not ship,
untranslated text, one translation per short term, Arabic punctuation and
stale compiled messages. It never writes a file.

Options:
  --project <dir>   the inlang project, default project.inlang
  --outdir <dir>    the compiled Paraglide folder, default src/lib/paraglide or src/paraglide
  --allow <text>    text that is the same in every language (repeatable)
  --term <text>     an English term allowed more than one translation (repeatable)
  --strict          warnings fail too
  --format text|json
  -h, --help        show this

Exit 1 on an error (or on a warning with --strict).`;

function print(findings: readonly I18nFinding[]): void {
  for (const finding of findings) {
    const where = [finding.locale, finding.key].filter(Boolean).join(" ");
    console.log(`${finding.level.padEnd(7)} ${finding.code.padEnd(12)} ${where ? `${where}: ` : ""}${finding.message}`);
  }
  const errors = findings.filter((finding) => finding.level === "error").length;
  console.log(`i18n: ${errors} errors, ${findings.length - errors} warnings`);
}

export const i18n: Command = {
  name: "i18n",
  summary: "check the project's messages against the brand message packs",
  usage: i18nUsage,
  async run(argv, cwd) {
    const { values } = parseArgs({
      args: argv,
      allowPositionals: false,
      options: {
        help: { type: "boolean", short: "h", default: false },
        project: { type: "string" },
        outdir: { type: "string" },
        allow: { type: "string", multiple: true },
        term: { type: "string", multiple: true },
        strict: { type: "boolean", default: false },
        format: { type: "string", default: "text" },
      },
    });
    if (values.help) {
      console.log(i18nUsage);
      return 0;
    }
    const findings = await checkI18n({
      cwd,
      project: values.project,
      outdir: values.outdir,
      strict: values.strict,
      allow: values.allow,
      terms: values.term,
    });
    if (values.format === "json") console.log(JSON.stringify(findings, null, 2));
    else print(findings);
    return i18nFailed(findings, values.strict) ? 1 : 0;
  },
};
