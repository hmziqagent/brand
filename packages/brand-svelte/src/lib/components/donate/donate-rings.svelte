<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { arcs, hash, rng } from "@hmziqrs/brand-core/motion/rings";

	let { seed, color = "var(--primary)", class: className }: { seed: string; color?: string; class?: string } = $props();

	const turned = new Map<number, number>();
	const list = $derived.by(() => {
		const raw = arcs(rng(hash(seed) + 23), { cx: 100, cy: 0, radii: Array.from({ length: 9 }, (_, i) => 11 + i * 11), accent: 3 + (hash(seed) % 3), accentGap: 0.5, gap: [0.1, 0.3] });
		return raw.map((a) => {
			const prev = turned.get(a.r) ?? a.rotate;
			const angle = prev + ((((a.rotate - prev) % 360) + 540) % 360) - 180;
			turned.set(a.r, angle);
			const length = Number(a.dash.split(" ")[0]);
			return { ...a, angle, head: ((length / a.r) * 180) / Math.PI };
		});
	});
</script>

<svg data-slot="donate-rings" viewBox="0 0 100 100" aria-hidden="true" class={cn("pointer-events-none absolute top-0 end-0 h-auto w-[70%] [&_*]:transition-[transform,stroke-dasharray,stroke,stroke-width,opacity] [&_*]:duration-700 [&_*]:ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:[&_*]:transition-none", className)}>
	{#each list as a (a.r)}
		<g style:transform="rotate({a.angle}deg)" style:transform-origin="100px 0px">
			<circle cx="100" cy="0" r={a.r} fill="none" style:stroke={a.accent ? color : "var(--line)"} style:stroke-width={a.accent ? 1 : 0.5} stroke-linecap="round" style:stroke-dasharray={a.dash} />
			<g style:transform="rotate({a.head}deg)" style:transform-origin="100px 0px">
				<circle cx={100 + a.r} cy="0" r="1.8" fill={color} style:opacity={a.accent ? 1 : 0} />
			</g>
		</g>
	{/each}
</svg>
