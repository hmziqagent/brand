<script lang="ts" module>
	import type { DropItem } from "@hmziqrs/brand-core/data";
	export type { DropItem };
</script>

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import CloudUpload from "@lucide/svelte/icons/cloud-upload";
	import FileText from "@lucide/svelte/icons/file-text";
	import X from "@lucide/svelte/icons/x";
	import { cn } from "$brand/brand-utils.js";
	import { Button } from "$brand/ui/button/index.js";
	import { Progress } from "$brand/ui/progress/index.js";
	import ListRow from "./list-row.svelte";
	import { brandLocale } from "$brand/i18n.js";
	import { formatBytes, formatPercent, isolate } from "@hmziqrs/brand-core/i18n/format";
	import { brandkit_kit_file_drop_label } from "$paraglide/messages/brandkit_kit_file_drop_label.js";
	import { brandkit_kit_file_drop_prompt } from "$paraglide/messages/brandkit_kit_file_drop_prompt.js";
	import { brandkit_kit_file_drop_remove } from "$paraglide/messages/brandkit_kit_file_drop_remove.js";
	import { brandkit_kit_file_drop_uploading } from "$paraglide/messages/brandkit_kit_file_drop_uploading.js";
	import type { MessagePart } from "$paraglide/runtime.js";
	import type { Snippet } from "svelte";
	import type { FileDropProps } from "@hmziqrs/brand-core/props";

	let {
		label,
		accept,
		hint,
		multiple = true,
		items = [],
		labels,
		icon,
		onfiles,
		onremove,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & FileDropProps & {
		icon?: Snippet;
		class?: string;
	} = $props();

	const uid = $props.id();
	let over = $state(false);
	let input: HTMLInputElement | undefined = $state();

	const locale = brandLocale();
	const t = $derived({
		label: label ?? labels?.label ?? brandkit_kit_file_drop_label(),
		remove: labels?.remove ?? ((name: string) => brandkit_kit_file_drop_remove({ name: isolate(name) })),
		uploading: labels?.uploading ?? ((name: string) => brandkit_kit_file_drop_uploading({ name: isolate(name) })),
	});

	type PromptPart = { text: string; mark?: string };
	const promptClass: Record<string, string> = {
		or: "text-muted-foreground",
		choose: "font-medium text-brand-ink underline-offset-4",
	};
	function promptParts(parts: MessagePart[]): PromptPart[] {
		const out: PromptPart[] = [];
		let mark: string | undefined;
		for (const part of parts) {
			if (part.type === "markup-start") mark = part.name;
			else if (part.type === "markup-end") mark = undefined;
			else if (part.type === "text") out.push({ text: part.value, mark });
		}
		return out;
	}
	const promptText: PromptPart[] = $derived(labels?.prompt ? [{ text: labels.prompt }] : promptParts(brandkit_kit_file_drop_prompt.parts()));

	const status = (item: DropItem) => (item.error ? "" : item.progress !== undefined && item.progress < 1 ? formatPercent(item.progress, locale) : formatBytes(item.size, locale));

	function take(list: FileList | null | undefined) {
		if (list?.length) onfiles?.([...list]);
	}
</script>

<div {...rest} data-slot="file-drop" class={cn("flex flex-col gap-3", className)}>
	<label
		for={`${uid}-input`}
		data-over={over || undefined}
		ondragover={(e) => { e.preventDefault(); over = true; }}
		ondragleave={() => (over = false)}
		ondrop={(e) => { e.preventDefault(); over = false; take(e.dataTransfer?.files); }}
		class="flex cursor-pointer flex-col items-center gap-3 rounded-card border border-dashed px-6 py-12 text-center transition-colors hover:border-foreground/30 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 data-over:border-primary data-over:bg-primary/5"
	>
		<span class="grid size-10 place-items-center rounded-control border text-brand-ink">{#if icon}{@render icon()}{:else}<CloudUpload class="lucide size-5" />{/if}</span>
		<span class="text-sm">{#each promptText as part}<span class={part.mark ? promptClass[part.mark] : "font-medium"}>{part.text}</span>{/each}</span>
		{#if hint}<span class="text-sm text-muted-foreground">{hint}</span>{/if}
		<input bind:this={input} id={`${uid}-input`} type="file" {accept} {multiple} aria-label={t.label} class="sr-only" onchange={() => take(input?.files)} />
	</label>
	{#if items.length}
		<ul class="flex flex-col divide-y rounded-card ring-1 ring-foreground/10">
			{#each items as item (item.id)}
				<li>
					<ListRow class="px-4 py-3">
						{#snippet leading()}<FileText class="lucide size-4 shrink-0 text-muted-foreground" />{/snippet}
						{#snippet title()}<span class="truncate">{item.name}</span>{/snippet}
						{#snippet meta()}
							{#if item.error}<p class="text-xs text-destructive">{item.error}</p>{:else if item.progress !== undefined && item.progress < 1}<Progress value={item.progress * 100} class="h-1" aria-label={t.uploading(item.name)} />{/if}
						{/snippet}
						{#snippet actions()}
							<span class="shrink-0 text-xs text-muted-foreground tabular-nums">{status(item)}</span>
							<Button variant="ghost" size="icon-sm" aria-label={t.remove(item.name)} onclick={() => onremove?.(item)}><X class="lucide" /></Button>
						{/snippet}
					</ListRow>
				</li>
			{/each}
		</ul>
	{/if}
</div>
