<script lang="ts">
	import type { Snippet } from "svelte";
	import type { InlineCodeProps } from "@hmziqrs/brand-core/props";

	let { children, ...rest}: InlineCodeProps & { children?: Snippet } = $props();
</script>

<code class="rounded-control bg-muted px-1 font-mono text-[0.9em] text-foreground" data-slot="inline-code" {...rest}>{@render children?.()}</code>
