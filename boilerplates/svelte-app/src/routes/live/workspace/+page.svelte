<script lang="ts">
  import LivePages from "$brand/templates/live-pages.svelte";
  import { page } from "$app/state";
  import SiteHead from "$brand/blocks/site/site-head.svelte";
  import LocalizedHead from "$brand/components/localized-head.svelte";
</script>
<LocalizedHead path={page.url.pathname} />
<SiteHead title="Live components | workspace" description="Live Bento components for products and workspaces." pathname={page.url.pathname} canonical={false} theme={false} />
<LivePages variant="workspace" />
