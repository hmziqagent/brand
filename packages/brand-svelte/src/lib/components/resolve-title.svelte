<script lang="ts">
	import "@hmziqrs/brand-core/resolve-title.css";
	import { cn } from "$brand/brand-utils.js";
	import { glowTitle, revealTitle, titleWords } from "@hmziqrs/brand-core/motion/resolve-title";
	import type { ResolveTitleProps } from "@hmziqrs/brand-core/props";

	let { text, as = "h1", class: className, ...rest}: ResolveTitleProps & { class?: string } = $props();

	const words = $derived(titleWords(text));

	let host: HTMLElement | undefined = $state();
	let waiting = $state(true);

	$effect(() => {
		if (!host) return;
		return revealTitle(host, () => (waiting = false));
	});

	$effect(() => {
		if (!host || !words.length) return;
		return glowTitle(host);
	});
</script>

<svelte:element this={as} bind:this={host} data-slot="resolve-title" aria-label={text} data-wait={waiting || undefined} class={cn(className)} {...rest}>
	{#each words as w, wi (wi)}{#if wi > 0}{" "}{/if}<span aria-hidden="true" class="inline-block whitespace-nowrap">{#each w as l (l.i)}<span data-ch class="inline-block" style:--i={l.i} style:--o={l.off} style:--d={Math.abs(l.off)}>{l.c}</span>{/each}</span>{/each}
</svelte:element>
