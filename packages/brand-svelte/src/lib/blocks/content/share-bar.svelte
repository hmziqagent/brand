<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { canShare, shareHref, shareOrder, socialIcon, socialLabel, socialPlatforms } from "@hmziqrs/brand-core/social";
	import { focusRing, type } from "@hmziqrs/brand-core/recipes";
	import { brandSite } from "$brand/site.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_share_label } from "$paraglide/messages/brandkit_kit_share_label.js";
	import { brandkit_kit_share_more } from "$paraglide/messages/brandkit_kit_share_more.js";
	import { brandkit_kit_share_copy } from "$paraglide/messages/brandkit_kit_share_copy.js";
	import { brandkit_kit_share_on } from "$paraglide/messages/brandkit_kit_share_on.js";
	import { brandkit_kit_share_sentence } from "$paraglide/messages/brandkit_kit_share_sentence.js";
	import { cn } from "$brand/brand-utils.js";
	import LinkBar from "$brand/blocks/site/link-bar.svelte";
	import CopyButton from "$brand/components/copy-button.svelte";
	import SocialIcon from "$brand/components/social-icon.svelte";
	import type { ShareBarProps } from "@hmziqrs/brand-core/props";

	const locale = brandLocale();

	let {
		url,
		title,
		variant = "bar",
		hover = "text",
		label: labelProp,
		via = brandSite().handle("x"),
		more: moreProp,
		labels,
		networks: platforms = shareOrder,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ShareBarProps & { class?: string } = $props();

	const label = $derived(labelProp ?? labels?.label ?? brandkit_kit_share_label());
	const more = $derived(moreProp ?? labels?.more ?? brandkit_kit_share_more());
	const copyLabel = $derived(labels?.copy ?? brandkit_kit_share_copy());
	const sentenceLabel = $derived(labels?.sentence ?? brandkit_kit_share_sentence());
	const onLabel = $derived(labels?.on ?? ((name: string) => brandkit_kit_share_on({ name })));
	const networks = $derived(
		platforms.filter(canShare).map((platform) => ({
			platform,
			name: socialLabel(platform),
			on: onLabel(socialLabel(platform)),
			written: socialIcon(platform).kind === "name",
			href: shareHref(platform, { url, title, via }),
			tone: socialPlatforms[platform].tone,
		})),
	);
	const sentence = $derived.by(() => {
		let index = 0;
		return new Intl.ListFormat(locale, { type: "disjunction", style: "long" })
			.formatToParts(networks.map((n) => n.name))
			.map((part) => (part.type === "element" ? { network: networks[index++], text: "" } : { network: undefined, text: part.value }));
	});

	const hoverClasses: Record<string, string> = {
		text: "hover:text-foreground",
		blue: "hover:text-blue",
		orange: "hover:text-orange-ink",
		red: "hover:text-red",
		teal: "hover:text-teal",
	};
	const hoverClass = (tone: string | undefined) => hoverClasses[hover === "brand" && tone && hoverClasses[tone] ? tone : "text"];
	const round = (written: boolean) =>
		cn(
			"inline-flex h-9 items-center justify-center rounded-full border text-foreground no-underline transition-colors hover:border-foreground/45 motion-reduce:transition-none",
			focusRing,
			written ? "px-4 text-sm font-medium" : "w-9",
		);
</script>

{#if variant === "bar"}
	<div {...rest} data-slot="share-bar" data-variant={variant} class={cn("flex flex-col gap-4 border-t pt-6", className)}>
		<p class={type.label}>{label}</p>
		<LinkBar {url} />
		<div class="flex flex-wrap items-center gap-2">
			<span class={cn("me-2", type.small)}>{more}</span>
			{#each networks as n (n.platform)}
				<a href={n.href} target="_blank" rel="noopener noreferrer" aria-label={n.on} title={n.on} class={cn(round(n.written), hoverClass(n.tone))}>
					<SocialIcon platform={n.platform} class={n.written ? "text-sm" : undefined} />
				</a>
			{/each}
		</div>
	</div>
{:else if variant === "tiles"}
	<div {...rest} data-slot="share-bar" data-variant={variant} aria-label={label} class={cn("flex flex-wrap items-center gap-2", className)}>
		<CopyButton text={url} label={copyLabel} />
		{#each networks as n (n.platform)}
			<a
				href={n.href}
				target="_blank"
				rel="noopener noreferrer"
				class={cn(
					"inline-flex h-10 items-center gap-2 rounded-button border px-4 text-sm font-medium text-muted-foreground no-underline transition-colors hover:border-foreground/45 motion-reduce:transition-none",
					focusRing,
					hoverClass(n.tone),
				)}
			>
				{#if !n.written}<SocialIcon platform={n.platform} />{/if}
				{n.name}
			</a>
		{/each}
	</div>
{:else if variant === "rings"}
	<div {...rest} data-slot="share-bar" data-variant={variant} aria-label={label} class={cn("flex flex-wrap items-center gap-2", className)}>
		{#each networks as n (n.platform)}
			<a href={n.href} target="_blank" rel="noopener noreferrer" aria-label={n.on} title={n.on} class={cn(round(n.written), hoverClass(n.tone))}>
				<SocialIcon platform={n.platform} class={n.written ? "text-sm" : undefined} />
			</a>
		{/each}
	</div>
{:else}
	<p {...rest} data-slot="share-bar" data-variant={variant} class={cn("text-sm", className)}>
		{sentenceLabel}
		{#each sentence as part, i (i)}
			{#if part.network}<a href={part.network.href} target="_blank" rel="noopener noreferrer" class={cn("rounded-control font-medium text-brand-ink underline underline-offset-3 transition-colors motion-reduce:transition-none", focusRing, hoverClass(part.network.tone))}>{part.network.name}</a>{:else}{part.text}{/if}
		{/each}
		.
	</p>
{/if}
