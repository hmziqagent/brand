import { button as buttonClass } from "#brand/starwind/button/variants.ts";
import { input as inputClass } from "#brand/starwind/input/variants.ts";
import { cn } from "#brand/brand-utils.ts";
import {
  searchOptions,
  type DonateChain,
  type DonateOption,
  type DonateRoute,
} from "@hmziqrs/brand-core/donate/chains";
import {
  coinOf,
  familyName,
  groupAddress,
  loadQrEncoder,
  namedChainId,
  noQr,
  payLink,
  qrLabel,
  qrPath,
  routeOf,
  sendSteps,
  shortAddress,
  startState,
  walletParts,
  type SendStepWords,
} from "@hmziqrs/brand-core/donate/state";
import {
  discoverWallets,
  famousWallets,
  fromUnits,
  toUnits,
  txUrl,
  walletError,
  type DonateWallet,
  type SendStep,
  type WalletErrorWords,
} from "@hmziqrs/brand-core/donate/wallets";
import { arcs, hash, rng } from "@hmziqrs/brand-core/motion/rings";
import { mountEach } from "@hmziqrs/brand-core/page";
import { formatList, formatNumber } from "@hmziqrs/brand-core/i18n/format";
import { pickPlural } from "@hmziqrs/brand-core/i18n/plural";
import { fill } from "@hmziqrs/brand-core/strings";

function need<T extends Element = Element>(scope: ParentNode, selector: string): T {
  const found = scope.querySelector<T>(selector);
  if (!found) throw new Error(`Missing ${selector}`);
  return found;
}
function needChild<T extends Element = Element>(scope: ParentNode): T {
  const found = scope.firstElementChild;
  if (!found) throw new Error("Missing child element");
  return found as T;
}
function needLast<T extends Element = Element>(scope: ParentNode): T {
  const found = scope.lastElementChild;
  if (!found) throw new Error("Missing child element");
  return found as T;
}
function needParent(el: Element): HTMLElement {
  const found = el.parentElement;
  if (!found) throw new Error("Missing parent element");
  return found;
}
function needClose<T extends Element = Element>(el: Element, selector: string): T {
  const found = el.closest<T>(selector);
  if (!found) throw new Error(`Missing ${selector}`);
  return found;
}

export type DonateCatalog = {
  chains: Record<string, DonateChain>;
  coins: {
    id: string;
    name: string;
    ticker: string;
    icon: { path: string };
    routes: { chain: string; address: string; token?: string; decimals: number; uri: string }[];
  }[];
};
type Status =
  | { kind: "idle" }
  | { kind: "busy"; step: SendStep; hash?: string }
  | { kind: "sent"; hash: string; amount: string; confirmed?: boolean }
  | { kind: "error"; text: string };

const POOL = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const DURATION = 380;
const RIPPLE = 420;
const RING_COLOR = "var(--on-brand)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lang = () => document.documentElement.lang || "en";
const formatAmount = (value: string) => formatNumber(Number(value), lang(), { maximumFractionDigits: 6 });

const textFrames = new WeakMap<HTMLElement, number>();
const textLast = new WeakMap<HTMLElement, string>();
const qrShown = new WeakMap<HTMLElement, { size: number; data: boolean[][]; hole: number }>();
const qrFrames = new WeakMap<HTMLElement, number>();
const turns = new WeakMap<SVGSVGElement, Map<number, number>>();

type Attrs = Record<string, string | number | boolean | EventListener | null | undefined>;

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Attrs = {},
  ...children: (Node | string | false | null | undefined)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false || value === null) continue;
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value as EventListener);
    else el.setAttribute(key, value === true ? "" : String(value));
  }
  el.append(...children.filter((c): c is Node | string => c !== false && c !== null && c !== undefined));
  return el;
}

function setText(host: HTMLElement, to: string) {
  const sr = host.firstElementChild as HTMLElement;
  const shown = host.lastElementChild as HTMLElement;
  sr.textContent = to;
  const from = textLast.get(host) ?? shown.textContent ?? to;
  if (to === from) return;
  textLast.set(host, to);
  cancelAnimationFrame(textFrames.get(host) ?? 0);
  if (still()) {
    shown.textContent = to;
    return;
  }
  const length = Math.max(from.length, to.length);
  const span = Math.min(650, 260 + length * 9);
  const start = performance.now();
  const tick = (now: number) => {
    const p = clamp01((now - start) / span);
    let out = "";
    for (let i = 0; i < length; i++) {
      const settle = i / length;
      const ch = to[i];
      if (p >= settle * 0.75 + 0.25) out += ch ?? "";
      else if (ch === " " || (ch === undefined && p > settle)) out += ch ?? "";
      else out += POOL[(Math.random() * POOL.length) | 0];
    }
    shown.textContent = out;
    if (p < 1) textFrames.set(host, requestAnimationFrame(tick));
    else shown.textContent = to;
  };
  textFrames.set(host, requestAnimationFrame(tick));
}

