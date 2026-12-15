import { BANNER_EVENT } from "./banner.ts";

export const BRAND_EVENTS = {
  Banner: { callback: "ondismiss", event: BANNER_EVENT, detail: "{ key?: string }" },
  CatalogCard: { callback: "onpick", event: "catalog-pick", detail: "{ id: string }" },
  CommandPalette: { callback: "onselect", event: "select", detail: "{ id?: string; action?: string }" },
  CommentList: { callback: "onreply", event: "comment-reply", detail: "{ comment: ThreadComment }" },
  CommentThread: { callback: "onpost", event: "comment-post", detail: "{ body: string; replyTo?: string }" },
  ConsentBanner: { callback: "onsave", event: "brand:consent-save", detail: "{ allowed: string[] }" },
  CopyButton: { callback: "oncopied", event: "brand:copied", detail: "{ text: string }" },
  FileDrop: { callback: "onfiles", event: "file-drop", detail: "{ files: File[] }" },
  FileDropRemove: { callback: "onremove", event: "file-remove", detail: "{ item: DropItem }" },
  NotificationList: { callback: "onread", event: "notification-read", detail: "{ ids: string[] }" },
  Segmented: { callback: "onvaluechange", event: "segmented-change", detail: "{ value: string }" },
  ThemeToggle: { callback: "onchange", event: "theme-toggle", detail: "{ dark: boolean }" },
} as const;

export type BrandEventPiece = keyof typeof BRAND_EVENTS;
