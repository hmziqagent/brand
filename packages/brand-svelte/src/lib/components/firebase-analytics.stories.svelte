<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import FirebaseAnalytics from './firebase-analytics.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Firebase analytics',
		component: FirebaseAnalytics,
		parameters: { layout: 'centered' },
	})

	const fictional = {
		apiKey: 'AIzaSyExampleFictionalKeyForStoriesOnly1',
		projectId: 'fictional-story-project',
		appId: '1:123456789012:web:abcdef0123456789abcdef01',
		measurementId: 'G-FICT123456',
	}
</script>

<Story name="Disabled" asChild>
	<div class="flex flex-col gap-2">
		<p class="text-sm text-muted-foreground">Analytics stays off in stories. Mount it in a layout with a real config to track page views.</p>
		<FirebaseAnalytics config={fictional} enabled={false} />
	</div>
</Story>

<Story name="Consent" asChild>
	<div class="flex flex-col gap-2">
		<p class="text-sm text-muted-foreground">With consent enabled, the SDK waits until analytics consent is granted.</p>
		<FirebaseAnalytics config={fictional} enabled={false} consent />
	</div>
</Story>