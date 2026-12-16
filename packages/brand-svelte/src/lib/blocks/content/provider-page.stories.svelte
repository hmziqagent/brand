<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ProviderPage from './provider-page.svelte'

	const { Story } = defineMeta({ title: 'Content/Providers/Provider page', component: ProviderPage, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import { siDeepseek, siKimi } from 'simple-icons'
	import type { ProviderPageData } from '@hmziqrs/brand-core/data'

	const data: ProviderPageData = {
		title: 'Provider pages',
		lede: 'Endpoints and model mappings for every template, in one place.',
		providers: [
			{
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
			},
			{
				id: 'kimi',
				name: 'Moonshot Kimi',
				href: '#kimi',
				tagline: 'Run Claude Code with Kimi K2.7 Code, pay per token.',
				icon: siKimi,
				baseUrl: 'https://api.moonshot.ai/anthropic',
				models: ['kimi-k2.7-code'],
				pricing: 'Pay per token',
				docsHref: '#kimi-docs',
			},
			{
				id: 'glm',
				name: 'GLM Coding Plan',
				tagline: 'Run Claude Code with GLM-5.3 via the Z.ai Coding Plan.',
				letter: 'Z',
				baseUrl: 'https://api.z.ai/api/anthropic',
				models: ['glm-5.3', 'glm-5-turbo'],
				pricing: 'Coding Plan subscription',
				docsHref: '#glm-docs',
			},
		],
		compare: {
			columns: ['Provider', 'Base URL', 'Pricing'],
			rows: [
				['DeepSeek', 'api.deepseek.com/anthropic', 'Pay per token'],
				['Moonshot Kimi', 'api.moonshot.ai/anthropic', 'Pay per token'],
				['GLM Coding Plan', 'api.z.ai/api/anthropic', 'Coding Plan subscription'],
			],
		},
		faq: {
			title: 'Provider questions',
			items: [
				{ q: 'Can I use local models?', a: 'Yes, as long as your local server exposes an Anthropic-compatible endpoint.' },
				{ q: 'Where does my API key go?', a: 'Into the instance settings on your machine. Nothing leaves your computer.' },
			],
		},
	}
</script>

<Story name="Full page" asChild>
	<div class="mx-auto max-w-[82rem] px-6 py-12"><ProviderPage {data} /></div>
</Story>