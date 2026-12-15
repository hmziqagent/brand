import type { DonateChain, DonateRoute } from "./chains.ts";

export type WalletFamily = NonNullable<DonateChain["family"]>;
export type SendStep = "connect" | "network" | "confirm" | "chain";
export type Eip1193 = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> };

export type DonateWallet = {
  id: string;
  name: string;
  icon?: string;
  family: WalletFamily;
  supports(route: DonateRoute): boolean;
  account(route: DonateRoute): Promise<string | undefined>;
  balance(route: DonateRoute, account: string): Promise<bigint | undefined>;
  send(route: DonateRoute, units: bigint, onStep: (step: SendStep) => void): Promise<string>;
  confirm?(route: DonateRoute, hash: string): Promise<boolean | undefined>;
};

export const famousWallets: Record<WalletFamily, readonly { name: string; url: string }[]> = {
  evm: [
    { name: "MetaMask", url: "https://metamask.io/download/" },
    { name: "Rabby", url: "https://rabby.io/" },
    { name: "Coinbase Wallet", url: "https://www.coinbase.com/wallet/downloads" },
    { name: "Phantom", url: "https://phantom.com/download" },
  ],
  solana: [
    { name: "Phantom", url: "https://phantom.com/download" },
    { name: "Solflare", url: "https://solflare.com/download" },
    { name: "Backpack", url: "https://backpack.app/download" },
  ],
  tron: [
    { name: "TronLink", url: "https://www.tronlink.org/" },
    { name: "Trust Wallet", url: "https://trustwallet.com/download" },
  ],
  bitcoin: [
    { name: "Xverse", url: "https://www.xverse.app/download" },
    { name: "UniSat", url: "https://unisat.io/download" },
    { name: "Leather", url: "https://leather.io/install-extension" },
  ],
};

export function toUnits(input: string, decimals: number): bigint | undefined {
  const m = input.trim().match(new RegExp(`^(\\d*)(?:\\.(\\d{0,${decimals}}))?$`));
  if (!m || (!m[1] && !m[2])) return undefined;
  const whole = m[1] ?? "";
  const units = BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt((m[2] ?? "").padEnd(decimals, "0") || "0");
  return units > 0n ? units : undefined;
}

export function fromUnits(units: bigint, decimals: number, places = 6): string {
  const base = 10n ** BigInt(decimals);
  const frac = (units % base).toString().padStart(decimals, "0").slice(0, places).replace(/0+$/, "");
  return frac ? `${units / base}.${frac}` : `${units / base}`;
}

export function txUrl(chain: DonateChain, hash: string): string | undefined {
  if (!chain.explorer) return undefined;
  return chain.explorer.includes("{tx}") ? chain.explorer.replace("{tx}", hash) : `${chain.explorer}${hash}`;
}

export type WalletErrorWords = {
  cancelled: string;
  addChain: (chain: string) => string;
  notAllowed: (chain: string) => string;
  insufficient: (ticker: string, fee?: string) => string;
  refused: string;
};

export const walletErrorWords: WalletErrorWords = {
  cancelled: "Cancelled in the wallet.",
  addChain: (chain) => `Add ${chain} to your wallet first.`,
  notAllowed: (chain) => `The wallet hasn't let this site use ${chain} yet. Press Send again and approve the prompt.`,
  insufficient: (ticker, fee) =>
    fee ? `Not enough ${ticker}, or ${fee} for the fee, in this wallet.` : `Not enough ${ticker} in this wallet.`,
  refused: "The wallet refused.",
};

export function walletError(
  e: unknown,
  ticker: string,
  chain: DonateChain,
  words: WalletErrorWords = walletErrorWords,
): string {
  const err = (e ?? {}) as { code?: number; message?: string };
  const text = typeof e === "string" ? e : (err.message ?? "");
  if (err.code === 4001 || /reject|denied|declined|cancel/i.test(text)) return words.cancelled;
  if (err.code === 4902) return words.addChain(chain.name);
  if (err.code === 4100) return words.notAllowed(chain.name);
  if (/insufficient|not enough|exceeds balance|balance is not sufficient/i.test(text))
    return words.insufficient(ticker, chain.native && chain.native !== ticker ? chain.native : undefined);
  return text || words.refused;
}

