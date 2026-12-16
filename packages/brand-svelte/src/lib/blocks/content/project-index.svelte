<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ProjectIndexProps } from "@hmziqrs/brand-core/props";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_common_all } from "$paraglide/messages/brandkit_common_all.js";
	import { brandkit_kit_project_no_projects } from "$paraglide/messages/brandkit_kit_project_no_projects.js";
	import { brandkit_kit_project_topics_label } from "$paraglide/messages/brandkit_kit_project_topics_label.js";
	import EmptyNote from "$brand/blocks/site/empty-note.svelte";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import ProjectCard from "$brand/components/project-card.svelte";

	let {
		title,
		accent,
		lede,
		projects,
		topics: topicsProp,
		value,
		href,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProjectIndexProps & { class?: string } = $props();

	const topicsLabel = $derived(labels?.topicsLabel ?? brandkit_kit_project_topics_label());
	const noProjects = $derived(labels?.noProjects ?? brandkit_kit_project_no_projects());
	const all = $derived(brandkit_common_all());
	const topics = $derived(topicsProp ?? [...new Set(projects.flatMap((p) => p.topics ?? []))]);
	let picked = $state<string | undefined>(undefined);
	const selected = $derived(picked ?? (value && topics.includes(value) ? value : all));
	const filtered = $derived(selected === all ? projects : projects.filter((p) => p.topics?.includes(selected)));
	const chip = cn("inline-flex h-8 items-center justify-center rounded-pill px-3 text-sm font-medium text-muted-foreground ring-1 ring-foreground/15 transition-colors hover:bg-foreground/5 hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-brand-ink aria-pressed:ring-primary/60", focusRing);
</script>

<div {...rest} data-slot="project-index" data-value={selected} class={cn("flex min-w-0 flex-col gap-8", className)}>
	<SectionHead {title} {accent} {lede} layout="stack" />
	{#if topics.length > 0}
		<div role="group" aria-label={topicsLabel} class="flex flex-wrap gap-2">
			<button type="button" data-topic-filter={all} aria-pressed={selected === all} class={chip} onclick={() => (picked = all)}>{all}</button>
			{#each topics as topic, ti (ti)}<button type="button" data-topic-filter={topic} aria-pressed={selected === topic} class={chip} onclick={() => (picked = selected === topic ? all : topic)}>{topic}</button>{/each}
		</div>
	{/if}
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each filtered as p (p.id)}<ProjectCard project={p} href={href?.(p)} />{/each}
	</div>
	<EmptyNote data-empty hidden={filtered.length > 0}>{noProjects}</EmptyNote>
</div>