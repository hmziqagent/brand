<script lang="ts">
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import ChannelCard from "$brand/components/channel-card.svelte";
	import Marker from "$brand/components/marker.svelte";
	import BrandIcon from "$brand/components/brand-icon.svelte";
	import SocialIcon from "$brand/components/social-icon.svelte";
	import type { Channel } from "./types.js";
	import type { ContactChannelsProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		channels,
		note,
		labels,
		variant = "list",
		cols = 2,
		class: className,
		...rest
	}: Omit<ContactChannelsProps, "channels"> & Omit<HTMLAttributes<HTMLDivElement>, keyof ContactChannelsProps> & {
		channels: Channel[];
		class?: string;
	} = $props();

	const mail = (href: string) => href.toLowerCase().startsWith("mailto:");
	const view = $derived(
		channels.map((c) => ({
			...c,
			summary: c.summary ?? c.note,
			handle: mail(c.href) ? undefined : c.handle,
			logo: typeof c.icon === "object" && c.icon ? c.icon : undefined,
			Icon: typeof c.icon === "function" ? c.icon : undefined,
		})),
	);
</script>

<div data-slot="contact-channels" data-variant={variant} class={className} {...rest}>
	{#if variant === "cards"}
		<ul class={cn("grid gap-4 sm:grid-cols-2", cols === 3 && "lg:grid-cols-3", cols === 4 && "lg:grid-cols-4")}>
			{#each view as { Icon, ...c }, i (i)}
				<li class="flex min-w-0">
					<ChannelCard href={c.href} label={c.name} value={c.handle} summary={c.summary} primary={c.oxide} copy={Boolean(c.copyText)} copyText={c.copyText} {labels} class="w-full">
						{#snippet icon()}
							{#if c.logo}<BrandIcon icon={c.logo} class="size-5" />{:else if Icon}<Icon class="lucide size-5" />{:else if c.platform}<SocialIcon platform={c.platform} />{/if}
						{/snippet}
					</ChannelCard>
				</li>
			{/each}
		</ul>
	{:else}
		<ul class="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 border-t">
			{#each view as { Icon, ...c }, i (i)}
				<li class="col-span-3 grid grid-cols-subgrid">
					<ChannelCard variant="row" href={c.href} label={c.name} value={c.handle} summary={c.summary} {labels}>
						{#snippet icon()}
							{#if c.logo}<BrandIcon icon={c.logo} class="size-4" />{:else if Icon}<Icon class="lucide size-4" />{:else if c.platform}<SocialIcon platform={c.platform} />{/if}
						{/snippet}
					</ChannelCard>
				</li>
			{/each}
		</ul>
	{/if}
	{#if note}
		<p class={cn("mt-4 flex items-center gap-2", recipes.type.small)}>
			<Marker class="text-brand-ink" />
			{note}
		</p>
	{/if}
</div>
