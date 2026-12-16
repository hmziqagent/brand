<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { siGithub } from 'simple-icons';
	import ButtonLink from '$brand/blocks/site/button-link.svelte';
	import SectionBlock from '$brand/blocks/site/section-block.svelte';
	import ProductHero from '$brand/blocks/sections/product-hero.svelte';
	import CatalogSection from '$brand/blocks/sections/catalog-section.svelte';
	import StepsSection from '$brand/blocks/sections/steps-section.svelte';
	import MaterialWash from '$brand/components/material-wash.svelte';
	import StatTile from '$brand/components/stat-tile.svelte';
	import BrandIcon from '$brand/components/brand-icon.svelte';
	import TerminalWindow from '$brand/components/terminal-window.svelte';
	import TerminalBody from '$brand/components/terminal-body.svelte';
	import TerminalLine from '$brand/components/terminal-line.svelte';
	import { localizeHref } from '$brand/i18n/href.js';
	import { baseLocale } from '$paraglide/runtime.js';
	import StepDemo from '#lib/step-demo.svelte';
	import { install, landing } from '#lib/example.js';

	let { data } = $props();

	const docAware = (href: string): string => {
		if (href === '/docs' || href.startsWith('/docs/')) {
			const slug = href.slice('/docs'.length).replace(/^\/|\/$/g, '');
			if (slug && !data.docSlugs.includes(slug)) return localizeHref(href, baseLocale);
		}
		return localizeHref(href);
	};

	let picked = $state(landing.catalog.picked);
</script>

<ProductHero layout="centered" title={landing.hero.title} accent={landing.hero.accent} {install}>
	{#snippet actions()}
		<ButtonLink href={docAware('/docs/installation')} size="lg">{landing.hero.primary}<ArrowRight class="lucide" data-icon="inline-end" /></ButtonLink>
		<ButtonLink href="https://github.com" size="lg" variant="outline"><BrandIcon icon={siGithub} data-icon="inline-start" />{landing.hero.github}</ButtonLink>
	{/snippet}
	{#snippet stage()}<MaterialWash preset="white-sweep" />{/snippet}
	{#snippet visual()}
		<TerminalWindow title={landing.terminalTitle}>
			<TerminalBody>
				{#each landing.terminal as line, i (i)}<TerminalLine {line} />{/each}
			</TerminalBody>
		</TerminalWindow>
	{/snippet}
</ProductHero>

<CatalogSection
	title={landing.catalog.title}
	accent={landing.catalog.accent}
	tags={landing.catalog.tags}
	items={landing.catalog.items}
	bind:picked
>
	<div class="grid grid-cols-2 gap-3 lg:grid-cols-3">
		{#each landing.stats as s, i (s.label)}
			<StatTile {...s} class={i === 0 ? 'col-span-2 lg:col-span-1' : ''} />
		{/each}
	</div>
</CatalogSection>

<StepsSection title={landing.steps.title} steps={landing.steps.items}>
	{#snippet actions()}<ButtonLink href={docAware('/docs/quick-start')} size="lg">{landing.steps.cta}<ArrowRight class="lucide" data-icon="inline-end" /></ButtonLink>{/snippet}
	{#snippet demo(i)}<StepDemo {i} />{/snippet}
</StepsSection>

<SectionBlock title={landing.closing.title} layout="center" pad="none" class="pb-24 sm:pb-32 [&>div]:gap-8">
	<div class="flex flex-wrap justify-center gap-3">
		<ButtonLink href={docAware('/docs/installation')} size="lg">{landing.closing.docs}</ButtonLink>
		<ButtonLink href={localizeHref('/contact')} size="lg" variant="outline">{landing.closing.contact}</ButtonLink>
	</div>
</SectionBlock>
