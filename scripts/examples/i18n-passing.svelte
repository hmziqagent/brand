<script lang="ts">
  import { brandkit_common_copy } from "$paraglide/messages/brandkit_common_copy.js";
  import { brandkit_common_close } from "$paraglide/messages/brandkit_common_close.js";
  import { getLocale, localizeHref } from "$paraglide/runtime.js";
  let { total = 3 } = $props();
  const count = $derived(total.toLocaleString(getLocale()));
</script>

<button aria-label={brandkit_common_close()} class="ms-4 text-start">{brandkit_common_copy()}</button>
<a href={localizeHref("/docs")}>GitHub</a>
<span>{count}</span>