const safeNumber = (units: bigint): number => {
  if (units > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Amount exceeds the wallet's numeric limit.");
  return Number(units);
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fail = (message: string, code: number) => Object.assign(new Error(message), { code });

async function rpc<T>(url: string, method: string, params: unknown = []): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`${method} failed (${res.status})`);
  const json = (await res.json()) as { result?: T; error?: { message?: string } };
  if (json.error) throw new Error(json.error.message ?? method);
  return json.result as T;
}

async function poll<T>(read: () => Promise<T | undefined>, every = 1500, tries = 60): Promise<T | undefined> {
  for (let i = 0; i < tries; i++) {
    const value = await read().catch(() => undefined);
    if (value !== undefined) return value;
    await sleep(every);
  }
  return undefined;
}

const word = (hex: string) => hex.replace(/^0x/, "").toLowerCase().padStart(64, "0");

const rpcUrl = (route: DonateRoute) => {
  const url = route.chain.rpc?.[0];
  if (!url) throw new Error("This chain has no RPC endpoint.");
  return url;
};

const chainId = (route: DonateRoute) => {
  const id = route.chain.chainId;
  if (id === undefined) throw new Error("This chain has no chain id.");
  return id.toString(16);
};

function evmWallet(id: string, name: string, icon: string | undefined, provider: Eip1193): DonateWallet {
  const onChain = async (route: DonateRoute) =>
    ((await provider.request({ method: "eth_chainId" }).catch(() => "")) as string).toLowerCase() ===
    `0x${chainId(route)}`;
  return {
    id,
    name,
    icon,
    family: "evm",
    supports: (route) => Boolean(route.chain.chainId),
    async account() {
      const [a] = ((await provider.request({ method: "eth_accounts" }).catch(() => [])) as string[]) ?? [];
      return a;
    },
    async balance(route, account) {
      const sameChain = await onChain(route);
      if (!sameChain && !route.chain.rpc?.length) return undefined;
      const read = <T>(method: string, params: unknown[]) =>
        sameChain ? (provider.request({ method, params }) as Promise<T>) : rpc<T>(rpcUrl(route), method, params);
      const hex = route.token
        ? await read<string>("eth_call", [{ to: route.token, data: `0x70a08231${word(account)}` }, "latest"])
        : await read<string>("eth_getBalance", [account, "latest"]);
      return BigInt(hex === "0x" ? "0x0" : hex);
    },
    async send(route, units, onStep) {
      onStep("connect");
      const [from] = (await provider.request({ method: "eth_requestAccounts" })) as string[];
      if (!from) throw fail("The wallet shared no account.", 4100);
      const currentChain = `0x${chainId(route)}`;
      if (!(await onChain(route))) {
        onStep("network");
        try {
          await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: currentChain }] });
        } catch (err) {
          const e = err as { code?: number; data?: { originalError?: { code?: number } } };
          const { chain } = route;
          if ((e.code !== 4902 && e.data?.originalError?.code !== 4902) || !chain.rpc || !chain.native) throw err;
          const nativeCurrency = { name: chain.native, symbol: chain.native, decimals: 18 };
          const blockExplorerUrls = chain.explorer ? [new URL(chain.explorer).origin] : undefined;
          await provider.request({
            method: "wallet_addEthereumChain",
            params: [
              { chainId: currentChain, chainName: chain.name, nativeCurrency, rpcUrls: chain.rpc, blockExplorerUrls },
            ],
          });
        }
        if (!(await onChain(route)))
          throw fail(`The wallet is still on another network. Switch it to ${route.chain.name} and try again.`, 4901);
      }
      onStep("confirm");
      const tx = route.token
        ? {
            from,
            chainId: currentChain,
            to: route.token,
            data: `0xa9059cbb${word(route.address)}${word(units.toString(16))}`,
          }
        : { from, chainId: currentChain, to: route.address, value: `0x${units.toString(16)}` };
      return (await provider.request({ method: "eth_sendTransaction", params: [tx] })) as string;
    },
    confirm: (_route, hash) =>
      poll(async () => {
        const receipt = (await provider.request({ method: "eth_getTransactionReceipt", params: [hash] })) as {
          status?: string;
        } | null;
        return receipt ? receipt.status !== "0x0" : undefined;
      }),
  };
}

type StandardAccount = { address: string; chains: readonly string[] };
type StandardWallet = {
  name: string;
  icon?: string;
  chains: readonly string[];
  accounts: readonly StandardAccount[];
  features: Record<string, unknown>;
};

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58(bytes: Uint8Array) {
  let n = 0n;
  for (const b of bytes) n = n * 256n + BigInt(b);
  let out = "";
  while (n > 0n) {
    out = B58[Number(n % 58n)] + out;
    n /= 58n;
  }
  for (const b of bytes) {
    if (b !== 0) break;
    out = `1${out}`;
  }
  return out;
}

