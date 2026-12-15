import { matchesSearch } from "../i18n/format.ts";
import {
  siBitcoin,
  siBitcoincash,
  siBnbchain,
  siCardano,
  siDogecoin,
  siEthereum,
  siLitecoin,
  siMonero,
  siOptimism,
  siPolygon,
  siSolana,
  siStellar,
  siSui,
  siTether,
  siTon,
  siXrp,
  siZcash,
} from "simple-icons";

type Icon = { path: string };

export type DonateChain = {
  id: string;
  name: string;
  icon: Icon;
  family?: "evm" | "solana" | "tron" | "bitcoin";
  network?: string;
  chainId?: number;
  native?: string;
  rpc?: readonly string[];
  testnet?: boolean;
  explorer?: string;
  link?: (address: string) => string;
  tokenLink?: (address: string, token: string) => string;
};

export type DonateCoin = {
  id: string;
  name: string;
  ticker: string;
  icon: Icon;
  on: readonly { chain: string; token?: string; decimals: number }[];
};

export type DonateRoute = {
  chain: DonateChain;
  address: string;
  token?: string;
  decimals: number;
  uri: string;
};

export type DonateOption = Omit<DonateCoin, "on"> & { routes: DonateRoute[] };

const ring = "M12 1a11 11 0 1 1 0 22a11 11 0 1 1 0-22zM12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z";
const base = { path: "M3 3h18v18H3z" };
const arbitrum = {
  path: "M12 1.5 21.5 7v10L12 22.5 2.5 17V7zM12 4.3 4.9 8.4v7.2l7.1 4.1 7.1-4.1V8.4zM10.4 7.5h2.2l-4 10.5H6.4zm3.6 0h2.2l4 10.5H18z",
};
const avalanche = {
  path: "M10.6 3.4a1 1 0 0 1 1.8 0l2.7 4.9-5.8 12.2H2.6a1 1 0 0 1-.9-1.5zM16.4 11a1 1 0 0 1 1.8 0l4.1 7.4a1 1 0 0 1-.9 1.5h-8.2a1 1 0 0 1-.9-1.5z",
};
const tron = { path: "M2 3 22 7.6 11.2 22zM5.3 5.6l5.4 12.6L13.9 9zm9.9 3.9-3 8.2 7.4-10zm-1-1.3L18 7.4 7.6 5z" };
const usdc = {
  path: `${ring}M11 5.5h2v13h-2zM8.5 7.5h7v2h-7zm0 3.5h7v2h-7zm0 3.5h7v2h-7zm0-7h2V13h-2zm5 3.5h2v5.5h-2z`,
};
const hyperliquid = {
  path: "M7.5 6.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11zm9 0a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11z",
};
const dai = { path: "M12 2 22 12 12 22 2 12zM12 5 5 12l7 7 7-7zM7.5 10.4h9v1.3h-9zm0 1.9h9v1.3h-9z" };

const evm = (
  [id, name, icon, chainId]: readonly [string, string, Icon, number],
  explorer: string,
  native: string,
  rpc: string,
  testnet?: boolean,
): DonateChain => ({
  id,
  name,
  icon,
  family: "evm",
  chainId,
  explorer: `https://${explorer}/tx/`,
  native,
  rpc: [rpc],
  testnet,
  link: (a) => `ethereum:${a}@${chainId}`,
});

export const donateChains: readonly DonateChain[] = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    icon: siBitcoin,
    family: "bitcoin",
    network: "bitcoin:mainnet",
    explorer: "https://mempool.space/tx/",
    link: (a) => `bitcoin:${a}`,
  },
  evm(["ethereum", "Ethereum", siEthereum, 1], "etherscan.io", "ETH", "https://ethereum-rpc.publicnode.com"),
  {
    id: "solana",
    name: "Solana",
    icon: siSolana,
    family: "solana",
    network: "solana:mainnet",
    native: "SOL",
    rpc: ["https://solana-rpc.publicnode.com"],
    explorer: "https://solscan.io/tx/",
    link: (a) => `solana:${a}`,
    tokenLink: (a, t) => `solana:${a}?spl-token=${t}`,
  },
  {
    id: "tron",
    name: "Tron",
    icon: tron,
    family: "tron",
    network: "mainnet",
    native: "TRX",
    rpc: ["https://api.trongrid.io"],
    explorer: "https://tronscan.org/#/transaction/",
  },
  evm(["bnb", "BNB Chain", siBnbchain, 56], "bscscan.com", "BNB", "https://bsc-dataseed.bnbchain.org"),
  evm(["base", "Base", base, 8453], "basescan.org", "ETH", "https://mainnet.base.org"),
  evm(["arbitrum", "Arbitrum", arbitrum, 42161], "arbiscan.io", "ETH", "https://arb1.arbitrum.io/rpc"),
  evm(["optimism", "Optimism", siOptimism, 10], "optimistic.etherscan.io", "ETH", "https://mainnet.optimism.io"),
  evm(["polygon", "Polygon", siPolygon, 137], "polygonscan.com", "POL", "https://polygon-rpc.com"),
  evm(["avalanche", "Avalanche", avalanche, 43114], "snowtrace.io", "AVAX", "https://api.avax.network/ext/bc/C/rpc"),
  { id: "ton", name: "TON", icon: siTon, link: (a) => `ton://transfer/${a}` },
  { id: "xrp", name: "XRP Ledger", icon: siXrp },
  { id: "litecoin", name: "Litecoin", icon: siLitecoin, link: (a) => `litecoin:${a}` },
  { id: "dogecoin", name: "Dogecoin", icon: siDogecoin, link: (a) => `dogecoin:${a}` },
  { id: "monero", name: "Monero", icon: siMonero, link: (a) => `monero:${a}` },
  { id: "cardano", name: "Cardano", icon: siCardano },
  evm(["hyperliquid", "HyperEVM", hyperliquid, 999], "hyperevmscan.io", "HYPE", "https://rpc.hyperliquid.xyz/evm"),
  { id: "zcash", name: "Zcash", icon: siZcash, link: (a) => `zcash:${a}` },
  {
    id: "bitcoincash",
    name: "Bitcoin Cash",
    icon: siBitcoincash,
    link: (a) => (a.startsWith("bitcoincash:") ? a : `bitcoincash:${a}`),
  },
  { id: "stellar", name: "Stellar", icon: siStellar },
  { id: "sui", name: "Sui", icon: siSui },
];

