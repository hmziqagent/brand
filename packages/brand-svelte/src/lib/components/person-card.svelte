<script lang="ts" module>
	import type { PersonLink } from "@hmziqrs/brand-core/data";
	export type { PersonLink };
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { Avatar, AvatarFallback, AvatarImage } from "$brand/ui/avatar/index.js";
	import BrandIcon from "./brand-icon.svelte";
	import ListRow from "./list-row.svelte";
	import { brandkit_kit_person_card_on } from "$paraglide/messages/brandkit_kit_person_card_on.js";
	import { isolate } from "@hmziqrs/brand-core/i18n/format";
	import type { PersonCardProps } from "@hmziqrs/brand-core/props";

	let { name, role, bio, src, links = [], variant = "card", labels, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & PersonCardProps & { class?: string } = $props();

	const initials = $derived(name.split(" ").map((w) => w[0]).join("").slice(0, 2));
	const socialOn = $derived(labels?.socialOn ?? ((n: string, platform: string) => brandkit_kit_person_card_on({ name: isolate(n), platform })));
</script>

{#snippet avatar(size: "sm" | "lg")}
	<Avatar class={cn("inline-flex overflow-hidden border-2 border-border bg-muted text-foreground after:hidden", size === "lg" ? "size-14 text-base" : "size-8 text-xs")}>
		{#if src}<AvatarImage class="relative z-1" {src} alt={name} />{/if}
		<AvatarFallback class={cn("absolute inset-0.5 size-auto bg-transparent font-medium text-foreground ring-1 ring-foreground/15", size === "lg" ? "text-base" : "text-xs")}>{initials}</AvatarFallback>
	</Avatar>
{/snippet}

{#snippet socials()}
	{#if links.length}
		<div class="flex gap-1">
			{#each links as l, i (i)}<a href={l.href} aria-label={socialOn(name, l.label)} class="grid size-8 place-items-center rounded-control text-muted-foreground transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"><BrandIcon icon={l.icon} class="size-4" /></a>{/each}
		</div>
	{/if}
{/snippet}

{#if variant === "card"}
	<article {...rest} data-slot="person-card" class={cn("flex flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10", className)}>
		{@render avatar("lg")}
		<div class="flex flex-col gap-1"><h3 class="font-medium"><bdi>{name}</bdi></h3><p class="text-sm text-muted-foreground">{role}</p></div>
		{#if bio}<p class="text-sm text-muted-foreground">{bio}</p>{/if}
		<div class="mt-auto">{@render socials()}</div>
	</article>
{:else}
	<ListRow {...rest} data-slot="person-card" class={className}>
		{#snippet leading()}{@render avatar("sm")}{/snippet}
		{#snippet title()}<span class="truncate text-sm font-medium"><bdi>{name}</bdi></span>{/snippet}
		{#snippet meta()}<span class="truncate text-sm text-muted-foreground">{role}</span>{/snippet}
		{#snippet actions()}{@render socials()}{/snippet}
	</ListRow>
{/if}
