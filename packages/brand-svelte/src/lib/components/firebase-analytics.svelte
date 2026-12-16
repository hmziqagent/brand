<script lang="ts">
	import { onMount, untrack } from "svelte";
	import { afterNavigate } from "$app/navigation";
	import { firebaseAnalyticsEnabled, initFirebaseAnalytics, logAnalyticsEvent, resolveFirebaseConfig, type FirebaseAnalyticsCodeOptions, type FirebaseAnalyticsEnv } from "@hmziqrs/brand-core/firebase-analytics";
	import type { FirebaseAnalyticsProps } from "@hmziqrs/brand-core/props";
	import { brandSite } from "$brand/site.js";

	const env = import.meta.env as FirebaseAnalyticsEnv & { PROD?: boolean; PUBLIC_ANALYTICS?: string };

	let { config: configProp, enabled, version, performance, consent }: FirebaseAnalyticsProps = $props();

	const resolved = untrack(() => resolveFirebaseConfig(configProp ?? brandSite().firebase, env));
	const active = untrack(() => resolved !== null && (enabled ?? firebaseAnalyticsEnabled(env.PROD === true, env.PUBLIC_ANALYTICS)));

	const analyticsOptions: FirebaseAnalyticsCodeOptions & { consent?: boolean } = untrack(() => ({ version, performance, consent }));

	onMount(() => {
		if (!active || !resolved) return;
		initFirebaseAnalytics(resolved, analyticsOptions);
	});

	afterNavigate(() => {
		if (!active) return;
		logAnalyticsEvent("page_view", {
			page_title: document.title,
			page_path: location.pathname,
			page_location: location.origin + location.pathname,
		});
	});
</script>