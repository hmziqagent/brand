<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import type { Snippet } from 'svelte'
	import paletteCss from '@hmziqrs/brand-core/palette.css?raw'
	import systemCss from '@hmziqrs/brand-core/system.css?raw'
	import { measure } from '@hmziqrs/brand-core/color'
	import ContrastTarget from '../docs/contrast-target.svelte'
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow,
	} from '$brand/ui/table/index.js'

	const { Story } = defineMeta({ title: 'design/base/Tokens' })

	type Token = { name: string; value: string }
	type Swatch = { name: string; colors: Record<string, string> }

	const radius: Token[] = ['button', 'control', 'control-inner', 'chip', 'card', 'card-inner', 'overlay', 'overlay-inner', 'pill'].map((name) => ({ name, value: `--radius-${name}` }))

	const shadow: Token[] = ['raised', 'overlay'].map((name) => ({ name, value: `--shadow-${name}` }))

	const scale = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((px) => ({ name: String(px / 4), value: px / 4 }))

	const functional: Swatch[] = [
		{ name: 'Background', colors: { default: '--background', foreground: '--foreground' } },
		{ name: 'Primary', colors: { default: '--primary', foreground: '--primary-foreground' } },
		{ name: 'Secondary', colors: { default: '--secondary', foreground: '--secondary-foreground' } },
		{ name: 'Accent', colors: { default: '--accent', foreground: '--accent-foreground' } },
		{ name: 'Muted', colors: { default: '--muted', foreground: '--muted-foreground' } },
		{ name: 'Destructive', colors: { default: '--destructive' } },
	]

	const component: Swatch[] = [
		{ name: 'Border', colors: { default: '--border', ring: '--ring' } },
		{ name: 'Card', colors: { default: '--card', foreground: '--card-foreground' } },
		{ name: 'Input', colors: { default: '--input' } },
		{ name: 'Popover', colors: { default: '--popover', foreground: '--popover-foreground' } },
		{
			name: 'Chart',
			colors: { '1': '--chart-1', '2': '--chart-2', '3': '--chart-3', '4': '--chart-4', '5': '--chart-5' },
		},
		{
			name: 'Sidebar',
			colors: {
				background: '--sidebar',
				foreground: '--sidebar-foreground',
				primary: '--sidebar-primary',
				'primary-foreground': '--sidebar-primary-foreground',
				accent: '--sidebar-accent',
				'accent-foreground': '--sidebar-accent-foreground',
				border: '--sidebar-border',
				ring: '--sidebar-ring',
			},
		},
	]

	const families: Token[] = [
		{ name: 'sans', value: '--font-sans' },
		{ name: 'serif', value: '--font-serif' },
		{ name: 'mono', value: '--font-mono' },
	]

	const sizes: Token[] = ['xs', 'sm', 'base', 'lg', 'xl', 'code', 'body', 'lede', 'section', 'headline', 'title', 'figure', 'display'].map((name) => ({
		name,
		value: `--text-${name}`,
	}))

	const weights: Token[] = ['normal', 'medium', 'semibold'].map((name) => ({ name, value: `--font-weight-${name}` }))

	const tracking: Token[] = [
		{ name: 'tighter', value: '--tracking-tighter' },
		{ name: 'tight', value: '--tracking-tight' },
		{ name: 'normal', value: '--tracking-normal' },
		{ name: 'wide', value: '--tracking-wide' },
		{ name: 'wider', value: '--tracking-wider' },
		{ name: 'widest', value: '--tracking-widest' },
	]

	const contrast = measure(`${paletteCss}\n${systemCss}`)
</script>

<script lang="ts">
	import { onMount } from 'svelte'

	let body = $state.raw<CSSStyleDeclaration | null>(null)
	let root = $state.raw<CSSStyleDeclaration | null>(null)

	onMount(() => {
		body = getComputedStyle(document.body)
		root = getComputedStyle(document.documentElement)
	})

	const fromBody = (name: string) => body?.getPropertyValue(name).trim() ?? ''
	const fromRoot = (name: string) => root?.getPropertyValue(name).trim() ?? ''
	const spacingUnit = $derived(body ? parseFloat(body.getPropertyValue('--spacing')) : Number.NaN)
</script>

