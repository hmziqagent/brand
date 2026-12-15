<script lang="ts">
	import Tag from "$brand/components/tag.svelte";
	import type { KindTagProps } from "@hmziqrs/brand-core/props";
	import { KIND_TONE } from "@hmziqrs/brand-core/changelog";
	import type { HTMLAttributes } from "svelte/elements";

	let { kind, count, tone, ...rest }: KindTagProps & Omit<HTMLAttributes<HTMLSpanElement>, keyof KindTagProps> = $props();
</script>

<Tag {...rest} data-slot="kind-tag" tone={tone ?? KIND_TONE[kind]} data-kind={kind}>
	{kind}
	{#if count !== undefined}{` ${count}`}{/if}
</Tag>
