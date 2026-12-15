<script lang="ts">
	import { brandkit_app_shell_open_menu } from "$paraglide/messages/brandkit_app_shell_open_menu.js";
	import { brandkit_app_shell_menu_description } from "$paraglide/messages/brandkit_app_shell_menu_description.js";
	import { brandkit_common_menu } from "$paraglide/messages/brandkit_common_menu.js";
	import { brandkit_kit_nav_skip } from "$paraglide/messages/brandkit_kit_nav_skip.js";
	import { brandkit_kit_nav_main } from "$paraglide/messages/brandkit_kit_nav_main.js";
	import * as Sidebar from "$brand/ui/sidebar/index.js";
	import * as Breadcrumb from "$brand/ui/breadcrumb/index.js";
	import * as Sheet from "$brand/ui/sheet/index.js";
	import MenuIcon from "@lucide/svelte/icons/menu";
	import { isActive } from "@hmziqrs/brand-core/app/nav";
	import { cn } from "$brand/brand-utils.js";
	import { container } from "@hmziqrs/brand-core/recipes";
	import ShellNav from "./shell-nav.svelte";
	import ShellToggle from "./shell-toggle.svelte";
	import type { Crumb, NavGroup } from "./types.js";
	import type { Snippet } from "svelte";
	import type { AppShellProps } from "@hmziqrs/brand-core/props";

	let {
		nav,
		currentPath,
		layout = "sidebar",
		brand,
		account,
		topbar,
		breadcrumbs = [],
		width = "default",
		labels,
		open = true,
		class: className,
		children,
		...rest
	}: AppShellProps & {
		nav: NavGroup[];
		brand?: Snippet;
		account?: Snippet;
		topbar?: Snippet;
		breadcrumbs?: Crumb[];
		class?: string;
		children: Snippet;
	} = $props();

	const links = $derived(nav.flatMap((group) => group.items));

	let menuOpen = $state(false);

	const topLink = cn(
		"inline-flex h-8 items-center gap-2 px-3",
		"text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground",
	);
	const text = $derived({
		skip: labels?.skip ?? brandkit_kit_nav_skip(),
		openMenu: labels?.openMenu ?? brandkit_app_shell_open_menu(),
		mainNav: labels?.mainNav ?? brandkit_kit_nav_main(),
		menu: labels?.menu ?? brandkit_common_menu(),
		menuDescription: labels?.menuDescription ?? brandkit_app_shell_menu_description(),
	});
</script>

{#if layout === "top"}
	<div data-slot="app-shell" class={cn("bg-background flex min-h-dvh flex-col", className)} {...rest}>
		<a
			href="#app-content"
			class="bg-background sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:start-2 focus-visible:z-50 focus-visible:m-0 focus-visible:rounded-control border px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			{text.skip}
		</a>
		<header class="sticky top-0 z-10 border-b bg-background">
			<div class="px-4 md:px-8">
				<div class={cn("mx-auto flex h-14 w-full items-center gap-3 md:gap-4", container[width])}>
				{#if brand}
					<div class="min-w-0 shrink-0">{@render brand()}</div>
				{/if}
				<button
					type="button"
					aria-label={text.openMenu}
					aria-expanded={menuOpen}
					onclick={() => (menuOpen = true)}
					class="inline-flex size-8 shrink-0 items-center justify-center rounded-control outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
				>
					<MenuIcon class="lucide" />
				</button>
				<nav aria-label={text.mainNav} class="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto md:flex">
					{#each links as item, i (i)}
						{@const active = isActive(item.href, currentPath, item.exact)}
						<a
							href={item.href}
							aria-current={active ? "page" : undefined}
							class={cn("shrink-0 rounded-control text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50", topLink)}
						>
							{#if item.icon}
								<item.icon class="lucide" />
							{/if}
							{item.label}
						</a>
					{/each}
				</nav>
				<div class="ms-auto flex min-w-0 items-center gap-2 overflow-x-auto">
					{@render topbar?.()}
					{@render account?.()}
				</div>
				</div>
			</div>
		</header>
		<main id="app-content" tabindex="-1" class="flex-1 outline-none">
			{@render children()}
		</main>
	</div>
	<Sheet.Root bind:open={menuOpen}>
		<Sheet.Content side="left" class="w-72 p-0">
			<Sheet.Header class="sr-only">
				<Sheet.Title>{text.menu}</Sheet.Title>
				<Sheet.Description>{text.menuDescription}</Sheet.Description>
			</Sheet.Header>
			<nav aria-label={text.mainNav} class="flex flex-col gap-1 p-2">
				{#each links as item, i (i)}
					{@const active = isActive(item.href, currentPath, item.exact)}
					<a
						href={item.href}
						aria-current={active ? "page" : undefined}
						onclick={() => (menuOpen = false)}
						class={cn(
							"flex h-9 w-full shrink-0 items-center gap-2 rounded-control px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
							active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
						)}
					>
						{#if item.icon}
							<item.icon class="lucide" />
						{/if}
						{item.label}
					</a>
				{/each}
			</nav>
		</Sheet.Content>
	</Sheet.Root>
{:else}
	<Sidebar.Provider {open} data-slot="app-shell" class={className} {...rest}>
		<a
			href="#app-content"
			class="bg-background sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:start-2 focus-visible:z-50 focus-visible:m-0 focus-visible:rounded-control border px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			{text.skip}
		</a>
		<Sidebar.Root collapsible="icon">
			{#if brand}
				<Sidebar.Header>
					{@render brand()}
				</Sidebar.Header>
			{/if}
			<Sidebar.Content>
				<ShellNav {nav} {currentPath} />
			</Sidebar.Content>
			{#if account}
				<Sidebar.Footer>
					{@render account()}
				</Sidebar.Footer>
			{/if}
		</Sidebar.Root>
		<Sidebar.Inset id="app-content" tabindex={-1} class="outline-none">
			<header class="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background px-4 md:gap-4 md:px-8">
				<ShellToggle />
				{#if breadcrumbs?.length}
					<Breadcrumb.Root class="hidden min-w-0 flex-1 overflow-hidden md:block">
						<Breadcrumb.List class="flex-nowrap whitespace-nowrap">
							{#each breadcrumbs as crumb, i (i)}
								<Breadcrumb.Item>
									{#if crumb.href && i < breadcrumbs.length - 1}
										<Breadcrumb.Link
											href={crumb.href}
											class="rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
										>
											{crumb.label}
										</Breadcrumb.Link>
									{:else}
										<Breadcrumb.Page>{crumb.label}</Breadcrumb.Page>
									{/if}
								</Breadcrumb.Item>
								{#if i < breadcrumbs.length - 1}
									<Breadcrumb.Separator />
								{/if}
							{/each}
						</Breadcrumb.List>
					</Breadcrumb.Root>
				{/if}
				{#if topbar}
					<div class="ms-auto flex min-w-0 items-center gap-2 overflow-x-auto">
						{@render topbar()}
					</div>
				{/if}
			</header>
			{@render children()}
		</Sidebar.Inset>
	</Sidebar.Provider>
{/if}
