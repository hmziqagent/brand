<script lang="ts">
	import Check from "@lucide/svelte/icons/check";
	import GitBranch from "@lucide/svelte/icons/git-branch";
	import Globe from "@lucide/svelte/icons/globe";
	import Monitor from "@lucide/svelte/icons/monitor";
	import Server from "@lucide/svelte/icons/server";
	import Smartphone from "@lucide/svelte/icons/smartphone";
	import SquareTerminal from "@lucide/svelte/icons/square-terminal";
	import { cn } from "$brand/brand-utils.js";

	let { i }: { i: number } = $props();

	const asks = [
		{ Icon: Smartphone, label: "Phone app", key: "1" },
		{ Icon: Monitor, label: "Desktop app", key: "2" },
		{ Icon: Globe, label: "Web app", key: "3" },
		{ Icon: SquareTerminal, label: "CLI tool", key: "4" },
		{ Icon: Server, label: "API and database", key: "5" },
	];
	const builds = ["iOS", "Android", "macOS", "Windows", "Linux", "Web"];
	const toggles: [string, boolean][] = [
		["Sync on Wi-Fi only", true],
		["Keep photos offline", true],
		["Daily summary", false],
		["Share with team", true],
	];

	let pick = $state(1);
	let hover = $state(false);
	let filled = $state(0);

	$effect(() => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			filled = builds.length;
			return;
		}
		const a = i === 0 ? setInterval(() => !hover && (pick = (pick + 1) % asks.length), 1500) : undefined;
		const b = i === 2 ? setInterval(() => (filled = filled >= builds.length + 3 ? 0 : filled + 1), 420) : undefined;
		return () => {
			clearInterval(a);
			clearInterval(b);
		};
	});
</script>

{#snippet cursor(name: string, ink: string, fill: string, drift: string, place: string)}
	<span aria-hidden="true" class={cn("absolute inline-flex items-start", `story-drift-${drift}`, place)}>
		<svg viewBox="0 0 16 16" class={cn("size-4 drop-shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_40%,transparent)]", ink)}>
			<path d="M2 1.5 14 7l-5.2 1.6L6.6 14z" fill="currentColor" stroke="var(--background)" stroke-width="1" stroke-linejoin="round" />
		</svg>
		<span class={cn("mt-3 -ms-1 rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap text-on-brand", fill)}>{name}</span>
	</span>
{/snippet}

{#if i === 0}
	<div class="w-full max-w-[250px] rounded-overlay bg-background p-2 shadow-overlay ring-1 ring-foreground/12" role="presentation" onpointerenter={() => (hover = true)} onpointerleave={() => (hover = false)}>
		<p class="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">What are we building?</p>
		{#each asks as a, j (j)}
			<button type="button" onpointerenter={() => (pick = j)} onfocus={() => (pick = j)} onclick={() => (pick = j)} class={cn("flex w-full items-center gap-3 rounded-card-inner px-2 py-2 text-start text-sm text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50", pick === j && "bg-primary text-primary-foreground")}>
				<a.Icon class="lucide size-4" />{a.label}<kbd class={cn("ms-auto rounded-chip px-1 font-mono text-xs ring-1", pick === j ? "ring-primary-foreground/40" : "text-muted-foreground ring-foreground/15")}>{a.key}</kbd>
			</button>
		{/each}
	</div>
{:else if i === 1}
	<div class="relative w-full max-w-[260px]">
		<div class="relative aspect-[4/5] overflow-hidden rounded-card bg-background ring-1 ring-foreground/10">
			<div class="flex items-center justify-between border-b border-foreground/10 px-3 py-2">
				<span class="font-mono text-xs text-foreground">build 8 · Settings</span>
				<span class="rounded-control bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">Export</span>
			</div>
			<ul class="space-y-2 p-3 text-xs text-foreground">
				{#each toggles as [label, on] (label)}
					<li class="flex items-center justify-between rounded-control px-3 py-2 ring-1 ring-foreground/10">
						<span>{label}</span>
						<span class={cn("flex h-4 w-6 items-center rounded-full p-1", on ? "justify-end bg-primary" : "justify-start bg-foreground/25")}><span class="size-3 rounded-full bg-background"></span></span>
					</li>
				{/each}
			</ul>
		</div>
		<div class="absolute -end-3 bottom-[34%] max-w-[180px] rounded-overlay bg-background p-3 text-xs text-foreground shadow-overlay ring-1 ring-foreground/12">
			<p class="font-medium">Dana</p>
			<p class="text-foreground/85">Can export sit top right?</p>
			<p class="mt-2 border-t border-foreground/10 pt-2"><span class="font-medium">Sam</span> <span class="text-foreground/85">Moved in build 9.</span></p>
		</div>
		{@render cursor("Dana", "text-pink", "bg-pink", "a", "-top-[3%] end-[2%]")}
		{@render cursor("Sam", "text-teal", "bg-teal", "b", "bottom-[6%] start-[16%]")}
	</div>
{:else}
	<div class="flex w-full items-center gap-4">
		<div class="flex w-[34%] shrink-0 flex-col items-center gap-2 rounded-control px-2 py-4 ring-1 ring-primary">
			<GitBranch class="lucide size-6 text-brand-ink" />
			<span class="font-mono text-xs text-foreground">your repo</span>
			<span class="font-mono text-xs text-foreground/70">v1.0.0</span>
		</div>
		<svg aria-hidden="true" viewBox="0 0 30 90" class="h-28 w-6 shrink-0 text-brand-ink"><path d="M0 45 C15 45 15 10 30 10 M0 45 H30 M0 45 C15 45 15 80 30 80" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4" /></svg>
		<ul class="grid flex-1 grid-cols-1 gap-1">
			{#each builds as b, k (b)}
				<li class={cn("flex items-center justify-between rounded-control px-2 py-1 font-mono text-xs ring-1 transition-colors duration-300 motion-reduce:transition-none", k < filled ? "text-foreground ring-foreground/20" : "text-muted-foreground ring-foreground/8")}>
					<span>{b}</span>
					{#if k < filled}<Check class="lucide size-3 text-brand-ink" />{:else}<span class="size-2 rounded-full bg-foreground/25"></span>{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	@media (prefers-reduced-motion: no-preference) {
		:global(.story-drift-a) {
			animation: story-drift-a 7s ease-in-out infinite;
		}
		:global(.story-drift-b) {
			animation: story-drift-b 9s ease-in-out infinite;
		}
	}
	@keyframes story-drift-a {
		50% {
			translate: 40px 30px;
		}
	}
	@keyframes story-drift-b {
		50% {
			translate: -50px -20px;
		}
	}
</style>
