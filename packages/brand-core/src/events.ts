import { BANNER_EVENT } from "./banner.ts";

export const BRAND_EVENTS = {
  Banner: { callback: "ondismiss", event: BANNER_EVENT, detail: "{ key?: string }" },
  CatalogCard: { callback: "onpick", event: "catalog-pick", detail: "{ id: string }" },
  CommandPalette: { callback: "onselect", event: "select", detail: "{ id?: string; action?: string }" },
  CommentList: { callback: "onreply", event: "comment-reply", detail: "{ comment: ThreadComment }" },
  CommentThread: { callback: "onpost", event: "comment-post", detail: "{ body: string; replyTo?: string }" },
  ConsentBanner: { callback: "onsave", event: "brand:consent-save", detail: "{ allowed: string[] }" },
  ContactForm: {
    callback: "onsubmitted",
    event: "contact:submitted",
    detail: "{ name?: string; email: string; subject?: string; message: string }",
  },
  CopyButton: { callback: "oncopied", event: "brand:copied", detail: "{ text: string }" },
  DocsSearch: {
    callback: "onsearch",
    event: "docs-search",
    detail: "{ query: string; locale: string; results: number }",
  },
  FeedbackWidget: { callback: "onfeedback", event: "brand:feedback", detail: "{ value: string; path?: string }" },
  FileDrop: { callback: "onfiles", event: "file-drop", detail: "{ files: File[] }" },
  FileDropRemove: { callback: "onremove", event: "file-remove", detail: "{ item: DropItem }" },
  InstallBlock: { callback: "oncopy", event: "brand:install-copy", detail: "{ command: string; manager: string }" },
  NotificationList: { callback: "onread", event: "notification-read", detail: "{ ids: string[] }" },
  Segmented: { callback: "onvaluechange", event: "segmented-change", detail: "{ value: string }" },
  ThemeToggle: { callback: "onchange", event: "theme-toggle", detail: "{ dark: boolean }" },
} as const;

export type BrandEventPiece = keyof typeof BRAND_EVENTS;
