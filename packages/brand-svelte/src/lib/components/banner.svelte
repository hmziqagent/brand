<script lang="ts">
	import { brandkit_common_close } from "$paraglide/messages/brandkit_common_close.js";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import { BANNER_EVENT, dismissBanner, onDismissed, readDismissed } from "@hmziqrs/brand-core/banner";
	import { container } from "@hmziqrs/brand-core/recipes";
	import type { BannerProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import X from "@lucide/svelte/icons/x";
	import IconTile from "./icon-tile.svelte";

	let {
		variant = "card",
		floating = false,
		placement = "end",
		tone,
		title,
		description,
		dismissible = false,
		persist,
		open = $bindable(true),
		labels,
		icon,
		heading,
		children,
		panel,
		actions,
		ondismiss,
		"data-slot": slot = "banner",
		class: className,
		...rest
	}: BannerProps &
		Omit<HTMLAttributes<HTMLElement>, keyof BannerProps | "children"> & {
			icon?: Snippet;
			heading?: Snippet;
			children?: Snippet;
			panel?: Snippet;
			actions?: Snippet<[{ dismiss: () => void }]>;
			ondismiss?: (key: string | undefined) => void;
			"data-slot"?: string;
		} = $props();

	const uid = $props.id();
	const card = $derived(variant === "card");
	const named = $derived(Boolean(heading || title));
	const described = $derived(Boolean(children || description));
	let root = $state<HTMLElement | null>(null);
	let checked = $state(false);

	$effect(() => {
		const key = persist;
		if (!key) {
			checked = true;
			return;
		}
		if (readDismissed(key)) open = false;
		checked = true;
		return onDismissed(key, () => (open = false));
	});

	function dismiss() {
		open = false;
		if (root) dismissBanner(root, persist);
		ondismiss?.(persist);
	}

	$effect(() => {
		const node = root;
		if (!node) return;
		const onclick = (event: MouseEvent) => {
			if ((event.target as Element | null)?.closest("[data-banner-dismiss]")) dismiss();
		};
		node.addEventListener("click", onclick);
		return () => node.removeEventListener("click", onclick);
	});

	const places = {
		end: "sm:end-6",
		start: "sm:start-6",
		center: "sm:inset-x-0 sm:mx-auto",
	} as const;
</script>

<section
	bind:this={root}
	data-slot={slot}
	data-banner=""
	data-variant={variant}
	data-persist={persist}
	data-event={BANNER_EVENT}
	aria-labelledby={named ? `${uid}-title` : described ? `${uid}-description` : undefined}
	hidden={!open || (Boolean(persist) && !checked)}
	class={cn(
		"bg-background text-foreground motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300",
		card ? "relative w-full max-w-sm rounded-overlay p-6 shadow-overlay ring-1 ring-foreground/10" : "w-full border-t px-6 py-4",
		floating && "z-50",
		floating && (card ? cn("fixed inset-x-4 bottom-4 w-auto sm:inset-x-auto sm:bottom-6 sm:w-full", places[placement]) : "fixed inset-x-0 bottom-0"),
		className,
	)}
	{...rest}
>
	<div data-slot="banner-inner" class={cn("flex flex-col gap-4", !card && cn("mx-auto md:flex-row md:flex-wrap md:items-center", container.wide))}>
		<div class={cn("flex min-w-0 flex-1 items-start gap-3", card && dismissible && "pe-8")}>
			{#if icon}
				<IconTile {tone} data-slot="banner-icon">{@render icon()}</IconTile>
			{/if}
			<div data-slot="banner-content" class="flex min-w-0 flex-1 flex-col gap-1 [overflow-wrap:anywhere]">
				{#if heading}
					<h2 id={`${uid}-title`} data-slot="banner-title" class="text-sm font-medium">{@render heading()}</h2>
				{:else if title}
					<h2 id={`${uid}-title`} data-slot="banner-title" class="text-sm font-medium">{title}</h2>
				{/if}
				{#if children}
					<div id={`${uid}-description`} data-slot="banner-description" class="text-sm text-muted-foreground">{@render children()}</div>
				{:else if description}
					<p id={`${uid}-description`} data-slot="banner-description" class="text-sm text-muted-foreground">{description}</p>
				{/if}
			</div>
		</div>
		{#if panel}
			<div data-slot="banner-panel" class={cn(!card && "md:basis-full", "[&:has(>[hidden]:only-child)]:hidden")}>{@render panel()}</div>
		{/if}
		{#if actions}
			<div data-slot="banner-actions" class="flex flex-wrap gap-2 md:shrink-0">{@render actions({ dismiss })}</div>
		{/if}
		{#if dismissible}
			<Button
				variant="ghost"
				size="icon-sm"
				data-slot="banner-dismiss"
				data-banner-dismiss=""
				aria-label={labels?.dismiss ?? brandkit_common_close()}
				class={cn("shrink-0 text-muted-foreground hover:text-foreground", card ? "absolute end-3 top-3" : "self-end md:self-center")}
			>
				<X class="lucide" aria-hidden="true" />
			</Button>
		{/if}
	</div>
</section>
