<script lang="ts">
	import { Button, type ButtonProps } from "$brand/ui/button/index.js";
	import type { ButtonLinkProps } from "@hmziqrs/brand-core/props";

	let {
		href,
		variant = "default",
		size = "default",
		class: className,
		children,
		...rest
	}: ButtonLinkProps & Omit<ButtonProps, keyof ButtonLinkProps> = $props();
</script>

<Button {href} {variant} {size} class={className} {...rest} data-slot="button-link">
	{@render children?.()}
</Button>
