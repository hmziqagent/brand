<script lang="ts">
	import { enhance } from '$app/forms';
	import AuthFrame from '#lib/auth-frame.svelte';
	import ForgotPasswordForm from '$brand/blocks/app/auth/forgot-password-form.svelte';
	import { seededAction, type FormResult } from '#lib/auth-form.svelte.js';
	import type { PageProps } from './$types';

	let { form: action }: PageProps = $props();
	function seeded() {
		return seededAction(action);
	}
	const seed = seeded();

	const RESEND_AFTER = 30;

	let pending = $state(false);
	let result = $state<FormResult>(seed.result);
	let sentTo = $state<string | undefined>(seed.ok ? seed.values.email : undefined);
</script>

<svelte:head>
	<title>Forgot your password? — svelte-app</title>
</svelte:head>

<AuthFrame title="Forgot your password?">
	<form
		method="POST"
		action="?/send"
		use:enhance={() => {
			pending = true;
			return async ({ result: kitResult }) => {
				pending = false;
				if (kitResult.type === 'failure') {
					const body = kitResult.data as { form?: { message?: string; field?: string } };
					result = body?.form?.message ? { message: body.form.message, field: body.form.field } : undefined;
					return;
				}
				if (kitResult.type === 'success') {
					const body = kitResult.data as { values?: { email?: string } };
					result = undefined;
					sentTo = body?.values?.email ?? sentTo;
				}
			};
		}}
	>
		<ForgotPasswordForm {result} {pending} {sentTo} resendAfter={RESEND_AFTER} links={{ signIn: '/app/sign-in' }} />
	</form>
</AuthFrame>
