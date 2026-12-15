<script lang="ts">
	import SiteHead from '$brand/blocks/site/site-head.svelte';
	import ContactDirect from '$brand/blocks/site/contact-direct.svelte';
	import { contactData } from '#lib/example.js';
</script>

<SiteHead site="svelte-app" title="Contact · svelte-app" description="Pick a channel. Every message gets a real human reply. Example content." url="https://example.com/contact" canonical={false} />

<ContactDirect data={contactData} class="[--company-top:4rem]" />
