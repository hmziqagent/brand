<script lang="ts">
	import { brandkit_app_error_state_failed_title } from "$paraglide/messages/brandkit_app_error_state_failed_title.js";
	import { brandkit_app_error_state_failed_description } from "$paraglide/messages/brandkit_app_error_state_failed_description.js";
	import { brandkit_app_error_state_offline_title } from "$paraglide/messages/brandkit_app_error_state_offline_title.js";
	import { brandkit_app_error_state_offline_description } from "$paraglide/messages/brandkit_app_error_state_offline_description.js";
	import { brandkit_app_error_state_denied_title } from "$paraglide/messages/brandkit_app_error_state_denied_title.js";
	import { brandkit_app_error_state_denied_description } from "$paraglide/messages/brandkit_app_error_state_denied_description.js";
	import { brandkit_app_error_state_not_found_title } from "$paraglide/messages/brandkit_app_error_state_not_found_title.js";
	import { brandkit_app_error_state_not_found_description } from "$paraglide/messages/brandkit_app_error_state_not_found_description.js";
	import { brandkit_app_error_state_trying_again } from "$paraglide/messages/brandkit_app_error_state_trying_again.js";
	import { brandkit_app_error_state_loaded } from "$paraglide/messages/brandkit_app_error_state_loaded.js";
	import { brandkit_app_error_state_retry_failed } from "$paraglide/messages/brandkit_app_error_state_retry_failed.js";
	import { brandkit_common_try_again } from "$paraglide/messages/brandkit_common_try_again.js";
	import { brandkit_common_details } from "$paraglide/messages/brandkit_common_details.js";
	import CircleAlert from "@lucide/svelte/icons/circle-alert";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import Lock from "@lucide/svelte/icons/lock";
	import SearchX from "@lucide/svelte/icons/search-x";
	import WifiOff from "@lucide/svelte/icons/wifi-off";
	import CopyButton from "$brand/components/copy-button.svelte";
	import IconTile from "$brand/components/icon-tile.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { ErrorStateProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		kind = "failed",
		title,
		description,
		onRetry,
		retry = false,
		retrying = false,
		reloadOnline = false,
		retryHref,
		actions,
		details,
		labels,
		size = "page",
		class: className,
		...rest
	}: Omit<ErrorStateProps, "title" | "description"> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof ErrorStateProps> & {
			title?: Snippet | string;
			description?: Snippet | string;
			onRetry?: () => void | Promise<void>;
			actions?: Snippet;
			class?: string;
		} = $props();

	const defaults = $derived({
		failed: {
			icon: CircleAlert,
			iconClass: "text-destructive",
			title: labels?.failedTitle ?? brandkit_app_error_state_failed_title(),
			description: labels?.failedDescription ?? brandkit_app_error_state_failed_description(),
		},
		offline: {
			icon: WifiOff,
			iconClass: "text-warning",
			title: labels?.offlineTitle ?? brandkit_app_error_state_offline_title(),
			description: labels?.offlineDescription ?? brandkit_app_error_state_offline_description(),
		},
		denied: {
			icon: Lock,
			iconClass: "text-muted-foreground",
			title: labels?.deniedTitle ?? brandkit_app_error_state_denied_title(),
			description: labels?.deniedDescription ?? brandkit_app_error_state_denied_description(),
		},
		"not-found": {
			icon: SearchX,
			iconClass: "text-muted-foreground",
			title: labels?.notFoundTitle ?? brandkit_app_error_state_not_found_title(),
			description: labels?.notFoundDescription ?? brandkit_app_error_state_not_found_description(),
		},
	});
	const d = $derived(defaults[kind]);
	const Icon = $derived(d.icon);

	let busy = $state(false);
	let announced = $state("");
	let root: HTMLElement | undefined = $state();
	const pending = $derived(retrying || busy);

	async function runRetry() {
		if (pending) return;
		if (!onRetry) {
			busy = true;
			root?.dispatchEvent(new CustomEvent("retry", { bubbles: true }));
			return;
		}
		busy = true;
		try {
			await onRetry();
			announced = text.loaded;
		} catch {
			announced = text.retryFailed;
		} finally {
			busy = false;
		}
	}

	$effect(() => {
		const el = root;
		if (!el || onRetry) return;
		const settle = (event: Event) => {
			if (!(event instanceof CustomEvent)) return;
			busy = false;
			announced = event.detail?.ok ? text.loaded : text.retryFailed;
		};
		el.addEventListener("retry-settle", settle);
		return () => el.removeEventListener("retry-settle", settle);
	});

	function online() {
		if (kind !== "offline") return;
		if (onRetry || retry) void runRetry();
		else if (reloadOnline) window.location.reload();
	}

	const sizes = {
		page: "gap-4 py-16",
		section: "gap-3 py-12",
	} as const;
	const titleSizes = {
		page: "text-lg font-medium",
		section: "text-base font-medium",
	} as const;
	const text = $derived({
		retry: labels?.retry ?? brandkit_common_try_again(),
		retrying: labels?.retrying ?? brandkit_app_error_state_trying_again(),
		details: labels?.details ?? brandkit_common_details(),
		loaded: labels?.loaded ?? brandkit_app_error_state_loaded(),
		retryFailed: labels?.retryFailed ?? brandkit_app_error_state_retry_failed(),
	});
