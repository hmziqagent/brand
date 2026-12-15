import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { CREDIT_LABEL, KIT_URL } from "../packages/brand-core/src/credit.ts";
import { neutral } from "../brand.config.ts";
import { freshSite, root, walk } from "./fresh-site-lib.ts";

const args = process.argv.slice(2);
const keep = args.includes("--keep");
const sourceOnly = args.includes("--source");
const selfTestOnly = args.includes("--self-test");
const started = performance.now();

export type Hit = { line: number; match: string; text: string };

const PATTERNS: RegExp[] = [
  /hmziq/gi,
  /hamza/gi,
  /freeoxide/gi,
  /claude-multi/gi,
  /oxlabs/gi,
  /supernsh/gi,
  /rustslop/gi,
  /gpui-/gi,
  /torii\.tools/gi,
  /nutter\.tools/gi,
  /vibekit/gi,
];
const SYMBOL = /(?<=["'`>])Hq(?=["'`<])/g;

function sanitize(line: string): string {
  return line
    .replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, " ")
    .replace(/[A-Za-z0-9+/]{80,}={0,2}/g, " ")
    .replace(/@hmziq(?:rs)?\\?\/[^\s"'`)\],;]*/g, " ")
    .replace(/virtual:hmziq\/[\w-]+/g, " ")
    .replace(/\bhmziq:[\w:-]+/g, " ");
}

export function scanText(text: string): Hit[] {
  const hits: Hit[] = [];
  const lines = text.split("\n");
  for (const [i, raw] of lines.entries()) {
    const line = sanitize(raw);
    for (const pattern of [...PATTERNS, SYMBOL]) {
      for (const match of line.matchAll(pattern)) {
        const at = match.index ?? 0;
        const snippet = line.length <= 160 ? line.trim() : `…${line.slice(Math.max(0, at - 70), at + 70).trim()}…`;
        hits.push({ line: i + 1, match: match[0], text: snippet });
      }
    }
  }
  return hits;
}

const TEXT = new Set([
  ".ts",
  ".js",
  ".mjs",
  ".cjs",
  ".mts",
  ".astro",
  ".svelte",
  ".css",
  ".json",
  ".html",
  ".md",
  ".svg",
  ".txt",
  ".xml",
  ".webmanifest",
  ".map",
]);

function exempt(rel: string): boolean {
  const name = basename(rel);
  return (
    rel.includes("/node_modules/") ||
    rel.includes("/dist/") ||
    /(^|\/)src\/(lib\/)?paraglide\//.test(rel) ||
    rel.startsWith("packages/brand-core/src/presets/") ||
    rel === "packages/brand-core/src/credit.ts" ||
    neutral.includes(rel) ||
    rel.startsWith("packages/brand-svelte/src/lib/docs/") ||
    /\.stories\./.test(name) ||
    /^stor(y|ies)/i.test(name) ||
    /stories-data/i.test(name) ||
    /(^|\/)(test|tests|__tests__)\//.test(rel) ||
    /\.(test|spec)\./.test(name) ||
    rel === "packages/brand-core/src/shaders/textures.json"
  );
}

function* files(dir: string): Generator<string> {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

function shippedFiles(): string[] {
  const out: string[] = [];
  for (const dir of [
    "packages/brand-core/src",
    "packages/brand-astro/src",
    "packages/brand-astro/integration",
    "packages/brand-svelte/src/lib",
  ]) {
    for (const file of files(join(root, dir))) out.push(file);
  }
  const core = join(root, "packages/brand-core");
  for (const name of readdirSync(core)) {
    if (/\.(css|js|d\.ts)$/.test(name) && statSync(join(core, name)).isFile()) out.push(join(core, name));
  }
  return out.filter((file) => TEXT.has(extname(file)) && !exempt(relative(root, file)));
}

function starterFiles(): string[] {
  const out: string[] = [];
  for (const app of ["boilerplates/astro-app", "boilerplates/svelte-app"]) {
    for (const file of files(join(root, app, "src"))) out.push(file);
    for (const name of ["README.md", "package.json"])
      if (existsSync(join(root, app, name))) out.push(join(root, app, name));
  }
  return out.filter((file) => TEXT.has(extname(file)) && !exempt(relative(root, file)));
}

{
  const read = (name: string) => readFileSync(join(root, "scripts/examples", name), "utf8");
  const failing = read("neutral-failing.astro");
  const expected = failing
    .split("\n")
    .map((line, i) => (/(\/\/|<!--) hits?:/.test(line) ? i + 1 : 0))
    .filter(Boolean);
  const caughtLines = new Set(scanText(failing).map((hit) => hit.line));
  const missed = expected.filter((line) => !caughtLines.has(line));
  const extra = [...caughtLines].filter((line) => !expected.includes(line));
  const passing = scanText(read("neutral-passing.astro"));
  if (missed.length || extra.length || passing.length || !expected.length) {
    if (missed.length)
      console.error(`scripts/examples/neutral-failing.astro lines ${missed.join(", ")} no longer trip the check.`);
    if (extra.length)
      console.error(
        `scripts/examples/neutral-failing.astro lines ${extra.join(", ")} trip the check but are not marked.`,
      );
    for (const hit of passing)
      console.error(
        `scripts/examples/neutral-passing.astro:${hit.line} should pass but trips on "${hit.match}": ${hit.text}`,
      );
    process.exit(1);
  }
  console.log(`Self-test: ${expected.length} marked lines caught, the passing example is clean.`);
  if (selfTestOnly) process.exit(0);
}

const shipped = [...shippedFiles(), ...starterFiles()];
let sourceHits = 0;
for (const file of shipped) {
  for (const hit of scanText(readFileSync(file, "utf8"))) {
    sourceHits++;
    console.error(`${relative(root, file)}:${hit.line}: "${hit.match}"  ${hit.text}`);
  }
}
if (sourceHits)
  console.error(`Source: ${sourceHits} identity hit${sourceHits === 1 ? "" : "s"} in shipped kit and starter source.`);
else console.log(`Source: ${shipped.length} shipped kit and starter files name no one.`);
if (sourceOnly) process.exit(sourceHits ? 1 : 0);

const fresh = freshSite({ prefix: "brand-neutral-", name: "brand-neutral", keep });

fresh.write(
  "astro.config.mjs",
  `import { defineConfig } from "astro/config"
import brand from "@hmziqrs/brand-astro/integration"

export default defineConfig({
  site: "https://acme.test",
  integrations: [brand({ site: "./src/site.ts", check: false })],
})
`,
);
const siteModule = (credit: boolean) => `import { defineSite } from "@hmziqrs/brand-core/site"

// A stealth site: no author, socials, family or maker.
export default defineSite({
  id: "acme",
  name: "Acme",
  url: "https://acme.test",
  tagline: "Tools for making things.",
  nav: [{ label: "Posts", href: "/post" }, { label: "Legal", href: "/legal" }],
  cta: { label: "Subscribe", href: "/newsletter" },
  footer: { columns: [{ title: "Read", links: [{ label: "Posts", href: "/post" }, { label: "RSS", href: "/rss.xml" }] }] },
  newsletter: { action: "/api/subscribe", mode: "json", note: "One email a month." },
  feeds: { rss: "/rss.xml" },
  credit: ${credit},
})
`;
const layout = `---
import "../styles/global.css"
import SiteLayout from "#brand/blocks/site/site-layout.astro"
import ConsentBanner from "#brand/components/consent-banner.astro"

interface Props { title: string; footer?: "calm" | "columns" | "simple" | "minimal" }
const { title, footer } = Astro.props
---
<SiteLayout head={{ title, description: "An Acme page." }} path={Astro.url.pathname} footer={footer ? { variant: footer } : {}}>
  <slot />
  <ConsentBanner slot="after" policy="/legal" />
</SiteLayout>
`;
fresh.write("src/layouts/Site.astro", layout);
fresh.write(
  "src/pages/index.astro",
  `---
import Site from "../layouts/Site.astro"
import Section from "#brand/blocks/site/section.astro"
import PageIntro from "#brand/blocks/site/page-intro.astro"
import Mark from "#brand/components/mark.astro"
import Wordmark from "#brand/components/wordmark.astro"
import NewsletterForm from "#brand/components/newsletter-form.astro"
import { site } from "#brand/site.ts"
---
<Site title="Acme">
  <PageIntro title="Acme" lede="Tools for making things." />
  <Section title="Signup">
    <Wordmark name={site.wordmark} />
    <Mark symbol={site.author?.symbol ?? "Ac"} />
    <NewsletterForm config={{ action: "/api/subscribe", mode: "json" }} variant="stacked" />
  </Section>
</Site>
`,
);
fresh.write(
  "src/pages/calm.astro",
  `---
import Site from "../layouts/Site.astro"
import PageIntro from "#brand/blocks/site/page-intro.astro"
---
<Site title="Calm" footer="calm"><PageIntro title="Calm footer" lede="The calm variant." /></Site>
`,
);
fresh.write(
  "src/pages/post.astro",
  `---
import Site from "../layouts/Site.astro"
import PostArticle from "#brand/blocks/content/post-article.astro"
import ShareBar from "#brand/blocks/content/share-bar.astro"
const post = { title: "A post", summary: "What it says.", date: "2026-05-10", topic: "notes", href: "/post", tags: ["one"] }
const url = "https://acme.test/post"
---
<Site title="A post">
  <PostArticle post={post} url={url} toc={[{ id: "one", label: "One" }]} related={[{ ...post, title: "Another" }]}>
    <h2 id="one">One</h2><p>Body.</p>
    <ShareBar url={url} title={post.title} variant="tiles" />
  </PostArticle>
</Site>
`,
);
fresh.write(
  "src/pages/404.astro",
  `---
import Site from "../layouts/Site.astro"
import NotFoundPage from "#brand/blocks/content/not-found-page.astro"
---
<Site title="Not found"><NotFoundPage data={{ title: "Not found", lede: "Nothing lives here.", status: "404", home: { label: "Home", href: "/" } }} /></Site>
`,
);
fresh.write(
  "src/pages/legal.astro",
  `---
import Site from "../layouts/Site.astro"
import LegalDocument from "#brand/blocks/content/legal-document.astro"
const doc = { id: "privacy", title: "Privacy", updated: "2026-05-10", lede: "We keep little.", sections: [{ title: "Scope", blocks: [["p", "This covers the site."]] }], ask: "Write to us." } as const
---
<Site title="Privacy"><LegalDocument doc={doc} /></Site>
`,
);

const PAGES = ["index.html", "calm/index.html", "post/index.html", "404.html", "legal/index.html"];

function distHits(dist: string, allowCredit: boolean): { problems: string[]; credits: number } {
  const problems: string[] = [];
  let credits = 0;
  const anchor = new RegExp(
    `<a\\b[^>]*href="${KIT_URL.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}"[^>]*>([\\s\\S]*?)</a>`,
    "g",
  );
  for (const file of walk(dist)) {
    const rel = relative(dist, file);
    for (const hit of scanText(rel)) problems.push(`name ${rel}: "${hit.match}"`);
    if (!TEXT.has(extname(file))) continue;
    let text = readFileSync(file, "utf8");
    if (allowCredit && extname(file) === ".html") {
      let count = 0;
      text = text.replace(anchor, (_whole, inner: string) => {
        count++;
        const words = inner
          .replace(/<[^>]*>/g, "")
          .replace(/\s+/g, " ")
          .trim();
        if (words !== CREDIT_LABEL) problems.push(`${rel}: the credit link reads "${words}", not "${CREDIT_LABEL}"`);
        return "";
      });
      credits += count;
      if (/<footer\b/.test(text) && count !== 1)
        problems.push(`${rel}: ${count} credit links; a page with a footer has exactly one`);
    }
    for (const hit of scanText(text)) problems.push(`${rel}:${hit.line}: "${hit.match}"  ${hit.text}`);
  }
  return { problems, credits };
}

let failed = sourceHits > 0;
for (const credit of [false, true]) {
  fresh.write("src/site.ts", siteModule(credit));
  fresh.run("bun", ["run", "build"]);
  const dist = join(fresh.app, "dist");
  const missing = PAGES.filter((page) => !existsSync(join(dist, page)));
  if (missing.length) {
    console.error(`Built output (credit ${credit}): missing pages ${missing.join(", ")}`);
    failed = true;
  }
  const { problems, credits } = distHits(dist, credit);
  if (problems.length) {
    failed = true;
    console.error(
      `Built output (credit ${credit ? "on" : "off"}): ${problems.length} problem${problems.length === 1 ? "" : "s"}:`,
    );
    for (const line of problems.slice(0, 60)) console.error(`  ${line}`);
    if (problems.length > 60) console.error(`  ... and ${problems.length - 60} more`);
  } else if (credit) {
    console.log(
      `Built output (credit on): ${PAGES.length} pages name no one but the credit link (${credits} credit links).`,
    );
  } else {
    console.log(`Built output (credit off): ${PAGES.length} pages, every dist file and name is neutral.`);
  }
}

const seconds = ((performance.now() - started) / 1000).toFixed(1);
if (failed) {
  console.error(`check:neutral failed (${seconds}s).`);
  fresh.fail();
}
console.log(`The kit ships neutral (${seconds}s).`);
fresh.done();
