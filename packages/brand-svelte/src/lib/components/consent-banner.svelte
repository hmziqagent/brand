<script lang="ts" module>
	import type { ConsentBannerLabels } from "@hmziqrs/brand-core/props";

	export type ConsentKind = { id: string; label: string; body: string };
	export type ConsentLabels = Partial<ConsentBannerLabels>;
</script>

<script lang="ts">
	import { brandkit_kit_consent_title } from "$paraglide/messages/brandkit_kit_consent_title.js";
	import { brandkit_kit_consent_lede } from "$paraglide/messages/brandkit_kit_consent_lede.js";
	import { brandkit_kit_consent_policy } from "$paraglide/messages/brandkit_kit_consent_policy.js";
	import { brandkit_kit_consent_essential } from "$paraglide/messages/brandkit_kit_consent_essential.js";
	import { brandkit_kit_consent_essential_note } from "$paraglide/messages/brandkit_kit_consent_essential_note.js";
	import { brandkit_kit_consent_essential_label } from "$paraglide/messages/brandkit_kit_consent_essential_label.js";
	import { brandkit_kit_consent_decline } from "$paraglide/messages/brandkit_kit_consent_decline.js";
	import { brandkit_kit_consent_accept } from "$paraglide/messages/brandkit_kit_consent_accept.js";
	import { brandkit_kit_consent_choose } from "$paraglide/messages/brandkit_kit_consent_choose.js";
	import { brandkit_kit_consent_save } from "$paraglide/messages/brandkit_kit_consent_save.js";
	import { brandkit_kit_consent_analytics } from "$paraglide/messages/brandkit_kit_consent_analytics.js";
	import { brandkit_kit_consent_analytics_note } from "$paraglide/messages/brandkit_kit_consent_analytics_note.js";
	import { brandkit_kit_consent_acknowledge } from "$paraglide/messages/brandkit_kit_consent_acknowledge.js";
	import { brandkit_kit_consent_notice_lede } from "$paraglide/messages/brandkit_kit_consent_notice_lede.js";
	import { brandkit_common_back } from "$paraglide/messages/brandkit_common_back.js";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Switch } from "$brand/ui/switch/index.js";
	import { CONSENT_EVENT, CONSENT_KEY, onConsentOpen, readConsent, writeConsent } from "@hmziqrs/brand-core/consent";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import type { ConsentBannerProps } from "@hmziqrs/brand-core/props";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Cookie from "@lucide/svelte/icons/cookie";
	import Banner from "./banner.svelte";

	let {
		kinds: kindsProp,
		policy,
		title: titleProp,
		lede: ledeProp,
		labels = {},
		variant = "card",
		floating = true,
		placement = "end",
		storageKey = CONSENT_KEY,
		mode = "choice",
		open = $bindable(false),
		icon: iconSnippet,
		actions: actionsSnippet,
		onsave,
		class: className,
		...rest
	}: Omit<ConsentBannerProps, "icon"> &
		Omit<HTMLAttributes<HTMLElement>, keyof ConsentBannerProps | "children"> & {
			icon?: false | Snippet;
			actions?: Snippet<[{ save: (allowed: string[]) => void; kinds: readonly string[] }]>;
		} = $props();

	const customIcon = $derived(typeof iconSnippet === "function" ? iconSnippet : undefined);
	const kinds = $derived(kindsProp ?? [{ id: "analytics", label: brandkit_kit_consent_analytics(), body: brandkit_kit_consent_analytics_note() }]);
	const notice = $derived(mode === "notice");
	const title = $derived(titleProp === false ? undefined : (titleProp ?? brandkit_kit_consent_title()));
	const lede = $derived(ledeProp ?? (notice ? brandkit_kit_consent_notice_lede() : brandkit_kit_consent_lede()));
	const words = $derived({
		decline: labels.decline ?? brandkit_kit_consent_decline(),
		accept: labels.accept ?? brandkit_kit_consent_accept(),
		choose: labels.choose ?? brandkit_kit_consent_choose(),
		save: labels.save ?? brandkit_kit_consent_save(),
		back: labels.back ?? brandkit_common_back(),
		acknowledge: labels.acknowledge ?? brandkit_kit_consent_acknowledge(),
		policy: labels.policy ?? brandkit_kit_consent_policy(),
		essential: labels.essential ?? brandkit_kit_consent_essential(),
		essentialNote: labels.essentialNote ?? brandkit_kit_consent_essential_note(),
		essentialLabel: labels.essentialLabel ?? brandkit_kit_consent_essential_label(),
	});
	const choose = $derived(!notice && kinds.length > 1);

	let choosing = $state(false);
	let allowed = $state<Record<string, boolean>>({});

	$effect(() => {
		const key = storageKey;
		open = readConsent(key) === null;
		const hide = () => {
			if (readConsent(key) !== null) open = false;
		};
		const onStorage = (event: StorageEvent) => {
			if (event.key === key) hide();
		};
		const stopOpen = onConsentOpen(key, () => {
			allowed = { ...readConsent(key) };
			choosing = false;
			open = true;
		});
		window.addEventListener(CONSENT_EVENT, hide);
		window.addEventListener("storage", onStorage);
		return () => {
			stopOpen();
			window.removeEventListener(CONSENT_EVENT, hide);
			window.removeEventListener("storage", onStorage);
		};
	});

	function save(list: string[]) {
		writeConsent(Object.fromEntries(kinds.map((k) => [k.id, list.includes(k.id)])), storageKey);
		open = false;
		choosing = false;
		onsave?.(list);
	}