const qrEncoder = loadQrEncoder();

async function drawQr(el: HTMLElement, value: string) {
  const encoder = await qrEncoder;
  const qr = encoder ? qrPath(value, encoder) : noQr;
  const hole = Math.round(qr.size * 0.26);
  const next = { size: qr.size, data: qr.data, hole };
  const from = qrShown.get(el);
  qrShown.set(el, next);
  const svg = need<SVGSVGElement>(el, "[data-donate-svg]");
  const cv = need<HTMLCanvasElement>(el, "[data-donate-canvas]");
  svg.setAttribute("viewBox", `-1 -1 ${qr.size + 2} ${qr.size + 2}`);
  need(svg, "path").setAttribute("d", qr.d);
  const rect = need(svg, "rect");
  rect.setAttribute("x", String((qr.size - hole) / 2));
  rect.setAttribute("y", String((qr.size - hole) / 2));
  rect.setAttribute("width", String(hole));
  rect.setAttribute("height", String(hole));
  cancelAnimationFrame(qrFrames.get(el) ?? 0);
  const ctx = cv.getContext("2d");
  if (!from || !ctx || still()) {
    svg.classList.remove("invisible");
    cv.classList.add("invisible");
    return;
  }
  const box = cv.getBoundingClientRect();
  if (!box.width || !box.height) {
    svg.classList.remove("invisible");
    cv.classList.add("invisible");
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(box.width * dpr);
  cv.height = Math.round(box.height * dpr);
  const color = getComputedStyle(cv).color;
  const same = from.size === next.size;
  const reach = Math.SQRT1_2;
  const lag = RIPPLE * 0.45;
  const total = same ? RIPPLE + DURATION : lag + RIPPLE + DURATION;
  const inHole = (size: number, side: number, x: number, y: number) => {
    const a = (size - side) / 2;
    return x >= a - 0.5 && x < a + side + 0.5 && y >= a - 0.5 && y < a + side + 0.5;
  };
  const delay = (grid: typeof next, x: number, y: number) =>
    (Math.hypot(x / grid.size - 0.5, y / grid.size - 0.5) / reach) * RIPPLE;
  const draw = (grid: typeof next, at: (x: number, y: number, on: boolean) => number) => {
    const unit = cv.width / (grid.size + 2);
    for (let y = 0; y < grid.size; y++) {
      for (let x = 0; x < grid.size; x++) {
        if (inHole(grid.size, grid.hole, x, y)) continue;
        const k = at(x, y, grid.data[y][x]);
        if (k <= 0) continue;
        const side = unit * k;
        ctx.fillRect((x + 1.5) * unit - side / 2, (y + 1.5) * unit - side / 2, side, side);
      }
    }
  };
  svg.classList.add("invisible");
  cv.classList.remove("invisible");
  const start = performance.now();
  const tick = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = color;
    if (same) {
      draw(next, (x, y, on) => {
        const was = from.data[y][x];
        const p = clamp01((t - delay(next, x, y)) / DURATION);
        if (on && was) return 1;
        if (on) return easeOut(p);
        if (was) return 1 - easeIn(p);
        return 0;
      });
    } else {
      draw(from, (x, y, on) => (on ? 1 - easeIn(clamp01((t - delay(from, x, y)) / DURATION)) : 0));
      draw(next, (x, y, on) => (on ? easeOut(clamp01((t - lag - delay(next, x, y)) / DURATION)) : 0));
    }
    if (t < total) qrFrames.set(el, requestAnimationFrame(tick));
    else {
      svg.classList.remove("invisible");
      cv.classList.add("invisible");
    }
  };
  qrFrames.set(el, requestAnimationFrame(tick));
}

function spin(svg: SVGSVGElement, seed: string) {
  const turned = turns.get(svg) ?? new Map<number, number>();
  turns.set(svg, turned);
  const raw = arcs(rng(hash(seed) + 23), {
    cx: 100,
    cy: 0,
    radii: Array.from({ length: 9 }, (_, i) => 11 + i * 11),
    accent: 3 + (hash(seed) % 3),
    accentGap: 0.5,
    gap: [0.1, 0.3],
  });
  raw.forEach((a, i) => {
    const prev = turned.get(a.r) ?? a.rotate;
    const angle = prev + ((((a.rotate - prev) % 360) + 540) % 360) - 180;
    turned.set(a.r, angle);
    const head = ((Number(a.dash.split(" ")[0]) / a.r) * 180) / Math.PI;
    const g = svg.children[i] as SVGGElement;
    g.style.transform = `rotate(${angle}deg)`;
    const ring = g.children[0] as SVGCircleElement;
    ring.style.stroke = a.accent ? RING_COLOR : "var(--line)";
    ring.style.strokeWidth = a.accent ? "1" : "0.5";
    ring.style.strokeDasharray = a.dash;
    const inner = g.children[1] as SVGGElement;
    inner.style.transform = `rotate(${head}deg)`;
    (inner.firstElementChild as SVGCircleElement).style.opacity = a.accent ? "1" : "0";
  });
}

