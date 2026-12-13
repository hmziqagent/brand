<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import BookOpen from "@lucide/svelte/icons/book-open";
	import Bookmark from "@lucide/svelte/icons/bookmark";
	import Compass from "@lucide/svelte/icons/compass";
	import FileText from "@lucide/svelte/icons/file-text";
	import Layers from "@lucide/svelte/icons/layers";
	import PenLine from "@lucide/svelte/icons/pen-line";
	import Rows3 from "@lucide/svelte/icons/rows-3";
	import { aboutPageClasses, type AboutIcon } from "@hmziqrs/brand-core/about-page";
	import type { AboutPageProps } from "@hmziqrs/brand-core/props";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/utils.js";
	import { brandSite } from "$brand/site.js";
	import SitePage from "$brand/blocks/site/site-page.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import OutlineCard from "$brand/blocks/site/outline-card.svelte";
	import IconTile from "$brand/components/icon-tile.svelte";
	import Marker from "$brand/components/marker.svelte";
	import RichBlocks from "./rich-blocks.svelte";

	let {
		data,
		after,
		class: className,
		...rest
	}: AboutPageProps &
		Omit<HTMLAttributes<HTMLElement>, keyof AboutPageProps | "class" | "title"> & {
			class?: string;
			after?: Snippet;
		} = $props();

	const site = brandSite();
	const c = aboutPageClasses;
	const ICONS = {
		book: BookOpen,
		bookmark: Bookmark,
		compass: Compass,
		file: FileText,
		layers: Layers,
		pen: PenLine,
		rows: Rows3,
	} satisfies Record<AboutIcon, typeof BookOpen>;
	const external = (href: string) => /^https?:\/\//i.test(href) && site.isExternal(href);
</script>

<SitePage title={data.title} accent={data.accent} class={className} {...rest}>
	<div data-slot="about-page" class={c.stack}>
		{#if data.paragraphs.length > 0}
			<Prose size="page" class={recipes.measure}>
				{#each data.paragraphs as paragraph, i (i)}
					<p>{paragraph}</p>
				{/each}
			</Prose>
		{/if}

		{#if data.groups}
			{#each data.groups as group, gi (group.id ?? gi)}
				{@const headingId = group.heading ? `about-group-${group.id ?? gi}` : undefined}
				<section aria-labelledby={headingId} class={group.cols === 3 ? c.sectionWide : c.section}>
					{#if group.heading}
						<h2 id={headingId} class={cn(recipes.type.section, "text-foreground")}>{group.heading}</h2>
					{/if}
					<ul class={group.cols === 3 ? c.grid3 : c.grid2}>
						{#each group.items as item, ii (item.id ?? item.title ?? ii)}
							{@const CardIcon = item.icon ? ICONS[item.icon] : undefined}
							<li class="flex">
								<OutlineCard class={c.card}>
									{#if CardIcon}
										<IconTile>
											<CardIcon />
										</IconTile>
									{/if}
									{#if item.title}
										<h3 class={cn(CardIcon && "mt-4", recipes.type.item)}>{item.title}</h3>
									{/if}
									{#if item.body}
										<p class={cn(CardIcon && !item.title && "mt-2", recipes.type.small)}>{item.body}</p>
									{/if}
									{#if item.links && item.links.length > 0}
										<ul class={c.links}>
											{#each item.links as link (link.label)}
												<li>
													{#if link.href}
														<a
															class={c.link}
															href={link.href}
															target={external(link.href) ? "_blank" : undefined}
															rel={external(link.href) ? "noopener noreferrer" : undefined}
														>{link.label}</a>
													{:else}
														{link.label}
													{/if}
												</li>
											{/each}
										</ul>
									{/if}
								</OutlineCard>
							</li>
						{/each}
					</ul>
					{#if group.note}
						<p class={recipes.type.small}>{group.note}</p>
					{/if}
				</section>
			{/each}
		{/if}

		{#if data.principles && data.principles.length > 0}
			<section aria-labelledby="about-principles" class={c.section}>
				{#if data.principlesHeading}
					<h2 id="about-principles" class={cn(recipes.type.section, "text-foreground")}>
						{data.principlesHeading}
					</h2>
				{/if}
				<div class={c.principles}>
					{#each data.principles as principle (principle.title)}
						<div class={c.principleRow}>
							<h3 class={c.principleTitle}>
								<Marker class="text-primary" />
								{principle.title}
							</h3>
							<p class={recipes.type.small}>{principle.body}</p>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.closing && data.closing.length > 0}
			<div class={c.closing}>
				<Prose size="page">
					<RichBlocks blocks={data.closing} />
				</Prose>
			</div>
		{/if}

		{@render after?.()}
	</div>
</SitePage>
