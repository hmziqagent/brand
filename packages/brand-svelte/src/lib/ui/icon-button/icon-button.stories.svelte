<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import Ellipsis from '@lucide/svelte/icons/ellipsis'
	import Trash2 from '@lucide/svelte/icons/trash-2'
	import IconButton from './icon-button.svelte'

	const { Story } = defineMeta({
		title: 'ui/base/Icon button',
		component: IconButton,
		parameters: { layout: 'centered' },
	})
</script>

<Story name="Default" asChild>
	<IconButton label="More actions"><Ellipsis class="lucide" /></IconButton>
</Story>

<Story name="Outline, small" asChild>
	<IconButton label="Delete" variant="outline" size="icon-sm"><Trash2 class="lucide" /></IconButton>
</Story>

<Story name="Ghost, extra small" asChild>
	<IconButton label="More actions" variant="ghost" size="icon-xs"><Ellipsis class="lucide" /></IconButton>
</Story>
