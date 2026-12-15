<script lang="ts">
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Notice from "$brand/components/notice.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_auth_email } from "$paraglide/messages/brandkit_auth_email.js";
	import { brandkit_auth_email_placeholder } from "$paraglide/messages/brandkit_auth_email_placeholder.js";
	import { brandkit_auth_forgot_password_sent } from "$paraglide/messages/brandkit_auth_forgot_password_sent.js";
	import { brandkit_auth_forgot_password_submit } from "$paraglide/messages/brandkit_auth_forgot_password_submit.js";
	import { brandkit_auth_remembered_password } from "$paraglide/messages/brandkit_auth_remembered_password.js";
	import { brandkit_auth_send_again_in } from "$paraglide/messages/brandkit_auth_send_again_in.js";
	import { brandkit_auth_send_link_again } from "$paraglide/messages/brandkit_auth_send_link_again.js";
	import { brandkit_auth_sending } from "$paraglide/messages/brandkit_auth_sending.js";
	import { segments } from "$brand/i18n/segments.js";
	import type { ForgotPasswordFormProps } from "@hmziqrs/brand-core/props";
	import AuthField from "./auth-field.svelte";
	import { authFieldClass } from "./field-class.js";
	import type { FormResult } from "./types.js";

	let {
		result,
		pending = false,
		sentTo,
		resendAfter,
		links,
		labels,
		fields,
		actions,
		class: className,
		...rest
	}: ForgotPasswordFormProps &
		Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
			result?: FormResult;
			class?: string;
			fields?: Snippet<[Snippet]>;
			actions?: Snippet<[Snippet]>;
		} = $props();

	const uid = $props.id();
	const emailId = `${uid}-email`;

	let email = $derived(sentTo ?? "");

	let root = $state<HTMLDivElement | null>(null);
	let notice = $state<HTMLDivElement | null>(null);

	const emailError = $derived(result?.field === "email" ? result.message : undefined);

	let inBrowser = $state(false);
	let remaining = $state(0);
	$effect(() => {
		inBrowser = true;
		if (!resendAfter) return;
		remaining = resendAfter;
		const timer = setInterval(() => (remaining = Math.max(0, remaining - 1)), 1000);
		return () => clearInterval(timer);
	});
	const counting = $derived(inBrowser && sentTo !== undefined && remaining > 0);

	const text = $derived({
		email: labels?.email ?? brandkit_auth_email(),
		emailPlaceholder: labels?.emailPlaceholder ?? brandkit_auth_email_placeholder(),
		sending: labels?.sending ?? brandkit_auth_sending(),
		sendAgain: labels?.sendAgain ?? brandkit_auth_send_link_again(),
		sendReset: labels?.sendReset ?? brandkit_auth_forgot_password_submit(),
	});
	const sentNotice = (address: string) => labels?.sent?.(address) ?? brandkit_auth_forgot_password_sent({ email: address });
	const countdown = (seconds: number) => labels?.sendAgainIn?.(seconds) ?? brandkit_auth_send_again_in({ count: seconds });
	const remembered = $derived(segments(brandkit_auth_remembered_password.parts(), { signIn: links.signIn }));

	$effect(() => {
		if (result?.field) {
			root?.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
			return;
		}
		if (result) {
			notice?.focus();
			return;
		}
		root?.querySelector<HTMLElement>("input")?.focus();
	});
</script>

<div bind:this={root} class={cn("flex flex-col gap-4", className)} {...rest} data-slot="forgot-password-form">
	{#if result && !result.field}
		<div bind:this={notice} tabindex="-1">
			<Notice tone="destructive" title={result.message} />
		</div>
	{/if}

	{#if sentTo}
		<Notice tone="info" title={sentNotice(sentTo)} />
	{/if}

	{#snippet defaultFields()}
		<AuthField label={text.email} for={emailId} error={emailError}>
			<Input
				class={authFieldClass}
				id={emailId}
				name="email"
				type="email"
				bind:value={email}
				autocomplete="email"
				placeholder={text.emailPlaceholder}
				disabled={pending}
				aria-invalid={emailError ? true : undefined}
				aria-describedby={emailError ? `${emailId}-error` : undefined}
			/>
		</AuthField>
	{/snippet}

	{#snippet sendButton()}
		{#if pending}
			<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
			{text.sending}
		{:else if sentTo}
			{#if counting}{countdown(remaining)}{:else}{text.sendAgain}{/if}
		{:else}
			{text.sendReset}
		{/if}
	{/snippet}

	{#snippet defaultActions()}
		<Button
			type="submit"
			class="mt-2"
			disabled={pending || counting}
			onclick={() => resendAfter && (remaining = resendAfter)}
		>
			{@render sendButton()}
		</Button>
	{/snippet}

	{#if fields}{@render fields(defaultFields)}{:else}{@render defaultFields()}{/if}
	{#if actions}{@render actions(defaultActions)}{:else}{@render defaultActions()}{/if}

	<p class="text-sm text-muted-foreground" data-slot="forgot-password-form-footer">
		{#each remembered as segment}{#if segment.href}<a href={segment.href} class="text-brand-ink underline underline-offset-4 hover:underline">{segment.text}</a>{:else}{segment.text}{/if}{/each}
	</p>
</div>
