<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { changeSegments, type ChangeSegment } from '@hmziqrs/brand-core/changelog';
	import { cn } from '$brand/brand-utils.js';
	import { brandSite } from '$brand/site.js';

	let { text, class: className, ...rest }: { text: string; class?: string } & HTMLAttributes<HTMLSpanElement> = $props();

	const site = brandSite();
	const external = (href?: string) => site.isExternal(href ?? '');
</script>

{#snippet words(list: ChangeSegment[])}{#each list as s, i (i)}{#if s.kind === 'code'}<code class={cn('rounded-control bg-muted px-2 py-1 font-mono text-[0.88em] text-foreground [font-variant-ligatures:none]', s.value.length <= 28 ? 'whitespace-nowrap' : 'break-words')}>{s.value}</code>{:else if s.kind === 'bold'}<strong class="font-medium text-foreground">{@render words(s.inner ?? [])}</strong>{:else if s.kind === 'link'}<a href={s.href} target={external(s.href) ? '_blank' : undefined} rel={external(s.href) ? 'noreferrer' : undefined} class="text-brand-ink underline decoration-brand-ink/45 underline-offset-3 hover:decoration-brand-ink">{@render words(changeSegments(s.value))}</a>{:else}{s.value}{/if}{/each}{/snippet}

<span {...rest} data-slot="rich-text" class={className}>{@render words(changeSegments(text))}</span>
