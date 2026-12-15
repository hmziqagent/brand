<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { MaterialWashProps } from "@hmziqrs/brand-core/props";
	import ShaderMaterial from "./shader-material.svelte";

	let { preset = "copper-sweep", class: className, ...rest}: MaterialWashProps & { class?: string } = $props();
</script>

<div data-slot="material-wash" class={cn("absolute inset-0 overflow-hidden", className)} {...rest}>
	<ShaderMaterial {preset} rendering="image" animated={false} controls={false} loading="eager" sizes="100vw" class="absolute inset-0 h-full w-full" />
	<div aria-hidden="true" class="absolute inset-0 bg-background/42 dark:bg-background/56"></div>
</div>
