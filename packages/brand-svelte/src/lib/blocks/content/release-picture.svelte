<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { ReleasePictureProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import Tag from "$brand/components/tag.svelte";

	let {
		tag,
		caption,
		drawing = false,
		class: className,
		children, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ReleasePictureProps & { class?: string; children: Snippet } = $props();
</script>

<figure {...rest} data-slot="release-picture" class={cn("m-0 min-w-0", className)}>
	<div class={cn("relative isolate overflow-hidden rounded-card bg-background ring-1 ring-foreground/10 transition-shadow duration-300 hover:ring-foreground/25 motion-reduce:transition-none", drawing && "aspect-[16/10]")}>
		{@render children()}
	</div>
	<figcaption class="mt-3 flex items-baseline gap-3 text-sm text-foreground/80">
		<Tag>{tag}</Tag>
		<span>{caption}</span>
	</figcaption>
</figure>
