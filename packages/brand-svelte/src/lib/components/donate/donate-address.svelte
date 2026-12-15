<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_donate_address_label } from "$paraglide/messages/brandkit_donate_address_label.js";
	import { brandkit_donate_copy_address } from "$paraglide/messages/brandkit_donate_copy_address.js";
	import { brandkit_donate_token_contract } from "$paraglide/messages/brandkit_donate_token_contract.js";
	import { brandkit_donate_warning } from "$paraglide/messages/brandkit_donate_warning.js";
	import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
	import CopyButton from "../copy-button.svelte";
	import type { DonateOption, DonateRoute } from "../crypto-chains.js";
	import { groupAddress, shortAddress } from "../crypto-donate.svelte.js";
	import DonateText from "./donate-text.svelte";

	let {
		coin,
		route,
		class: className,
		labels,
	}: {
		coin: DonateOption;
		route: DonateRoute;
		class?: string;
		labels?: Partial<{
			addressLabel: (ticker: string, chain: string) => string;
			copyAddress: string;
			tokenContract: string;
			warning: (ticker: string, chain: string) => string;
		}>;
	} = $props();

	const t = $derived({
		addressLabel: (ticker: string, chain: string) => labels?.addressLabel?.(ticker, chain) ?? brandkit_donate_address_label({ ticker, chain }),
		copyAddress: labels?.copyAddress ?? brandkit_donate_copy_address(),
		tokenContract: labels?.tokenContract ?? brandkit_donate_token_contract(),
		warning: (ticker: string, chain: string) => labels?.warning?.(ticker, chain) ?? brandkit_donate_warning({ ticker, chain }),
	});
</script>

<div data-slot="donate-address" class={cn("flex min-w-0 flex-col gap-4", className)}>
	<div class="flex flex-col gap-2">
		<p class="text-sm text-muted-foreground">{t.addressLabel(coin.ticker, route.chain.name)}</p>
		<DonateText text={groupAddress(route.address)} class="font-mono text-sm break-all" />
		<p class={cn("text-sm text-muted-foreground", !route.token && "invisible")}>
			{t.tokenContract} <DonateText text={route.token ? shortAddress(route.token) : "—"} class="font-mono text-foreground" />
		</p>
	</div>
	<CopyButton text={route.address} label={t.copyAddress} class="w-full" />
	<p class="flex gap-2 text-sm text-muted-foreground">
		<TriangleAlert class="lucide mt-px size-4 shrink-0 text-warning in-[.band-brand]:text-current in-[.band-orange]:text-current" />
		<span>{t.warning(coin.ticker, route.chain.name)}</span>
	</p>
</div>
