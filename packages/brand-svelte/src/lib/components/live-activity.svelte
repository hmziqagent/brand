<script lang="ts">
  import LiveWidget from "$brand/components/live-widget.svelte";
  import type { LiveTileSnapshot } from "@hmziqrs/brand-core/live";
  import type { LiveActivityProps } from "@hmziqrs/brand-core/props";
  import type { Snippet } from "svelte";
  let { snapshot, kind = "build", autoplay, controls, onupdate, group, class: className, ...rest}: LiveActivityProps & { controls?: Snippet; onupdate?: (snapshot: LiveTileSnapshot) => void; class?: string } = $props();
</script>

<LiveWidget {snapshot} {kind} {autoplay} {controls} {onupdate} {group} class={className} presentation="activity" data-slot="live-activity" {...rest}/>
