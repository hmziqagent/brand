<script lang="ts">
	import { brandkit_app_workspace_switcher_workspaces } from "$paraglide/messages/brandkit_app_workspace_switcher_workspaces.js";
	import { brandkit_app_workspace_switcher_create } from "$paraglide/messages/brandkit_app_workspace_switcher_create.js";
	import * as DropdownMenu from "$brand/ui/dropdown-menu/index.js";
	import { useSidebar } from "$brand/ui/sidebar/index.js";
	import Check from "@lucide/svelte/icons/check";
	import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
	import Plus from "@lucide/svelte/icons/plus";
	import Mark from "$brand/components/mark.svelte";
	import { cn } from "$brand/brand-utils.js";
	import type { Workspace } from "./types.js";
	import type { WorkspaceSwitcherProps } from "@hmziqrs/brand-core/props";

	let {
		workspaces,
		currentId,
		createHref,
		labels,
		class: className,
		...rest
	}: WorkspaceSwitcherProps & { workspaces: Workspace[]; class?: string } & Record<string, unknown> = $props();

	const sidebar = useSidebar();
	const closeMobile = () => sidebar?.setOpenMobile(false);

	const current = $derived(workspaces.find((workspace) => workspace.id === currentId) ?? workspaces[0]);

	const itemClass =
		"focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner px-2 py-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
	const text = $derived({
		workspaces: labels?.workspaces ?? brandkit_app_workspace_switcher_workspaces(),
		create: labels?.create ?? brandkit_app_workspace_switcher_create(),
	});
</script>

{#if current}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<button
					{...props}
					data-slot="workspace-switcher"
					aria-label={current.name}
					{...rest}
					class={cn(
						"flex h-12 w-full items-center gap-3 rounded-control p-2 text-start text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!",
						className,
					)}
				>
					<Mark symbol={current.symbol} size={24} />
					<span class="truncate font-medium group-data-[collapsible=icon]:hidden"><bdi>{current.name}</bdi></span>
					<ChevronsUpDown
						class="lucide ms-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
					/>
				</button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content side="bottom" align="start" class="w-56">
			<DropdownMenu.Label>{text.workspaces}</DropdownMenu.Label>
			{#each workspaces as workspace (workspace.id)}
				<DropdownMenu.Item onSelect={closeMobile}>
					{#snippet child({ props })}
						<a href={workspace.href} {...props} class={cn(itemClass, "gap-3")}>
							<Mark symbol={workspace.symbol} size={16} />
							<span class="truncate"><bdi>{workspace.name}</bdi></span>
							{#if workspace.id === currentId}
								<Check class="lucide ms-auto" />
							{/if}
						</a>
					{/snippet}
				</DropdownMenu.Item>
			{/each}
			{#if createHref}
				<DropdownMenu.Separator />
				<DropdownMenu.Item onSelect={closeMobile}>
					{#snippet child({ props })}
						<a href={createHref} {...props} class={itemClass}>
							<Plus class="lucide" />
							{text.create}
						</a>
					{/snippet}
				</DropdownMenu.Item>
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/if}
