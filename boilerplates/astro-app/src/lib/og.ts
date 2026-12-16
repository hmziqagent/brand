import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";
import { color, readTheme, svgPaint } from "@hmziqrs/brand-core/color";
import { ogCardFor, renderOgPng, type OgCtx, type OgEntryLike } from "@hmziqrs/brand-core/og";
import site from "../site";

const require = createRequire(import.meta.url);

function fontFile(name: string): string {
  return require.resolve("@hmziqrs/brand-core/assets/fonts/" + name);
}

const ctx: OgCtx = {
  Resvg,
  fontFiles: ["onest-latin-400-normal.ttf", "onest-latin-500-normal.ttf", "onest-latin-600-normal.ttf"].map(fontFile),
  color,
  svgPaint,
};

const themeDark = readTheme(
  ["palette.css", "system.css"]
    .map((file) => readFileSync(require.resolve("@hmziqrs/brand-core/" + file), "utf8"))
    .join("\n"),
).dark;

export function ogPng(entry: OgEntryLike | null): Buffer {
  return renderOgPng(ctx, themeDark, site, ogCardFor(entry, site));
}
