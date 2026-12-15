<script lang="ts">
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import X from "@lucide/svelte/icons/x";
	import { shaderPosters } from "@hmziqrs/brand-core/shaders/posters";
	import { focusRing } from "@hmziqrs/brand-core/recipes";
	import type { AnnouncementProps, BannerProps } from "@hmziqrs/brand-core/props";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { brandkit_kit_nav_close_announcement } from "$paraglide/messages/brandkit_kit_nav_close_announcement.js";
	import Banner from "./banner.svelte";

	const config = brandSite();

	let {
		announcement,
		storageKey = `${config.id}-announce-dismissed`,
		labels,
		class: className,
		...rest
	}: AnnouncementProps & Omit<HTMLAttributes<HTMLElement>, keyof AnnouncementProps | keyof BannerProps | "children"> = $props();

	const persist = $derived(announcement.id ? `${storageKey}:${announcement.id}` : undefined);
	const poster = $derived((shaderPosters[announcement.preset ?? "copper-sweep"] ?? shaderPosters["copper-sweep"]).src);
	const dismissLabel = $derived(labels?.dismiss ?? brandkit_kit_nav_close_announcement());
</script>

<Banner
	variant="bar"
	{persist}
	data-slot="announcement"
	class={cn("relative border-t-0 bg-cover bg-center p-0", className)}
	style={`background-image: url(${poster})`}
	{...rest}
>
	<div class="relative flex h-10 items-center justify-center ps-6 pe-16">
		<a href={announcement.href} class={cn("dark inline-flex max-w-full items-center gap-2 rounded-full bg-background/85 px-3 py-1 text-xs text-foreground backdrop-blur-md hover:underline", focusRing)}>
			<span aria-hidden="true" class="size-2 shrink-0 bg-primary"></span>
			<span class="truncate">{announcement.text}</span>
			<ArrowRight class="lucide size-4 shrink-0" aria-hidden="true" />
		</a>
		<button type="button" aria-label={dismissLabel} data-banner-dismiss="" class={cn("dark absolute end-6 grid size-7 place-items-center rounded-full bg-background/70 text-foreground backdrop-blur-md hover:bg-background/90", focusRing)}>
			<X class="lucide size-4" aria-hidden="true" />
		</button>
	</div>
</Banner>
