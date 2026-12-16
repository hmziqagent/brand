<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import type { InstallPageProps } from "@hmziqrs/brand-core/props";
	import { type } from "@hmziqrs/brand-core/recipes";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_kit_install_docs } from "$paraglide/messages/brandkit_kit_install_docs.js";
	import { brandkit_kit_install_version } from "$paraglide/messages/brandkit_kit_install_version.js";
	import ButtonLink from "$brand/blocks/site/button-link.svelte";
	import PageIntro from "$brand/blocks/site/page-intro.svelte";
	import CodeBlock from "$brand/components/code-block.svelte";
	import Tag from "$brand/components/tag.svelte";
	import InstallBlock from "./install-block.svelte";

	let {
		title,
		accent,
		lede,
		packageName,
		version,
		docs,
		repo,
		commands,
		features,
		steps,
		labels,
		class: className,
		...rest
	}: Omit<HTMLAttributes<HTMLElement>, "class"> & InstallPageProps & { class?: string } = $props();

	const versionLabel = $derived(labels?.version ?? ((value: string) => brandkit_kit_install_version({ version: value })));
	const docsLabel = $derived(labels?.docs ?? brandkit_kit_install_docs());
	const external = (href: string) => /^https?:\/\//i.test(href);
</script>

<div {...rest} data-slot="install-page" class={cn("flex min-w-0 flex-col gap-8", className)}>
	<PageIntro {title} {accent} {lede} />
	<div class="flex flex-wrap items-center gap-3">
		<span class="font-mono text-sm text-foreground" dir="ltr">{packageName}</span>
		{#if version}<Tag tone="brand">{versionLabel(version)}</Tag>{/if}
	</div>
	<InstallBlock {commands} items={features ?? []} {docs} />
	{#if steps && steps.length > 0}
		<ol class="flex flex-col gap-8">
			{#each steps as step, si (si)}
				<li class="flex flex-col gap-3">
					<h3 class={type.item}>{step.title}</h3>
					<p class="text-body text-foreground/85">{step.body}</p>
					{#if step.command}<CodeBlock code={step.command} lang="bash" />{/if}
					{#if step.commands}<InstallBlock commands={step.commands} items={[]} />{/if}
				</li>
			{/each}
		</ol>
	{/if}
	{#if repo || docs}
		<div class="flex flex-wrap gap-2">
			{#if repo}<ButtonLink href={repo.href} variant="outline" target={repo.external || external(repo.href) ? "_blank" : undefined} rel={repo.external || external(repo.href) ? "noopener noreferrer" : undefined}>{repo.label}</ButtonLink>{/if}
			{#if docs}<ButtonLink href={docs.href} variant="ghost" target={docs.external || external(docs.href) ? "_blank" : undefined} rel={docs.external || external(docs.href) ? "noopener noreferrer" : undefined}>{docs.label || docsLabel}</ButtonLink>{/if}
		</div>
	{/if}
</div>