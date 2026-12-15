<script lang="ts">
	import { untrack } from "svelte";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import type { DonateOption } from "../crypto-chains.js";
	import { shortAddress } from "../crypto-donate.svelte.js";
	import type { Eip1193 } from "../crypto-wallets.js";

	let {
		options,
		names = ["Demo wallet"],
		startChain = 1,
		class: className,
	}: { options: readonly DonateOption[]; names?: string[]; startChain?: number; class?: string } = $props();

	type Ask =
		| { kind: "connect" }
		| { kind: "network"; from: number; to: number }
		| { kind: "send"; amount: string; ticker: string; to: string; chain: number };

	const account = "0xDe11a0a5D2C2f0cbe5bD0E6fC1eEdAe4f2a7c642";
	const drawIcon = () => {
		const cs = getComputedStyle(document.documentElement);
		const tile = cs.getPropertyValue("--primary-foreground").trim();
		const ring = cs.getPropertyValue("--primary").trim();
		return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="${tile}"/><circle cx="12" cy="12" r="6" fill="none" stroke="${ring}" stroke-width="2.25"/></svg>`)}`;
	};
	let icon = $state("");

	let chain = $state(untrack(() => startChain));
	let connected = $state(false);
	let pending = $state<{ wallet: string; ask: Ask; resolve: (ok: boolean) => void }>();
	const mined = new Map<string, number>();

	const chainName = (id: number) => options.flatMap((o) => o.routes).find((r) => r.chain.chainId === id)?.chain.name ?? `chain ${id}`;
	const nativeTicker = (id: number) => options.find((o) => o.routes.some((r) => r.chain.chainId === id && !r.token))?.ticker ?? "ETH";
	const token = (id: number, contract: string) => {
		for (const o of options) for (const r of o.routes) if (r.chain.chainId === id && r.token?.toLowerCase() === contract.toLowerCase()) return { ticker: o.ticker, decimals: r.decimals };
		return undefined;
	};
	const format = (units: bigint, decimals: number) => {
		const whole = units / 10n ** BigInt(decimals);
		const frac = (units % 10n ** BigInt(decimals)).toString().padStart(decimals, "0").replace(/0+$/, "");
		return frac ? `${whole}.${frac}` : `${whole}`;
	};
	const refuse = () => Object.assign(new Error("Rejected in the wallet."), { code: 4001 });

	function ask(wallet: string, a: Ask) {
		return new Promise<void>((done, fail) => {
			pending = {
				wallet,
				ask: a,
				resolve: (ok) => {
					pending = undefined;
					if (ok) done();
					else fail(refuse());
				},
			};
		});
	}

	function provider(wallet: string): Eip1193 {
		const handlers: Record<string, (params: unknown[]) => unknown> = {
			eth_accounts: () => (connected ? [account] : []),
			eth_chainId: () => `0x${chain.toString(16)}`,
			eth_requestAccounts: async () => {
				if (!connected) await ask(wallet, { kind: "connect" });
				connected = true;
				return [account];
			},
			wallet_switchEthereumChain: async (params) => {
				const to = parseInt((params[0] as { chainId: string }).chainId, 16);
				if (to !== chain) await ask(wallet, { kind: "network", from: chain, to });
				chain = to;
				return null;
			},
			eth_getBalance: () => `0x${(5n * 10n ** 18n).toString(16)}`,
			eth_call: (params) => {
				const call = params[0] as { to: string; data?: string };
				const t = call.data?.startsWith("0x70a08231") ? token(chain, call.to) : undefined;
				return `0x${(t ? 1000n * 10n ** BigInt(t.decimals) : 0n).toString(16).padStart(64, "0")}`;
			},
			eth_sendTransaction: async (params) => {
				const tx = params[0] as { to: string; value?: string; data?: string };
				const t = tx.data?.startsWith("0xa9059cbb") ? token(chain, tx.to) : undefined;
				const data = tx.data ?? "";
				const send: Ask = t
					? { kind: "send", ticker: t.ticker, amount: format(BigInt(`0x${data.slice(74)}`), t.decimals), to: `0x${data.slice(34, 74)}`, chain }
					: { kind: "send", ticker: nativeTicker(chain), amount: format(BigInt(tx.value ?? "0x0"), 18), to: tx.to, chain };
				await ask(wallet, send);
				const hash = `0x${Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("")}`;
				mined.set(hash, performance.now() + 2600);
				return hash;
			},
			eth_getTransactionReceipt: (params) => {
				const at = mined.get(params[0] as string);
				return at !== undefined && performance.now() >= at ? { status: "0x1" } : null;
			},
		};
		return {
			async request({ method, params = [] }) {
				const handler = handlers[method];
				if (!handler) throw Object.assign(new Error(`The demo wallet does not do ${method}.`), { code: 4200 });
				return await handler(params);
			},
		};
	}

	$effect(() => {
		const art = drawIcon();
		icon = art;
		const list = names.map((name, i) => ({ info: { uuid: `demo-wallet-${i}`, name, icon: art, rdns: `com.example.demo${i}` }, provider: provider(name) }));
		const announce = () => list.forEach((detail) => window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail })));
		window.addEventListener("eip6963:requestProvider", announce);
		announce();
		return () => window.removeEventListener("eip6963:requestProvider", announce);
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === "Escape" && pending) pending.resolve(false);
	}
