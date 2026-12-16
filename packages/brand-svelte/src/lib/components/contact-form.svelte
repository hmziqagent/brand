<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { ContactMessage } from "@hmziqrs/brand-core/data";
	import type { ContactFormLabels, ContactFormProps } from "@hmziqrs/brand-core/props";
	import type { ContactConfig } from "@hmziqrs/brand-core/vocabulary";
	import { BRAND_EVENTS } from "@hmziqrs/brand-core/events";
	import { formatDuration } from "@hmziqrs/brand-core/i18n/format";
	import { brandSite } from "$brand/site.js";
	import { brandLocale } from "$brand/i18n.js";
	import { brandkit_kit_contact_form_name_label } from "$paraglide/messages/brandkit_kit_contact_form_name_label.js";
	import { brandkit_kit_contact_form_email_label } from "$paraglide/messages/brandkit_kit_contact_form_email_label.js";
	import { brandkit_kit_contact_form_message_label } from "$paraglide/messages/brandkit_kit_contact_form_message_label.js";
	import { brandkit_kit_contact_form_message_placeholder } from "$paraglide/messages/brandkit_kit_contact_form_message_placeholder.js";
	import { brandkit_kit_contact_form_submit } from "$paraglide/messages/brandkit_kit_contact_form_submit.js";
	import { brandkit_kit_contact_form_sending } from "$paraglide/messages/brandkit_kit_contact_form_sending.js";
	import { brandkit_kit_contact_form_done } from "$paraglide/messages/brandkit_kit_contact_form_done.js";
	import { brandkit_kit_contact_form_invalid } from "$paraglide/messages/brandkit_kit_contact_form_invalid.js";
	import { brandkit_kit_contact_form_required } from "$paraglide/messages/brandkit_kit_contact_form_required.js";
	import { brandkit_kit_contact_form_captcha } from "$paraglide/messages/brandkit_kit_contact_form_captcha.js";
	import { brandkit_kit_contact_form_busy } from "$paraglide/messages/brandkit_kit_contact_form_busy.js";
	import { brandkit_kit_contact_form_failed } from "$paraglide/messages/brandkit_kit_contact_form_failed.js";
	import { brandkit_kit_contact_form_offline } from "$paraglide/messages/brandkit_kit_contact_form_offline.js";
	import { cn } from "$brand/brand-utils.js";
	import { Input } from "$brand/ui/input/index.js";
	import { Textarea } from "$brand/ui/textarea/index.js";
	import { Button } from "$brand/ui/button/index.js";
	import Turnstile from "./turnstile.svelte";

	type Tone = "info" | "success" | "error";
	type Messages = Record<ContactMessage, string>;
	type Fields = {
		name?: HTMLInputElement;
		email: HTMLInputElement;
		subject?: HTMLInputElement;
		message: HTMLTextAreaElement;
	};
	type Detail = { name?: string; email: string; subject?: string; message: string };
	type SubmitContext = {
		el: HTMLFormElement;
		fields: Fields;
		json: boolean;
		rename: Record<string, string>;
		current: Messages;
		lock: (locked: boolean) => void;
		resetCaptcha: () => void;
		show: (text: string, tone: Tone) => void;
		mark: (elements: HTMLElement[]) => void;
		clearMarks: () => void;
		countdown: (until: number) => void;
		readJson: (response: Response) => Promise<{ error?: unknown; message?: unknown; retryAfter?: unknown }>;
		fallbackRetry: number;
		retryKey: string;
		onsubmitted?: (detail: Detail) => void;
	};

	const RETRY_AFTER = 600;
	const tones: Record<Tone, string> = { info: "text-muted-foreground", success: "text-success", error: "text-destructive" };

	function waitFor(seconds: number, locale: string): string {
		if (seconds < 60) return formatDuration(seconds, locale, "second");
		const minutes = Math.ceil(seconds / 60);
		if (minutes < 60) return formatDuration(minutes * 60, locale, "minute");
		return formatDuration(Math.ceil(minutes / 60) * 3600, locale, "hour");
	}

	async function readJsonResponse(response: Response): Promise<{ error?: unknown; message?: unknown; retryAfter?: unknown }> {
		try {
			const data: unknown = await response.json();
			return data && typeof data === "object" ? (data as Record<string, unknown>) : {};
		} catch {
			return {};
		}
	}

	function makeShow(status: HTMLElement): (text: string, tone: Tone) => void {
		return (text, tone) => {
			status.textContent = text;
			status.classList.remove(...Object.values(tones));
			status.classList.add(tones[tone]);
		};
	}

	function clearControlMarks(controls: HTMLElement[]): void {
		for (const control of controls) {
			control.removeAttribute("aria-invalid");
			control.removeAttribute("aria-describedby");
		}
	}

	function markControls(controls: HTMLElement[], status: HTMLElement, elements: HTMLElement[]): void {
		clearControlMarks(controls);
		for (const element of elements) {
			element.setAttribute("aria-invalid", "true");
			element.setAttribute("aria-describedby", status.id);
		}
	}

	function lockControls(controls: Array<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>, locked: boolean): void {
		for (const control of controls) control.disabled = locked;
	}

	function resetTurnstiles(el: HTMLElement): void {
		const turnstile = (window as Window & { turnstile?: { reset?: (target?: Element) => void } }).turnstile;
		for (const widget of el.querySelectorAll(".cf-turnstile")) turnstile?.reset?.(widget);
	}

	function captchaProblem({ el, current, show }: SubmitContext): boolean {
		const box = el.querySelector("[data-contact-captcha]");
		if (!box) return false;
		const answers = [...box.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[name], textarea[name]")];
		if (answers.some((input) => input.value)) return false;
		show(current.captcha, "error");
		return true;
	}

	function formBody({ el, fields, rename }: SubmitContext): Record<string, string> {
		const body: Record<string, string> = {};
		for (const [name, entry] of new FormData(el)) {
			if (typeof entry === "string") body[rename[name] ?? name] = name === fields.email.name ? entry.trim() : entry;
		}
		return body;
	}

	function detailFrom({ name, email, subject, message }: Fields): Detail {
		const detail: Detail = { email: email.value.trim(), message: message.value.trim() };
		const nameValue = name?.value.trim() ?? "";
		if (nameValue !== "") detail.name = nameValue;
		const subjectValue = subject?.value.trim() ?? "";
		if (subjectValue !== "") detail.subject = subjectValue;
		return detail;
	}

	function emailProblem(ctx: SubmitContext): boolean {
		const { fields, current, show, mark } = ctx;
		if (!fields.email.checkValidity() || !fields.email.value.trim()) {
			show(current.invalid, "error");
			mark([fields.email]);
			fields.email.focus();
			return true;
		}
		return false;
	}

	function requiredMissing(ctx: SubmitContext): HTMLElement[] {
		const missing: HTMLElement[] = [];
		if (ctx.fields.name && !ctx.fields.name.value.trim()) missing.push(ctx.fields.name);
		if (!ctx.fields.message.value.trim()) missing.push(ctx.fields.message);
		return missing;
	}

	function rateLimited(ctx: SubmitContext, response: Response, data: { retryAfter?: unknown }): boolean {
		if (response.status !== 429) return false;
		const header = Number(response.headers.get("Retry-After"));
		const seconds = Number(data.retryAfter) || (header > 0 ? header : ctx.fallbackRetry);
		const until = Date.now() + seconds * 1000;
		try {
			localStorage.setItem(ctx.retryKey, String(until));
		} catch {}
		ctx.resetCaptcha();
		ctx.countdown(until);
		return true;
	}

	async function submitContact(ctx: SubmitContext, event: SubmitEvent) {
		const { el, fields, json, current, lock, resetCaptcha, show, mark, clearMarks, readJson, onsubmitted } = ctx;
		if (emailProblem(ctx)) {
			event.preventDefault();
			return;
		}
		const missing = requiredMissing(ctx);
		if (missing.length > 0) {
			event.preventDefault();
			show(current.required, "error");
			mark(missing);
			missing[0]?.focus();
			return;
		}
		if (captchaProblem(ctx)) {
			event.preventDefault();
			return;
		}
		if (!json) return;
		event.preventDefault();
		const detail = detailFrom(fields);
		lock(true);
		clearMarks();
		show(current.sending, "info");
		let response: Response;
		try {
			response = await fetch(el.action, {
				method: "POST",
				headers: { "Content-Type": "application/json", Accept: "application/json" },
				body: JSON.stringify(formBody(ctx)),
			});
		} catch {
			lock(false);
			show(current.offline, "error");
			return;
		}
		const data = await readJson(response);
		if (response.ok) {
			lock(false);
			el.reset();
			resetCaptcha();
			clearMarks();
			show(current.done, "success");
			el.dispatchEvent(new CustomEvent(BRAND_EVENTS.ContactForm.event, { bubbles: true, detail: detail }));
			onsubmitted?.(detail);
			return;
		}
		if (rateLimited(ctx, response, data)) return;
		lock(false);
		resetCaptcha();
		const text = typeof data.error === "string" ? data.error : typeof data.message === "string" ? data.message : current.failed;
		show(text, "error");
	}

	const site = brandSite();
	const locale = brandLocale();
	const formId = $props.id();

	let {
		config: configProp,
		fields: fieldsProp,
		honeypot: honeypotProp,
		turnstile: turnstileProp,
		retryAfter,
		uid = `contact-${formId}`,
		messages: messagesProp,
		labels,
		onsubmitted,
		captcha,
		extra,
		class: className,
		...rest
	}: Omit<ContactFormProps, "labels"> & {
		labels?: Partial<ContactFormLabels> & { subjectLabel?: string };
		captcha?: Snippet;
		extra?: Snippet;
		class?: string;
	} & Omit<HTMLAttributes<HTMLFormElement>, keyof ContactFormProps | "children" | "action" | "method"> = $props();

	let form = $state<HTMLFormElement>();

	const config = $derived<ContactConfig | undefined>(configProp ?? site.contact);
	const method = $derived(config?.method ?? (config?.mode === "form" ? "get" : "post"));
	const mode = $derived(config?.mode ?? (method === "get" ? "form" : "json"));
	const renameMap = $derived(config?.rename ?? {});
	const fieldName = (key: string) => (mode === "form" ? (renameMap[key] ?? key) : key);
	const showName = $derived(fieldsProp?.name !== false);
	const showSubject = $derived(fieldsProp?.subject === true);
	const honeypotValue = $derived(honeypotProp !== undefined ? honeypotProp : config?.honeypot);
	const honeypot = $derived(honeypotValue === false ? undefined : typeof honeypotValue === "string" ? honeypotValue : "website");
	const turnstileValue = $derived(turnstileProp !== undefined ? turnstileProp : config?.turnstile);
	const turnstileOptions = $derived(turnstileValue && turnstileValue.sitekey ? turnstileValue : undefined);
	const messages = $derived<Messages>({
		invalid: messagesProp?.invalid ?? labels?.invalid ?? brandkit_kit_contact_form_invalid(),
		required: messagesProp?.required ?? labels?.required ?? brandkit_kit_contact_form_required(),
		captcha: messagesProp?.captcha ?? labels?.captcha ?? brandkit_kit_contact_form_captcha(),
		sending: messagesProp?.sending ?? labels?.sending ?? brandkit_kit_contact_form_sending(),
		done: messagesProp?.done ?? labels?.done ?? brandkit_kit_contact_form_done(),
		busy: messagesProp?.busy ?? labels?.busy ?? brandkit_kit_contact_form_busy({ time: "{time}" }),
		failed: messagesProp?.failed ?? labels?.failed ?? brandkit_kit_contact_form_failed(),
		offline: messagesProp?.offline ?? labels?.offline ?? brandkit_kit_contact_form_offline(),
	});
	const nameLabel = $derived(labels?.nameLabel ?? brandkit_kit_contact_form_name_label());
	const emailLabel = $derived(labels?.emailLabel ?? brandkit_kit_contact_form_email_label());
	const subjectLabel = $derived(labels?.subjectLabel ?? "Subject");
	const messageLabel = $derived(labels?.messageLabel ?? brandkit_kit_contact_form_message_label());
	const messagePlaceholder = $derived(labels?.messagePlaceholder ?? brandkit_kit_contact_form_message_placeholder());
	const submit = $derived(labels?.submit ?? brandkit_kit_contact_form_submit());
	const retry = $derived(Math.max(1, Math.round(retryAfter ?? config?.retryAfter ?? RETRY_AFTER)));

	$effect(() => {
		const el = form;
		if (!el) return;
		const email = el.querySelector<HTMLInputElement>("[data-field='email']");
		const messageField = el.querySelector<HTMLTextAreaElement>("[data-field='message']");
		const status = el.querySelector<HTMLElement>("[data-contact-message]");
		if (!email || !messageField || !status) return;
		const fields: Fields = {
			name: el.querySelector<HTMLInputElement>("[data-field='name']") ?? undefined,
			email,
			subject: el.querySelector<HTMLInputElement>("[data-field='subject']") ?? undefined,
			message: messageField,
		};
		const controls = [...el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>("input, textarea, button")];
		const current = messages;
		const rename: Record<string, string> = renameMap;
		const json = mode === "json";
		const retryKey = `contact:retry:${uid}:${el.action}`;
		const fallbackRetry = retry;
		let timer = 0;
		let alive = true;

		el.noValidate = true;

		const show = makeShow(status);
		const clear = () => {
			status.textContent = "";
		};
		const clearMarks = () => clearControlMarks(controls);
		const mark = (elements: HTMLElement[]) => markControls(controls, status, elements);
		const lock = (locked: boolean) => lockControls(controls, locked);
		const resetCaptcha = () => resetTurnstiles(el);
		const countdown = (until: number) => {
			if (!alive) return;
			window.clearTimeout(timer);
			const tick = () => {
				if (!alive) return;
				const left = Math.ceil((until - Date.now()) / 1000);
				if (left <= 0) {
					timer = 0;
					try {
						localStorage.removeItem(retryKey);
					} catch {}
					lock(false);
					clear();
					clearMarks();
					return;
				}
				lock(true);
				show(current.busy.replace("{time}", waitFor(left, locale)), "error");
				timer = window.setTimeout(tick, 1000);
			};
			tick();
		};
		const readJson = readJsonResponse;

		try {
			const saved = Number(localStorage.getItem(retryKey));
			if (saved > Date.now()) countdown(saved);
		} catch {}

		const onSubmit = (event: SubmitEvent) => submitContact({ el, fields, json, rename, current, lock, resetCaptcha, show, mark, clearMarks, countdown, readJson, fallbackRetry, retryKey, onsubmitted }, event);
		const onInput = () => {
			if (!timer && status.classList.contains(tones.error)) {
				clear();
				clearMarks();
			}
		};

		el.addEventListener("submit", onSubmit);
		el.addEventListener("input", onInput);
		return () => {
			alive = false;
			window.clearTimeout(timer);
			el.removeEventListener("submit", onSubmit);
			el.removeEventListener("input", onInput);
		};
	});
</script>

{#if config?.action}
	<form
		bind:this={form}
		data-slot="contact-form"
		data-mode={mode}
		data-rename={mode === "json" && config?.rename ? JSON.stringify(config.rename) : undefined}
		data-messages={JSON.stringify(messages)}
		data-retry={retry}
		data-uid={uid}
		action={config?.action}
		method={method}
		id={`${uid}-form`}
		class={cn("flex w-full max-w-md flex-col gap-4", className)}
		{...rest}
	>
		{#if showName}
			<div class="flex flex-col gap-2">
				<label for={`${uid}-name`} class="text-sm font-medium text-foreground">{nameLabel}</label>
				<Input id={`${uid}-name`} name={fieldName("name")} type="text" required data-field="name" autocomplete="name" class="h-10 text-base md:text-sm" />
			</div>
		{/if}
		<div class="flex flex-col gap-2">
			<label for={`${uid}-email`} class="text-sm font-medium text-foreground">{emailLabel}</label>
			<Input id={`${uid}-email`} name={fieldName("email")} type="email" required data-field="email" autocomplete="email" class="h-10 text-base md:text-sm" />
		</div>
		{#if showSubject}
			<div class="flex flex-col gap-2">
				<label for={`${uid}-subject`} class="text-sm font-medium text-foreground">{subjectLabel}</label>
				<Input id={`${uid}-subject`} name={fieldName("subject")} type="text" data-field="subject" class="h-10 text-base md:text-sm" />
			</div>
		{/if}
		<div class="flex flex-col gap-2">
			<label for={`${uid}-message`} class="text-sm font-medium text-foreground">{messageLabel}</label>
			<Textarea id={`${uid}-message`} name={fieldName("message")} required data-field="message" rows={5} placeholder={messagePlaceholder} class="text-base md:text-sm" />
		</div>
		{#if extra}{@render extra()}{/if}
		{#if captcha}
			<div data-contact-captcha>{@render captcha()}</div>
		{:else if turnstileOptions}
			<div data-contact-captcha><Turnstile {...turnstileOptions} /></div>
		{/if}
		{#if honeypot !== undefined}<input name={honeypot} type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />{/if}
		<Button type="submit" size="lg" class="w-full" data-contact-submit>{submit}</Button>
		<p id={`${uid}-status`} data-contact-message role="status" aria-live="polite" class="text-sm empty:hidden"></p>
	</form>
{/if}