import type { MessagePart } from "$paraglide/runtime.js";

export type Segment = { text: string; href?: string };

export function segments(parts: MessagePart[], hrefs: Record<string, string | undefined>): Segment[] {
  const out: Segment[] = [];
  let link: string | undefined;
  for (const part of parts) {
    if (part.type === "markup-start") link = part.name;
    else if (part.type === "markup-end") link = undefined;
    else if (part.type === "text") out.push({ text: part.value, href: link ? hrefs[link] : undefined });
  }
  return out;
}
