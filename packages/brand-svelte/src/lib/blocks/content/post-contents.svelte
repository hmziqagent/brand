<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { brandkit_kit_post_contents } from "$paraglide/messages/brandkit_kit_post_contents.js";
	import { type } from "@hmziqrs/brand-core/recipes";
	import List from "@lucide/svelte/icons/list";
	import { cn } from "$brand/brand-utils.js";
	import Toc from "$brand/components/toc.svelte";
	import RailNav from "$brand/components/rail-nav.svelte";
	import { scrollSpy } from "@hmziqrs/brand-core/scroll-spy";
	import type { PostContentsProps } from "@hmziqrs/brand-core/props";

	let {
		items,
		variant = "inline",
		label: labelProp,
		labels,
		numbered = false,
		side = "right",
		progress = "article",
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & PostContentsProps & { class?: string } = $props();

	const label = $derived(labelProp ?? labels?.contents ?? brandkit_kit_post_contents());
	const toc = $derived([...items]);

	let current = $state<string>();
	let open = $state(false);
	let read = $state(0);
	let away = $state(false);
	let nav = $state<HTMLElement>();
	let list = $state<HTMLElement>();
	let marker = $state<{ top: number; height: number }>();
	const ring = 2 * Math.PI * 20;

	$effect(() => scrollSpy(items.map((i) => i.id), (id) => (current = id)));

	$effect(() => {
		if (variant !== "rail" || !nav || !current) return;
		const place = () => {
			const link = nav?.querySelector<HTMLElement>("a[aria-current='location']");
			if (link) marker = { top: link.offsetTop, height: link.offsetHeight };
		};
		place();
		window.addEventListener("resize", place);
		return () => window.removeEventListener("resize", place);
	});

	$effect(() => {
		if (variant !== "float") return;
		const article = document.querySelector<HTMLElement>(progress);
		if (!article) return;
		let frame = 0;
		const measure = () => {
			frame = 0;
			const box = article.getBoundingClientRect();
			read = box.height > 0 ? Math.min(1, Math.max(0, (window.innerHeight - box.top) / box.height)) : 0;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		const seen = new IntersectionObserver(([entry]) => {
			away = !entry?.isIntersecting;
			if (away) open = false;
		});
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		seen.observe(article);
		measure();
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			seen.disconnect();
		};
	});

	$effect(() => {
		if (!list) return;
		const el = list;
		const hold = (event: Event) => {
			if (el.scrollHeight <= el.clientHeight) event.preventDefault();
		};
		el.addEventListener("wheel", hold, { passive: false });
		el.addEventListener("touchmove", hold, { passive: false });
		return () => {
			el.removeEventListener("wheel", hold);
			el.removeEventListener("touchmove", hold);
		};
	});

	$effect(() => {
		if (open) list?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
	});

	const pill = $derived(items.find((i) => i.id === current)?.label ?? items[0]?.label);
</script>

<svelte:window
	onkeydown={(e) => (e.key === "Escape" ? (open = false) : undefined)}
	onhashchange={() => (open = false)}
	onclick={(e) => {
		if (open && nav && !nav.contains(e.target as Node)) open = false;
	}}
/>

{#if variant === "inline"}
	<nav {...rest} data-slot="post-contents" data-variant={variant} aria-label={label} class={cn("rounded-card border px-6 py-6 text-sm", className)}>
		<p class={cn("mb-3", type.label)}>{label}</p>
		<Toc items={toc} {current} {numbered} class="sm:grid sm:grid-cols-2 sm:gap-x-6" />
	</nav>
{:else if variant === "float"}
	<nav
		bind:this={nav}
		{...rest} data-slot="post-contents"
		data-variant={variant}
		data-side={side}
		data-away={away ? "" : undefined}
		aria-label={label}
		class={cn(
			"fixed bottom-4 z-40 transition-opacity duration-200 data-away:invisible data-away:opacity-0 motion-reduce:transition-none",
			"data-[side=left]:left-4 data-[side=right]:right-4",
			className,
		)}
	>
		<div
			bind:this={list}
			data-side={side}
			class={cn(
				"absolute bottom-full mb-2 max-h-[min(24rem,60dvh)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-overlay border bg-background px-4 py-3 text-sm shadow-overlay",
				"data-[side=left]:left-0 data-[side=right]:right-0",
			)}
			hidden={!open}
		>
			<p class={cn("mb-2", type.label)}>{label}</p>
			<Toc items={toc} {current} {numbered} />
		</div>
		<button
			type="button"
			aria-expanded={open}
			onclick={() => (open = !open)}
			class="relative grid size-11 place-items-center rounded-full bg-background text-foreground shadow-overlay outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
		>
			<svg viewBox="0 0 44 44" class="pointer-events-none absolute inset-0 size-full -rotate-90" aria-hidden="true">
				<circle cx="22" cy="22" r="20" fill="none" stroke-width="2" class="stroke-border" />
				<circle
					cx="22"
					cy="22"
					r="20"
					fill="none"
					stroke-width="2"
					stroke-linecap="round"
					stroke-dasharray={ring}
					stroke-dashoffset={ring * (1 - read)}
					class="stroke-primary"
				/>
			</svg>
			<List class="lucide size-4" aria-hidden="true" />
			<span class="sr-only">{label}: {pill}</span>
		</button>
	</nav>
{:else if variant === "rail"}
	<nav bind:this={nav} {...rest} data-slot="post-contents" data-variant={variant} aria-label={label} class={cn("text-sm lg:sticky lg:top-[calc(var(--nav-h,0px)+var(--post-pin,0px)+2rem)] lg:self-start", className)}>
		<p class={cn("mb-3", type.label)}>{label}</p>
		<div class="relative">
			<span
				aria-hidden="true"
				class={cn(
					"pointer-events-none absolute top-0 start-0 w-px bg-primary transition-[transform,height,opacity] duration-300 ease-out motion-reduce:transition-none",
					!marker && "opacity-0",
				)}
				style:transform={marker ? `translateY(${marker.top}px)` : undefined}
				style:height={marker ? `${marker.height}px` : undefined}
			></span>
			<RailNav items={toc} {current} {numbered} />
		</div>
	</nav>
{:else}
	<nav
		{...rest} data-slot="post-contents"
		data-variant={variant}
		aria-label={label}
		class={cn("sticky top-[calc(var(--nav-h,0px)+var(--post-pin,0px)+1rem)] hidden self-start text-sm xl:block", variant === "left" ? "border-s ps-6" : "border-e pe-6", className)}
	>
		<p class={cn("mb-2", type.label)}>{label}</p>
		<Toc items={toc} {current} {numbered} />
	</nav>
{/if}
