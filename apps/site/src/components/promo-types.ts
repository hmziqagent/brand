export interface PromoPalette {
  accent: string;
  accentForeground: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  border: string;
}

export interface PromoWordmarkPart {
  text: string;
  tone?: "ink" | "accent" | "muted";
}

export interface PromoWordmark {
  parts: PromoWordmarkPart[];
  font?: "sans" | "mono";
  weight?: 400 | 500 | 600;
}

export interface PromoSpecimen {
  kind: "convert" | "command";
  from?: string;
  to?: string;
  cmd?: string;
  note?: string;
}

export interface PromoFeedItem {
  id: string;
  label: string;
  title: string;
  headline?: {
    lead: string;
    highlight?: string;
    tail?: string;
  };
  description: string;
  cta: string;
  url: string;
  highlights?: string[];
  brand: {
    name: string;
    wordmark?: PromoWordmark;
    logo: string;
    light: PromoPalette;
    dark: PromoPalette;
  };
  custom?: Record<string, unknown>;
  slotCopy?: Record<
    string,
    {
      label?: string;
      title?: string;
      description?: string;
      cta?: string;
      highlights?: string[];
    }
  >;
}
