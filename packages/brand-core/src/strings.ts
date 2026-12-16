/** @deprecated Put text overrides in messages/brand/{locale}.json instead. */
export interface KitStrings {
  nav: {
    main: string;
    menu: string;
    more: string;
    closeAnnouncement: string;
    github: string;
    skip: string;
  };
  theme: {
    toggle: string;
    toLight: string;
    toDark: string;
  };
  footer: {
    columns: string;
    socials: string;
    family: string;
    follow: string;
    rss: string;
  };
  newsletter: {
    label: string;
    placeholder: string;
    submit: string;
    invalid: string;
    captcha: string;
    sending: string;
    done: string;
    busy: string;
    failed: string;
    offline: string;
    title: string;
    rss: string;
  };
  consent: {
    title: string;
    lede: string;
    policy: string;
    essential: string;
    essentialNote: string;
    essentialLabel: string;
    decline: string;
    accept: string;
    choose: string;
    save: string;
    back: string;
    analytics: string;
    analyticsNote: string;
  };
  post: {
    contents: string;
    related: string;
    writtenBy: string;
    authorOn: string;
    read: string;
    empty: string;
  };
  share: {
    label: string;
    more: string;
    on: string;
    copy: string;
    sentence: string;
    or: string;
  };
  topics: {
    all: string;
    empty: string;
    search: string;
    startHere: string;
    latest: string;
    furtherBack: string;
    furtherBackHint: string;
    shelf: string;
    shelfLede: string;
    showing: string;
    post: string;
    posts: string;
    minutes: string;
    latestTitle: string;
  };
  legal: {
    updated: string;
    contents: string;
    summary: string;
    questions: string;
    documents: string;
    kind: string;
    history: string;
  };
  notFound: {
    next: string;
  };
  changelog: {
    search: string;
    openOlder: string;
    empty: string;
    latest: string;
    latestRelease: string;
    hide: string;
    showAll: string;
    kinds: string;
    fold: string;
    in: string;
  };
  faq: {
    search: string;
    reviewed: string;
    topics: string;
    empty: string;
    emptyEnd: string;
  };
  code: {
    versions: string;
    copy: string;
    copied: string;
  };
  docs: {
    pages: string;
    edit: string;
    github: string;
  };
  back: string;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends string ? string : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const kitStrings: KitStrings = {
  nav: {
    main: "Main",
    menu: "Menu",
    more: "More",
    closeAnnouncement: "Close the announcement",
    github: "GitHub",
    skip: "Skip to content",
  },
  theme: { toggle: "Dark mode", toLight: "Switch to light", toDark: "Switch to dark" },
  footer: {
    columns: "Footer",
    socials: "Elsewhere",
    family: "More sites",
    follow: "Or follow the",
    rss: "RSS feed",
  },
  newsletter: {
    label: "Email address",
    placeholder: "you@example.com",
    submit: "Subscribe",
    invalid: "Enter an email address like you@example.com.",
    captcha: "Finish the check above the button, then try again.",
    sending: "Subscribing…",
    done: "Almost there. Check your inbox and confirm your address.",
    busy: "Too many tries from here. Try again in {time}.",
    failed: "That didn't go through. Check the address and try again.",
    offline: "Couldn't reach the server. Check your connection and try again.",
    title: "Get the next post by email.",
    rss: "RSS",
  },
  consent: {
    title: "Cookies",
    lede: "This site uses essential cookies and analytics to work and to see which pages help. Both are always on; turn analytics off in your browser settings if you don't want it. No account is needed.",
    policy: "How we use them",
    essential: "Essential",
    essentialNote: "Theme and site essentials. Always on, no account needed.",
    essentialLabel: "Essential, always on",
    decline: "Only essential",
    accept: "Accept all",
    choose: "Choose",
    save: "Save my choices",
    back: "Back",
    analytics: "Analytics",
    analyticsNote: "Counts visits so we can see which pages help. Always on; turn it off in your browser settings.",
  },
  post: {
    contents: "On this page",
    related: "More from the blog",
    writtenBy: "Written by",
    authorOn: "{name} on {platform}",
    read: "Read the post",
    empty: "No posts match that. Try another word or topic.",
  },
  share: {
    label: "Share this post",
    more: "Or share on",
    on: "Share on {name}",
    copy: "Copy link",
    sentence: "Share this page on",
    or: "or",
  },
  topics: {
    all: "All",
    empty: "No posts in {topic} yet.",
    search: "Search posts",
    startHere: "Start here",
    latest: "Latest",
    furtherBack: "Further back",
    furtherBackHint: "Point at a title to see its drawing",
    shelf: "Read by category.",
    shelfLede: "Pick one to filter the latest posts. Pick it again to see everything.",
    showing: "Showing",
    post: "post",
    posts: "posts",
    minutes: "{minutes} min of reading",
    latestTitle: "Latest: {title}",
  },
  legal: {
    updated: "Last updated",
    contents: "Contents",
    summary: "The short version",
    questions: "Questions",
    documents: "Legal documents",
    kind: "Legal",
    history: "Every change is in the GitHub history",
  },
  notFound: { next: "Try one of these" },
  changelog: {
    search: "Search the changes",
    openOlder: "Open all {count} older releases",
    empty: "No change matches",
    latest: "Latest",
    latestRelease: "Latest release",
    hide: "Hide the changes",
    showAll: "Show all {count} change{s}",
    kinds: "Kinds of change",
    fold: "Fold the older releases",
    in: "in {kind}",
  },
  faq: {
    search: "Search questions",
    reviewed: "Reviewed",
    topics: "Topics",
    empty: "No questions match",
    emptyEnd: "Try another word.",
  },
  code: { versions: "Versions", copy: "Copy", copied: "Copied" },
  docs: { pages: "Docs pages", edit: "Edit this page on GitHub", github: "{product} on GitHub" },
  back: "Back",
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.getPrototypeOf(value) === Object.prototype;

export function deepMerge<T>(base: T, over: unknown): T {
  if (over === undefined) return base;
  if (!isPlainObject(base) || !isPlainObject(over)) return over as T;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(over)) {
    if (value === undefined) continue;
    out[key] = key in out ? deepMerge(out[key], value) : value;
  }
  return out as T;
}

export function resolveStrings(...overrides: (DeepPartial<KitStrings> | undefined)[]): KitStrings {
  return overrides.reduce<KitStrings>((acc, over) => deepMerge(acc, over), kitStrings);
}

export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (hole, key: string) => (key in values ? String(values[key]) : hole));
}
