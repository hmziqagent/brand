<script lang="ts">
	import Marker from "$brand/components/marker.svelte";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { EmptyNoteProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: EmptyNoteProps & Omit<HTMLAttributes<HTMLParagraphElement>, keyof EmptyNoteProps | "class"> & { class?: string; children?: Snippet } = $props();
</script>

<p data-slot="empty-note" class={cn("flex items-center gap-3 py-8 text-muted-foreground", className)} {...rest}>
	<Marker class="text-brand-ink" />
	{@render children?.()}
</p>
