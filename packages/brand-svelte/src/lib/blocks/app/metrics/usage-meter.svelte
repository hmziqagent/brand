<script lang="ts">
	import type { Snippet } from "svelte";
	import type { UsageMeterProps } from "@hmziqrs/brand-core/props";
	import SegmentedMeter from "./segmented-meter.svelte";

	let rest: Omit<UsageMeterProps, "label" | "resetsOn" | "limitMessage"> & {
		label: Snippet | string;
		resetsOn?: Snippet | string;
		limitMessage?: Snippet | string;
		action?: Snippet;
		class?: string;
	} = $props();
</script>

<SegmentedMeter {...rest} data-slot="usage-meter" />
