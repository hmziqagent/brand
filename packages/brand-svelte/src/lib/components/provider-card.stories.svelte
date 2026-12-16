<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ProviderCard from './provider-card.svelte'

	const { Story } = defineMeta({ title: 'Custom/Provider card', component: ProviderCard, parameters: { layout: 'padded' } })
</script>

<script lang="ts">
	import { siDeepseek } from 'simple-icons'
	import type { ProviderVendor } from './provider-card.svelte'

	const deepseek: ProviderVendor = {
		id: 'deepseek',
		name: 'DeepSeek',
		href: '#deepseek',
		tagline: 'Run Claude Code with DeepSeek V4 models, pay per token.',
		icon: siDeepseek,
		baseUrl: 'https://api.deepseek.com/anthropic',
		models: ['deepseek-v4-pro', 'deepseek-v4-flash'],
		apiKeyEnv: 'DEEPSEEK_API_KEY',
		pricing: 'Pay per token',
		docsHref: 'https://api-docs.deepseek.com',
		signupHref: 'https://platform.deepseek.com',
	}

	const glm: ProviderVendor = {
		id: 'glm',
		name: 'GLM Coding Plan',
		tagline: 'Run Claude Code with GLM-5.3 via the Z.ai Coding Plan.',
		letter: 'Z',
		baseUrl: 'https://api.z.ai/api/anthropic',
		models: ['glm-5.3', 'glm-5.3-flash', 'glm-5-turbo'],
		pricing: 'Coding Plan subscription',
		docsHref: '#glm-docs',
	}
</script>

<Story name="With icon" asChild>
	<div class="max-w-md"><ProviderCard provider={deepseek} /></div>
</Story>

<Story name="With letter" asChild>
	<div class="max-w-md"><ProviderCard provider={glm} /></div>
</Story>