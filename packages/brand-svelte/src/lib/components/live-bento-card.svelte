<script lang="ts">
  import { untrack } from "svelte";
  import Glass from "$brand/components/glass.svelte";
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import { Button } from "$brand/ui/button/index.js";
  import { cn } from "$brand/brand-utils.js";
  import { liveBentoPresets } from "@hmziqrs/brand-core/live-carousel-scenes";
  import { shaderPosters } from "@hmziqrs/brand-core/shaders/posters";
  import { carouselIndex, startLiveCarousel, type LiveCarouselState } from "@hmziqrs/brand-core/live-carousel";
  import type { LiveBentoCardProps } from "@hmziqrs/brand-core/props";
  import "@hmziqrs/brand-core/live-carousel.css";
  import { brandkit_live_bento_card_label } from "$paraglide/messages/brandkit_live_bento_card_label.js";
  import { brandkit_live_bento_card_pause } from "$paraglide/messages/brandkit_live_bento_card_pause.js";
  import { brandkit_live_bento_card_play } from "$paraglide/messages/brandkit_live_bento_card_play.js";
  import { brandkit_live_bento_card_slide_position } from "$paraglide/messages/brandkit_live_bento_card_slide_position.js";
  import { brandkit_live_bento_card_choose_scene } from "$paraglide/messages/brandkit_live_bento_card_choose_scene.js";
  import { brandkit_live_bento_card_show_scene } from "$paraglide/messages/brandkit_live_bento_card_show_scene.js";
import { brandkit_live_bento_card_roledescription } from "$paraglide/messages/brandkit_live_bento_card_roledescription.js";
import { brandkit_live_bento_card_slide_roledescription } from "$paraglide/messages/brandkit_live_bento_card_slide_roledescription.js";
  let { preset = "showcase", items, label, labels, autoplay = true, glass = true, interval = 6500, initial = 0, class: className, ...rest}: LiveBentoCardProps & { class?: string } = $props();

  const text = $derived({
    label: label ?? labels?.label ?? brandkit_live_bento_card_label(),
		roledescription: labels?.roledescription ?? brandkit_live_bento_card_roledescription(),
		slideRoledescription: labels?.slideRoledescription ?? brandkit_live_bento_card_slide_roledescription(),
    pause: labels?.pause ?? brandkit_live_bento_card_pause(),
    play: labels?.play ?? brandkit_live_bento_card_play(),
    slidePosition: labels?.slidePosition ?? ((index: number, total: number) => brandkit_live_bento_card_slide_position({ index, total })),
    chooseScene: labels?.chooseScene ?? brandkit_live_bento_card_choose_scene(),
    showScene: labels?.showScene ?? ((title: string) => brandkit_live_bento_card_show_scene({ title })),
  });
  let root: HTMLElement;
  let index = $state(untrack(() => carouselIndex(initial, (items ?? liveBentoPresets[preset]).length)));
  let playback = $state<LiveCarouselState>("waiting");
  let instant = $state(false);
  let controller: ReturnType<typeof startLiveCarousel> | undefined;
  const scenes = $derived(items ?? liveBentoPresets[preset]);
  $effect(() => {
    const options = { count: scenes.length, interval, autoplay, initial };
    untrack(() => {
      index = carouselIndex(options.initial, options.count);
      controller = startLiveCarousel(root, value => index = value, state => playback = state, options);
    });
    return () => controller?.destroy();
  });
  function select(value: number, event: MouseEvent) {
    instant = event.detail === 0;
    controller?.select(value);
  }
</script>

<section bind:this={root} data-slot="live-bento-card" data-preset={preset} data-glass-enabled={glass} data-playback={playback} data-index={index} data-instant={instant} aria-roledescription={text.roledescription} aria-label={text.label} class={cn(className)} {...rest}>
  {#if scenes.length > 0}<div class="live-carousel-top"><Glass variant="frost" class="rounded-full"><Button variant="ghost" size="icon-sm" data-carousel-toggle class="size-11 rounded-full text-foreground" aria-label={playback === "running" || playback === "waiting" ? text.pause : text.play} data-label-pause={text.pause} data-label-play={text.play} onclick={() => { instant = false; controller?.toggle(); }}>{#if playback === "running" || playback === "waiting"}<Pause class="lucide size-4" />{:else}<Play class="lucide size-4" />{/if}</Button></Glass></div>{/if}
  <div class="live-carousel-stage">
    {#each scenes as scene, i (scene.id)}
      <div class="live-carousel-scene" data-type={scene.type} data-surface={glass && scene.type !== "text" ? "glass" : "plain"} data-current={i === index} role="group" aria-roledescription={text.slideRoledescription} aria-label={text.slidePosition(i + 1, scenes.length)} aria-hidden={i !== index}>
        {#if scene.type === "image" && scene.src}
          <div class="live-carousel-image"><img class="live-carousel-backdrop" src={scene.src} alt="" aria-hidden="true" width="1100" height="720" decoding="async" /><img src={scene.src} alt={scene.alt ?? ""} width="1100" height="720" decoding="async" /></div>
        {:else if scene.type === "material"}
          <div class="live-carousel-material-stage" aria-hidden="true"><div class="live-carousel-material" data-shape={scene.shape ?? "ring"}><img src={(shaderPosters[scene.material ?? "copper-sweep"] ?? shaderPosters["copper-sweep"]).src} alt="" width="960" height="960" decoding="async" /></div></div>
        {/if}
        {#if glass && scene.type !== "text"}<Glass variant="frost" class="live-carousel-copy live-carousel-glass"><h3>{scene.title}</h3><p>{scene.body}</p>{#if scene.detail}<div class="live-carousel-detail">{scene.detail}</div>{/if}</Glass>{:else}<div class="live-carousel-copy">{#if scene.material && scene.type === "text"}<h3 class="live-carousel-lettering" style:--live-lettering-image={`url(${JSON.stringify((shaderPosters[scene.material] ?? shaderPosters["copper-sweep"]).src)})`}><span class="live-carousel-lettering-label">{scene.title}</span><span class="live-carousel-lettering-shine" aria-hidden="true">{scene.title}</span></h3>{:else}<h3>{scene.title}</h3>{/if}<p>{scene.body}</p>{#if scene.detail}<div class="live-carousel-detail">{scene.detail}</div>{/if}</div>{/if}
      </div>
    {/each}
  </div>
  <div class="live-carousel-footer"><span class="live-carousel-label">{text.label}</span><div class="live-carousel-pages" role="group" aria-label={text.chooseScene}>{#each scenes as scene, i (scene.id)}<button type="button" class="live-carousel-page focus-visible:outline-2 focus-visible:outline-ring" aria-label={text.showScene(scene.title.replaceAll("\n", " "))} aria-current={i === index ? "true" : undefined} data-visited={i < index} onclick={(event) => select(i, event)}><span class="live-carousel-track" aria-hidden="true"><span class="live-carousel-fill"></span></span></button>{/each}</div></div>
</section>