async function splToken() {
  if (!("Buffer" in globalThis)) Object.assign(globalThis, { Buffer: (await import("buffer")).Buffer });
  return import("@solana/spl-token");
}

function solanaWallet(w: StandardWallet): DonateWallet {
  const connect = w.features["standard:connect"] as { connect(): Promise<{ accounts: readonly StandardAccount[] }> };
  const sign = w.features["solana:signAndSendTransaction"] as {
    signAndSendTransaction(input: {
      account: StandardAccount;
      chain: string;
      transaction: Uint8Array;
    }): Promise<readonly { signature: Uint8Array }[]>;
  };
  const pick = (accounts: readonly StandardAccount[], net: string) =>
    accounts.find((a) => a.chains.includes(net)) ?? accounts[0];
  const conn = async (route: DonateRoute) =>
    new (await import("@solana/web3.js")).Connection(rpcUrl(route), "confirmed");
  return {
    id: `solana:${w.name}`,
    name: w.name,
    icon: w.icon,
    family: "solana",
    supports: (route) => route.chain.network !== undefined && w.chains.includes(route.chain.network),
    account: (route) =>
      Promise.resolve(route.chain.network ? pick(w.accounts, route.chain.network)?.address : undefined),
    async balance(route, account) {
      const { PublicKey } = await import("@solana/web3.js");
      const c = await conn(route);
      if (!route.token) return BigInt(await c.getBalance(new PublicKey(account)));
      const { getAssociatedTokenAddressSync } = await splToken();
      const ata = getAssociatedTokenAddressSync(new PublicKey(route.token), new PublicKey(account));
      return BigInt((await c.getTokenAccountBalance(ata).catch(() => ({ value: { amount: "0" } }))).value.amount);
    },
    async send(route, units, onStep) {
      const net = route.chain.network;
      if (!net) throw new Error(`${w.name} has no Solana network.`);
      onStep("connect");
      const account = pick(w.accounts, net) ?? pick((await connect.connect()).accounts, net);
      if (!account) throw new Error(`${w.name} shared no Solana account.`);
      const { PublicKey, SystemProgram, Transaction } = await import("@solana/web3.js");
      const c = await conn(route);
      const from = new PublicKey(account.address);
      const to = new PublicKey(route.address);
      const tx = new Transaction();
      if (route.token) {
        const spl = await splToken();
        const mint = new PublicKey(route.token);
        const source = spl.getAssociatedTokenAddressSync(mint, from);
        const target = spl.getAssociatedTokenAddressSync(mint, to, true);
        tx.add(
          spl.createAssociatedTokenAccountIdempotentInstruction(from, target, to, mint),
          spl.createTransferCheckedInstruction(source, mint, target, from, units, route.decimals),
        );
      } else {
        tx.add(SystemProgram.transfer({ fromPubkey: from, toPubkey: to, lamports: units }));
      }
      tx.feePayer = from;
      tx.recentBlockhash = (await c.getLatestBlockhash()).blockhash;
      onStep("confirm");
      const [out] = await sign.signAndSendTransaction({
        account,
        chain: net,
        transaction: new Uint8Array(tx.serialize({ requireAllSignatures: false, verifySignatures: false })),
      });
      if (!out) throw new Error("Wallet did not return a signature");
      return base58(out.signature);
    },
    async confirm(route, hash) {
      const c = await conn(route);
      return poll(async () => {
        const s = (await c.getSignatureStatuses([hash])).value[0];
        if (!s || s.confirmationStatus === "processed") return undefined;
        return s.err === null;
      });
    },
  };
}

type TronWeb = {
  defaultAddress: { base58: string | false };
  fullNode?: { host?: string };
  transactionBuilder: {
    sendTrx(to: string, amount: number, from: string): Promise<unknown>;
    triggerSmartContract(
      contract: string,
      fn: string,
      options: object,
      params: object[],
      from: string,
    ): Promise<{ transaction: unknown }>;
  };
  trx: {
    sign(tx: unknown): Promise<{ txID: string }>;
    sendRawTransaction(tx: unknown): Promise<{ result?: boolean; txid?: string; code?: string; message?: string }>;
  };
};
type TronLink = {
  request(a: { method: string }): Promise<{ code?: number; message?: string } | undefined>;
  tronWeb?: TronWeb | false;
};

