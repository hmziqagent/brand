<script lang="ts">
	import { untrack } from "svelte";
	import Pause from "@lucide/svelte/icons/pause";
	import Play from "@lucide/svelte/icons/play";
	import { Button } from "$brand/ui/button/index.js";
	import { brandkit_kit_shader_pause } from "$paraglide/messages/brandkit_kit_shader_pause.js";
	import { brandkit_kit_shader_static_preview } from "$paraglide/messages/brandkit_kit_shader_static_preview.js";
	import { brandkit_common_pause } from "$paraglide/messages/brandkit_common_pause.js";
	import { brandkit_common_play } from "$paraglide/messages/brandkit_common_play.js";
	import { brandkit_kit_shader_play } from "$paraglide/messages/brandkit_kit_shader_play.js";
	import { brandkit_kit_shader_waiting } from "$paraglide/messages/brandkit_kit_shader_waiting.js";
	import { brandkit_kit_shader_starting } from "$paraglide/messages/brandkit_kit_shader_starting.js";
	import { brandkit_kit_shader_ready } from "$paraglide/messages/brandkit_kit_shader_ready.js";
	import { brandkit_kit_shader_static_image } from "$paraglide/messages/brandkit_kit_shader_static_image.js";
	import { brandkit_kit_shader_poster_failed } from "$paraglide/messages/brandkit_kit_shader_poster_failed.js";
	import { brandkit_kit_shader_gpu_unavailable } from "$paraglide/messages/brandkit_kit_shader_gpu_unavailable.js";
	import { brandkit_kit_shader_invalid_recipe } from "$paraglide/messages/brandkit_kit_shader_invalid_recipe.js";
	import { cn } from "$brand/brand-utils.js";
	import { shaderLooks, normalizeShaderRecipe } from "@hmziqrs/brand-core/shaders/catalog";
	import { shaderPosters } from "@hmziqrs/brand-core/shaders/posters";
	import { mountShaderMaterial } from "@hmziqrs/brand-core/shaders/mount";
	import type { ShaderMaterialProps } from "@hmziqrs/brand-core/props";

	let {
		preset = "oxide-bloom", recipe, animated = false, time, output = 0, quality = .75,
		compare = -1, controls = true, class: className, onstatus, ontime,
		rendering = "live", poster, posterSrcset, sizes = "100vw", loading = "lazy", fetchpriority = "auto",
		opacity = 1, transparent = false, blend = "normal", exportPng = $bindable(), posters = [], labels,
		...rest
	}: ShaderMaterialProps & {
		class?: string;
		onstatus?: (status: "loading" | "ready" | "fallback", message: string) => void;
		ontime?: (time: number) => void;
		exportPng?: (width: number) => Promise<Blob>;
	} = $props();

	let root: HTMLDivElement | undefined = $state();
	const selected = $derived(normalizeShaderRecipe(recipe ?? shaderLooks.find(look => look.id === preset) ?? shaderLooks[0]));
	const image = $derived(shaderPosters[selected.id] ?? shaderPosters["oxide-bloom"]);
	const snapshot = $derived(poster ?? image.src);
	const srcset = $derived(poster ? posterSrcset : image.srcset);
	const switchTargets = $derived(
		Object.fromEntries(
			posters.flatMap((id): [string, [string, string]][] => {
				const target = id === selected.id ? undefined : shaderPosters[id];
				return target ? [[id, [target.src, target.srcset]]] : [];
			}),
		),
	);
	const visualOpacity = $derived(Number.isFinite(opacity) ? Math.max(0, Math.min(1, opacity)) : 1);
	const text = $derived({
		play: labels?.play ?? brandkit_kit_shader_play(),
		pause: labels?.pause ?? brandkit_kit_shader_pause(),
		playLabel: labels?.playLabel ?? brandkit_common_play(),
		pauseLabel: labels?.pauseLabel ?? brandkit_common_pause(),
		waiting: labels?.waiting ?? brandkit_kit_shader_waiting(),
		starting: labels?.starting ?? brandkit_kit_shader_starting(),
		ready: labels?.ready ?? brandkit_kit_shader_ready(),
		staticImage: labels?.staticImage ?? brandkit_kit_shader_static_image(),
		posterFailed: labels?.posterFailed ?? brandkit_kit_shader_poster_failed(),
		gpuUnavailable: labels?.gpuUnavailable ?? brandkit_kit_shader_gpu_unavailable(),
		invalidRecipe: labels?.invalidRecipe ?? brandkit_kit_shader_invalid_recipe(),
		staticPreview: labels?.staticPreview ?? brandkit_kit_shader_static_preview(),
	});

	$effect(() => {
		const element = root;
		if (!element) return;
		return untrack(() => mountShaderMaterial(element, {
			labels: text,
			onStatus: (next, detail) => onstatus?.(next, detail),
			onTime: value => ontime?.(value),
			onExport: next => { exportPng = next; },
		}));
	});
</script>

<div bind:this={root} data-slot="shader-material" data-labels={JSON.stringify(text)} data-rendering={rendering} data-status={rendering === "image" ? "image" : "loading"} data-image-status={rendering === "image" ? "ready" : undefined} data-preset={preset} data-poster-preset={selected.id} data-recipe={recipe ? JSON.stringify(recipe) : undefined} data-time={time} data-animated={animated ? "true" : "false"} data-quality={quality} data-output={output} data-compare={compare} data-controls={controls ? "true" : "false"} data-loading={loading} data-poster-custom={poster ? "true" : "false"} data-poster-state="source" data-poster-src={image.src} data-poster-srcset={image.srcset} data-poster-fallback={Object.keys(switchTargets).length ? JSON.stringify(switchTargets) : undefined} class={cn("relative overflow-hidden antialiased", blend === "normal" && "isolate", transparent || blend !== "normal" ? "bg-transparent" : "bg-muted", className)} {...rest}>
	<img data-shader-poster src={snapshot} {srcset} {sizes} {loading} {fetchpriority} width={image.width} height={image.height} decoding="async" alt="" aria-hidden="true" class="absolute inset-0 h-full w-full object-cover" style:opacity={visualOpacity} style:mix-blend-mode={blend} />
	{#if rendering === "live"}
		<canvas data-shader-canvas aria-hidden="true" class="absolute inset-0 h-full w-full" style:opacity={visualOpacity} style:mix-blend-mode={blend} style:visibility="hidden"></canvas>
		{#if controls && animated}
			<Button data-shader-pause hidden variant="secondary" size="sm" class="absolute end-3 bottom-3 bg-background text-foreground" aria-label={text.pause} aria-pressed="false"><Pause class="lucide" /><Play class="lucide hidden" /><span data-shader-label>{text.pauseLabel}</span></Button>
		{/if}
		{#if controls}<span data-shader-static hidden class="absolute end-3 bottom-3 rounded-control border bg-background px-2 py-1 text-xs text-muted-foreground">{text.staticPreview}</span>{/if}
	{/if}
</div>
