<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { ReleaseTimelineProps } from "@hmziqrs/brand-core/props";
	import Timeline from "$brand/components/timeline.svelte";
	import PastReleases from "./past-releases.svelte";
	import type { Release } from "./types.js";

	let {
		releases,
		skip = 0,
		rail = false,
		latest,
		item,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLOListElement>, "class"> &
		ReleaseTimelineProps & {
			item?: Snippet<[release: Release, index: number]>;
			class?: string;
		} = $props();

	const list = $derived(releases.slice(skip));
</script>

{#snippet content(release: Release, i: number)}
	{#if item}{@render item(release, i)}{:else}<PastReleases {release} />{/if}
{/snippet}

<Timeline items={list} variant={rail ? "rail" : "stack"} current={(release) => release.v === latest} item={content} {...rest} data-slot="release-timeline" class={className} />
