import { hash } from "./motion/rings.ts";

export type LogoColor = string;

export type SquareShape = "square" | "rounded" | "dot" | "diamond" | "bar" | "none";
export type SquareMove = "still" | "pulse" | "fade" | "ripple" | "blink" | "spin" | "bounce";
export type TextMove = "still" | "shimmer" | "wave" | "type";
export type SurfaceMove = "still" | "shimmer" | "breathe" | "drift";
export type MaterialPart = "both" | "mark" | "plate";

export type LogoLook = {
  font: "sans" | "mono";
  weight: number;
  tracking: number;
  lowercase: boolean;
  color: LogoColor;

  shape: SquareShape;
  size: number;
  gap: number;
  lift: number;
  square: LogoColor;

  tile: LogoColor;
  symbol: LogoColor;
  markSquare: LogoColor;
  markSize: number;
  corner: number;
  symbolSize: number;

  plate: LogoColor;
  platePad: number;
  plateCorner: number;

  squareMove: SquareMove;
  squareSeconds: number;
  squareRest: number;
  squareAmount: number;

  textMove: TextMove;
  textSeconds: number;
  textRest: number;
  textAmount: number;
  shine: LogoColor;
  shineWidth: number;

  material: string;
  materialOn: MaterialPart;
  materialFill: number;
  materialEdge: number;
  materialZoom: number;
  materialX: number;
  materialY: number;

  surfaceMove: SurfaceMove;
  surfaceSeconds: number;
  surfaceRest: number;
  surfaceAmount: number;
  sheen: LogoColor;

  once: boolean;
  delay: number;
};

export const logoDefaults: LogoLook = {
  font: "sans",
  weight: 600,
  tracking: -0.02,
  lowercase: false,
  color: "current",
  shape: "square",
  size: 0.36,
  gap: 0.07,
  lift: 0,
  square: "primary",
  tile: "foreground",
  symbol: "background",
  markSquare: "mark-square",
  markSize: 0.3,
  corner: 22,
  symbolSize: 0.42,
  plate: "none",
  platePad: 0.35,
  plateCorner: 0.25,
  squareMove: "still",
  squareSeconds: 1.6,
  squareRest: 2.4,
  squareAmount: 0.5,
  textMove: "still",
  textSeconds: 1.6,
  textRest: 3,
  textAmount: 0.5,
  shine: "mark-square",
  shineWidth: 0.25,
  material: "none",
  materialOn: "both",
  materialFill: 1,
  materialEdge: 0,
  materialZoom: 1.4,
  materialX: 50,
  materialY: 50,
  surfaceMove: "still",
  surfaceSeconds: 1.4,
  surfaceRest: 3.6,
  surfaceAmount: 0.5,
  sheen: "mark-square",
  once: false,
  delay: 0,
};

export const logoColors = [
  "current",
  "foreground",
  "background",
  "muted-foreground",
  "primary",
  "brand",
  "on-brand",
  "brand-ink",
  "brand-display",
  "mark-square",
  "orange",
  "on-orange",
  "band",
  "line",
  "red",
  "yellow",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
] as const;

export function paint(color: LogoColor) {
  if (color === "current") return "currentColor";
  if (color === "none") return "transparent";
  return (logoColors as readonly string[]).includes(color) ? `var(--${color})` : color;
}

export function wearsMaterial(look: LogoLook, part: "mark" | "plate") {
  return look.material !== "none" && (look.materialOn === "both" || look.materialOn === part);
}

export function surfaceStyle(
  look: LogoLook,
  face: LogoColor,
  part: "mark" | "plate",
  src: string | undefined,
): Record<string, string> {
  if (!src || !wearsMaterial(look, part)) return { background: paint(face) };
  const veil = `color-mix(in oklab, ${paint(face)} ${pct(1 - look.materialFill)}, transparent)`;
  return {
    backgroundImage: `linear-gradient(${veil}, ${veil}), url(${JSON.stringify(src)})`,
    backgroundOrigin: "padding-box, border-box",
    backgroundClip: "padding-box, border-box",
    backgroundSize:
      part === "mark" ? `auto, auto ${f(look.materialZoom * 100)}%` : `auto, ${f(look.materialZoom * 100)}% auto`,
    backgroundPosition: `0 0, ${f(look.materialX)}% ${f(look.materialY)}%`,
    backgroundRepeat: "no-repeat",
    backgroundColor: "transparent",
    border: `${f(look.materialEdge)}em solid transparent`,
  };
}

