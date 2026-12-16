<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { cn } from "$brand/brand-utils.js";
	import Container from "./container.svelte";
	import OutlineCard from "./outline-card.svelte";
	import FaqSection from "./faq-section.svelte";
	import ContactChannels from "$brand/blocks/content/contact-channels.svelte";
	import BookSteps from "$brand/blocks/sections/book-steps.svelte";
	import Mark from "$brand/components/mark.svelte";
	import Tag from "$brand/components/tag.svelte";
	import StatTile from "$brand/components/stat-tile.svelte";
	import type { ContactDirectData } from "./company-types.js";
	import { brandSite } from "$brand/site.js";
	import type { ContactDirectProps } from "@hmziqrs/brand-core/props";
	import { brandkit_kit_contact_cv } from "$paraglide/messages/brandkit_kit_contact_cv.js";

	let {
		data,
		symbol = brandSite().author?.symbol,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & ContactDirectProps & { data: ContactDirectData; class?: string } = $props();

	const cvLabel = $derived(labels?.cv ?? brandkit_kit_contact_cv());
</script>

<div {...rest} data-slot="contact-direct" class={cn("pb-24 md:pb-32", className)}>
	<Container size="wide" class="grid items-start gap-12 pt-16 md:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
		<div class="min-w-0">
			<h1 class="text-title font-semibold text-foreground">{data.title}</h1>
			{#if data.lede}<p class="mt-8 max-w-[34rem] text-lg text-pretty text-foreground">{data.lede}</p>{/if}
			<OutlineCard class="mt-12 w-full max-w-[30rem] flex-row items-center gap-4 px-6 py-6">
				{#if symbol}<Mark {symbol} size={56} />{/if}
				<div class="flex min-w-0 flex-col gap-2">
					<b class="font-medium">{data.person.name}</b>
					<span class="text-sm text-foreground/80">
						{data.person.role} · {data.person.years} ·
						<a href={data.person.cv} target="_blank" rel="noreferrer" class="inline-flex items-center gap-1 text-brand-ink underline underline-offset-3">{cvLabel}<ArrowUpRight class="lucide size-4" /></a>
					</span>
					<Tag tone="green" marker>{data.person.status}</Tag>
				</div>
			</OutlineCard>
		</div>
		<div class="min-w-0 lg:pt-3">
			{#if data.pick}<p class="mb-6 max-w-[34rem] text-lg text-foreground">{data.pick}</p>{/if}
			<ContactChannels variant="cards" channels={data.channels} note={data.replies} />
		</div>
	</Container>

	<Container size="wide" class="mt-32">
		<BookSteps data={data.how} />
	</Container>

	<Container size="wide" class="mt-24 md:mt-32">
		<section data-slot="fact-tiles">
			<div class="mt-6 grid gap-4 md:grid-cols-3">
				{#each data.facts.items as f, k (k)}
					<StatTile value={f.value} label={f.label} tone={f.oxide ? "oxide" : "outline"} rings={f.oxide ? data.facts.seed : undefined} class="[&>p:first-of-type]:text-figure" />
				{/each}
			</div>
		</section>
	</Container>

	<Container size="wide" class="mt-24 md:mt-32">
		<FaqSection faq={data.faq} class="[--pricing-top:var(--company-top,0px)]" />
	</Container>
</div>
