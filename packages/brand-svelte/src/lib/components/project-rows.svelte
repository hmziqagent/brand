<script lang="ts" module>
	export type { ProjectRow } from "@hmziqrs/brand-core/data";
</script>

<script lang="ts">
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import FileCode from "@lucide/svelte/icons/file-code";
	import { cn } from "$brand/brand-utils.js";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";
	import type { ProjectRowsProps } from "@hmziqrs/brand-core/props";
	import { Button } from "$brand/ui/button/index.js";
	import CodeBlock from "./code-block.svelte";
	import Mark from "./mark.svelte";
	import ShaderMaterial from "./shader-material.svelte";
	import Tag from "./tag.svelte";
	import TerminalBody from "./terminal-body.svelte";
	import TerminalLine from "./terminal-line.svelte";
	import TerminalWindow from "./terminal-window.svelte";
	import { brandkit_kit_project_rows_explore } from "$paraglide/messages/brandkit_kit_project_rows_explore.js";
	import { brandkit_kit_project_rows_label } from "$paraglide/messages/brandkit_kit_project_rows_label.js";

	let {
		projects,
		href = "#",
		explore,
		label,
		labels,
		class: className,
		...rest
	}: ProjectRowsProps & { class?: string } = $props();

	const navLabel = $derived(label ?? labels?.label ?? brandkit_kit_project_rows_label());
	const exploreFor = (name: string) => (explore ? `${explore} ${name}` : (labels?.explore?.(name) ?? brandkit_kit_project_rows_explore({ name })));

	let active = $state(0);
	let seen = $state<boolean[]>([true]);
	let rows: HTMLElement[] = $state([]);
	let still = $state(false);
	let px = $state(0);
	let py = $state(0);
	let over = $state(-1);

	$effect(() => {
		still = reducedMotion();
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					const i = rows.indexOf(e.target as HTMLElement);
					if (e.isIntersecting && i >= 0) active = i;
				}
			},
			{ rootMargin: "-40% 0px -40% 0px" },
		);
		const show = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					const i = rows.indexOf(e.target as HTMLElement);
					if (e.isIntersecting && i >= 0) seen[i] = true;
				}
			},
			{ threshold: 0.3 },
		);
		rows.forEach((r) => {
			if (!r) return;
			io.observe(r);
			show.observe(r);
		});
		return () => {
			io.disconnect();
			show.disconnect();
		};
	});

	function pick(i: number) {
		active = i;
		rows[i]?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
	}

	function move(e: PointerEvent, i: number) {
		if (still) return;
		const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
		px = ((e.clientX - r.left) / r.width - 0.5) * 2;
		py = ((e.clientY - r.top) / r.height - 0.5) * 2;
		over = i;
	}
</script>

{#snippet fileIcon()}<FileCode class="lucide" />{/snippet}

<div data-slot="project-rows" class={cn("grid min-w-0 gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12", className)} {...rest}>
	<nav aria-label={navLabel} class="min-w-0">
		<ul class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:overflow-visible">
			{#each projects as p, i (p.id)}
				<li class="shrink-0">
					<button
						type="button"
						aria-current={active === i ? "true" : undefined}
						onclick={() => pick(i)}
						class="group flex w-full items-center gap-3 rounded-card px-3 py-2 text-start text-sm text-muted-foreground ring-1 ring-foreground/10 transition-[color,box-shadow] outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:ring-0 aria-[current=true]:text-foreground aria-[current=true]:ring-primary/60 lg:aria-[current=true]:bg-transparent lg:aria-[current=true]:ring-1 lg:aria-[current=true]:ring-foreground/15"
					>
						<Mark symbol={p.symbol} size={28} class="opacity-60 transition-opacity group-hover:opacity-100 group-aria-[current=true]:opacity-100" />
						<span class="font-medium">{p.name}</span>
						<span aria-hidden="true" class="ms-auto hidden size-2 bg-mark-square lg:group-aria-[current=true]:block"></span>
					</button>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="flex min-w-0 flex-col gap-4">
		{#each projects as p, i (p.id)}
			<article
				bind:this={rows[i]}
				data-active={active === i || undefined}
				data-seen={seen[i] || still || undefined}
				class="group/row grid min-w-0 overflow-hidden rounded-card ring-1 ring-foreground/10 transition-shadow duration-500 data-active:ring-foreground/25 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
			>
				<div class="flex flex-col gap-6 p-6 sm:p-8">
					<p class="text-sm text-muted-foreground">{p.name} · {p.category}</p>
					<h3 class="text-section font-medium text-balance">{p.title}</h3>
					<p class="max-w-[46ch] text-lede text-foreground/85">{p.body}</p>
					<div><Button {href} variant="outline" size="lg">{exploreFor(p.name)}<ArrowUpRight class="lucide" data-icon="inline-end" /></Button></div>
					<ul class="mt-auto flex flex-wrap gap-2 pt-4">
						{#each p.facts as f, fi (fi)}<li><Tag>{f}</Tag></li>{/each}
					</ul>
				</div>
				<div role="presentation" class="relative isolate flex min-h-[22rem] items-center justify-center overflow-hidden p-6 sm:p-12" onpointermove={(e) => move(e, i)} onpointerleave={() => (over = -1)}>
					<span aria-hidden="true" class="absolute -inset-[7%] -z-10 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)]" style:transform={over === i ? `translate3d(${(-px * 2.5).toFixed(2)}%, ${(-py * 2.5).toFixed(2)}%, 0) scale(1.04)` : "none"}>
						<ShaderMaterial preset={p.preset} rendering="image" controls={false} sizes="(min-width: 1280px) 40vw, 100vw" class="absolute inset-0" />
					</span>
					{#if p.panel}
						<div class="dark w-full max-w-[34rem] shadow-overlay">
							{#if p.panel.kind === "terminal"}
								<TerminalWindow title={p.panel.title} class="bg-background/90 backdrop-blur-md">
									<TerminalBody class="min-h-0">
										{#each p.panel.lines as line, k (k)}
											<div class="opacity-0 transition-opacity duration-500 group-data-seen/row:opacity-100 motion-reduce:transition-none" style:transition-delay={`${300 + k * 160}ms`}><TerminalLine {line} /></div>
										{/each}
									</TerminalBody>
								</TerminalWindow>
							{:else}
								<TerminalWindow title={p.panel.title} icon={fileIcon} class="bg-background/90 backdrop-blur-md">
									<CodeBlock code={p.panel.code} lang="rust" copy={false} class="rounded-none border-0 bg-transparent [&_pre]:bg-transparent" />
								</TerminalWindow>
							{/if}
						</div>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</div>