function tronWallet(name: string, link: TronLink): DonateWallet {
  const web = () =>
    link.tronWeb !== false && link.tronWeb !== undefined
      ? link.tronWeb
      : (window as unknown as { tronWeb?: TronWeb }).tronWeb;
  const onNet = (route: DonateRoute) => {
    const network = route.chain.network;
    if (!network) throw new Error("This chain has no network.");
    const host = web()?.fullNode?.host ?? "";
    return network === "mainnet" ? !/nile|shasta/i.test(host) : host.includes(network);
  };
  const post = async <T>(route: DonateRoute, path: string, body: object): Promise<T> => {
    const res = await fetch(`${rpcUrl(route)}/wallet/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${path} failed (${res.status})`);
    return (await res.json()) as T;
  };
  return {
    id: `tron:${name}`,
    name,
    family: "tron",
    supports: (route) => Boolean(route.chain.network),
    account: () => {
      const addr = web()?.defaultAddress.base58;
      return Promise.resolve(typeof addr === "string" && addr !== "" ? addr : undefined);
    },
    async balance(route, account) {
      if (route.token) return undefined;
      return BigInt(
        (await post<{ balance?: number }>(route, "getaccount", { address: account, visible: true })).balance ?? 0,
      );
    },
    async send(route, units, onStep) {
      onStep("connect");
      const res = await link.request({ method: "tron_requestAccounts" });
      if (res?.code && res.code !== 200)
        throw fail(res.message ?? `Unlock ${name} and try again.`, res.code === 4001 ? 4001 : 4100);
      const tw = web();
      const from = tw?.defaultAddress.base58;
      if (!tw || !from) throw fail(`Unlock ${name} and try again.`, 4100);
      if (!onNet(route))
        throw fail(`${name} is on another Tron network. Switch it to ${route.chain.name} and try again.`, 4901);
      onStep("confirm");
      const tx = route.token
        ? (
            await tw.transactionBuilder.triggerSmartContract(
              route.token,
              "transfer(address,uint256)",
              { feeLimit: 100_000_000 },
              [
                { type: "address", value: route.address },
                { type: "uint256", value: units.toString() },
              ],
              from,
            )
          ).transaction
        : await tw.transactionBuilder.sendTrx(route.address, safeNumber(units), from);
      const signed = await tw.trx.sign(tx);
      const sent = await tw.trx.sendRawTransaction(signed);
      if (!sent.result) throw new Error(sent.message ?? sent.code ?? "Tron refused the payment.");
      return sent.txid ?? signed.txID;
    },
    confirm: (route, hash) =>
      poll(
        async () => {
          const info = await post<{ id?: string; result?: string; receipt?: { result?: string } }>(
            route,
            "gettransactioninfobyid",
            { value: hash },
          );
          if (!info.id) return undefined;
          return info.result !== "FAILED" && (!info.receipt?.result || info.receipt.result === "SUCCESS");
        },
        3000,
        40,
      ),
  };
}

type SatsProvider = {
  request(
    method: string,
    params: object,
  ): Promise<{ result?: { txid?: string }; error?: { code?: number; message?: string } } & { txid?: string }>;
};

function bitcoinWallet(
  id: string,
  name: string,
  icon: string | undefined,
  networks: readonly string[],
  send: (route: DonateRoute, units: bigint, onStep: (s: SendStep) => void) => Promise<string>,
): DonateWallet {
  return {
    id,
    name,
    icon,
    family: "bitcoin",
    supports: (route) => route.chain.network !== undefined && networks.includes(route.chain.network),
    account: () => Promise.resolve(undefined),
    balance: () => Promise.resolve(undefined),
    send,
  };
}

async function satsSend(provider: SatsProvider, route: DonateRoute, units: bigint, onStep: (s: SendStep) => void) {
  onStep("connect");
  const access = await provider.request("getAccounts", {
    purposes: ["payment"],
    message: "Connect to send a donation",
  });
  if (access.error)
    throw fail(
      access.error.message ?? "Cancelled in the wallet.",
      access.error.code === -32000 ? 4001 : (access.error.code ?? 4001),
    );
  onStep("confirm");
  const res = await provider.request("sendTransfer", {
    recipients: [{ address: route.address, amount: safeNumber(units) }],
  });
  if (res.error) throw fail(res.error.message ?? "The wallet refused.", res.error.code ?? 0);
  const txid = res.result?.txid ?? res.txid;
  if (!txid) throw new Error("The wallet sent no transaction id.");
  return txid;
}

