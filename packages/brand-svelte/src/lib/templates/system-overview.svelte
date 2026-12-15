<script lang="ts">
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import Container from "$brand/blocks/site/container.svelte";
	import Marker from "$brand/components/marker.svelte";
	import Wordmark from "$brand/components/wordmark.svelte";
	import Mark from "$brand/components/mark.svelte";
	import RingGauge from "$brand/components/ring-gauge.svelte";
	import Rings from "$brand/components/rings.svelte";
	import Tag from "$brand/components/tag.svelte";
	import StatusRing from "$brand/components/status-ring.svelte";
	import MaterialCard from "$brand/components/material-card.svelte";
	import Glass from "$brand/components/glass.svelte";
	import ShaderMaterial from "$brand/components/shader-material.svelte";
	import Notice from "$brand/components/notice.svelte";
	import TrendChart from "$brand/blocks/showcase/trend-chart.svelte";
	import Segmented from "$brand/components/segmented.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Kbd } from "$brand/ui/kbd/index.js";
	import { groups } from "./system-overview.stories-data.js";

	const stock = [
		{ name: "Accordion", id: "ui-base-accordion--default" },
		{ name: "Alert", id: "ui-base-alert--default" },
		{ name: "AlertDialog", id: "ui-base-alertdialog--default" },
		{ name: "Avatar", id: "ui-base-avatar--default" },
		{ name: "Badge", id: "ui-base-badge--default" },
		{ name: "Breadcrumb", id: "ui-base-breadcrumb--default" },
		{ name: "Button", id: "ui-base-button--default" },
		{ name: "ButtonGroup", id: "ui-base-buttongroup--default" },
		{ name: "Calendar", id: "ui-base-calendar--default" },
		{ name: "Card", id: "ui-base-card--default" },
		{ name: "Carousel", id: "ui-base-carousel--default" },
		{ name: "Chart", id: "ui-base-chart--stacked-area-chart" },
		{ name: "Checkbox", id: "ui-base-checkbox--default" },
		{ name: "Collapsible", id: "ui-base-collapsible--default" },
		{ name: "Command", id: "ui-base-command--default" },
		{ name: "ContextMenu", id: "ui-base-contextmenu--default" },
		{ name: "DatePicker", id: "ui-base-datepicker--with-popover" },
		{ name: "Dialog", id: "ui-base-dialog--default" },
		{ name: "Drawer", id: "ui-base-drawer--default" },
		{ name: "DropdownMenu", id: "ui-base-dropdownmenu--default" },
		{ name: "Field", id: "ui-base-field--with-input" },
		{ name: "HoverCard", id: "ui-base-hovercard--default" },
		{ name: "Input", id: "ui-base-input--default" },
		{ name: "InputGroup", id: "ui-base-inputgroup--with-icons" },
		{ name: "InputOTP", id: "ui-base-inputotp--default" },
		{ name: "Kbd", id: "ui-base-kbd--group" },
		{ name: "Label", id: "ui-base-label--default" },
		{ name: "Menubar", id: "ui-base-menubar--default" },
		{ name: "NavigationMenu", id: "ui-base-navigationmenu--default" },
		{ name: "Pagination", id: "ui-base-pagination--default" },
		{ name: "Popover", id: "ui-base-popover--default" },
		{ name: "Progress", id: "ui-base-progress--default" },
		{ name: "RadioGroup", id: "ui-base-radiogroup--default" },
		{ name: "ScrollArea", id: "ui-base-scrollarea--default" },
		{ name: "Select", id: "ui-base-select--default" },
		{ name: "Separator", id: "ui-base-separator--default" },
		{ name: "Sheet", id: "ui-base-sheet--default" },
		{ name: "Sidebar", id: "ui-base-sidebar--simple" },
		{ name: "Skeleton", id: "ui-base-skeleton--default" },
		{ name: "Slider", id: "ui-base-slider--default" },
		{ name: "Sonner", id: "ui-base-sonner--default" },
		{ name: "Switch", id: "ui-base-switch--default" },
		{ name: "Table", id: "ui-base-table--default" },
		{ name: "Tabs", id: "ui-base-tabs--default" },
		{ name: "Textarea", id: "ui-base-textarea--default" },
		{ name: "Toggle", id: "ui-base-toggle--default" },
		{ name: "ToggleGroup", id: "ui-base-togglegroup--default" },
		{ name: "Tooltip", id: "ui-base-tooltip--default" },
	];
	const rules = [
		["One palette", "Oxide orange and neutral greys. The seven other colors only when they mean something: a status, a kind, a chart."],
		["Outline surfaces", "Cards and tiles are a thin line on the page color. No grey fills, no heavy shadows."],
		["Rings for state", "A hollow ring marks, a filled ring is on or done, a turning ring is live. Orange means current."],
		["Color-only feedback", "Nothing moves on hover, press or focus. Motion answers scroll, a changed value or an opened panel, and stops for reduced motion."],
		["Glass on something real", "Glass and liquid glass sit over the rings or a material, never over soft color blobs."],
		["Onest, 400 and 500", "Titles medium, text regular, mono only for code. Plain words for people."],
	];

	const trend = Array.from({ length: 14 }, (_, i) => ({ label: `Day ${i + 1}`, value: 120 + i * 9 + (i % 3) * 14, previous: 100 + i * 6 + (i % 4) * 9 }));
	let segment = $state("month");
	const href = (id: string) => `/?path=/story/${id}`;
	const total = $derived(groups.reduce((n, g) => n + g.items.length, 0));
	const fresh = $derived(groups.reduce((n, g) => n + g.items.filter((i) => i.fresh).length, 0));
