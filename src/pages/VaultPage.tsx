import { useAtom, useAtomValue } from "jotai";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { CHAINS, CHAIN_LIST } from "../lib/chains";
import { fetchBalance, formatAmount } from "../lib/rpc";
import { shortAddr } from "../lib/utils";
import { useToast } from "../hooks/useToast";
import {
  chainAtom,
  favoritesAtom,
  hideMinorAtom,
  labelsAtom,
  sessionAtom,
} from "../store/atoms";
import { Button } from "../components/ui/Button";

export function VaultPage() {
  const toast = useToast();
  const session = useAtomValue(sessionAtom)!;
  const [chainId] = useAtom(chainAtom);
  const [favorites] = useAtom(favoritesAtom);
  const [hideMinor] = useAtom(hideMinorAtom);
  const [labels] = useAtom(labelsAtom);
  const chain = CHAINS[chainId];

  const [balance, setBalance] = useState<bigint>(0n);
  const [snapshots, setSnapshots] = useState<Record<string, string>>({});
  const [qr, setQr] = useState("");

  const visibleChains = useMemo(() => {
    let list = CHAIN_LIST;
    if (hideMinor) list = list.filter((c) => c.tier === "major");
    const favSet = new Set(favorites);
    return [...list].sort((a, b) => {
      const af = favSet.has(a.id) ? 0 : 1;
      const bf = favSet.has(b.id) ? 0 : 1;
      return af - bf || a.label.localeCompare(b.label);
    });
  }, [favorites, hideMinor]);

  const myLabel = labels.find(
    (l) => l.address.toLowerCase() === session.address.toLowerCase()
  )?.label;

  useEffect(() => {
    void fetchBalance(chain, session.address).then(setBalance);
    void QRCode.toDataURL(session.address, { width: 160, margin: 1 }).then(setQr);
  }, [chain, session.address]);

  useEffect(() => {
    let cancelled = false;
    async function snap() {
      const out: Record<string, string> = {};
      for (const c of visibleChains) {
        try {
          const wei = await fetchBalance(c, session.address);
          out[c.id] = formatAmount(wei);
        } catch {
          out[c.id] = "—";
        }
      }
      if (!cancelled) setSnapshots(out);
    }
    void snap();
    return () => {
      cancelled = true;
    };
  }, [session.address, visibleChains]);

  const totalHint = visibleChains
    .filter((c) => snapshots[c.id] && snapshots[c.id] !== "—")
    .length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section>
        <div className="rounded-xl border border-amber-200/60 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
          敏感密钥仅存于本机。大额转出前请核对网络与地址，并完成助记词离线备份。
        </div>

        <div className="hero-mist mt-4">
          <p className="text-sm text-[var(--text-muted)]">
            {chain.label} · {myLabel || "主地址"}
          </p>
          <p className="mt-1 font-mono text-xs break-all opacity-80">{session.address}</p>
          <p className="mt-4 text-4xl font-bold tracking-tight">
            {formatAmount(balance)}{" "}
            <span className="text-lg font-semibold text-mist-600">{chain.nativeSymbol}</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                void navigator.clipboard.writeText(session.address);
                toast.ok("地址已复制");
              }}
            >
              复制地址
            </Button>
          </div>
        </div>

        <div className="card-glass mt-6 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">多链资产快照</h2>
            <span className="text-xs text-[var(--text-muted)]">{totalHint} 条链已刷新</span>
          </div>
          <ul className="mt-4 divide-y divide-[var(--border)]">
            {visibleChains.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: c.color }}
                  />
                  <span className="text-sm font-medium">{c.label}</span>
                  {favorites.includes(c.id) && (
                    <span className="rounded-pill bg-mist-100 px-2 py-0.5 text-[10px] font-bold text-mist-700 dark:bg-mist-900/50">
                      常用
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {c.id === chainId
                    ? `${formatAmount(balance)} ${c.nativeSymbol}`
                    : `${snapshots[c.id] ?? "…"} ${c.nativeSymbol}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <aside className="space-y-4">
        {qr && (
          <div className="card-glass p-5 text-center">
            <p className="text-sm font-semibold">收款码</p>
            <img src={qr} alt="QR" className="mx-auto mt-3 rounded-lg" />
            <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
              {shortAddr(session.address, 8, 6)}
            </p>
          </div>
        )}
        <div className="card-glass p-5 text-sm leading-relaxed text-[var(--text-muted)]">
          <p className="font-semibold text-[var(--text)]">隐私说明</p>
          <p className="mt-2">
            余额通过公共 RPC 只读查询，不上传 Keystore。可在「偏好」中隐藏冷门链、收藏常用网络。
          </p>
        </div>
      </aside>
    </div>
  );
}
