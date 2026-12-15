import { tv } from "tailwind-variants";

const glass =
  "border-foreground/20 bg-background/20 text-foreground backdrop-blur-[6px] backdrop-saturate-150 hover:bg-background/35 aria-expanded:bg-background/35 supports-[not(backdrop-filter:blur(1px))]:bg-background/80 [@media(prefers-reduced-transparency:reduce)]:bg-background [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none focus-visible:ring-outline/50";

export const button = tv({
  base: [
    "group/button inline-flex shrink-0 items-center justify-center rounded-button border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none text-sm",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "aria-invalid:border-error aria-invalid:focus-visible:ring-error/40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-primary/50",
      primary: "bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-primary/50",
      foreground: "bg-foreground text-background hover:bg-foreground/90 focus-visible:ring-outline/50",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-secondary/50",
      outline:
        "border-border bg-background shadow-raised hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-outline/50",
      ghost: "hover:bg-muted hover:text-foreground focus-visible:ring-outline/50",
      info: "bg-info/10 text-info hover:bg-info/20 focus-visible:ring-info/20 dark:bg-info/20 dark:hover:bg-info/30 dark:focus-visible:ring-info/40",
      success:
        "bg-success/10 text-success hover:bg-success/20 focus-visible:ring-success/20 dark:bg-success/20 dark:hover:bg-success/30 dark:focus-visible:ring-success/40",
      warning:
        "bg-warning/10 text-warning hover:bg-warning/20 focus-visible:ring-warning/20 dark:bg-warning/20 dark:hover:bg-warning/30 dark:focus-visible:ring-warning/40",
      destructive:
        "bg-error/10 text-error hover:bg-error/20 focus-visible:ring-error/20 dark:bg-error/20 dark:hover:bg-error/30 dark:focus-visible:ring-error/40",
      error:
        "bg-error/10 text-error hover:bg-error/20 focus-visible:ring-error/20 dark:bg-error/20 dark:hover:bg-error/30 dark:focus-visible:ring-error/40",
      glass,
      "glass-dark": glass,
      link: "text-primary underline-offset-4 hover:underline focus-visible:ring-outline/50",
    },
    size: {
      sm: "h-8 gap-1 rounded-button px-3 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
      md: "h-9 gap-2 px-4 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
      lg: "h-10 gap-2 px-6 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4",
      "icon-sm": "size-8 rounded-button in-data-[slot=button-group]:rounded-control",
      icon: "size-9",
      "icon-lg": "size-10",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});