const f = (x: number) => Number(x.toFixed(3));
const pct = (x: number) => `${f(Math.min(1, Math.max(0, x)) * 100)}%`;
const sec = (x: number) => `${f(x)}s`;

const ingotScrimByMaterial: Record<string, number> = {
  "copper-sweep": 0.391,
  "brushed-alloy": 0.237,
  "oxide-bloom": 0.23,
  "carbon-twill": 0.195,
};

export function ingotScrim(material: string): { center: number; edge: number } {
  const center = ingotScrimByMaterial[material] ?? 0.34;
  return { center: f(center), edge: f(center * 0.38) };
}

const ingotToneByMaterial: Record<string, string> = {
  "copper-sweep": "rgb(185 112 66)",
  "brushed-alloy": "rgb(53 53 51)",
  "oxide-bloom": "rgb(132 80 48)",
  "carbon-twill": "rgb(23 23 23)",
};

export const WORDMARK_CLASS = "font-semibold leading-none tracking-[-0.02em] whitespace-nowrap";
export const MARK_CLASS =
  "inline-grid size-[1em] shrink-0 place-items-center rounded-[22%] leading-none font-semibold tracking-[-0.02em]";
export const FIT_PROBE_CLASS = "absolute top-0 start-0 text-8xl";
export const FIT_TRACKING_CLASS = "tracking-[-0.045em]";
export const FIT_NAME_CLASS = "block leading-[0.9] tracking-[-0.045em]";
export const SIGNATURE_BLOCK_CLASS = "block pb-[0.2em] leading-[0.74]";
export const SIGNATURE_CLASS = "block pb-[0.2em] leading-[0.74] tracking-[-0.05em]";

export const INGOT_FLAT_MAX = 24;

const INGOT_FALLBACK_TONE = "rgb(64 64 64)";

export const ingotTone = (material: string): string => ingotToneByMaterial[material] ?? INGOT_FALLBACK_TONE;

export function ingotStyle(material: string, src: string | undefined, size = 20): Record<string, string> {
  const { center, edge } = ingotScrim(material);
  const scrim = `radial-gradient(circle at 50% 50%, rgb(0 0 0 / ${center}) 8%, rgb(0 0 0 / ${edge}) 100%)`;
  const flat = size <= INGOT_FLAT_MAX || !src;
  const styles: Record<string, string> = flat
    ? {
        backgroundImage: scrim,
        backgroundColor: ingotTone(material),
      }
    : {
        backgroundImage: `${scrim}, url(${JSON.stringify(src)})`,
        backgroundSize: "100% 100%, auto 182%",
        backgroundPosition: "0 0, 0% 0%",
        backgroundRepeat: "no-repeat",
        backgroundColor: "rgb(10 10 10)",
      };
  styles.color = "rgb(250 250 250)";
  styles.boxShadow = "inset 1px 1px 0 rgb(255 255 255 / 0.26), inset -1px -1px 0 rgb(0 0 0 / 0.42)";
  if (size > 20) {
    styles.textShadow = "0 0.012em 0.045em rgb(0 0 0 / 0.55)";
  }
  return styles;
}

