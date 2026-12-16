<script lang="ts">
	import { brandkit_common_language } from "$paraglide/messages/brandkit_common_language.js";
	import { baseLocale as projectBaseLocale, locales as projectLocales } from "$paraglide/runtime.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandSite } from "$brand/site.js";
	import { cn } from "$brand/brand-utils.js";
	import { buttonVariants } from "$brand/ui/button/index.js";
	import { endonym } from "@hmziqrs/brand-core/i18n/locale";
	import { localizedLink } from "$brand/i18n/href.js";
	import type { LocaleSwitcherProps } from "@hmziqrs/brand-core/props";
	import type { HTMLDetailsAttributes } from "svelte/elements";
	import Check from "@lucide/svelte/icons/check";
	import Languages from "@lucide/svelte/icons/languages";

	let {
		path,
		locale = brandLocale(),
		locales = projectLocales,
		baseLocale = projectBaseLocale,
		basePath = brandSite().basePath,
		labels,
		"data-slot": slot = "locale-switcher",
		class: className,
		...rest
	}: LocaleSwitcherProps &
		Omit<HTMLDetailsAttributes, keyof LocaleSwitcherProps | "children"> & {
			"data-slot"?: string;
		} = $props();

	const label = $derived(labels?.label ?? brandkit_common_language());
	const options = $derived(
		locales.map((code) => ({
			code,
			link: localizedLink(path, code, { current: locale, routing: { locales, baseLocale, basePath } }),
		})),
	);
</script>

<details data-slot={slot} data-locale={locale} class={cn("relative inline-block", className)} {...rest}>
	<summary
		data-slot="locale-switcher-trigger"
		data-nav-aura
		class={cn(buttonVariants({ variant: "ghost", size: "sm" }), "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}
	>
		<Languages class="lucide" aria-hidden="true" />
		<span lang={locale}>{endonym(locale)}</span>
		<span class="sr-only">{label}</span>
	</summary>
	<ul
		data-slot="locale-switcher-list"
		aria-label={label}
		class="absolute end-0 z-50 mt-1 flex min-w-40 flex-col gap-1 rounded-overlay bg-popover p-1 text-popover-foreground shadow-overlay ring-1 ring-foreground/10"
	>
		{#each options as option (option.code)}
			<li>
				<a
					{...option.link}
					hreflang={option.code}
					lang={option.code}
					data-slot="locale-switcher-item"
					aria-current={option.code === locale ? "true" : undefined}
					class="flex items-center justify-between gap-3 rounded-overlay-inner px-2 py-2 text-sm hover:bg-muted"
				>
					<span>{endonym(option.code)}</span>
					{#if option.code === locale}
						<Check class="lucide" aria-hidden="true" />
					{/if}
				</a>
			</li>
		{/each}
	</ul>
</details>
