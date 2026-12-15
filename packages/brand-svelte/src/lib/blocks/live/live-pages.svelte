<script lang="ts">
  import { livePageLinks, livePageCompositions as compositions, livePageTitles as titles, livePageCarouselTiles as carouselTiles, type LivePageVariant, type LivePageLink } from "@hmziqrs/brand-core/live-pages";
  import { liveTileSnapshot, type LiveTileSnapshot } from "@hmziqrs/brand-core/live";
  import type { LivePagesLabels } from "@hmziqrs/brand-core/props";
  import Container from "$brand/blocks/site/container.svelte";
  import Wordmark from "$brand/components/wordmark.svelte";
  import { brandSite } from "$brand/site.js";
  import Bento from "$brand/components/bento.svelte";
  import BentoTile from "$brand/components/bento-tile.svelte";
  import LiveBentoCard from "$brand/components/live-bento-card.svelte";
  import LiveWidget from "$brand/components/live-widget.svelte";
  import LiveActivity from "$brand/components/live-activity.svelte";
  import LiveNotification from "$brand/components/live-notification.svelte";
  import CodeBlock from "$brand/components/code-block.svelte";
  import { brandkit_live_pages_kit } from "$paraglide/messages/brandkit_live_pages_kit.js";
  import { brandkit_live_pages_live_previews } from "$paraglide/messages/brandkit_live_pages_live_previews.js";
  import { brandkit_live_pages_examples_label } from "$paraglide/messages/brandkit_live_pages_examples_label.js";
  import { brandkit_live_pages_bento_heading } from "$paraglide/messages/brandkit_live_pages_bento_heading.js";
  import { brandkit_live_pages_overview_lede } from "$paraglide/messages/brandkit_live_pages_overview_lede.js";
  import { brandkit_live_pages_detail_lede } from "$paraglide/messages/brandkit_live_pages_detail_lede.js";
  import { brandkit_live_pages_overview_note } from "$paraglide/messages/brandkit_live_pages_overview_note.js";
  import { brandkit_live_pages_detail_note } from "$paraglide/messages/brandkit_live_pages_detail_note.js";
  import { brandkit_live_pages_overview_summary } from "$paraglide/messages/brandkit_live_pages_overview_summary.js";
  import { brandkit_live_pages_detail_summary } from "$paraglide/messages/brandkit_live_pages_detail_summary.js";
  import { brandkit_live_pages_overview_help } from "$paraglide/messages/brandkit_live_pages_overview_help.js";
  import { brandkit_live_pages_detail_help } from "$paraglide/messages/brandkit_live_pages_detail_help.js";
  let { variant = "overview", autoplay = true, links = livePageLinks, wordmark = brandSite().wordmark, labels, ...rest}: { variant?: LivePageVariant; autoplay?: boolean; links?: readonly LivePageLink[]; wordmark?: string; labels?: Partial<LivePagesLabels> } = $props();
  let build = $state.raw(liveTileSnapshot("build"));
  const updateBuild = (snapshot: LiveTileSnapshot) => build = snapshot;
  const widgetSample = `<BentoTile cols={2} rows={2}>\n  {#snippet media()}\n    <LiveWidget kind="sync" class="h-full" />\n  {/snippet}\n</BentoTile>`;
  const carouselSample = `<BentoTile cols={4} rows={2}>\n  {#snippet media()}\n    <LiveBentoCard preset="showcase" class="h-full" />\n  {/snippet}\n</BentoTile>`;
  const sample = $derived(variant === "overview" ? carouselSample : widgetSample);
  const text = $derived({
    kit: labels?.kit ?? brandkit_live_pages_kit(),
    livePreviews: labels?.livePreviews ?? brandkit_live_pages_live_previews(),
    examplesLabel: labels?.examplesLabel ?? brandkit_live_pages_examples_label(),
    bentoHeading: labels?.bentoHeading ?? brandkit_live_pages_bento_heading(),
    overviewLede: labels?.overviewLede ?? brandkit_live_pages_overview_lede(),
    detailLede: labels?.detailLede ?? brandkit_live_pages_detail_lede(),
    overviewNote: labels?.overviewNote ?? brandkit_live_pages_overview_note(),
    detailNote: labels?.detailNote ?? brandkit_live_pages_detail_note(),
    overviewSummary: labels?.overviewSummary ?? brandkit_live_pages_overview_summary(),
    detailSummary: labels?.detailSummary ?? brandkit_live_pages_detail_summary(),
    overviewHelp: labels?.overviewHelp ?? brandkit_live_pages_overview_help(),
    detailHelp: labels?.detailHelp ?? brandkit_live_pages_detail_help(),
  });