type Unisat = {
  requestAccounts(): Promise<string[]>;
  getNetwork?(): Promise<string>;
  sendBitcoin(to: string, sats: number): Promise<string>;
};
type Leather = { request(method: string, params?: object): Promise<{ result?: { txid?: string } }> };

export function discoverWallets(onChange: (wallets: DonateWallet[]) => void): () => void {
  const found = new Map<string, DonateWallet>();
  const w = window as unknown as Record<string, unknown> & { ethereum?: Eip1193 };
  const add = (wallet: DonateWallet) => {
    if (found.has(wallet.id)) return;
    found.set(wallet.id, wallet);
    emit();
  };
  const emit = () => {
    const list = [...found.values()];
    if (!list.some((x) => x.family === "evm") && w.ethereum)
      list.unshift(evmWallet("evm:injected", "Browser wallet", undefined, w.ethereum));
    onChange(list);
  };

  const announce = (e: Event) => {
    const detail = (
      e as CustomEvent<{ info?: { uuid?: string; name?: string; icon?: string }; provider?: Eip1193 } | undefined>
    ).detail;
    if (!detail?.info?.uuid || !detail.info.name || !detail.provider) return;
    add(evmWallet(`evm:${detail.info.uuid}`, detail.info.name, detail.info.icon, detail.provider));
  };

  const register = (...wallets: StandardWallet[]) => {
    for (const s of wallets) {
      const has = (f: string) => f in s.features;
      if (
        s.chains.some((c) => c.startsWith("solana:")) &&
        has("standard:connect") &&
        has("solana:signAndSendTransaction")
      )
        add(solanaWallet(s));
      const sats = s.features["sats-connect:"] as { provider?: SatsProvider } | undefined;
      if (sats?.provider) {
        const provider = sats.provider;
        add(
          bitcoinWallet(`bitcoin:${s.name}`, s.name, s.icon, s.chains, (route, units, onStep) =>
            satsSend(provider, route, units, onStep),
          ),
        );
      }
    }
    return () => {};
  };
  const api = { register };
  const onRegister = (e: Event) => {
    const callback = (e as CustomEvent<unknown>).detail;
    if (typeof callback === "function") (callback as (a: typeof api) => void)(api);
  };

  const injected = () => {
    const tl = w.tronLink as (TronLink & { isTronLink?: boolean }) | undefined;
    if (tl?.request) add(tronWallet(w.trustwallet && !tl.isTronLink ? "Trust" : "TronLink", tl));
    const unisat = w.unisat as Unisat | undefined;
    if (unisat?.sendBitcoin)
      add(
        bitcoinWallet("bitcoin:unisat", "UniSat", undefined, ["bitcoin:mainnet"], async (route, units, onStep) => {
          onStep("connect");
          await unisat.requestAccounts();
          if (unisat.getNetwork && (await unisat.getNetwork()) !== "livenet")
            throw fail(`Switch UniSat to Bitcoin mainnet and try again.`, 4901);
          onStep("confirm");
          return unisat.sendBitcoin(route.address, safeNumber(units));
        }),
      );
    const leather = w.LeatherProvider as Leather | undefined;
    if (leather?.request)
      add(
        bitcoinWallet("bitcoin:leather", "Leather", undefined, ["bitcoin:mainnet"], async (route, units, onStep) => {
          onStep("confirm");
          const res = await leather.request("sendTransfer", {
            recipients: [{ address: route.address, amount: units.toString() }],
            network: "mainnet",
          });
          if (!res.result?.txid) throw new Error("Leather sent no transaction id.");
          return res.result.txid;
        }),
      );
    const xverse = (w.XverseProviders as { BitcoinProvider?: SatsProvider } | undefined)?.BitcoinProvider;
    if (xverse?.request && ![...found.keys()].some((k) => /xverse/i.test(k)))
      add(
        bitcoinWallet("bitcoin:xverse", "Xverse", undefined, ["bitcoin:mainnet"], (route, units, onStep) =>
          satsSend(xverse, route, units, onStep),
        ),
      );
  };

  window.addEventListener("eip6963:announceProvider", announce);
  window.addEventListener("wallet-standard:register-wallet", onRegister);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", { detail: api }));
  injected();
  const late = setTimeout(injected, 800);
  emit();
  return () => {
    clearTimeout(late);
    window.removeEventListener("eip6963:announceProvider", announce);
    window.removeEventListener("wallet-standard:register-wallet", onRegister);
  };
}
