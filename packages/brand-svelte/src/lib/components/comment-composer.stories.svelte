<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import CommentComposer from './comment-composer.svelte'

	const { Story } = defineMeta({
		title: 'Custom/Comment composer',
		component: CommentComposer,
		parameters: { layout: 'padded' },
	})
</script>

<Story name="Default" asChild>
	<CommentComposer class="max-w-2xl" />
</Story>
