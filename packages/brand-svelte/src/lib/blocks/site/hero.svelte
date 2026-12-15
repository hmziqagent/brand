<script lang="ts">
	import { brandSite } from "$brand/site.js";
	import Rings from "$brand/components/rings.svelte";
	import HeroShell from "./hero-shell.svelte";
	import HeroTitle from "./hero-title.svelte";
	import HeroLede from "./hero-lede.svelte";
	import HeroActions from "./hero-actions.svelte";
	import HeroNotes from "./hero-notes.svelte";
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { HeroProps } from "@hmziqrs/brand-core/props";

	let {
		title,
		accent,
		lede,
		rings = brandSite().id,
		actions,
		note,
		aside,
		asideSize = "half",
		below,
		class: className,
		...rest
	}: Omit<HeroProps, "title" | "lede"> &
		Omit<HTMLAttributes<HTMLElement>, "title"> & {
			class?: string;
			title?: Snippet | string;
			lede?: Snippet | string;
			actions?: Snippet;
			note?: Snippet;
			aside?: Snippet;
			below?: Snippet;
		} = $props();

	const wide = $derived(Boolean(aside) && asideSize === "wide");
	const ringSeed = $derived(!aside && rings ? rings : undefined);
	const parts = $derived(typeof title === "string" ? splitAccent(title, accent) : undefined);
</script>

{#snippet headingBlock()}
	<HeroTitle size={wide ? "compact" : "default"}>{#if parts}{parts.lead}{#if parts.hit}<span class="text-brand-display">{parts.hit}</span>{/if}{parts.tail}{:else if typeof title !== "string" && title}{@render title()}{/if}</HeroTitle>
{/snippet}
{#snippet ledeBlock()}
	{#if lede}<HeroLede>{#if typeof lede === "string"}{lede}{:else if typeof lede !== "string" && lede}{@render lede()}{/if}</HeroLede>{/if}
{/snippet}
{#snippet actionsBlock()}
	{#if actions}<HeroActions>{@render actions()}</HeroActions>{/if}
{/snippet}
{#snippet noteBlock()}
	{#if note}<HeroNotes>{@render note()}</HeroNotes>{/if}
{/snippet}
{#snippet asideBlock()}
	{#if aside}{@render aside()}{:else if ringSeed}<div data-slot="hero-rings" class="hidden min-w-0 md:block"><Rings seed={ringSeed} class="w-full" /></div>{/if}
{/snippet}
{#snippet belowBlock()}
	{#if below}{@render below()}{/if}
{/snippet}

<HeroShell
	data-slot="hero"
	asideSize={asideSize}
	class={className}
	heading={headingBlock}
	lede={ledeBlock}
	actions={actionsBlock}
	note={noteBlock}
	aside={aside || ringSeed ? asideBlock : undefined}
	below={below ? belowBlock : undefined}
	{...rest}
/>
