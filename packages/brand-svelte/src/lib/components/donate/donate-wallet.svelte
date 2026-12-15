<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_donate_amount_label } from "$paraglide/messages/brandkit_donate_amount_label.js";
	import { brandkit_donate_available } from "$paraglide/messages/brandkit_donate_available.js";
	import { brandkit_donate_bitcoin_pending } from "$paraglide/messages/brandkit_donate_bitcoin_pending.js";
	import { brandkit_donate_chain_pending } from "$paraglide/messages/brandkit_donate_chain_pending.js";
	import { brandkit_donate_enter_amount } from "$paraglide/messages/brandkit_donate_enter_amount.js";
	import { brandkit_donate_from } from "$paraglide/messages/brandkit_donate_from.js";
	import { brandkit_donate_open_wallet_app } from "$paraglide/messages/brandkit_donate_open_wallet_app.js";
	import { brandkit_donate_pay_from_app } from "$paraglide/messages/brandkit_donate_pay_from_app.js";
	import { brandkit_donate_pending } from "$paraglide/messages/brandkit_donate_pending.js";
	import { brandkit_donate_rejected } from "$paraglide/messages/brandkit_donate_rejected.js";
	import { brandkit_donate_send } from "$paraglide/messages/brandkit_donate_send.js";
	import { brandkit_donate_send_all } from "$paraglide/messages/brandkit_donate_send_all.js";
	import { brandkit_donate_send_another } from "$paraglide/messages/brandkit_donate_send_another.js";
	import { brandkit_donate_send_from_browser } from "$paraglide/messages/brandkit_donate_send_from_browser.js";
	import { brandkit_donate_sent } from "$paraglide/messages/brandkit_donate_sent.js";
	import { brandkit_donate_step_approve } from "$paraglide/messages/brandkit_donate_step_approve.js";
	import { brandkit_donate_step_chain } from "$paraglide/messages/brandkit_donate_step_chain.js";
	import { brandkit_donate_step_connect } from "$paraglide/messages/brandkit_donate_step_connect.js";
	import { brandkit_donate_step_connect_any } from "$paraglide/messages/brandkit_donate_step_connect_any.js";
	import { brandkit_donate_step_network } from "$paraglide/messages/brandkit_donate_step_network.js";
	import { brandkit_donate_testnet } from "$paraglide/messages/brandkit_donate_testnet.js";
	import { brandkit_donate_view_on } from "$paraglide/messages/brandkit_donate_view_on.js";
	import { brandkit_donate_waiting } from "$paraglide/messages/brandkit_donate_waiting.js";
	import { brandkit_donate_wallet_group } from "$paraglide/messages/brandkit_donate_wallet_group.js";
	import { brandkit_donate_wallet_holds } from "$paraglide/messages/brandkit_donate_wallet_holds.js";
	import { brandkit_donate_wallet_missing } from "$paraglide/messages/brandkit_donate_wallet_missing.js";
	import { brandkit_donate_wallet_cancelled } from "$paraglide/messages/brandkit_donate_wallet_cancelled.js";
	import { brandkit_donate_wallet_add_chain } from "$paraglide/messages/brandkit_donate_wallet_add_chain.js";
	import { brandkit_donate_wallet_not_allowed } from "$paraglide/messages/brandkit_donate_wallet_not_allowed.js";
	import { brandkit_donate_wallet_insufficient } from "$paraglide/messages/brandkit_donate_wallet_insufficient.js";
	import { brandkit_donate_wallet_insufficient_fee } from "$paraglide/messages/brandkit_donate_wallet_insufficient_fee.js";
	import { brandkit_donate_wallet_refused } from "$paraglide/messages/brandkit_donate_wallet_refused.js";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import Wallet from "@lucide/svelte/icons/wallet";
	import Marker from "../marker.svelte";
	import DonateText from "./donate-text.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import type { DonateOption, DonateRoute } from "../crypto-chains.js";
	import { shortAddress } from "../crypto-donate.svelte.js";
	import { formatList, formatNumber } from "@hmziqrs/brand-core/i18n/format";
	import { familyName, payLink, sendSteps, walletParts } from "@hmziqrs/brand-core/donate/state";
	import type { DonateWalletLabels } from "@hmziqrs/brand-core/props";
	import { discoverWallets, famousWallets, fromUnits, toUnits, txUrl, walletError, type DonateWallet, type SendStep } from "../crypto-wallets.js";

	let {
		coin,
		route,
		class: className,
		labels,
	}: { coin: DonateOption; route: DonateRoute; class?: string; labels?: Partial<DonateWalletLabels> } = $props();

	const locale = brandLocale();
	const fmt = (value: string) => formatNumber(Number(value), locale, { maximumFractionDigits: 6 });

	const t = $derived({
		group: labels?.group ?? brandkit_donate_wallet_group(),
		testnet: labels?.testnet ?? brandkit_donate_testnet(),
		sendFromBrowser: (ticker: string, chain: string) => labels?.sendFromBrowser?.(ticker, chain) ?? brandkit_donate_send_from_browser({ ticker, chain }),
		enterAmount: (ticker: string) => labels?.enterAmount?.(ticker) ?? brandkit_donate_enter_amount({ ticker }),
		walletHolds: (amount: string, ticker: string, chain: string) => labels?.walletHolds?.(amount, ticker, chain) ?? brandkit_donate_wallet_holds({ amount, ticker, chain }),
		rejected: (chain: string) => labels?.rejected?.(chain) ?? brandkit_donate_rejected({ chain }),
		amountLabel: (ticker: string) => labels?.amountLabel?.(ticker) ?? brandkit_donate_amount_label({ ticker }),
		send: labels?.send ?? brandkit_donate_send(),
		sendAll: labels?.sendAll ?? brandkit_donate_send_all(),
		available: (amount: string, ticker: string) => labels?.available?.(amount, ticker) ?? brandkit_donate_available({ amount, ticker }),
		from: (account: string) => labels?.from?.(account) ?? brandkit_donate_from({ account }),
		pending: labels?.pending ?? brandkit_donate_pending(),
		waiting: labels?.waiting ?? brandkit_donate_waiting(),
		connect: (wallet: string) => labels?.connect?.(wallet) ?? brandkit_donate_step_connect({ wallet }),
		connectAny: labels?.connectAny ?? brandkit_donate_step_connect_any(),
		network: (chain: string) => labels?.network?.(chain) ?? brandkit_donate_step_network({ chain }),
		approve: labels?.approve ?? brandkit_donate_step_approve(),
		confirm: (chain: string) => labels?.confirm?.(chain) ?? brandkit_donate_step_chain({ chain }),
		sent: (amount: string, ticker: string, chain: string) => labels?.sent?.(amount, ticker, chain) ?? brandkit_donate_sent({ amount, ticker, chain }),
		bitcoinPending: labels?.bitcoinPending ?? brandkit_donate_bitcoin_pending(),
		chainPending: (chain: string) => labels?.chainPending?.(chain) ?? brandkit_donate_chain_pending({ chain }),
		viewOn: (host: string) => labels?.viewOn?.(host) ?? brandkit_donate_view_on({ host }),
		sendAnother: labels?.sendAnother ?? brandkit_donate_send_another(),
		walletMissing: (familyText: string, chainText: string, wallets: string) => labels?.walletMissing?.(familyText, chainText, wallets) ?? brandkit_donate_wallet_missing({ family: familyText, chain: chainText, wallets }),
		payFromApp: labels?.payFromApp ?? brandkit_donate_pay_from_app(),
		openWalletApp: labels?.openWalletApp ?? brandkit_donate_open_wallet_app(),
		cancelled: labels?.cancelled ?? brandkit_donate_wallet_cancelled(),
		addChain: (chain: string) => labels?.addChain?.(chain) ?? brandkit_donate_wallet_add_chain({ chain }),
		notAllowed: (chain: string) => labels?.notAllowed?.(chain) ?? brandkit_donate_wallet_not_allowed({ chain }),
		insufficient: (ticker: string, fee?: string) => labels?.insufficient?.(ticker, fee) ?? (fee ? brandkit_donate_wallet_insufficient_fee({ ticker, native: fee }) : brandkit_donate_wallet_insufficient({ ticker })),
		refused: labels?.refused ?? brandkit_donate_wallet_refused(),
	});
	const stepWords = $derived({
		connect: (name: string | undefined) => (name ? t.connect(name) : t.connectAny),
		network: t.network,
		approve: t.approve,
		chain: t.confirm,
	});

	type Status =
		| { kind: "idle" }
		| { kind: "busy"; step: SendStep; hash?: string }
		| { kind: "sent"; hash: string; amount: string; confirmed?: boolean }
		| { kind: "error"; text: string };

	let all = $state<DonateWallet[]>([]);
	let walletId = $state<string>();
	let amount = $state("");
	let status = $state<Status>({ kind: "idle" });
	let holder = $state<{ account: string; balance?: bigint }>();

	const family = $derived(route.chain.family);
	const wallets = $derived(all.filter((w) => w.family === family && w.supports(route)));
	const wallet = $derived(wallets.find((w) => w.id === walletId) ?? wallets[0]);
	const busy = $derived(status.kind === "busy");
	const link = $derived(payLink(route));

	const steps = $derived(sendSteps(family, wallet, route.chain.name, stepWords));

	const missing = $derived(
		family
			? walletParts(t.walletMissing(familyName[family], route.chain.name, formatList(famousWallets[family].map((f) => f.name), locale, "disjunction")), famousWallets[family])
			: [],
	);

	$effect(() => discoverWallets((list) => (all = list)));

	$effect(() => {
		void route;
		status = { kind: "idle" };
	});

	async function readHolder(w: DonateWallet, r: DonateRoute) {
		const account = await w.account(r).catch(() => undefined);
		if (w !== wallet || r !== route) return;
		holder = account ? { account } : undefined;
		if (!account) return;
		const balance = await w.balance(r, account).catch(() => undefined);
		if (w === wallet && r === route && holder?.account === account) holder = { account, balance };
	}

	$effect(() => {
		holder = undefined;
		if (wallet) void readHolder(wallet, route);
	});

	async function send(e: SubmitEvent) {
		e.preventDefault();
		if (!wallet) return;
		const units = toUnits(amount, route.decimals);
		if (!units) {
			status = { kind: "error", text: t.enterAmount(coin.ticker) };
			return;
		}
		if (holder?.balance !== undefined && units > holder.balance) {
			status = { kind: "error", text: t.walletHolds(fmt(fromUnits(holder.balance, route.decimals)), coin.ticker, route.chain.name) };
			return;
		}
		const r = route;
		const w = wallet;
		try {
			const hash = await w.send(r, units, (step) => (status = { kind: "busy", step }));
			if (r !== route) return;
			if (!w.confirm) {
				status = { kind: "sent", hash, amount };
			} else {
				status = { kind: "busy", step: "chain", hash };
				const confirmed = await w.confirm(r, hash);
				if (r !== route) return;
				status = confirmed === false ? { kind: "error", text: t.rejected(r.chain.name) } : { kind: "sent", hash, amount, confirmed };
			}
			void readHolder(w, r);
		} catch (err) {
			if (r === route) status = { kind: "error", text: walletError(err, coin.ticker, r.chain, t) };
			void readHolder(w, r);
		}
	}
