<script lang="ts" module>
	export type FooterLink = { label: string; href: string; tag?: string };
	export type FooterColumn = { title: string; links: FooterLink[] };
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandkit_kit_footer_columns } from "$paraglide/messages/brandkit_kit_footer_columns.js";
	import { cn } from "$brand/brand-utils.js";
	import type { FooterColumnsProps } from "@hmziqrs/brand-core/props";
	import Tag from "./tag.svelte";
	import { footerLabel, footerLinkBox, footerLinkText } from "./footer-ui.js";

	let {
		columns,
		linkClass,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & FooterColumnsProps & { class?: string } = $props();

	const columnsLabel = $derived(labels?.columns ?? brandkit_kit_footer_columns());
</script>

<nav {...rest} data-slot="footer-columns" aria-label={columnsLabel} class={cn("grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3", className)}>
	{#each columns as col, i (i)}
		<div class="min-w-0">
			<h2 class={footerLabel}>{col.title}</h2>
			<ul class="mt-4 flex flex-col gap-3">
				{#each col.links as l, i (i)}
					<li>
						<a href={l.href} rel={l.external ? "noopener" : undefined} class={cn(footerLinkBox, "inline-flex max-w-full items-center gap-2 text-sm break-words", linkClass)}>
							<span class={cn(footerLinkText, "min-w-0")}>{l.label}</span>
							{#if l.tag}<Tag tone="brand">{l.tag}</Tag>{/if}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</nav>
