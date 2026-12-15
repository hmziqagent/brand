<script lang="ts">
	import { brandkit_kit_combobox_placeholder } from "$paraglide/messages/brandkit_kit_combobox_placeholder.js";
	import { brandkit_kit_combobox_search_placeholder } from "$paraglide/messages/brandkit_kit_combobox_search_placeholder.js";
	import { brandkit_kit_combobox_empty } from "$paraglide/messages/brandkit_kit_combobox_empty.js";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import { tick } from "svelte";
	import * as Command from "$brand/ui/command/index.js";
	import * as Popover from "$brand/ui/popover/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { ComboboxProps } from "@hmziqrs/brand-core/props";

	let {
		label,
		options,
		value,
		onValueChange,
		placeholder,
		searchPlaceholder,
		empty,
		labels,
		disabled = false,
		invalid = false,
		describedBy,
		id,
		class: className,
	}: ComboboxProps & {
		label: string;
		options: { value: string; label: string }[];
		value?: string;
		onValueChange?: (value: string) => void;
		disabled?: boolean;
		invalid?: boolean;
		describedBy?: string;
		id?: string;
		class?: string;
	} = $props();

	let open = $state(false);
	let triggerRef = $state<HTMLButtonElement | null>(null);

	const selected = $derived(options.find((option) => option.value === value));
	const placeholderText = $derived(placeholder ?? labels?.placeholder ?? brandkit_kit_combobox_placeholder());
	const searchPlaceholderText = $derived(searchPlaceholder ?? labels?.searchPlaceholder ?? brandkit_kit_combobox_search_placeholder());
	const emptyText = $derived(empty ?? labels?.empty ?? brandkit_kit_combobox_empty());

	function closeAndFocusTrigger() {
		open = false;
		tick().then(() => triggerRef?.focus());
	}

	function buttonProps(props: Record<string, unknown>) {
		const { "data-slot": _slot, ...rest } = props;
		return rest;
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger bind:ref={triggerRef} {disabled}>
		{#snippet child({ props })}
			<Button
				{...buttonProps(props)}
				{id}
				variant="outline"
				role="combobox"
				aria-expanded={open}
				aria-invalid={invalid}
				aria-describedby={describedBy}
				aria-label={label}
				class={cn("w-full justify-between font-normal", className)}
			>
				<span class="truncate">{selected?.label ?? placeholderText}</span>
				<ChevronDownIcon class="lucide text-muted-foreground" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-(--bits-popover-anchor-width) p-0">
		<Command.Root>
			<Command.Input aria-label={label} placeholder={searchPlaceholderText} />
			<Command.List>
				<Command.Empty>{emptyText}</Command.Empty>
				<Command.Group>
					{#each options as option (option.value)}
						<Command.Item
							value={option.label}
							data-checked={option.value === value}
							onSelect={() => {
								onValueChange?.(option.value);
								closeAndFocusTrigger();
							}}
						>
							{option.label}
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>
