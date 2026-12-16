<script lang="ts">
	import Search from "@lucide/svelte/icons/search";
	import Lock from "@lucide/svelte/icons/lock";
	import Plus from "@lucide/svelte/icons/plus";
	import Folder from "@lucide/svelte/icons/folder";
	import Inbox from "@lucide/svelte/icons/inbox";
	import Settings from "@lucide/svelte/icons/settings";
	import SquareTerminal from "@lucide/svelte/icons/square-terminal";
	import MapPin from "@lucide/svelte/icons/map-pin";
	import { cn } from "$brand/brand-utils.js";
	import type { AppMockProps } from "@hmziqrs/brand-core/props";

	let { kind = "desktop", title, class: className, ...rest}: AppMockProps & { class?: string } = $props();

	const shadow =
		"shadow-overlay";
	const months = [38, 44, 41, 52, 48, 57, 61, 55, 66, 72, 69, 84];
	const berths = Array.from({ length: 24 }, (_, i) => (i === 13 ? "pick" : [2, 3, 7, 9, 10, 16, 18, 21, 22].includes(i) ? "taken" : "free"));
</script>

{#if kind === "phone"}
	<div data-slot="app-mock" data-kind={kind} aria-hidden="true" class={cn("w-full max-w-[240px] rounded-card border border-border bg-card p-2", shadow, className)} {...rest}>
		<div class="overflow-hidden rounded-card-inner bg-background">
			<div class="flex items-center justify-between px-6 pt-3 pb-1 font-mono text-xs text-foreground">
				<span>9:41</span><span class="h-4 w-16 rounded-full bg-foreground"></span><span>5G</span>
			</div>
			<div class="px-4 pt-2 pb-3">
				<p class="text-xs font-medium text-brand-ink">Today</p>
				<p class="text-lg font-medium text-foreground">{title ?? "Field notes"}</p>
			</div>
			<div class="relative mx-3 h-32 overflow-hidden rounded-card ring-1 ring-foreground/10">
				<svg viewBox="0 0 200 120" class="absolute inset-0 h-full w-full" fill="none" stroke-width="1">
					<rect x="14" y="14" width="74" height="44" rx="3" class="stroke-foreground/40" />
					<rect x="98" y="14" width="88" height="30" rx="3" class="stroke-foreground/40" />
					<rect x="98" y="52" width="40" height="52" rx="3" class="stroke-foreground/40" />
					<rect x="146" y="52" width="40" height="52" rx="3" class="stroke-foreground/40" />
					<path d="M14 72 H88 V104 H14 Z" class="stroke-foreground/40" stroke-dasharray="3 3" />
				</svg>
				<MapPin class="lucide absolute top-[18%] start-[22%] size-4 text-foreground" />
				<MapPin class="lucide absolute top-[52%] start-[60%] size-4 text-brand-ink" />
				<MapPin class="lucide absolute top-[62%] start-[24%] size-4 text-foreground" />
				<span class="absolute bottom-2 start-2 rounded-full bg-background px-2 py-1 text-xs font-medium text-foreground ring-1 ring-foreground/10">3 of 5 areas checked</span>
			</div>
			<ul class="space-y-1 px-3 py-3">
				{#each [["Pump room", "Checked"], ["North fence", "2 notes"], ["Loading bay", "Due 4pm"]] as [a, b], ai (ai)}
					<li class="flex items-center justify-between rounded-card px-3 py-2 text-xs text-foreground ring-1 ring-foreground/10">
						<span>{a}</span><span class="text-foreground/75">{b}</span>
					</li>
				{/each}
			</ul>
			<div class="flex justify-center pb-2"><span class="h-1 w-20 rounded-full bg-foreground/60"></span></div>
		</div>
	</div>
{:else if kind === "desktop"}
	<div data-slot="app-mock" data-kind={kind} aria-hidden="true" class={cn("w-full overflow-hidden rounded-card border border-border bg-card", shadow, className)} {...rest}>
		<div class="flex h-8 items-center gap-2 border-b border-border px-3">
			<span class="size-3 rounded-full bg-red"></span><span class="size-3 rounded-full bg-yellow-fill"></span><span class="size-3 rounded-full bg-green"></span>
			<span class="ms-3 text-xs font-medium text-foreground">{title ?? "Ledgerline"}</span>
		</div>
		<div class="grid grid-cols-[110px_1fr]">
			<div class="space-y-1 border-e border-border p-2 text-xs text-foreground">
				{#each [{ Icon: Inbox, label: "Inbox" }, { Icon: Folder, label: "Projects" }, { Icon: Settings, label: "Settings" }] as { Icon, label }, i (i)}
					<div class={cn("flex items-center gap-2 rounded-control px-2 py-2", i === 1 && "ring-1 ring-foreground/15")}>
						<Icon class="lucide size-3" />{label}
					</div>
				{/each}
			</div>
			<div class="space-y-2 p-3">
				<div class="flex items-center justify-between">
					<p class="text-sm font-medium text-foreground">Q3 close</p>
					<span class="inline-flex items-center gap-1 rounded-control bg-primary px-2 py-1 text-xs font-medium text-primary-foreground"><Plus class="lucide size-3" />New</span>
				</div>
				<div class="flex h-24 items-end gap-1 rounded-control px-2 pt-3 pb-2 ring-1 ring-foreground/10">
					{#each months as m, i (i)}
						<span class={cn("flex-1 rounded-control", i === months.length - 1 ? "bg-primary" : "bg-foreground/30")} style:height={`${m}%`}></span>
					{/each}
				</div>
				<div class="grid grid-cols-3 gap-2">
					{#each [["Paid", "412"], ["Open", "38"], ["Late", "3"]] as [k, v], vi (vi)}
						<div class="rounded-control border border-border px-2 py-2">
							<p class="text-xs text-foreground/75">{k}</p>
							<p class="text-sm font-medium text-foreground">{v}</p>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
{:else if kind === "web"}
	<div data-slot="app-mock" data-kind={kind} aria-hidden="true" class={cn("w-full overflow-hidden rounded-card border border-border bg-card", shadow, className)} {...rest}>
		<div class="flex h-8 items-center gap-2 border-b border-border px-3">
			<span class="flex gap-1"><span class="size-2 rounded-full bg-foreground/30"></span><span class="size-2 rounded-full bg-foreground/30"></span><span class="size-2 rounded-full bg-foreground/30"></span></span>
			<span class="mx-auto flex items-center gap-1 rounded-control px-3 py-1 font-mono text-xs text-foreground ring-1 ring-foreground/15"><Lock class="lucide size-3" />{title ?? "tidewater.app"}</span>
		</div>
		<div class="space-y-3 p-3">
			<p class="text-sm font-medium text-foreground">Book a berth in two taps.</p>
			<div class="flex items-center gap-2 rounded-control border border-border px-2 py-1 text-xs text-foreground"><Search class="lucide size-3" />Harbour, dates, boat length</div>
			<div class="grid grid-cols-8 gap-1">
				{#each berths as b, i (i)}
					<span class={cn("aspect-[3/4] rounded-[25%]", b === "pick" ? "bg-primary" : b === "taken" ? "bg-foreground/30" : "ring-1 ring-foreground/20")}></span>
				{/each}
			</div>
		</div>
	</div>
{:else}
	<div data-slot="app-mock" data-kind={kind} aria-hidden="true" class={cn("dark w-full overflow-hidden rounded-card border border-border bg-background text-foreground", shadow, className)} {...rest}>
		<div class="flex h-8 items-center gap-2 border-b border-border px-3 text-xs text-foreground">
			<SquareTerminal class="lucide size-4" />{title ?? "tunnel"}
		</div>
		<div class="space-y-1 p-3 font-mono text-xs">
			<p><span class="text-brand-ink">$</span> cargo install tunnel</p>
			<p class="text-foreground/80">Installed tunnel</p>
			<p><span class="text-brand-ink">$</span> tunnel ./dist</p>
			<p class="text-green">✓ Sharing ./dist at a public link</p>
			<p class="text-foreground/80">Link copied. Ctrl-C stops sharing.</p>
			<p><span class="text-brand-ink">$</span> <span class="inline-block h-3 w-2 translate-y-0.5 bg-foreground motion-safe:animate-pulse"></span></p>
		</div>
	</div>
{/if}
