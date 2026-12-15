import { defineSite, type Site } from "@hmziqrs/brand-core/site";
import type { KitStrings } from "@hmziqrs/brand-core/strings";

let current: Site | undefined;

export function setBrandSite(site: Site): void {
  current = site;
}

export function brandSite(): Site {
  return (current ??= defineSite({ id: "site", url: "https://example.com" }));
}

/** @deprecated Read brand messages from $paraglide/messages/* instead. */
export function brandStrings(): KitStrings {
  return brandSite().strings;
}
