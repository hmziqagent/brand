<script lang="ts">
	import Check from "@lucide/svelte/icons/check";
	import Globe from "@lucide/svelte/icons/globe";
	import Monitor from "@lucide/svelte/icons/monitor";
	import Smartphone from "@lucide/svelte/icons/smartphone";
	import SquareTerminal from "@lucide/svelte/icons/square-terminal";
	import { cn } from "$brand/brand-utils.js";

	let { i }: { i: number } = $props();
</script>

{#if i === 0}
	<p class="text-sm font-medium text-foreground">Field app for site inspectors</p>
	<ul class="mt-3 space-y-2 text-sm text-foreground/90">
		{#each ["Who it is for", "What done means", "Phone, desktop, web or terminal"] as l (l)}
			<li class="flex items-start gap-2"><Check class="lucide mt-1 size-4 shrink-0 text-brand-ink" />{l}</li>
		{/each}
	</ul>
	<p class="mt-4 inline-flex rounded-control px-2 py-1 font-mono text-xs text-foreground ring-1 ring-foreground/15">Signed off by both sides</p>
{:else if i === 1}
	<div class="grid h-24 grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-control px-4 ring-1 ring-foreground/10">
		<span class="text-figure leading-none font-medium text-foreground">Aa</span>
		<span class="flex flex-col gap-2" aria-hidden="true">
			<span class="h-2 w-4/5 rounded-full bg-foreground/60"></span>
			<span class="h-2 w-full rounded-full bg-foreground/25"></span>
			<span class="h-2 w-3/5 rounded-full bg-foreground/25"></span>
			<span class="mt-1 h-3 w-12 rounded-control bg-primary"></span>
		</span>
	</div>
	<div class="mt-3 flex items-center gap-2">
		{#each ["bg-primary", "bg-teal", "bg-foreground", "bg-background", "bg-yellow"] as c (c)}
			<span class={cn("size-6 rounded-full ring-1 ring-foreground/15", c)}></span>
		{/each}
		<span class="ml-auto font-mono text-xs text-foreground">12 screens</span>
	</div>
{:else if i === 2}
	<pre class="overflow-hidden rounded-card p-3 font-mono text-xs text-foreground ring-1 ring-foreground/10"><span class="text-brand-ink">fn</span> sync(queue: &amp;<span class="text-brand-ink">mut</span> Queue) {"{"}
  <span class="text-blue">for</span> photo <span class="text-blue">in</span> queue.drain() {"{"}
    upload(photo)?;
  {"}"}
{"}"}</pre>
	<div class="mt-3">
		<div class="flex justify-between font-mono text-xs text-foreground"><span>Tests pass in CI</span><span>build 7</span></div>
		<div class="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10"><div class="h-full w-[86%] rounded-full bg-primary"></div></div>
	</div>
{:else}
	<div class="grid grid-cols-4 gap-2">
		{#each [Smartphone, Monitor, Globe, SquareTerminal] as P, k (k)}
			<span class="grid aspect-square place-items-center rounded-card text-foreground ring-1 ring-foreground/15"><P class="lucide size-4" /></span>
		{/each}
	</div>
	<p class="mt-3 text-sm font-medium text-foreground">Version 1.0, signed</p>
	<p class="mt-1 inline-flex items-center gap-2 text-sm text-foreground"><span class="size-2 rounded-full bg-green"></span>Handover written for the next maintainer</p>
{/if}