</script>

<div class="min-h-screen bg-background text-foreground antialiased" data-slot="live-pages" {...rest}>
  <header data-slot="nav-bar" data-variant="bar" class="border-b bg-background"><Container size="wide" class="flex min-h-16 items-center justify-between gap-4 py-3"><a href={links[0].href} target={links[0].target} class="shrink-0 rounded-control text-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"><Wordmark name={wordmark} /></a><span class="min-w-0 text-end text-sm text-muted-foreground [overflow-wrap:anywhere]">{text.kit}</span></Container></header>
  <main class="flex flex-col gap-8 pt-8 pb-12 md:pt-12">
    <Container size="wide">
      <div class="flex flex-wrap items-end justify-between gap-6"><div class="flex flex-col gap-3"><h1 class="text-title font-medium">{titles[variant]}</h1><p class="max-w-xl text-sm text-muted-foreground">{variant === "overview" ? text.overviewLede : text.detailLede}</p></div><span class="flex items-center gap-2 text-xs text-muted-foreground"><span class="size-2 rounded-full bg-success"></span>{text.livePreviews}</span></div>
      <nav class="mt-8 flex flex-wrap gap-1" aria-label={text.examplesLabel}>{#each links as link (link.value)}<a href={link.href} target={link.target} aria-current={variant === link.value ? "page" : undefined} class="rounded-control px-3 py-2 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground">{link.label}</a>{/each}</nav>
    </Container>
    <Container size="wide">
      <section aria-labelledby="live-example-title"><h2 id="live-example-title" class="sr-only">{text.bentoHeading}</h2>{#if variant === "overview"}<Bento>{#each carouselTiles as tile (tile.preset)}<BentoTile cols={tile.cols} rows={2} class={tile.preset === "materials" ? "md:col-span-2 lg:col-span-3" : undefined}>{#snippet media()}<LiveBentoCard preset={tile.preset} label={tile.label} interval={tile.interval} {autoplay} class="h-full" />{/snippet}</BentoTile>{/each}</Bento>{:else}<Bento>{#each compositions[variant] as tile (tile.kind)}<BentoTile cols={tile.cols} rows={2} class="ring-0">{#snippet media()}{#if tile.wide}<LiveActivity kind={tile.kind} {autoplay} onupdate={tile.kind === "build" ? updateBuild : undefined} group={tile.kind === "build" ? "page-build" : undefined} class="h-full" />{:else}<LiveWidget kind={tile.kind} {autoplay} onupdate={tile.kind === "build" ? updateBuild : undefined} group={tile.kind === "build" ? "page-build" : undefined} class="h-full" />{/if}{/snippet}</BentoTile>{/each}</Bento>{/if}</section>
      {#if variant === "overview"}<p class="mt-6 text-xs text-muted-foreground">{text.overviewNote}</p>{:else}<div class="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><p class="text-xs text-muted-foreground">{text.detailNote}</p><LiveNotification kind="build" snapshot={build} group="page-build" class="w-full sm:w-80" /></div>{/if}
    </Container>
    <Container size="wide"><details class="border-t pt-6"><summary class="cursor-pointer text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{variant === "overview" ? text.overviewSummary : text.detailSummary}</summary><div class="mt-6 grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)]"><p class="text-sm text-muted-foreground">{variant === "overview" ? text.overviewHelp : text.detailHelp}</p><CodeBlock code={sample} lang="text" label="Svelte" copy={false} /></div></details></Container>
  </main>
</div>
