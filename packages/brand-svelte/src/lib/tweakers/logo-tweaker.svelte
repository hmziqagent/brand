<script module lang="ts">
	import { SIGNATURE_BLOCK_CLASS, logoColors, logoDefaults, wearsMaterial, type LogoLook, type MaterialPart, type SquareMove, type SquareShape, type SurfaceMove, type TextMove } from "@hmziqrs/brand-core/logo";
	import { shaderLooks } from "@hmziqrs/brand-core/shaders/catalog";
	import { brandMaterials } from "@hmziqrs/brand-core/shaders/materials";
	import { LEGACY_KEYS } from "./legacy-keys.js";

	type NumberKey = { [K in keyof LogoLook]: LogoLook[K] extends number ? K : never }[keyof LogoLook];

	const ranges: Record<NumberKey, { min: number; max: number; step: number }> = {
		weight: { min: 300, max: 600, step: 25 },
		tracking: { min: -0.08, max: 0.08, step: 0.005 },
		size: { min: 0.12, max: 0.7, step: 0.01 },
		gap: { min: -0.05, max: 0.4, step: 0.01 },
		lift: { min: -0.2, max: 0.6, step: 0.01 },
		markSize: { min: 0.12, max: 0.6, step: 0.01 },
		corner: { min: 0, max: 50, step: 1 },
		symbolSize: { min: 0.25, max: 0.65, step: 0.01 },
		platePad: { min: 0, max: 1, step: 0.05 },
		plateCorner: { min: 0, max: 1, step: 0.05 },
		squareSeconds: { min: 0.2, max: 6, step: 0.1 },
		squareRest: { min: 0, max: 10, step: 0.1 },
		squareAmount: { min: 0.05, max: 1, step: 0.05 },
		textSeconds: { min: 0.3, max: 6, step: 0.1 },
		textRest: { min: 0, max: 10, step: 0.1 },
		textAmount: { min: 0.05, max: 1, step: 0.05 },
		shineWidth: { min: 0.05, max: 0.6, step: 0.01 },
		materialFill: { min: 0, max: 1, step: 0.05 },
		materialEdge: { min: 0, max: 0.2, step: 0.005 },
		materialZoom: { min: 1, max: 4, step: 0.05 },
		materialX: { min: 0, max: 100, step: 1 },
		materialY: { min: 0, max: 100, step: 1 },
		surfaceSeconds: { min: 0.3, max: 6, step: 0.1 },
		surfaceRest: { min: 0, max: 10, step: 0.1 },
		surfaceAmount: { min: 0.05, max: 1, step: 0.05 },
		delay: { min: 0, max: 5, step: 0.1 },
	}

	const shapes: { value: SquareShape; label: string }[] = [
		{ value: "square", label: "Square" },
		{ value: "rounded", label: "Rounded" },
		{ value: "dot", label: "Dot" },
		{ value: "diamond", label: "Diamond" },
		{ value: "bar", label: "Bar" },
		{ value: "none", label: "None" },
	]
	const squareMoves: { value: SquareMove; label: string }[] = [
		{ value: "still", label: "Still" },
		{ value: "pulse", label: "Pulse" },
		{ value: "fade", label: "Fade" },
		{ value: "ripple", label: "Ripple" },
		{ value: "blink", label: "Blink" },
		{ value: "spin", label: "Spin" },
		{ value: "bounce", label: "Bounce" },
	]
	const textMoves: { value: TextMove; label: string }[] = [
		{ value: "still", label: "Still" },
		{ value: "shimmer", label: "Shimmer" },
		{ value: "wave", label: "Wave" },
		{ value: "type", label: "Type" },
	]
	const surfaceMoves: { value: SurfaceMove; label: string }[] = [
		{ value: "still", label: "Still" },
		{ value: "shimmer", label: "Shimmer" },
		{ value: "breathe", label: "Breathe" },
		{ value: "drift", label: "Drift" },
	]
	const materialParts: { value: MaterialPart; label: string }[] = [
		{ value: "both", label: "Both" },
		{ value: "mark", label: "Mark's tile" },
		{ value: "plate", label: "Wordmark's plate" },
	]
	const materialName = (id: string) => shaderLooks.find((m) => m.id === id)?.name ?? id
	const brandFirst = [...brandMaterials, ...shaderLooks.map((m) => m.id).filter((id) => !(brandMaterials as readonly string[]).includes(id))]

	const choices: Partial<Record<keyof LogoLook, readonly string[]>> = {
		font: ["sans", "mono"],
		shape: shapes.map((s) => s.value),
		squareMove: squareMoves.map((s) => s.value),
		textMove: textMoves.map((s) => s.value),
		surfaceMove: surfaceMoves.map((s) => s.value),
		material: ["none", ...shaderLooks.map((m) => m.id)],
		materialOn: materialParts.map((s) => s.value),
	}

	const colors = logoColors
	const orNone = ["none", ...logoColors] as const
	const noneable: (keyof LogoLook)[] = ["tile", "plate"]

	function logoValue(key: keyof LogoLook, value: unknown): unknown {
		const start = logoDefaults[key]
		if (typeof start === "number") return within(value, ranges[key as NumberKey].min, ranges[key as NumberKey].max)
		if (typeof start === "boolean") return typeof value === "boolean" ? value : undefined
		const choice = choices[key]
		if (choice) return choice.includes(value as string) ? value : undefined
		if (typeof value !== "string") return undefined
		const named = (colors as readonly string[]).includes(value) || (value === "none" && noneable.includes(key))
		return named || CSS.supports("color", value) ? value : undefined
	}

	type Preset = { name: string; note: string; look: Partial<LogoLook> }
	const presets: Preset[] = [
		{ name: "Pulse", note: "The square grows a little and back.", look: { squareMove: "pulse" } },
		{ name: "Ripple", note: "Outlines of the square spread out and fade.", look: { squareMove: "ripple", squareSeconds: 1.8, squareRest: 1.4, squareAmount: 0.55 } },
		{ name: "Cursor", note: "The square is a bar that blinks.", look: { shape: "bar", squareMove: "blink", squareSeconds: 1.1, squareRest: 0 } },
		{ name: "Typewriter", note: "The name types itself, the cursor blinks.", look: { shape: "bar", squareMove: "blink", squareSeconds: 1, squareRest: 0, textMove: "type", textSeconds: 1.4, textRest: 4 } },
		{ name: "Shimmer", note: "Light crosses the letters and the tile.", look: { textMove: "shimmer", surfaceMove: "shimmer" } },
		{ name: "Wave", note: "The letters rise one after another; the square hops.", look: { textMove: "wave", squareMove: "bounce", squareRest: 3 } },
		{ name: "Dot", note: "A round dot instead of the square.", look: { shape: "dot", size: 0.3, markSize: 0.26 } },
		{ name: "Mono", note: "JetBrains Mono letters.", look: { font: "mono", weight: 500, tracking: -0.04 } },
		{ name: "On a plate", note: "The wordmark on a tile of its own.", look: { plate: "foreground", color: "background", surfaceMove: "shimmer" } },
		{ name: "Brand tile", note: "The mark on the brand color.", look: { tile: "mark-square", symbol: "on-brand", markSquare: "on-brand" } },
	]
	const materialPresets: Preset[] = [
		{ name: "Copper", note: "Copper tile and plate, dark letters.", look: { material: "copper-sweep", materialOn: "both", color: "on-brand", symbol: "on-brand", markSquare: "on-brand", square: "on-brand", materialZoom: 1.6 } },
		{ name: "Metal rim", note: "The plain tile in a ring of brushed alloy.", look: { material: "brushed-alloy", materialOn: "mark", materialFill: 0, materialEdge: 0.06, corner: 26 } },
		{ name: "Copper frame", note: "A hammered copper border around the tile and the wordmark.", look: { material: "hammered-copper", materialOn: "both", tile: "background", symbol: "foreground", plate: "background", materialFill: 0, materialEdge: 0.05, platePad: 0.4, plateCorner: 0.3 } },
		{ name: "Carbon", note: "Carbon twill under a veil of the page color.", look: { material: "carbon-twill", materialOn: "both", tile: "background", plate: "background", symbol: "foreground", materialFill: 0.6, materialZoom: 2.2, platePad: 0.4 } },
		{ name: "Black ice", note: "The mark in black ice under a veil of the page color, a rim of bare ice.", look: { material: "black-ice", materialOn: "mark", tile: "background", symbol: "foreground", materialFill: 0.45, materialEdge: 0.04, materialZoom: 2 } },
		{ name: "Foil drift", note: "Folded foil sliding slowly under the letters.", look: { material: "folded-foil", materialOn: "both", tile: "background", plate: "background", symbol: "foreground", materialFill: 0.55, materialZoom: 2.4, surfaceMove: "drift", surfaceSeconds: 6, surfaceRest: 0, surfaceAmount: 1 } },
		{ name: "Alloy sheen", note: "A brushed alloy tile, a band of light crossing it.", look: { material: "brushed-alloy", materialOn: "mark", tile: "background", symbol: "foreground", materialFill: 0.7, materialZoom: 1.8, surfaceMove: "shimmer", surfaceAmount: 0.7 } },
	]

	function fromPasted(pasted: unknown): LogoLook | string {
		const source = ((pasted as { logo?: unknown })?.logo ?? pasted) as Record<string, unknown> | null
		if (!source || typeof source !== "object") return "Those aren't logo settings. Paste what the logo tweaker's Settings tab gives you."
		const next: Record<string, unknown> = { ...logoDefaults }
		let found = 0
		for (const key of Object.keys(logoDefaults) as (keyof LogoLook)[]) {
			const taken = logoValue(key, source[key])
			if (taken === undefined) continue
			next[key] = taken
			found++
		}
		return found ? (next as LogoLook) : "None of those settings belong to the logo. Paste what the logo tweaker's Settings tab gives you."
	}

	const STORE = "brand-logo-tweaks"
	const LEGACY = LEGACY_KEYS.logo

	const em = (v: number) => `${Number(v.toFixed(3))} em`
	const seconds = (v: number) => (v === 0 ? "None" : `${Number(v.toFixed(1))} s`)
	const percent = (v: number) => `${Math.round(v * 100)}%`

	type Show = "all" | "wordmark" | "mark" | "header" | "signature"
	type Backdrop = "page" | "gray" | "brand"
