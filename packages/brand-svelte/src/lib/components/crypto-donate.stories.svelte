<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import CryptoDonate from './crypto-donate.svelte'
	import Scene from './scene.svelte'
	import Segmented from './segmented.svelte'
	import DemoWallet from './donate/donate-demo-wallet.svelte'
	import { donateOptions, donateTestnetCoins } from './crypto-chains'

	const options = donateOptions({
		evm: '0x52908400098527886E0F7030069857D2E4169EE7',
		bitcoin: 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq',
		solana: 'mvines9iiHiQTysrwkJjGf2gb9Ex9jXJX8ns3qwf2kN',
		tron: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7',
		ton: 'EQBvW8Z5huBkMJYdnfAEM5JqTNkuWX3diqYENkWsIL0XggGG',
		xrp: 'rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh',
		litecoin: 'ltc1qg82tpz2yqdsk7lsdn3wgy5pc3lsqfw2zexl8fu',
		dogecoin: 'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L',
		monero: '44AFFq5kSiGBoZ4NMDwYtN18obc8AemS33DBLWs3H7otXft3XjrpDtQGv7SqSsaBYBb98uNbr2VBBEt7f2wfn3RVGQBEP3A',
		cardano: 'addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x',
		zcash: 't1Rv4exT7bqhZqi2j7xz8bUHDMxwosrjADU',
		bitcoincash: 'bitcoincash:qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a',
		stellar: 'GAHK7EEG2WWHVKDNT4CEQFZGKF2LGDSW2IVM4S5DP42RBW3K6BTODB4A',
		sui: '0x02a212de6a9dfa3a69e22387acfbafbb1a9e591bd9d636e7895dcfc8de05f331',
	})

	const testnet = donateOptions({ evm: '0x52908400098527886E0F7030069857D2E4169EE7', solana: 'mvines9iiHiQTysrwkJjGf2gb9Ex9jXJX8ns3qwf2kN', tron: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7' }, donateTestnetCoins)

	const icons = options.map((o) => o.icon.path)

	const { Story } = defineMeta({
		title: 'Custom/Crypto donate',
		component: CryptoDonate,
		parameters: { layout: 'fullscreen' },
	})
</script>

<script>
	let pick = $state(0)
	let layout = $state('orbit')
	const layouts = ['orbit', 'flip', 'stack', 'helix', 'rain', 'wall'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))
</script>

{#snippet email()}Coin not listed? Email <a href="mailto:hello@example.com" class="text-brand-ink underline underline-offset-3">hello@example.com</a>.{/snippet}

<Story name="Panel" asChild>
	<div class="mx-auto max-w-[62rem] p-6 md:p-12">
		<CryptoDonate {options} coin="usdt" chain="tron" note={email} />
	</div>
</Story>

<Story name="Compact" asChild>
	<div class="grid min-h-svh place-items-center p-6">
		<CryptoDonate {options} variant="compact" title="Tip in crypto" note="Replies from a person · weekdays" />
	</div>
</Story>

<Story name="Rows" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<CryptoDonate {options} variant="rows" coin="usdc" note={email} />
	</div>
</Story>

<Story name="Band" asChild>
	<div class="py-12">
		<CryptoDonate {options} variant="band" title="Keep it free. Chip in with crypto." intro="No account, no middleman. Pick a coin and the chain your wallet uses; it lands straight in my wallet." note={email} />
	</div>
</Story>

<Story name="Wallet demo" asChild>
	<div class="mx-auto max-w-[62rem] p-6 md:p-12">
		<DemoWallet {options} names={['Demo wallet', 'Second wallet']} />
		<CryptoDonate {options} coin="usdc" chain="base" title="Try a wallet payment" intro="A pretend wallet is installed on this page. Enter an amount and press Send to walk through connect, network switch and approval. Nothing real moves." note={email} />
	</div>
</Story>

<Story name="Testnet" asChild>
	<div class="mx-auto max-w-[62rem] p-6 md:p-12">
		<CryptoDonate options={testnet} coin="eth" chain="sepolia" title="Send test coins" intro="Free test networks only. Send from MetaMask, Phantom, TronLink or any browser wallet; EVM wallets get the network added if it's missing." note="Free test ETH from Google's Web3 faucet, test USDC from faucet.circle.com." />
	</div>
</Story>

<Story name="Showcase" asChild>
	<div class="mx-auto flex max-w-[82rem] flex-col gap-8 p-6 md:p-12">
		<Segmented label="Coin scene" options={layouts} value={layout} onvaluechange={(v) => (layout = v)} />
		<div class="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
			<Scene kind="coins" seed="donate" settings={{ icons, pick, layout }} class="aspect-[4/3] w-full" />
			<CryptoDonate {options} variant="compact" class="justify-self-center" onPick={(c) => (pick = options.findIndex((o) => o.id === c))} />
		</div>
	</div>
</Story>

<Story name="Scene orbit" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<Scene kind="coins" seed="orbit" settings={{ icons, pick: 3, layout: 'orbit' }} class="aspect-[4/3] w-full rounded-card ring-1 ring-foreground/10" />
	</div>
</Story>

<Story name="Scene flip" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<Scene kind="coins" seed="flip" settings={{ icons, pick: 3, layout: 'flip' }} class="aspect-[4/3] w-full rounded-card ring-1 ring-foreground/10" />
	</div>
</Story>

<Story name="Scene stack" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<Scene kind="coins" seed="stack" settings={{ icons, pick: 3, layout: 'stack' }} class="aspect-[4/3] w-full rounded-card ring-1 ring-foreground/10" />
	</div>
</Story>

<Story name="Scene helix" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<Scene kind="coins" seed="helix" settings={{ icons, pick: 3, layout: 'helix' }} class="aspect-[4/3] w-full rounded-card ring-1 ring-foreground/10" />
	</div>
</Story>

<Story name="Scene rain" asChild>
	<div class="mx-auto max-w-[56rem] p-6 md:p-12">
		<Scene kind="coins" seed="rain" settings={{ icons, pick: 3, layout: 'rain' }} class="aspect-[4/3] w-full rounded-card ring-1 ring-foreground/10" />
	</div>
</Story>

<Story name="Scene wall" asChild>
	<div class="py-12">
		<Scene kind="coins" seed="wall" settings={{ icons, pick: 0, layout: 'wall' }} class="h-64 w-full border-y" />
	</div>
</Story>