type ButtonLook = NonNullable<Parameters<typeof buttonClass>[0]>;

class DonateCard {
  private readonly root: HTMLElement;
  private readonly variant: string;
  private readonly catalog: DonateCatalog;
  private readonly options: DonateOption[];
  private readonly state: { coin: string; chain: string; query: string; rowsOpen: boolean; picker: boolean };
  private readonly iconTpl: HTMLTemplateElement;
  private readonly detail: HTMLElement | null;
  private readonly view: HTMLElement;
  private wallets: DonateWallet[] = [];
  private walletId: string | undefined;
  private amount = "";
  private status: Status = { kind: "idle" };
  private holder: { account: string; balance?: bigint } | undefined;
  private lastRoute: DonateRoute | undefined;
  private holderKey: { wallet?: DonateWallet; route?: DonateRoute } = {};
  private last: { coin: string; chain: string } | undefined;

  constructor(root: HTMLElement) {
    this.root = root;
    this.variant = root.dataset.variant ?? "panel";
    this.catalog = JSON.parse(root.querySelector("script[data-donate-catalog]")?.textContent ?? "{}") as DonateCatalog;
    this.options = this.catalog.coins.map((c) => ({
      id: c.id,
      name: c.name,
      ticker: c.ticker,
      icon: c.icon,
      routes: c.routes.map((r): DonateRoute => ({
        chain: this.catalog.chains[r.chain],
        address: r.address,
        token: r.token,
        decimals: r.decimals,
        uri: r.uri,
      })),
    }));
    const start = startState(this.options, root.dataset.coin, root.dataset.chain);
    this.state = { coin: start.coinId, chain: start.chainId, query: "", rowsOpen: true, picker: false };
    this.iconTpl = need<HTMLTemplateElement>(root, "template[data-donate-icons]");
    this.detail = root.querySelector<HTMLElement>("[data-donate-detail]");
    this.view = this.variant === "rows" && this.detail ? this.detail : root;
  }

  private current() {
    const coin = coinOf(this.options, this.state.coin);
    return { coin, route: routeOf(coin, this.state.chain) };
  }

  private icon(name: string, extra = "") {
    const el = need<Element>(this.iconTpl.content, `[data-donate-icon="${name}"]`).cloneNode(true) as Element;
    el.classList.add(...extra.split(" ").filter(Boolean));
    return el;
  }

  private marker(filled: boolean, extra = "") {
    const el = need<Element>(this.iconTpl.content, "[data-donate-marker]").cloneNode(true) as Element;
    el.classList.toggle("bg-current", filled);
    el.classList.add(...extra.split(" ").filter(Boolean));
    return el;
  }

  private btn(
    variantName: NonNullable<ButtonLook["variant"]>,
    size: NonNullable<ButtonLook["size"]>,
    props: Attrs,
    ...children: (Node | string | false)[]
  ) {
    return h(
      "button",
      {
        type: "button",
        "data-slot": "button",
        "data-variant": variantName,
        class: buttonClass({ variant: variantName, size }),
        ...props,
      },
      ...children,
    );
  }

  private walletsFor(route: DonateRoute) {
    return this.wallets.filter((w) => w.family === route.chain.family && w.supports(route));
  }

  private pickWallet() {
    const list = this.walletsFor(this.current().route);
    return list.find((w) => w.id === this.walletId) ?? list[0];
  }

  private async readHolder(w: DonateWallet, r: DonateRoute) {
    const account = await w.account(r).catch(() => undefined);
    if (w !== this.pickWallet() || r !== this.current().route) return;
    this.holder = account ? { account } : undefined;
    if (!account) return this.renderWallet();
    this.renderWallet();
    const balance = await w.balance(r, account).catch(() => undefined);
    if (w === this.pickWallet() && r === this.current().route && this.holder?.account === account)
      this.holder = { account, balance };
    this.renderWallet();
  }

  private say(key: string, values: Record<string, string | number> = {}) {
    return fill(this.root.dataset[key] ?? "", values);
  }

  private stepWords(): SendStepWords {
    return {
      connect: (name) => (name ? this.say("labelStepConnect", { wallet: name }) : this.say("labelStepConnectAny")),
      network: (chain) => this.say("labelStepNetwork", { chain }),
      approve: this.say("labelStepApprove"),
      chain: (chain) => this.say("labelStepChain", { chain }),
    };
  }

  private walletWords(): WalletErrorWords {
    return {
      cancelled: this.say("labelWalletCancelled"),
      addChain: (chain) => this.say("labelWalletAddChain", { chain }),
      notAllowed: (chain) => this.say("labelWalletNotAllowed", { chain }),
      insufficient: (ticker, fee) =>
        fee ? this.say("labelInsufficientFee", { ticker, native: fee }) : this.say("labelInsufficient", { ticker }),
      refused: this.say("labelWalletRefused"),
    };
  }

