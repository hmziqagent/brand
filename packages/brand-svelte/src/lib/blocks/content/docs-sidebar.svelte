<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { onMount } from "svelte";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import ChevronDown from "@lucide/svelte/icons/chevron-down";
	import type { DocsMenuGroup, DocsMenuLink } from "@hmziqrs/brand-core/docs-reference";
	import type { DocsSidebarProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_contact_opens_new_tab } from "$paraglide/messages/brandkit_kit_contact_opens_new_tab.js";
	import { brandkit_kit_docs_collapse_group } from "$paraglide/messages/brandkit_kit_docs_collapse_group.js";
	import { brandkit_kit_docs_expand_group } from "$paraglide/messages/brandkit_kit_docs_expand_group.js";
	import { brandkit_kit_docs_menu } from "$paraglide/messages/brandkit_kit_docs_menu.js";
	import { brandkit_kit_sheet_close } from "$paraglide/messages/brandkit_kit_sheet_close.js";
	import X from "@lucide/svelte/icons/x";
	import { cn } from "$brand/brand-utils.js";
	import * as Sidebar from "$brand/ui/sidebar/index.js";
	import { useSidebar } from "$brand/ui/sidebar/index.js";

	let {
		menu,
		currentSlug,
		hrefForSlug,
		homeHref: _homeHref,
		versions: _versions,
		persistenceKey,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DocsSidebarProps & { class?: string } = $props();

	const labelText = $derived(labels?.label ?? brandkit_kit_docs_menu());
	const closeText = $derived(brandkit_kit_sheet_close());
	const externalText = $derived(labels?.external ?? brandkit_kit_contact_opens_new_tab());
	const expandGroup = (name: string) => labels?.expandGroup?.(name) ?? brandkit_kit_docs_expand_group({ name });
	const collapseGroup = (name: string) => labels?.collapseGroup?.(name) ?? brandkit_kit_docs_collapse_group({ name });
	const storageKey = $derived("brand:docs-groups:" + (persistenceKey ?? "docs"));

	const sidebarCtx: ReturnType<typeof useSidebar> | undefined = useSidebar();
	let openState = $state<Record<string, boolean>>({});
	let root = $state<HTMLElement>();

	const slugify = (value: string) =>
		value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "group";
	const linkKey = (link: DocsMenuLink) => link.key ?? link.slug ?? link.href ?? link.title;
	const containsCurrent = (link: DocsMenuLink): boolean =>
		link.slug === currentSlug || (link.children?.some(containsCurrent) ?? false);
	const groupContainsCurrent = (group: DocsMenuGroup) => group.pages.some(containsCurrent);
	const isOpen = (key: string) => openState[key] ?? true;

	function save() {
		try {
			localStorage.setItem(storageKey, JSON.stringify(openState));
		} catch {}
	}

	function toggle(key: string) {
		openState = { ...openState, [key]: !isOpen(key) };
		save();
	}

	function linkHref(link: DocsMenuLink) {
		return link.slug ? hrefForSlug(link.slug) : link.href;
	}

	function closeMobile() {
		if (sidebarCtx) sidebarCtx.setOpenMobile(false);
	}

	function forcedKeys(): string[] {
		return menu.flatMap((group) => {
			const keys: string[] = [];
			if (group.group && groupContainsCurrent(group)) keys.push("g:" + group.group);
			for (const link of group.pages) {
				if (link.children?.length && containsCurrent(link)) keys.push("p:" + linkKey(link));
			}
			return keys;
		});
	}

	onMount(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			if (raw) openState = { ...JSON.parse(raw) };
		} catch {}
		let changed = false;
		for (const key of forcedKeys()) {
			if (openState[key] !== true) {
				openState[key] = true;
				changed = true;
			}
		}
		if (changed) save();
		const active = root?.querySelector<HTMLElement>('[aria-current="page"]');
		active?.scrollIntoView({
			block: "nearest",
			behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
		});
	});
</script>

