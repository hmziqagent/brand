<script lang="ts">
	import { brandkit_app_toaster_notifications } from "$paraglide/messages/brandkit_app_toaster_notifications.js";
	import { brandkit_app_toaster_close } from "$paraglide/messages/brandkit_app_toaster_close.js";
	import { Toaster } from "$brand/ui/sonner/index.js";
	import type { ToasterProps as SonnerProps } from "svelte-sonner";
	import type { ToasterProps } from "@hmziqrs/brand-core/props";

	let {
		labels,
		...rest
	}: ToasterProps & Omit<SonnerProps, "containerAriaLabel" | "closeButtonAriaLabel"> = $props();

	const text = $derived({
		notifications: labels?.notifications ?? brandkit_app_toaster_notifications(),
		close: labels?.close ?? brandkit_app_toaster_close(),
	});
</script>

<Toaster data-slot="toaster" containerAriaLabel={text.notifications} closeButtonAriaLabel={text.close} {...rest} />
