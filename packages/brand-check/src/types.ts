export type SourceRule =
  | "colors"
  | "motion"
  | "controls"
  | "labels"
  | "above-h1"
  | "scale"
  | "scale-names"
  | "radius-nesting"
  | "classes"
  | "comments"
  | "suppressions"
  | "literal-text"
  | "rtl"
  | "intl"
  | "messages"
  | "locale-links"
  | "kit-shadow"
  | "sources";
export type HtmlRule = "above-h1" | "labels" | "footer-form" | "duplicate-lede";
export type Rule = SourceRule | HtmlRule;

export type Exemption = readonly string[] | ((file: string, rule: Rule) => boolean);

export interface Finding {
  rule: Rule;
  file: string;
  line?: number;
  message: string;
  snippet: string;
  slot?: string;
}

export interface Comment {
  kind: "line" | "block" | "html" | "shebang";
  start: number;
  end: number;
  line: number;
  text: string;
}

export interface GateContext {
  previous?: string;
  bin: boolean;
}

export interface SourceOptions {
  rules?: readonly Rule[];
  exempt?: Exemption;
  cwd?: string;
  stylesheet?: string | readonly string[];
  defines?: readonly string[];
  ban?: readonly string[];
  kit?: readonly string[];
  since?: string;
}

export interface HtmlOptions {
  rules?: readonly Rule[];
  exempt?: Exemption;
  cwd?: string;
}
