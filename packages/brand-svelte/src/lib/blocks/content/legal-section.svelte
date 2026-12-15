<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { slug } from "@hmziqrs/brand-core/scroll-spy";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { LegalSectionProps } from "@hmziqrs/brand-core/props";
	import NumberedHeading from "$brand/components/numbered-heading.svelte";

	let {
		n,
		title,
		prefix = "l",
		headingId,
		class: className,
		children, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & LegalSectionProps & { class?: string; children: import("svelte").Snippet } = $props();

	const base = $derived(slug(title));
	const id = $derived(headingId ?? (base ? (prefix ? `${prefix}-${base}` : base) : `section-${n}`));
</script>

<section {...rest} data-slot="legal-section" aria-labelledby={id} class={cn("flex flex-col gap-4 border-t pt-6", className)}>
	<h2 id={id} class="mt-1! flex scroll-mt-[calc(var(--nav-h,0px)+2rem)] items-baseline gap-2 text-xl md:text-section! font-medium">
		<NumberedHeading number={n} class={type.number} />
		<span>{title}</span>
	</h2>
	{@render children()}
</section>
