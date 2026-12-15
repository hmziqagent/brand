<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import type { Snippet } from "svelte";
	import type { OutlineCardProps } from "@hmziqrs/brand-core/props";

	let { href, class: className, children, ...rest }: OutlineCardProps & { class?: string; children?: Snippet } & Record<string, unknown> = $props();

	const cls = $derived(cn(
		"relative flex flex-col gap-3 overflow-hidden rounded-card p-6 text-sm text-foreground ring-1 ring-foreground/10",
		href && ["no-underline transition-shadow hover:ring-primary/50 motion-reduce:transition-none", focusRing],
		className,
	));
</script>

{#if href}
	<a {href} data-slot="outline-card" class={cls} {...rest}>{@render children?.()}</a>
{:else}
	<div data-slot="outline-card" class={cls} {...rest}>{@render children?.()}</div>
{/if}
