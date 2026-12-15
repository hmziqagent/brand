<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { FooterSocialsProps } from "@hmziqrs/brand-core/props";
	import type { Social } from "@hmziqrs/brand-core/vocabulary";
	import { platformOf, socialIcon, socialLabel } from "@hmziqrs/brand-core/social";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_footer_socials } from "$paraglide/messages/brandkit_kit_footer_socials.js";
	import SocialIcon from "./social-icon.svelte";

	type Props = Omit<HTMLAttributes<HTMLUListElement>, keyof FooterSocialsProps | "children" | "class"> &
		FooterSocialsProps & {
			class?: string;
		};

	let { socials, links, labels, class: className, ...rest }: Props = $props();

	const socialsLabel = $derived(labels?.socials ?? brandkit_kit_footer_socials());

	const config = brandSite();
	const list: readonly Social[] = $derived(
		socials ??
			links?.map((l): Social => ({ platform: platformOf(l.label) ?? platformOf(l.href) ?? "link", href: l.href, label: l.label })) ??
			config.socials.map((s) => ({ ...s, href: config.link(s.href) })),
	);
	const shown = $derived(list.filter((s) => s.footer !== false));
</script>

{#if shown.length > 0}
	<ul data-slot="footer-socials" aria-label={socialsLabel} class={cn("-mx-2 flex flex-wrap items-center gap-1", className)} {...rest}>
		{#each shown as s, i (`${s.platform}:${s.href}:${i}`)}
			{@const label = s.label ?? socialLabel(s.platform)}
			{@const named = socialIcon(s.platform).kind === "name"}
			<li>
				<a
					href={s.href}
					aria-label={named ? undefined : label}
					title={label}
					rel={s.platform === "mail" || s.platform === "rss" ? undefined : "me noopener"}
					class={cn(
						"inline-flex h-9 min-w-9 items-center justify-center rounded-button text-foreground transition-colors hover:bg-foreground/6 hover:text-brand-ink motion-reduce:transition-none",
						named && "px-2",
						focusRing,
					)}
				>
					<SocialIcon platform={s.platform} />
				</a>
			</li>
		{/each}
	</ul>
{/if}
