<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { SceneStageProps } from "@hmziqrs/brand-core/props";
	import Scene from "./scene.svelte";

	let {
		kind = "lattice",
		seed,
		settings,
		class: className,
		...rest
	}: SceneStageProps & { class?: string } = $props();
</script>

<div data-slot="scene-stage" class={cn("absolute inset-0 overflow-hidden", className)} {...rest}>
	<Scene {kind} {seed} {settings} class="absolute inset-y-0 end-0 w-full opacity-60 [mask-image:linear-gradient(to_right,transparent,black_45%)] rtl:[mask-image:linear-gradient(to_left,transparent,black_45%)] lg:w-[64%] lg:opacity-100" />
</div>
