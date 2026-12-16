<script lang="ts">
	import { brandkit_app_filter_chip_summary } from "$paraglide/messages/brandkit_app_filter_chip_summary.js";
	import { brandkit_app_filter_chip_selected } from "$paraglide/messages/brandkit_app_filter_chip_selected.js";
	import { brandkit_app_filter_chip_filter_by } from "$paraglide/messages/brandkit_app_filter_chip_filter_by.js";
	import { brandkit_app_filter_chip_filter } from "$paraglide/messages/brandkit_app_filter_chip_filter.js";
	import { brandkit_app_filter_chip_empty } from "$paraglide/messages/brandkit_app_filter_chip_empty.js";
	import { brandkit_app_filter_chip_apply } from "$paraglide/messages/brandkit_app_filter_chip_apply.js";
	import { brandkit_app_filter_chip_remove } from "$paraglide/messages/brandkit_app_filter_chip_remove.js";
	import Plus from "@lucide/svelte/icons/plus";
	import X from "@lucide/svelte/icons/x";
	import type { HTMLAttributes } from "svelte/elements";
	import type { FilterChipProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";

	let {
		label,
		name,
		options,
		value,
		onChange,
		multiple = true,
		searchable,
		removeHref,
		onApply,
		onRemove,
		labels,
		class: className,
		...rest
	}: FilterChipProps &
		Omit<HTMLAttributes<HTMLSpanElement>, keyof FilterChipProps> & {
			onChange?: (value: string[]) => void;
			class?: string;
		} = $props();

	const removeClass =
		"inline-flex items-center rounded-s-none rounded-e-control border border-primary/60 bg-primary/10 px-2 text-brand-ink outline-none transition-colors hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50";
	const search = $derived(searchable ?? options.length > 8);
	const active = $derived(value.length > 0);
	const text = $derived({
		filter: labels?.filter ?? brandkit_app_filter_chip_filter(),
		empty: labels?.empty ?? brandkit_app_filter_chip_empty(),
		apply: labels?.apply ?? brandkit_app_filter_chip_apply(),
		filterBy: (target: string) => labels?.filterBy?.(target) ?? brandkit_app_filter_chip_filter_by({ label: target }),
		remove: (target: string) => labels?.remove?.(target) ?? brandkit_app_filter_chip_remove({ label: target }),
		summary: (target: string, chosen: string) => labels?.summary?.(target, chosen) ?? brandkit_app_filter_chip_summary({ label: target, value: chosen }),
		selected: (target: string, count: number) => labels?.selected?.(target, count) ?? brandkit_app_filter_chip_selected({ label: target, count }),
	});
	const summary = $derived(
		value.length === 1
			? text.summary(label, options.find((option) => option.value === value[0])?.label ?? value[0])
			: text.selected(label, value.length),
	);
	const carried = $derived(value.filter((chosen) => !options.some((option) => option.value === chosen)));

	let open = $state(false);
	let rootRef = $state<HTMLElement | null>(null);
	let triggerRef = $state<HTMLElement | null>(null);
	let needle = $state("");
	const visible = $derived(
		needle.trim() === ""
			? options
			: options.filter((option) => {
					const wanted = needle.trim().toLowerCase();
					return option.value.toLowerCase().includes(wanted) || option.label.toLowerCase().includes(wanted);
				}),
	);

	function change(option: string, on: boolean) {
		if (!onChange) return;
		if (!multiple) {
			onChange([option]);
			closeAndFocusTrigger();
			return;
		}
		onChange(on ? [...value, option] : value.filter((chosen) => chosen !== option));
	}

	function applyAndClose() {
		onApply?.(value);
		closeAndFocusTrigger();
	}

	function closeAndFocusTrigger() {
		open = false;
		triggerRef?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== "Escape" || !open) return;
		const target = event.target as HTMLElement | null;
		if (!target || !rootRef?.contains(target)) return;
		event.preventDefault();
		closeAndFocusTrigger();
	}
</script>

<svelte:document onkeydown={onKeydown} />

<span bind:this={rootRef} data-slot="filter-chip" class={cn("inline-flex max-w-full items-stretch", className)} {...rest}>
	{#each carried as chosen, ci (ci)}
		<input type="hidden" {name} value={chosen} />
	{/each}
	<details data-filter-chip class="relative" bind:open>
		<summary
			bind:this={triggerRef}
			class={cn(
				"inline-flex h-8 cursor-pointer list-none items-center gap-2 rounded-control border px-3 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden",
				active
					? "rounded-e-none border-e-0 border-primary/60 bg-primary/10 text-brand-ink hover:bg-primary/15"
					: "border-border border-dashed text-muted-foreground hover:text-foreground",
			)}
		>
			{#if !active}<Plus class="lucide" aria-hidden="true" />{/if}
			<span class="truncate">{active ? summary : label}</span>
		</summary>
		<div
			class="absolute top-full start-0 z-20 mt-2 w-52 rounded-overlay border border-border bg-popover p-2 shadow-overlay max-sm:fixed max-sm:top-auto max-sm:bottom-4 max-sm:start-4 max-sm:end-4 max-sm:z-50 max-sm:mt-0 max-sm:w-auto"
			data-filter-popover
		>
			{#if search}
				<input
					type="text"
					aria-label={text.filterBy(label)}
					placeholder={text.filter}
					bind:value={needle}
					class="mb-2 h-8 w-full rounded-card-inner border border-border bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				/>
			{/if}
			<div
				class="flex max-h-72 flex-col gap-1 overflow-y-auto"
				role={multiple ? "group" : "radiogroup"}
				aria-label={label}
			>
				{#each visible as option (option.value)}
					<label
						data-filter-option
						data-value={option.value}
						class="flex w-full cursor-default items-center gap-3 rounded-card-inner px-2 py-2 text-start text-sm outline-none transition-colors hover:bg-muted has-checked:bg-muted"
					>
						{#if multiple}
							<input
								type="checkbox"
								{name}
								value={option.value}
								checked={value.includes(option.value)}
								onchange={(event) => change(option.value, event.currentTarget.checked)}
								class="size-4 appearance-none rounded-[25%] border border-input bg-background shadow-raised outline-none checked:border-primary checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/50"
							/>
						{:else}
							<input
								type="radio"
								{name}
								value={option.value}
								checked={value.includes(option.value)}
								onchange={() => change(option.value, true)}
								class="size-4 appearance-none rounded-full border border-input bg-background shadow-raised outline-none checked:border-[5px] checked:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
							/>
						{/if}
						<span class="truncate">{option.label}</span>
						{#if option.count !== undefined}
							<span class="ms-auto text-muted-foreground">{option.count}</span>
						{/if}
					</label>
				{/each}
									<p data-filter-empty class={visible.length === 0 ? "px-2 py-2 text-sm text-muted-foreground" : "hidden px-2 py-2 text-sm text-muted-foreground"}>{text.empty}</p>
			</div>
			<div class="border-t border-border p-2 pt-2">
				<button
					type="button"
					class="h-7 w-full rounded-card-inner text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
					onclick={applyAndClose}
				>
					{text.apply}
				</button>
			</div>
		</div>
	</details>
	{#if active && onRemove}
		<button type="button" aria-label={text.remove(label)} class={removeClass} onclick={onRemove}>
			<X class="lucide" aria-hidden="true" />
		</button>
	{:else if active && removeHref}
		<a href={removeHref} aria-label={text.remove(label)} class={removeClass}>
			<X class="lucide" aria-hidden="true" />
		</a>
	{/if}
</span>
