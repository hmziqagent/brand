<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from '@hmziqrs/brand-core/recipes';
	import type { NotFoundPageProps } from '@hmziqrs/brand-core/props';
	import { cn } from '$brand/brand-utils.js';
	import { brandSite } from '$brand/site.js';
	import { brandkit_kit_not_found_next } from '$paraglide/messages/brandkit_kit_not_found_next.js';
	import Section from '$brand/blocks/site/section.svelte';
	import PageIntro from '$brand/blocks/site/page-intro.svelte';
		import DotName from '$brand/components/dot-name.svelte';
	import Rings from '$brand/components/rings.svelte';
	import PictureCard from '$brand/components/picture-card.svelte';
	import InlineCode from '$brand/components/inline-code.svelte';
	import PagerLink from '$brand/components/pager-link.svelte';

	let { data, art = 'dots', seed = brandSite().id, labels, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & NotFoundPageProps & { class?: string } = $props();

	const pages = $derived(data.next?.pages ?? []);
	const rings = $derived(art === 'rings');
	const status = $derived(data.status ?? '404');
	const actions = $derived(Boolean(data.home || data.docs));
	const nextTitle = $derived(labels?.next ?? brandkit_kit_not_found_next());
	const next = $derived(data.next && (data.next.title || pages.length) ? data.next : undefined);
</script>

<div {...rest} data-slot="not-found-page" class={cn('flex flex-col gap-16 md:gap-24', className)}>
	<Section data-pointer-host class="relative">
		<div class={cn('grid items-center gap-x-16 gap-y-12 md:min-h-[min(60svh,620px)]', art && 'lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]')}>
			<PageIntro title={data.title} lede={data.lede}>
				{#if actions}
					<div class="flex flex-wrap gap-3 pt-2">
						{#if data.home}<PagerLink href={data.home.href} kind="prev" label={data.home.label} class="h-10 gap-2 rounded-button bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground" />{/if}
						{#if data.docs}<PagerLink href={data.docs.href} kind="next" label={data.docs.label} class={data.home ? 'h-10 gap-2 rounded-button border px-6 font-medium text-foreground hover:bg-muted' : 'h-10 gap-2 rounded-button bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground'} />{/if}
					</div>
				{/if}
				{#if (!art || rings) && data.hint}<p class={type.small}>{data.hint}</p>{/if}
			</PageIntro>
			{#if art}
				<div data-slot="not-found-art" class={cn('min-w-0', rings && 'hidden lg:block')}>
					{#if rings}
						<Rings {seed} class="mx-auto w-[min(100%,520px)]" />
					{:else}
						<DotName word={status} label={`${status}, ${data.title}`} class="mx-auto w-[min(100%,620px)] cursor-crosshair" />
					{/if}
					{#if !rings && data.hint}<p class={cn('relative -mt-[10%] text-center', type.small)}>{data.hint}</p>{/if}
				</div>
			{/if}
		</div>
	</Section>

	{#if next}
		<Section title={next.title ?? nextTitle} rule>
			{#snippet aside()}
				{#if next.command || next.line}
					<p class={cn(type.lede, 'max-w-[34rem]')}>{#if next.command}<InlineCode>{next.command}</InlineCode>{/if} {next.line ?? ''}</p>
				{/if}
			{/snippet}
			{#if pages.length > 0}
				<ul class="grid gap-4 md:grid-cols-2">
					{#each pages as p, i (i)}
						<li class="flex min-w-0"><PictureCard title={p.title} dek={p.dek} meta={p.meta} href={p.href} as="h3" class="w-full" /></li>
					{/each}
				</ul>
			{/if}
		</Section>
	{/if}
</div>
