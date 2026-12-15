<script lang="ts">
	import Moon from "@lucide/svelte/icons/moon";
	import Sun from "@lucide/svelte/icons/sun";
	import { getTheme, toggleTheme, THEME_CHANGE, type ThemeChangeDetail } from "@hmziqrs/brand-core/theme";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import type { ThemeToggleProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_theme_to_dark } from "$paraglide/messages/brandkit_kit_theme_to_dark.js";
	import { brandkit_kit_theme_to_light } from "$paraglide/messages/brandkit_kit_theme_to_light.js";
	import { brandkit_kit_theme_toggle } from "$paraglide/messages/brandkit_kit_theme_toggle.js";

	type Props = ThemeToggleProps &
		Omit<HTMLButtonAttributes, keyof ThemeToggleProps | "children" | "class" | "type"> & {
			class?: string;
		};

	let { onchange, label: labelProp, labels, toLight, toDark, class: className, ...rest }: Props = $props();

	let dark = $state(brandSite().theme.default !== "light");

	const stateful = $derived(toLight !== undefined || toDark !== undefined || labels?.toLight !== undefined || labels?.toDark !== undefined);
	const name = $derived(stateful ? (dark ? (toLight ?? labels?.toLight ?? brandkit_kit_theme_to_light()) : (toDark ?? labels?.toDark ?? brandkit_kit_theme_to_dark())) : (labelProp ?? labels?.toggle ?? brandkit_kit_theme_toggle()));

	$effect(() => {
		dark = getTheme().resolved === "dark";
		const follow = (event: Event) => (dark = (event as CustomEvent<ThemeChangeDetail>).detail.resolved === "dark");
		document.addEventListener(THEME_CHANGE, follow);
		return () => document.removeEventListener(THEME_CHANGE, follow);
	});

	function flip() {
		dark = toggleTheme() === "dark";
		onchange?.(dark);
	}
</script>

<button
	type="button"
	data-slot="theme-toggle"
	data-theme-toggle
	aria-pressed={dark}
	onclick={flip}
	aria-label={name}
	class={cn("inline-grid size-9 place-items-center rounded-control text-muted-foreground transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none [&_svg]:size-5", className)}
	{...rest}
>
	<Sun class="lucide hidden dark:block" aria-hidden="true" />
	<Moon class="lucide block dark:hidden" aria-hidden="true" />
</button>
