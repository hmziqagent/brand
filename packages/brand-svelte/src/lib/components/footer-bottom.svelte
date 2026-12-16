<script lang="ts">
	import type { Snippet } from "svelte";
	import type { FooterBottomProps } from "@hmziqrs/brand-core/props";
	import { cn } from "$brand/brand-utils.js";
	import { brandSite } from "$brand/site.js";
	import { footerCredit } from "./footer-ui.js";

	let {
		credit = true,
		legal,
		legalAfter,
		end,
		class: className,
		...rest
	}: FooterBottomProps & { class?: string; legal?: string | Snippet; legalAfter?: string | Snippet; end?: Snippet } = $props();
	const kitCredit = $derived(credit ? brandSite().credit : false);
	const hasLegal = $derived(
		(typeof legal === "string" ? legal.trim() !== "" : Boolean(legal)) ||
			(typeof legalAfter === "string" ? legalAfter.trim() !== "" : Boolean(legalAfter)),
	);
</script>

<div data-slot="footer-bottom" class={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-6 text-sm", className)} {...rest}>
	<span class="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">{#if hasLegal}{#if typeof legal === "string"}{legal}{:else}{@render legal?.()}{/if}{#if typeof legalAfter === "string"}{legalAfter}{:else}{@render legalAfter?.()}{/if}{#if kitCredit}{" · "}{/if}{/if}{#if kitCredit}<a data-slot="site-credit" href={kitCredit.href} class={footerCredit}>{kitCredit.label}</a>{/if}</span>
	<div class="flex flex-wrap items-center gap-x-6 gap-y-2">{@render end?.()}</div>
</div>
