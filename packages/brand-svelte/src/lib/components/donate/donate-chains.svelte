<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_donate_chain_group } from "$paraglide/messages/brandkit_donate_chain_group.js";
	import { brandkit_donate_chains_prompt } from "$paraglide/messages/brandkit_donate_chains_prompt.js";
	import BrandIcon from "../brand-icon.svelte";
	import type { DonateState } from "../crypto-donate.svelte.js";

	let {
		state,
		class: className,
		labels,
	}: {
		state: DonateState;
		class?: string;
		labels?: Partial<{ group: string; prompt: (ticker: string, count: number) => string }>;
	} = $props();

	const t = $derived({
		group: labels?.group ?? brandkit_donate_chain_group(),
		prompt: (ticker: string, count: number) => labels?.prompt?.(ticker, count) ?? brandkit_donate_chains_prompt({ ticker, count }),
	});
</script>

{#if state.coin.routes.length > 1}
	<div data-slot="donate-chains" class={cn("flex flex-col gap-3", className)}>
		<p class="text-sm text-muted-foreground">{t.prompt(state.coin.ticker, state.coin.routes.length)}</p>
		<div role="group" aria-label={t.group} class="flex flex-wrap gap-2">
			{#each state.coin.routes as r (r.chain.id)}
				<button
					type="button"
					aria-pressed={r.chain.id === state.route.chain.id}
					onclick={() => (state.chainId = r.chain.id)}
					class="inline-flex h-8 items-center gap-2 rounded-button px-3 text-sm font-medium text-muted-foreground ring-1 ring-foreground/10 transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-primary/10 aria-pressed:text-brand-ink aria-pressed:ring-primary/60 motion-reduce:transition-none dark:aria-pressed:bg-primary/15"
				>
					<BrandIcon icon={r.chain.icon} class="size-3" />
					{r.chain.name}
				</button>
			{/each}
		</div>
	</div>
{/if}
