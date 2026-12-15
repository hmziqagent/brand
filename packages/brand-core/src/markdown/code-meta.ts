import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import type { Element, ElementContent, Root } from "hast";
import { createHighlighterCore, type HighlighterCore, type LanguageInput } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "shiki/langs/bash.mjs";
import json from "shiki/langs/json.mjs";
import python from "shiki/langs/python.mjs";
import rust from "shiki/langs/rust.mjs";
import toml from "shiki/langs/toml.mjs";
import typescript from "shiki/langs/typescript.mjs";
import { brandCode } from "../code-theme.ts";
import { el, text } from "./hast.ts";

const blockClass = "relative overflow-hidden rounded-card border";
const barClass = "flex h-10 items-center justify-between gap-4 border-b pe-2 ps-4";
const preClass =
  "overflow-x-auto px-4 py-4 font-mono outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset text-code text-(--code-foreground)";

const defaultLangs = [bash, json, python, rust, toml, typescript];

type CodeMetaOptions = {
  langs?: LanguageInput[];
};

function titleOf(meta: string | undefined): string | undefined {
  const quoted = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(meta ?? "");
  return quoted?.[1] ?? quoted?.[2];
}

type Token = { content: string; color?: string };

function tokenize(highlighter: HighlighterCore, code: string, lang: string | undefined): Token[][] {
  if (lang && lang !== "text") {
    try {
      return highlighter.codeToTokens(code, { lang, theme: "brand" }).tokens;
    } catch {}
  }
  return code.split("\n").map((line) => [{ content: line }]);
}

export const codeMeta: Plugin<[CodeMetaOptions?], Root> = function (options) {
  const langs = [...defaultLangs, ...(options?.langs ?? [])];
  let pending: Promise<HighlighterCore> | undefined;
  const ensure = () => {
    pending ??= createHighlighterCore({ themes: [brandCode], langs, engine: createJavaScriptRegexEngine() }).catch(
      (error: unknown) => {
        pending = undefined;
        throw error;
      },
    );
    return pending;
  };

  return async (tree) => {
    const fences: {
      pre: Element;
      at: { parent: Element | Root; index: number };
      lang: string | undefined;
      label: string | undefined;
    }[] = [];
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || index === undefined || !parent) return;
      const code = node.children[0];
      if (!code || code.type !== "element" || code.tagName !== "code") return;
      const language = (code.properties.className ?? []).find(
        (name): name is string => typeof name === "string" && name.startsWith("language-"),
      );
      const meta = (code.data as { meta?: string } | undefined)?.meta;
      if (!language && !meta) return;
      fences.push({
        pre: node,
        at: { parent, index },
        lang: language?.slice("language-".length),
        label: titleOf(meta),
      });
    });

    if (!fences.length) return;
    const highlighter = await ensure();
    for (const fence of fences) {
      const source = fence.pre.children
        .filter((child): child is Element => child.type === "element" && child.tagName === "code")
        .flatMap((code) => code.children)
        .map((child) => (child.type === "text" ? child.value : ""))
        .join("")
        .replace(/\n$/, "");
      const tokens: ElementContent[] = [];
      tokenize(highlighter, source, fence.lang).forEach((line, i) => {
        if (i) tokens.push(text("\n"));
        for (const token of line) {
          tokens.push(
            token.color
              ? el("span", { style: `color:${token.color}` }, text(token.content))
              : el("span", {}, text(token.content)),
          );
        }
      });
      fence.pre.properties = { tabIndex: 0, class: preClass };
      fence.pre.children = [el("code", {}, ...tokens)];
      fence.at.parent.children[fence.at.index] = el(
        "div",
        { dataSlot: "code-block", class: blockClass },
        ...(fence.label
          ? [el("div", { class: barClass }, el("span", { class: "text-xs text-muted-foreground" }, text(fence.label)))]
          : []),
        fence.pre,
      );
    }
  };
};
