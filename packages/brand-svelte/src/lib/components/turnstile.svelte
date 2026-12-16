<script lang="ts" module>
	export type TurnstileOptions = {
		sitekey: string;
		action?: string;
		cData?: string;
		size?: "normal" | "flexible" | "compact";
		appearance?: "always" | "execute" | "interaction-only";
		language?: string;
		responseFieldName?: string;
	};

	type TurnstileApi = {
		render: (container: HTMLElement, options: Record<string, unknown>) => string | null | undefined;
		remove: (widget: string) => void;
	};
	type TurnstileWindow = Window & { turnstile?: TurnstileApi; brandTurnstileReady?: () => void };

	const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=brandTurnstileReady";
	let api: Promise<TurnstileApi> | undefined;

	function loadTurnstile(): Promise<TurnstileApi> {
		const win = window as TurnstileWindow;
		if (win.turnstile) return Promise.resolve(win.turnstile);
		api ??= new Promise<TurnstileApi>((resolve, reject) => {
			win.brandTurnstileReady = () => {
				if (win.turnstile) resolve(win.turnstile);
				else {
					api = undefined;
					reject(new Error("Turnstile did not start"));
				}
			};
			const script = document.createElement("script");
			script.src = SCRIPT;
			script.async = true;
			script.addEventListener("error", () => {
				api = undefined;
				script.remove();
				reject(new Error("Turnstile did not load"));
			});
			document.head.append(script);
		});
		return api;
	}
</script>

<script lang="ts">
	import { onMount } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { getTheme, onThemeChange } from "@hmziqrs/brand-core/theme";
	import type { TurnstileProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";

	let {
		sitekey,
		action,
		cData,
		size,
		appearance,
		language,
		responseFieldName,
		options: optionsProp,
		class: className,
		...rest
	}: TurnstileProps & Omit<HTMLAttributes<HTMLDivElement>, keyof TurnstileProps | "class"> & { class?: string } = $props();

	const options = $derived(
		Object.fromEntries(
			Object.entries({
				...optionsProp,
				...(sitekey !== undefined ? { sitekey } : {}),
				...(action !== undefined ? { action } : {}),
				...(cData !== undefined ? { cData } : {}),
				...(size !== undefined ? { size } : {}),
				...(appearance !== undefined ? { appearance } : {}),
				...(language !== undefined ? { language } : {}),
				...(responseFieldName !== undefined || optionsProp?.responseFieldName !== undefined
					? { "response-field-name": responseFieldName ?? optionsProp?.responseFieldName }
					: {}),
			}).filter(([key, value]) => value !== undefined && key !== "responseFieldName"),
		),
	);

	let el = $state<HTMLElement>();

	onMount(() => {
		const node = el;
		if (!node) return;
		let widget: string | undefined;
		let theme = getTheme().resolved;
		let live = true;
		const current = options;

		const draw = (turnstile: TurnstileApi) => {
			if (!live) return;
			if (widget) turnstile.remove(widget);
			widget = turnstile.render(node, { ...current, theme }) ?? undefined;
		};

		loadTurnstile().then(draw, () => {});
		const offTheme = onThemeChange((state) => {
			if (state.resolved === theme) return;
			theme = state.resolved;
			const turnstile = (window as TurnstileWindow).turnstile;
			if (turnstile && widget) draw(turnstile);
		});

		return () => {
			live = false;
			offTheme();
			const turnstile = (window as TurnstileWindow).turnstile;
			if (turnstile && widget) turnstile.remove(widget);
			widget = undefined;
		};
	});
</script>

<div bind:this={el} data-slot="turnstile" data-options={JSON.stringify(options)} class={cn("cf-turnstile", size === "flexible" && "w-full", className)} {...rest}></div>