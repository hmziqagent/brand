import { existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const svelteRoot = join(root, "packages/brand-svelte");
const lib = join(svelteRoot, "src/lib");
const req = createRequire(join(svelteRoot, "package.json"));

const { compile, compileModule } = await import(req.resolve("svelte/compiler"));
const { render } = await import(req.resolve("svelte/server"));
const { createRawSnippet } = await import(req.resolve("svelte"));

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

const paraglide = join(root, "i18n/paraglide");
const appStub = join(root, "scripts/markup/app-stub.ts");

const ALIASES: [RegExp, string][] = [
  [/^\$paraglide\//, `${paraglide}/`],
  [/^\$brand\//, `${lib}/`],
  [/^\$lib\//, `${lib}/`],
];

function candidates(base: string): string[] {
  const out = [base];
  if (base.endsWith(".js")) out.push(base.slice(0, -3) + ".ts", base.slice(0, -3) + ".svelte.ts");
  for (const ext of [".ts", ".svelte", ".svelte.ts", ".js"]) out.push(base + ext);
  for (const index of ["index.ts", "index.svelte", "index.js"]) out.push(join(base, index));
  return out;
}

function resolveAlias(spec: string): string | undefined {
  for (const [pattern, dir] of ALIASES) {
    if (!pattern.test(spec)) continue;
    const base = resolve(dir, spec.replace(pattern, ""));
    const hit = candidates(base).find(isFile);
    if (!hit) throw new Error(`alias ${spec} -> no file for ${base}`);
    return hit;
  }
  return undefined;
}

const runesFor = (filename: string) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true);

Bun.plugin({
  name: "markup-svelte-ssr",
  setup(build) {
    build.onResolve({ filter: /^\$(brand|lib|paraglide)\// }, ({ path }) => {
      const hit = resolveAlias(path);
      if (!hit) throw new Error(`cannot resolve ${path}`);
      return { path: hit };
    });

    build.onLoad({ filter: /\.svelte\.(ts|js)$/ }, async ({ path }) => {
      let source = await Bun.file(path).text();
      source = source.replace(/from\s+["']\$app\/[^"']+["']/g, `from "${appStub}"`);
      if (path.endsWith(".ts")) source = new Bun.Transpiler({ loader: "ts" }).transformSync(source);
      const { js } = compileModule(source, { generate: "server", filename: path });
      return { contents: js.code, loader: "js" };
    });

    build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
      const source = (await Bun.file(path).text()).replace(/from\s+["']\$app\/[^"']+["']/g, `from "${appStub}"`);
      const { js } = compile(source, { generate: "server", filename: path, dev: false, runes: runesFor(path) });
      return { contents: js.code, loader: "js" };
    });
  },
});

const { setBrandSite } = await import(join(lib, "site.ts"));
setBrandSite((await import(join(root, "boilerplates/astro-app/src/site.ts"))).default);

export async function renderSvelte(
  file: string,
  props: Record<string, unknown>,
  slots: Record<string, string> = {},
): Promise<string> {
  const mod = await import(resolve(file));
  const snippets = Object.fromEntries(
    Object.entries(slots).map(([name, html]) => [
      name === "default" ? "children" : name,
      createRawSnippet(() => ({ render: () => html })),
    ]),
  );
  const { head, body } = render(mod.default, { props: { ...props, ...snippets } }) as { head: string; body: string };
  return head + body;
}
