<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import FileCode from "@lucide/svelte/icons/file-code";
	import type { ProjectDetailProps } from "@hmziqrs/brand-core/props";
	import { formatDate } from "@hmziqrs/brand-core/format";
	import { formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { measure } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_project_forks } from "$paraglide/messages/brandkit_kit_project_forks.js";
	import { brandkit_kit_project_kind } from "$paraglide/messages/brandkit_kit_project_kind.js";
	import { brandkit_kit_project_language } from "$paraglide/messages/brandkit_kit_project_language.js";
	import { brandkit_kit_project_last_commit } from "$paraglide/messages/brandkit_kit_project_last_commit.js";
	import { brandkit_kit_project_links_label } from "$paraglide/messages/brandkit_kit_project_links_label.js";
	import { brandkit_kit_project_stars } from "$paraglide/messages/brandkit_kit_project_stars.js";
	import { brandkit_kit_project_status } from "$paraglide/messages/brandkit_kit_project_status.js";
	import { brandkit_kit_project_topics_label } from "$paraglide/messages/brandkit_kit_project_topics_label.js";
	import BackLink from "$brand/blocks/site/back-link.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import CodeBlock from "$brand/components/code-block.svelte";
	import ListRow from "$brand/components/list-row.svelte";
	import Mark from "$brand/components/mark.svelte";
	import Tag from "$brand/components/tag.svelte";
	import TerminalBody from "$brand/components/terminal-body.svelte";
	import TerminalLine from "$brand/components/terminal-line.svelte";
	import TerminalWindow from "$brand/components/terminal-window.svelte";

	let {
		project,
		back,
		labels,
		class: className,
		children,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ProjectDetailProps & { class?: string; children?: Snippet } = $props();

	const compact = (count: number) => formatNumber(count, brandLocale(), { notation: "compact", maximumFractionDigits: 1 });
	const stars = $derived(labels?.stars ?? ((count: number) => brandkit_kit_project_stars({ count: compact(count) })));
	const forks = $derived(labels?.forks ?? ((count: number) => brandkit_kit_project_forks({ count: compact(count) })));
	const lastCommit = $derived(labels?.lastCommit ?? ((date: string) => brandkit_kit_project_last_commit({ date: formatDate(date, { locale: brandLocale() }) })));
	const kindLabel = $derived(brandkit_kit_project_kind());
	const languageLabel = $derived(brandkit_kit_project_language());
	const statusLabel = $derived(brandkit_kit_project_status());
	const topicsLabel = $derived(labels?.topicsLabel ?? brandkit_kit_project_topics_label());
	const linksLabel = $derived(labels?.linksLabel ?? brandkit_kit_project_links_label());
	const countLabel = (phrase: string, short: string) => phrase.replace(short, "").trim();
	const lastCommitDate = $derived(project.lastCommit ? formatDate(project.lastCommit, { locale: brandLocale() }) : "");
	const facts = $derived([
		...(project.kind ? [{ label: kindLabel, value: project.kind }] : []),
		...(project.language ? [{ label: languageLabel, value: project.language }] : []),
		...(project.status ? [{ label: statusLabel, value: project.status, tone: "brand" as const }] : []),
		...(project.stars !== undefined ? [{ label: countLabel(stars(project.stars), compact(project.stars)), value: compact(project.stars) }] : []),
		...(project.forks !== undefined ? [{ label: countLabel(forks(project.forks), compact(project.forks)), value: compact(project.forks) }] : []),
		...(project.lastCommit ? [{ label: countLabel(lastCommit(project.lastCommit), lastCommitDate), value: lastCommitDate }] : []),
	]);
</script>

{#snippet fileIcon()}<FileCode class="lucide" />{/snippet}

<div {...rest} data-slot="project-detail" class={cn("flex min-w-0 flex-col gap-8", className)}>
	{#if back}<BackLink href={back.href} label={back.label} />{/if}
	<div class="flex items-center gap-3">
		<Mark symbol={project.symbol} size={28} />
		<span class="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">{project.name}</span>
		{#if project.category}<span class="text-sm text-muted-foreground">{project.category}</span>{/if}
		{#if project.status}<Tag tone="brand" class="ms-auto">{project.status}</Tag>{/if}
	</div>
	<PageIntro title={project.title} lede={project.body} />
	{#if facts.length > 0}
		<div class="flex flex-col divide-y rounded-card border">
			{#each facts as fact, fi (fi)}
				<ListRow as="span" class="px-4 py-3">
					{#snippet title()}<span class="text-sm text-foreground/75">{fact.label}</span>{/snippet}
					{#snippet actions()}{#if "tone" in fact && fact.tone}<Tag tone={fact.tone}>{fact.value}</Tag>{:else}<span class="text-sm text-foreground tabular-nums">{fact.value}</span>{/if}{/snippet}
				</ListRow>
			{/each}
		</div>
	{/if}
	{#if project.facts.length > 0}
		<ul class="flex flex-wrap gap-2">
			{#each project.facts as fact, fi (fi)}<li><Tag>{fact}</Tag></li>{/each}
		</ul>
	{/if}
	{#if project.topics && project.topics.length > 0}
		<ul aria-label={topicsLabel} class="flex flex-wrap gap-2">
			{#each project.topics as topic, ti (ti)}<li><Tag>{topic}</Tag></li>{/each}
		</ul>
	{/if}
	{#if project.links && project.links.length > 0}
		<div aria-label={linksLabel} class="flex flex-wrap gap-2">
			{#each project.links as link, li (li)}<ButtonLink href={link.href} variant={li === 0 ? "default" : "outline"} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>{link.label}</ButtonLink>{/each}
		</div>
	{/if}
	{#if project.panel}
		<div class={cn("dark w-full", measure)}>
			{#if project.panel.kind === "terminal"}
				<TerminalWindow title={project.panel.title}>
					<TerminalBody class="min-h-0">
						{#each project.panel.lines as line, k (k)}<TerminalLine {line} />{/each}
					</TerminalBody>
				</TerminalWindow>
			{:else}
				<TerminalWindow title={project.panel.title} icon={fileIcon}>
					<CodeBlock code={project.panel.code} lang="rust" copy={false} class="rounded-none border-0 bg-transparent [&_pre]:bg-transparent" />
				</TerminalWindow>
			{/if}
		</div>
	{/if}
	{#if children}
		<Prose class={measure}>{@render children()}</Prose>
	{/if}
</div>