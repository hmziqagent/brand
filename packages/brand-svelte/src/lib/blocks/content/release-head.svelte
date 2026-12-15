<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ReleaseHeadProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { dateTime } from "@hmziqrs/brand-core/changelog";
	import { formatDate } from "@hmziqrs/brand-core/i18n/format";
	import { brandLocale } from "$brand/i18n.js";
	import KindTag from "./kind-tag.svelte";
	import type { Release } from "./types.js";

	let {
		release,
		level = 3,
		longDate = false,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleaseHeadProps & { release: Release; class?: string } = $props();

	const locale = brandLocale();
</script>

<div {...rest} data-slot="release-head" class={cn("flex flex-wrap items-baseline gap-x-4 gap-y-2", className)}>
	{#if level === 2}
		<h2 class="text-lg font-medium tabular-nums"><bdi>v{release.v}</bdi></h2>
	{:else}
		<h3 class="text-lg font-medium tabular-nums"><bdi>v{release.v}</bdi></h3>
	{/if}
	<span class="text-sm text-muted-foreground">{#if longDate}<bdi><time datetime={dateTime(release.date)}>{formatDate(release.date, locale)}</time></bdi>{:else}{release.date}{/if}</span>
	<span class="inline-flex flex-wrap gap-2">
		{#each release.groups as [kind, items] (kind)}
			<KindTag {kind} count={items.length} />
		{/each}
	</span>
</div>
