<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import type { Snippet } from "svelte";

	import type { BentoProps } from "@hmziqrs/brand-core/props";

	let { class: className, children, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & BentoProps & { class?: string; children: Snippet } = $props();
</script>

<div {...rest} data-slot="bento" class={cn("grid grid-flow-row-dense auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-3 md:grid-cols-4 lg:grid-cols-6", className)}>
	{@render children()}
</div>