</script>

<script lang="ts">
	import Pause from "@lucide/svelte/icons/pause";
	import Play from "@lucide/svelte/icons/play";
	import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
	import { untrack } from "svelte";
	import { brandSite } from "$brand/site.js";
	import { shaderPosters } from "@hmziqrs/brand-core/shaders/posters";
	import Mark from "$brand/components/mark.svelte";
	import Segmented from "$brand/components/segmented.svelte";
	import Wordmark from "$brand/components/wordmark.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import { Label } from "$brand/ui/label/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { loadSaved, mergeSaved, onSaved, save, within } from "./saved.js";
	import ExportBox, { ColorSetting, Group, Setting, Toggle, TweakerPage } from "./tweaker-parts.svelte";

	let look = $state(loadSaved(STORE, logoDefaults, LEGACY));
	const config = brandSite();
	const family = config.family.sites.length ? config.family.sites : [{ id: config.id, name: config.wordmark, symbol: config.author?.symbol ?? config.wordmark.slice(0, 2).replace(/^./, (c) => c.toUpperCase()), href: "/", note: "", material: null }];
	let site = $state(family[0].name);
	let name = $state(family[0].name);
	let symbol = $state(family[0].symbol);
	let show = $state<Show>("all");
	let mode = $state<"dark" | "light">("dark");
	let backdrop = $state<Backdrop>("page");
	let paused = $state(false);
	let allMaterials = $state(untrack(() => look.material !== "none" && !(brandMaterials as readonly string[]).includes(look.material)));
	const swatch = "min-w-0 overflow-hidden rounded-control border text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary";
	let round = $state(0);

	$effect(() => save(STORE, look));
	$effect(() => onSaved(STORE, (value) => (look = mergeSaved(logoDefaults, value))));

	const set = (patch: Partial<LogoLook>) => (look = { ...look, ...patch });
	const moving = $derived(look.squareMove !== "still" || look.textMove !== "still" || look.surfaceMove !== "still");

	function pickSite(value: string) {
		const f = family.find((s) => s.name === value);
		site = value;
		if (f) {
			name = f.name;
			symbol = f.symbol;
		}
	}

	const slider = (key: NumberKey, label: string, format: (v: number) => string) => ({
		label,
		value: look[key],
		...ranges[key],
		format,
		onChange: (v: number) => set({ [key]: v } as Partial<LogoLook>),
	});
	const color = (key: keyof LogoLook, label: string) => ({
		label,
		value: look[key] as string,
		options: noneable.includes(key) ? orNone : colors,
		onChange: (v: string) => set({ [key]: v } as Partial<LogoLook>),
	});

	const code = $derived(`import settings from "./logo.json"\n\n<Wordmark name="${name}" look={settings.logo} />\n<Mark symbol="${symbol}" size={32} look={settings.logo} />`);

	function load(pasted: unknown) {
		const next = fromPasted(pasted);
		if (typeof next === "string") return next;
		look = next;
		paused = false;
		return undefined;
	}
