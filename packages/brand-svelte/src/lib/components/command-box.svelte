<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import Command from "./command.svelte";
	import CopyButton from "./copy-button.svelte";
	import type { CommandBoxProps } from "@hmziqrs/brand-core/props";

	let { command, oncopied, onCopied, class: className, ...rest}: CommandBoxProps & { oncopied?: () => void; onCopied?: () => void; class?: string } = $props();
</script>

<div data-slot="command-box" class={cn("flex max-w-[52rem] min-w-0 items-center gap-2 rounded-control border py-1 pe-1 ps-4 text-sm", className)} {...rest}>
	<div class="min-w-0 flex-1 overflow-x-auto py-1 whitespace-nowrap">
		<Command {command} />
	</div>
	<CopyButton text={command} oncopied={oncopied ?? onCopied} class="rounded-control-inner" />
</div>
