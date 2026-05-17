import { getAddress, isAddress } from "ethers";

export function shortAddr(a: string, h = 6, t = 4): string {
  return a.length > h + t + 2 ? `${a.slice(0, h)}…${a.slice(-t)}` : a;
}

export function normalizeAddr(input: string): string {
  const t = input.trim();
  if (!isAddress(t)) throw new Error("地址格式无效");
  return getAddress(t);
}

export function normalizePrivateKey(hex: string): string {
  const raw = hex.trim().replace(/^0x/i, "");
  if (!/^[0-9a-fA-F]{64}$/.test(raw)) throw new Error("私钥须为 64 位十六进制");
  return `0x${raw}`;
}

export function formatGwei(wei: string): string {
  const g = Number(BigInt(wei)) / 1e9;
  return g < 0.01 ? g.toExponential(2) : g.toFixed(2);
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