</script>

{#snippet wordmarkPart(className: string, style?: Record<string, string>, text = name)}
	{#key round}
		<Wordmark name={text || " "} {look} {paused} class={className} {style} />
	{/key}
{/snippet}

{#snippet markPart(size = 20, sym = symbol)}
	{#key round}
		<Mark symbol={sym || " "} {size} {look} {paused} />
	{/key}
{/snippet}

{#snippet wordmarkView()}
	<div class="py-6 text-center">{@render wordmarkPart("text-display")}</div>
{/snippet}

{#snippet markView()}
	<div class="flex flex-wrap items-end justify-center gap-6 py-4">
		{#each [16, 24, 32, 48, 72, 120] as size (size)}
			<span>{@render markPart(size)}</span>
		{/each}
	</div>
{/snippet}

{#snippet headerView()}
	<div class="flex items-center justify-between gap-6 border-b pb-4">
		<span class="flex items-baseline gap-[0.35em] text-lg">
			{@render wordmarkPart("")}
			{#if config.maker}<span class="text-[0.78em] text-muted-foreground">{config.maker}</span>{/if}
		</span>
		<span class="hidden gap-6 text-sm text-muted-foreground sm:flex">
			<span>Projects</span>
			<span>Writing</span>
			<span>About</span>
		</span>
	</div>
{/snippet}

{#snippet signatureView()}
	<div class="@container overflow-hidden border-t pt-12">
		{@render wordmarkPart(`${SIGNATURE_BLOCK_CLASS} text-[33cqw]`, { letterSpacing: `${look.tracking - 0.03}em` }, config.signature || name)}
	</div>
{/snippet}

{#snippet preview()}
	<div class="flex flex-col gap-4">
		<div class="flex flex-wrap items-center gap-3">
			<Segmented
				label="Show"
				options={[
					{ value: "all", label: "Everything" },
					{ value: "wordmark", label: "Wordmark" },
					{ value: "mark", label: "Mark" },
					{ value: "header", label: "Header" },
					{ value: "signature", label: "Signature" },
				]}
				value={show}
				onvaluechange={(v) => (show = v as Show)}
			/>
			<Segmented
				label="Mode"
				options={[
					{ value: "dark", label: "Dark" },
					{ value: "light", label: "Light" },
				]}
				value={mode}
				onvaluechange={(v) => (mode = v as "dark" | "light")}
			/>
			<Segmented
				label="Sits on"
				options={[
					{ value: "page", label: "Page" },
					{ value: "gray", label: "Grey band" },
					{ value: "brand", label: "Brand band" },
				]}
				value={backdrop}
				onvaluechange={(v) => (backdrop = v as Backdrop)}
			/>
			{#if moving}
				<Button variant="outline" size="sm" onclick={() => (paused = !paused)}>
					{#if paused}<Play class="lucide" data-icon="inline-start" />{:else}<Pause class="lucide" data-icon="inline-start" />{/if}
					{paused ? "Play" : "Pause"}
				</Button>
				<Button variant="outline" size="sm" onclick={() => (round += 1)}>
					<RotateCcw class="lucide" data-icon="inline-start" />
					Play again
				</Button>
			{/if}
		</div>
		<div class={cn(mode, "overflow-hidden rounded-card border bg-background p-6 sm:p-12", backdrop === "gray" && "band-gray", backdrop === "brand" && "band-brand")}>
			{#if show === "all"}
				<div class="flex flex-col gap-12">
					{@render headerView()}
					{@render wordmarkView()}
					{@render markView()}
					<div class="flex flex-wrap gap-x-6 gap-y-3 text-sm">
						{#each family as f, i (i)}
							<span class="inline-flex items-center gap-2 text-muted-foreground">
								{@render markPart(20, f.symbol)}
								{f.name}
							</span>
						{/each}
					</div>
					{@render signatureView()}
				</div>
			{:else if show === "wordmark"}
				{@render wordmarkView()}
			{:else if show === "mark"}
				{@render markView()}
			{:else if show === "header"}
				{@render headerView()}
			{:else}
				{@render signatureView()}
			{/if}
		</div>
		<p class="text-sm text-muted-foreground">Visitors who ask their device for reduced motion always see the logo still. Without a look, the Wordmark and Mark are the brand's own logo.</p>
	</div>
{/snippet}

{#snippet nameGroup()}
	<Segmented label="Site" options={family.map((f) => ({ value: f.name, label: f.name }))} value={site} onvaluechange={pickSite} />
	<div class="grid grid-cols-[1fr_6rem] gap-3">
		<div class="flex flex-col gap-2">
			<Label for="logo-name">Name</Label>
			<Input
				id="logo-name"
				value={name}
				oninput={(e) => {
					name = e.currentTarget.value;
					site = "";
				}}
			/>
		</div>
		<div class="flex flex-col gap-2">
			<Label for="logo-symbol">Symbol</Label>
			<Input
				id="logo-symbol"
				value={symbol}
				maxlength={3}
				oninput={(e) => {
					symbol = e.currentTarget.value;
					site = "";
				}}
			/>
		</div>
	</div>
{/snippet}

{#snippet lettersGroup()}
	<Segmented
		label="Font"
		options={[
			{ value: "sans", label: "Onest" },
			{ value: "mono", label: "JetBrains Mono" },
		]}
		value={look.font}
		onvaluechange={(font) => set({ font: font as LogoLook["font"] })}
	/>
	{@render Setting(slider("weight", "Weight", (v) => `${v}`))}
	{@render Setting(slider("tracking", "Letter spacing", em))}
	{@render Toggle({ label: "All lowercase", checked: look.lowercase, onChange: (lowercase) => set({ lowercase }) })}
	{@render ColorSetting(color("color", "Color"))}
{/snippet}

{#snippet squareGroup()}
	<Segmented label="Shape" options={shapes} value={look.shape} onvaluechange={(shape) => set({ shape: shape as SquareShape })} />
	{#if look.shape !== "none"}
		{@render Setting(slider("size", "Size", em))}
		{@render Setting(slider("gap", "Room before it", em))}
		{@render Setting(slider("lift", "Lifted off the baseline", em))}
		{@render ColorSetting(color("square", "Color"))}
	{/if}
{/snippet}

{#snippet markGroup()}
	{@render ColorSetting(color("tile", "Tile"))}
	{@render ColorSetting(color("symbol", "Letters"))}
	{@render ColorSetting(color("markSquare", "Square"))}
	{@render Setting(slider("corner", "Round corners", (v) => (v === 50 ? "Circle" : `${v}%`)))}
	{@render Setting(slider("symbolSize", "Letters' size", em))}
	{@render Setting(slider("markSize", "Square's size", em))}
{/snippet}

{#snippet plateGroup()}
	{@render ColorSetting(color("plate", "Color"))}
	{#if look.plate !== "none" || wearsMaterial(look, "plate")}
		{@render Setting(slider("platePad", "Room inside", em))}
		{@render Setting(slider("plateCorner", "Round corners", em))}
	{/if}
{/snippet}

{#snippet materialGroup()}
	<div class="flex flex-col gap-3">
		<div class="flex items-baseline justify-between gap-4 text-sm">
			<span class="text-muted-foreground">Material</span>
			<span class="font-mono text-sm">{look.material}</span>
		</div>
		<div class="grid grid-cols-4 gap-2">
			<button type="button" aria-pressed={look.material === "none"} onclick={() => set({ material: "none" })} class={swatch}>
				<span class="grid aspect-square w-full place-items-center bg-muted text-xs text-muted-foreground">None</span>
				<span class="block truncate px-2 py-1 text-xs">Plain color</span>
			</button>
			{#each allMaterials ? brandFirst : brandMaterials as id (id)}
				<button type="button" aria-pressed={look.material === id} title={materialName(id)} onclick={() => set({ material: id })} class={swatch}>
					<img src={shaderPosters[id]?.src} alt="" width="960" height="600" loading="lazy" decoding="async" class="aspect-square w-full object-cover" />
					<span class="block truncate px-2 py-1 text-xs">{materialName(id)}</span>
				</button>
			{/each}
		</div>
		<Button variant="ghost" size="sm" class="self-start text-muted-foreground" onclick={() => (allMaterials = !allMaterials)}>
			{allMaterials ? "Only the brand's materials" : `All ${shaderLooks.length} materials`}
		</Button>
	</div>
	{#if look.material !== "none"}
		<Segmented label="Wears it" options={materialParts} value={look.materialOn} onvaluechange={(materialOn) => set({ materialOn: materialOn as MaterialPart })} />
		{@render Setting(slider("materialFill", "Shows on the face", (v) => (v === 0 ? "Border only" : percent(v))))}
		{@render Setting(slider("materialEdge", "Border", (v) => (v === 0 ? "None" : em(v))))}
		{@render Setting(slider("materialZoom", "Zoom", (v) => `${Number(v.toFixed(2))}×`))}
		{@render Setting(slider("materialX", "Across", (v) => `${v}%`))}
		{@render Setting(slider("materialY", "Down", (v) => `${v}%`))}
	{/if}
{/snippet}

{#snippet squareMovesGroup()}
	<Segmented label="How the square moves" options={squareMoves} value={look.squareMove} onvaluechange={(squareMove) => set({ squareMove: squareMove as SquareMove })} />
	{#if look.squareMove !== "still"}
		{@render Setting(slider("squareSeconds", "One move takes", seconds))}
		{@render Setting(slider("squareRest", "Rests between moves", seconds))}
		{#if look.squareMove !== "blink" && look.squareMove !== "spin"}
			{@render Setting(slider("squareAmount", "How much", percent))}
		{/if}
	{/if}
{/snippet}

{#snippet textMovesGroup()}
	<Segmented label="How the letters move" options={textMoves} value={look.textMove} onvaluechange={(textMove) => set({ textMove: textMove as TextMove })} />
	{#if look.textMove !== "still"}
		{@render Setting(slider("textSeconds", "One pass takes", seconds))}
		{@render Setting(slider("textRest", "Rests between passes", seconds))}
		{#if look.textMove === "wave"}
			{@render Setting(slider("textAmount", "How high", percent))}
		{:else if look.textMove === "shimmer"}
			{@render Setting(slider("shineWidth", "Band width", percent))}
			{@render ColorSetting(color("shine", "Band color"))}
		{/if}
	{/if}
{/snippet}

{#snippet surfaceMovesGroup()}
	<Segmented label="How the tile moves" options={surfaceMoves} value={look.surfaceMove} onvaluechange={(surfaceMove) => set({ surfaceMove: surfaceMove as SurfaceMove })} />
	{#if look.surfaceMove !== "still"}
		{@render Setting(slider("surfaceSeconds", "One pass takes", seconds))}
		{@render Setting(slider("surfaceRest", "Rests between passes", seconds))}
		{@render Setting(slider("surfaceAmount", look.surfaceMove === "shimmer" ? "Sheen width" : look.surfaceMove === "drift" ? "How far" : "How much", percent))}
		{#if look.surfaceMove === "drift" && look.material === "none"}
			<p class="text-sm text-muted-foreground">Drift moves the material. Pick one under Material first.</p>
		{/if}
		{#if look.surfaceMove === "shimmer"}
			{@render ColorSetting(color("sheen", "Sheen color"))}
		{/if}
	{/if}
{/snippet}

{#snippet timingGroup()}
	{@render Toggle({ label: "Play once, then stay still", checked: look.once, onChange: (once) => set({ once }) })}
	{@render Setting(slider("delay", "Wait before starting", seconds))}
{/snippet}

{#snippet settings()}
	<section class="flex flex-col gap-4">
		<div class="flex items-center justify-between gap-4">
			<h2 class="text-base font-medium">Start from</h2>
			<Button variant="ghost" size="sm" onclick={() => (look = logoDefaults)} class="text-muted-foreground">
				<RotateCcw class="lucide" data-icon="inline-start" />
				The brand's logo
			</Button>
		</div>
		<div class="flex flex-wrap gap-2">
			{#each presets as p, i (i)}
				<Button variant="outline" size="sm" title={p.note} onclick={() => (look = { ...logoDefaults, ...p.look })}>{p.name}</Button>
			{/each}
		</div>
		<h3 class="text-sm text-muted-foreground">Materials</h3>
		<div class="flex flex-wrap gap-2">
			{#each materialPresets as p, i (i)}
				<Button variant="outline" size="sm" title={p.note} onclick={() => (look = { ...logoDefaults, ...p.look })}>{p.name}</Button>
			{/each}
		</div>
	</section>
	{@render Group({ title: "Name", note: "Pick a site, or type any name and symbol to try.", children: nameGroup })}
	{@render Group({ title: "Letters", children: lettersGroup })}
	{@render Group({ title: "The square", note: "The mark at the end of the name.", children: squareGroup })}
	{@render Group({ title: "The mark", note: "The symbol and square on a tile: favicons, app icons, the family row.", children: markGroup })}
	{@render Group({ title: "Plate", note: "A tile behind the wordmark, for a logo that needs its own background.", children: plateGroup })}
	{@render Group({ title: "Material", note: "A shader material on the tile and the plate: as the whole face, under a veil of the tile or plate color, or only as a border. The colors above set the veil.", children: materialGroup })}
	{@render Group({ title: "The square moves", children: squareMovesGroup })}
	{@render Group({ title: "The letters move", note: "Shimmer runs a band of light across the letters; wave lifts them in turn; type writes them out.", children: textMovesGroup })}
	{@render Group({ title: "The tile and plate move", children: surfaceMovesGroup })}
	{@render Group({ title: "Timing", children: timingGroup })}
	<ExportBox name="logo" settings={{ logo: look }} {code} onLoad={load} />
{/snippet}

{@render TweakerPage({ preview, children: settings })}
