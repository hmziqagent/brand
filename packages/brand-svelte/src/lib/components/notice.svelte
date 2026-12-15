<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import type { NoticeProps } from "@hmziqrs/brand-core/props";
	import CircleCheck from "@lucide/svelte/icons/circle-check";
	import Info from "@lucide/svelte/icons/info";
	import OctagonAlert from "@lucide/svelte/icons/octagon-alert";
	import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
	import * as Alert from "$brand/ui/alert/index.js";

	let {
		tone = "info",
		title,
		icon,
		actions,
		class: className,
		children,
		...rest
	}: Omit<NoticeProps, "title"> & {
		title: import("svelte").Snippet | string;
		icon?: import("svelte").Snippet;
		actions?: import("svelte").Snippet;
		class?: string;
		children?: import("svelte").Snippet | string;
	} & Record<string, unknown> = $props();

	const tones = {
		info: { icon: Info, className: "border-info/40 *:[svg]:text-info" },
		success: { icon: CircleCheck, className: "border-success/40 *:[svg]:text-success" },
		warning: { icon: TriangleAlert, className: "border-warning/40 *:[svg]:text-warning" },
		destructive: { icon: OctagonAlert, className: "border-destructive/40 *:[svg]:text-destructive" },
	} as const;
	const t = $derived(tones[tone]);
	const Icon = $derived(t.icon);
</script>

<Alert.Root role="note" class={cn("bg-transparent text-start text-foreground break-words has-[>svg]:grid-cols-[auto_minmax(0,1fr)]", t.className, className)} {...rest} data-slot="notice">
	{#if icon}{@render icon?.()}{:else}<Icon class="lucide" />{/if}
	<Alert.Title class="font-heading flex items-center gap-2 text-sm">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</Alert.Title>
	{#if children}<Alert.Description class="text-balance md:text-pretty [&_p:not(:last-child)]:mb-4">{#if typeof children === "string"}{children}{:else}{@render children()}{/if}</Alert.Description>{/if}
	{#if actions}<div data-slot="notice-actions" class="mt-2 flex flex-wrap gap-2 group-has-[>svg]/alert:col-start-2">{@render actions()}</div>{/if}
</Alert.Root>
