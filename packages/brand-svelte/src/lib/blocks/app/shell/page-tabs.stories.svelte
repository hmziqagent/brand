<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import PageTabs from './page-tabs.svelte'

	const { Story } = defineMeta({
		title: 'App/Shell/Page tabs',
		component: PageTabs,
		parameters: { layout: 'padded' },
	})
</script>

<script lang="ts">
	const linkTabs = [
		{ label: 'Profile', href: '/app/settings/profile' },
		{ label: 'Workspace', href: '/app/settings/workspace', active: true },
		{ label: 'Notifications', href: '/app/settings/notifications' },
		{ label: 'Billing', href: '/app/settings/billing', count: 6 },
	]

	let selected = $state('Week')
	const periods = ['Day', 'Week', 'Month'].map((label) => ({
		label,
		onSelect: () => (selected = label),
		active: selected === label,
	}))
</script>

<Story name="Tabs, links" asChild>
	<div class="max-w-3xl bg-background px-4 py-4">
		<PageTabs tabs={linkTabs} />
	</div>
</Story>

<Story name="Tabs, sticky" asChild>
	<div class="max-w-3xl bg-background px-4 py-4">
		<PageTabs tabs={linkTabs} sticky />
	</div>
</Story>

<Story name="Tabs, select" asChild>
	<div class="max-w-3xl bg-background px-4 py-4">
		<PageTabs tabs={periods} label="Period" />
	</div>
</Story>
