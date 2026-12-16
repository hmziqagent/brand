<script lang="ts">
	import { tweaksInitScript } from "@hmziqrs/brand-core/tweaks";
	import type { TweaksInitProps } from "@hmziqrs/brand-core/props";
	import { brandSite } from "$brand/site.js";

	const fallback = brandSite().tweaks;

	let { config = fallback }: TweaksInitProps = $props();

	const closing = "</scr" + "ipt>";
	const script = $derived(config.fields.length > 0 ? `<script data-slot="tweaks-init">${tweaksInitScript(config)}${closing}` : "");
</script>

<svelte:head>{@html script}</svelte:head>
