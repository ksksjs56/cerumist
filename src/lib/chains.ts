export type ChainId = "eth" | "bsc" | "base" | "arbitrum" | "polygon" | "sepolia";

export interface ChainConfig {
  id: ChainId;
  label: string;
  short: string;
  chainId: string;
  tcxNetwork: "MAINNET" | "TESTNET";
  rpcUrl: string;
  explorer: string;
  nativeSymbol: string;
  tcxChain: "ETHEREUM";
  color: string;
  tier: "major" | "minor";
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  eth: {
    id: "eth",
    label: "Ethereum",
    short: "ETH",
    chainId: "1",
    tcxNetwork: "MAINNET",
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    explorer: "https://etherscan.io",
    nativeSymbol: "ETH",
    tcxChain: "ETHEREUM",
    color: "#627eea",
    tier: "major",
  },
  bsc: {
    id: "bsc",
    label: "BNB Chain",
    short: "BSC",
    chainId: "56",
    tcxNetwork: "MAINNET",
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorer: "https://bscscan.com",
    nativeSymbol: "BNB",
    tcxChain: "ETHEREUM",
    color: "#f0b90b",
    tier: "major",
  },
  base: {
    id: "base",
    label: "Base",
    short: "Base",
    chainId: "8453",
    tcxNetwork: "MAINNET",
    rpcUrl: "https://mainnet.base.org",
    explorer: "https://basescan.org",
    nativeSymbol: "ETH",
    tcxChain: "ETHEREUM",
    color: "#0052ff",
    tier: "major",
  },
  arbitrum: {
    id: "arbitrum",
    label: "Arbitrum",
    short: "ARB",
    chainId: "42161",
    tcxNetwork: "MAINNET",
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    explorer: "https://arbiscan.io",
    nativeSymbol: "ETH",
    tcxChain: "ETHEREUM",
    color: "#28a0f0",
    tier: "major",
  },
  polygon: {
    id: "polygon",
    label: "Polygon",
    short: "MATIC",
    chainId: "137",
    tcxNetwork: "MAINNET",
    rpcUrl: "https://polygon-rpc.com",
    explorer: "https://polygonscan.com",
    nativeSymbol: "MATIC",
    tcxChain: "ETHEREUM",
    color: "#8247e5",
    tier: "minor",
  },
  sepolia: {
    id: "sepolia",
    label: "Sepolia 测试网",
    short: "测试",
    chainId: "11155111",
    tcxNetwork: "TESTNET",
    rpcUrl: "https://rpc.sepolia.org",
    explorer: "https://sepolia.etherscan.io",
    nativeSymbol: "ETH",
    tcxChain: "ETHEREUM",
    color: "#8b9dc3",
    tier: "major",
  },
};

export const DEFAULT_CHAIN: ChainId = "sepolia";
export const CHAIN_LIST = Object.values(CHAINS);

export function getChain(id: ChainId): ChainConfig {
  return CHAINS[id];
}
