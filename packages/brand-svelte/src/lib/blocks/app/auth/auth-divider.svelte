<script lang="ts">
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_auth_or } from "$paraglide/messages/brandkit_auth_or.js";
	import type { HTMLAttributes } from "svelte/elements";

	type AuthDividerLabels = { or: string };

	let {
		label,
		labels,
		class: className,
		...rest
	}: HTMLAttributes<HTMLDivElement> & { label?: string; labels?: Partial<AuthDividerLabels>; class?: string } = $props();

	const text = $derived(label ?? labels?.or ?? brandkit_auth_or());
</script>

<div data-slot="auth-divider" class={cn("flex items-center gap-3", className)} aria-hidden="true" {...rest}>
	<span class="h-px flex-1 bg-border"></span>
	<span class="text-xs text-muted-foreground">{text}</span>
	<span class="h-px flex-1 bg-border"></span>
</div>
