<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import Star from "@lucide/svelte/icons/star";
	import type { TestimonialsProps } from "@hmziqrs/brand-core/props";
	import type { TestimonialItem } from "@hmziqrs/brand-core/data";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_testimonials_label } from "$paraglide/messages/brandkit_kit_testimonials_label.js";
	import { brandkit_kit_testimonials_rating } from "$paraglide/messages/brandkit_kit_testimonials_rating.js";
	import { Avatar, AvatarFallback, AvatarImage } from "$brand/ui/avatar/index.js";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import ListRow from "$brand/components/list-row.svelte";
	import PullQuote from "$brand/blocks/content/pull-quote.svelte";

	let {
		title,
		accent,
		lede,
		items,
		variant = "grid",
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & TestimonialsProps & { class?: string } = $props();

	const label = $derived(labels?.label ?? brandkit_kit_testimonials_label());
	const ratingLabel = $derived(labels?.rating ?? ((value: number) => brandkit_kit_testimonials_rating({ value })));
	const signOf = (item: TestimonialItem) => [item.name, item.role, item.company].filter(Boolean).join(" · ");
	const initialsOf = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);
	const avatarSrc = (item: TestimonialItem) => (item.avatar ? (typeof item.avatar.src === "string" ? item.avatar.src : item.avatar.src.src) : undefined);
	const restItems = $derived(variant === "featured" ? items.slice(1) : items);
</script>

{#snippet stars(item: TestimonialItem)}
	{#if item.rating !== undefined}
		<span role="img" aria-label={ratingLabel(item.rating)} dir="ltr" class="inline-flex shrink-0 gap-1">
			{#each [0, 1, 2, 3, 4] as i (i)}<Star aria-hidden="true" class={i < Math.round(item.rating ?? 0) ? "lucide size-4 fill-current text-brand-ink" : "lucide size-4 text-muted-foreground"} />{/each}
		</span>
	{/if}
{/snippet}

{#snippet avatar(item: TestimonialItem, size: "sm" | "lg")}
	<Avatar class={cn("inline-flex overflow-hidden border-2 border-border bg-muted text-foreground after:hidden", size === "lg" ? "size-10 text-xs" : "size-8 text-xs")}>
		{#if avatarSrc(item)}<AvatarImage class="relative z-1" src={avatarSrc(item)} alt={item.name} />{/if}
		<AvatarFallback class="absolute inset-0.5 size-auto bg-transparent font-medium text-foreground ring-1 ring-foreground/15 text-xs">{initialsOf(item.name)}</AvatarFallback>
	</Avatar>
{/snippet}

{#snippet nameLink(item: TestimonialItem)}
	{#if item.href}<a href={item.href} class="decoration-brand-ink underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 rounded-control">{item.name}</a>{:else}<bdi>{item.name}</bdi>{/if}
{/snippet}

<section {...rest} data-slot="testimonials" aria-label={label} class={cn("flex min-w-0 flex-col gap-8", className)}>
	{#if title}<SectionHead {title} {accent} {lede} layout="stack" />{/if}
	{#if variant === "featured" && items[0]}<PullQuote variant="oxide" sign={signOf(items[0])}>{items[0].quote}</PullQuote>{/if}
	<ul class={cn("flex flex-col", variant === "list" ? "divide-y" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
		{#each restItems as item, ii (ii)}
			<li class={variant === "list" ? "py-4 first:pt-0 last:pb-0" : ""}>
				{#if variant === "list"}
					<ListRow as="span">
						{#snippet leading()}{@render avatar(item, "sm")}{/snippet}
						{#snippet title()}<span class="text-sm font-medium text-foreground">{@render nameLink(item)}</span>{/snippet}
						{#snippet meta()}
							<span class="flex flex-col gap-1">
								{#if item.role || item.company}<span class="text-sm text-muted-foreground">{[item.role, item.company].filter(Boolean).join(" · ")}</span>{/if}
								<span class="text-body text-foreground/85">{item.quote}</span>
							</span>
						{/snippet}
						{#snippet actions()}{@render stars(item)}{/snippet}
					</ListRow>
				{:else}
					<article class="flex h-full min-w-0 flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10">
						<PullQuote variant="signed">{item.quote}</PullQuote>
						<div class="mt-auto flex items-center gap-3">
							{@render avatar(item, "sm")}
							<span class="flex min-w-0 flex-col">
								<span class="truncate text-sm font-medium text-foreground">{@render nameLink(item)}</span>
								{#if item.role || item.company}<span class="truncate text-sm text-muted-foreground">{[item.role, item.company].filter(Boolean).join(" · ")}</span>{/if}
							</span>
							<span class="ms-auto">{@render stars(item)}</span>
						</div>
					</article>
				{/if}
			</li>
		{/each}
	</ul>
</section>