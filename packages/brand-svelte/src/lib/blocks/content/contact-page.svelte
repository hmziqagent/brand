<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { contactPageClasses } from "@hmziqrs/brand-core/contact-page";
	import type { ContactPageProps } from "@hmziqrs/brand-core/props";
	import * as recipes from "@hmziqrs/brand-core/recipes";
	import { platformOf } from "@hmziqrs/brand-core/social";
	import { cn } from "$brand/utils.js";
	import { brandSite } from "$brand/site.js";
	import SitePage from "$brand/blocks/site/site-page.svelte";
	import Prose from "$brand/blocks/site/prose.svelte";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import CopyButton from "$brand/components/copy-button.svelte";
	import IconTile from "$brand/components/icon-tile.svelte";
	import SocialIcon from "$brand/components/social-icon.svelte";

	let {
		data,
		after,
		class: className,
		...rest
	}: ContactPageProps &
		Omit<HTMLAttributes<HTMLElement>, keyof ContactPageProps | "class" | "title"> & {
			class?: string;
			after?: Snippet;
		} = $props();

	const site = brandSite();
	const c = contactPageClasses;
	const isExternal = (href: string, explicit?: boolean) =>
		explicit ?? (/^https?:\/\//i.test(href) && site.isExternal(href));
	const channelPlatform = (name: string, platform?: (typeof data.channels)[number]["platform"]) =>
		platform ?? platformOf(name) ?? "link";
</script>

<SitePage title={data.title} accent={data.accent} class={className} {after} {...rest}>
	<div data-slot="contact-page" class={c.body}>
		{#if data.paragraphs.length > 0}
			<Prose size="page">
				{#each data.paragraphs as paragraph, i (i)}
					<p>{paragraph}</p>
				{/each}
			</Prose>
		{/if}

		{#if data.channels.length > 0}
			<ul class={c.grid}>
				{#each data.channels as channel (channel.href)}
					{@const tab = isExternal(channel.href, channel.external)}
					{@const platform = channelPlatform(channel.name, channel.platform)}
					<li class={cn(c.card, channel.primary ? c.cardPrimary : c.cardDefault)}>
						<span class={c.cardTop}>
							<IconTile class={c.tile}>
								<SocialIcon {platform} />
							</IconTile>
							<span class={channel.primary ? c.openPrimary : c.open}>
								{channel.openLabel ?? "Open"}
								{#if tab}<ArrowUpRight class="size-4" aria-hidden="true" />{/if}
							</span>
						</span>
						<div class={c.cardBottom}>
							<div class={c.cardMeta}>
								<a
									href={channel.href}
									target={tab ? "_blank" : undefined}
									rel={tab ? "noopener noreferrer" : undefined}
									class={c.cardLink}
								>
									{channel.name}
									{#if tab}<span class="sr-only"> (opens in a new tab)</span>{/if}
								</a>
								<span class={channel.primary ? c.valuePrimary : c.valueDefault}>
									{channel.value}
								</span>
							</div>
							{#if channel.copyText}
								<CopyButton text={channel.copyText} label={channel.copyLabel ?? "Copy"} class="relative z-10" />
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}

		{#if data.elsewhere && data.elsewhere.length > 0}
			<section aria-labelledby="contact-elsewhere" class={c.elsewhere}>
				<h2 id="contact-elsewhere" class={recipes.type.label}>
					{data.elsewhereHeading ?? "Elsewhere"}
				</h2>
				<div class={c.elsewhereList}>
					{#each data.elsewhere as item (item.href)}
						<ButtonLink
							href={item.href}
							variant="outline"
							size="sm"
							target="_blank"
							rel="noopener noreferrer"
						>
							{#if item.platform}<SocialIcon platform={item.platform} />{/if}
							{item.label}
							{#if !item.platform}<ArrowUpRight class="size-4" aria-hidden="true" />{/if}
						</ButtonLink>
					{/each}
				</div>
			</section>
		{/if}
	</div>
</SitePage>
