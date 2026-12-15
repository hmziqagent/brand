<script lang="ts">
	import type { FitWordmarkProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { FIT_NAME_CLASS, FIT_PROBE_CLASS, FIT_TRACKING_CLASS } from "@hmziqrs/brand-core/logo";
	import { onThemeChange } from "@hmziqrs/brand-core/motion/canvas";
	import Wordmark from "./wordmark.svelte";

	let {
		name,
		max = 360,
		class: className,
		...rest
	}: FitWordmarkProps & { class?: string } = $props();

	let probe: HTMLSpanElement | undefined = $state();
	let width = $state(0);
	let ratio = $state(0);

	$effect(() => {
		void name;
		const el = probe;
		if (!el) return;
		let alive = true;
		const measure = () => {
			if (alive) ratio = el.getBoundingClientRect().width / 100;
		};
		measure();
		document.fonts?.ready.then(measure);
		const offTheme = onThemeChange(measure);
		return () => {
			alive = false;
			offTheme();
		};
	});

	const size = $derived(ratio && width ? Math.min(max, (width * 0.995) / ratio) : 0);
</script>

<div data-slot="fit-wordmark" bind:clientWidth={width} class={cn("relative", className)} {...rest}>
	<span aria-hidden="true" class="pointer-events-none invisible absolute inset-0 overflow-hidden">
		<span bind:this={probe} class={FIT_PROBE_CLASS}><Wordmark {name} class={FIT_TRACKING_CLASS} /></span>
	</span>
	<Wordmark {name} class={FIT_NAME_CLASS} style={{ fontSize: size ? `${size}px` : "12vw" }} />
</div>
