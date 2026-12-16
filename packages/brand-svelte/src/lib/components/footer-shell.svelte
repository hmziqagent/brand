<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { FooterShellProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import Container from "$brand/blocks/site/container.svelte";
	import FooterBottom from "./footer-bottom.svelte";
	import FooterFamily from "./footer-family.svelte";

	let {
		family = true,
		size = "wide",
		credit = true,
		stage,
		top,
		brand,
		columns,
		legal,
		legalAfter,
		end,
		children,
		class: className,
		...rest
	}: FooterShellProps &
		Omit<HTMLAttributes<HTMLElement>, keyof FooterShellProps | "children" | "class"> & {
			class?: string;
			stage?: Snippet;
			top?: Snippet;
			brand?: Snippet;
			columns?: Snippet;
			legal?: string | Snippet;
			legalAfter?: string | Snippet;
			end?: Snippet;
			children?: Snippet;
		} = $props();

	const familyProps = $derived(typeof family === "object" ? family : {});
</script>

<footer data-slot="footer-shell" class={cn("relative border-t border-border bg-background text-foreground", stage && "isolate overflow-hidden", className)} {...rest}>
	{#if stage}<div aria-hidden="true" data-slot="footer-stage" class="absolute inset-0 -z-10">{@render stage()}</div>{/if}
	{@render top?.()}
	<Container {size} class="flex flex-col gap-16 pt-16">
		{#if brand || columns}
			<div class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
				<div class="flex min-w-0 flex-col gap-6">{@render brand?.()}</div>
				{@render columns?.()}
			</div>
		{/if}
		{#if family}<FooterFamily {...familyProps} class="border-t border-border pt-8" />{/if}
	</Container>
	{@render children?.()}
	<Container {size} class="mt-12 pb-12">
		<FooterBottom {credit} {legal} {legalAfter} {end} />
	</Container>
</footer>
