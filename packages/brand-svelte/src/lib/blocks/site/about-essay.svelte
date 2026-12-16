<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { cn } from "$brand/brand-utils.js";
	import Container from "./container.svelte";
	import ButtonLink from "./button-link.svelte";
	import SectionHead from "$brand/blocks/sections/section-head.svelte";
	import CommitmentCards from "$brand/blocks/sections/commitment-cards.svelte";
	import MaterialGrid from "$brand/components/material-grid.svelte";
	import Glass from "$brand/components/glass.svelte";
	import HeroShell from "$brand/blocks/site/hero-shell.svelte";
	import { splitAccent } from "@hmziqrs/brand-core/accent";
	import { brandkit_kit_post_author_on } from "$paraglide/messages/brandkit_kit_post_author_on.js";
	import PictureCard from "$brand/components/picture-card.svelte";
	import BrandIcon from "$brand/components/brand-icon.svelte";
	import ExperienceRail from "$brand/components/experience-rail.svelte";
	import type { AboutEssayData } from "./company-types.js";
	import type { AboutEssayProps } from "@hmziqrs/brand-core/props";

	let {
		data,
		href = "#",
		workHref,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & AboutEssayProps & { data: AboutEssayData; class?: string } = $props();

	const parts = $derived(splitAccent(data.title, data.accent));
	const b = $derived(data.believe);
	const w = $derived(data.who);
	const initials = $derived(data.person.name.split(" ").map((p) => p[0]).join("").slice(0, 2));
</script>

{#snippet stageBlock()}
	<MaterialGrid />
{/snippet}
{#snippet headingBlock()}
	<h1 class="max-w-[11ch] text-title font-semibold text-foreground [text-shadow:0_2px_40px_var(--background),0_0_14px_var(--background)]">{parts.lead}{#if parts.hit}<span class="text-brand-display">{parts.hit}</span>{/if}{parts.tail}</h1>
{/snippet}
{#snippet ledeBlock()}
	<Glass class="mt-6 max-w-[40rem] rounded-card p-6 sm:p-8">
		<p class="text-lg text-pretty text-foreground">{data.lede}</p>
	</Glass>
{/snippet}

<div {...rest} data-slot="about-essay" class={cn("pb-24 md:pb-32", className)}>
	<HeroShell class="border-b border-border py-24 md:py-32 lg:py-32" scrim={false} stage={stageBlock} heading={headingBlock} lede={data.lede ? ledeBlock : undefined} />

	<Container size="wide" class="mt-24 grid gap-12 md:mt-32 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
		<SectionHead title={b.title} layout="stack" titleClass="max-w-[13ch]" class="lg:sticky lg:top-[calc(var(--company-top,0px)+2rem)] lg:self-start" />
		<div class="flex min-w-0 flex-col gap-8 text-xl text-foreground">
			<p>{b.lead.before}<span class="font-medium text-brand-ink">{b.lead.hit}</span>{b.lead.after}</p>
			{#each b.paragraphs as text, pi (pi)}<p>{text}</p>{/each}
		</div>
	</Container>

	<Container size="wide" class="mt-32">
		<CommitmentCards data={data.commitments} />
	</Container>

	<Container size="wide" class="mt-32">
		<section data-slot="stack-cards">
			<SectionHead title={data.stack.title} lede={data.stack.aside} />
			<div class="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
				{#each data.stack.items as d, di (di)}
					<PictureCard href={d.href ?? href} art={d.art} tag={`${d.n} / ${d.name}`} title={d.title} dek={d.dek} meta={d.tools.join(" · ")} as="h3" />
				{/each}
			</div>
			<p class="mt-12 max-w-[46rem] text-lg text-foreground/85">{data.stack.foot}</p>
		</section>
	</Container>

	<Container size="wide" class="mt-32">
		<section data-slot="who-section">
			<div class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
				<SectionHead title={w.title} layout="stack" titleClass="max-w-[14ch]" />
				<div class="flex min-w-0 flex-col gap-6">
					<p class="text-lg text-foreground">{w.body}</p>
					<div class="flex flex-wrap gap-3">
						<ButtonLink href={workHref ?? href} variant="outline" class="max-w-full max-sm:h-auto max-sm:min-h-9 max-sm:py-2 max-sm:whitespace-normal">{w.links.work}</ButtonLink>
						<ButtonLink href={data.person.cv} variant="outline" class="max-w-full max-sm:h-auto max-sm:min-h-9 max-sm:py-2 max-sm:whitespace-normal" target="_blank" rel="noreferrer">{w.links.cv}<ArrowUpRight class="lucide" data-icon="inline-end" /></ButtonLink>
					</div>
				</div>
			</div>
			<div class="mt-16 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
				<article data-slot="person-card" class="flex flex-col gap-4 rounded-card p-6 ring-1 ring-foreground/10 lg:self-start">
					<span class="grid size-14 place-items-center rounded-full text-sm font-medium uppercase ring-1 ring-foreground/15">{initials}</span>
					<div class="flex flex-col gap-1">
						<h3 class="font-medium">{data.person.name}</h3>
						<p class="text-sm text-muted-foreground">{data.person.role} · {data.person.years}</p>
					</div>
					<p class="text-sm text-muted-foreground">{w.bio}</p>
					<div class="mt-auto flex gap-1">
						{#each data.person.links ?? [] as l, i (i)}
							<a href={l.href} aria-label={labels?.authorOn?.(data.person.name, l.label) ?? brandkit_kit_post_author_on({ name: data.person.name, platform: l.label })} class="grid size-8 place-items-center rounded-control text-muted-foreground transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
								<BrandIcon icon={l.icon} class="size-4" />
							</a>
						{/each}
					</div>
				</article>
				<ExperienceRail roles={w.roles} class="min-w-0 lg:ps-6" />
			</div>
		</section>
	</Container>
</div>
