<script lang="ts">
	import Eye from "@lucide/svelte/icons/eye";
	import EyeOff from "@lucide/svelte/icons/eye-off";
	import { brandkit_auth_hide_password } from "$paraglide/messages/brandkit_auth_hide_password.js";
	import { brandkit_auth_show_password } from "$paraglide/messages/brandkit_auth_show_password.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import type { HTMLInputAttributes } from "svelte/elements";
	import type { PasswordInputProps } from "@hmziqrs/brand-core/props";
	import { authFieldClass } from "./field-class.js";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		labels,
		class: className,
		...rest
	}: PasswordInputProps & Omit<HTMLInputAttributes, keyof PasswordInputProps | "ref" | "class" | "type" | "files"> & { ref?: HTMLInputElement | null; class?: string } = $props();

	let shown = $state(false);
	const showLabel = $derived(labels?.show ?? brandkit_auth_show_password());
	const hideLabel = $derived(labels?.hide ?? brandkit_auth_hide_password());
</script>

<div data-slot="password-input" class={cn("relative", className)}>
	<Input
		bind:ref
		bind:value
		type={shown ? "text" : "password"}
		class={cn(authFieldClass, "pe-12")}
		{...rest}
	/>
	<Button
		type="button"
		variant="ghost"
		size="icon-sm"
		class="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
		aria-pressed={shown}
		aria-label={shown ? hideLabel : showLabel}
		onclick={() => (shown = !shown)}
	>
		{#if shown}
			<EyeOff class="lucide" aria-hidden="true" />
		{:else}
			<Eye class="lucide" aria-hidden="true" />
		{/if}
	</Button>
</div>
