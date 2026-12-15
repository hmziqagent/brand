<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { formatInteger } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import { cn } from "$brand/brand-utils.js";
	import type { NumberedHeadingProps } from "@hmziqrs/brand-core/props";

	let {
		number,
		class: className,
		...rest
	}: NumberedHeadingProps & Omit<HTMLAttributes<HTMLSpanElement>, keyof NumberedHeadingProps | "class"> & { class?: string } = $props();

	const locale = brandLocale();
</script>

{#if number !== undefined}
	<span {...rest} data-slot="numbered-heading" class={cn("inline-block min-w-8 tabular-nums", className)}>{formatInteger(number, locale, 2)}</span>
{/if}
