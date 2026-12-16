export type NotFoundPageData = {
  title: string;
  lede?: string;
  status?: string;
  host?: string;
  home?: { label: string; href: string };
  docs?: { label: string; href: string };
  hint?: string;
  next?: {
    title?: string;
    command?: string;
    line?: string;
    pages?: { title: string; dek: string; meta: string; href: string }[];
  };
};

/** @deprecated */
export type NotFoundPageInput = NotFoundPageData;
