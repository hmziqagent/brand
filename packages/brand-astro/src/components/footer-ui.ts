import { focusRing, type } from "@hmziqrs/brand-core/recipes";
import { platformOf } from "@hmziqrs/brand-core/social";
import type { Social } from "@hmziqrs/brand-core/vocabulary";

export const footerLabel = type.label;

export const footerLink = `rounded-control text-foreground underline decoration-transparent decoration-[1.5px] underline-offset-[5px] transition-[text-decoration-color] duration-150 hover:decoration-brand-ink focus-visible:decoration-brand-ink motion-reduce:transition-none ${focusRing}`;

export const footerLinkBox = `group rounded-control text-foreground ${focusRing}`;

export const footerLinkText =
  "underline decoration-transparent decoration-[1.5px] underline-offset-[5px] transition-[text-decoration-color] duration-150 group-hover:decoration-brand-ink group-focus-visible:decoration-brand-ink motion-reduce:transition-none";

export const footerCredit = `rounded-control text-muted-foreground underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-current focus-visible:text-foreground motion-reduce:transition-none ${focusRing}`;

/** @deprecated use Tag component */
export const footerTag =
  "inline-flex h-5 items-center rounded-control bg-primary/15 px-2 py-0 text-xs font-medium text-brand-ink no-underline";

export type FooterSocial = Social | { label: string; href: string };

export const toSocials = (list: readonly FooterSocial[]): Social[] =>
  list.map((s) =>
    "platform" in s
      ? s
      : { platform: platformOf(s.label) ?? platformOf(s.href) ?? "link", href: s.href, label: s.label },
  );

export type LinkSegment = { text: string; link: boolean };

export const linkSegments = (parts: readonly { type: string; value?: string }[]): LinkSegment[] => {
  let link = false;
  const out: LinkSegment[] = [];
  for (const part of parts) {
    if (part.type === "markup-start") link = true;
    else if (part.type === "markup-end") link = false;
    else if (part.type === "text") out.push({ text: part.value ?? "", link });
  }
  return out;
};
