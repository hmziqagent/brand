import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emailButton, emailStyles, emailTokens, escapeHtml, renderEmailShell, safeHref } from "../src/email";
import { light } from "../src/tokens";

const input = {
  subject: "Week 12 <notes>",
  siteName: "Acme & Co",
  siteUrl: "https://acme.test/",
  unsubscribeUrl: "https://acme.test/unsubscribe?u=1&t=2",
  bodyHtml: "<h1>Hello</h1><p>Body</p>",
  preheader: "What's new this week",
  strings: {
    reason: (siteName: string) => `You get this email because you subscribed to ${siteName}.`,
    unsubscribe: "Unsubscribe",
  },
};

describe("email tokens", () => {
  it("uses solid hex colors from the light theme", () => {
    expect(emailTokens.brand).toBe(light.brand.solid);
    expect(emailTokens.foreground).toBe(light.foreground.solid);
    for (const value of Object.values(emailTokens)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("keeps inline styles free of CSS variables and modern color syntax", () => {
    for (const [name, style] of Object.entries(emailStyles)) {
      expect(style, name).not.toMatch(/var\(|oklch|color-mix|rgb\(/);
      expect(style.endsWith(";"), name).toBe(true);
    }
  });
});

describe("renderEmailShell", () => {
  const html = renderEmailShell(input);

  it("renders a full document with the subject, preheader and body", () => {
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("<title>Week 12 &lt;notes&gt;</title>");
    expect(html).toContain("What&#39;s new this week");
    expect(html).toContain("display:none");
    expect(html).toContain(input.bodyHtml);
    expect(html).toContain('<html lang="en"');
  });

  it("escapes the site name and links", () => {
    expect(html).toContain("Acme &amp; Co");
    expect(html).not.toContain("Acme & Co");
    expect(html).toContain('href="https://acme.test/unsubscribe?u=1&amp;t=2"');
    expect(html).toContain('href="https://acme.test/"');
  });

  it("skips an empty preheader and takes custom strings", () => {
    const plain = renderEmailShell({
      ...input,
      preheader: " ",
      lang: "de",
      strings: {
        reason: (siteName: string) => `Du erhältst diese E-Mail, weil du ${siteName} abonniert hast.`,
        unsubscribe: "Abmelden",
      },
    });
    expect(plain).not.toContain("display:none");
    expect(plain).toContain(">Abmelden</a>");
    expect(plain).toContain('<html lang="de"');
  });

  it("refuses links that are not http(s) or mailto", () => {
    expect(() => renderEmailShell({ ...input, unsubscribeUrl: "javascript:alert(1)" })).toThrow(/http/);
    expect(safeHref("mailto:a@b.test")).toBe("mailto:a@b.test");
  });

  it("builds a table button", () => {
    const button = emailButton({ href: "https://acme.test/read", label: "Read <more>" });
    expect(button).toContain('role="presentation"');
    expect(button).toContain("Read &lt;more&gt;");
    expect(button).toContain(emailTokens.brand);
    expect(escapeHtml(`<a href="x">'`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;");
  });

  it("imports nothing from Node or the DOM", () => {
    for (const name of ["email.ts", "tokens.ts"]) {
      const source = readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8");
      const imports = [...source.matchAll(/^import (?!type )[^\n]*from\s+"([^"]+)"/gm)].map((m) => m[1]);
      expect(
        imports.every((path) => path === "./tokens" || path === "./tokens.ts" || path === "./tokens.json"),
        name,
      ).toBe(true);
      expect(source).not.toMatch(/\b(?:document|window|Buffer|process)\b/);
    }
  });
});
