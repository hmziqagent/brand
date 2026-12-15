<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import ChannelCard from './channel-card.svelte'

	const { Story } = defineMeta({ title: 'Content/Channel card', component: ChannelCard, parameters: { layout: 'centered' } })
</script>

<Story name="Default" asChild>
	<div class="w-[22rem]">
		<ChannelCard href="mailto:hello@example.com" label="Email" value="hello@example.com" summary="For anything about the kit." copy copyText="hello@example.com">
			{#snippet icon()}@{/snippet}
		</ChannelCard>
	</div>
</Story>

<Story name="Row" asChild>
	<ul class="grid w-[30rem] grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 border-t">
		<ChannelCard variant="row" href="https://github.com/example/kit" label="GitHub" value="example/kit" summary="For bugs and feature requests.">
			{#snippet icon()}GH{/snippet}
		</ChannelCard>
	</ul>
</Story>
