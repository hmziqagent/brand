<script lang="ts" module>
	import type { Component } from "svelte";
	import type { NavChild as CoreNavChild, NavItem } from "@hmziqrs/brand-core/vocabulary";

	export type NavChild = CoreNavChild & { icon?: Component };
	/** @deprecated use NavChild */
	export type NavMenuLink = { label: string; body?: string; href: string; icon?: Component };
	export type NavLink = Omit<NavItem, "children"> & {
		children?: readonly NavChild[];
		menu?: NavMenuLink[];
	};
	export type NavAnnouncement = import("@hmziqrs/brand-core/props").AnnouncementItem;
</script>

<script lang="ts">
	import Menu from "@lucide/svelte/icons/menu";
	import X from "@lucide/svelte/icons/x";
	import { siGithub } from "simple-icons";
	import type { NavBarProps } from "@hmziqrs/brand-core/props";
	import { isCurrent } from "@hmziqrs/brand-core/site";
	import { container, focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import * as NavigationMenu from "$brand/ui/navigation-menu/index.js";
	import { buttonVariants } from "$brand/ui/button/index.js";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import Container from "$brand/blocks/site/container.svelte";
	import Wordmark from "./wordmark.svelte";
	import BrandIcon from "./brand-icon.svelte";
	import Glass from "./glass.svelte";
	import ThemeToggle from "./theme-toggle.svelte";
	import Announcement from "./announcement.svelte";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { brandkit_common_menu } from "$paraglide/messages/brandkit_common_menu.js";
	import { brandkit_common_more } from "$paraglide/messages/brandkit_common_more.js";
	import { brandkit_kit_nav_github } from "$paraglide/messages/brandkit_kit_nav_github.js";
	import { brandkit_kit_nav_main } from "$paraglide/messages/brandkit_kit_nav_main.js";

	const config = brandSite();

	let {
		site: siteAlias,
		wordmark: wordmarkProp,
		maker: makerProp,
		href = config.link("/"),
		links: linksProp,
		currentPath,
		cta: ctaProp,
		secondary,
		github: githubProp,
		align = "end",
		size = "wide",
		announcement = null,
		announcementKey = `${config.id}-announce-dismissed`,
		variant = "bar",
		sticky = false,
		extra,
		start,
		end,
		menu,
		toggle = !extra,
		rowClass,
		labels,
		class: className,
		...rest
	}: Omit<NavBarProps, "links"> & { links?: readonly NavLink[]; extra?: Snippet; start?: Snippet; end?: Snippet; menu?: Snippet; class?: string } & Omit<HTMLAttributes<HTMLElement>, keyof NavBarProps | "children" | "class"> = $props();

	const mainLabel = $derived(labels?.main ?? brandkit_kit_nav_main());
	const moreLabel = $derived(labels?.more ?? brandkit_common_more());
	const menuLabel = $derived(labels?.menu ?? brandkit_common_menu());
	const githubLabel = $derived(labels?.github ?? brandkit_kit_nav_github());

	type Shown = { label: string; href?: string; current: boolean; children: (NavChild & { current: boolean })[] };

	const based = $derived(linksProp === undefined);
	const matches = (item: Pick<NavItem, "href" | "match">) => currentPath !== undefined && (config.isCurrent(item, currentPath) || isCurrent(item, currentPath, "/"));
	const resolve = (path: string | undefined) => (path && based ? config.link(path) : path);
	const menuLinks = (link: NavLink): readonly NavChild[] =>
		link.children ?? link.menu?.map((m) => ({ label: m.label, href: m.href, description: m.body, icon: m.icon })) ?? [];
	const links: Shown[] = $derived(
		((linksProp ?? config.nav) as readonly NavLink[]).map((item) => {
			const children = menuLinks(item).map((child) => ({ ...child, href: resolve(child.href) ?? child.href, current: matches(child) }));
			return {
				...item,
				href: resolve(item.href),
				children,
				current: item.current ?? (matches(item) || children.some((c) => c.current)),
			};
		}),
	);

	const wordmark = $derived(wordmarkProp ?? siteAlias ?? config.wordmark);
	const maker = $derived(makerProp === false ? undefined : (makerProp ?? config.maker));
	const github = $derived(githubProp === false ? undefined : (githubProp ?? (config.github ? config.link(config.github) : undefined)));
	const cta = $derived(ctaProp === false ? undefined : (ctaProp ?? (config.cta ? { ...config.cta, href: config.link(config.cta.href) } : undefined)));
	const barCta = $derived(cta && (cta.on ?? "both") !== "phone" ? cta : undefined);
	const phoneCta = $derived(cta && (cta.on ?? "both") !== "desktop" ? cta : undefined);

	let open = $state(false);
	let phone = $state<HTMLDetailsElement | null>(null);
	const half = $derived(Math.ceil(links.length / 2));

	const linkClass = "h-8 justify-center bg-transparent px-3 text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-foreground focus:bg-transparent data-open:bg-transparent data-open:text-foreground aria-[current=page]:text-foreground";
	const row = cn("rounded-control px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-foreground/8 hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none", focusRing);
</script>

<svelte:document
	onkeydown={(event) => {
		if (event.key === "Escape") open = false;
	}}
	onclick={(event) => {
		if (open && !phone?.contains(event.target as Node)) open = false;
	}}
/>

{#snippet brand()}
	<a {href} class="flex shrink-0 items-baseline gap-[0.35em] rounded-control text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
		<Wordmark name={wordmark} />
		{#if maker}<span class="hidden text-[0.78em] text-muted-foreground sm:inline">{maker}</span>{/if}
	</a>
{/snippet}

{#snippet banner()}
	{#if announcement}
		<Announcement {announcement} storageKey={announcementKey} labels={labels?.closeAnnouncement ? { dismiss: labels.closeAnnouncement } : undefined} />
	{/if}
{/snippet}

{#snippet nav(list: Shown[], align: "start" | "end" = "start", label = mainLabel)}
	<NavigationMenu.Root aria-label={label} class="hidden lg:flex" viewport={false}>
		<NavigationMenu.List class={cn("gap-1", align === "end" && "justify-end")}>
			{#each list as link, i (i)}
				{@const items = link.children}
				<NavigationMenu.Item>
					{#if items.length}
						<NavigationMenu.Trigger class={linkClass}>{link.label}</NavigationMenu.Trigger>
						<NavigationMenu.Content class="left-1/2 mt-2 -translate-x-1/2 rounded-overlay border bg-popover p-2 shadow-overlay ring-0 group-data-[viewport=false]/navigation-menu:rounded-overlay group-data-[viewport=false]/navigation-menu:shadow-overlay group-data-[viewport=false]/navigation-menu:ring-0">
							<ul class={cn("grid gap-1", items.length > 3 ? "w-[440px] grid-cols-2" : "w-[300px]")}>
								{#each items as item, i (i)}
									<li>
										<NavigationMenu.Link href={item.href} class="block rounded-card-inner p-3 hover:bg-foreground/5 focus:bg-foreground/5">
											<span class="flex items-center gap-2 text-sm text-foreground">
												{#if item.icon}<item.icon class="lucide size-4 shrink-0 text-brand-ink" />{:else}<i class="size-2 shrink-0 bg-primary" aria-hidden="true"></i>{/if}
												{item.label}
											</span>
											{#if item.description}<span class="mt-1 block text-sm text-muted-foreground">{item.description}</span>{/if}
										</NavigationMenu.Link>
									</li>
								{/each}
							</ul>
						</NavigationMenu.Content>
					{:else if link.href}
						<NavigationMenu.Link href={link.href} aria-current={link.current ? "page" : undefined} class={linkClass}>{link.label}</NavigationMenu.Link>
					{:else}
						<span class={linkClass}>{link.label}</span>
					{/if}
				</NavigationMenu.Item>
			{/each}
		</NavigationMenu.List>
	</NavigationMenu.Root>
{/snippet}

{#snippet actions()}
	<div class="ms-auto flex items-center gap-2 lg:ms-0">
		{@render end?.()}
		{@render extra?.()}
		{#if github}
			<ButtonLink href={github} variant="outline" size="sm" class={cn("hidden sm:inline-flex", variant === "floating" && "rounded-full")}><BrandIcon icon={siGithub} class="size-4" />{githubLabel}</ButtonLink>
		{/if}
		{#if secondary}<ButtonLink href={secondary.href} variant="ghost" size="sm" class="hidden sm:inline-flex">{secondary.label}</ButtonLink>{/if}
		{#if barCta}<ButtonLink href={barCta.href} size="sm" class={cn("hidden sm:inline-flex", variant === "floating" && "rounded-full")}>{barCta.label}</ButtonLink>{/if}
		{#if toggle}<ThemeToggle />{/if}
		<details bind:this={phone} bind:open data-nav-bar-phone class="group lg:hidden">
			<summary aria-label={menuLabel} class={cn(buttonVariants({ variant: "ghost", size: "icon" }), "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
				<Menu class="lucide size-5 group-open:hidden" aria-hidden="true" />
				<X class="lucide hidden size-5 group-open:block" aria-hidden="true" />
			</summary>
			<div
				data-slot="nav-bar-phone"
				class={cn(
					"absolute inset-x-0 top-full overflow-y-auto bg-background text-foreground",
					variant === "floating" ? "mt-2 max-h-[calc(100dvh-6.5rem)] rounded-card border" : "max-h-[calc(100dvh-3.5rem)] border-b",
				)}
			>
				<div class={cn("mx-auto w-full px-6", variant !== "floating" && container[size])}>
					<nav aria-label={menuLabel} class="-mx-2 flex flex-col gap-6 py-6">
						{#each links as link, i (i)}
							{@const items = link.children}
							{#if items.length}
								<div class="flex flex-col gap-1">
									<p class="px-2 text-xs font-medium text-muted-foreground">{link.label}</p>
									{#each items as item, i (i)}
										<a href={item.href} onclick={() => (open = false)} aria-current={item.current ? "page" : undefined} class={row}>
											<span class="block">{item.label}</span>
											{#if item.description}<span class="mt-1 block text-xs text-muted-foreground">{item.description}</span>{/if}
										</a>
									{/each}
								</div>
							{:else}
								{#if link.href}<a href={link.href} onclick={() => (open = false)} aria-current={link.current ? "page" : undefined} class={row}>{link.label}</a>{:else}<span class={row}>{link.label}</span>{/if}
							{/if}
						{/each}
						{#if github}
							<a href={github} onclick={() => (open = false)} class={cn(row, "flex items-center gap-2")}><BrandIcon icon={siGithub} class="size-4" />{githubLabel}</a>
						{/if}
										{@render menu?.()}
				</nav>
					{#if phoneCta || secondary}
						<div class="flex flex-col gap-2 border-t py-6">
							{#if secondary}<ButtonLink href={secondary.href} variant="outline" class="w-full">{secondary.label}</ButtonLink>{/if}
							{#if phoneCta}<ButtonLink href={phoneCta.href} class="w-full">{phoneCta.label}</ButtonLink>{/if}
						</div>
					{/if}
				</div>
			</div>
		</details>
	</div>
{/snippet}

{#if variant === "floating"}
	{@render banner()}
	<div data-slot="nav-bar" data-variant={variant} data-sticky={sticky ? "" : undefined} class={cn("relative z-40 px-4 pt-4", sticky && "sticky top-0", className)} {...rest}>
		<Glass as="header" variant="clear" class="mx-auto flex h-14 max-w-4xl items-center gap-4 rounded-full py-2 pe-2 ps-6">
			<span aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[radial-gradient(ellipse_90%_140%_at_50%_50%,color-mix(in_oklab,var(--background)_84%,transparent)_0%,color-mix(in_oklab,var(--background)_48%,transparent)_55%,transparent_85%)]"></span>
			{@render brand()}
			{@render start?.()}
			<div class={cn(align === "end" ? "ms-auto" : "me-auto")}>{@render nav(links, align)}</div>
			{@render actions()}
		</Glass>
	</div>
{:else if variant === "centered"}
	{@render banner()}
	<header data-slot="nav-bar" data-variant={variant} data-sticky={sticky ? "" : undefined} class={cn("relative z-40 bg-background", sticky && "sticky top-0 bg-background/40 backdrop-blur-sm backdrop-saturate-150", className)} {...rest}>
		<span aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_140%_at_50%_50%,color-mix(in_oklab,var(--background)_84%,transparent)_0%,color-mix(in_oklab,var(--background)_48%,transparent)_55%,transparent_85%)]"></span>
		<Container {size} class={cn("grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-4", rowClass)}>
			<div class="flex min-w-0 items-center gap-2">{@render start?.()}{@render nav(links.slice(0, half), "start")}</div>
			{@render brand()}
			<div class="flex items-center justify-end gap-2">
				<div class="hidden lg:block">{@render nav(links.slice(half), "end", moreLabel)}</div>
				{@render actions()}
			</div>
		</Container>
	</header>
{:else}
	{@render banner()}
	<header data-slot="nav-bar" data-variant={variant} data-sticky={sticky ? "" : undefined} class={cn("relative z-40 bg-background", sticky && "sticky top-0 bg-background/40 backdrop-blur-sm backdrop-saturate-150", className)} {...rest}>
		<span aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_140%_at_50%_50%,color-mix(in_oklab,var(--background)_84%,transparent)_0%,color-mix(in_oklab,var(--background)_48%,transparent)_55%,transparent_85%)]"></span>
		<Container {size} class={cn("flex h-14 items-center gap-6", rowClass)}>
			{@render brand()}
			{@render start?.()}
			<div class={cn(align === "end" ? "ms-auto" : "me-auto")}>{@render nav(links, align)}</div>
			{@render actions()}
		</Container>
	</header>
{/if}

<style>
	:global(:root:has([data-slot="nav-bar"][data-sticky])) {
		--nav-h: 3.5rem;
	}
	:global(:root:has([data-slot="nav-bar"][data-sticky][data-variant="floating"])) {
		--nav-h: 4.5rem;
	}
</style>
