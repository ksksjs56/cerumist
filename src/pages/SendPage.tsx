import { useAtom, useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../hooks/useToast";
import { CHAINS } from "../lib/chains";
import { analyzeAddress } from "../lib/risk";
import { formatAmount, suggestGasPrice } from "../lib/rpc";
import { signTransfer } from "../lib/tokenCore";
import { buildBundle, exportOfflineTx } from "../lib/txExport";
import { formatGwei, normalizeAddr } from "../lib/utils";
import { chainAtom, recipientsAtom, sessionAtom } from "../store/atoms";

export function SendPage() {
  const toast = useToast();
  const session = useAtomValue(sessionAtom)!;
  const [chainId] = useAtom(chainAtom);
  const [recipients] = useAtom(recipientsAtom);
  const chain = CHAINS[chainId];

  const [step, setStep] = useState<1 | 2>(1);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [gasPrice, setGasPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [riskMsg, setRiskMsg] = useState<string[]>([]);

  useEffect(() => {
    void suggestGasPrice(chain).then(setGasPrice).catch(() => setGasPrice("0"));
  }, [chain]);

  async function goStep2() {
    try {
      normalizeAddr(to);
    } catch {
      toast.err("地址格式无效");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.err("请输入有效金额");
      return;
    }
    const risk = await analyzeAddress(chain, to, session.address);
    setRiskMsg(risk.messages);
    if (risk.level === "block") {
      toast.err(risk.messages[0] || "地址被拦截");
      return;
    }
    if (risk.level === "warn") toast.info("检测到风险项，请确认");
    setStep(2);
  }

  async function submit() {
    setBusy(true);
    try {
      const normalized = normalizeAddr(to);
      const { raw, txHash } = await signTransfer(
        session,
        password,
        chain,
        normalized,
        amount,
        !offlineOnly
      );
      const bundle = buildBundle(chain, session.address, normalized, amount, raw, txHash);
      exportOfflineTx(bundle);
      if (offlineOnly) {
        toast.ok("已导出离线签名包（未广播）");
      } else if (txHash) {
        toast.ok("交易已广播");
        if (navigator.share) {
          try {
            await navigator.share({
              title: "CeruMist 转账",
              text: `${amount} ${chain.nativeSymbol} → ${normalized}`,
              url: bundle.explorer,
            });
          } catch {
            /* cancelled */
          }
        }
      }
      setStep(1);
      setTo("");
      setAmount("");
      setPassword("");
      setConfirm(false);
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "失败");
    } finally {
      setBusy(false);
    }
  }

  const fee = gasPrice ? formatAmount(BigInt(gasPrice) * 21000n) : "—";

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">智能速汇</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">两步完成 · 自动优化 Gas · 可导出离线签名</p>

      <div className="mt-6 flex gap-2">
        {[1, 2].map((n) => (
          <span
            key={n}
            className={`rounded-pill px-3 py-1 text-xs font-bold ${
              step === n
                ? "bg-mist-500 text-white"
                : "border border-[var(--border)] text-[var(--text-muted)]"
            }`}
          >
            步骤 {n}
          </span>
        ))}
      </div>

      <div className="card-glass mt-6 p-6">
        {step === 1 ? (
          <>
            <label className="label-muted">收款地址</label>
            <input
              className="input-field"
              placeholder="0x…"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
            {recipients.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {recipients.slice(0, 6).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="rounded-pill border border-[var(--border)] px-3 py-1 text-xs font-medium"
                    onClick={() => setTo(r.address)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
            <label className="label-muted mt-4">金额 ({chain.nativeSymbol})</label>
            <input
              className="input-field"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            {riskMsg.length > 0 && (
              <ul className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                {riskMsg.map((m) => (
                  <li key={m}>· {m}</li>
                ))}
              </ul>
            )}
            <Button block className="mt-6" onClick={() => void goStep2()}>
              下一步
            </Button>
          </>
        ) : (
          <>
            <div className="rounded-xl bg-mist-50/80 p-4 text-sm dark:bg-mist-900/20">
              <p className="flex justify-between">
                <span className="text-[var(--text-muted)]">收款</span>
                <span className="max-w-[60%] break-all text-right font-mono text-xs">{to}</span>
              </p>
              <p className="mt-2 flex justify-between">
                <span className="text-[var(--text-muted)]">金额</span>
                <strong>
                  {amount} {chain.nativeSymbol}
                </strong>
              </p>
              <p className="mt-2 flex justify-between">
                <span className="text-[var(--text-muted)]">Gas 估价</span>
                <span>
                  {gasPrice ? `${formatGwei(gasPrice)} Gwei` : "—"} · 费约 {fee}{" "}
                  {chain.nativeSymbol}
                </span>
              </p>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={offlineOnly}
                onChange={(e) => setOfflineOnly(e.target.checked)}
              />
              仅离线签名导出（不广播）
            </label>
            <label className="label-muted mt-4">密码</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="mt-6 flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setStep(1)}>
                返回
              </Button>
              <Button
                className="flex-1"
                disabled={!password || busy}
                onClick={() => setConfirm(true)}
              >
                {busy ? "签名中…" : "确认签名"}
              </Button>
            </div>
          </>
        )}
      </div>

      {confirm && (
        <Modal
          title="最终确认"
          danger
          confirm="签名"
          onConfirm={() => void submit()}
          onClose={() => setConfirm(false)}
        >
          将向 {to.slice(0, 12)}… 发送 {amount} {chain.nativeSymbol}。
          {offlineOnly ? " 将导出 JSON，不会广播。" : " 链上交易不可撤销。"}
        </Modal>
      )}
    </div>
  );
}
