<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Tag from "$brand/components/tag.svelte";
	import { brandSite } from "$brand/site.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_post_reading_time } from "$paraglide/messages/brandkit_kit_post_reading_time.js";
	import { brandkit_kit_post_updated } from "$paraglide/messages/brandkit_kit_post_updated.js";
	import { formatDate, isoDate } from "@hmziqrs/brand-core/format";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { DateInput } from "@hmziqrs/brand-core/vocabulary";
	import type { PostMetaLabels, PostMetaProps } from "@hmziqrs/brand-core/props";

	let {
		post,
		topicHref,
		link = true,
		labels,
		tone,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & Omit<PostMetaProps, "labels"> & { labels?: Partial<PostMetaLabels> & { minutes?: (minutes: number) => string }; class?: string } = $props();

	const site = brandSite();
	const updatedLabel = $derived(labels?.updated ?? brandkit_kit_post_updated());
	const topic = $derived(post.topic);
	const topicTone = $derived(topic ? (post.tone ?? tone?.(topic) ?? site.topicTone(topic)) : undefined);
	const href = $derived(topic && link ? (topicHref ?? site.topicHref)?.(topic) : undefined);
	const when = (input: DateInput) => {
		const iso = isoDate(input);
		return { iso: /^\d{4}-\d{2}(-\d{2})?$/.test(iso) ? iso : undefined, text: formatDate(input, { locale: brandLocale() }) };
	};
	const date = $derived(when(post.date));
	const updated = $derived(post.updated ? when(post.updated) : undefined);
	const reading = $derived(post.minutes != null ? (labels?.minutes?.(post.minutes) ?? brandkit_kit_post_reading_time({ count: post.minutes })) : post.readingTime);
</script>

<p {...rest} data-slot="post-meta" class={cn("relative flex flex-wrap items-center gap-x-3 gap-y-2", type.small, className)}>
	{#if topic}<Tag tone={topicTone} {href}>{site.topicLabel(topic)}</Tag>{/if}
	<span>
		<bdi><time datetime={date.iso}>{date.text}</time></bdi>
		{#if reading}{` · ${reading}`}{/if}
		{#if updated}
			{` · ${updatedLabel} `}
			<bdi><time datetime={updated.iso}>{updated.text}</time></bdi>
		{/if}
	</span>
</p>
