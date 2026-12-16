<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandkit_kit_changelog_kinds } from "$paraglide/messages/brandkit_kit_changelog_kinds.js";
	import { brandkit_kit_changelog_hide } from "$paraglide/messages/brandkit_kit_changelog_hide.js";
	import { brandkit_kit_changelog_show_all } from "$paraglide/messages/brandkit_kit_changelog_show_all.js";
	import ChevronDown from "@lucide/svelte/icons/chevron-down";
	import ChevronUp from "@lucide/svelte/icons/chevron-up";
	import { changeCount, changeSegments, itemText, releaseSummary, spotFor, type ChangeSegment } from "@hmziqrs/brand-core/changelog";
	import { cn } from "$brand/brand-utils.js";
	import InlineCode from "$brand/components/inline-code.svelte";
	import KindTag from "./kind-tag.svelte";
	import { nextCodeId } from "$brand/components/code-id.js";
	import type { ChangeItem } from "./types.js";
	import type { ReleaseNotesProps } from "@hmziqrs/brand-core/props";

	let {
		release,
		variant = "grouped",
		spots,
		full,
		labels,
		spot = $bindable(null),
		open = $bindable(false),
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleaseNotesProps & {
		spot?: string | null;
		open?: boolean;
		class?: string;
	} = $props();

	const dots = "absolute top-[0.6em] start-0 size-2 rounded-full border transition-colors motion-reduce:transition-none";
	const count = $derived(changeCount(release));
	const kindsLabel = $derived(labels?.kinds ?? brandkit_kit_changelog_kinds());
	const hideLabel = $derived(labels?.hide ?? brandkit_kit_changelog_hide());
	const showAll = (n: number) => (labels?.showAll ? labels.showAll(n) : brandkit_kit_changelog_show_all({ count: n }));

	let tab = $state(0);
	const id = nextCodeId();
	const short = $derived(releaseSummary(release));
	const partOf = (kind: string, item: ChangeItem) => spotFor(spots, full ?? release, kind, item);
	const summary = $derived(variant === "summary");
</script>

{#snippet words(segments: ChangeSegment[])}{#each segments as s, i (i)}{#if s.kind === "code"}<InlineCode>{s.value}</InlineCode>{:else if s.kind === "bold"}<strong class="font-semibold text-foreground">{@render words(s.inner ?? [])}</strong>{:else if s.kind === "link"}<a href={s.href} target="_blank" rel="noopener" class="font-medium text-foreground underline decoration-brand-ink/60 decoration-1 underline-offset-4 hover:decoration-brand-ink">{s.value}</a>{:else}{s.value}{/if}{/each}{/snippet}

{#snippet body(item: ChangeItem)}
	{@render words(changeSegments(itemText(item)))}
	{#if typeof item !== "string"}
		<ul class="mt-2 flex flex-col gap-1 border-s border-border ps-3 text-sm text-foreground/85">
			{#each item.sub as line, k (k)}<li>{@render words(changeSegments(line))}</li>{/each}
		</ul>
	{/if}
{/snippet}

{#snippet change(kind: string, item: ChangeItem)}
	{@const part = partOf(kind, item)}
	<li
		data-change
		data-spot={part ?? undefined}
		class={cn("relative ps-4 text-sm [overflow-wrap:anywhere]", part && "cursor-default")}
		onpointerenter={part ? () => (spot = part) : undefined}
		onpointerleave={part ? () => (spot = null) : undefined}
	>
		<i aria-hidden="true" class={cn(dots, part && spot === part ? "border-primary bg-primary" : "border-muted-foreground")}></i>
		{@render body(item)}
	</li>
{/snippet}

{#snippet rows()}
	{#each release.groups as [kind, items] (kind)}
		<div data-group={kind} class="grid items-start gap-x-4 gap-y-2 group-data-[variant=summary]/notes:mt-4 md:grid-cols-[6rem_minmax(0,1fr)]">
			<span class="pt-1">
				<KindTag {kind} />
			</span>
			<ul class="flex max-w-[46rem] min-w-0 flex-col gap-2">
				{#each items as item, i (i)}{@render change(kind, item)}{/each}
			</ul>
		</div>
	{/each}
{/snippet}

{#if variant === "grouped" || variant === "summary"}
	<div {...rest} data-slot="release-notes" data-variant={variant} data-open={open || undefined} class={cn(summary ? "group/notes mt-3" : "group/notes mt-4 flex flex-col gap-4", className)}>
		<p data-release-summary hidden={!summary || open} class="max-w-[46rem] text-sm text-foreground/80 [overflow-wrap:anywhere]">{short}</p>
		<div data-release-rest hidden={summary && !open} class="contents">
			{@render rows()}
		</div>
		<button
			type="button"
			data-release-toggle
			data-hide={hideLabel}
			data-show={showAll(count)}
			hidden={!summary}
			aria-expanded={open ? "true" : "false"}
			onclick={() => (open = !open)}
			class="mt-4 inline-flex items-center gap-2 rounded-full border py-2 pe-3 ps-2 text-sm font-medium transition-colors outline-none hover:border-primary/55 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
		>
			<span data-icon="down" hidden={open} class="contents"><ChevronDown class="lucide size-4" /></span>
			<span data-icon="up" hidden={!open} class="contents"><ChevronUp class="lucide size-4" /></span>
			<span data-label>{open ? hideLabel : showAll(count)}</span>
		</button>
	</div>
{:else if variant === "tagged"}
	<ul {...rest} data-slot="release-notes" data-variant={variant} class={cn("mt-4 flex max-w-[46rem] flex-col gap-2", className)}>
		{#each release.groups as [kind, items] (kind)}
			{#each items as item, i (i)}
				<li class="relative grid items-start gap-x-3 gap-y-1 ps-4 text-sm [overflow-wrap:anywhere] md:grid-cols-[auto_minmax(0,1fr)]">
					<i aria-hidden="true" class={cn(dots, "border-muted-foreground")}></i>
					<span class="justify-self-start">
						<KindTag {kind} />
					</span>
					<span class="min-w-0">{@render body(item)}</span>
				</li>
			{/each}
		{/each}
	</ul>
{:else if variant === "columns"}
	<div {...rest} data-slot="release-notes" data-variant={variant} class={cn("mt-4 grid items-start gap-6 md:grid-cols-3", className)}>
		{#each release.groups as [kind, items] (kind)}
			<div class="flex flex-col gap-3 border-t pt-4">
				<KindTag {kind} count={items.length} />
				<ul class="flex flex-col gap-2">
					{#each items as item, i (i)}{@render change(kind, item)}{/each}
				</ul>
			</div>
		{/each}
	</div>
{:else}
	<div {...rest} data-slot="release-notes" data-variant={variant} data-releases-tabs class={cn("mt-4 overflow-hidden rounded-card border", className)}>
		<div role="tablist" aria-label={kindsLabel} class="-ms-2 flex h-10 items-center gap-1 border-b pe-2 ps-4">
			{#each release.groups as [kind], i (kind)}
				<button
					type="button"
					role="tab"
					id={`${id}-tab-${i}`}
					aria-selected={i === tab}
					aria-controls={`${id}-panel-${i}`}
					onclick={() => (tab = i)}
					class="h-7 rounded-card-inner px-3 text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:bg-foreground/8 aria-selected:text-foreground"
				>
					{kind}
				</button>
			{/each}
		</div>
		{#each release.groups as [kind, items], i (i)}
			<div id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== tab}>
				<ul class="flex flex-col gap-2 px-6 py-4">
					{#each items as item, k (k)}{@render change(kind, item)}{/each}
				</ul>
			</div>
		{/each}
	</div>
{/if}
