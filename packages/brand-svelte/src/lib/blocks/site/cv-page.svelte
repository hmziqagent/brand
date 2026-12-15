<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { type } from '@hmziqrs/brand-core/recipes';
	import { cvLatest, cvProjectItems, cvProjectsLine, cvRoleKey, type CvData } from '@hmziqrs/brand-core/cv-page';
	import Printer from '@lucide/svelte/icons/printer';
	import Download from '@lucide/svelte/icons/download';
	import { socialIcon, type SocialPlatform } from '@hmziqrs/brand-core/social';
	import { cn } from '$brand/brand-utils.js';
	import Container from '$brand/blocks/site/container.svelte';
	import ButtonLink from '$brand/blocks/site/button-link.svelte';
	import { Button } from '$brand/ui/button/index.js';
	import Tag from '$brand/components/tag.svelte';
	import Marker from '$brand/components/marker.svelte';
	import SocialIcon from '$brand/components/social-icon.svelte';
	import PictureGrid from '$brand/components/picture-grid.svelte';
	import ReleaseTimeline from '$brand/blocks/content/release-timeline.svelte';
	import type { Release } from '$brand/blocks/content/types.js';
	import type { CvPageProps } from '@hmziqrs/brand-core/props';
	import { brandkit_cv_contact } from '$paraglide/messages/brandkit_cv_contact.js';
	import { brandkit_cv_experience } from '$paraglide/messages/brandkit_cv_experience.js';
	import { brandkit_cv_print } from '$paraglide/messages/brandkit_cv_print.js';
	import { brandkit_cv_projects } from '$paraglide/messages/brandkit_cv_projects.js';
	import { brandkit_cv_projects_kind } from '$paraglide/messages/brandkit_cv_projects_kind.js';
	import { brandkit_cv_skills } from '$paraglide/messages/brandkit_cv_skills.js';
	import { brandkit_cv_stack } from '$paraglide/messages/brandkit_cv_stack.js';

	let { data: cv, labels, class: className, ...rest }: Omit<HTMLAttributes<HTMLElement>, "class"> & CvPageProps & { class?: string } = $props();

	const contactLabel = $derived(labels?.contact ?? brandkit_cv_contact());
	const experienceLabel = $derived(labels?.experience ?? brandkit_cv_experience());
	const skillsLabel = $derived(labels?.skills ?? brandkit_cv_skills());
	const projectsLabel = $derived(labels?.projects ?? brandkit_cv_projects());
	const printLabel = $derived(labels?.print ?? brandkit_cv_print());
	const kindLabel = $derived(labels?.kind ?? brandkit_cv_projects_kind());
	const stackLabel = (org: string) => labels?.stack?.(org) ?? brandkit_cv_stack({ org });

	const platformFor = (id: CvData['contact'][number]['id']): SocialPlatform => (id === 'email' ? 'mail' : id);
	const named = (id: CvData['contact'][number]['id']) => socialIcon(platformFor(id)).kind === 'name';
	const rail = $derived<Release[]>(cv.roles.map((r) => ({ v: cvRoleKey(r), date: '', groups: [] })));
	const latest = $derived(cvLatest(cv.roles));
	const projects = $derived(cvProjectItems(cv.projects));
	const head = 'text-section font-semibold text-foreground print:break-after-avoid print:text-[20pt]';
</script>

