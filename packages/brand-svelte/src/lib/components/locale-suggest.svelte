<script lang="ts">
	import { onMount } from "svelte";
	import { brandkit_kit_locale_suggest_busy } from "$paraglide/messages/brandkit_kit_locale_suggest_busy.js";
	import { brandkit_kit_locale_suggest_stay } from "$paraglide/messages/brandkit_kit_locale_suggest_stay.js";
	import { brandkit_kit_locale_suggest_switch } from "$paraglide/messages/brandkit_kit_locale_suggest_switch.js";
	import { brandkit_kit_locale_suggest_title } from "$paraglide/messages/brandkit_kit_locale_suggest_title.js";
	import { baseLocale as projectBaseLocale, locales as projectLocales } from "$paraglide/runtime.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandSite } from "$brand/site.js";
	import { createLocaleSuggest } from "$brand/i18n/suggest.svelte.js";
	import { Button } from "$brand/ui/button/index.js";
	import { endonym } from "@hmziqrs/brand-core/i18n/locale";
	import type { LocaleSuggestProps } from "@hmziqrs/brand-core/props";
	import Banner from "./banner.svelte";

	let {
		path,
		locale = brandLocale(),
		locales = projectLocales,
		baseLocale = projectBaseLocale,
		basePath = brandSite().basePath,
		eligible,
		languages,
		navigate,
		track,
		labels,
		"data-slot": slot = "locale-suggest",
		...rest
	}: LocaleSuggestProps & { "data-slot"?: string } = $props();

	const suggest = createLocaleSuggest(() => ({
		path,
		locale,
		locales,
		baseLocale,
		basePath,
		eligible,
		languages: languages ? () => languages : undefined,
		navigate,
		track,
	}));

	onMount(() => suggest.check());

	const title = $derived(
		labels?.title ?? brandkit_kit_locale_suggest_title({ language: suggest.target ? endonym(suggest.target) : "" }),
	);
</script>

{#if suggest.target}
	<Banner
		variant="bar"
		floating
		{title}
		dismissible
		data-slot={slot}
		persist={`brandkit-locale-suggest:${suggest.target}`}
		ondismiss={() => suggest.decline()} {...rest}>
		{#snippet actions({ dismiss })}
			<Button size="sm" disabled={suggest.busy} onclick={() => suggest.accept()}>
				{suggest.busy ? (labels?.busy ?? brandkit_kit_locale_suggest_busy()) : (labels?.switch ?? brandkit_kit_locale_suggest_switch())}
			</Button>
			<Button size="sm" variant="ghost" onclick={dismiss}>{labels?.stay ?? brandkit_kit_locale_suggest_stay()}</Button>
		{/snippet}
	</Banner>
{/if}
