<script lang="ts">
	import { changelogPage } from '@hmziqrs/brand-core/changelog';
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import ReleaseTimelinePage from '$brand/blocks/content/release-timeline-page.svelte';
	import { changelog } from '#lib/release.js';
</script>

<SiteHead site="svelte-app" title="Changelog · svelte-app" description="Every release, every change." url="https://example.com/changelog" canonical={false} />

<ReleaseTimelinePage {...changelogPage(changelog)} title="Changelog" lede="Every release, newest first." />
