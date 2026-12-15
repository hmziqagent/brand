<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn } from "$brand/brand-utils.js";
	import Segmented from "$brand/components/segmented.svelte";
	import CommandBar from "$brand/components/command-bar.svelte";
	import Checks from "./checks.svelte";
	import { brandkit_kit_install_package_manager } from "$paraglide/messages/brandkit_kit_install_package_manager.js";
	import type { InstallBlockProps } from "@hmziqrs/brand-core/props";

	let {
		commands,
		items,
		labels,
		class: className, ...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & InstallBlockProps & { class?: string } = $props();

	let pm = $state<string | null>(null);
	const current = $derived(commands.find(([manager]) => manager === pm) ?? commands[0]);
	const packageManager = $derived(labels?.packageManager ?? brandkit_kit_install_package_manager());
</script>

<div {...rest} data-slot="install-block" class={cn("flex max-w-[52rem] flex-col gap-4", className)}>
	<Segmented
		label={packageManager}
		value={current[0]}
		onvaluechange={(v) => (pm = v)}
		options={commands.map(([manager]) => ({ value: manager, label: manager }))}
	/>
	<CommandBar command={current[1]} />
	<Checks {items} />
</div>
