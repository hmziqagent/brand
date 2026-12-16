<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import Command from "./command.svelte";
	import CopyButton from "./copy-button.svelte";
	import type { CommandBarProps } from "@hmziqrs/brand-core/props";
	import { brandkit_common_copy } from "$paraglide/messages/brandkit_common_copy.js";

	let {
		command,
		copy = true,
		labels,
		oncopied,
		onCopied,
		class: className,
		...rest
	}: CommandBarProps & { oncopied?: () => void; onCopied?: () => void; class?: string } = $props();

	const copyLabel = $derived(labels?.copy ?? brandkit_common_copy());
</script>

<div data-slot="command-bar" class={cn("flex w-fit max-w-full min-w-0 items-center gap-4 rounded-card border ps-6 text-sm", copy ? "py-2 pe-2" : "py-3 pe-6", className)} {...rest}>
	<div class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
		<Command {command} />
	</div>
	{#if copy}<CopyButton text={command} label={copyLabel} oncopied={oncopied ?? onCopied} class="rounded-card-inner" />{/if}
</div>
