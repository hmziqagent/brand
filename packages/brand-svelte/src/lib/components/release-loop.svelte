<script lang="ts" module>
	import type { ReleaseInstaller, ReleaseStep } from "@hmziqrs/brand-core/data";

	export type { ReleaseInstaller, ReleaseStep };

	export const releaseSteps: ReleaseStep[] = [
		{ label: "tag", detail: "git push --tags", log: "Tagged v{version} on main." },
		{ label: "build", detail: "on native runners", log: "Built dmg, msi, AppImage and deb." },
		{ label: "sign", detail: "your keys · ed25519", log: "Signed the installers and the update manifest." },
		{ label: "update", detail: "checked on launch", log: "Apps on {previous} offer the update at next launch." },
	];

	export const releaseInstallers: ReleaseInstaller[] = [
		{ os: "mac", target: "aarch64-apple-darwin", file: "Fieldnotes-{version}-arm64.dmg", sign: "signed + notarized", size: "11.8 MB" },
		{ os: "mac", target: "x86_64-apple-darwin", file: "Fieldnotes-{version}-x64.dmg", sign: "signed + notarized", size: "12.4 MB" },
		{ os: "windows", target: "x86_64-pc-windows-msvc", file: "Fieldnotes-{version}-x64.msi", sign: "Authenticode", size: "9.6 MB" },
		{ os: "linux", target: "x86_64-unknown-linux-gnu", file: "Fieldnotes-{version}.AppImage", sign: "detached .sig", size: "14.1 MB" },
		{ os: "linux", target: "x86_64-unknown-linux-gnu", file: "fieldnotes_{version}_amd64.deb", sign: "detached .sig", size: "10.2 MB" },
	];
</script>

<script lang="ts">
	import { type } from "@hmziqrs/brand-core/recipes";
	import type { ReleaseLoopProps } from "@hmziqrs/brand-core/props";
	import Check from "@lucide/svelte/icons/check";
	import KeyRound from "@lucide/svelte/icons/key-round";
	import { siApple, siLinux } from "simple-icons";
	import { cn } from "$brand/brand-utils.js";
	import { reducedMotion } from "@hmziqrs/brand-core/motion/canvas";
	import { advanceLoop, bumpPatch, fillVersion, installerStatuses, installerView, loopHeight, loopPath, loopPoint, loopStage, loopStart, loopStops, loopWidth, nearestOnLoop } from "@hmziqrs/brand-core/motion/release-loop";
	import { brandkit_kit_release_loop_installers } from "$paraglide/messages/brandkit_kit_release_loop_installers.js";
	import { brandkit_kit_release_loop_label } from "$paraglide/messages/brandkit_kit_release_loop_label.js";
	import BrandIcon from "./brand-icon.svelte";

	let {
		version = "0.3.1",
		steps = releaseSteps,
		installers = releaseInstallers,
		label: labelProp,
		listLabel: listLabelProp,
		labels,
		class: className,
		...rest
	}: ReleaseLoopProps & { class?: string } = $props();

	const label = $derived(labelProp ?? labels?.label ?? brandkit_kit_release_loop_label());
	const listLabel = $derived(listLabelProp ?? labels?.installers ?? brandkit_kit_release_loop_installers());

	const siWindows = { path: "M0 3.449 9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" };
	const icon = (os: string) => (os === "mac" ? siApple : os === "linux" ? siLinux : siWindows);

	let progress = $state(loopStart);
	let target = $state<number | null>(null);
	let box: HTMLDivElement | undefined = $state();
	let root: HTMLDivElement | undefined = $state();

	const previous = $derived(bumpPatch(version, -1));
	const stage = $derived(loopStage(progress));
	const point = $derived(loopPoint(progress));
	const logs = $derived(steps.map((s) => fillVersion(s.log, version, previous)));
	const log = $derived(logs[stage.active] ?? "");
	const statuses = $derived([...new Set(installers.flatMap((r) => installerStatuses(r.sign)))]);
	const status = (state: string, sign: string) => (state === "signed" ? sign : state);

	$effect(() => {
		if (!root || reducedMotion()) return;
		let raf = 0;
		let prev = 0;
		let visible = true;
		const io = new IntersectionObserver((e) => (visible = e.some((x) => x.isIntersecting)));
		io.observe(root);
		const frame = (now: number) => {
			raf = requestAnimationFrame(frame);
			const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0;
			prev = now;
			if (!visible) return;
			progress = advanceLoop(progress, target, dt);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
		};
	});

	function aim(e: PointerEvent) {
		if (!box) return;
		const r = box.getBoundingClientRect();
		target = nearestOnLoop(((e.clientX - r.left) / r.width) * loopWidth, ((e.clientY - r.top) / r.height) * loopHeight);
	}
</script>

