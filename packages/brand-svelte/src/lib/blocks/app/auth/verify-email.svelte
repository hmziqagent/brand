<script lang="ts">
	import Loader2 from "@lucide/svelte/icons/loader-2";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import Notice from "$brand/components/notice.svelte";
	import { Button } from "$brand/ui/button/index.js";
	import { cn } from "$brand/brand-utils.js";
	import { InputOTP, InputOTPGroup, InputOTPSlot } from "$brand/ui/input-otp/index.js";
	import { brandkit_auth_code } from "$paraglide/messages/brandkit_auth_code.js";
	import { brandkit_auth_code_expired } from "$paraglide/messages/brandkit_auth_code_expired.js";
	import { brandkit_auth_code_expired_line } from "$paraglide/messages/brandkit_auth_code_expired_line.js";
	import { brandkit_auth_code_sent } from "$paraglide/messages/brandkit_auth_code_sent.js";
	import { brandkit_auth_email_verified } from "$paraglide/messages/brandkit_auth_email_verified.js";
	import { brandkit_auth_send_again_in } from "$paraglide/messages/brandkit_auth_send_again_in.js";
	import { brandkit_auth_send_code_again } from "$paraglide/messages/brandkit_auth_send_code_again.js";
	import { brandkit_auth_send_new_code } from "$paraglide/messages/brandkit_auth_send_new_code.js";
	import { brandkit_auth_sending } from "$paraglide/messages/brandkit_auth_sending.js";
	import { brandkit_auth_verify_email } from "$paraglide/messages/brandkit_auth_verify_email.js";
	import { brandkit_auth_verifying } from "$paraglide/messages/brandkit_auth_verifying.js";
	import { brandkit_auth_welcome } from "$paraglide/messages/brandkit_auth_welcome.js";
	import { brandkit_common_continue } from "$paraglide/messages/brandkit_common_continue.js";
	import type { FormResult } from "./types.js";
	import type { VerifyEmailProps } from "@hmziqrs/brand-core/props";

	let {
		email,
		status = "sent",
		result,
		pending = false,
		resendAfter,
		codeLength = 6,
		continueHref,
		labels,
		fields,
		actions,
		class: className,
		...rest
	}: VerifyEmailProps &
		Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
			result?: FormResult;
			class?: string;
			fields?: Snippet<[Snippet]>;
			actions?: Snippet<[Snippet]>;
		} = $props();

	let code = $state("");
	let root = $state<HTMLDivElement | null>(null);
	let notice = $state<HTMLDivElement | null>(null);
	const uid = $props.id();
	const codeId = `${uid}-code`;

	const busy = $derived(pending || status === "verifying");

	let inBrowser = $state(false);
	let remaining = $state(0);
	let resetTick = $state(0);
	$effect(() => {
		inBrowser = true;
		void resetTick;
		if (!resendAfter) return;
		remaining = resendAfter;
		const timer = setInterval(() => {
			if (remaining <= 1) {
				remaining = 0;
				clearInterval(timer);
				return;
			}
			remaining -= 1;
		}, 1000);
		return () => clearInterval(timer);
	});
	const counting = $derived(inBrowser && remaining > 0);

	const text = $derived({
		verifiedTitle: labels?.verifiedTitle ?? brandkit_auth_email_verified(),
		verifiedLine: labels?.verifiedLine ?? brandkit_auth_welcome(),
		continue: labels?.continue ?? brandkit_common_continue(),
		expiredTitle: labels?.expiredTitle ?? brandkit_auth_code_expired(),
		expiredLine: labels?.expiredLine ?? brandkit_auth_code_expired_line(),
		sendNew: labels?.sendNew ?? brandkit_auth_send_new_code(),
		sending: labels?.sending ?? brandkit_auth_sending(),
		codeLabel: labels?.codeLabel ?? brandkit_auth_code(),
		verifying: labels?.verifying ?? brandkit_auth_verifying(),
		verify: labels?.verify ?? brandkit_auth_verify_email(),
		sendAgain: labels?.sendAgain ?? brandkit_auth_send_code_again(),
	});
	const codeSent = $derived(labels?.codeSent?.(codeLength, email) ?? brandkit_auth_code_sent({ count: codeLength, email }));
	const countdown = (seconds: number) => labels?.sendAgainIn?.(seconds) ?? brandkit_auth_send_again_in({ count: seconds });

	$effect(() => {
		if (result && !result.field) {
			code = "";
			notice?.focus();
			return;
		}
		root?.querySelector<HTMLElement>("input")?.focus();
	});
</script>

<div bind:this={root} class={cn("flex flex-col gap-4", className)} {...rest} data-slot="verify-email">
	{#if status === "verified"}
		<Notice tone="success" title={text.verifiedTitle}>{text.verifiedLine}</Notice>
		{#if continueHref}
			<Button href={continueHref} class="mt-2">{text.continue}</Button>
		{/if}
	{:else}
		{#if result && !result.field}
			<div bind:this={notice} tabindex="-1">
				<Notice tone="destructive" title={result.message} />
			</div>
		{/if}

		{#if status === "expired"}
			<Notice tone="warning" title={text.expiredTitle}>{text.expiredLine}</Notice>
			<Button type="submit" name="resend" value="1" class="mt-2" disabled={pending}>
				{#if pending}
					<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
					{text.sending}
				{:else}
					{text.sendNew}
				{/if}
			</Button>
		{:else}
			{#snippet defaultFields()}
				<p class="text-sm text-muted-foreground">
					{codeSent}
				</p>
				<div class="flex flex-col gap-2">
					<label class="text-sm font-medium" for={codeId}>{text.codeLabel}</label>
					<InputOTP
						inputId={codeId}
						name="code"
						maxlength={codeLength}
						bind:value={code}
						disabled={busy}
						aria-invalid={result && !result.field ? true : undefined}
						onComplete={() => root?.closest("form")?.requestSubmit()}
					>
						{#snippet children({ cells })}
							<InputOTPGroup>
								{#each cells as cell, at (at)}
									<InputOTPSlot {cell} class="size-11 text-base" />
								{/each}
							</InputOTPGroup>
						{/snippet}
					</InputOTP>
				</div>
			{/snippet}

			{#snippet defaultActions()}
				<Button type="submit" class="mt-2" disabled={busy}>
					{#if busy}
						<Loader2 class="lucide size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
						{text.verifying}
					{:else}
						{text.verify}
					{/if}
				</Button>
				<Button
					type="submit"
					variant="outline"
					name="resend"
					value="1"
					disabled={busy || counting}
					onclick={() => resendAfter && (resetTick += 1)}
				>
					{#if counting}{countdown(remaining)}{:else}{text.sendAgain}{/if}
				</Button>
			{/snippet}

			{#if fields}{@render fields(defaultFields)}{:else}{@render defaultFields()}{/if}
			{#if actions}{@render actions(defaultActions)}{:else}{@render defaultActions()}{/if}
		{/if}
	{/if}
</div>
