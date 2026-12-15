<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Search from "@lucide/svelte/icons/search";
	import * as InputGroup from "$brand/ui/input-group/index.js";
	import type { SearchBoxProps } from "@hmziqrs/brand-core/props";

	let {
		label,
		value = $bindable(""),
		name,
		onChange,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & SearchBoxProps & { onChange?: (value: string) => void; class?: string } = $props();
</script>

<InputGroup.Root {...rest} data-slot="search-box" class={cn("h-10 w-full max-w-[26rem] rounded-control shadow-none dark:bg-transparent", className)}>
	<InputGroup.Addon class="py-2 ps-2">
		<Search class="lucide" />
	</InputGroup.Addon>
	<InputGroup.Input type="search" aria-label={label} placeholder={label} {name} {value} oninput={(e: Event) => onChange?.((e.currentTarget as HTMLInputElement).value)} class="h-9 min-w-0 px-3 py-1 text-base md:text-sm" />
</InputGroup.Root>
