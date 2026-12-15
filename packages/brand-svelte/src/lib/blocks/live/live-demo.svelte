<script lang="ts">
  import LiveWidget from "$brand/components/live-widget.svelte";
  import LiveActivity from "$brand/components/live-activity.svelte";
  import LiveNotification from "$brand/components/live-notification.svelte";
  import type { LiveDemoProps } from "@hmziqrs/brand-core/props";
  let { kind = "downloads", placement = "widget", autoplay = true, ...rest}: LiveDemoProps = $props();
</script>

<div data-slot="live-demo" class="min-w-0" {...rest}>
  {#if placement === "activity"}<LiveActivity {kind} {autoplay} />{:else if placement === "notification"}<LiveNotification {kind} {autoplay} />{:else}<LiveWidget {kind} {autoplay} />{/if}
</div>
