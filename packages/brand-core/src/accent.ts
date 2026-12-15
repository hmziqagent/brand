export type AccentParts = { lead: string; hit: string; tail: string };

export function splitAccent(title: string, accent?: string): AccentParts {
  const at = accent ? title.indexOf(accent) : -1;
  if (!accent || at < 0) return { lead: title, hit: "", tail: "" };
  return { lead: title.slice(0, at), hit: accent, tail: title.slice(at + accent.length) };
}
