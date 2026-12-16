import { defineSite } from "@hmziqrs/brand-core/site";
import { hmziq } from "@hmziqrs/brand-core/presets/hmziq";
import { links } from "./lib/links";

const pages = [
  { label: "Recipe", href: "/recipe/" },
  { label: "Rules", href: "/rules/" },
  { label: "Stack", href: "/stack/" },
  { label: "Media", href: "/media/" },
  { label: "Promos", href: "/promos/" },
];

export default defineSite({
  preset: hmziq,
  credit: false,
  id: "hmziq",
  url: "https://brand.hmziq.rs",
  name: "hmziq brand",
  shortName: "hmziq",
  wordmark: "hmziq",
  maker: "brand",
  description: "The hmziq brand: one look for every hmziq site and app, and the kit that builds it.",
  nav: pages,
  cta: { label: "Build your own", href: "/recipe/" },
  github: links.github,
  footer: {
    columns: [
      { title: "This site", links: pages },
      {
        title: "The kit",
        links: [
          { label: "Components", href: links.pieces },
          { label: "Rules file", href: links.rules },
          { label: "Changelog", href: "/changelog/" },
          { label: "Source", href: links.github },
        ],
      },
      {
        title: "Small print",
        links: [
          { label: "Privacy", href: "/privacy/" },
          { label: "Terms", href: "/terms/" },
        ],
      },
    ],
  },
  socials: [
    { platform: "github", href: "https://github.com/hmziqrs" },
    { platform: "x", href: "https://x.com/hmziqrs" },
  ],
  contactEmail: "hmziqrs@gmail.com",
  sitemap: "/sitemap.xml",
  firebase: {
    apiKey: "AIzaSyByZub3oOlSm5Xt-i7RHvzHtcxFA-WDBeI",
    authDomain: "hmziq-brand.firebaseapp.com",
    projectId: "hmziq-brand",
    storageBucket: "hmziq-brand.firebasestorage.app",
    messagingSenderId: "839867921307",
    appId: "1:839867921307:web:f895f325fb908b3e8aa73e",
    measurementId: "G-BVFV5G45JS",
  },
  og: { image: { src: "/og.png", width: 1200, height: 630, alt: "hmziq brand" } },
});
