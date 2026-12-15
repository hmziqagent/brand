<script lang="ts">
	import ShellParts from "./shell-parts.svelte";
	import type { CommandProps } from "@hmziqrs/brand-core/props";

	let { command, ...rest}: CommandProps = $props();
</script>

<code dir="ltr" class="font-mono text-start" data-slot="command" {...rest}>
	<span class="text-brand-ink select-none">$ </span>
	<ShellParts {command} />
</code>
