<script lang="ts">
	import { onMount, untrack } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { TweaksPanelProps } from "@hmziqrs/brand-core/props";
	import { loadTweaks, onTweaksChange, saveTweaks, setTweakValue, validateTweaksState, type TweakField, type TweaksState, type TweakValue } from "@hmziqrs/brand-core/tweaks";
	import { brandkit_kit_tweaks_label } from "$paraglide/messages/brandkit_kit_tweaks_label.js";
	import { brandkit_kit_tweaks_reset } from "$paraglide/messages/brandkit_kit_tweaks_reset.js";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Switch } from "$brand/ui/switch/index.js";
	import Segmented from "./segmented.svelte";

	const formId = $props.id();

	let {
		config,
		fields: fieldsProp,
		value,
		labels,
		onchange,
		class: className,
		...rest
	}: TweaksPanelProps & Omit<HTMLAttributes<HTMLElement>, keyof TweaksPanelProps | "class"> & { class?: string } = $props();

	const panelConfig = $derived({ ...config, fields: fieldsProp ?? config.fields });
	const fields = $derived((fieldsProp ?? config.fields).filter((field) => field.key !== "theme"));
	const title = $derived(labels?.label ?? brandkit_kit_tweaks_label());
	const resetLabel = $derived(labels?.reset ?? brandkit_kit_tweaks_reset());
	const uid = `tweaks-${formId}`;

	const initialConfig = untrack(() => ({ ...config, fields: fieldsProp ?? config.fields }));
	let state = $state<TweaksState>(untrack(() => ({ ...loadTweaks(initialConfig), ...validateTweaksState(initialConfig.fields, value) })));
	let previousValue = untrack(() => value);

	onMount(() => {
		state = { ...loadTweaks(initialConfig), ...validateTweaksState(initialConfig.fields, previousValue) };
	});

	$effect(() => {
		const off = onTweaksChange(panelConfig, (next) => {
			state = next;
			onchange?.(next);
		});
		return off;
	});

	$effect(() => {
		const incoming = value;
		if (incoming !== previousValue) {
			previousValue = incoming;
			if (incoming) state = { ...loadTweaks(panelConfig), ...validateTweaksState(panelConfig.fields, incoming) };
		}
	});

	function write(key: string, next: TweakValue): void {
		state = setTweakValue(panelConfig, key, next);
	}

	function reset(): void {
		state = saveTweaks(panelConfig, panelConfig.defaults ?? {});
	}

	function sliderValue(field: TweakField, current: TweakValue | undefined): number {
		return typeof current === "number" ? current : (field.min ?? 0);
	}

	function colorInputValue(current: TweakValue | undefined): string {
		return typeof current === "string" && /^#[0-9a-f]{6}$/i.test(current) ? current : "";
	}

	function swatchStyle(optionValue: string): string | undefined {
		return /^#[0-9a-f]{3,8}$/i.test(optionValue) || /^var\(--[\w-]+\)$/.test(optionValue) ? optionValue : undefined;
	}
</script>

{#if fields.length > 0}
	<section data-slot="tweaks-panel" aria-label={title} class={cn("flex w-full max-w-md flex-col gap-6", className)} {...rest}>
		<div class="flex items-center justify-between gap-4">
			<p class="text-base font-medium text-foreground">{title}</p>
			<Button type="button" variant="ghost" size="sm" onclick={reset}>{resetLabel}</Button>
		</div>
		{#each fields as field (field.key)}
			{@const id = `${uid}-${field.key}`}
			{@const current = state[field.key]}
			<div data-tweak-field={field.key} data-tweak-kind={field.kind} class="flex flex-col gap-2">
				{#if field.kind === "segmented"}
					<span id={`${id}-label`} class="text-sm font-medium text-foreground">{field.label}</span>
					<Segmented label={field.label} options={field.options ?? []} value={typeof current === "string" ? current : ""} onvaluechange={(next) => write(field.key, next)} />
				{:else if field.kind === "slider"}
					<div class="flex items-center justify-between gap-4">
						<label for={id} class="text-sm font-medium text-foreground">{field.label}</label>
						<output class="text-sm text-muted-foreground tabular-nums">{sliderValue(field, current)}</output>
					</div>
					<input id={id} name={field.key} type="range" min={field.min ?? 0} max={field.max ?? 100} step={field.step ?? 1} value={sliderValue(field, current)} oninput={(event) => write(field.key, Number(event.currentTarget.value))} class="w-full accent-primary" />
				{:else if field.kind === "toggle"}
					<div class="flex items-center justify-between gap-4">
						<label for={id} class="text-sm font-medium text-foreground">{field.label}</label>
						<Switch {id} checked={current === true} aria-label={field.label} onCheckedChange={(on) => write(field.key, on)} />
					</div>
				{:else if field.kind === "color"}
					<label for={id} class="text-sm font-medium text-foreground">{field.label}</label>
					<div class="flex flex-wrap items-center gap-2">
						{#each field.options ?? [] as option (option.value)}
							<button type="button" aria-pressed={current === option.value} aria-label={option.label} title={option.label} style:background={swatchStyle(option.value)} onclick={() => write(field.key, option.value)} class="grid size-6 place-items-center rounded-control border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:ring-2 aria-pressed:ring-foreground"></button>
						{/each}
						<input id={id} name={field.key} type="color" value={colorInputValue(current)} oninput={(event) => write(field.key, event.currentTarget.value)} class="size-8 cursor-pointer rounded-control border bg-transparent p-1" />
					</div>
				{/if}
			</div>
		{/each}
	</section>
{/if}