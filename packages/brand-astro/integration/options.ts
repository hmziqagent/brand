import { z } from "astro/zod";
import type { BrandExtension, ResolvedBrandOptions } from "./types.ts";

const isHook = (value: unknown) => typeof value === "function";
const setupHook = z.custom<NonNullable<BrandExtension["hooks"]["brand:setup"]>>(isHook, {
  message: "Expected a function",
});
const buildDoneHook = z.custom<NonNullable<BrandExtension["hooks"]["brand:build:done"]>>(isHook, {
  message: "Expected a function",
});

const extension = z.object({
  name: z.string().min(1),
  hooks: z
    .object({
      "brand:setup": setupHook.optional(),
      "brand:build:done": buildDoneHook.optional(),
    })
    .strict()
    .default({}),
});

export const optionsSchema = z
  .object({
    site: z.string().min(1).optional(),
    markdown: z.boolean().default(true),
    fonts: z.boolean().default(true),
    tailwind: z.boolean().default(true),
    css: z.enum(["auto", "all"]).default("auto"),
    aliases: z.record(z.string().min(1), z.string().min(1)).default({}),
    textures: z.union([z.enum(["auto", "all"]), z.array(z.string().min(1))]).default("auto"),
    texturesPath: z.string().min(1).default("_brand/textures/"),
    icons: z.boolean().default(true),
    check: z.union([z.literal(false), z.enum(["warn", "error"])]).default("warn"),
    extensions: z.array(extension).default([]),
    search: z
      .union([
        z.literal(false),
        z.literal(true).transform(() => ({})),
        z
          .object({
            siteDir: z.string().min(1).optional(),
            outputPath: z.string().min(1).optional(),
          })
          .strict(),
      ])
      .default(false),
    i18n: z
      .union([
        z.literal(false),
        z.literal("auto"),
        z
          .object({
            project: z.string().min(1).optional(),
            outdir: z.string().min(1).optional(),
            alias: z.string().min(2).optional(),
            strategy: z.array(z.string().min(1)).optional(),
          })
          .strict(),
      ])
      .default("auto"),
  })
  .strict();

export function parseOptions(input: unknown): ResolvedBrandOptions {
  const result = optionsSchema.safeParse(input ?? {});
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  ${issue.path.join(".") || "(options)"}: ${issue.message}`);
    throw new Error(`@hmziqrs/brand-astro: invalid brand() options\n${lines.join("\n")}`);
  }
  return result.data;
}