</script>

{#snippet sample(title: string)}
	{#if title === "Product visuals"}
		<div class="max-w-md"><TrendChart label="Visitors a day" points={trend} height={110} /></div>
	{:else if title === "Brand"}
		<div class="flex flex-wrap items-center gap-6"><Wordmark name="acme" class="text-xl" /><Mark symbol="Ac" material="copper-sweep" size={32} /><Tag tone="green" marker>Shipped</Tag><Tag>New</Tag></div>
	{:else if title === "Navigation"}
		<div class="flex flex-wrap items-center gap-3 rounded-full border py-2 pe-2 ps-4 text-sm"><Wordmark name="acme" /><span class="ms-4 text-muted-foreground">Projects</span><span class="text-muted-foreground">Writing</span><span class="ms-auto flex items-center gap-1 text-muted-foreground"><Kbd>⌘</Kbd><Kbd>K</Kbd></span><Button size="sm" class="rounded-full">Browse</Button></div>
	{:else if title === "Cards"}
		<div class="grid max-w-md grid-cols-2 gap-3"><MaterialCard title="tunnel" preset="copper-sweep" body="A public link." class="min-h-0" sizes="200px" /><MaterialCard title="oxiwake" preset="liquid-chrome" class="min-h-0" sizes="200px" /></div>
	{:else if title === "Data and status"}
		<div class="flex flex-wrap items-center gap-8"><RingGauge value={0.72} /><RingGauge value={0.45} /></div>
	{:else if title === "Input and choices"}
		<Segmented label="Billing" value={segment} onvaluechange={(v) => (segment = v)} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} />
	{:else if title === "Feedback and states"}
		<div class="flex flex-wrap items-center gap-6"><span class="flex items-center gap-2 text-sm"><StatusRing />Live</span><Notice tone="success" title="Saved" class="max-w-xs" /></div>
	{:else if title === "Surfaces and effects"}
		<div class="relative isolate grid h-28 max-w-md place-items-center overflow-hidden rounded-card"><ShaderMaterial rendering="image" preset="etched-silk" controls={false} sizes="448px" class="absolute inset-0 -z-10" /><Glass class="rounded-control px-6 py-3 text-sm">Glass over etched silk</Glass></div>
	{:else if title === "Page sections"}
		<div class="flex max-w-md items-center gap-6"><div class="flex flex-col gap-1"><span class="text-lg font-medium">Useful tools, finished before they ship.</span><span class="text-xs text-muted-foreground">Hero with the rings</span></div><Rings seed="acme" class="w-32 shrink-0" /></div>
	{/if}
{/snippet}

<div class="py-16 md:py-24">
	<Container size="wide" class="flex flex-col gap-16">
		<header class="flex max-w-3xl flex-col gap-4">
			<p class="flex items-center gap-2 text-sm text-muted-foreground"><Marker class="text-brand-ink" />The component system</p>
			<h1 class="text-title font-medium text-balance">Everything a page can be made of, in one place.</h1>
			<p class="text-lede text-muted-foreground">{total} brand pieces in {groups.length} groups, on top of {stock.length} stock controls. Each one follows the same six rules, so anything here sits next to anything else. <span class="text-foreground">{fresh}</span> are new this week and marked.</p>
		</header>

		<section class="flex flex-col gap-6">
			<h2 class="text-xl font-medium">Rules every piece follows</h2>
			<ul class="grid gap-x-12 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each rules as [title, body] (title)}
					<li class="flex flex-col gap-2 border-t pt-4"><span class="flex items-center gap-2 font-medium"><Marker filled class="text-brand-ink" />{title}</span><span class="text-sm text-muted-foreground">{body}</span></li>
				{/each}
			</ul>
		</section>

		{#each groups as group, i (i)}
			<section class="flex flex-col gap-6 border-t pt-12" aria-labelledby={`group-${group.title}`}>
				<div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end">
					<div class="flex flex-col gap-2">
						<h2 id={`group-${group.title}`} class="text-section font-medium">{group.title} <span class="text-muted-foreground tabular-nums">{group.items.length}</span></h2>
						<p class="text-muted-foreground">{group.line}</p>
					</div>
					<div class="min-w-0">{@render sample(group.title)}</div>
				</div>
				<ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{#each group.items as item (item.id + item.name)}
						<li>
							<a href={href(item.id)} target="_top" class="group flex h-full flex-col gap-1 rounded-control p-4 ring-1 ring-foreground/10 transition-colors outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50">
								<span class="flex items-center gap-2 text-sm font-medium">{item.name}{#if item.fresh}{/if}<ArrowUpRight class="lucide ms-auto size-4 text-muted-foreground transition-colors group-hover:text-foreground" /></span>
								<span class="text-sm text-muted-foreground">{item.use}</span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}

		<section class="flex flex-col gap-6 border-t pt-12">
			<div class="flex flex-col gap-2"><h2 class="text-section font-medium">Stock controls <span class="text-muted-foreground tabular-nums">{stock.length}</span></h2><p class="text-muted-foreground">shadcn-svelte underneath, with the brand's changes: nothing moves, outline buttons stay unfilled, icons at the brand weight.</p></div>
			<ul class="flex flex-wrap gap-2">
				{#each stock as s (s.id)}<li><a href={href(s.id)} target="_top" class="inline-flex rounded-control border px-3 py-1 text-sm text-muted-foreground transition-colors outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{s.name}</a></li>{/each}
			</ul>
		</section>
	</Container>
</div>
