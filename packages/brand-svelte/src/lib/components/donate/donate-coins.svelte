<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_donate_chain_count } from "$paraglide/messages/brandkit_donate_chain_count.js";
	import { brandkit_donate_coin_group } from "$paraglide/messages/brandkit_donate_coin_group.js";
	import { brandkit_donate_no_match } from "$paraglide/messages/brandkit_donate_no_match.js";
	import BrandIcon from "../brand-icon.svelte";
	import type { DonateState } from "../crypto-donate.svelte.js";

	let {
		state,
		class: className,
		labels,
	}: {
		state: DonateState;
		class?: string;
		labels?: Partial<{ group: string; chainCount: (count: number) => string; noMatch: (query: string) => string }>;
	} = $props();

	const QUERY = "\uE000";
	const t = $derived({
		group: labels?.group ?? brandkit_donate_coin_group(),
		chainCount: (count: number) => labels?.chainCount?.(count) ?? brandkit_donate_chain_count({ count }),
		noMatch: (query: string) => labels?.noMatch?.(query) ?? brandkit_donate_no_match({ query }),
	});
	const noMatch = $derived(t.noMatch(QUERY).split(QUERY));
</script>

<div data-slot="donate-coins" class={className}>
	{#if state.results.length}
		<div role="group" aria-label={t.group} class="grid grid-cols-2 gap-2 sm:grid-cols-3">
			{#each state.results as c (c.id)}
				<button
					type="button"
					aria-pressed={c.id === state.coin.id}
					onclick={() => state.pick(c.id)}
					class="flex min-w-0 items-center gap-3 rounded-card p-2 pe-3 text-start ring-1 ring-foreground/10 transition-[box-shadow,background-color] outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/60 aria-pressed:bg-primary/10 aria-pressed:ring-primary/60 motion-reduce:transition-none dark:aria-pressed:bg-primary/15"
				>
					<span class="grid size-8 shrink-0 place-items-center rounded-card-inner border"><BrandIcon icon={c.icon} /></span>
					<span class="flex min-w-0 flex-col">
						<span class="truncate text-sm font-medium">{c.name}</span>
						<span class="truncate font-mono text-xs text-muted-foreground">{c.ticker}{c.routes.length > 1 ? ` · ${t.chainCount(c.routes.length)}` : ""}</span>
					</span>
				</button>
			{/each}
		</div>
	{:else}
		<p class={cn("rounded-card px-4 py-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10")}>{noMatch[0]}<span data-donate-query>{state.query}</span>{noMatch[1]}</p>
	{/if}
</div>