</script>

<svelte:window ononline={online} />

{#snippet titleLine()}
	<p class={size === "compact" ? "text-sm font-medium" : titleSizes[size]}>
		{#if title}{#if typeof title === "string"}{title}{:else}{@render title()}{/if}{:else}{d.title}{/if}
	</p>
{/snippet}

{#snippet descriptionLine()}
	<p class="text-sm text-muted-foreground">
		{#if description}{#if typeof description === "string"}{description}{:else}{@render description()}{/if}{:else}{d.description}{/if}
	</p>
{/snippet}

{#if size === "compact"}
	<div
		bind:this={root}
		data-slot="error-state"
		data-kind={kind}
		data-retrying={pending ? "true" : undefined}
		class={cn("flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2", className)}
		{...rest}
	>
		<Icon class={cn("lucide size-5 shrink-0", d.iconClass)} aria-hidden="true" />
		{@render titleLine()}
		{#if description}{@render descriptionLine()}{/if}
		{#if onRetry || retry}
			<Button type="button" variant="link" size="sm" class="h-auto p-0" onclick={runRetry} disabled={pending}>
				<span data-retry-idle class={pending ? "hidden" : undefined}>{text.retry}</span>
				<span data-retry-busy class={cn("inline-flex items-center gap-2", !pending && "hidden")}>
					<Loader2 class="lucide animate-spin motion-reduce:animate-none" aria-hidden="true" />
					{text.retrying}
				</span>
			</Button>
		{:else if retryHref}
			<Button variant="link" size="sm" class="h-auto p-0" href={retryHref}>{text.retry}</Button>
		{/if}
		{@render actions?.()}
		<p role="status" aria-live="polite" class="sr-only">{announced}</p>
	</div>
{:else}
	<div
		bind:this={root}
		data-slot="error-state"
		data-kind={kind}
		data-retrying={pending ? "true" : undefined}
		class={cn(
			"flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center",
			sizes[size],
			className,
		)}
		{...rest}
	>
		<IconTile>
			<span class={d.iconClass}>
				<Icon class="lucide" />
			</span>
		</IconTile>
		<div class="flex min-w-0 max-w-sm flex-col items-center gap-2">
			{@render titleLine()}
			{@render descriptionLine()}
			<div class="mt-2 flex flex-wrap items-center justify-center gap-2">
				{#if onRetry || retry}
					<Button type="button" onclick={runRetry} disabled={pending}>
						<span data-retry-idle class={pending ? "hidden" : undefined}>{text.retry}</span>
						<span data-retry-busy class={cn("inline-flex items-center gap-2", !pending && "hidden")}>
							<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
							{text.retrying}
						</span>
					</Button>
				{:else if retryHref}
					<Button variant="outline" href={retryHref}>{text.retry}</Button>
				{/if}
				{@render actions?.()}
			</div>
			{#if details}
				<div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					<span>{text.details}</span>
					<code class="font-mono">{details}</code>
					<CopyButton text={details} class="size-6" />
				</div>
			{/if}
		</div>
		<p role="status" aria-live="polite" class="sr-only">{announced}</p>
	</div>
{/if}
