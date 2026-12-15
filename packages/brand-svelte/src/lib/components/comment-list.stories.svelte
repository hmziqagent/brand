<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import CommentList from './comment-list.svelte'
	import type { ThreadComment } from '@hmziqrs/brand-core/data'

	const { Story } = defineMeta({
		title: 'Custom/Comment list',
		component: CommentList,
		parameters: { layout: 'padded' },
	})

	const comments: ThreadComment[] = [
		{
			id: '1',
			name: 'Ana Duarte',
			at: '2 days ago',
			body: 'The part about deploying on Cloudflare saved me an afternoon.',
			replies: [{ id: '1a', name: 'hmziq', author: true, at: '2 days ago', body: 'Glad it helped.' }],
		},
		{ id: '2', name: 'Kenji Mori', at: 'Yesterday', body: 'Would love the CI section as its own post.' },
	]
</script>

{#snippet customItem(comment: { name: string; body: string })}
	<div class="flex min-w-0 flex-1 flex-col gap-1 rounded-card bg-muted p-3 text-sm">
		<span class="font-medium">{comment.name}</span>
		<span class="[overflow-wrap:anywhere]">{comment.body}</span>
	</div>
{/snippet}

<Story name="Default" asChild>
	<CommentList {comments} class="max-w-2xl" />
</Story>

<Story name="Custom item" asChild>
	<CommentList {comments} item={customItem} class="max-w-2xl" />
</Story>
