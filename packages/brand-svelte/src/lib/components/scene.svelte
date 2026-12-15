<script lang="ts">
	import { untrack } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import Pause from "@lucide/svelte/icons/pause";
	import Play from "@lucide/svelte/icons/play";
	import { Button } from "$brand/ui/button/index.js";
	import { canRunScenes } from "@hmziqrs/brand-core/motion/scenes/support";
	import type { SceneHandle } from "@hmziqrs/brand-core/motion/scenes";
	import type { SceneProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_scene_pause } from "$paraglide/messages/brandkit_kit_scene_pause.js";
	import { brandkit_kit_scene_play } from "$paraglide/messages/brandkit_kit_scene_play.js";

	let {
		kind,
		seed,
		settings,
		fallback,
		controls = true,
		still,
		labels,
		class: className,
		...rest
	}: SceneProps & {
		fallback?: import("svelte").Snippet;
		class?: string;
	} & Record<string, unknown> = $props();

	let host: HTMLDivElement | undefined = $state();
	let handle: SceneHandle | null = null;
	let sceneState = $state<"loading" | "moving" | "still" | "off">(canRunScenes() ? "loading" : "off");
	let paused = $state(false);
	let latest = untrack(() => settings);
	const text = $derived({ pause: labels?.pause ?? brandkit_kit_scene_pause(), play: labels?.play ?? brandkit_kit_scene_play() });

	$effect(() => {
		if (!canRunScenes() || !host) return;
		const element = host;
		const mountKind = kind;
		const mountSeed = seed;
		const mountStill = still;
		let cancelled = false;
		import("@hmziqrs/brand-core/motion/scenes")
			.then(async ({ mountScene }) => {
				if (cancelled) return;
				const mounted = await mountScene(element, mountKind, { seed: mountSeed, still: mountStill, settings: latest });
				if (cancelled) {
					mounted?.dispose();
					return;
				}
				handle = mounted;
				paused = false;
				sceneState = !mounted ? "off" : mounted.moving ? "moving" : "still";
			})
			.catch(() => {
				if (!cancelled) sceneState = "off";
			});
		return () => {
			cancelled = true;
			handle?.dispose();
			handle = null;
		};
	});

	const key = $derived(JSON.stringify(settings ?? {}));
	$effect(() => {
		latest = JSON.parse(key);
		handle?.set(latest ?? {});
	});

	function toggle() {
		if (paused) handle?.play();
		else handle?.pause();
		paused = !paused;
	}
</script>

<div data-slot="scene" class={cn("relative", className)} {...rest}>
	<div bind:this={host} aria-hidden="true" class="absolute inset-0"></div>
	{#if sceneState === "off"}{@render fallback?.()}{/if}
	{#if controls && !still}
		<Button hidden={sceneState !== "moving"} variant="ghost" size="icon-sm" onclick={toggle} aria-label={paused ? text.play : text.pause} data-label-pause={text.pause} data-label-play={text.play} class="absolute end-0 bottom-0 text-muted-foreground">
			{#if paused}<Play class="lucide" />{:else}<Pause class="lucide" />{/if}
		</Button>
	{/if}
</div>
