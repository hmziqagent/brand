<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import { onMount, untrack } from "svelte";
	import ArrowDownToLine from "@lucide/svelte/icons/arrow-down-to-line";
	import type { DownloadPageProps } from "@hmziqrs/brand-core/props";
	import type { ReleaseChannel, ReleaseInstaller } from "@hmziqrs/brand-core/data";
	import { formatDate } from "@hmziqrs/brand-core/format";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandLocale } from "$brand/i18n.js";
	import { pickAsset } from "@hmziqrs/brand-core/download";
	import { brandkit_kit_download_all_versions } from "$paraglide/messages/brandkit_kit_download_all_versions.js";
	import { brandkit_kit_download_assets_label } from "$paraglide/messages/brandkit_kit_download_assets_label.js";
	import { brandkit_kit_download_download } from "$paraglide/messages/brandkit_kit_download_download.js";
	import { brandkit_kit_download_latest } from "$paraglide/messages/brandkit_kit_download_latest.js";
	import { brandkit_kit_download_other_platforms } from "$paraglide/messages/brandkit_kit_download_other_platforms.js";
	import { brandkit_kit_download_size } from "$paraglide/messages/brandkit_kit_download_size.js";
	import { brandkit_kit_download_stable } from "$paraglide/messages/brandkit_kit_download_stable.js";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import ListRow from "$brand/components/list-row.svelte";
	import Segmented from "$brand/components/segmented.svelte";
	import Tag from "$brand/components/tag.svelte";

	let {
		title,
		accent,
		lede,
		channels,
		detected: detectedProp,
		labels,
		cta,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & DownloadPageProps & { class?: string; cta?: Snippet<[ReleaseInstaller]> } = $props();

	const stableLabel = $derived(labels?.stable ?? brandkit_kit_download_stable());
	const latestLabel = $derived(labels?.latest ?? brandkit_kit_download_latest());
	const downloadLabel = $derived(labels?.download ?? brandkit_kit_download_download());
	const assetsLabel = $derived(labels?.assetsLabel ?? brandkit_kit_download_assets_label());
	const sizeLabel = $derived(labels?.size ?? brandkit_kit_download_size());
	const otherPlatformsLabel = $derived(labels?.otherPlatforms ?? brandkit_kit_download_other_platforms());
	const allVersionsLabel = $derived(labels?.allVersions ?? brandkit_kit_download_all_versions());
	const channelLabel = (channel: ReleaseChannel) => (channel.id === "stable" ? stableLabel : channel.id === "latest" ? latestLabel : channel.version);
	const external = (url: string) => /^https?:\/\//i.test(url);
	const assetMeta = (asset: ReleaseInstaller) => [asset.target, asset.sign, `${sizeLabel}: ${asset.size}`].filter(Boolean).join(" · ");

	let channelId = $state(untrack(() => channels[0]?.id ?? ""));
	let sniffed = $state<ReleaseInstaller | undefined>(undefined);
	const active = $derived(channels.find((c) => c.id === channelId) ?? channels[0]);
	const detectedAsset = $derived(detectedProp ?? sniffed);
	const isDetected = (asset: ReleaseInstaller) => Boolean(detectedAsset && asset.file === detectedAsset.file && asset.target === detectedAsset.target);
	const remaining = $derived(active ? active.assets.filter((asset) => !isDetected(asset)) : []);
	const heading = $derived(active && active.assets.some(isDetected) ? otherPlatformsLabel : assetsLabel);

	function hintFromUserAgent(ua: string): { platform?: string; arch?: string } {
		const platform = /macintosh|mac os/i.test(ua) ? "macOS" : /windows/i.test(ua) ? "Windows" : /linux/i.test(ua) ? "Linux" : undefined;
		const arch = /arm64|aarch64/i.test(ua) ? "arm64" : /x86_64|win64|amd64/i.test(ua) ? "x64" : /i386|i686/i.test(ua) ? "x86" : undefined;
		return { platform, arch };
	}

	onMount(async () => {
		if (detectedProp) return;
		let hint = hintFromUserAgent(navigator.userAgent);
		try {
			const nav = navigator as Navigator & { userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<{ platform?: string; architecture?: string }> } };
			const high = nav.userAgentData?.getHighEntropyValues ? await nav.userAgentData.getHighEntropyValues(["platform", "architecture"]) : undefined;
			if (high?.platform || high?.architecture) hint = { platform: high.platform ?? hint.platform, arch: high.architecture ?? hint.arch };
		} catch {
			hint = hintFromUserAgent(navigator.userAgent);
		}
		sniffed = pickAsset(channels.flatMap((c) => c.assets), hint);
	});
</script>

<div {...rest} data-slot="download-page" class={cn("flex min-w-0 flex-col gap-8", className)}>
	<PageIntro {title} {accent} {lede} />
	{#if detectedAsset}
		{#if cta}
			{@render cta(detectedAsset)}
		{:else}
			<div data-detected-panel class="flex flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10">
				<p class="min-w-0 truncate font-mono text-sm text-foreground" dir="ltr">{detectedAsset.label ?? detectedAsset.file}</p>
				<p class="text-sm text-muted-foreground" dir="ltr">{assetMeta(detectedAsset)}</p>
				<div>
					<ButtonLink href={detectedAsset.href ?? "#"} target={detectedAsset.href && external(detectedAsset.href) ? "_blank" : undefined} rel={detectedAsset.href && external(detectedAsset.href) ? "noopener noreferrer" : undefined}>
						<ArrowDownToLine class="lucide" data-icon="inline-start" />{downloadLabel}
					</ButtonLink>
				</div>
			</div>
		{/if}
	{/if}
	<Segmented label={assetsLabel} value={active?.id ?? ""} onvaluechange={(v) => (channelId = v)} options={channels.map((channel) => ({ value: channel.id, label: channelLabel(channel) }))} />
	{#if active}
		<div data-channel-panel={active.id} class="flex flex-col gap-4">
			<div class="flex flex-wrap items-center gap-3">
				<h2 class={type.section}>{heading}</h2>
				<Tag tone="brand">{active.version}</Tag>
				{#if active.date}<span class="text-sm text-muted-foreground">{formatDate(active.date, { locale: brandLocale() })}</span>{/if}
				{#if active.notesHref}<ButtonLink href={active.notesHref} variant="ghost" size="sm" class="ms-auto">{allVersionsLabel}</ButtonLink>{/if}
			</div>
			<div class="flex flex-col divide-y rounded-card border">
				{#each remaining as asset (asset.file + asset.target)}
					<ListRow as="span" class="px-4 py-3">
						{#snippet title()}<span class="font-mono text-sm [overflow-wrap:anywhere]">{asset.label ?? asset.file}</span>{/snippet}
						{#snippet meta()}<span class="text-sm text-muted-foreground" dir="ltr">{assetMeta(asset)}</span>{/snippet}
						{#snippet actions()}{#if asset.href}<ButtonLink href={asset.href} size="sm" target={external(asset.href) ? "_blank" : undefined} rel={external(asset.href) ? "noopener noreferrer" : undefined}>{downloadLabel}</ButtonLink>{/if}{/snippet}
					</ListRow>
				{/each}
			</div>
		</div>
	{/if}
</div>