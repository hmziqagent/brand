import { fontWeights, light, radii } from "./tokens.ts";

export type EmailTokens = {
  background: string;
  card: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  brand: string;
  onBrand: string;
  link: string;
};

export const emailTokens: Readonly<EmailTokens> = {
  background: light.muted.solid,
  card: light.card.solid,
  foreground: light.foreground.solid,
  muted: light.muted.solid,
  mutedForeground: light.mutedForeground.solid,
  border: light.border.solid,
  brand: light.brand.solid,
  onBrand: light.onBrand.solid,
  link: light.brandInk.solid,
};

export const emailFonts = {
  sans: "Onest, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
} as const;

const t = emailTokens;
const px = (n: number) => `${Math.round(n)}px`;

export const emailStyles = {
  body: `margin:0;padding:0;width:100%;background-color:${t.background};color:${t.foreground};font-family:${emailFonts.sans};-webkit-text-size-adjust:100%;`,
  outer: `width:100%;background-color:${t.background};`,
  container: "width:100%;max-width:560px;margin:0 auto;",
  header: `padding:0 0 24px 0;font-family:${emailFonts.sans};`,
  wordmark: `color:${t.foreground};font-family:${emailFonts.sans};font-size:20px;line-height:24px;font-weight:${fontWeights.semibold};letter-spacing:-0.02em;text-decoration:none;`,
  square: `display:inline-block;width:8px;height:8px;margin-left:4px;background-color:${t.brand};vertical-align:baseline;`,
  card: `background-color:${t.card};border:1px solid ${t.border};border-radius:${px(radii.card.px)};padding:32px;color:${t.foreground};font-family:${emailFonts.sans};font-size:16px;line-height:26px;`,
  heading: `margin:0 0 16px 0;color:${t.foreground};font-family:${emailFonts.sans};font-size:24px;line-height:30px;font-weight:${fontWeights.semibold};letter-spacing:-0.02em;`,
  paragraph: `margin:0 0 16px 0;color:${t.foreground};font-family:${emailFonts.sans};font-size:16px;line-height:26px;`,
  muted: `color:${t.mutedForeground};`,
  link: `color:${t.link};text-decoration:underline;`,
  button: `display:inline-block;padding:12px 20px;background-color:${t.brand};color:${t.onBrand};border-radius:${px(radii.button.px)};font-family:${emailFonts.sans};font-size:16px;line-height:20px;font-weight:${fontWeights.medium};text-decoration:none;`,
  hr: `border:0;border-top:1px solid ${t.border};margin:24px 0;height:0;`,
  code: `font-family:${emailFonts.mono};font-size:14px;background-color:${t.muted};border-radius:4px;padding:2px 4px;`,
  footer: `padding:24px 8px 0 8px;color:${t.mutedForeground};font-family:${emailFonts.sans};font-size:13px;line-height:20px;text-align:center;`,
  footerLink: `color:${t.mutedForeground};text-decoration:underline;`,
} as const;

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (c) => entities[c] ?? c);

export function safeHref(url: string): string {
  const trimmed = url.trim();
  if (!/^(?:https?:|mailto:)/i.test(trimmed))
    throw new Error(`Email links must be http(s) or mailto, got ${JSON.stringify(url)}`);
  return escapeHtml(trimmed);
}

export function emailButton(input: { href: string; label: string }): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:${px(radii.button.px)};background-color:${t.brand};"><a href="${safeHref(input.href)}" style="${emailStyles.button}">${escapeHtml(input.label)}</a></td></tr></table>`;
}

export type EmailShellStrings = {
  reason: (siteName: string) => string;
  unsubscribe: string;
};

export interface EmailShellInput {
  subject: string;
  siteName: string;
  siteUrl: string;
  unsubscribeUrl: string;
  bodyHtml: string;
  preheader?: string;
  lang?: string;
  strings: EmailShellStrings;
}

const preheaderPad = "&#847;&zwnj;&nbsp;".repeat(60);

export function renderEmailShell(input: EmailShellInput): string {
  const name = escapeHtml(input.siteName);
  const site = safeHref(input.siteUrl);
  const preheader = input.preheader?.trim()
    ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;">${escapeHtml(input.preheader.trim())}${preheaderPad}</div>`
    : "";
  return [
    "<!doctype html>",
    `<html lang="${escapeHtml(input.lang ?? "en")}" xmlns="http://www.w3.org/1999/xhtml">`,
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="x-apple-disable-message-reformatting">',
    '<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">',
    '<meta name="color-scheme" content="light">',
    '<meta name="supported-color-schemes" content="light">',
    `<title>${escapeHtml(input.subject)}</title>`,
    "</head>",
    `<body style="${emailStyles.body}">`,
    preheader,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${emailStyles.outer}"><tr><td align="center" style="padding:32px 16px;">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${emailStyles.container}">`,
    `<tr><td style="${emailStyles.header}"><a href="${site}" style="${emailStyles.wordmark}">${name}</a><span style="${emailStyles.square}"></span></td></tr>`,
    `<tr><td style="${emailStyles.card}">${input.bodyHtml}</td></tr>`,
    `<tr><td style="${emailStyles.footer}">${escapeHtml(input.strings.reason(input.siteName))}<br><a href="${site}" style="${emailStyles.footerLink}">${name}</a> &middot; <a href="${safeHref(input.unsubscribeUrl)}" style="${emailStyles.footerLink}">${escapeHtml(input.strings.unsubscribe)}</a></td></tr>`,
    "</table>",
    "</td></tr></table>",
    "</body>",
    "</html>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n")
    .concat("\n");
}
