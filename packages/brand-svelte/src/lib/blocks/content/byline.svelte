<script lang="ts">
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_post_author_on } from "$paraglide/messages/brandkit_kit_post_author_on.js";
	import { isolate } from "@hmziqrs/brand-core/i18n/format";
	import { brandkit_kit_post_written_by } from "$paraglide/messages/brandkit_kit_post_written_by.js";
	import { platformOf, socialIcon, socialLabel } from "@hmziqrs/brand-core/social";
	import type { BylineProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";
	import { focusRing, type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import Mark from "$brand/components/mark.svelte";
	import SocialIcon from "$brand/components/social-icon.svelte";
	import ThemedImage from "$brand/components/themed-image.svelte";
	import { Button } from "$brand/ui/button/index.js";

	type Author = NonNullable<BylineProps["author"]>;
	type Social = NonNullable<Author["socials"]>[number];

	let {
		author: authorProp,
		label,
		labels,
		socials: showSocials = true,
		name,
		symbol,
		links,
		class: className,
		...rest
	}: BylineProps & Omit<HTMLAttributes<HTMLDivElement>, keyof BylineProps> = $props();

	const legacy: Author | undefined = $derived(
		name
			? {
					name,
					symbol,
					socials: links?.map((l): Social => ({ platform: platformOf(l.label) ?? platformOf(l.href) ?? "link", href: l.href, label: l.label })),
				}
			: undefined,
	);
	const author: Author | undefined = $derived(authorProp ?? legacy ?? brandSite().author);
	const markSymbol = $derived(author?.symbol ?? (author ? author.name.slice(0, 1).toUpperCase() + author.name.slice(1, 2).toLowerCase() : ""));
	const socials: readonly Social[] = $derived(showSocials ? (author?.socials ?? []) : []);
	const avatar = $derived(author?.avatar);
	const writtenBy = $derived(label ?? labels?.writtenBy ?? brandkit_kit_post_written_by());
	const authorOn = $derived(labels?.authorOn ?? ((personName: string, platform: string) => brandkit_kit_post_author_on({ name: isolate(personName), platform })));
</script>

{#if author}
	<div data-slot="byline" class={cn("flex flex-wrap items-center gap-x-3 gap-y-3", className)} {...rest}>
		<span class="flex min-w-0 items-center gap-3">
			{#if avatar}
				<ThemedImage image={avatar} width={36} height={36} class="size-9 shrink-0 rounded-full object-cover ring-1 ring-border" />
			{:else}
				<Mark symbol={markSymbol} size={36} />
			{/if}
			<span class="flex min-w-0 flex-col gap-1">
				<span class={type.label}>{writtenBy}</span>
				{#if author.href}
					<a href={author.href} class={cn("w-fit rounded-control text-sm font-medium text-foreground transition-colors hover:text-brand-ink motion-reduce:transition-none", focusRing)}>
						<bdi>{author.name}</bdi>
					</a>
				{:else}
					<span class="text-sm font-medium text-foreground"><bdi>{author.name}</bdi></span>
				{/if}
			</span>
		</span>
		{#if socials.length > 0}
			<span class="flex items-center gap-1">
				<span class="mx-2 h-6 w-px bg-border" aria-hidden="true"></span>
				{#each socials as s, i (i)}
					{@const glyph = socialIcon(s.platform)}
					{@const words = authorOn(author.name, s.label ?? socialLabel(s.platform))}
					<Button
						href={s.href}
						target="_blank"
						rel="noopener noreferrer"
						variant="ghost"
						size={glyph.kind === "name" ? "sm" : "icon-sm"}
						aria-label={words}
						title={words}
						class="text-muted-foreground hover:text-foreground"
					>
						<SocialIcon platform={s.platform} />
					</Button>
				{/each}
			</span>
		{/if}
	</div>
{/if}
