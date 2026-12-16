<script lang="ts" module>
	import { setBrandSite } from '$brand/site.js';
	import site from '#lib/site.js';
	setBrandSite(site);
</script>

<script lang="ts">
	import '../app.css';
	import ThemeInit from '$brand/components/theme-init.svelte';
	import { Toaster } from '$brand/ui/sonner/index.js';

	let { children } = $props();

	let dark = $state(true);
	$effect(() => {
		dark = document.documentElement.classList.contains('dark');
		const watch = new MutationObserver(() => {
			dark = document.documentElement.classList.contains('dark');
		});
		watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
		return () => watch.disconnect();
	});
</script>

<ThemeInit />

{@render children()}

<Toaster theme={dark ? 'dark' : 'light'} />
