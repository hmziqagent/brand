<script lang="ts">
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { HTMLAttributes } from "svelte/elements";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import BrandIcon from "$brand/components/brand-icon.svelte";
	import { brandkit_auth_continue_with } from "$paraglide/messages/brandkit_auth_continue_with.js";
	import type { ProviderButtonsProps } from "@hmziqrs/brand-core/props";
	import type { Provider } from "./types.js";

	type Props = Omit<ProviderButtonsProps, "providers"> & { providers: Provider[]; onprovider?: (id: string) => void } & Omit<HTMLAttributes<HTMLDivElement>, "class"> & { class?: string };

	let { providers, labels, onprovider, class: className, ...rest }: Props = $props();

	let chosen = $state<string | undefined>();

	const continueWith = (provider: string) => labels?.continueWith?.(provider) ?? brandkit_auth_continue_with({ provider });
</script>

<div data-slot="provider-buttons" class={cn("flex flex-col gap-2", className)} {...rest}>
	{#each providers as provider (provider.id)}
		{@const picked = chosen === provider.id}
		{@const others = chosen !== undefined && !picked}
		<Button
			variant="outline"
			href={provider.href}
			data-provider={provider.id}
			data-chosen={picked ? "true" : undefined}
			aria-disabled={others ? "true" : undefined}
			data-sveltekit-reload={provider.href ? "" : undefined}
			class={cn("w-full data-[chosen]:hover:bg-transparent", others && "pointer-events-none opacity-50")}
			onclick={(event) => {
				chosen = provider.id;
				provider.onclick?.(event);
				onprovider?.(provider.id);
			}}
		>
			<span data-provider-icon class={picked ? "hidden" : undefined}>{#if typeof provider.icon === "function"}{@render provider.icon()}{:else}<BrandIcon icon={provider.icon} />{/if}</span>
			<span data-provider-spinner class={picked ? undefined : "hidden"}>
				<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
			</span>
			{continueWith(provider.label)}
		</Button>
	{/each}
</div>
