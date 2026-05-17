import type { ChainConfig } from "./chains";
import { downloadJson } from "./utils";

export interface OfflineTxBundle {
  version: 1;
  exportedAt: string;
  chain: string;
  chainId: string;
  from: string;
  to: string;
  amount: string;
  symbol: string;
  rawTransaction: string;
  txHash?: string;
  explorer?: string;
}

export function exportOfflineTx(bundle: OfflineTxBundle): void {
  const name = `cerumist-tx-${bundle.chainId}-${Date.now()}.json`;
  downloadJson(name, bundle);
}

export function buildBundle(
  chain: ChainConfig,
  from: string,
  to: string,
  amount: string,
  raw: string,
  txHash?: string
): OfflineTxBundle {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    chain: chain.label,
    chainId: chain.chainId,
    from,
    to,
    amount,
    symbol: chain.nativeSymbol,
    rawTransaction: raw,
    txHash,
    explorer: txHash ? `${chain.explorer}/tx/${txHash}` : undefined,
  };
}
