<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { NewsletterBandProps } from "@hmziqrs/brand-core/props";
	import type { Link } from "@hmziqrs/brand-core/vocabulary";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_newsletter_rss } from "$paraglide/messages/brandkit_kit_newsletter_rss.js";
	import { brandkit_kit_newsletter_submit } from "$paraglide/messages/brandkit_kit_newsletter_submit.js";
	import { brandkit_kit_newsletter_title } from "$paraglide/messages/brandkit_kit_newsletter_title.js";
	import SectionBlock from "$brand/blocks/site/section-block.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import NewsletterForm from "$brand/components/newsletter-form.svelte";

	const site = brandSite();

	let {
		title: titleProp,
		lede: ledeProp,
		labels,
		id,
		form = false,
		newsletter: newsletterProp,
		subscribe: subscribeProp,
		rss: rssProp,
		actions,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & NewsletterBandProps & {
		actions?: Snippet;
		class?: string;
	} = $props();

	const uid = $props.id();
	const newsletter = $derived(newsletterProp ?? site.newsletter);
	const lede = $derived(ledeProp ?? newsletter?.note);
	const rssPath = $derived(newsletter?.rss ?? site.feeds.rss);
	const title = $derived(titleProp ?? labels?.title ?? brandkit_kit_newsletter_title());
	const subscribeLabel = $derived(labels?.subscribe ?? brandkit_kit_newsletter_submit());
	const rssLabel = $derived(labels?.rss ?? brandkit_kit_newsletter_rss());
	const subscribe = $derived(subscribeProp ?? (newsletter?.page ? { label: subscribeLabel, href: site.link(newsletter.page) } : form ? { label: subscribeLabel, href: site.link("/newsletter") } : false));
	const rss = $derived(rssProp ?? (rssPath ? { label: rssLabel, href: site.link(rssPath) } : false));
	const showForm = $derived(form && Boolean(newsletter));
	const external = (link: Link) => link.external ?? site.isExternal(link.href);
	const headId = $derived(`${id ?? uid}-title`);
</script>

<SectionBlock band="brand" {...rest} {id} data-slot="newsletter-band" aria-labelledby={headId} class={className}>
	<div class="flex max-w-[46rem] flex-col gap-6">
		<h2 id={headId} class={type.band}>{title}</h2>
		{#if lede}<p class={type.lede}>{lede}</p>{/if}
		{#if showForm}<NewsletterForm variant="inline" />{/if}
		{#if actions || (!showForm && subscribe) || rss}
			<div class="flex flex-wrap gap-3 pt-2">
				{#if actions}
					{@render actions()}
				{:else}
					{#if !showForm && subscribe}
						<ButtonLink href={subscribe.href} size="lg" target={external(subscribe) ? "_blank" : undefined} rel={external(subscribe) ? "noopener noreferrer" : undefined}>
							{subscribe.label}
						</ButtonLink>
					{/if}
					{#if rss}
						<ButtonLink href={rss.href} size="lg" variant="outline" target={external(rss) ? "_blank" : undefined} rel={external(rss) ? "noopener noreferrer" : undefined}>
							{rss.label}
						</ButtonLink>
					{/if}
				{/if}
			</div>
		{/if}
	</div>
</SectionBlock>
