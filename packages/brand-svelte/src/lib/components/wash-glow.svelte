<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { followGlow, glowMask } from "@hmziqrs/brand-core/motion/wash-glow";
	import type { WashGlowProps } from "@hmziqrs/brand-core/props";
	import ShaderMaterial from "./shader-material.svelte";

	let {
		preset = "chalk-dunes",
		base = 0.1,
		baseDark = 0.14,
		glow = 0.3,
		radius = 320,
		class: className,
		...rest
	}: WashGlowProps & { class?: string } = $props();

	let host: HTMLDivElement | undefined = $state();
	let on = $state(false);
	let x = $state(0);
	let y = $state(0);

	$effect(() => {
		if (!host) return;
		return followGlow(host, (nx, ny, lit) => {
			x = nx;
			y = ny;
			on = lit;
		});
	});
</script>

{#snippet wash()}
	<div class="drift absolute -inset-[4%]">
		<ShaderMaterial {preset} rendering="image" animated={false} controls={false} loading="lazy" sizes="100vw" class="absolute inset-0 h-full w-full" />
	</div>
{/snippet}

<div bind:this={host} data-slot="wash-glow" aria-hidden="true" class={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style:--wash-base={base} style:--wash-base-dark={baseDark} {...rest}>
	<div class="absolute inset-0 opacity-(--wash-base) dark:opacity-(--wash-base-dark)">{@render wash()}</div>
	<div class="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none" style:opacity={on ? glow : 0} style:mask-image={glowMask(x, y, radius)}>
		{@render wash()}
	</div>
</div>

<style>
	.drift {
		animation: drift 46s ease-in-out infinite alternate;
	}
	@keyframes drift {
		from {
			transform: translate3d(-2%, 1%, 0);
		}
		to {
			transform: translate3d(2%, -1%, 0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drift {
			animation: none;
		}
	}
</style>
