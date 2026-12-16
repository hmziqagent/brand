import { tv } from "tailwind-variants";

export const dropdown = tv({
  base: "relative",
});

export const dropdownCheckboxItem = tv({
  base: [
    "data-highlighted:bg-accent data-highlighted:text-accent-foreground focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner py-2 pe-8 ps-2 transition-colors outline-none select-none",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "group/dropdown-item [&>svg]:size-4 [&>svg]:shrink-0",
  ],
  variants: {
    inset: {
      true: "ps-8",
    },
    disabled: {
      true: "pointer-events-none opacity-50",
    },
  },
  defaultVariants: {
    inset: false,
    disabled: false,
  },
});

export const dropdownCheckboxItemIndicator = tv({
  base: [
    "pointer-events-none absolute end-2 flex size-4 items-center justify-center opacity-0 transition-opacity",
    "data-[state=checked]:opacity-100 data-visible:opacity-100 data-hidden:opacity-0",
    "[&>svg]:size-4 [&>svg]:shrink-0",
  ],
});

export const dropdownContent = tv({
  base: [
    "bg-popover text-popover-foreground z-50 min-w-[9rem] overflow-x-hidden overflow-y-auto rounded-overlay border p-1 shadow-overlay",
    "data-[state=open]:animate-in fade-in outline-none",
    "data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards fade-out",
    "origin-(--transform-origin) pointer-events-auto fixed isolate will-change-transform",
  ],
});

export const dropdownItem = tv({
  base: [
    "data-highlighted:bg-accent data-highlighted:text-accent-foreground focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner px-2 py-2 transition-colors outline-none select-none",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "group/dropdown-item [&>svg]:size-4 [&>svg]:shrink-0",
  ],
  variants: {
    inset: {
      true: "ps-8",
    },
    disabled: {
      true: "pointer-events-none opacity-50",
    },
  },
  defaultVariants: {
    inset: false,
    disabled: false,
  },
});

export const dropdownLabel = tv({
  base: ["text-muted-foreground px-2 py-2 text-sm font-medium"],
  variants: {
    inset: {
      true: "ps-8",
    },
  },
  defaultVariants: {
    inset: false,
  },
});

export const dropdownRadioGroup = tv({
  base: "",
});

export const dropdownRadioItem = tv({
  base: [
    "data-highlighted:bg-accent data-highlighted:text-accent-foreground focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner py-2 pe-8 ps-2 transition-colors outline-none select-none",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "group/dropdown-item [&>svg]:size-4 [&>svg]:shrink-0",
  ],
  variants: {
    inset: {
      true: "ps-8",
    },
    disabled: {
      true: "pointer-events-none opacity-50",
    },
  },
  defaultVariants: {
    inset: false,
    disabled: false,
  },
});

export const dropdownRadioItemIndicator = tv({
  base: [
    "pointer-events-none absolute end-2 flex size-4 items-center justify-center opacity-0 transition-opacity",
    "data-[state=checked]:opacity-100 data-visible:opacity-100 data-hidden:opacity-0",
    "[&>svg]:size-4 [&>svg]:shrink-0",
  ],
});

export const dropdownSeparator = tv({
  base: "bg-border -mx-1 my-1 h-px",
});

export const dropdownShortcut = tv({
  base: [
    "group-data-highlighted/dropdown-item:text-accent-foreground group-focus/dropdown-item:text-accent-foreground group-hover/dropdown-item:text-accent-foreground text-muted-foreground ms-auto text-sm transition-colors",
  ],
});

export const dropdownTrigger = tv({
  base: [
    "inline-flex items-center justify-center",
    "focus-visible:ring-outline/50 transition-[color,box-shadow] outline-none focus-visible:ring-3",
    "disabled:pointer-events-none",
  ],
});
