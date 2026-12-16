<script lang="ts">
	import { brandkit_common_theme } from "$paraglide/messages/brandkit_common_theme.js";
	import { brandkit_common_light } from "$paraglide/messages/brandkit_common_light.js";
	import { brandkit_common_dark } from "$paraglide/messages/brandkit_common_dark.js";
	import { brandkit_common_system } from "$paraglide/messages/brandkit_common_system.js";
	import * as DropdownMenu from "$brand/ui/dropdown-menu/index.js";
	import * as Avatar from "$brand/ui/avatar/index.js";
	import { useSidebar } from "$brand/ui/sidebar/index.js";
	import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
	import { cn } from "$brand/brand-utils.js";
	import type { Theme, UserMenuItem } from "./types.js";
	import { untrack, type Snippet } from "svelte";
	import type { UserMenuProps } from "@hmziqrs/brand-core/props";
	import { getTheme, onThemeChange as listenThemeChange, setTheme } from "@hmziqrs/brand-core/theme";

	let {
		user,
		items = [],
		theme = "system",
		themeChoice = false,
		onThemeChange,
		signOut,
		labels,
		class: className,
		...rest
	}: UserMenuProps & Record<string, unknown> & {
		items?: UserMenuItem[];
		onThemeChange?: (theme: Theme) => void;
		signOut?: Snippet;
		class?: string;
	} = $props();

	const sidebar = useSidebar();
	const closeMobile = () => sidebar?.setOpenMobile(false);

	let picked = $state<Theme>(untrack(() => theme));

	$effect(() => {
		if (!themeChoice) {
			picked = theme;
			return;
		}
		picked = getTheme().mode;
		return listenThemeChange((state) => {
			picked = state.mode;
		});
	});

	const pickTheme = (value: Theme) => {
		picked = value;
		if (themeChoice) setTheme(value);
		onThemeChange?.(value);
	};

	const initials = $derived(
		user.name
			.split(/\s+/)
			.filter(Boolean)
			.map((part) => part[0])
			.slice(0, 2)
			.join("")
			.toUpperCase(),
	);

	const itemClass =
		"focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-overlay-inner px-2 py-2 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
	const text = $derived({
		theme: labels?.theme ?? brandkit_common_theme(),
		light: labels?.light ?? brandkit_common_light(),
		dark: labels?.dark ?? brandkit_common_dark(),
		system: labels?.system ?? brandkit_common_system(),
	});
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<button
				{...props}
				data-slot="user-menu"
				aria-label={user.name}
				{...rest}
				class={cn(
					"flex h-12 w-full items-center gap-3 rounded-control p-2 text-start text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0!",
					className,
				)}
			>
				<Avatar.Root class="size-8">
					{#if user.avatarUrl}
						<Avatar.Image src={user.avatarUrl} alt={user.name} />
					{/if}
					<Avatar.Fallback>{initials}</Avatar.Fallback>
				</Avatar.Root>
				<span class="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
					<span class="truncate font-medium"><bdi>{user.name}</bdi></span>
					<span class="truncate text-xs text-muted-foreground">{user.email}</span>
				</span>
				<ChevronsUpDown
					class="lucide ms-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
				/>
			</button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content side="top" align="end" class="w-60">
		<DropdownMenu.Label class="font-normal text-foreground">
			<p class="truncate text-sm font-medium"><bdi>{user.name}</bdi></p>
			<p class="truncate text-xs">{user.email}</p>
		</DropdownMenu.Label>
		<DropdownMenu.Separator />
		{#each items as entry, i (i)}
			<DropdownMenu.Item onSelect={closeMobile}>
				{#snippet child({ props })}
					<a href={entry.href} {...props} class={itemClass}>
						{#if entry.icon}
							<entry.icon class="lucide" />
						{/if}
						{entry.label}
					</a>
				{/snippet}
			</DropdownMenu.Item>
		{/each}
		{#if items.length && (themeChoice || onThemeChange)}
			<DropdownMenu.Separator />
		{/if}
		{#if themeChoice || onThemeChange}
			<DropdownMenu.Sub>
				<DropdownMenu.SubTrigger>{text.theme}</DropdownMenu.SubTrigger>
				<DropdownMenu.SubContent class="w-36">
					<DropdownMenu.RadioGroup value={picked} onValueChange={(value) => pickTheme(value as Theme)}>
						<DropdownMenu.RadioItem value="light">{text.light}</DropdownMenu.RadioItem>
						<DropdownMenu.RadioItem value="dark">{text.dark}</DropdownMenu.RadioItem>
						<DropdownMenu.RadioItem value="system">{text.system}</DropdownMenu.RadioItem>
					</DropdownMenu.RadioGroup>
				</DropdownMenu.SubContent>
			</DropdownMenu.Sub>
		{/if}
		{#if signOut}
			<DropdownMenu.Separator />
			{@render signOut()}
		{/if}
	</DropdownMenu.Content>
</DropdownMenu.Root>
