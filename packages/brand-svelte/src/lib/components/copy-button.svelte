<script lang="ts">
	import { brandkit_common_copied } from "$paraglide/messages/brandkit_common_copied.js";
	import { brandkit_common_copy } from "$paraglide/messages/brandkit_common_copy.js";
	import { cn } from "$brand/brand-utils.js";
	import Check from "@lucide/svelte/icons/check";
	import Copy from "@lucide/svelte/icons/copy";
	import { Button } from "$brand/ui/button/index.js";
	import * as Tooltip from "$brand/ui/tooltip/index.js";
	import type { CopyButtonProps } from "@hmziqrs/brand-core/props";
	import { BRAND_EVENTS } from "@hmziqrs/brand-core/events";

	let {
		text,
		label,
		copy,
		copied,
		labels,
		class: className,
		oncopied,
		onCopied,
		...rest
	}: CopyButtonProps & {
		class?: string;
		onCopied?: (text: string) => void;
	} = $props();

	const copyLabel = $derived(copy ?? labels?.copy ?? brandkit_common_copy());
	const copiedLabel = $derived(copied ?? labels?.copied ?? brandkit_common_copied());

	let done = $state(false);

	function copyText(event: MouseEvent) {
		navigator.clipboard?.writeText(text).then(
			() => {
				done = true;
				(event.currentTarget as HTMLElement).dispatchEvent(new CustomEvent(BRAND_EVENTS.CopyButton.event, { bubbles: true, detail: { text } }));
				(oncopied ?? onCopied)?.(text);
				window.setTimeout(() => (done = false), 2000);
			},
			() => {},
		);
	}
</script>

{#if label}
	<Button variant="outline" size="sm" data-slot="copy-button" data-copy-text={text} data-copied={done ? "" : undefined} onclick={copyText} class={cn("shrink-0", className)} {...rest}>
		<Copy class="lucide group-data-[copied]/button:hidden" />
		<Check class="lucide hidden text-success group-data-[copied]/button:block" />
		<span class="grid">
			<span class="col-start-1 row-start-1 group-data-[copied]/button:invisible">{label}</span>
			<span class="invisible col-start-1 row-start-1 group-data-[copied]/button:visible">{copiedLabel}</span>
		</span>
	</Button>
{:else}
	<Tooltip.Provider>
		<Tooltip.Root>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<Button {...props} {...rest} data-slot="copy-button" data-copy-text={text} data-copied={done ? "" : undefined} variant="ghost" size="icon-sm" aria-label={done ? copiedLabel : copyLabel} onclick={copyText} class={cn("text-muted-foreground hover:text-foreground", className)}>
						<Copy class="lucide group-data-[copied]/button:hidden" />
						<Check class="lucide hidden text-success group-data-[copied]/button:block" />
					</Button>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content>{done ? copiedLabel : copyLabel}</Tooltip.Content>
		</Tooltip.Root>
	</Tooltip.Provider>
{/if}