{#snippet item(link: DocsMenuLink, prefix: string)}
	{@const active = link.slug === currentSlug}
	{@const external = !link.slug && !!link.href}
	{@const href = linkHref(link)}
	{@const pkey = "p:" + linkKey(link)}
	{@const parentOpen = isOpen(pkey)}
	{@const subId = prefix + "-sub-" + slugify(linkKey(link))}
	<Sidebar.MenuItem>
		{#if href}
			<Sidebar.MenuButton
				isActive={active}
				aria-current={active ? "page" : undefined}
				data-docs-link
				onclick={closeMobile}
			>
				{#snippet child({ props })}
					<a {...props} {href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
						<span class="truncate">{link.title}</span>
						{#if external}
							<span class="ms-auto inline-flex shrink-0 items-center gap-1">
								<ArrowUpRight class="lucide" aria-hidden="true" />
								<span class="sr-only">{externalText}</span>
							</span>
						{/if}
					</a>
				{/snippet}
			</Sidebar.MenuButton>
		{:else}
			<Sidebar.MenuButton
				isActive={active}
				aria-current={active ? "page" : undefined}
				data-docs-link
				onclick={closeMobile}
			>
				<span class="truncate">{link.title}</span>
			</Sidebar.MenuButton>
		{/if}
		{#if link.badge}<Sidebar.MenuBadge>{link.badge}</Sidebar.MenuBadge>{/if}
		{#if link.children?.length}
			<Sidebar.MenuAction
				data-variant="ghost"
				aria-expanded={parentOpen}
				aria-controls={subId}
				aria-label={(parentOpen ? collapseGroup : expandGroup)(link.title)}
				data-open={parentOpen ? "" : undefined}
				onclick={() => toggle(pkey)}
			>
				<ChevronDown class={cn("lucide transition-transform motion-reduce:transition-none", parentOpen && "rotate-180")} aria-hidden="true" />
			</Sidebar.MenuAction>
			<Sidebar.MenuSub id={subId} hidden={!parentOpen}>
				{#each link.children as child (linkKey(child))}
					{@const childActive = child.slug === currentSlug}
					{@const childExternal = !child.slug && !!child.href}
					<Sidebar.MenuSubItem>
						<Sidebar.MenuSubButton
							href={linkHref(child)}
							isActive={childActive}
							aria-current={childActive ? "page" : undefined}
							target={childExternal ? "_blank" : undefined}
							rel={childExternal ? "noopener noreferrer" : undefined}
							onclick={closeMobile}
						>
							<span class="truncate">{child.title}</span>
							{#if childExternal}
								<span class="inline-flex shrink-0 items-center">
									<ArrowUpRight class="lucide" aria-hidden="true" />
									<span class="sr-only">{externalText}</span>
								</span>
							{/if}
							{#if child.badge}<span class="ms-auto shrink-0 rounded-pill bg-sidebar-accent px-1 text-xs font-medium">{child.badge}</span>{/if}
						</Sidebar.MenuSubButton>
					</Sidebar.MenuSubItem>
				{/each}
			</Sidebar.MenuSub>
		{/if}
	</Sidebar.MenuItem>
{/snippet}

{#snippet menuContent(prefix: string)}
	<div class="no-scrollbar gap-2 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden">
		{#if prefix === "m"}
			<div class="flex items-center justify-end p-2">
				<button
					type="button"
					aria-label={closeText}
					onclick={closeMobile}
					class="inline-flex size-8 items-center justify-center rounded-control outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
				>
					<X class="lucide" aria-hidden="true" />
				</button>
			</div>
		{/if}
		{#each menu as group, gi (gi)}
			{@const gname = group.group}
			{@const gkey = "g:" + (gname ?? slugify(group.pages[0]?.title ?? "root"))}
			{@const groupOpen = !gname || isOpen(gkey)}
			{@const controls = prefix + "-group-" + slugify(gname ?? group.pages[0]?.title ?? "root")}
			<Sidebar.Group>
				{#if gname}
					{#if group.pages.length}
						<button
							type="button"
							aria-expanded={groupOpen}
							aria-controls={controls}
							aria-label={(groupOpen ? collapseGroup : expandGroup)(gname)}
							data-open={groupOpen ? "" : undefined}
							onclick={() => toggle(gkey)}
							class="flex h-8 w-full shrink-0 items-center gap-2 rounded-control px-2 text-start text-xs font-medium text-sidebar-foreground/70 outline-hidden transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring motion-reduce:transition-none"
						>
							<span class="truncate">{gname}</span>
							{#if group.badge}<span class="shrink-0 rounded-pill bg-sidebar-accent px-1 text-xs font-medium">{group.badge}</span>{/if}
							<ChevronDown class={cn("lucide ms-auto shrink-0 transition-transform motion-reduce:transition-none", groupOpen && "rotate-180")} aria-hidden="true" />
						</button>
					{:else}
						<Sidebar.GroupLabel>
							<span class="truncate">{gname}</span>
							{#if group.badge}<span class="ms-auto shrink-0 rounded-pill bg-sidebar-accent px-1 text-xs font-medium">{group.badge}</span>{/if}
						</Sidebar.GroupLabel>
					{/if}
				{/if}
				<div id={controls} hidden={!groupOpen}>
					<Sidebar.GroupContent>
						<Sidebar.Menu>
							{#each group.pages as link (linkKey(link))}
								{@render item(link, prefix)}
							{/each}
						</Sidebar.Menu>
					</Sidebar.GroupContent>
				</div>
			</Sidebar.Group>
		{/each}
	</div>
{/snippet}

{#snippet sidebarNav()}
	<nav bind:this={root} {...rest} aria-label={labelText} data-slot="docs-sidebar" data-pagefind-ignore class={cn("text-sidebar-foreground", className)}>
		<div class="hidden h-full md:block">
			<Sidebar.Root collapsible="none" class="h-full" data-slot="sidebar">
				{@render menuContent("d")}
			</Sidebar.Root>
		</div>
		{#if sidebarCtx}
			<div class="md:hidden">
				<Sidebar.Root collapsible="offcanvas">
					{@render menuContent("m")}
				</Sidebar.Root>
			</div>
		{/if}
	</nav>
{/snippet}

{#if sidebarCtx}
	{@render sidebarNav()}
{:else}
	<Sidebar.Provider class="contents" style="--sidebar-width: 16rem" persistenceKey={persistenceKey} data-slot="docs-sidebar-provider">
		{@render sidebarNav()}
	</Sidebar.Provider>
{/if}