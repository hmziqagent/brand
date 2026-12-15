<script lang="ts">
	import type { SignUpFormProps } from "@hmziqrs/brand-core/props";
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Marker from "$brand/components/marker.svelte";
	import Notice from "$brand/components/notice.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { Input } from "$brand/ui/input/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { brandkit_auth_agree_terms } from "$paraglide/messages/brandkit_auth_agree_terms.js";
	import { brandkit_auth_already_account } from "$paraglide/messages/brandkit_auth_already_account.js";
	import { brandkit_auth_create_account } from "$paraglide/messages/brandkit_auth_create_account.js";
	import { brandkit_auth_creating_account } from "$paraglide/messages/brandkit_auth_creating_account.js";
	import { brandkit_auth_email } from "$paraglide/messages/brandkit_auth_email.js";
	import { brandkit_auth_email_placeholder } from "$paraglide/messages/brandkit_auth_email_placeholder.js";
	import { brandkit_auth_name } from "$paraglide/messages/brandkit_auth_name.js";
	import { brandkit_auth_name_placeholder } from "$paraglide/messages/brandkit_auth_name_placeholder.js";
	import { brandkit_auth_or } from "$paraglide/messages/brandkit_auth_or.js";
	import { brandkit_auth_password } from "$paraglide/messages/brandkit_auth_password.js";
	import { brandkit_auth_password_rules } from "$paraglide/messages/brandkit_auth_password_rules.js";
	import { segments } from "$brand/i18n/segments.js";
	import AuthDivider from "./auth-divider.svelte";
	import AuthField from "./auth-field.svelte";
	import { authFieldClass } from "./field-class.js";
	import PasswordInput from "./password-input.svelte";
	import ProviderButtons from "./provider-buttons.svelte";
	import type { FormResult, PasswordRule, Provider } from "./types.js";

	let {
		result,
		pending = false,
		values,
		providers = [],
		links,
		passwordRules = [],
		labels,
		fields,
		actions,
		class: className,
		...rest
	}: SignUpFormProps &
		Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
			result?: FormResult;
			providers?: Provider[];
			passwordRules?: PasswordRule[];
			class?: string;
			fields?: Snippet<[Snippet]>;
			actions?: Snippet<[Snippet]>;
		} = $props();

	const uid = $props.id();
	const nameId = `${uid}-name`;
	const emailId = `${uid}-email`;
	const passwordId = `${uid}-password`;
	const rulesId = `${uid}-password-rules`;

	let name = $derived(values?.name ?? "");
	let email = $derived(values?.email ?? "");
	let password = $state("");

	let root = $state<HTMLDivElement | null>(null);
	let notice = $state<HTMLDivElement | null>(null);

	const nameError = $derived(result?.field === "name" ? result.message : undefined);
	const emailError = $derived(result?.field === "email" ? result.message : undefined);
	const passwordError = $derived(result?.field === "password" ? result.message : undefined);
	const passwordDescribedBy = $derived(
		[passwordError ? `${passwordId}-error` : undefined, passwordRules.length > 0 ? rulesId : undefined]
			.filter(Boolean)
			.join(" ") || undefined,
	);

	const met = $derived(passwordRules.map((rule) => new RegExp(rule.pattern).test(password)));

	const text = $derived({
		name: labels?.name ?? brandkit_auth_name(),
		namePlaceholder: labels?.namePlaceholder ?? brandkit_auth_name_placeholder(),
		email: labels?.email ?? brandkit_auth_email(),
		emailPlaceholder: labels?.emailPlaceholder ?? brandkit_auth_email_placeholder(),
		password: labels?.password ?? brandkit_auth_password(),
		passwordRulesLabel: labels?.passwordRulesLabel ?? brandkit_auth_password_rules(),
		or: labels?.or ?? brandkit_auth_or(),
		creatingAccount: labels?.creatingAccount ?? brandkit_auth_creating_account(),
		createAccount: labels?.createAccount ?? brandkit_auth_create_account(),
	});
	const agreeTerms = $derived(segments(brandkit_auth_agree_terms.parts(), { terms: links.terms, privacy: links.privacy }));
	const alreadyAccount = $derived(segments(brandkit_auth_already_account.parts(), { signIn: links.signIn }));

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

<div bind:this={root} class={cn("flex flex-col gap-4", className)} {...rest} data-slot="sign-up-form">
	{#if result && !result.field}
		<div bind:this={notice} tabindex="-1">
			<Notice tone="destructive" title={result.message} />
		</div>
	{/if}

	{#if providers.length > 0}
		<ProviderButtons {providers} labels={labels?.providers} />
		<AuthDivider label={text.or} />
	{/if}

	{#snippet defaultFields()}
		<AuthField label={text.name} for={nameId} error={nameError}>
			<Input
				class={authFieldClass}
				id={nameId}
				name="name"
				bind:value={name}
				autocomplete="name"
				placeholder={text.namePlaceholder}
				disabled={pending}
				aria-invalid={nameError ? true : undefined}
				aria-describedby={nameError ? `${nameId}-error` : undefined}
			/>
		</AuthField>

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
			<PasswordInput
				id={passwordId}
				name="password"
				autocomplete="new-password"
				labels={labels?.passwordInput}
				bind:value={password}
				disabled={pending}
				aria-invalid={passwordError ? true : undefined}
				aria-describedby={passwordDescribedBy}
			/>
		</AuthField>

		{#if passwordRules.length > 0}
			<ul id={rulesId} class="flex flex-col gap-2" aria-label={text.passwordRulesLabel}>
				{#each passwordRules as rule, at (at)}
					<li class={cn("flex items-center gap-2 text-sm", met[at] ? "text-foreground" : "text-muted-foreground")}>
						<Marker filled={met[at]} class={met[at] ? "text-success" : undefined} />
						{rule.label}
					</li>
				{/each}
			</ul>
		{/if}
	{/snippet}

	{#snippet defaultActions()}
		<Button type="submit" class="mt-2" disabled={pending}>
			{#if pending}
				<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
				{text.creatingAccount}
			{:else}
				{text.createAccount}
			{/if}
		</Button>
	{/snippet}

	{#if fields}{@render fields(defaultFields)}{:else}{@render defaultFields()}{/if}
	{#if actions}{@render actions(defaultActions)}{:else}{@render defaultActions()}{/if}

	{#if links.terms || links.privacy}
		<p class="text-sm text-muted-foreground" data-slot="sign-up-form-terms">
			{#each agreeTerms as segment}{#if segment.href}<a href={segment.href} class="text-brand-ink underline underline-offset-4 hover:underline">{segment.text}</a>{:else}{segment.text}{/if}{/each}
		</p>
	{/if}

	{#if links.signIn}
		<p class="text-sm text-muted-foreground" data-slot="sign-up-form-footer">
			{#each alreadyAccount as segment}{#if segment.href}<a href={segment.href} class="text-brand-ink underline underline-offset-4 hover:underline">{segment.text}</a>{:else}{segment.text}{/if}{/each}
		</p>
	{/if}
</div>