</script>

{#snippet consentPanel()}
		<ul data-consent-panel hidden={!choosing} class="flex flex-col divide-y rounded-control border">
			<li class="flex items-center justify-between gap-4 px-3 py-3">
				<span class="flex min-w-0 flex-col [overflow-wrap:anywhere]">
					<span class="text-sm font-medium">{words.essential}</span>
					<span class="text-xs text-muted-foreground">{words.essentialNote}</span>
				</span>
				<Switch checked disabled size="sm" aria-label={words.essentialLabel} />
			</li>
			{#each kinds as k (k.id)}
				<li class="flex items-center justify-between gap-4 px-3 py-3">
					<span class="flex min-w-0 flex-col [overflow-wrap:anywhere]">
						<span class="text-sm font-medium">{k.label}</span>
						<span class="text-xs text-muted-foreground">{k.body}</span>
					</span>
					<Switch bind:checked={() => allowed[k.id] ?? false, (value) => (allowed[k.id] = value)} size="sm" aria-label={k.label} data-consent-kind={k.id} />
				</li>
			{/each}
		</ul>
{/snippet}

{#snippet defaultIcon()}
	{#if customIcon}{@render customIcon()}{:else}<Cookie class="lucide size-5" aria-hidden="true" />{/if}
{/snippet}

<Banner
	{variant}
	{floating}
	{placement}
	{title}
	bind:open
	icon={iconSnippet === false ? undefined : defaultIcon}
	panel={choose ? consentPanel : undefined}
	data-slot="consent-banner"
	data-key={storageKey}
	data-mode={mode}
	data-kinds={JSON.stringify(kinds.map((k) => k.id))}
	class={className}
	{...rest}
>
	{lede}
	{#if policy}
		<a href={policy} class={cn("rounded-control text-foreground underline underline-offset-4", focusRing)}>{words.policy}</a>
	{/if}
	{#snippet actions()}
		{#if actionsSnippet}
			{@render actionsSnippet({ save, kinds: kinds.map((k) => k.id) })}
		{:else if notice}
			<div data-consent-actions class="flex flex-wrap gap-2">
				<Button size="sm" data-consent="all" onclick={() => save(kinds.map((k) => k.id))}>{words.acknowledge}</Button>
			</div>
		{:else}
			<div data-consent-actions hidden={choosing} class="flex flex-wrap gap-2">
				<Button size="sm" variant="outline" data-consent="none" onclick={() => save([])}>{words.decline}</Button>
				<Button size="sm" variant="outline" data-consent="all" onclick={() => save(kinds.map((k) => k.id))}>{words.accept}</Button>
				{#if choose}<Button size="sm" variant="ghost" data-consent="choose" onclick={() => (choosing = true)}>{words.choose}</Button>{/if}
			</div>
			{#if choose}
				<div data-consent-save hidden={!choosing} class="flex flex-wrap gap-2">
					<Button size="sm" data-consent="save" onclick={() => save(kinds.filter((k) => allowed[k.id]).map((k) => k.id))}>{words.save}</Button>
					<Button size="sm" variant="ghost" data-consent="back" onclick={() => (choosing = false)}>{words.back}</Button>
				</div>
			{/if}
		{/if}
	{/snippet}
</Banner>
