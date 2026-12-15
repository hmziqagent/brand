<script lang="ts">
	import { brandkit_command_dialog_title } from "$paraglide/messages/brandkit_command_dialog_title.js";
	import { brandkit_command_dialog_description } from "$paraglide/messages/brandkit_command_dialog_description.js";
	import * as Dialog from "$brand/ui/dialog/index.js";
	import { cn, type WithoutChildrenOrChild } from "$brand/brand-utils.js";
	import Command from "./command.svelte";
	import type { Command as CommandPrimitive, Dialog as DialogPrimitive } from "bits-ui";
	import type { Snippet } from "svelte";

	let {
		open = $bindable(false),
		ref = $bindable(null),
		value = $bindable(""),
		title,
		description,
		showCloseButton = false,
		portalProps,
		labels,
		children,
		class: className,
		...restProps
	}: WithoutChildrenOrChild<DialogPrimitive.RootProps> &
		WithoutChildrenOrChild<CommandPrimitive.RootProps> & {
			portalProps?: DialogPrimitive.PortalProps;
			children: Snippet;
			title?: string;
			description?: string;
			labels?: Partial<{ title: string; description: string }>;
			showCloseButton?: boolean;
			class?: string;
		} = $props();

	const titleText = $derived(title ?? labels?.title ?? brandkit_command_dialog_title());
	const descriptionText = $derived(description ?? labels?.description ?? brandkit_command_dialog_description());
</script>

<Dialog.Root bind:open {...restProps}>
	<Dialog.Header class="sr-only">
		<Dialog.Title>{titleText}</Dialog.Title>
		<Dialog.Description>{descriptionText}</Dialog.Description>
	</Dialog.Header>
	<Dialog.Content
		class={cn("rounded-overlay! top-1/3 translate-y-0 overflow-hidden p-0", className)}
		{showCloseButton}
		{portalProps}
	>
		<Command {...restProps} bind:value bind:ref {children} />
	</Dialog.Content>
</Dialog.Root>
