<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { SiteFooterProps } from "@hmziqrs/brand-core/props";
	import type { Newsletter, Social } from "@hmziqrs/brand-core/vocabulary";
	import { focusRing, signatureSize, type as typeRole } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { SIGNATURE_CLASS } from "@hmziqrs/brand-core/logo";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_footer_follow_rss } from "$paraglide/messages/brandkit_kit_footer_follow_rss.js";
	import { footerLink, linkSegments } from "./footer-ui.js";
	import NewsletterForm from "./newsletter-form.svelte";
	import Container from "$brand/blocks/site/container.svelte";
	import DiagonalHatch from "./diagonal-hatch.svelte";
	import FooterShell from "./footer-shell.svelte";
	import FooterBrand from "./footer-brand.svelte";
	import FooterColumns from "./footer-columns.svelte";
	import FooterSocials from "./footer-socials.svelte";
	import Wordmark from "./wordmark.svelte";

	const config = brandSite();

	type Props = Omit<SiteFooterProps, "legal"> &
		Omit<HTMLAttributes<HTMLElement>, "children" | "class" | keyof SiteFooterProps> & {
			stage?: Snippet;
			intro?: Snippet;
			legal?: string | Snippet;
			legalAfter?: Snippet;
			end?: Snippet;
			class?: string;
		};

	let {
		variant = config.footer.variant,
		wordmark: wordmarkProp,
		site: siteAlias,
		lede: ledeProp,
		tagline: taglineProp,
		columns: columnsProp,
		newsletter: newsletterProp,
		note: noteProp,
		rss: rssProp,
		maker: makerProp,
		socials: socialsProp,
		family: familyProp,
		more,
		credit = true,
		signature = config.signature,
		edit,
		href = config.link("/"),
		legal: legalProp = config.legal,
		github,
		x,
		size = "wide",
		stage: stageProp,
		intro: introProp,
		legalAfter: legalAfterProp,
		end: endProp,
		labels,
		class: className,
		...rest
	}: Props = $props();

	const wordmark = $derived(wordmarkProp ?? siteAlias ?? config.wordmark);
	const maker = $derived(makerProp === false ? undefined : (makerProp ?? config.maker));
	const lede = $derived(ledeProp ?? taglineProp ?? config.tagline);
	const family = $derived(familyProp ?? more ?? true);
	const columnList = $derived(
		columnsProp ??
			config.footer.columns.map((col) => ({
				...col,
				links: col.links.map((l) => ({ ...l, href: config.link(l.href), external: l.external ?? config.isExternal(l.href) })),
			})),
	);
	const fromConfig = $derived(
		config.newsletter ? { ...config.newsletter, action: config.link(config.newsletter.action), page: config.newsletter.page ? config.link(config.newsletter.page) : undefined } : undefined,
	);
	const news = $derived(
		newsletterProp === false || newsletterProp === undefined ? undefined : newsletterProp === true ? (fromConfig ?? ({ action: config.link("/newsletter"), method: "get", mode: "form" } satisfies Newsletter as Newsletter)) : newsletterProp,
	);
	const form = $derived(news && (news.page ? ({ action: news.page, method: "get", mode: "form" } satisfies Newsletter as Newsletter) : news));
	const legacy: Social[] = $derived([...(github ? [{ platform: "github" as const, href: github }] : []), ...(x ? [{ platform: "x" as const, href: x }] : [])]);
	const socials: readonly Social[] = $derived(
		socialsProp ?? (legacy.length ? legacy : config.socials.map((s) => ({ ...s, href: config.link(s.href) }))),
	);
	const note = $derived(noteProp ?? news?.note);
	const feedRss = $derived(config.feeds.rss ? config.link(config.feeds.rss) : undefined);
	const rssInLinks = $derived(
		Boolean(feedRss && (socials.some((s) => s.platform === "rss") || columnList.some((c) => c.links.some((l) => l.href === feedRss)))),
	);
	const rss = $derived(rssProp === false ? undefined : (rssProp ?? news?.rss ?? (rssInLinks ? undefined : feedRss)));
	const followSegments = $derived(
		labels?.followRss ? [{ text: labels.followRss, link: true }] : linkSegments(brandkit_kit_footer_follow_rss.parts()),
	);

	const calm = $derived(variant === "calm");
	const full = $derived(calm || variant === "columns");
	const quiet = cn("text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none rounded-control", focusRing);
</script>

{#snippet stageContent()}
	{#if stageProp}{@render stageProp()}{:else}<DiagonalHatch class="-z-10 opacity-35" />{/if}
{/snippet}

<FooterShell
	data-slot="site-footer"
	data-variant={variant}
	data-pointer-host={stageProp || calm ? "" : undefined}
	family={full && family ? { site: siteAlias } : false}
	{size}
	{credit}
	stage={stageProp || calm ? stageContent : undefined}
	class={className}
	{...rest}
>
	{#snippet brand()}
		<FooterBrand site={wordmark} maker={calm ? maker : undefined} {href} />
		{#if full && lede}<p class={cn(typeRole.body, "text-sm text-muted-foreground")}>{lede}</p>{/if}
		{#if full && form}<NewsletterForm config={form} variant="inline" uid={`${config.id}-footer-newsletter`} />{/if}
		{#if full && form && (note || rss)}
			<p class="text-sm text-muted-foreground">
				{note}
				{#if rss}{note ? " " : ""}{#each followSegments as s, i (i)}{#if s.link}<a href={rss} class={cn(footerLink, "decoration-foreground/40")}>{s.text}</a>{:else}{s.text}{/if}{/each}{/if}
			</p>
		{/if}
		{#if full}{@render introProp?.()}{/if}
	{/snippet}
	{#snippet columns()}
		{#if variant === "simple" && columnList.length > 0}
			<ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
				{#each columnList.flatMap((c) => c.links).slice(0, 6) as l, i (i)}
					<li><a href={l.href} class={quiet}>{l.label}</a></li>
				{/each}
			</ul>
		{:else if full && columnList.length > 0}
			<FooterColumns columns={columnList} />
		{/if}
	{/snippet}
	{#snippet legal()}{#if typeof legalProp === "string"}{legalProp}{:else if legalProp}{@render legalProp()}{/if}{/snippet}
	{#snippet legalAfter()}{@render legalAfterProp?.()}{/snippet}
	{#snippet end()}
		<FooterSocials {socials} />
		{#if edit}<a href={edit.href} class={footerLink}>{edit.label}</a>{/if}
		{@render endProp?.()}
	{/snippet}
	{#if full && signature}
		<Container {size}>
			<div class="@container overflow-hidden border-t border-border pt-12">
				<Wordmark name={signature} class={SIGNATURE_CLASS} style={{ fontSize: signatureSize(signature) }} />
			</div>
		</Container>
	{/if}
</FooterShell>