<div bind:this={root} data-slot="release-loop" class={cn("grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center lg:gap-12", className)} {...rest}>
	<div class="min-w-0 sm:py-16">
		<div
			bind:this={box}
			role="presentation"
			dir="ltr"
			class="relative mx-auto hidden w-full max-w-[1000px] cursor-crosshair touch-pan-y sm:block"
			style:aspect-ratio={`${loopWidth} / ${loopHeight}`}
			onpointermove={aim}
			onpointerleave={() => (target = null)}
		>
			<svg viewBox="0 0 {loopWidth} {loopHeight}" class="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
				<path d={loopPath} fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 6" />
				<path d={loopPath} fill="none" stroke="var(--primary)" stroke-width="2" pathLength="1" stroke-dasharray="0.08 0.92" stroke-dashoffset={0.08 - progress} stroke-linecap="round" />
				{#each loopStops as s, n (n)}
					<circle cx={s.x} cy={s.y} r={n === stage.active ? 8 : 5} fill={n === stage.active ? "var(--primary)" : "var(--background)"} stroke={n === stage.active ? "var(--primary)" : "var(--muted-foreground)"} stroke-width="1.5" />
				{/each}
				<circle cx={point.x} cy={point.y} r="4.5" fill="var(--primary)" />
			</svg>
			{#each steps as step, n (n)}
				{@const s = loopStops[n]}
				<div
					class={cn(
						"pointer-events-none absolute w-40 -translate-x-1/2 text-center",
						n === 0 && "-translate-y-[calc(100%+16px)]",
						n === 2 && "translate-y-[16px]",
						n === 1 && "-translate-y-1/2 translate-x-[calc(-100%-20px)] text-end",
						n === 3 && "translate-x-[20px] -translate-y-1/2 text-start",
					)}
					style:left="{(s.x / loopWidth) * 100}%"
					style:top="{(s.y / loopHeight) * 100}%"
				>
					<p data-active={n === stage.active || undefined} class="text-sm font-medium text-foreground data-active:text-brand-ink">{step.label}</p>
					<p class="mt-1 text-xs text-muted-foreground">{step.detail}</p>
				</div>
			{/each}
			<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[27%] text-center">
				<p class={type.label}>{label}</p>
				<p class="mt-1 text-figure leading-none font-medium text-foreground tabular-nums">v{version}</p>
				<p class="mt-3 grid max-w-[30ch] text-sm text-foreground/85 *:col-start-1 *:row-start-1">{#each logs as l, n (n)}<span aria-hidden="true" class="invisible">{l}</span>{/each}<span>{log}</span></p>
			</div>
		</div>

		<div class="sm:hidden">
			<div class="rounded-card p-6 text-center ring-1 ring-foreground/10">
				<p class={type.label}>{label}</p>
				<p class="mt-1 text-section leading-none font-medium tabular-nums">v{version}</p>
				<p class="mt-3 grid text-sm text-foreground/85 *:col-start-1 *:row-start-1">{#each logs as l, n (n)}<span aria-hidden="true" class="invisible">{l}</span>{/each}<span>{log}</span></p>
			</div>
			<ol class="mt-3 grid grid-cols-2 gap-2">
				{#each steps as step, n (n)}
					<li data-active={n === stage.active || undefined} class="group/step rounded-card p-3 ring-1 ring-foreground/10 transition-shadow data-active:ring-primary">
						<p class="text-sm font-medium text-foreground group-data-active/step:text-brand-ink"><span class="text-muted-foreground tabular-nums">0{n + 1}</span> {step.label}</p>
						<p class="mt-1 text-xs text-muted-foreground">{step.detail}</p>
					</li>
				{/each}
			</ol>
		</div>
	</div>

	<ul class="flex min-w-0 flex-col gap-2" aria-label={listLabel}>
		{#each installers as r, i (i)}
			{@const st = installerView(stage.active, stage.phase, i)}
			<li
				data-state={st.state}
				data-busy={st.busy || undefined}
				data-bar={st.bar || undefined}
				class="group/row flex min-w-0 items-center gap-3 rounded-card px-4 py-3 ring-1 ring-foreground/10 transition-shadow duration-300 hover:ring-primary/60 data-busy:not-hover:ring-primary/40 motion-reduce:transition-none"
			>
				<span class="grid size-8 shrink-0 place-items-center rounded-control ring-1 ring-foreground/10"><BrandIcon icon={icon(r.os)} class="size-4" /></span>
				<span class="flex min-w-0 flex-1 flex-col gap-1">
					<span class="truncate font-mono text-sm text-foreground">{fillVersion(r.file, version, previous)}</span>
					<span class="grid h-4 items-center *:col-start-1 *:row-start-1">
						<span class="invisible h-1 overflow-hidden rounded-full bg-foreground/10 group-data-bar/row:visible"><span class="block h-full rounded-full bg-primary" style:width={`${st.share * 100}%`}></span></span>
						<span class="truncate font-mono text-xs text-muted-foreground group-data-bar/row:invisible">{r.target}</span>
					</span>
				</span>
				<span class="flex shrink-0 flex-col items-end gap-1 text-end">
					<span class="grid text-xs text-muted-foreground *:col-start-1 *:row-start-1 group-data-[state=published]/row:text-foreground group-data-[state=signed]/row:text-foreground">
						{#each statuses as s, n (n)}<span aria-hidden="true" class="invisible ps-6">{s}</span>{/each}
						<span class="flex items-center justify-end gap-2">
							<span class="grid size-4 place-items-center *:col-start-1 *:row-start-1">
								<i class="invisible size-2 rounded-full bg-green group-data-[state=published]/row:visible"></i>
								<Check class="lucide invisible size-4 text-green group-data-[state=signed]/row:visible" />
								<KeyRound class="lucide invisible size-4 group-data-[state=signing]/row:visible" />
							</span>
							<span>{status(st.state, r.sign)}</span>
						</span>
					</span>
					<span class="text-xs text-muted-foreground tabular-nums">{r.size}</span>
				</span>
			</li>
		{/each}
	</ul>
</div>
