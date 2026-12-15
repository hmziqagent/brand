<script lang="ts">
	import type { Snippet } from "svelte";
	import type { BookProps } from "@hmziqrs/brand-core/props";
	import "@hmziqrs/brand-core/book.css";
	import { brandkit_kit_book_turn } from "$paraglide/messages/brandkit_kit_book_turn.js";
	import { brandkit_kit_book_aria } from "$paraglide/messages/brandkit_kit_book_aria.js";
	import { cn } from "$brand/brand-utils.js";
	import { bookPose, bookTilt } from "@hmziqrs/brand-core/motion/book";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";

	let {
		title,
		note,
		tone = "oxide",
		depth = 11,
		rest = [5, 28],
		turned = $bindable(false),
		label,
		labels,
		art,
		back,
		class: className,
		...restAttrs
	}: BookProps & {
		art?: Snippet;
		back?: Snippet;
		class?: string;
	} = $props();

	const tones = { oxide: "band-brand", ink: "dark", paper: "light" } as const;
	const face = $derived(tones[tone]);
	const faceData = $derived(tone === "oxide" ? undefined : tone);
	const action = $derived(label ?? labels?.label ?? brandkit_kit_book_turn());

	let host: HTMLButtonElement | undefined = $state();
	let live = $state<{ rx: number; ry: number } | null>(null);
	const pose = $derived(bookPose(live, turned, rest));

	const move = (e: PointerEvent) => {
		if (e.pointerType !== "mouse" || !host || reducedMotion()) return;
		const r = host.getBoundingClientRect();
		live = bookTilt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
	};
</script>

<button
	bind:this={host}
	type="button"
	onpointermove={move}
	onpointerleave={() => (live = null)}
	onclick={() => (turned = !turned)}
	aria-pressed={turned}
	aria-label={brandkit_kit_book_aria({ title, action })}
	data-slot="book"
	class={cn("relative mx-auto block w-full cursor-pointer rounded-control outline-none [perspective:1400px] focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-8 focus-visible:ring-offset-background", className)}
	style:--d="{depth}cqw" {...restAttrs}>
	<span aria-hidden="true" data-part="shadow" class="absolute -bottom-[6%] start-[10%] block h-[6%] w-[80%] rounded-[50%] blur-lg transition-transform duration-500 ease-out motion-reduce:transition-none" style:transform="translateX({pose.shadowX}%) scaleX({pose.shadowScale})"></span>
	<span class="relative block aspect-[3/4] transition-transform duration-700 ease-out [transform-style:preserve-3d] motion-reduce:transition-none" style:transform="rotateX({pose.x}deg) rotateY({pose.y}deg)">
		<span aria-hidden="true" data-face={faceData} class={cn("absolute inset-0 block overflow-hidden rounded-s-control rounded-e-control p-[9%] text-start [backface-visibility:hidden]", face)} style:transform="rotateY(180deg) translateZ(calc(var(--d) / 2))">
			<span data-part="back-edge" class="absolute inset-y-0 end-0 block w-[4%]"></span>
			<span class="relative flex h-full flex-col">{@render back?.()}</span>
		</span>
		<span aria-hidden="true" data-part="pages" class="absolute top-[1.2%] end-[calc(var(--d)/-2)] bottom-[1.2%] block w-[var(--d)]" style:transform="rotateY(90deg) translateZ(-0.6cqw)"></span>
		<span aria-hidden="true" data-part="pages-h" class="absolute top-[calc(var(--d)/-2)] end-[1.2%] start-[1%] block h-[var(--d)]" style:transform="rotateX(90deg) translateZ(-0.4cqw)"></span>
		<span aria-hidden="true" data-part="pages-h" class="absolute end-[1.2%] bottom-[calc(var(--d)/-2)] start-[1%] block h-[var(--d)]" style:transform="rotateX(-90deg) translateZ(-0.4cqw)"></span>
		<span aria-hidden="true" data-face={faceData} class={cn("absolute top-0 bottom-0 start-[calc(var(--d)/-2)] block w-[var(--d)] rounded-control", face)} style:transform="rotateY(-90deg)">
			<span data-part="spine" class="absolute inset-0 block"></span>
		</span>
		<span data-face={faceData} class={cn("absolute inset-0 block overflow-hidden rounded-s-control rounded-e-control p-[9%] text-start [backface-visibility:hidden]", face)} style:transform="translateZ(calc(var(--d) / 2))">
			<span aria-hidden="true" data-part="crease" class="absolute inset-y-0 start-[4%] block w-px"></span>
			<span aria-hidden="true" data-part="hinge" class="absolute inset-y-0 start-0 block w-[4%]"></span>
			<span aria-hidden="true" data-part="gloss" class="absolute inset-0 block opacity-70"></span>
			<span class="relative flex h-full flex-col">
				<span class="block text-[max(1rem,10cqw)] font-medium text-balance">{title}</span>
				{#if art}<span class="mt-auto block">{@render art()}</span>{/if}
				{#if note}<span class={cn("block text-[max(0.55rem,3.4cqw)] opacity-80", art ? "mt-[8%]" : "mt-auto")}>{note}</span>{/if}
			</span>
		</span>
	</span>
</button>
