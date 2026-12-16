<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from '@hmziqrs/brand-core/recipes';
	import type { RichBlocksProps } from '@hmziqrs/brand-core/props';
	import { cn } from '$brand/brand-utils.js';
	import Marker from '$brand/components/marker.svelte';
	import CodeBlock from '$brand/components/code-block.svelte';
	import NumberedHeading from '$brand/components/numbered-heading.svelte';
	import RichText from './rich-text.svelte';
	import { brandSite } from '$brand/site.js';

	const site = brandSite();

	let { blocks, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & RichBlocksProps & { class?: string } = $props();
</script>

<div {...rest} data-slot="rich-blocks" class={cn('flex flex-col gap-4 text-base text-foreground/85', className)}>
	{#each blocks as b, i (i)}
		{#if b[0] === 'h'}
			<h4 class="mt-3 text-base font-medium text-foreground">{b[1]}</h4>
		{:else if b[0] === 'ul'}
			<ul class="flex flex-col gap-3">
				{#each b[1] as t, j (j)}
					<li class="grid grid-cols-[0.5rem_minmax(0,1fr)] items-baseline gap-3"><Marker class="-translate-y-[0.1em] text-brand-ink" /><span><RichText text={t} /></span></li>
				{/each}
			</ul>
		{:else if b[0] === 'ol'}
			<ol class="flex list-none flex-col gap-3">
				{#each b[1] as t, j (j)}
					<li class="grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline"><NumberedHeading number={j + 1} class={cn('min-w-0 text-xs', type.number)} /><span><RichText text={t} /></span></li>
				{/each}
			</ol>
		{:else if b[0] === 'code'}
			<CodeBlock code={b[2]} lang={b[1]} class="my-1" />
		{:else if b[0] === 'caps'}
			<div class="rounded-card px-6 py-4 ring-1 ring-primary/45">
				<p class={type.label}>{b[1]}</p>
				<p class="mt-2 text-sm text-foreground/85">{b[2]}</p>
			</div>
		{:else if b[0] === 'defs'}
			<dl class="grid gap-3 sm:grid-cols-2">
				{#each b[1] as [term, text, href], tj (tj)}
					<div class="grid gap-1 border-s border-border ps-6">
						<dt class="font-medium text-foreground">{#if href}<a {href} target={site.isExternal(href) ? '_blank' : undefined} rel={site.isExternal(href) ? 'noreferrer' : undefined} class="hover:text-brand-ink hover:underline">{term}</a>{:else}{term}{/if}</dt>
						<dd class="text-foreground/80"><RichText {text} /></dd>
					</div>
				{/each}
			</dl>
		{:else if b[0] === 'p'}
			<p><RichText text={b[1]} /></p>
		{/if}
	{/each}
</div>