export function logoMotion(look: LogoLook, letters: number) {
  const vars: Record<string, string> = {
    "--logo-delay": sec(look.delay),
    "--logo-count": look.once ? "1" : "infinite",
  };
  const css: string[] = [];
  const keyframes = (kind: string, body: string) => {
    const name = `logo-${kind}-${hash(body).toString(36)}`;
    css.push(`@keyframes ${name}{${body}}`);
    return name;
  };
  const cycle = (seconds: number, rest: number) => ({ time: sec(seconds + rest), a: seconds / (seconds + rest) });

  if (look.squareMove !== "still" && look.shape !== "none") {
    const { time, a } = cycle(look.squareSeconds, look.squareRest);
    const x = look.squareAmount;
    const body = {
      pulse: `0%,${pct(a)},100%{scale:1}${pct(a / 2)}{scale:${f(1 + 0.6 * x)}}`,
      fade: `0%,${pct(a)},100%{opacity:1}${pct(a / 2)}{opacity:${f(1 - 0.85 * x)}}`,
      ripple: `0%{inset:0;opacity:0.9}${pct(a)},100%{inset:calc(var(--logo-square-size) * ${f(-2 * x)});opacity:0}`,
      blink: `0%{opacity:1}${pct(a / 2)}{opacity:0}${pct(a)},100%{opacity:1}`,
      spin: `0%{rotate:var(--logo-turn,0deg)}${pct(a)},100%{rotate:calc(var(--logo-turn,0deg) + var(--logo-spin,90deg))}`,
      bounce: `0%,${pct(a * 0.7)},${pct(a)},100%{translate:0 0}${pct(a * 0.35)}{translate:0 ${f(-0.55 * x)}em}${pct(a * 0.85)}{translate:0 ${f(-0.12 * x)}em}`,
    }[look.squareMove];
    vars["--logo-square-move"] = keyframes("square", body);
    vars["--logo-square-time"] = time;
  }

  let perLetter: string[] | undefined;
  if (look.textMove !== "still") {
    const { time, a } = cycle(look.textSeconds, look.textRest);
    vars["--logo-text-time"] = time;
    if (look.textMove === "shimmer") {
      vars["--logo-text-move"] = keyframes(
        "shimmer",
        `0%{background-position:100% 0}${pct(a)},100%{background-position:0% 0}`,
      );
      vars["--logo-shine"] = paint(look.shine);
      vars["--logo-shine-half"] = `${f((look.shineWidth * 100) / 6)}%`;
    } else if (look.textMove === "wave") {
      vars["--logo-text-move"] = keyframes(
        "wave",
        `0%,${pct(a * 0.4)},100%{translate:0 0}${pct(a * 0.2)}{translate:0 ${f(-0.22 * look.textAmount)}em}`,
      );
      vars["--logo-stagger"] = sec((look.textSeconds * 0.6) / Math.max(1, letters - 1));
    } else {
      perLetter = Array.from({ length: letters }, (_, i) => {
        const at = pct((a * (i + 1)) / (letters + 1));
        return keyframes(
          "type",
          look.once
            ? `0%{font-size:0}${at},100%{font-size:1em}`
            : `0%{font-size:0}${at},99.5%{font-size:1em}100%{font-size:0}`,
        );
      });
    }
  }

  if (look.surfaceMove !== "still") {
    const { time, a } = cycle(look.surfaceSeconds, look.surfaceRest);
    vars["--logo-surface-time"] = time;
    if (look.surfaceMove === "shimmer") {
      vars["--logo-surface-move"] = keyframes(
        "sheen",
        `0%{background-position:100% 0}${pct(a)},100%{background-position:0% 0}`,
      );
      vars["--logo-sheen"] = paint(look.sheen);
      vars["--logo-sheen-half"] = `${f(1 + 4 * look.surfaceAmount)}%`;
    } else if (look.surfaceMove === "drift") {
      const reach = 40 * look.surfaceAmount;
      const at = (x: number) => pct(Math.min(100, Math.max(0, x)) / 100);
      const rest = `${at(look.materialX)} ${at(look.materialY)}`;
      const far = `${at(look.materialX + reach)} ${at(look.materialY + reach / 2)}`;
      vars["--logo-surface-move"] = keyframes(
        "drift",
        `0%,${pct(a)},100%{background-position:0 0,${rest}}${pct(a / 2)}{background-position:0 0,${far}}`,
      );
    } else {
      vars["--logo-surface-move"] = keyframes(
        "breathe",
        `0%,${pct(a)},100%{scale:1}${pct(a / 2)}{scale:${f(1 + 0.08 * look.surfaceAmount)}}`,
      );
    }
  }

  return { vars, css: css.join(""), perLetter };
}
