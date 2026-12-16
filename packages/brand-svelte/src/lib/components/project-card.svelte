<script lang="ts" module>
	export type { ProjectRow } from "@hmziqrs/brand-core/data";
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ProjectCardProps } from "@hmziqrs/brand-core/props";
	import { formatDate } from "@hmziqrs/brand-core/format";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { type, focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_project_forks } from "$paraglide/messages/brandkit_kit_project_forks.js";
	import { brandkit_kit_project_last_commit } from "$paraglide/messages/brandkit_kit_project_last_commit.js";
	import { brandkit_kit_project_links_label } from "$paraglide/messages/brandkit_kit_project_links_label.js";
	import { brandkit_kit_project_stars } from "$paraglide/messages/brandkit_kit_project_stars.js";
	import { brandkit_kit_project_topics_label } from "$paraglide/messages/brandkit_kit_project_topics_label.js";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import Mark from "./mark.svelte";
	import Tag from "./tag.svelte";

	let {
		project,
		href: hrefProp,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProjectCardProps & { class?: string } = $props();

	const href = $derived(hrefProp ?? project.href);
	const compact = (count: number) => formatNumber(count, brandLocale(), { notation: "compact", maximumFractionDigits: 1 });
	const stars = $derived(labels?.stars ?? ((count: number) => brandkit_kit_project_stars({ count: compact(count) })));
	const forks = $derived(labels?.forks ?? ((count: number) => brandkit_kit_project_forks({ count: compact(count) })));
	const lastCommit = $derived(labels?.lastCommit ?? ((date: string) => brandkit_kit_project_last_commit({ date: formatDate(date, { locale: brandLocale() }) })));
	const topicsLabel = $derived(labels?.topicsLabel ?? brandkit_kit_project_topics_label());
	const linksLabel = $derived(labels?.linksLabel ?? brandkit_kit_project_links_label());
	const topics = $derived(project.topics?.slice(0, 4) ?? []);
	const extraTopics = $derived((project.topics?.length ?? 0) - topics.length);
	const meta = $derived(
		[
			project.stars !== undefined ? stars(project.stars) : undefined,
			project.forks !== undefined ? forks(project.forks) : undefined,
			project.lastCommit ? lastCommit(project.lastCommit) : undefined,
		].filter((item): item is string => Boolean(item)),
	);
</script>

<article {...rest} data-slot="project-card" class={cn("flex min-w-0 flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10 transition-shadow duration-300 hover:ring-foreground/25 motion-reduce:transition-none", className)}>
	<div class="flex items-center gap-3">
		<Mark symbol={project.symbol} size={28} />
		<span class="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">{project.name}</span>
		{#if project.status}<Tag tone="brand" class="ms-auto">{project.status}</Tag>{/if}
	</div>
	<h3 class={type.section}>
		{#if href}<a {href} class={cn("rounded-control decoration-brand-ink underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50", focusRing)}>{project.title}</a>{:else}{project.title}{/if}
	</h3>
	<p class="line-clamp-3 text-body text-muted-foreground">{project.body}</p>
	{#if topics.length > 0}
		<ul aria-label={topicsLabel} class="flex flex-wrap gap-2">
			{#each topics as topic, ti (ti)}<li><Tag>{topic}</Tag></li>{/each}
			{#if extraTopics > 0}<li><Tag>{`+${extraTopics}`}</Tag></li>{/if}
		</ul>
	{/if}
	{#if meta.length > 0}
		<p class="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
			{#each meta as item, mi (mi)}<span class="tabular-nums">{item}</span>{/each}
		</p>
	{/if}
	{#if project.links && project.links.length > 0}
		<div aria-label={linksLabel} class="mt-auto flex flex-wrap gap-2 pt-2">
			{#each project.links as link, li (li)}<ButtonLink href={link.href} variant="ghost" size="sm" target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>{link.label}</ButtonLink>{/each}
		</div>
	{/if}
</article>