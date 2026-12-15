<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { tokenize } from "./code-tokenize.js";
	import CodeTokens from "./code-tokens.svelte";
	import type { CodeLinesProps } from "@hmziqrs/brand-core/props";

	let { code, lang = "rust", class: className, ...rest}: CodeLinesProps & { class?: string } = $props();

	const lines = $derived(tokenize(code, lang));
</script>

<div role="presentation" class={cn("overflow-x-auto py-3 font-mono text-code text-(--code-foreground)", className)} data-slot="code-lines" {...rest}>
	{#each lines as line, i (i)}
		<div class="grid grid-cols-[3rem_max-content] transition-colors hover:bg-primary/8">
			<span class="pe-6 text-end text-muted-foreground select-none">{i + 1}</span>
			<code class="pe-6 whitespace-pre">{#if line.length}<CodeTokens {line} />{:else}{" "}{/if}</code>
		</div>
	{/each}
</div>