</script>

<svelte:window {onkeydown} />

{#if pending}
	{@const a = pending.ask}
	<div role="dialog" aria-modal="false" aria-labelledby="demo-wallet-title" class={cn("fixed top-4 end-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-6 rounded-overlay bg-background p-6 shadow-overlay ring-1 ring-foreground/10", className)}>
		<div class="flex items-center gap-3">
			<img src={icon} alt="" class="size-7 rounded-control" />
			<div class="flex min-w-0 flex-col">
				<span class="text-sm font-medium">{pending.wallet}</span>
				<span class="truncate font-mono text-xs text-muted-foreground">{location.host}</span>
			</div>
			<span class="ms-auto rounded-pill bg-secondary px-2 py-1 font-mono text-xs text-secondary-foreground">{shortAddress(account)}</span>
		</div>
		{#if a.kind === "connect"}
			<div>
				<p class={type.label}>› Connect</p>
				<h4 id="demo-wallet-title" class="mt-3 text-lg font-medium">Connect to this site?</h4>
				<p class="mt-2 text-sm text-foreground/80">It will see your address and can ask you to approve payments. It can't move anything without you.</p>
			</div>
		{:else if a.kind === "network"}
			<div>
				<p class={type.label}>› Network</p>
				<h4 id="demo-wallet-title" class="mt-3 text-lg font-medium">Switch to {chainName(a.to)}?</h4>
				<p class="mt-2 text-sm text-foreground/80">The site wants to use {chainName(a.to)}. You're on {chainName(a.from)} now.</p>
			</div>
		{:else}
			<div>
				<p class={type.label}>› Approve payment</p>
				<h4 id="demo-wallet-title" class="mt-3 font-mono text-section leading-none font-medium">{a.amount} <span class="text-foreground/60">{a.ticker}</span></h4>
			</div>
			<dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t pt-4 text-sm">
				<dt class="text-muted-foreground">To</dt>
				<dd class="truncate text-end font-mono text-xs">{shortAddress(a.to)}</dd>
				<dt class="text-muted-foreground">Network</dt>
				<dd class="text-end">{chainName(a.chain)}</dd>
				<dt class="text-muted-foreground">Network fee</dt>
				<dd class="text-end font-mono text-xs">≈ 0.00004 {nativeTicker(a.chain)}</dd>
			</dl>
		{/if}
		<div class="grid grid-cols-2 gap-2">
			<Button variant="outline" onclick={() => pending?.resolve(false)}>Reject</Button>
			<Button onclick={() => pending?.resolve(true)}>{a.kind === "connect" ? "Connect" : a.kind === "network" ? "Switch" : "Approve"}</Button>
		</div>
	</div>
{/if}
