import { tv } from "tailwind-variants";

export const sheetBackdrop = tv({
  base: [
    "fixed inset-0 z-50 hidden h-screen w-screen bg-scrim",
    "data-starting-style:!animate-none data-starting-style:opacity-0",
    "data-[state=open]:animate-in fade-in",
    "data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards fade-out",
    "data-[state=closed]:duration-300 data-[state=open]:duration-500",
  ],
});

export const sheetContent = tv({
  base: [
    "bg-background fixed z-50 flex-col gap-4 shadow-overlay transition ease-in-out open:flex",
    "data-starting-style:!animate-none data-starting-style:opacity-0",
    "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards",
    "data-[state=closed]:duration-300 data-[state=open]:duration-500",
    "data-[side=right]:slide-out-to-right data-[side=right]:slide-in-from-right data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:left-auto data-[side=right]:h-full data-[side=right]:max-h-[100dvh] data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:sm:max-w-sm",
    "data-[side=left]:slide-out-to-left data-[side=left]:slide-in-from-left data-[side=left]:inset-y-0 data-[side=left]:right-auto data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:max-h-[100dvh] data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:sm:max-w-sm",
    "data-[side=top]:slide-out-to-top data-[side=top]:slide-in-from-top data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:bottom-auto data-[side=top]:h-auto data-[side=top]:w-full data-[side=top]:max-w-screen data-[side=top]:border-b",
    "data-[side=bottom]:slide-out-to-bottom data-[side=bottom]:slide-in-from-bottom data-[side=bottom]:inset-x-0 data-[side=bottom]:top-auto data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:w-full data-[side=bottom]:max-w-screen data-[side=bottom]:border-t",
  ],
});

export const sheetCloseButton = tv({
  base: [
    "absolute top-4 end-4 rounded-button [&>svg]:opacity-70 hover:[&>svg]:opacity-100",
    "focus-visible:ring-outline/50 transition-[color,box-shadow] outline-none focus-visible:ring-3",
  ],
});

export const sheetDescription = tv({
  base: ["text-muted-foreground text-sm"],
});

export const sheetFooter = tv({
  base: ["mt-auto flex flex-col gap-2 p-4"],
});

export const sheetHeader = tv({
  base: ["flex flex-col gap-2 p-4"],
});

export const sheetTitle = tv({
  base: ["text-foreground font-heading font-semibold"],
});
