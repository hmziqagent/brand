<script lang="ts">
	import type { SiteHeadProps } from "@hmziqrs/brand-core/props";
	import type { SiteHeadImage } from "@hmziqrs/brand-core/data";
	import { feedList, headTags, imageType, themeColors, type HeadImage } from "@hmziqrs/brand-core/head";
	import paletteCss from "@hmziqrs/brand-core/palette.css?raw";
	import systemCss from "@hmziqrs/brand-core/system.css?raw";
	import { brandSite } from "$brand/site.js";
	import { brandLocale } from "$brand/i18n.js";
	import ThemeInit from "../../components/theme-init.svelte";

	let {
		title,
		image,
		xImage,
		theme = true,
		palette,
		icons = true,
		canonical,
		url,
		pathname,
		base = "/",
		site: siteAlias,
		...page
	}: SiteHeadProps = $props();

	const themeCss = $derived(`${palette ?? paletteCss}\n${systemCss}`);
	const config = brandSite();
	const authorX = config.author?.socials?.find((s) => s.platform === "x");
	const creator = authorX ? (authorX.handle ?? authorX.href) : undefined;
	const xHandle = config.handle("x");

	const mime = (format: string | undefined) => (format ? `image/${format === "jpg" ? "jpeg" : format}` : undefined);

	function headImage(input: SiteHeadImage | string | false | undefined, alt: string): HeadImage | false | undefined {
		if (input === undefined || input === false) return input === false ? false : undefined;
		if (typeof input === "string") return { src: input, width: 1200, height: 630, alt };
		const src = input.src;
		if (typeof src === "string") {
			const sized = input as { width?: number; height?: number; type?: string };
			return { src, width: sized.width ?? 1200, height: sized.height ?? 630, alt: input.alt, type: sized.type ?? imageType(src) };
		}
		return { src: src.src, width: input.width ?? src.width, height: input.height ?? src.height, alt: input.alt, type: mime(src.format) ?? imageType(src.src) };
	}

	const pathFromUrl = (raw: string | undefined) => {
		if (!raw) return undefined;
		try {
			return new URL(raw).pathname;
		} catch {
			return undefined;
		}
	};

	const located = $derived(pathname !== undefined || canonical !== undefined || url !== undefined);
	const pageTitle = $derived(title ?? config.name);
	const ogLocale = $derived(brandLocale() === "en" ? config.locale : brandLocale());
	const entry = $derived(siteAlias ? config.family.sites.find((f) => f.id === siteAlias) : undefined);
	const head = $derived(
		headTags(
			{ ...page, title: pageTitle, canonical: canonical ?? url ?? (located ? undefined : false), image: headImage(image, pageTitle), xImage: headImage(xImage, pageTitle) },
			{
				name: entry?.name ?? config.name,
				description: config.description,
				locale: ogLocale,
				twitter: xHandle || creator ? { site: xHandle, creator } : undefined,
				og: config.og,
				feeds: feedList(config.feeds),
				sitemap: config.sitemap === false ? false : typeof config.sitemap === "string" ? config.sitemap : "/sitemap.xml",
			},
			{
				origin: config.url,
				base,
				pathname: pathname ?? pathFromUrl(url) ?? "/",
				colors: themeColors(themeCss),
				icons: icons ? { light: false } : false,
			},
		),
	);
	const tags = $derived(located ? head.tags : head.tags.filter((t) => t.attrs.property !== "og:url"));
</script>

{#if theme}<ThemeInit />{/if}
<svelte:head>
	<title>{head.title}</title>
	{#each tags as item, i (i)}
		<svelte:element this={item.tag} {...item.attrs} />
	{/each}
	{#each head.jsonLd as json}
		{@html `<script type="application/ld+json">${json}<\/script>`}
	{/each}
</svelte:head>
