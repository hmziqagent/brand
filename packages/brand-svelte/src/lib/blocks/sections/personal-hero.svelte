<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { PersonalSocialLink } from "@hmziqrs/brand-core/data";

	export type PersonalSocial = PersonalSocialLink & { icon: Snippet };
</script>

<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { HTMLAttributes } from "svelte/elements";
	import type { PersonalHeroProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_footer_socials } from "$paraglide/messages/brandkit_kit_footer_socials.js";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import DotName from "$brand/components/dot-name.svelte";
	import HeroShell from "$brand/blocks/site/hero-shell.svelte";

	let {
		name,
		treatment = "dot",
		role,
		line,
		actions,
		socials = [],
		labels,
		stage,
		class: className,
		...rest
	}: Omit<PersonalHeroProps, "socials"> & Omit<HTMLAttributes<HTMLElement>, keyof PersonalHeroProps | "class" | "children"> & {
		actions?: Snippet;
		socials?: PersonalSocial[];
		stage?: Snippet;
		class?: string;
	} = $props();

	const socialsLabel = $derived(labels?.socials ?? brandkit_kit_footer_socials());
</script>

{#snippet headingBlock()}
	<h1 class="w-full">
		{#if treatment === "dot"}
			<DotName word={name} label={name} class="mx-auto w-[min(100%,560px)]" />
		{:else}
			<span class="text-display font-semibold">{name}</span>
		{/if}
	</h1>
{/snippet}
{#snippet ledeBlock()}
	{#if role}<p class={type.lede}>{role}</p>{/if}
	{#if line}<p class="max-w-[30ch] text-xl text-foreground">{line}</p>{/if}
{/snippet}
{#snippet actionsBlock()}
	{#if actions}<div class="flex flex-wrap justify-center gap-3">{@render actions()}</div>{/if}
{/snippet}
{#snippet noteBlock()}
	{#if socials.length}
		<ul class="flex items-center gap-1" aria-label={socialsLabel}>
			{#each socials as s, i (i)}
				<li><Button href={s.href} variant="ghost" size="icon" aria-label={s.label} title={s.label} class="text-foreground/80 hover:text-foreground">{@render s.icon()}</Button></li>
			{/each}
		</ul>
	{/if}
{/snippet}

<HeroShell
	data-slot="personal-hero"
	align="center"
	scrim={false}
	class={cn("flex min-h-[min(84svh,760px)] flex-col items-center justify-center px-4 py-24 sm:px-8", className)}
	{stage}
	heading={headingBlock}
	lede={ledeBlock}
	actions={actionsBlock}
	note={noteBlock}
	{...rest}
/>
