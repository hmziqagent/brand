<script lang="ts">
	import type { ExperienceRailProps } from "@hmziqrs/brand-core/props";
	import Timeline from "./timeline.svelte";

	let { roles, class: className, ...rest}: ExperienceRailProps & { class?: string } = $props();
</script>

<div data-slot="experience-rail" class={className} {...rest}>
	<Timeline items={roles} variant="axis" current={(role) => Boolean(role.now)} class="grid gap-x-8 gap-y-12 overflow-hidden sm:grid-cols-2 xl:grid-cols-3">
		{#snippet item(r)}
			<p class="text-title leading-none font-medium text-foreground tabular-nums">{r.year}</p>
			<p class={r.now ? "mt-3 text-sm text-brand-ink" : "mt-3 text-sm text-muted-foreground"}>{r.dates}</p>
			<p class="mt-2 text-base font-medium text-foreground">{r.org}</p>
			<p class="text-sm text-foreground/80">{r.role}</p>
			<p class="mt-2 text-sm text-foreground/85">{r.line}</p>
		{/snippet}
	</Timeline>
</div>
