<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { softTone } from "@hmziqrs/brand-core/tones";
	import type { TagProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		tone,
		marker = false,
		href,
		class: className,
		children,
		...rest
	}: TagProps & Omit<HTMLAttributes<HTMLElement>, keyof TagProps> & { children?: Snippet } = $props();

	const cls = $derived(cn(
		"inline-flex h-5 w-fit shrink-0 items-center gap-2 rounded-pill px-2 text-xs font-medium whitespace-nowrap [unicode-bidi:isolate] underline-offset-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [a]:hover:underline [&>svg]:pointer-events-none [&>svg]:size-3",
		tone ? softTone[tone] : "bg-secondary text-secondary-foreground",
		className,
	));
</script>

{#if href}
	<a {href} data-slot="tag" data-tone={tone} class={cls} {...rest}>
		{#if marker}<i class="size-2 shrink-0 rounded-full border-[1.5px] border-current" aria-hidden="true" ></i>{/if}
		{@render children?.()}
	</a>
{:else}
	<span data-slot="tag" data-tone={tone} class={cls} {...rest}>
		{#if marker}<i class="size-2 shrink-0 rounded-full border-[1.5px] border-current" aria-hidden="true" ></i>{/if}
		{@render children?.()}
	</span>
{/if}