</script>

{#snippet explorerLink(hash: string)}
	{@const url = txUrl(route.chain, hash)}
	{#if url}
		<Button href={url} target="_blank" rel="noreferrer" variant="outline" size="sm">{t.viewOn(new URL(url).host)}<ArrowUpRight class="lucide" /></Button>
	{/if}
{/snippet}

{#if family && wallet}
	<form data-slot="donate-wallet" class={cn("flex flex-col gap-3", className)} onsubmit={send}>
		<p class="text-sm text-foreground/85">{t.sendFromBrowser(coin.ticker, route.chain.name)}</p>
		{#if route.chain.testnet}
			<p class="flex items-center gap-2 font-mono text-xs text-brand-ink"><Marker class="text-brand-ink" />{t.testnet}</p>
		{/if}
		{#if wallets.length > 1}
			<div role="radiogroup" aria-label={t.group} class="flex flex-wrap gap-2">
				{#each wallets as w (w.id)}
					<button
						type="button"
						role="radio"
						aria-checked={w.id === wallet.id}
						disabled={busy}
						onclick={() => (walletId = w.id)}
						class={cn(
							"inline-flex h-8 items-center gap-2 rounded-control px-3 text-sm font-medium ring-1 ring-foreground/10 transition-colors outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-50 motion-reduce:transition-none",
							w.id === wallet.id && "text-brand-ink ring-primary/70",
						)}
					>
						{#if w.icon}<img src={w.icon} alt="" class="size-4 rounded-[25%]" />{:else}<Wallet class="lucide size-4" />{/if}
						{w.name}
					</button>
				{/each}
			</div>
		{/if}
		{#if status.kind === "busy"}
			{@const step = status.step}
			{@const hash = status.hash}
			{@const at = steps.findIndex((s) => s.id === step)}
			<div class="flex flex-col gap-3 rounded-card p-4 ring-1 ring-foreground/10" aria-live="polite">
				<ol class="flex flex-col gap-2">
					{#each steps as s, i (s.id)}
						<li class={cn("flex items-center gap-3 text-sm", i > at && "text-muted-foreground", i === at && "font-medium")}>
							<Marker filled={i < at} class={cn(i < at ? "text-success" : i === at ? "text-brand-ink" : "text-foreground/30")} />
							{s.label}
							{#if i === at}<span class="ms-auto font-mono text-xs text-brand-ink">{s.id === "chain" ? t.pending : t.waiting}</span>{/if}
						</li>
					{/each}
				</ol>
				{#if hash}<div>{@render explorerLink(hash)}</div>{/if}
			</div>
		{:else if status.kind === "sent"}
			<div class="flex flex-col gap-3 rounded-card p-4 ring-1 ring-success/40" aria-live="polite">
				<p class="flex items-center gap-3 text-sm font-medium"><Marker filled class="text-success" />{t.sent(fmt(status.amount), coin.ticker, route.chain.name)}</p>
				{#if status.confirmed === undefined}
					<p class="text-sm text-foreground/75">{family === "bitcoin" ? t.bitcoinPending : t.chainPending(route.chain.name)}</p>
				{/if}
				<p class="truncate font-mono text-xs text-muted-foreground">{status.hash}</p>
				<div class="flex flex-wrap items-center gap-2">
					{@render explorerLink(status.hash)}
					<Button type="button" variant="ghost" size="sm" onclick={() => ((status = { kind: "idle" }), (amount = ""))}>{t.sendAnother}</Button>
				</div>
			</div>
		{:else}
			<div class="flex gap-2">
				<div class="relative min-w-0 flex-1">
					<Input bind:value={amount} inputmode="decimal" autocomplete="off" placeholder="10" aria-label={t.amountLabel(coin.ticker)} aria-invalid={status.kind === "error" || undefined} class="pe-16 font-mono shadow-none dark:bg-transparent" />
					<span class="pointer-events-none absolute inset-y-0 end-3 grid place-items-center font-mono text-xs text-muted-foreground"><DonateText text={coin.ticker} /></span>
				</div>
				<Button type="submit">
					<Wallet class="lucide" />
					{t.send}
				</Button>
			</div>
			{#if holder}
				<p class="flex min-w-0 items-center gap-2 font-mono text-xs text-muted-foreground">
					<span class="truncate">{t.from(shortAddress(holder.account))}</span>
					{#if holder.balance !== undefined}
						{@const balance = holder.balance}
						{@const held = t.available(fmt(fromUnits(balance, route.decimals)), coin.ticker)}
						<span aria-hidden="true">·</span>
						{#if route.token}
							<button type="button" class="shrink-0 underline-offset-3 transition-colors outline-none hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:underline motion-reduce:transition-none" onclick={() => (amount = fromUnits(balance, route.decimals, route.decimals))} title={t.sendAll}>{held}</button>
						{:else}
							<span class="shrink-0">{held}</span>
						{/if}
					{/if}
				</p>
			{/if}
			{#if status.kind === "error"}
				<p class="text-sm text-destructive" role="alert">{status.text}</p>
			{/if}
		{/if}
	</form>
{:else if family || link}
	<div data-slot="donate-wallet" class={cn("flex flex-col gap-3", className)}>
		{#if family}
			<p class="text-sm text-foreground/85">{#each missing as part, i (i)}{#if part.link}<a href={part.link.url} target="_blank" rel="noreferrer" class="text-brand-ink underline underline-offset-3">{part.link.name}</a>{:else}{part.text}{/if}{/each}</p>
		{:else}
			<p class="text-sm text-foreground/85">{t.payFromApp}</p>
		{/if}
		{#if link}
			<Button href={link} variant="outline" size="sm" class="self-start"><Wallet class="lucide" />{t.openWalletApp}</Button>
		{/if}
	</div>
{/if}