  private explorer(route: DonateRoute, hashValue: string) {
    const url = txUrl(route.chain, hashValue);
    if (!url) return undefined;
    return h(
      "a",
      {
        href: url,
        target: "_blank",
        rel: "noreferrer",
        "data-slot": "button",
        "data-variant": "outline",
        class: buttonClass({ variant: "outline", size: "sm" }),
      },
      this.say("labelViewOn", { host: new URL(url).host }),
      this.icon("arrow"),
    );
  }

  private fallback(route: DonateRoute, className: string | undefined) {
    const family = route.chain.family;
    const link = payLink(route);
    const text = family
      ? walletParts(
          this.say("labelWalletMissing", {
            family: familyName[family],
            chain: route.chain.name,
            wallets: formatList(
              famousWallets[family].map((f) => f.name),
              lang(),
              "disjunction",
            ),
          }),
          famousWallets[family],
        ).map((part) =>
          part.link
            ? h(
                "a",
                {
                  href: part.link.url,
                  target: "_blank",
                  rel: "noreferrer",
                  class: "text-brand-ink underline underline-offset-3",
                },
                part.link.name,
              )
            : part.text,
        )
      : [this.say("labelPayFromApp")];
    return h(
      "div",
      { "data-slot": "donate-wallet", class: cn("flex flex-col gap-3", className) },
      h("p", { class: "text-sm text-foreground/85" }, ...text),
      link &&
        h(
          "a",
          {
            href: link,
            "data-slot": "button",
            "data-variant": "outline",
            class: cn(buttonClass({ variant: "outline", size: "sm" }), "self-start"),
          },
          this.icon("wallet"),
          this.say("labelOpenWalletApp"),
        ),
    );
  }

