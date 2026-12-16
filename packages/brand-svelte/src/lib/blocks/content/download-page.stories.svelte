<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import DownloadPage from './download-page.svelte'

	const { Story } = defineMeta({ title: 'Content/Download page', component: DownloadPage, parameters: { layout: 'fullscreen' } })
</script>

<script lang="ts">
	import type { ReleaseChannel } from '@hmziqrs/brand-core/data'

	const channels: ReleaseChannel[] = [
		{
			id: 'stable',
			version: '1.4.0',
			date: '2026-08-20',
			notesHref: '#release-notes',
			assets: [
				{ os: 'mac', target: 'aarch64-apple-darwin', file: 'Fieldnotes-1.4.0-arm64.dmg', sign: 'signed + notarized', size: '11.8 MB', href: '#download-mac-arm' },
				{ os: 'mac', target: 'x86_64-apple-darwin', file: 'Fieldnotes-1.4.0-x64.dmg', sign: 'signed + notarized', size: '12.4 MB', href: '#download-mac-x64' },
				{ os: 'windows', target: 'x86_64-pc-windows-msvc', file: 'Fieldnotes-1.4.0-x64.msi', sign: 'Authenticode', size: '9.6 MB', href: '#download-win-x64' },
				{ os: 'linux', target: 'x86_64-unknown-linux-gnu', file: 'Fieldnotes-1.4.0.AppImage', sign: 'detached .sig', size: '14.1 MB', href: '#download-linux-x64' },
			],
		},
		{
			id: 'latest',
			version: '1.5.0-beta.1',
			date: '2026-09-02',
			assets: [
				{ os: 'mac', target: 'aarch64-apple-darwin', file: 'Fieldnotes-1.5.0-beta.1-arm64.dmg', sign: 'signed + notarized', size: '12.0 MB', href: '#' },
				{ os: 'linux', target: 'x86_64-unknown-linux-gnu', file: 'Fieldnotes-1.5.0-beta.1.AppImage', sign: 'detached .sig', size: '14.3 MB', href: '#' },
			],
		},
	]
</script>

<Story name="Channels and sniffed asset" asChild>
	<div class="mx-auto max-w-[52rem] px-6 py-12"><DownloadPage title="Download" lede="Signed installers for every platform." {channels} /></div>
</Story>

<Story name="Detected prop" asChild>
	<div class="mx-auto max-w-[52rem] px-6 py-12"><DownloadPage title="Download" lede="Signed installers for every platform." {channels} detected={channels[0].assets[0]} /></div>
</Story>