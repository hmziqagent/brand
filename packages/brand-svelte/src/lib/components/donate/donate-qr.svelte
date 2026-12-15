<script lang="ts">
	import { onMount } from "svelte";
	import { cn } from "$brand/brand-utils.js";
	import BrandIcon from "../brand-icon.svelte";
	import { loadQrEncoder, noQr, qrPath, type QrEncoder } from "../crypto-donate.svelte.js";

	let { value, icon, label, paper = "var(--background)", class: className }: { value: string; icon: { path: string }; label: string; paper?: string; class?: string } = $props();

	let encoder: QrEncoder | undefined = $state();
	const qr = $derived(encoder ? qrPath(value, encoder) : noQr);
	onMount(async () => {
		encoder = await loadQrEncoder();
	});
	const hole = $derived(Math.round(qr.size * 0.26));

	let canvas: HTMLCanvasElement | undefined = $state();
	let morphing = $state(false);
	let shown: { size: number; data: boolean[][]; hole: number } | undefined;

	const DURATION = 380;
	const RIPPLE = 420;
	const easeOut = (t: number) => 1 - (1 - t) ** 3;
	const easeIn = (t: number) => t * t * t;

	function inHole(size: number, h: number, x: number, y: number) {
		const a = (size - h) / 2;
		return x >= a - 0.5 && x < a + h + 0.5 && y >= a - 0.5 && y < a + h + 0.5;
	}

	$effect(() => {
		const next = { size: qr.size, data: qr.data, hole };
		const from = shown;
		shown = next;
		if (!from || !canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const cv = canvas;
		const ctx = cv.getContext("2d");
		if (!ctx) return;

		const rect = cv.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		cv.width = Math.round(rect.width * dpr);
		cv.height = Math.round(rect.height * dpr);
		const color = getComputedStyle(cv).color;
		const same = from.size === next.size;
		const reach = Math.SQRT1_2;
		const lag = RIPPLE * 0.45;
		const total = same ? RIPPLE + DURATION : lag + RIPPLE + DURATION;
		morphing = true;

		const draw = (grid: typeof next, at: (x: number, y: number, on: boolean) => number) => {
			const unit = cv.width / (grid.size + 2);
			for (let y = 0; y < grid.size; y++) {
				for (let x = 0; x < grid.size; x++) {
					if (inHole(grid.size, grid.hole, x, y)) continue;
					const k = at(x, y, grid.data[y][x]);
					if (k <= 0) continue;
					const side = unit * k;
					ctx.fillRect((x + 1.5) * unit - side / 2, (y + 1.5) * unit - side / 2, side, side);
				}
			}
		};
		const delay = (grid: typeof next, x: number, y: number) => (Math.hypot(x / grid.size - 0.5, y / grid.size - 0.5) / reach) * RIPPLE;

		const start = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const t = now - start;
			ctx.clearRect(0, 0, cv.width, cv.height);
			ctx.fillStyle = color;
			if (same) {
				draw(next, (x, y, on) => {
					const was = from.data[y][x];
					const p = Math.min(1, Math.max(0, (t - delay(next, x, y)) / DURATION));
					if (on && was) return 1;
					if (on) return easeOut(p);
					if (was) return 1 - easeIn(p);
					return 0;
				});
			} else {
				draw(from, (x, y, on) => (on ? 1 - easeIn(Math.min(1, Math.max(0, (t - delay(from, x, y)) / DURATION))) : 0));
				draw(next, (x, y, on) => (on ? easeOut(Math.min(1, Math.max(0, (t - lag - delay(next, x, y)) / DURATION))) : 0));
			}
			if (t < total) frame = requestAnimationFrame(tick);
			else morphing = false;
		});
		return () => {
			cancelAnimationFrame(frame);
			morphing = false;
		};
	});
</script>

<div data-slot="donate-qr" role="img" aria-label={label} class={cn("aspect-square rounded-card p-[7%]", className)} style:background-color={paper}>
	<div class="relative size-full">
		<svg viewBox="-1 -1 {qr.size + 2} {qr.size + 2}" shape-rendering="crispEdges" aria-hidden="true" class={cn("size-full", morphing && "invisible")}>
			<path d={qr.d} fill="currentColor" />
			<rect x={(qr.size - hole) / 2} y={(qr.size - hole) / 2} width={hole} height={hole} rx="1.5" fill={paper} />
		</svg>
		<canvas bind:this={canvas} aria-hidden="true" class={cn("absolute inset-0 size-full", !morphing && "invisible")}></canvas>
		<span class="absolute inset-0 grid place-items-center"><BrandIcon {icon} class="size-[16%]" /></span>
	</div>
</div>
