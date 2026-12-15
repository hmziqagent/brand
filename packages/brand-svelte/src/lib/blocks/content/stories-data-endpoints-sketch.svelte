<script lang="ts">
	import { cn } from '$brand/brand-utils.js';

	let { spot = $bindable(null), class: className }: { spot?: string | null; class?: string } = $props();

	type Tab = { path: string; spot: string; kind: 'md' | 'json' | 'docs' };

	const tabs: Tab[] = [
		{ path: '/posts/vibe-coding-astro-cloudflare.md', spot: 'md', kind: 'md' },
		{ path: '/readme.md', spot: 'md', kind: 'md' },
		{ path: '/api/readme.json', spot: 'json', kind: 'json' },
		{ path: '/api-docs', spot: 'docs', kind: 'docs' }
	];

	const label = (t: Tab) => (t.path.startsWith('/posts/') ? '/posts/{slug}.md' : t.path);

	const post = [
		'Third attempt at a personal blog. The first was Next.js on GitHub Pages. The second was full-stack Rust in Dioxus. Burned out, parked it permanently. Finally got this one built.',
		'',
		'> **TL;DR:** Zero-admin blog on Astro + Cloudflare Pages. Hono worker for newsletters with D1, KV, Queues, and an R2 media pipeline. AI handled implementation, I handled architecture. No JS bloat, free tier everything, auto-deploys on content changes.',
		'',
		'## Framework',
		'',
		"I wanted this to be absolutely minimal. React wasn't an option because of its huge bundle size, and Astro feels close to React. I didn't want to use Svelte because I wanted to try Cloudflare, and Astro has first-class support for it.",
		'',
		'## Architecture'
	];

	const readme = [
		'# blog',
		'',
		'Reusable blog monorepo with an Astro web app, a Cloudflare Worker API, and an Expo native app.',
		'',
		'## Features',
		'',
		'- **TypeScript** — Strict type safety across the monorepo',
		'- **Astro 6** — Static SSG with Content Layer API',
		'- **Cloudflare Workers** — Hono API with D1, KV, Queues, and Email Sending',
		'- **React Native + Expo** — Mobile app sharing the same site contract',
		'- **TailwindCSS v4** — Config-in-CSS, no JS config file',
		'- **Turborepo** — Optimized monorepo build system'
	];

	const json: [string, string][] = [
		['title', 'blog'],
		['source', 'https://github.com/hmziqrs/blog/blob/main/README.md'],
		['content', '# blog\\n\\nReusable blog monorepo with an Astro web app, a Cloudflare Worker API, and an Expo native app.\\n\\n## Features\\n\\n- **TypeScript** — Strict type safety across the monorepo\\n- **Astro 6** — Static SSG with Content Layer API\\n- **Cloudflare Workers** — Hono API with D1, KV, Queues, and Email Sending…']
	];

	const api: [string, string][] = [
		['/api/index.json', 'List all posts'],
		['/api/posts/{slug}.json', 'Get a single post'],
		['/api/categories.json', 'List categories'],
		['/api/category/{category}.json', 'Posts in a category'],
		['/api/tags/index.json', 'List tags'],
		['/api/tags/{tag}.json', 'Posts by tag'],
		['/api/readme.json', 'README content'],
		['/api/v1/author.json', 'Author profile'],
		['/api/{page}.json', 'Page configuration']
	];

	let picked = $state(0);
	let hovered = $state<number | null>(null);
	const pointed = $derived(spot ? tabs.findIndex((t) => t.spot === spot) : -1);
	const showing = $derived(hovered ?? (pointed >= 0 && tabs[picked].spot !== spot ? pointed : picked));
	const tab = $derived(tabs[showing]);
	const id = $props.id();
</script>

<div data-slot="endpoints-sketch" class={cn('flex flex-col', className)}>
	<div role="tablist" aria-label="Endpoints added in 0.0.2" class="flex gap-1 overflow-x-auto border-b border-foreground/10 px-2 py-2">
		{#each tabs as t, i (t.path)}
			<button
				type="button"
				role="tab"
				id={`${id}-tab-${i}`}
				aria-selected={i === showing}
				aria-controls={`${id}-panel`}
				onclick={() => (picked = i)}
				onpointerenter={() => ((hovered = i), (spot = t.spot))}
				onpointerleave={() => ((hovered = null), (spot = null))}
				class="h-7 shrink-0 rounded-control px-3 font-mono text-xs whitespace-nowrap text-foreground/70 transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:bg-foreground/8 aria-selected:text-foreground motion-reduce:transition-none"
			>{label(t)}</button>
		{/each}
	</div>
	<div class="flex items-center gap-2 border-b border-foreground/10 px-4 py-2 font-mono text-xs">
		<span class="inline-flex h-5 items-center rounded-control bg-green/15 px-2 py-0 text-xs font-medium text-green">GET</span>
		<span class="min-w-0 truncate text-foreground">blog.hmziq.rs{tab.path}</span>
	</div>
	<div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${showing}`} class="relative h-[19rem] overflow-hidden px-4 py-4 font-mono text-xs sm:h-[20rem] sm:text-sm">
		{#if tab.kind === 'md'}
			{#each tab.path === '/readme.md' ? readme : post as line, i (i)}
				{#if line === ''}<div class="h-[0.85em]"></div>
				{:else}<p class={cn('whitespace-pre-wrap [overflow-wrap:anywhere]', line.startsWith('#') ? 'font-semibold text-foreground' : line.startsWith('>') ? 'border-l-2 border-primary/50 pl-3 text-foreground/85' : 'text-foreground/85')}>{line}</p>{/if}
			{/each}
		{:else if tab.kind === 'json'}
			<p class="text-foreground/60">{'{'}</p>
			{#each json as [k, v], i (k)}
				<p class="pl-4 [overflow-wrap:anywhere]"><span class="text-foreground/60">"</span><span class="text-brand-ink">{k}</span><span class="text-foreground/60">": "</span><span class="text-foreground/85">{v}</span><span class="text-foreground/60">"{i < json.length - 1 ? ',' : ''}</span></p>
			{/each}
			<p class="text-foreground/60">{'}'}</p>
		{:else}
			<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-sans">
				<p class="text-base font-semibold text-foreground">Hmziq blog API</p>
				<span class="font-mono text-xs text-foreground/70">1.0.0 · OAS 3.1</span>
			</div>
			<p class="mt-2 font-sans text-sm text-foreground/85">JSON API for Hmziq blog. All endpoints are statically generated at build time.</p>
			<ul class="mt-3 flex flex-col gap-2">
				{#each api as [path, what] (path)}
					<li class="flex min-w-0 items-baseline gap-3">
						<span class="w-8 shrink-0 text-xs font-medium text-green">GET</span>
						<span class="min-w-0 flex-1 truncate text-foreground">{path}</span>
						<span class="hidden shrink-0 font-sans text-xs text-foreground/75 sm:inline">{what}</span>
					</li>
				{/each}
			</ul>
		{/if}
		<div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background/90 to-transparent"></div>
	</div>
</div>
