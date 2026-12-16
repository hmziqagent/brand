<script lang="ts">
	import ContactPage from '$brand/blocks/content/contact-page.svelte';
	import { contactPage } from '#lib/pages.js';
</script>

<ContactPage data={contactPage()} class="[--pages-top:4rem]" />
