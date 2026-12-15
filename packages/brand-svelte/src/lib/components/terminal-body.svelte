<script lang="ts">
	import { cn, styleText } from "$brand/brand-utils.js";
	import type { TerminalBodyProps } from "@hmziqrs/brand-core/props";

	let { class: className, style, children, ...rest }: TerminalBodyProps & { class?: string; children?: import("svelte").Snippet } & Record<string, unknown> = $props();
</script>

<div class={cn("min-h-50 overflow-x-auto px-6 py-6 font-mono text-code", className)} style={typeof style === "string" ? style || undefined : styleText(style)} {...rest} data-slot="terminal-body">
	{@render children?.()}
</div>
