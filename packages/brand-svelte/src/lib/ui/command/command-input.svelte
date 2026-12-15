<script lang="ts">
	import { Command as CommandPrimitive } from "bits-ui";
	import { getContext } from "svelte";
	import * as InputGroup from "$brand/ui/input-group/index.js";
	import SearchIcon from '@lucide/svelte/icons/search';
	import { cn } from "$brand/brand-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		value = $bindable(""),
		...restProps
	}: CommandPrimitive.InputProps = $props();

	const root = getContext<{ listId: () => string | undefined } | undefined>("command-root");
</script>

<div data-slot="command-input-wrapper" class="p-1 pb-0">
	<InputGroup.Root class="bg-input/30 border-input/30 h-8! rounded-control! shadow-none! *:data-[slot=input-group-addon]:ps-2!">
		<CommandPrimitive.Input
			{value}
			aria-controls={root?.listId()}
			data-slot="command-input"
			class={cn(
				"w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
				className
			)}
			{...restProps}
		>
			{#snippet child({ props })}
				<InputGroup.Input {...props} bind:value bind:ref />
			{/snippet}
		</CommandPrimitive.Input>
		<InputGroup.Addon>
			<SearchIcon class="lucide size-4 shrink-0 opacity-50" />
		</InputGroup.Addon>
	</InputGroup.Root>
</div>
