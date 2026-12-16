import { defineSite } from "@hmziqrs/brand-core/site";

export default defineSite({
  id: "example",
  url: "https://example.com",
  trailingSlash: "always",
  contactEmail: "hello@example.com",
  feeds: { rss: "/feed.xml", atom: "/feed.atom" },
  sitemap: "/sitemap.xml",
  firebase: {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",
    projectId: "YOUR_FIREBASE_PROJECT_ID",
    storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET",
    messagingSenderId: "YOUR_FIREBASE_MESSAGING_SENDER_ID",
    appId: "YOUR_FIREBASE_APP_ID",
    measurementId: "YOUR_FIREBASE_MEASUREMENT_ID",
  },
  name: "example",
  wordmark: "example",
  maker: "by Example author",
  description: "The SvelteKit starter: the theme, the brand kit, a product landing page and the content pages.",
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
  topics: {
    tones: { Engineering: "teal", Design: "purple", Notes: "pink", "Deep dive": "teal" },
    href: (topic) => `/category/${encodeURIComponent(topic)}`,
  },
  tags: { href: (tag) => `/tags/${encodeURIComponent(tag)}` },
  og: { image: { src: "/og.png", width: 1200, height: 630, alt: "example: the SvelteKit starter" } },
  icons: true,
});