  private walletChoices(w: DonateWallet, list: DonateWallet[], busy: boolean): Node[] {
    if (list.length <= 1) return [];
    return [
      h(
        "div",
        { role: "radiogroup", "aria-label": this.say("labelWalletGroup"), class: "flex flex-wrap gap-2" },
        ...list.map((x) =>
          h(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": String(x.id === w.id),
              disabled: busy,
              class: cn(
                "inline-flex h-8 items-center gap-2 rounded-control px-3 text-sm font-medium ring-1 ring-foreground/10 transition-colors outline-none hover:ring-primary/50 focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-50 motion-reduce:transition-none",
                x.id === w.id && "text-brand-ink ring-primary/70",
              ),
              onclick: () => {
                this.walletId = x.id;
                this.renderWallet();
              },
            },
            x.icon
              ? h("img", { src: x.icon, alt: "", class: "size-4 rounded-[25%]" })
              : this.icon("wallet", "lucide size-4"),
            x.name,
          ),
        ),
      ),
    ];
  }

  private progressBlock(route: DonateRoute, w: DonateWallet): Node {
    const busy = this.status as Extract<Status, { kind: "busy" }>;
    const steps = sendSteps(route.chain.family, w, route.chain.name, this.stepWords());
    const at = steps.findIndex((s) => s.id === busy.step);
    return h(
      "div",
      { class: "flex flex-col gap-3 rounded-card p-4 ring-1 ring-foreground/10", "aria-live": "polite" },
      h(
        "ol",
        { class: "flex flex-col gap-2" },
        ...steps.map((s, i) =>
          h(
            "li",
            {
              class: cn(
                "flex items-center gap-3 text-sm",
                i > at && "text-muted-foreground",
                i === at && "font-medium",
              ),
            },
            this.marker(i < at, cn(i < at ? "text-success" : i === at ? "text-brand-ink" : "text-foreground/30")),
            s.label,
            i === at &&
              h(
                "span",
                { class: "ms-auto font-mono text-xs text-brand-ink" },
                s.id === "chain" ? this.say("labelPending") : this.say("labelWaiting"),
              ),
          ),
        ),
      ),
      busy.hash && h("div", {}, this.explorer(route, busy.hash)),
    );
  }

  private sentBlock(coin: DonateOption, route: DonateRoute, sent: Extract<Status, { kind: "sent" }>): Node {
    return h(
      "div",
      { class: "flex flex-col gap-3 rounded-card p-4 ring-1 ring-success/40", "aria-live": "polite" },
      h(
        "p",
        { class: "flex items-center gap-3 text-sm font-medium" },
        this.marker(true, "text-success"),
        this.say("labelSent", { amount: formatAmount(sent.amount), ticker: coin.ticker, chain: route.chain.name }),
      ),
      sent.confirmed === undefined &&
        h(
          "p",
          { class: "text-sm text-foreground/75" },
          route.chain.family === "bitcoin"
            ? this.say("labelBitcoinPending")
            : this.say("labelChainPending", { chain: route.chain.name }),
        ),
      h("p", { class: "truncate font-mono text-xs text-muted-foreground" }, sent.hash),
      h(
        "div",
        { class: "flex flex-wrap items-center gap-2" },
        this.explorer(route, sent.hash),
        this.btn(
          "ghost",
          "sm",
          {
            onclick: () => {
              this.status = { kind: "idle" };
              this.amount = "";
              this.renderWallet();
            },
          },
          this.say("labelSendAnother"),
        ),
      ),
    );
  }

  private amountBlock(coin: DonateOption, route: DonateRoute): Node[] {
    const field = h("input", {
      class: inputClass({ class: "pe-16 font-mono shadow-none dark:bg-transparent" }),
      "data-slot": "input",
      type: "text",
      inputmode: "decimal",
      autocomplete: "off",
      placeholder: "10",
      "aria-label": this.say("labelAmount", { ticker: coin.ticker }),
      "aria-invalid": this.status.kind === "error" ? "true" : undefined,
      oninput: (e: Event) => (this.amount = (e.target as HTMLInputElement).value),
    });
    field.value = this.amount;
    const ticker = h(
      "span",
      { "data-donate-text": "" },
      h("span", { class: "sr-only" }, coin.ticker),
      h("span", { "aria-hidden": "true" }, coin.ticker),
    );
    const children: Node[] = [
      h(
        "div",
        { class: "flex gap-2" },
        h(
          "div",
          { class: "relative min-w-0 flex-1" },
          field,
          h(
            "span",
            {
              class:
                "pointer-events-none absolute inset-y-0 end-3 grid place-items-center font-mono text-xs text-muted-foreground",
            },
            ticker,
          ),
        ),
        this.btn("primary", "md", { type: "submit" }, this.icon("wallet"), this.say("labelSend")),
      ),
    ];
    if (!this.holder) return children;
    const held =
      this.holder.balance !== undefined
        ? this.say("labelAvailable", {
            amount: formatAmount(fromUnits(this.holder.balance, route.decimals)),
            ticker: coin.ticker,
          })
        : undefined;
    const balance = this.holder.balance;
    children.push(
      h(
        "p",
        { class: "flex min-w-0 items-center gap-2 font-mono text-xs text-muted-foreground" },
        h("span", { class: "truncate" }, this.say("labelFrom", { account: shortAddress(this.holder.account) })),
        held && h("span", { "aria-hidden": "true" }, "·"),
        held &&
          (route.token
            ? h(
                "button",
                {
                  type: "button",
                  class:
                    "shrink-0 underline-offset-3 transition-colors outline-none hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:underline motion-reduce:transition-none",
                  title: this.say("labelSendAll"),
                  onclick: () => {
                    this.amount = fromUnits(balance ?? 0n, route.decimals, route.decimals);
                    field.value = this.amount;
                  },
                },
                held,
              )
            : h("span", { class: "shrink-0" }, held)),
      ),
    );
    return children;
  }

  private form(
    coin: DonateOption,
    route: DonateRoute,
    w: DonateWallet,
    list: DonateWallet[],
    className: string | undefined,
  ) {
    const busy = this.status.kind === "busy";
    const children: (Node | string | false)[] = [
      h(
        "p",
        { class: "text-sm text-foreground/85" },
        this.say("labelSendFromBrowser", { ticker: coin.ticker, chain: route.chain.name }),
      ),
    ];
    if (route.chain.testnet)
      children.push(
        h(
          "p",
          { class: "flex items-center gap-2 font-mono text-xs text-brand-ink" },
          this.marker(false, "text-brand-ink"),
          this.say("labelTestnet"),
        ),
      );
    children.push(...this.walletChoices(w, list, busy));
    if (this.status.kind === "busy") children.push(this.progressBlock(route, w));
    else if (this.status.kind === "sent") children.push(this.sentBlock(coin, route, this.status));
    else {
      children.push(...this.amountBlock(coin, route));
      if (this.status.kind === "error")
        children.push(h("p", { class: "text-sm text-destructive", role: "alert" }, this.status.text));
    }
    return h(
      "form",
      {
        "data-slot": "donate-wallet",
        class: cn("flex flex-col gap-3", className),
        onsubmit: (event: Event) => void this.send(event),
      },
      ...children,
    );
  }

  private renderWallet() {
    const { coin, route } = this.current();
    const anchor = this.view.querySelector<HTMLTemplateElement>("template[data-donate-wallet-anchor]");
    const list = this.walletsFor(route);
    const w = this.pickWallet();
    const className = anchor?.dataset.class;
    let next: HTMLElement | undefined;
    if (route.chain.family && w) next = this.form(coin, route, w, list, className);
    else if (route.chain.family || payLink(route)) next = this.fallback(route, className);
    const existing = this.view.querySelector<HTMLElement>('[data-slot="donate-wallet"]');
    if (next) {
      if (existing) existing.replaceWith(next);
      else anchor?.after(next);
    } else existing?.remove();
  }

  private async send(e: Event) {
    e.preventDefault();
    if (this.status.kind === "busy") return;
    const { coin, route } = this.current();
    const w = this.pickWallet();
    if (!w) return;
    const units = toUnits(this.amount, route.decimals);
    if (!units) {
      this.status = { kind: "error", text: this.say("labelEnterAmount", { ticker: coin.ticker }) };
      return this.renderWallet();
    }
    if (this.holder?.balance !== undefined && units > this.holder.balance) {
      this.status = {
        kind: "error",
        text: this.say("labelWalletHolds", {
          amount: formatAmount(fromUnits(this.holder.balance, route.decimals)),
          ticker: coin.ticker,
          chain: route.chain.name,
        }),
      };
      return this.renderWallet();
    }
    const r = route;
    try {
      const hashValue = await w.send(r, units, (step) => {
        this.status = { kind: "busy", step };
        this.renderWallet();
      });
      if (r !== this.current().route) return;
      if (!w.confirm) this.status = { kind: "sent", hash: hashValue, amount: this.amount };
      else {
        this.status = { kind: "busy", step: "chain", hash: hashValue };
        this.renderWallet();
        const confirmed = await w.confirm(r, hashValue);
        if (r !== this.current().route) return;
        this.status =
          confirmed === false
            ? { kind: "error", text: this.say("labelRejected", { chain: r.chain.name }) }
            : { kind: "sent", hash: hashValue, amount: this.amount, confirmed };
      }
      this.renderWallet();
      void this.readHolder(w, r);
    } catch (err) {
      if (r !== this.current().route) return;
      this.status = { kind: "error", text: walletError(err, coin.ticker, r.chain, this.walletWords()) };
      this.renderWallet();
      void this.readHolder(w, r);
    }
  }

  private syncWalletHolder() {
    const { route } = this.current();
    const w = this.pickWallet();
    if (w === this.holderKey.wallet && route === this.holderKey.route) return;
    this.holderKey = { wallet: w, route };
    this.holder = undefined;
    if (w) void this.readHolder(w, route);
  }

  private pick(coinId: string) {
    const named = namedChainId(coinOf(this.options, coinId), this.state.query);
    this.state.coin = coinId;
    if (named) this.state.chain = named;
  }

  private chainsBlock(coin: DonateOption, route: DonateRoute) {
    const anchor = this.view.querySelector<HTMLTemplateElement>("template[data-donate-chains]");
    const existing = this.view.querySelector('[data-slot="donate-chains"]');
    if (!anchor) return;
    if (coin.routes.length <= 1) return existing?.remove();
    const block = needChild(anchor.content).cloneNode(true) as HTMLElement;
    need(block, "p").textContent = fill(pickPlural(this.root.dataset.labelChainsPrompt, coin.routes.length, lang()), {
      ticker: coin.ticker,
    });
    const group = need(block, '[role="group"]');
    const tpl = need<HTMLTemplateElement>(group, "template");
    for (const r of coin.routes) {
      const b = needChild(tpl.content).cloneNode(true) as HTMLButtonElement;
      b.dataset.donateChain = r.chain.id;
      b.setAttribute("aria-pressed", String(r.chain.id === route.chain.id));
      need(b, "path").setAttribute("d", r.chain.icon.path);
      need(b, "[data-donate-name]").textContent = r.chain.name;
      group.append(b);
    }
    tpl.remove();
    if (existing) existing.replaceWith(block);
    else anchor.after(block);
  }

  private emptyMessage(host: Element | null, tpl: HTMLTemplateElement | null, on: boolean) {
    if (!host || !tpl) return;
    let message = host.querySelector<HTMLElement>("[data-donate-empty-message]");
    if (!on) return message?.remove();
    if (!message) {
      message = needChild(tpl.content).cloneNode(true) as HTMLElement;
      message.setAttribute("data-donate-empty-message", "");
      host.append(message);
    }
    const q = message.querySelector("[data-donate-query]");
    if (q) q.textContent = this.state.query;
  }

  private renderPicker() {
    const trigger = this.root.querySelector<HTMLButtonElement>("[data-donate-picker-trigger]");
    if (!trigger) return;
    const wrap = needParent(trigger);
    const { coin } = this.current();
    trigger.setAttribute("aria-expanded", String(this.state.picker));
    trigger.dataset.state = this.state.picker ? "open" : "closed";
    trigger.setAttribute("aria-label", this.say("labelCoinPicker", { name: coin.name }));
    need(trigger, "[data-donate-coin-name]").textContent = coin.name;
    need(trigger, "[data-donate-coin-ticker]").textContent = coin.ticker;
    need(trigger, "path").setAttribute("d", coin.icon.path);
    const panel = wrap.querySelector<HTMLElement>("[data-donate-picker-panel]");
    if (!this.state.picker) return panel?.remove();
    if (panel) return;
    const shell = need<HTMLTemplateElement>(wrap, "template[data-donate-picker]");
    const item = need<HTMLTemplateElement>(wrap, "template[data-donate-picker-option]");
    const fresh = needChild(shell.content).cloneNode(true) as HTMLElement;
    const list = need<HTMLElement>(fresh, "[data-donate-picker-list]");
    const input = need<HTMLInputElement>(fresh, "[data-donate-picker-input]");
    for (const c of this.options) {
      const li = needChild(item.content).cloneNode(true) as HTMLElement;
      li.dataset.value = c.id;
      li.dataset.keywords = [c.name, c.ticker, ...c.routes.map((r) => r.chain.name)].join(" ").toLowerCase();
      li.setAttribute("aria-selected", String(c.id === coin.id));
      if (c.id === coin.id) li.dataset.checked = "true";
      need(li, "path").setAttribute("d", c.icon.path);
      need(li, "[data-donate-option-name]").textContent = c.name;
      need(li, "[data-donate-option-ticker]").textContent = c.ticker;
      list.append(li);
    }
    const emptyTpl = need<HTMLTemplateElement>(fresh, "template[data-donate-picker-empty]");
    const none = needChild(emptyTpl.content).cloneNode(true) as HTMLElement;
    emptyTpl.remove();
    none.hidden = true;
    list.after(none);
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      list.querySelectorAll<HTMLElement>("[data-donate-picker-item]").forEach((li) => {
        li.hidden = Boolean(q) && !(li.dataset.keywords ?? "").includes(q);
      });
      none.hidden = list.querySelectorAll("[data-donate-picker-item]:not([hidden])").length > 0;
      list
        .querySelectorAll<HTMLElement>("[data-donate-picker-item]")
        .forEach((li) => li.removeAttribute("data-selected"));
      list.querySelector<HTMLElement>("[data-donate-picker-item]:not([hidden])")?.setAttribute("data-selected", "true");
    };
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      const visible = [...list.querySelectorAll<HTMLElement>("[data-donate-picker-item]:not([hidden])")];
      const at = visible.findIndex((li) => li.hasAttribute("data-selected"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const next = visible[(at + (e.key === "ArrowDown" ? 1 : visible.length - 1) + visible.length) % visible.length];
        visible.forEach((li) => li.removeAttribute("data-selected"));
        next?.setAttribute("data-selected", "true");
      } else if (e.key === "Enter") {
        e.preventDefault();
        visible[at < 0 ? 0 : at]?.click();
      } else if (e.key === "Escape") {
        this.state.picker = false;
        this.render();
        this.root.querySelector<HTMLButtonElement>("[data-donate-picker-trigger]")?.focus();
      }
    });
    list.addEventListener("click", (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>("[data-donate-picker-item]");
      if (!li) return;
      this.pick(li.dataset.value ?? "");
      this.state.picker = false;
      this.render();
    });
    wrap.append(fresh);
    input.focus();
  }

  private renderRows() {
    const rows = [...this.root.querySelectorAll<HTMLButtonElement>("[data-donate-row]")];
    const { coin } = this.current();
    const shown = new Set(searchOptions(this.options, this.state.query).map((o) => o.id));
    for (const b of rows) {
      const id = b.dataset.donateRow ?? "";
      const open = this.state.rowsOpen && id === coin.id;
      needClose<HTMLElement>(b, "li").hidden = !shown.has(id);
      b.setAttribute("aria-expanded", String(open));
      const tile = needChild(b);
      tile.classList.toggle("border-primary/60", open);
      tile.classList.toggle("text-brand-ink", open);
      const chevron = needLast(b);
      chevron.classList.toggle("rotate-180", open);
      chevron.classList.toggle("text-brand-ink", open);
      chevron.classList.toggle("text-muted-foreground", !open);
    }
    this.emptyMessage(
      rows[0]?.closest("ul") ?? null,
      this.root.querySelector("template[data-donate-empty-row]"),
      shown.size === 0,
    );
    const row = rows.find((b) => b.dataset.donateRow === coin.id)?.closest("li");
    if (this.detail && this.state.rowsOpen && row && !row.hidden) row.append(this.detail);
    else this.detail?.remove();
  }

  private renderCoins() {
    const { coin } = this.current();
    const shown = new Set(searchOptions(this.options, this.state.query).map((o) => o.id));
    this.root.querySelectorAll<HTMLButtonElement>("[data-donate-coin]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.donateCoin === coin.id));
      b.hidden = !shown.has(b.dataset.donateCoin ?? "");
    });
    const host = this.root.querySelector<HTMLElement>('[data-slot="donate-coins"]');
    const group = host?.querySelector<HTMLElement>('[role="group"]');
    if (group) group.hidden = shown.size === 0;
    this.emptyMessage(host, host?.querySelector("template[data-donate-empty]") ?? null, shown.size === 0);
  }

  private renderCore() {
    const { coin, route } = this.current();
    this.root.dataset.coin = coin.id;
    this.root.dataset.chain = route.chain.id;
    this.renderCoins();
    this.renderRows();
    this.renderPicker();
    const titleRow = this.view.querySelector<HTMLElement>("[data-donate-title]");
    if (titleRow) {
      need(titleRow, "path").setAttribute("d", coin.icon.path);
      setText(need<HTMLElement>(titleRow, '[data-donate-value="pair"]'), `${coin.ticker} · ${route.chain.name}`);
    }
    const qr = this.view.querySelector<HTMLElement>('[data-slot="donate-qr"]');
    if (qr) {
      qr.setAttribute(
        "aria-label",
        qrLabel(coin, route, { label: (ticker, chain) => this.say("labelQr", { ticker, chain }) }),
      );
      need(qr, "[data-donate-center] path").setAttribute("d", coin.icon.path);
      if (qr.dataset.uri !== route.uri) {
        qr.dataset.uri = route.uri;
        void drawQr(qr, route.uri);
      }
    }
    const addr = this.view.querySelector<HTMLElement>('[data-slot="donate-address"]');
    if (addr) {
      need(addr, '[data-donate-set="address-label"]').textContent = this.say("labelAddress", {
        ticker: coin.ticker,
        chain: route.chain.name,
      });
      setText(need<HTMLElement>(addr, '[data-donate-value="address"]'), groupAddress(route.address));
      need(addr, '[data-donate-set="token-line"]').classList.toggle("invisible", !route.token);
      setText(need<HTMLElement>(addr, '[data-donate-value="token"]'), route.token ? shortAddress(route.token) : "—");
      need(addr, '[data-donate-set="warning"]').textContent = this.say("labelWarning", {
        ticker: coin.ticker,
        chain: route.chain.name,
      });
      need<HTMLElement>(addr, '[data-slot="copy-button"]').dataset.copyText = route.address;
    }
    this.chainsBlock(coin, route);
    const rings = this.view.querySelector<SVGSVGElement>('[data-slot="donate-rings"]');
    if (rings) spin(rings, `${this.variant === "band" ? "donate band" : "donate"} ${coin.id} ${route.chain.id}`);
    if (this.last?.coin !== coin.id || this.last?.chain !== route.chain.id) {
      this.last = { coin: coin.id, chain: route.chain.id };
      this.root.dispatchEvent(
        new CustomEvent("crypto-donate:pick", { bubbles: true, detail: { coin: coin.id, chain: route.chain.id } }),
      );
    }
  }

  private render() {
    this.renderCore();
    const { route } = this.current();
    if (route !== this.lastRoute) {
      this.lastRoute = route;
      this.status = { kind: "idle" };
    }
    this.syncWalletHolder();
    this.renderWallet();
  }

  private onClick(e: Event) {
    const target = e.target as HTMLElement;
    const coinButton = target.closest<HTMLElement>("[data-donate-coin]");
    if (coinButton) {
      this.pick(coinButton.dataset.donateCoin ?? "");
      return this.render();
    }
    const chainButton = target.closest<HTMLElement>("[data-donate-chain]");
    if (chainButton) {
      this.state.chain = chainButton.dataset.donateChain ?? "";
      return this.render();
    }
    const row = target.closest<HTMLElement>("[data-donate-row]");
    if (row) {
      const id = row.dataset.donateRow ?? "";
      this.state.rowsOpen = !(this.state.rowsOpen && id === this.state.coin);
      this.pick(id);
      return this.render();
    }
    const trigger = target.closest<HTMLElement>("[data-donate-picker-trigger]");
    if (trigger) {
      this.state.picker = !this.state.picker;
      return this.render();
    }
  }

  private onSearch(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.type !== "search" || !this.root.contains(input) || input.closest("[data-donate-picker-panel]")) return;
    this.state.query = input.value;
    this.render();
  }

  private onDocPointer(e: PointerEvent) {
    if (!this.state.picker) return;
    if (this.root.querySelector("[data-donate-picker-panel]")?.contains(e.target as Node)) return;
    if (this.root.querySelector("[data-donate-picker-trigger]")?.contains(e.target as Node)) return;
    this.state.picker = false;
    this.render();
  }

  mount() {
    const onClick = (e: Event) => this.onClick(e);
    const onSearch = (e: Event) => this.onSearch(e);
    const onDocPointer = (e: PointerEvent) => this.onDocPointer(e);
    this.root.addEventListener("click", onClick);
    this.root.addEventListener("input", onSearch);
    document.addEventListener("pointerdown", onDocPointer);
    const stopDiscover = discoverWallets((list) => {
      this.wallets = list;
      this.render();
    });
    this.render();
    return () => {
      stopDiscover();
      for (const el of this.root.querySelectorAll<HTMLElement>("[data-donate-value]"))
        cancelAnimationFrame(textFrames.get(el) ?? 0);
      for (const el of this.root.querySelectorAll<HTMLElement>("[data-donate-qr]"))
        cancelAnimationFrame(qrFrames.get(el) ?? 0);
      this.root.removeEventListener("click", onClick);
      this.root.removeEventListener("input", onSearch);
      document.removeEventListener("pointerdown", onDocPointer);
    };
  }
}

export function mountDonate() {
  mountEach<HTMLElement>("[data-slot='crypto-donate']", (root) => new DonateCard(root).mount());
}
