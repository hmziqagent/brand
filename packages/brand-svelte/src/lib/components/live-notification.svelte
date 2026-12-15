<script lang="ts">
  import LiveWidget from "$brand/components/live-widget.svelte";
  import type { Snippet } from "svelte";
  import type { LiveNotificationProps } from "@hmziqrs/brand-core/props";
  let { snapshot, kind = "sync", autoplay = true, controls, icon, onupdate, group, class: className, ...rest }: LiveNotificationProps & { controls?: Snippet; icon?: Snippet; class?: string } & Record<string, unknown> = $props();
</script>

<LiveWidget {snapshot} {kind} {autoplay} {controls} {icon} {onupdate} {group} class={className} presentation="notification" data-slot="live-notification" {...rest} />
