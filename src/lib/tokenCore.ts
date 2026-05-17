import { Wallet } from "ethers";
import type { ChainConfig } from "./chains";
import { normalizePrivateKey } from "./utils";
import { broadcastRaw, parseAmount, suggestGasPrice } from "./rpc";
import {
  ETH_PATH,
  cache_keystore,
  clear_cached_keystore,
  create_keystore,
  derive_accounts,
  export_mnemonic,
  initTcxWasm,
  sign_tx,
} from "./tcxWasm";

const KS = "cerumist-keystore";
const CHAIN = "cerumist-chain";
const BACKUP = "cerumist-backup-verified";
const FAV = "cerumist-fav-chains";
const HIDE_MINOR = "cerumist-hide-minor";
const LABELS = "cerumist-labels";
const RECIPIENTS = "cerumist-recipients";

export interface WalletSession {
  address: string;
  keystoreJson: string;
  derivationPath: string;
}

export interface SignResult {
  signature?: string;
  signedTransaction?: string;
  rawTransaction?: string;
}

function parseTcx(raw: string, fb: string): string {
  const t = raw?.trim() ?? "";
  if (!t) throw new Error(fb);
  if (t.startsWith("{") && t.includes('"error"')) {
    const o = JSON.parse(t) as { error?: string };
    if (o.error) throw new Error(o.error);
  }
  return t;
}

export async function ensureTcx(): Promise<void> {
  await initTcxWasm();
}

export function loadKeystore(): string | null {
  try {
    return localStorage.getItem(KS);
  } catch {
    return null;
  }
}

export function saveKeystore(json: string): void {
  localStorage.setItem(KS, json);
}

export function clearWallet(): void {
  localStorage.removeItem(KS);
  localStorage.removeItem(BACKUP);
  clear_cached_keystore();
}

export function loadChainId(): string | null {
  return localStorage.getItem(CHAIN);
}

export function saveChainId(id: string): void {
  localStorage.setItem(CHAIN, id);
}

export function isBackupVerified(): boolean {
  return localStorage.getItem(BACKUP) === "1";
}

export function markBackupVerified(): void {
  localStorage.setItem(BACKUP, "1");
}

export function loadFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAV) || "[]") as string[];
  } catch {
    return ["eth", "bsc", "base", "sepolia"];
  }
}

export function saveFavorites(ids: string[]): void {
  localStorage.setItem(FAV, JSON.stringify(ids));
}

export function loadHideMinor(): boolean {
  return localStorage.getItem(HIDE_MINOR) === "1";
}

export function saveHideMinor(v: boolean): void {
  localStorage.setItem(HIDE_MINOR, v ? "1" : "0");
}

export interface AddressLabel {
  address: string;
  label: string;
}

export function loadLabels(): AddressLabel[] {
  try {
    return JSON.parse(localStorage.getItem(LABELS) || "[]");
  } catch {
    return [];
  }
}

export function saveLabels(list: AddressLabel[]): void {
  localStorage.setItem(LABELS, JSON.stringify(list));
}

export interface Recipient {
  id: string;
  label: string;
  address: string;
  chainId?: string;
}

export function loadRecipients(): Recipient[] {
  try {
    return JSON.parse(localStorage.getItem(RECIPIENTS) || "[]");
  } catch {
    return [];
  }
}

export function saveRecipients(list: Recipient[]): void {
  localStorage.setItem(RECIPIENTS, JSON.stringify(list));
}

export async function generateMnemonic(): Promise<string> {
  await ensureTcx();
  const pass = crypto.randomUUID();
  const entropy = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const ks = create_keystore(JSON.stringify({ password: pass, entropy, network: "MAINNET" }));
  const { mnemonic } = JSON.parse(
    export_mnemonic(JSON.stringify({ keystoreJson: ks, key: pass }))
  ) as { mnemonic: string };
  clear_cached_keystore();
  if (!mnemonic) throw new Error("助记词生成失败");
  return mnemonic;
}

