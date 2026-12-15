<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import AuthField from './auth-field.svelte'

	const { Story } = defineMeta({ title: 'App/Auth', component: AuthField })
</script>

<script lang="ts">
	import { Input } from '$brand/ui/input/index.js'
	import { authFieldClass } from './field-class.js'
</script>

<Story name="Auth field" asChild>
	<form class="flex max-w-sm flex-col p-6" onsubmit={(event) => event.preventDefault()}>
		<AuthField label="Email" for="auth-field-email">
			<Input id="auth-field-email" name="email" type="email" class={authFieldClass} placeholder="you@example.com" />
		</AuthField>
	</form>
</Story>

<Story name="Auth field, error" asChild>
	<form class="flex max-w-sm flex-col p-6" onsubmit={(event) => event.preventDefault()}>
		<AuthField label="Email" for="auth-field-email-error" error="Enter a valid email address.">
			<Input id="auth-field-email-error" name="email" type="email" class={authFieldClass} aria-invalid="true" aria-describedby="auth-field-email-error-error" value="maya@" />
		</AuthField>
	</form>
</Story>
