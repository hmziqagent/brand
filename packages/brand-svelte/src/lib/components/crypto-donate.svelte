<script lang="ts">
import { container } from "@hmziqrs/brand-core/recipes";
	import type { HTMLAttributes } from "svelte/elements";
	import { untrack } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_donate_coin_picker } from "$paraglide/messages/brandkit_donate_coin_picker.js";
	import { brandkit_donate_intro } from "$paraglide/messages/brandkit_donate_intro.js";
	import { brandkit_donate_no_match } from "$paraglide/messages/brandkit_donate_no_match.js";
	import { brandkit_donate_picker_empty } from "$paraglide/messages/brandkit_donate_picker_empty.js";
	import { brandkit_donate_picker_placeholder } from "$paraglide/messages/brandkit_donate_picker_placeholder.js";
	import { brandkit_donate_qr_label } from "$paraglide/messages/brandkit_donate_qr_label.js";
	import { brandkit_donate_search_label } from "$paraglide/messages/brandkit_donate_search_label.js";
	import { brandkit_donate_title } from "$paraglide/messages/brandkit_donate_title.js";
	import ChevronDown from "@lucide/svelte/icons/chevron-down";
	import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
	import type { Snippet } from "svelte";
	import BrandIcon from "./brand-icon.svelte";
	import Marker from "./marker.svelte";
	import * as Command from "$brand/ui/command/index.js";
	import * as Popover from "$brand/ui/popover/index.js";
	import type { CryptoDonateProps } from "@hmziqrs/brand-core/props";
	import { DonateState } from "./crypto-donate.svelte.js";
	import DonateAddress from "./donate/donate-address.svelte";
	import DonateChains from "./donate/donate-chains.svelte";
	import DonateCoins from "./donate/donate-coins.svelte";
	import DonateQr from "./donate/donate-qr.svelte";
	import DonateRings from "./donate/donate-rings.svelte";
	import DonateText from "./donate/donate-text.svelte";
	import DonateSearch from "./donate/donate-search.svelte";
	import DonateWallet from "./donate/donate-wallet.svelte";

	let {
		options,
		variant = "panel",
		coin,
		chain,
		title,
		intro,
		note,
		labels,
		onPick,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> &
		Omit<CryptoDonateProps, "note"> & {
			note?: Snippet | string;
			onPick?: (coin: string, chain: string) => void;
			class?: string;
		} = $props();

	const s = untrack(() => new DonateState(options, coin, chain));
	let picker = $state(false);
	let rowsOpen = $state(true);

	const t = $derived({
		title: labels?.title ?? brandkit_donate_title(),
		intro: labels?.intro ?? brandkit_donate_intro(),
		coinPicker: (name: string) => labels?.coinPicker?.(name) ?? brandkit_donate_coin_picker({ name }),
		pickerPlaceholder: labels?.pickerPlaceholder ?? brandkit_donate_picker_placeholder(),
		pickerSearchLabel: labels?.pickerSearchLabel ?? brandkit_donate_search_label(),
		pickerEmpty: labels?.pickerEmpty ?? brandkit_donate_picker_empty(),
		noMatch: (query: string) => labels?.noMatch?.(query) ?? brandkit_donate_no_match({ query }),
		qrLabel: (ticker: string, chainName: string) => labels?.qrLabel?.(ticker, chainName) ?? brandkit_donate_qr_label({ ticker, chain: chainName }),
	});

	$effect(() => {
		onPick?.(s.coin.id, s.route.chain.id);
	});

	const qrText = $derived(t.qrLabel(s.coin.ticker, s.route.chain.name));
	const searchLabels = $derived({ placeholder: labels?.searchPlaceholder, label: labels?.searchLabel });
	const coinLabels = $derived({ group: labels?.coinGroup, chainCount: labels?.chainCount, noMatch: labels?.noMatch });
	const chainLabels = $derived({ group: labels?.chainGroup, prompt: labels?.chainsPrompt });
	const addressLabels = $derived({ addressLabel: labels?.addressLabel, copyAddress: labels?.copyAddress, tokenContract: labels?.tokenContract, warning: labels?.warning });
	const walletLabels = $derived({ ...labels, group: labels?.walletGroup });
	const QUERY = "\uE000";
	const noMatch = $derived(t.noMatch(QUERY).split(QUERY));
</script>

{#snippet head(big = false)}
	<h3 class={cn("font-medium", big ? "text-title" : "text-section")}>{title ?? t.title}</h3>
	<p class={cn("mt-3 max-w-[34rem] text-foreground/85", big ? "text-lg" : "text-base")}>{intro ?? t.intro}</p>
{/snippet}

{#snippet noteLine()}
	{#if note}
		<p class="flex items-center gap-2 text-sm text-foreground/80">
			<Marker class="text-brand-ink" />
			<span>{#if typeof note === "string"}{note}{:else}{@render note()}{/if}</span>
		</p>
	{/if}
{/snippet}

{#if variant === "panel"}
	<section {...rest} data-slot="crypto-donate" data-variant="panel" class={cn("grid min-w-0 overflow-hidden rounded-card ring-1 ring-foreground/10 md:grid-cols-[minmax(0,1fr)_21rem]", className)}>
		<div class="flex min-w-0 flex-col gap-8 p-6 sm:p-8">
			<div>{@render head()}</div>
			<div class="flex flex-col gap-3">
				<DonateSearch labels={searchLabels} bind:value={s.query} />
				<DonateCoins labels={coinLabels} state={s} />
			</div>
			<DonateChains labels={chainLabels} state={s} />
			<DonateWallet labels={walletLabels} coin={s.coin} route={s.route} class="border-t pt-6" />
			<div class="mt-auto">{@render noteLine()}</div>
		</div>
		<div class="band-brand relative isolate flex min-w-0 flex-col gap-6 overflow-hidden p-6 sm:p-8">
			<DonateRings seed={`donate ${s.coin.id} ${s.route.chain.id}`} color="var(--on-brand)" class="-z-10 w-3/4 opacity-60" />
			<p class="flex items-center gap-2 text-sm font-medium"><BrandIcon icon={s.coin.icon} /><DonateText text={`${s.coin.ticker} · ${s.route.chain.name}`} /></p>
			<DonateQr value={s.route.uri} icon={s.coin.icon} label={qrText} paper="var(--brand)" class="w-44 self-center" />
			<DonateAddress labels={addressLabels} coin={s.coin} route={s.route} />
		</div>
	</section>
{:else if variant === "compact"}
	<section data-slot="crypto-donate" data-variant="compact" class={cn("flex w-full max-w-[24rem] min-w-0 flex-col gap-6 rounded-card p-6 ring-1 ring-foreground/10", className)} {...rest}>
		<div>
			<h3 class="text-xl font-medium">{title ?? t.title}</h3>
		</div>
		<Popover.Root bind:open={picker}>
			<Popover.Trigger
				class="flex h-12 w-full items-center gap-3 rounded-card px-2 pe-3 text-start ring-1 ring-foreground/10 transition-shadow outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none"
				aria-label={t.coinPicker(s.coin.name)}
			>
				<span class="grid size-8 shrink-0 place-items-center rounded-card-inner border"><BrandIcon icon={s.coin.icon} /></span>
				<span class="min-w-0 flex-1 truncate text-sm font-medium">{s.coin.name} <span class="font-mono text-xs font-normal text-muted-foreground">{s.coin.ticker}</span></span>
				<ChevronsUpDown class="lucide size-4 text-muted-foreground" />
			</Popover.Trigger>
			<Popover.Content align="start" class="w-(--bits-popover-anchor-width) p-0">
				<Command.Root>
					<Command.Input placeholder={t.pickerPlaceholder} aria-label={t.pickerSearchLabel} />
					<Command.List>
						<Command.Empty>{t.pickerEmpty}</Command.Empty>
						<Command.Group>
							{#each s.options as c (c.id)}
								<Command.Item
									value={c.id}
									keywords={[c.name, c.ticker, ...c.routes.map((r) => r.chain.name)]}
									data-checked={c.id === s.coin.id}
									onSelect={() => {
										s.pick(c.id);
										picker = false;
									}}
								>
									<BrandIcon icon={c.icon} />
									<span>{c.name}</span>
									<span class="font-mono text-xs text-muted-foreground">{c.ticker}</span>
								</Command.Item>
							{/each}
						</Command.Group>
					</Command.List>
				</Command.Root>
			</Popover.Content>
		</Popover.Root>
		<DonateChains labels={chainLabels} state={s} />
		<DonateQr value={s.route.uri} icon={s.coin.icon} label={qrText} class="w-44 self-center" />
		<DonateAddress labels={addressLabels} coin={s.coin} route={s.route} />
		<DonateWallet labels={walletLabels} coin={s.coin} route={s.route} class="border-t pt-6" />
		{@render noteLine()}
	</section>
{:else if variant === "rows"}
	<section data-slot="crypto-donate" data-variant="rows" class={cn("flex min-w-0 flex-col gap-8", className)} {...rest}>
		<div>{@render head()}</div>
		<DonateSearch labels={searchLabels} bind:value={s.query} class="max-w-[28rem]" />
		<ul class="border-t">
			{#each s.results as c (c.id)}
				{@const open = rowsOpen && c.id === s.coin.id}
				<li class="border-b">
					<button
						type="button"
						aria-expanded={open}
						onclick={() => {
							rowsOpen = !(rowsOpen && c.id === s.coin.id);
							s.pick(c.id);
						}}
						class="grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 px-1 py-4 text-start outline-none transition-colors hover:bg-foreground/4 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none sm:grid-cols-[2.5rem_10rem_minmax(0,1fr)_auto]"
					>
						<span class={cn("grid size-10 place-items-center rounded-[22%] border", open && "border-primary/60 text-brand-ink")}><BrandIcon icon={c.icon} class="size-4" /></span>
						<span class="flex flex-col">
							<b class="font-medium">{c.name}</b>
							<span class="font-mono text-xs text-muted-foreground">{c.ticker}</span>
						</span>
						<span class="hidden min-w-0 flex-wrap gap-2 sm:flex">
							{#each c.routes as r (r.chain.id)}
								<span class="inline-flex h-5 items-center gap-1 rounded-pill bg-secondary px-2 text-xs font-medium whitespace-nowrap text-secondary-foreground"><BrandIcon icon={r.chain.icon} class="size-3" />{r.chain.name}</span>
							{/each}
						</span>
						<ChevronDown class={cn("lucide size-4 text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180 text-brand-ink")} />
					</button>
					{#if open}
						<div data-donate-detail class="grid gap-6 px-1 pt-2 pb-8 sm:grid-cols-[11rem_minmax(0,1fr)] sm:ps-16">
							<DonateQr value={s.route.uri} icon={s.coin.icon} label={qrText} class="w-44 sm:w-full" />
							<div class="flex min-w-0 flex-col gap-6">
								<DonateChains labels={chainLabels} state={s} />
								<DonateAddress labels={addressLabels} coin={s.coin} route={s.route} class="max-w-[26rem]" />
								<DonateWallet labels={walletLabels} coin={s.coin} route={s.route} class="max-w-[26rem]" />
							</div>
						</div>
					{/if}
				</li>
			{:else}
				<li class="border-b px-1 py-6 text-sm text-muted-foreground">{noMatch[0]}<span data-donate-query>{s.query}</span>{noMatch[1]}</li>
			{/each}
		</ul>
		{@render noteLine()}
	</section>
{:else}
	<section data-slot="crypto-donate" data-variant="band" class={cn("band-brand relative isolate overflow-hidden", className)} {...rest}>
		<DonateRings seed={`donate band ${s.coin.id} ${s.route.chain.id}`} color="var(--on-brand)" class="-z-10 w-[42rem] max-w-full opacity-50" />
		<div class={cn("mx-auto grid w-full gap-12 px-6 py-16 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16", container.wide)}>
			<div class="flex min-w-0 flex-col gap-8">
				<div>{@render head(true)}</div>
				<div class="flex flex-col gap-3">
					<DonateSearch labels={searchLabels} bind:value={s.query} class="max-w-[28rem]" />
					<DonateCoins labels={coinLabels} state={s} />
				</div>
				{@render noteLine()}
			</div>
			<div class="flex min-w-0 flex-col gap-6 self-start rounded-card bg-background p-6 ring-1 ring-border sm:p-8 lg:mt-16">
				<div class="grid gap-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
					<DonateQr value={s.route.uri} icon={s.coin.icon} label={qrText} paper="var(--brand)" class="w-44 sm:w-full" />
					<div class="flex min-w-0 flex-col gap-6">
						<p class="flex items-center gap-2 text-sm font-medium"><BrandIcon icon={s.coin.icon} /><DonateText text={`${s.coin.ticker} · ${s.route.chain.name}`} /></p>
						<DonateChains labels={chainLabels} state={s} />
					</div>
				</div>
				<DonateAddress labels={addressLabels} coin={s.coin} route={s.route} />
				<DonateWallet labels={walletLabels} coin={s.coin} route={s.route} />
			</div>
		</div>
	</section>
{/if}