export async function createWallet(
  password: string,
  chain: ChainConfig,
  mnemonic?: string
): Promise<WalletSession> {
  await ensureTcx();
  const p: Record<string, string> = { password, network: chain.tcxNetwork };
  if (mnemonic?.trim()) p.mnemonic = mnemonic.trim();
  const ks = parseTcx(create_keystore(JSON.stringify(p)), "创建失败");
  return unlock(ks, password, chain, true);
}

export async function importKeystoreFile(
  json: string,
  password: string,
  chain: ChainConfig
): Promise<WalletSession> {
  const t = json.trim();
  if (!t.startsWith("{")) throw new Error("Keystore JSON 无效");
  JSON.parse(t);
  return unlock(t, password, chain, true);
}

export async function importPrivateKey(
  hex: string,
  password: string,
  chain: ChainConfig
): Promise<WalletSession> {
  const pk = normalizePrivateKey(hex);
  const w = new Wallet(pk);
  const ks = await w.encrypt(password);
  const s = await unlock(ks, password, chain, true);
  if (s.address.toLowerCase() !== w.address.toLowerCase()) {
    throw new Error("私钥派生地址不一致");
  }
  return s;
}

export async function unlock(
  keystoreJson: string,
  password: string,
  chain: ChainConfig,
  persist = true
): Promise<WalletSession> {
  await ensureTcx();
  cache_keystore(keystoreJson);
  const accounts = JSON.parse(
    derive_accounts(
      JSON.stringify({
        key: password,
        derivations: [
          {
            chain: chain.tcxChain,
            derivationPath: ETH_PATH,
            chainId: chain.chainId,
            network: chain.tcxNetwork,
          },
        ],
      })
    )
  ) as { address: string; derivationPath: string }[];

  const a = accounts[0];
  if (!a?.address) throw new Error("地址派生失败，请检查密码");

  if (persist) saveKeystore(keystoreJson);
  return {
    address: a.address,
    keystoreJson,
    derivationPath: a.derivationPath || ETH_PATH,
  };
}

export function disconnect(): void {
  clear_cached_keystore();
}

export async function exportMnemonic(session: WalletSession, password: string): Promise<string> {
  await ensureTcx();
  const { mnemonic } = JSON.parse(
    export_mnemonic(JSON.stringify({ keystoreJson: session.keystoreJson, key: password }))
  ) as { mnemonic: string };
  if (!mnemonic) throw new Error("无法导出助记词");
  return mnemonic;
}

function extractRaw(r: SignResult): string {
  const raw = r.signedTransaction || r.rawTransaction || r.signature || "";
  if (!raw) throw new Error("签名结果为空");
  return raw.startsWith("0x") ? raw : `0x${raw}`;
}

export async function signTransfer(
  session: WalletSession,
  password: string,
  chain: ChainConfig,
  to: string,
  amount: string,
  broadcast: boolean
): Promise<{ raw: string; txHash?: string }> {
  await ensureTcx();
  cache_keystore(session.keystoreJson);
  const value = parseAmount(amount).toString();
  const gasPrice = await suggestGasPrice(chain);
  const nonce = await fetchNonce(chain, session.address);

  const signed = JSON.parse(
    sign_tx(
      JSON.stringify({
        key: password,
        chain: chain.tcxChain,
        derivationPath: session.derivationPath,
        input: {
          nonce,
          gasPrice,
          gasLimit: "21000",
          to: to.trim(),
          value,
          data: "0x",
          chainId: chain.chainId,
        },
      })
    )
  ) as SignResult;

  const raw = extractRaw(signed);
  if (!broadcast) return { raw };
  const txHash = await broadcastRaw(chain, raw);
  return { raw, txHash };
}

async function fetchNonce(chain: ChainConfig, address: string): Promise<string> {
  const res = await fetch(chain.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_getTransactionCount",
      params: [address, "pending"],
    }),
  });
  const j = (await res.json()) as { result?: string };
  return BigInt(j.result || "0").toString();
}
