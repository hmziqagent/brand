<script lang="ts">
	import { socialIcon } from "@hmziqrs/brand-core/social";
	import type { SocialIconProps } from "@hmziqrs/brand-core/props";
	import Link from "@lucide/svelte/icons/link";
	import Mail from "@lucide/svelte/icons/mail";
	import Rss from "@lucide/svelte/icons/rss";
	import { cn } from "$brand/brand-utils.js";
	import BrandIcon from "./brand-icon.svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		platform,
		label,
		class: className,
		...rest
	}: SocialIconProps & Omit<HTMLAttributes<HTMLSpanElement>, "children" | keyof SocialIconProps> = $props();

	const glyph = $derived(socialIcon(platform));
	const lines = { mail: Mail, rss: Rss, link: Link } as const;
	const Line = $derived(glyph.kind === "line" ? lines[glyph.icon] : undefined);
</script>

<span
	data-slot="social-icon"
	data-platform={platform}
	data-kind={glyph.kind}
	role={label && glyph.kind !== "name" ? "img" : undefined}
	aria-label={glyph.kind !== "name" ? label : undefined}
	aria-hidden={label || glyph.kind === "name" ? undefined : "true"}
	class={cn("inline-flex shrink-0 items-center", glyph.kind === "name" && "text-sm font-medium", className)}
	{...rest}
>
	{#if glyph.kind === "logo"}<BrandIcon icon={{ path: glyph.path }} class={glyph.size} />{/if}
	{#if Line}<Line class="lucide size-4" aria-hidden="true" />{/if}
	{#if glyph.kind === "name"}{glyph.text}{/if}
</span>
