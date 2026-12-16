<script lang="ts">
	import { changelogPage } from '@hmziqrs/brand-core/changelog';
	import ReleaseTimelinePage from '$brand/blocks/content/release-timeline-page.svelte';
	import { changelog } from '#lib/release.js';
</script>

<ReleaseTimelinePage {...changelogPage(changelog)} title="Changelog" />
