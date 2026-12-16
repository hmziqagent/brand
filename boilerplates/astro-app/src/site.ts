import { defineSite } from "@hmziqrs/brand-core/site";

export default defineSite({
  id: "example",
  url: "https://example.com",
  trailingSlash: "always",
  name: "example",
  wordmark: "example",
  maker: "by Example author",
  description: "The Astro starter: the theme, the brand kit, a product landing page and the content pages.",
  contactEmail: "hello@example.com",
  firebase: {
    apiKey: "YOUR_FIREBASE_API_KEY",
    projectId: "YOUR_FIREBASE_PROJECT_ID",
    appId: "YOUR_FIREBASE_APP_ID",
    measurementId: "G-XXXXXXXXXX",
  },
  feeds: { rss: "/feed.xml", atom: "/feed.atom" },
  sitemap: "/sitemap.xml",
  nav: [
    { label: "Docs", href: "/docs" },
    { label: "Blog", href: "/blog" },
    { label: "Pricing", href: "/pricing" },
    { label: "Changelog", href: "/changelog" },
    { label: "FAQ", href: "/faq" },
  ],
  cta: { label: "Get started", href: "/docs/installation" },
  github: "https://github.com",
  footer: {
    variant: "columns",
    columns: [
      {
        title: "Docs",
        links: [
          { label: "Introduction", href: "/docs/introduction" },
          { label: "Installation", href: "/docs/installation" },
          { label: "Quick start", href: "/docs/quick-start" },
          { label: "Pricing", href: "/pricing" },
        ],
      },
      {
        title: "Project",
        links: [
          { label: "Changelog", href: "/changelog", tag: "New" },
          { label: "Blog", href: "/blog" },
          { label: "FAQ", href: "/faq" },
          { label: "About", href: "/about" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
          { label: "Contact", href: "/contact" },
        ],
      },
    ],
  },
  socials: [
    { platform: "github", href: "https://github.com/example" },
    { platform: "x", href: "https://x.com/example", handle: "example" },
    { platform: "linkedin", href: "https://www.linkedin.com/in/example" },
  ],
  author: {
    name: "Example author",
    symbol: "Ex",
    href: "/about",
    socials: [
      { platform: "github", href: "https://github.com/example" },
      { platform: "x", href: "https://x.com/example" },
    ],
  },
  topics: { tones: { Engineering: "teal", Design: "purple", Notes: "pink", "Deep dive": "teal" } },
  og: { image: { src: "/og.png", width: 1200, height: 630, alt: "example: the Astro starter" } },
  icons: { dir: "./icons" },
});