const native = (chain: string) => ({ chain, decimals: 18 });

export const donateCoins: readonly DonateCoin[] = [
  { id: "btc", name: "Bitcoin", ticker: "BTC", icon: siBitcoin, on: [{ chain: "bitcoin", decimals: 8 }] },
  {
    id: "eth",
    name: "Ether",
    ticker: "ETH",
    icon: siEthereum,
    on: ["ethereum", "base", "arbitrum", "optimism"].map(native),
  },
  {
    id: "usdt",
    name: "Tether",
    ticker: "USDT",
    icon: siTether,
    on: [
      { chain: "ethereum", token: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
      { chain: "tron", token: "TR7NHqjeKQxGTCi8q8ZLpbmXQSsZhvYp6r", decimals: 6 },
      { chain: "solana", token: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", decimals: 6 },
      { chain: "bnb", token: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 },
      { chain: "arbitrum", token: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
      { chain: "optimism", token: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
      { chain: "polygon", token: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
      { chain: "avalanche", token: "0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7", decimals: 6 },
      { chain: "ton", token: "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs", decimals: 6 },
    ],
  },
  { id: "bnb", name: "BNB", ticker: "BNB", icon: siBnbchain, on: [native("bnb")] },
  {
    id: "usdc",
    name: "USD Coin",
    ticker: "USDC",
    icon: usdc,
    on: [
      { chain: "ethereum", token: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      { chain: "solana", token: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", decimals: 6 },
      { chain: "base", token: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
      { chain: "arbitrum", token: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      { chain: "optimism", token: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      { chain: "polygon", token: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      { chain: "bnb", token: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18 },
      { chain: "avalanche", token: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", decimals: 6 },
    ],
  },
  { id: "xrp", name: "XRP", ticker: "XRP", icon: siXrp, on: [{ chain: "xrp", decimals: 6 }] },
  { id: "sol", name: "Solana", ticker: "SOL", icon: siSolana, on: [{ chain: "solana", decimals: 9 }] },
  { id: "trx", name: "Tron", ticker: "TRX", icon: tron, on: [{ chain: "tron", decimals: 6 }] },
  { id: "hype", name: "Hyperliquid", ticker: "HYPE", icon: hyperliquid, on: [native("hyperliquid")] },
  { id: "zec", name: "Zcash", ticker: "ZEC", icon: siZcash, on: [{ chain: "zcash", decimals: 8 }] },
  { id: "doge", name: "Dogecoin", ticker: "DOGE", icon: siDogecoin, on: [{ chain: "dogecoin", decimals: 8 }] },
  { id: "ada", name: "Cardano", ticker: "ADA", icon: siCardano, on: [{ chain: "cardano", decimals: 6 }] },
  { id: "bch", name: "Bitcoin Cash", ticker: "BCH", icon: siBitcoincash, on: [{ chain: "bitcoincash", decimals: 8 }] },
  { id: "xlm", name: "Stellar", ticker: "XLM", icon: siStellar, on: [{ chain: "stellar", decimals: 7 }] },
  { id: "sui", name: "Sui", ticker: "SUI", icon: siSui, on: [{ chain: "sui", decimals: 9 }] },
  { id: "ltc", name: "Litecoin", ticker: "LTC", icon: siLitecoin, on: [{ chain: "litecoin", decimals: 8 }] },
  { id: "xmr", name: "Monero", ticker: "XMR", icon: siMonero, on: [{ chain: "monero", decimals: 12 }] },
  { id: "ton", name: "Toncoin", ticker: "TON", icon: siTon, on: [{ chain: "ton", decimals: 9 }] },
  { id: "avax", name: "Avalanche", ticker: "AVAX", icon: avalanche, on: [native("avalanche")] },
  { id: "pol", name: "Polygon", ticker: "POL", icon: siPolygon, on: [native("polygon")] },
  {
    id: "dai",
    name: "Dai",
    ticker: "DAI",
    icon: dai,
    on: [
      { chain: "ethereum", token: "0x6B175474E89094C44Da98b954EedeAC495271d0F", decimals: 18 },
      { chain: "base", token: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb", decimals: 18 },
      { chain: "arbitrum", token: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18 },
      { chain: "optimism", token: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18 },
      { chain: "polygon", token: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063", decimals: 18 },
      { chain: "bnb", token: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3", decimals: 18 },
    ],
  },
];

export const donateTestnetChains: readonly DonateChain[] = [
  evm(
    ["sepolia", "Sepolia", siEthereum, 11155111],
    "sepolia.etherscan.io",
    "ETH",
    "https://ethereum-sepolia-rpc.publicnode.com",
    true,
  ),
  evm(["base-sepolia", "Base Sepolia", base, 84532], "sepolia.basescan.org", "ETH", "https://sepolia.base.org", true),
  evm(
    ["arbitrum-sepolia", "Arbitrum Sepolia", arbitrum, 421614],
    "sepolia.arbiscan.io",
    "ETH",
    "https://sepolia-rollup.arbitrum.io/rpc",
    true,
  ),
  evm(
    ["op-sepolia", "OP Sepolia", siOptimism, 11155420],
    "sepolia-optimism.etherscan.io",
    "ETH",
    "https://sepolia.optimism.io",
    true,
  ),
  evm(
    ["amoy", "Polygon Amoy", siPolygon, 80002],
    "amoy.polygonscan.com",
    "POL",
    "https://polygon-amoy-bor-rpc.publicnode.com",
    true,
  ),
  {
    id: "solana-devnet",
    name: "Solana Devnet",
    icon: siSolana,
    family: "solana",
    network: "solana:devnet",
    native: "SOL",
    rpc: ["https://api.devnet.solana.com"],
    testnet: true,
    explorer: "https://explorer.solana.com/tx/{tx}?cluster=devnet",
    link: (a) => `solana:${a}`,
  },
  {
    id: "tron-nile",
    name: "Tron Nile",
    icon: tron,
    family: "tron",
    network: "nile",
    native: "TRX",
    rpc: ["https://nile.trongrid.io"],
    testnet: true,
    explorer: "https://nile.tronscan.org/#/transaction/",
  },
  evm(
    ["fuji", "Avalanche Fuji", avalanche, 43113],
    "testnet.snowtrace.io",
    "AVAX",
    "https://api.avax-test.network/ext/bc/C/rpc",
    true,
  ),
];

const like = (id: string, on: DonateCoin["on"]): DonateCoin => {
  const coin = donateCoins.find((c) => c.id === id);
  if (!coin) throw new Error(`Donate coin ${id} is missing.`);
  return { ...coin, on };
};

export const donateTestnetCoins: readonly DonateCoin[] = [
  like("eth", ["sepolia", "base-sepolia", "arbitrum-sepolia", "op-sepolia"].map(native)),
  like("usdc", [
    { chain: "sepolia", token: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", decimals: 6 },
    { chain: "base-sepolia", token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", decimals: 6 },
    { chain: "arbitrum-sepolia", token: "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d", decimals: 6 },
    { chain: "op-sepolia", token: "0x5fd84259d66Cd46123540766Be93DFE6D43130D7", decimals: 6 },
    { chain: "amoy", token: "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582", decimals: 6 },
    { chain: "fuji", token: "0x5425890298aed601595a70AB815c96711a31Bc65", decimals: 6 },
    { chain: "solana-devnet", token: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU", decimals: 6 },
  ]),
  like("sol", [{ chain: "solana-devnet", decimals: 9 }]),
  like("trx", [{ chain: "tron-nile", decimals: 6 }]),
  like("pol", [native("amoy")]),
  like("avax", [native("fuji")]),
];

export function donateOptions(
  addresses: Partial<Record<string, string>>,
  coins: readonly DonateCoin[] = donateCoins,
): DonateOption[] {
  return coins.flatMap(({ on, ...coin }) => {
    const routes = on.flatMap(({ chain: id, token, decimals }) => {
      const chain = donateChains.find((c) => c.id === id) ?? donateTestnetChains.find((c) => c.id === id);
      const address =
        addresses[id] ??
        (chain?.chainId ? addresses.evm : chain?.testnet && chain.family ? addresses[chain.family] : undefined);
      if (!chain || !address) return [];
      const uri = token ? (chain.tokenLink?.(address, token) ?? address) : (chain.link?.(address) ?? address);
      return [{ chain, address, token, decimals, uri }];
    });
    return routes.length ? [{ ...coin, routes }] : [];
  });
}

export function searchOptions(options: readonly DonateOption[], query: string): DonateOption[] {
  const q = query.trim();
  if (!q) return [...options];
  return options.filter((o) =>
    [o.name, o.ticker, ...o.routes.map((r) => r.chain.name)].some((s) => matchesSearch(s, q)),
  );
}