{#snippet radiusTile(value: string)}
	<div class="flex flex-col items-center gap-2">
		<div class="size-20 border-2 bg-card" style:border-radius={fromBody(value)}></div>
		<p class="text-center text-xs opacity-70">{value}</p>
		<p class="text-center text-xs">{fromBody(value)}</p>
	</div>
{/snippet}

{#snippet shadowTile(value: string)}
	<div class="flex flex-col items-center gap-2">
		<div class="size-20 rounded-control bg-card" style:box-shadow={fromBody(value)}></div>
		<p class="text-center text-xs opacity-70">{value}</p>
		<p class="text-center text-xs">{fromBody(value)}</p>
	</div>
{/snippet}

{#snippet swatchList(colors: Record<string, string>)}
	<div class="flex overflow-clip rounded-control border shadow-raised">
		{#each Object.entries(colors) as [name, value] (value)}
			<div class="flex w-full flex-col gap-1 bg-background pb-3">
				<div class="h-16 w-full" style:background-color={fromRoot(value)}></div>
				<p class="text-center font-semibold">{name}</p>
				<p class="text-center text-xs opacity-70">{value}</p>
				<p class="text-center text-xs">{fromRoot(value)}</p>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet twoColumnHead(label: string, spanClass: string)}
	<TableHeader>
		<TableRow>
			<TableHead>Name</TableHead>
			<TableHead><span class={spanClass}>{label}</span></TableHead>
		</TableRow>
	</TableHeader>
{/snippet}

{#snippet propertyHead()}
	<TableHeader>
		<TableRow>
			<TableHead>Name</TableHead>
			<TableHead>Property</TableHead>
			<TableHead><span class="sr-only">Preview</span></TableHead>
		</TableRow>
	</TableHeader>
{/snippet}

{#snippet typographyRow(token: Token, cssProperty: string)}
	<TableRow>
		<TableCell>{token.name}</TableCell>
		<TableCell>
			{#each fromBody(token.value).split(',') as part (part)}
				<p>{part.trim()}</p>
			{/each}
		</TableCell>
		<TableCell>
			<div class="line-clamp-1" style="{cssProperty}: {fromBody(token.value)}">Typeface</div>
		</TableCell>
	</TableRow>
{/snippet}

{#snippet tokenRows(tokens: Token[], tile: Snippet<[value: string]>)}
	<TableBody>
		{#each tokens as token, i (i)}
			<TableRow>
				<TableCell>{token.name}</TableCell>
				<TableCell>
					{@render tile(token.value)}
				</TableCell>
			</TableRow>
		{/each}
	</TableBody>
{/snippet}

{#snippet swatchRows(groups: Swatch[])}
	<TableBody>
		{#each groups as group, i (i)}
			<TableRow>
				<TableCell>{group.name}</TableCell>
				<TableCell>
					{@render swatchList(group.colors)}
				</TableCell>
			</TableRow>
		{/each}
	</TableBody>
{/snippet}

<Story name="Radius" asChild>
	<Table>
		{@render twoColumnHead('Preview', 'sr-only')}
		{@render tokenRows(radius, radiusTile)}
	</Table>
</Story>

<Story name="Shadow" asChild>
	<Table>
		{@render twoColumnHead('Preview', 'sr-only shadow-overlay')}
		{@render tokenRows(shadow, shadowTile)}
	</Table>
</Story>

<Story name="Spacing" asChild>
	<Table>
		<TableHeader>
			<TableRow>
				<TableHead>Name</TableHead>
				<TableHead>Size</TableHead>
				<TableHead>Pixels</TableHead>
				<TableHead class="hidden sm:table-cell"><span class="sr-only">Preview</span></TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each scale as step, i (i)}
				{#if spacingUnit > 0}
					<TableRow>
						<TableCell>{step.name}</TableCell>
						<TableCell>{spacingUnit * step.value}rem</TableCell>
						<TableCell>{spacingUnit * 16 * step.value}px</TableCell>
						<TableCell class="w-full">
							<div class="border bg-muted">
								<div class="h-4 bg-primary" style="width: {spacingUnit * 16 * step.value}px"></div>
							</div>
						</TableCell>
					</TableRow>
				{/if}
			{/each}
		</TableBody>
	</Table>
</Story>

<Story name="Color-Functional" asChild>
	<Table>
		{@render twoColumnHead('Swatch', 'sr-only')}
		{@render swatchRows(functional)}
	</Table>
</Story>

<Story name="Color-Component" asChild>
	<Table>
		{@render twoColumnHead('Swatch', 'sr-only')}
		{@render swatchRows(component)}
	</Table>
</Story>

<Story name="Color-Contrast" asChild>
	<Table>
		<TableHeader>
			<TableRow>
				<TableHead class="pl-6">Pair</TableHead>
				<TableHead class="text-right">Dark</TableHead>
				<TableHead class="text-right">Light</TableHead>
				<TableHead class="pr-6 text-right">Needs</TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each contrast as result, i (i)}
				<TableRow>
					<TableCell class="pl-6">{result.label}</TableCell>
					<TableCell class="text-right tabular-nums">{result.ratio.dark.toFixed(1)}:1</TableCell>
					<TableCell class="text-right tabular-nums">{result.ratio.light.toFixed(1)}:1</TableCell>
					<TableCell class="pr-6 text-right">
						<ContrastTarget {result} />
					</TableCell>
				</TableRow>
			{/each}
		</TableBody>
	</Table>
</Story>

<Story name="Typography-Font-Family" asChild>
	<Table>
		{@render propertyHead()}
		<TableBody>
			{#each families as token, i (i)}
				{@render typographyRow(token, 'font-family')}
			{/each}
		</TableBody>
	</Table>
</Story>

<Story name="Typography-Font-Size" asChild>
	<Table>
		{@render propertyHead()}
		<TableBody>
			{#each sizes as token, i (i)}
				{@render typographyRow(token, 'font-size')}
			{/each}
		</TableBody>
	</Table>
</Story>

<Story name="Typography-Font-Weight" asChild>
	<Table>
		{@render propertyHead()}
		<TableBody>
			{#each weights as token, i (i)}
				{@render typographyRow(token, 'font-weight')}
			{/each}
		</TableBody>
	</Table>
</Story>

<Story name="Typography-Letter-Spacing" asChild>
	<Table>
		{@render propertyHead()}
		<TableBody>
			{#each tracking as token, i (i)}
				{@render typographyRow(token, 'letter-spacing')}
			{/each}
		</TableBody>
	</Table>
</Story>
