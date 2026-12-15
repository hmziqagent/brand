import { matchesSearch } from "../i18n/format.ts";
import type { DonateOption, DonateRoute } from "./chains.ts";
import type { DonateWallet, SendStep, WalletFamily } from "./wallets.ts";

export const familyName = { evm: "EVM", solana: "Solana", tron: "Tron", bitcoin: "Bitcoin" } as const satisfies Record<
  WalletFamily,
  string
>;

export function startState(options: readonly DonateOption[], coin?: string, chain?: string) {
  return { coinId: coin ?? options[0]?.id ?? "", chainId: chain ?? "" };
}

export const coinOf = (options: readonly DonateOption[], id: string): DonateOption => {
  const coin = options.find((o) => o.id === id) ?? options[0];
  if (!coin) throw new Error("Donate has no coin options");
  return coin;
};

export const routeOf = (coin: DonateOption, chainId: string): DonateRoute => {
  const route = coin.routes.find((r) => r.chain.id === chainId) ?? coin.routes[0];
  if (!route) throw new Error(`Donate option "${coin.id}" has no routes`);
  return route;
};

export function namedChainId(coin: DonateOption, query: string): string | undefined {
  const q = query.trim();
  return q ? coin.routes.find((r) => matchesSearch(r.chain.name, q))?.chain.id : undefined;
}

export type QrEncoder = (data: string) => { size: number; data: boolean[][] };

export const noQr = { size: 0, d: "", data: [] as boolean[][] };

export async function loadQrEncoder(): Promise<QrEncoder | undefined> {
  try {
    const { encode } = await import("uqr");
    return (data) => encode(data, { ecc: "H", border: 0 });
  } catch {
    return undefined;
  }
}

export function qrPath(data: string, encoder: QrEncoder) {
  const qr = encoder(data);
  let d = "";
  qr.data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
  return { size: qr.size, d, data: qr.data };
}

export const groupAddress = (a: string) => a.match(/.{1,4}/g)?.join(" ") ?? a;

export const shortAddress = (a: string) => (a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

export type QrLabelWords = { label: (ticker: string, chain: string) => string };

export const qrLabelWords: QrLabelWords = {
  label: (ticker, chain) => `${ticker} address on ${chain} as a QR code`,
};

export const qrLabel = (coin: DonateOption, route: DonateRoute, words: QrLabelWords = qrLabelWords) =>
  words.label(coin.ticker, route.chain.name);

export function walletParts(text: string, list: readonly { name: string; url: string }[]) {
  const parts: { text: string; link?: { name: string; url: string } }[] = [];
  let rest = text;
  for (const f of list) {
    const at = rest.indexOf(f.name);
    if (at < 0) continue;
    parts.push({ text: rest.slice(0, at) }, { text: f.name, link: f });
    rest = rest.slice(at + f.name.length);
  }
  parts.push({ text: rest });
  return parts;
}

export const payLink = (route: DonateRoute) => (/^[a-z][a-z0-9+.-]*:/i.test(route.uri) ? route.uri : undefined);

export type SendStepWords = {
  connect: (wallet: string | undefined) => string;
  network: (chain: string) => string;
  approve: string;
  chain: (chain: string) => string;
};

export const sendStepWords: SendStepWords = {
  connect: (wallet) => (wallet ? `Connect ${wallet}` : "Connect your wallet"),
  network: (chain) => `Switch to ${chain}`,
  approve: "Approve the payment in the wallet",
  chain: (chain) => `Wait for ${chain} to include it`,
};

export function sendSteps(
  family: WalletFamily | undefined,
  wallet: DonateWallet | undefined,
  chainName: string,
  words: SendStepWords = sendStepWords,
) {
  const steps: { id: SendStep; label: string }[] = [{ id: "connect", label: words.connect(wallet?.name) }];
  if (family === "evm") steps.push({ id: "network", label: words.network(chainName) });
  steps.push({ id: "confirm", label: words.approve });
  if (wallet?.confirm) steps.push({ id: "chain", label: words.chain(chainName) });
  return steps;
}
