<script lang="ts">
	import * as Sidebar from "$brand/ui/sidebar/index.js";
	import { useSidebar } from "$brand/ui/sidebar/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { isActive } from "@hmziqrs/brand-core/app/nav";
	import type { NavGroup, NavItem } from "./types.js";

	let {
		nav,
		currentPath,
	}: {
		nav: NavGroup[];
		currentPath: string;
	} = $props();

	const sidebar = useSidebar();

	const closeMobile = () => sidebar.setOpenMobile(false);

	function childActive(item: NavItem) {
		return (item.items ?? []).some((sub) => isActive(sub.href, currentPath, sub.exact));
	}

	function open(item: NavItem) {
		return (
			Boolean(item.items?.length) && (isActive(item.href, currentPath, item.exact) || childActive(item))
		);
	}

	function selfActive(item: NavItem) {
		return isActive(item.href, currentPath, item.exact) && !childActive(item);
	}

	const row = "text-muted-foreground hover:bg-muted hover:text-foreground data-active:bg-muted data-active:text-foreground";
</script>

{#each nav as group, gi (gi)}
	<Sidebar.Group>
		{#if group.label}
			<Sidebar.GroupLabel>{group.label}</Sidebar.GroupLabel>
		{/if}
		<Sidebar.Menu>
			{#each group.items as item, i (i)}
				<Sidebar.MenuItem>
					{@const active = selfActive(item)}
					{@const Icon = item.icon}
					<Sidebar.MenuButton
						isActive={active}
						tooltipContent={item.label}
						aria-current={active ? "page" : undefined}
						class={row}
					>
						{#snippet child({ props })}
							<a href={item.href} {...props} onclick={closeMobile}>
								{#if Icon}
									<Icon class={cn("lucide", active && "text-brand-ink")} />
								{/if}
								<span>{item.label}</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
					{#if item.badge}
						<Sidebar.MenuBadge>{@render item.badge()}</Sidebar.MenuBadge>
					{/if}
					{#if open(item)}
						<Sidebar.MenuSub>
							{#each item.items ?? [] as sub, i (i)}
								{@const subActive = isActive(sub.href, currentPath, sub.exact)}
								<Sidebar.MenuSubItem>
									<Sidebar.MenuSubButton
										isActive={subActive}
										href={sub.href}
										aria-current={subActive ? "page" : undefined}
										onclick={closeMobile}
										class={row}
									>
										<span>{sub.label}</span>
									</Sidebar.MenuSubButton>
								</Sidebar.MenuSubItem>
							{/each}
						</Sidebar.MenuSub>
					{/if}
				</Sidebar.MenuItem>
			{/each}
		</Sidebar.Menu>
	</Sidebar.Group>
{/each}
