<script lang="ts">
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Notice from "$brand/components/notice.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_auth_ask_new_link } from "$paraglide/messages/brandkit_auth_ask_new_link.js";
	import { brandkit_auth_change_password } from "$paraglide/messages/brandkit_auth_change_password.js";
	import { brandkit_auth_changing_password } from "$paraglide/messages/brandkit_auth_changing_password.js";
	import { brandkit_auth_link_expired } from "$paraglide/messages/brandkit_auth_link_expired.js";
	import { brandkit_auth_link_expired_line } from "$paraglide/messages/brandkit_auth_link_expired_line.js";
	import { brandkit_auth_link_invalid } from "$paraglide/messages/brandkit_auth_link_invalid.js";
	import { brandkit_auth_link_invalid_line } from "$paraglide/messages/brandkit_auth_link_invalid_line.js";
	import { brandkit_auth_new_password } from "$paraglide/messages/brandkit_auth_new_password.js";
	import { brandkit_auth_password_changed } from "$paraglide/messages/brandkit_auth_password_changed.js";
	import { brandkit_auth_password_changed_line } from "$paraglide/messages/brandkit_auth_password_changed_line.js";
	import { brandkit_auth_sign_in } from "$paraglide/messages/brandkit_auth_sign_in.js";
	import AuthField from "./auth-field.svelte";
	import PasswordInput from "./password-input.svelte";
	import type { FormResult } from "./types.js";
	import type { ResetPasswordFormProps } from "@hmziqrs/brand-core/props";

	let {
		result,
		pending = false,
		status = "ready",
		links,
		labels,
		fields,
		actions,
		class: className,
		...rest
	}: ResetPasswordFormProps &
		Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
			result?: FormResult;
			class?: string;
			fields?: Snippet<[Snippet]>;
			actions?: Snippet<[Snippet]>;
		} = $props();

	const uid = $props.id();
	const passwordId = `${uid}-password`;

	let password = $state("");

	let root = $state<HTMLDivElement | null>(null);
	let notice = $state<HTMLDivElement | null>(null);

	const passwordError = $derived(result?.field === "password" ? result.message : undefined);

	const text = $derived({
		newPassword: labels?.newPassword ?? brandkit_auth_new_password(),
		askNewLink: labels?.askNewLink ?? brandkit_auth_ask_new_link(),
		changedTitle: labels?.changedTitle ?? brandkit_auth_password_changed(),
		changedLine: labels?.changedLine ?? brandkit_auth_password_changed_line(),
		signIn: labels?.signIn ?? brandkit_auth_sign_in(),
		changing: labels?.changing ?? brandkit_auth_changing_password(),
		changePassword: labels?.changePassword ?? brandkit_auth_change_password(),
	});

	const dead = $derived({
		expired: {
			title: labels?.expiredTitle ?? brandkit_auth_link_expired(),
			line: labels?.expiredLine ?? brandkit_auth_link_expired_line(),
		},
		invalid: {
			title: labels?.invalidTitle ?? brandkit_auth_link_invalid(),
			line: labels?.invalidLine ?? brandkit_auth_link_invalid_line(),
		},
	});

	$effect(() => {
		if (result?.field) {
			root?.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
			return;
		}
		if (result) {
			notice?.focus();
			return;
		}
		if (status === "ready") root?.querySelector<HTMLElement>("input")?.focus();
	});
</script>

<div bind:this={root} class={cn("flex flex-col gap-4", className)} {...rest} data-slot="reset-password-form">
	{#if result && !result.field}
		<div bind:this={notice} tabindex="-1">
			<Notice tone="destructive" title={result.message} />
		</div>
	{/if}

	{#if status === "expired" || status === "invalid"}
		<Notice tone="warning" title={dead[status].title}>{dead[status].line}</Notice>
		<Button variant="outline" href={links.forgotPassword} class="mt-2">
			{text.askNewLink}
		</Button>
	{:else if status === "done"}
		<Notice tone="success" title={text.changedTitle}>{text.changedLine}</Notice>
		<Button href={links.signIn} class="mt-2">{text.signIn}</Button>
	{:else}
		{#snippet defaultFields()}
			<AuthField label={text.newPassword} for={passwordId} error={passwordError}>
				<PasswordInput
					id={passwordId}
					name="password"
					autocomplete="new-password"
					labels={labels?.passwordInput}
					bind:value={password}
					disabled={pending}
					aria-invalid={passwordError ? true : undefined}
					aria-describedby={passwordError ? `${passwordId}-error` : undefined}
				/>
			</AuthField>
		{/snippet}

		{#snippet defaultActions()}
			<Button type="submit" class="mt-2" disabled={pending}>
				{#if pending}
					<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
					{text.changing}
				{:else}
					{text.changePassword}
				{/if}
			</Button>
		{/snippet}

		{#if fields}{@render fields(defaultFields)}{:else}{@render defaultFields()}{/if}
		{#if actions}{@render actions(defaultActions)}{:else}{@render defaultActions()}{/if}
	{/if}
</div>
