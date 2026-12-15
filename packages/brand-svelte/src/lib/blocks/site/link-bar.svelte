<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
import { brandkit_kit_share_copy } from "$paraglide/messages/brandkit_kit_share_copy.js";
	import CopyButton from "$brand/components/copy-button.svelte";
	import type { LinkBarProps } from "@hmziqrs/brand-core/props";

	let { url, label, labels, class: className, ...rest}: LinkBarProps & { class?: string } = $props();

	const copyLabel = $derived(label ?? labels?.copy ?? brandkit_kit_share_copy());
</script>

<div data-slot="link-bar" class={cn("flex w-fit max-w-full min-w-0 items-center gap-4 rounded-card border py-2 pe-2 ps-6", className)} {...rest}>
	<code dir="ltr" class="min-w-0 flex-1 overflow-x-auto text-start font-mono text-sm whitespace-nowrap">{url.replace("https://", "")}</code>
	<CopyButton text={url} label={copyLabel} />
</div>
