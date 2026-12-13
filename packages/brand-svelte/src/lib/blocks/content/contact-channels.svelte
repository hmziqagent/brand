<script lang="ts">
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { socialIcon } from "@hmziqrs/brand-core/social";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { cn } from "$brand/utils.js";
	import { brandSite } from "$brand/site.js";
	import IconTile from "$brand/components/icon-tile.svelte";
	import Marker from "$brand/components/marker.svelte";
	import BrandIcon from "$brand/components/brand-icon.svelte";
	import CopyButton from "$brand/components/copy-button.svelte";
	import SocialIcon from "$brand/components/social-icon.svelte";
	import type { Channel } from "./types.js";
	import type { ContactChannelsProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		channels,
		note,
		variant = "list",
		cols = 2,
		class: className,
		...rest
	}: Omit<ContactChannelsProps, "channels"> & Omit<HTMLAttributes<HTMLDivElement>, keyof ContactChannelsProps> & {
		channels: Channel[];
		class?: string;
	} = $props();

	const newTab = (href: string) => /^https?:\/\//i.test(href) && brandSite().isExternal(href);
	const mail = (href: string) => href.toLowerCase().startsWith("mailto:");
	const view = $derived(
		channels.map((c) => ({
			...c,
			summary: c.summary ?? c.note,
			handle: mail(c.href) ? undefined : c.handle,
			tab: newTab(c.href),
			logo: typeof c.icon === "object" && c.icon ? c.icon : undefined,
			Icon: typeof c.icon === "function" ? c.icon : undefined,
			word: !c.icon && c.platform ? socialIcon(c.platform).kind === "name" : false,
		})),
	);
</script>

<div data-slot="contact-channels" data-variant={variant} class={className} {...rest}>
	{#if variant === "cards"}
		<ul class={cn("grid gap-4 sm:grid-cols-2", cols === 3 && "lg:grid-cols-3", cols === 4 && "lg:grid-cols-4")}>
			{#each view as { Icon, ...c } (c.name)}
				{#if c.copyText}
					<li
						class={cn(
							"group/channel relative isolate flex h-full min-h-[11rem] flex-col gap-2 overflow-hidden rounded-card p-6 sm:min-h-[13.5rem]",
							c.oxide ? "band-brand" : "ring-1 ring-foreground/10 transition-shadow hover:ring-primary/50 motion-reduce:transition-none",
						)}
					>
						<span class="mb-auto flex items-start justify-between gap-3 pb-6 sm:pb-8">
							<IconTile class={cn("rounded-control", c.word ? "size-auto min-h-11 px-3" : "size-11")}>
								{#if c.logo}<BrandIcon icon={c.logo} class="size-5" />{:else if Icon}<Icon class="lucide size-5" />{:else if c.platform}<SocialIcon platform={c.platform} />{/if}
							</IconTile>
							<span class={cn("inline-flex items-center gap-1 group-hover/channel:text-foreground", recipes.type.small)}>
								Open
								{#if c.tab}<ArrowUpRight class="lucide size-4" aria-hidden="true" />{/if}
							</span>
						</span>
						<div class="flex items-end justify-between gap-3">
							<div class="flex min-w-0 flex-col gap-2">
								<a
									href={c.href}
									target={c.tab ? "_blank" : undefined}
									rel={c.tab ? "noopener noreferrer" : undefined}
									class={cn("text-xl font-medium text-foreground no-underline after:absolute after:inset-0 group-hover/channel:underline group-hover/channel:underline-offset-4", recipes.focusRing)}
								>
									{c.name}
									{#if c.tab}<span class="sr-only"> (opens in a new tab)</span>{/if}
								</a>
								{#if c.summary}<span class="truncate text-base text-muted-foreground">{c.summary}</span>{/if}
								{#if c.handle}<span class="truncate text-sm text-foreground">{c.handle}</span>{/if}
							</div>
							<CopyButton text={c.copyText} label="Copy" class="relative z-10" />
						</div>
					</li>
				{:else}
					<li class="min-w-0">
						<a
							href={c.href}
							target={c.tab ? "_blank" : undefined}
							rel={c.tab ? "noopener noreferrer" : undefined}
							class={cn(
								"group/channel relative isolate flex h-full min-h-[11rem] flex-col gap-2 overflow-hidden rounded-card p-6 no-underline sm:min-h-[13.5rem]",
								recipes.focusRing,
								c.oxide ? "band-brand" : "ring-1 ring-foreground/10 transition-shadow hover:ring-primary/50 motion-reduce:transition-none",
							)}
						>
							<span class="mb-auto flex items-start justify-between gap-3 pb-6 sm:pb-8">
								<IconTile class={cn("rounded-control", c.word ? "size-auto min-h-11 px-3" : "size-11")}>
									{#if c.logo}<BrandIcon icon={c.logo} class="size-5" />{:else if Icon}<Icon class="lucide size-5" />{:else if c.platform}<SocialIcon platform={c.platform} />{/if}
								</IconTile>
								<span class={cn("inline-flex items-center gap-1 group-hover/channel:text-foreground", recipes.type.small)}>
									Open
									{#if c.tab}<ArrowUpRight class="lucide size-4" aria-hidden="true" />{/if}
									{#if c.tab}<span class="sr-only">(opens in a new tab)</span>{/if}
								</span>
							</span>
							<span class="text-xl font-medium text-foreground group-hover/channel:underline group-hover/channel:underline-offset-4">{c.name}</span>
							{#if c.summary}<span class="text-base text-muted-foreground">{c.summary}</span>{/if}
							{#if c.handle}<span class="truncate text-sm text-foreground">{c.handle}</span>{/if}
						</a>
					</li>
				{/if}
			{/each}
		</ul>
	{:else}
		<ul class="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 border-t">
			{#each view as { Icon, ...c } (c.name)}
				<li class="col-span-3 grid grid-cols-subgrid">
					<a
						href={c.href}
						target={c.tab ? "_blank" : undefined}
						rel={c.tab ? "noopener noreferrer" : undefined}
						class={cn("col-span-3 grid grid-cols-subgrid items-center gap-y-1 border-b px-1 py-4 no-underline transition-colors hover:bg-muted motion-reduce:transition-none", recipes.focusRing)}
					>
						<span class={cn("row-span-3 grid h-10 min-w-10 place-items-center justify-self-start rounded-control border", c.word && "px-3")}>
							{#if c.logo}<BrandIcon icon={c.logo} class="size-4" />{:else if Icon}<Icon class="lucide size-4" />{:else if c.platform}<SocialIcon platform={c.platform} />{/if}
						</span>
						<b class="col-start-2 font-medium">{c.name}</b>
						<span class={cn("col-start-3 row-span-3 row-start-1 inline-flex items-center gap-2", recipes.type.small)}>
							Open
							{#if c.tab}<ArrowUpRight class="lucide size-4" aria-hidden="true" />{/if}
							{#if c.tab}<span class="sr-only">(opens in a new tab)</span>{/if}
						</span>
						{#if c.summary}<span class={cn("col-start-2", recipes.type.small)}>{c.summary}</span>{/if}
						{#if c.handle}<span class="col-start-2 truncate text-sm text-foreground">{c.handle}</span>{/if}
					</a>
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