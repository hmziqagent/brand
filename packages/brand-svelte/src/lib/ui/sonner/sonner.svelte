<script lang="ts">
	import { getTheme, onThemeChange, type ThemeState } from "@hmziqrs/brand-core/theme";
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from "svelte-sonner";
	import Loader2Icon from '@lucide/svelte/icons/loader-2';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import OctagonXIcon from '@lucide/svelte/icons/octagon-x';
	import InfoIcon from '@lucide/svelte/icons/info';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';

	let { ...restProps }: SonnerProps = $props();

	let theme = $state<ThemeState>(getTheme());
	$effect(() => onThemeChange((state) => { theme = state; }));
</script>

<Sonner
	data-slot="toaster"
	theme={theme.resolved}
	class="toaster group"
	style="--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);"
	toastOptions={{
		classes: {
			toast: "cn-toast",
			description: "text-muted-foreground!",
		},
	}}
	{...restProps}
>
	{#snippet loadingIcon()}
		<Loader2Icon class="lucide size-4 animate-spin motion-reduce:animate-none" />
	{/snippet}
	{#snippet successIcon()}
		<CircleCheckIcon class="lucide size-4" />
	{/snippet}
	{#snippet errorIcon()}
		<OctagonXIcon class="lucide size-4" />
	{/snippet}
	{#snippet infoIcon()}
		<InfoIcon class="lucide size-4" />
	{/snippet}
	{#snippet warningIcon()}
		<TriangleAlertIcon class="lucide size-4" />
	{/snippet}
</Sonner>