{#snippet role(_r: Release, i: number)}
	{@const x = cv.roles[i]}
	<div class="flex min-w-0 flex-col gap-3 print:gap-2">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
			<h3 class="text-section font-semibold text-foreground print:text-[13pt]">{x.org}</h3>
			<Tag tone={x.tone}>{x.type}</Tag>
		</div>
		<p class="-mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
			<span class="text-base font-medium text-foreground">{x.role}</span>
			<span class={cn('text-sm', x.now ? 'text-brand-ink' : 'text-muted-foreground')}>{x.dates}</span>
		</p>
		<ul class="mt-1 flex max-w-[52rem] flex-col gap-3 print:gap-1">
			{#each x.lines as line, k (k)}
				<li class="grid grid-cols-[0.5rem_minmax(0,1fr)] items-baseline gap-3 text-base text-foreground/90 print:text-[9.5pt]"><Marker class="-translate-y-[0.1em] text-brand-ink" /><span>{line}</span></li>
			{/each}
		</ul>
		<ul class="mt-1 flex flex-wrap gap-2" aria-label={stackLabel(x.org)}>
			{#each x.stack as s, k (k)}<li><Tag>{s}</Tag></li>{/each}
		</ul>
	</div>
{/snippet}

<div {...rest} data-slot="cv-page" class={cn('cv pb-24 md:pb-32 print:pb-0', className)}>
	<Container size="wide" class="grid items-start gap-x-16 gap-y-12 pt-16 md:pt-24 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] print:grid-cols-[minmax(0,1.6fr)_minmax(0,0.6fr)] print:gap-x-8 print:pt-0">
		<header class="min-w-0">
			<h1 class="text-title font-semibold text-foreground print:mt-2 print:text-[30pt]">{cv.name}</h1>
			<p class="mt-6 text-lg font-medium text-foreground print:mt-2 print:text-[9pt]">{cv.role}</p>
			<p class={cn(type.small, 'mt-2 print:mt-1 print:text-[8pt]')}>{cv.updated}</p>
			<div class="mt-8 flex max-w-[44rem] flex-col gap-4 print:mt-3 print:gap-2">
				{#each cv.about as p, i (i)}
					<p class={cn('text-lede text-pretty print:text-[10pt]', i ? 'text-foreground/80' : 'text-foreground')}>{p}</p>
				{/each}
			</div>
		</header>

		<aside aria-label={contactLabel} class="flex min-w-0 flex-col gap-8 lg:pt-12 print:gap-3 print:pt-6">
			<ul class="flex flex-col">
				{#each cv.contact as c (c.id)}
					<li>
						<a href={c.href} target={c.id === 'email' ? undefined : '_blank'} rel="noreferrer" class="group flex items-center gap-3 border-b border-border py-3 text-base text-foreground transition-colors hover:text-brand-ink motion-reduce:transition-none print:py-1 print:text-[9.5pt]">
							{#if named(c.id)}
								<span aria-hidden="true" class="size-8 shrink-0 print:size-5"></span>
							{:else}
								<span class="grid size-8 place-items-center rounded-full ring-1 ring-foreground/15 transition-shadow group-hover:ring-primary/60 motion-reduce:transition-none print:size-5 print:ring-0">
									<SocialIcon platform={platformFor(c.id)} />
								</span>
							{/if}
							{c.label}
						</a>
					</li>
				{/each}
			</ul>
			<div class="flex flex-col gap-3 print:hidden">
				<p class={type.label}>{cv.download.title}</p>
				<div class="flex flex-wrap gap-2">
					{#each cv.download.files as [label, href], k (k)}
						<ButtonLink {href} variant="outline" target="_blank" rel="noreferrer"><Download class="lucide" data-icon="inline-start" />{label}</ButtonLink>
					{/each}
					<Button onclick={() => window.print()}><Printer class="lucide" data-icon="inline-start" />{printLabel}</Button>
				</div>
			</div>
		</aside>
	</Container>

	<Container size="wide" class="mt-32 md:mt-32 print:mt-8">
		<section aria-labelledby="cv-experience" class="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.5fr)_minmax(0,1.5fr)] print:block">
			<div class="lg:sticky lg:top-[calc(var(--pages-top,0px)+2rem)] lg:self-start">
				<h2 id="cv-experience" class={head}>{experienceLabel}</h2>
				<p class={cn('mt-4 print:mt-1 print:mb-4', type.small)}>{cv.span}</p>
			</div>
			<ReleaseTimeline releases={rail} rail {latest} item={role} class="min-w-0" />
		</section>
	</Container>

	<Container size="wide" class="mt-32 md:mt-32 print:mt-8">
		<section aria-labelledby="cv-skills" class="print:break-inside-avoid grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.5fr)_minmax(0,1.5fr)] print:block">
			<h2 id="cv-skills" class={cn(head, 'print:mb-3')}>{skillsLabel}</h2>
			<div class="grid gap-12 sm:grid-cols-3 print:grid-cols-3 print:gap-6">
				{#each cv.skills as g, k (k)}
					<div class="min-w-0">
						<h3 class={cn('border-b border-border pb-3 print:pb-1', type.label)}>{g.group}</h3>
						<ul class="mt-4 flex flex-wrap gap-2 print:mt-2">
							{#each g.items as s, k (k)}<li><Tag class="h-7 px-3 text-sm print:h-5 print:px-2 print:text-[8pt]">{s}</Tag></li>{/each}
						</ul>
					</div>
				{/each}
			</div>
		</section>
	</Container>

	<Container size="wide" class="mt-32 md:mt-32 print:mt-8">
		<section aria-labelledby="cv-projects">
			<div class="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
				<h2 id="cv-projects" class={head}>{projectsLabel}</h2>
				<p class={type.small}>{cvProjectsLine(cv.projects, cv.counts)}</p>
			</div>
			<PictureGrid items={projects} filter={kindLabel} class="mt-12 print:mt-4" />
		</section>
	</Container>

	<Container size="wide" class="mt-12 hidden print:block"><p class="text-[8pt] text-foreground/70">{cv.legal}</p></Container>
</div>

<style>
	@media print {
		@page {
			margin: 14mm;
		}
		:global(html:has([data-slot='cv-page'])),
		:global(html.dark:has([data-slot='cv-page'])) {
			--background: white;
			--foreground: black;
			--card: white;
			--card-foreground: black;
			--muted: color-mix(in oklab, black 5%, white);
			--muted-foreground: color-mix(in oklab, black 68%, white);
			--secondary: color-mix(in oklab, black 6%, white);
			--secondary-foreground: black;
			--border: color-mix(in oklab, black 16%, white);
			--primary: var(--oxide-ink);
			color-scheme: light;
			background: white;
		}
		.cv :global([data-slot='picture-grid'] > [role='radiogroup']),
		.cv :global([data-slot='picture-card'] > span:first-child) {
			display: none;
		}
		.cv :global([data-slot='picture-grid'] > div) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			row-gap: 10px;
		}
		.cv :global([data-slot='picture-card']) {
			gap: 2px;
			break-inside: avoid;
		}
		.cv :global([data-slot='picture-card'] > span) {
			font-size: 9pt;
		}
		.cv :global([data-slot='release-timeline'] > li) {
			padding-bottom: 14px;
			break-inside: avoid;
		}
		.cv :global([data-slot='release-timeline'] > span + span) {
			display: none;
		}
		.cv :global([data-slot='tag']) {
			font-size: 7.5pt;
		}
	}
</style>
