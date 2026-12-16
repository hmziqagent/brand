import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRAND_EVENTS, type BrandEventPiece } from "../src/events";

const twins: Record<BrandEventPiece, { files: string[]; markers?: string[] }> = {
  Banner: { files: ["brand-astro/src/components/banner.astro"], markers: ["BANNER_EVENT"] },
  CatalogCard: { files: ["brand-astro/src/components/catalog-card.astro"] },
  CommandPalette: { files: ["brand-astro/src/components/command-palette.astro"] },
  CommentList: { files: ["brand-astro/src/components/comment-list.astro"] },
  CommentThread: { files: ["brand-astro/src/components/comment-composer.astro"] },
  ConsentBanner: { files: ["brand-astro/src/components/consent-banner.astro"] },
  ContactForm: { files: ["brand-astro/src/components/contact-form.astro"] },
  CopyButton: { files: ["brand-astro/src/components/copy-button.astro"] },
  DocsSearch: { files: ["brand-astro/src/blocks/content/docs-search.astro"] },
  FeedbackWidget: { files: ["brand-astro/src/components/feedback-widget.astro"] },
  FileDrop: { files: ["brand-astro/src/components/file-drop.astro"] },
  FileDropRemove: { files: ["brand-astro/src/components/file-drop.astro"] },
  InstallBlock: { files: ["brand-astro/src/blocks/content/install-block.astro"] },
  NotificationList: { files: ["brand-astro/src/components/notification-list.astro"] },
  Segmented: { files: ["brand-astro/src/components/segmented.astro"] },
  ThemeToggle: { files: ["brand-astro/src/components/theme-toggle.astro"] },
};

const twinSource = (piece: BrandEventPiece) =>
  twins[piece].files.map((file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")).join("\n");

describe("BRAND_EVENTS", () => {
  it("gives every piece a unique event name", () => {
    const names = Object.values(BRAND_EVENTS).map((entry) => entry.event);
    expect(new Set(names).size).toBe(names.length);
  });

  it("names a camelCase callback and a detail shape for every piece", () => {
    for (const entry of Object.values(BRAND_EVENTS)) {
      expect(entry.callback).toMatch(/^on[a-z]+$/);
      expect(entry.detail).toMatch(/^\{ .+ \}$/);
    }
  });

  it("is dispatched by the Astro twin of every piece", () => {
    for (const piece of Object.keys(BRAND_EVENTS) as BrandEventPiece[]) {
      const source = twinSource(piece);
      const markers = twins[piece].markers ?? [`BRAND_EVENTS.${piece}`, BRAND_EVENTS[piece].event];
      const found = markers.some((marker) => source.includes(marker));
      expect(found, `${piece} Astro twin should dispatch ${BRAND_EVENTS[piece].event}`).toBe(true);
    }
  });
});
