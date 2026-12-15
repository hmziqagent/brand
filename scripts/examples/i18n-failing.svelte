<script lang="ts">
  import { m } from "$paraglide/messages.js";
  let { total = 3 } = $props();
  const count = total.toLocaleString();
</script>

<button aria-label="Close menu" class="ml-4 text-left">Save changes</button>
<a href="/ar/docs">{m.brandkit_common_copy()}</a>
<span>{count}</span>
