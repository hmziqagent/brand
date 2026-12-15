<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf'
	import AboutPage from './about-page.svelte'

	const { Story } = defineMeta({ title: 'Content/About page', component: AboutPage, parameters: { layout: 'padded' } })
</script>

<script lang="ts">

	import type { AboutPageData } from '@hmziqrs/brand-core/about-page'

	const aboutData: AboutPageData = {
  title: "About the kit",
  accent: "the kit",
  paragraphs: ["A small set of components for content sites, built on one set of tokens."],
  groups: [
    {
      id: "what",
      heading: "What it is",
      cols: 2,
      items: [
        { id: "parts", icon: "layers", title: "Primitives", body: "Buttons, cards and layout pieces that share one token set." },
        { id: "blocks", icon: "book", title: "Content blocks", body: "Posts, docs, releases and legal pages.", links: [{ label: "Docs", href: "/docs" }] },
      ],
    },
  ],
  principlesHeading: "How we work",
  principles: [{ title: "Plain markup", body: "Every piece renders the same HTML in Svelte and Astro." }],
  cta: { title: "Questions about the kit?", line: "Write to us and we reply within two working days.", href: "/contact", label: "Contact us" },
};
</script>

<Story name="Default" asChild>
	<div class="px-6 py-12">
		<AboutPage data={aboutData} />
	</div>
</Story>
