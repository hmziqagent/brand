<script lang="ts">
	import type { SignInFormProps } from "@hmziqrs/brand-core/props";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Notice from "$brand/components/notice.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_auth_email } from "$paraglide/messages/brandkit_auth_email.js";
	import { brandkit_auth_email_placeholder } from "$paraglide/messages/brandkit_auth_email_placeholder.js";
	import { brandkit_auth_forgot_password } from "$paraglide/messages/brandkit_auth_forgot_password.js";
	import { brandkit_auth_no_account } from "$paraglide/messages/brandkit_auth_no_account.js";
	import { brandkit_auth_or } from "$paraglide/messages/brandkit_auth_or.js";
	import { brandkit_auth_password } from "$paraglide/messages/brandkit_auth_password.js";
	import { brandkit_auth_sign_in } from "$paraglide/messages/brandkit_auth_sign_in.js";
	import { brandkit_auth_signing_in } from "$paraglide/messages/brandkit_auth_signing_in.js";
	import { segments } from "$brand/i18n/segments.js";
	import AuthDivider from "./auth-divider.svelte";
	import AuthField from "./auth-field.svelte";
	import { authFieldClass } from "./field-class.js";
	import PasswordInput from "./password-input.svelte";
	import ProviderButtons from "./provider-buttons.svelte";
	import type { FormResult, Provider } from "./types.js";

	let {
		result,
		pending = false,
		values,
		providers = [],
		links,
		labels,
		fields,
		actions,
		class: className,
		...rest
	}: SignInFormProps &
		Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
			result?: FormResult;
			providers?: Provider[];
			class?: string;
			fields?: Snippet<[Snippet]>;
			actions?: Snippet<[Snippet]>;
		} = $props();

	const uid = $props.id();
	const emailId = `${uid}-email`;
	const passwordId = `${uid}-password`;

	let email = $derived(values?.email ?? "");
	let password = $state("");

	let root = $state<HTMLDivElement | null>(null);
	let passwordRef = $state<HTMLInputElement | null>(null);

	const emailError = $derived(result?.field === "email" ? result.message : undefined);
	const passwordError = $derived(result?.field === "password" ? result.message : undefined);

	const text = $derived({
		email: labels?.email ?? brandkit_auth_email(),
		emailPlaceholder: labels?.emailPlaceholder ?? brandkit_auth_email_placeholder(),
		password: labels?.password ?? brandkit_auth_password(),
		forgotPassword: labels?.forgotPassword ?? brandkit_auth_forgot_password(),
		or: labels?.or ?? brandkit_auth_or(),
		signingIn: labels?.signingIn ?? brandkit_auth_signing_in(),
		signIn: labels?.signIn ?? brandkit_auth_sign_in(),
	});
	const noAccount = $derived(segments(brandkit_auth_no_account.parts(), { signUp: links.signUp }));

	$effect(() => {
		if (result?.field) {
			root?.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
			return;
		}
		if (result) {
			password = "";
			passwordRef?.focus();
			return;
		}
		root?.querySelector<HTMLElement>("input")?.focus();
	});
</script>

<div bind:this={root} class={cn("flex flex-col gap-4", className)} {...rest} data-slot="sign-in-form">
	{#if result && !result.field}
		<Notice tone="destructive" title={result.message} />
	{/if}

	{#if providers.length > 0}
		<ProviderButtons {providers} labels={labels?.providers} />
		<AuthDivider label={text.or} />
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

		<AuthField label={text.password} for={passwordId} error={passwordError}>
			{#snippet beside()}
				{#if links.forgotPassword}
					<a href={links.forgotPassword} class="text-sm text-brand-ink underline underline-offset-4 hover:underline">
						{text.forgotPassword}
					</a>
				{/if}
			{/snippet}
			<PasswordInput
				id={passwordId}
				name="password"
				autocomplete="current-password"
				labels={labels?.passwordInput}
				bind:ref={passwordRef}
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
				{text.signingIn}
			{:else}
				{text.signIn}
			{/if}
		</Button>
	{/snippet}

	{#if fields}{@render fields(defaultFields)}{:else}{@render defaultFields()}{/if}
	{#if actions}{@render actions(defaultActions)}{:else}{@render defaultActions()}{/if}

	{#if links.signUp}
		<p class="text-sm text-muted-foreground" data-slot="sign-in-form-footer">
			{#each noAccount as segment}{#if segment.href}<a href={segment.href} class="text-brand-ink underline underline-offset-4 hover:underline">{segment.text}</a>{:else}{segment.text}{/if}{/each}
		</p>
	{/if}
</div>
