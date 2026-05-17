import type { ChainConfig } from "./chains";

async function rpc<T>(chain: ChainConfig, method: string, params: unknown[]): Promise<T> {
  const res = await fetch(chain.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = (await res.json()) as { result?: T; error?: { message: string } };
  if (json.error) throw new Error(json.error.message || "RPC 失败");
  if (json.result === undefined) throw new Error("RPC 无数据");
  return json.result;
}

export function parseAmount(amount: string, decimals = 18): bigint {
  const t = amount.trim();
  if (!t || Number.isNaN(Number(t)) || Number(t) <= 0) throw new Error("金额无效");
  const [w, f = ""] = t.split(".");
  const pad = (f + "0".repeat(decimals)).slice(0, decimals);
  return BigInt(w) * 10n ** BigInt(decimals) + BigInt(pad || "0");
}

export function formatAmount(wei: bigint, decimals = 18, maxFrac = 6): string {
  const base = 10n ** BigInt(decimals);
  const whole = wei / base;
  const frac = wei % base;
  const fs = frac.toString().padStart(decimals, "0").replace(/0+$/, "").slice(0, maxFrac);
  return fs ? `${whole}.${fs}` : whole.toString();
}

export async function fetchBalance(chain: ChainConfig, address: string): Promise<bigint> {
  const hex = await rpc<string>(chain, "eth_getBalance", [address, "latest"]);
  return BigInt(hex);
}

export async function fetchGasPrice(chain: ChainConfig): Promise<bigint> {
  const hex = await rpc<string>(chain, "eth_gasPrice", []);
  return BigInt(hex);
}

export async function fetchBytecode(chain: ChainConfig, address: string): Promise<string> {
  return rpc<string>(chain, "eth_getCode", [address, "latest"]);
}

export async function broadcastRaw(chain: ChainConfig, raw: string): Promise<string> {
  const tx = raw.startsWith("0x") ? raw : `0x${raw}`;
  return rpc<string>(chain, "eth_sendRawTransaction", [tx]);
}

export function explorerTx(chain: ChainConfig, hash: string): string {
  return `${chain.explorer}/tx/${hash}`;
}

/** Suggest gas price with mild buffer for faster inclusion */
export async function suggestGasPrice(chain: ChainConfig): Promise<string> {
  const base = await fetchGasPrice(chain);
  const buffered = (base * 110n) / 100n;
  return buffered.toString();
}
