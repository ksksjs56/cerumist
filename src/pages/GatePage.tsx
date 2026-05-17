import { useAtom, useSetAtom } from "jotai";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { CHAINS, type ChainId } from "../lib/chains";
import {
  createWallet,
  exportMnemonic,
  importKeystoreFile,
  importPrivateKey,
  isBackupVerified,
  loadKeystore,
  markBackupVerified,
  unlock,
} from "../lib/tokenCore";
import { useToast } from "../hooks/useToast";
import { backupVerifiedAtom, chainAtom, sessionAtom } from "../store/atoms";

type Tab = "new" | "mnemonic" | "key" | "json";

export function GatePage() {
  const toast = useToast();
  const nav = useNavigate();
  const setSession = useSetAtom(sessionAtom);
  const [chainId, setChainId] = useAtom(chainAtom);
  const setBackupOk = useSetAtom(backupVerifiedAtom);
  const chain = CHAINS[chainId];

  const [mode, setMode] = useState<"unlock" | "import">(
    loadKeystore() ? "unlock" : "import"
  );
  const [tab, setTab] = useState<Tab>("new");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mnemonic, setMnemonic] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [json, setJson] = useState("");
  const [busy, setBusy] = useState(false);

  const [backupWords, setBackupWords] = useState<string[]>([]);
  const [quizIdx, setQuizIdx] = useState<number[]>([]);
  const [quizAns, setQuizAns] = useState<Record<number, string>>({});
  const [pendingSession, setPendingSession] = useState<Awaited<
    ReturnType<typeof createWallet>
  > | null>(null);
  const [showBackupQuiz, setShowBackupQuiz] = useState(false);

  function enterVault() {
    if (!isBackupVerified()) {
      toast.err("请先完成助记词备份校验");
      return;
    }
    nav("/vault");
  }

  async function onUnlock() {
    const ks = loadKeystore();
    if (!ks) return;
    setBusy(true);
    try {
      const s = await unlock(ks, password, chain, false);
      setSession(s);
      setBackupOk(isBackupVerified());
      toast.ok("冷匣已解锁");
      enterVault();
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "解锁失败");
    } finally {
      setBusy(false);
    }
  }

  function startBackupQuiz(words: string, session: Awaited<ReturnType<typeof createWallet>>) {
    const list = words.trim().split(/\s+/);
    const picks = [0, 2, 5].filter((i) => i < list.length);
    setBackupWords(list);
    setQuizIdx(picks);
    setQuizAns({});
    setPendingSession(session);
    setShowBackupQuiz(true);
  }

  function verifyQuiz(): boolean {
    return quizIdx.every((i) => quizAns[i]?.trim().toLowerCase() === backupWords[i]?.toLowerCase());
  }

  async function onImport() {
    if (password.length < 8) {
      toast.err("密码至少 8 位");
      return;
    }
    if (password !== confirm) {
      toast.err("两次密码不一致");
      return;
    }
    setBusy(true);
    try {
      let s: Awaited<ReturnType<typeof createWallet>>;
      if (tab === "new") {
        s = await createWallet(password, chain);
        const words = await exportMnemonic(s, password);
        startBackupQuiz(words, s);
        return;
      }
      if (tab === "mnemonic") {
        if (!mnemonic.trim()) throw new Error("请输入助记词");
        s = await createWallet(password, chain, mnemonic);
      } else if (tab === "key") {
        s = await importPrivateKey(privateKey, password, chain);
      } else {
        s = await importKeystoreFile(json, password, chain);
      }
      setSession(s);
      markBackupVerified();
      setBackupOk(true);
      toast.ok("导入成功");
      nav("/vault");
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "失败");
    } finally {
      setBusy(false);
    }
  }

  if (showBackupQuiz && pendingSession) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="card-glass p-8">
          <h1 className="text-xl font-bold">备份校验</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            请抄写助记词后，填写指定位置的单词以确认已备份。
          </p>
          <p className="mt-4 rounded-xl bg-mist-50 p-4 font-mono text-sm dark:bg-mist-900/30">
            {backupWords.join(" ")}
          </p>
          <div className="mt-6 space-y-4">
            {quizIdx.map((i) => (
              <div key={i}>
                <label className="label-muted">第 {i + 1} 个词</label>
                <input
                  className="input-field"
                  value={quizAns[i] || ""}
                  onChange={(e) => setQuizAns({ ...quizAns, [i]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <Button
            block
            className="mt-6"
            onClick={() => {
              if (!verifyQuiz()) {
                toast.err("校验词不匹配，请重试");
                return;
              }
              setSession(pendingSession);
              markBackupVerified();
              setBackupOk(true);
              setShowBackupQuiz(false);
              toast.ok("备份已确认");
              nav("/vault");
            }}
          >
            完成校验并进入
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl py-10 md:py-16">
      <div className="hero-mist text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-mist-700">CeruMist</p>
        <h1 className="mt-2 text-3xl font-bold">青雾链匣</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          轻量隐私 · 多链离线 · TokenCore 本地签名，零服务端
        </p>
      </div>

      <div className="card-glass mt-8 p-6 md:p-8">
        <label className="label-muted">默认网络</label>
        <select
          className="input-field mb-6"
          value={chainId}
          onChange={(e) => setChainId(e.target.value as ChainId)}
        >
          {Object.values(CHAINS).map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        {mode === "unlock" ? (
          <>
            <label className="label-muted">解锁密码</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void onUnlock()}
            />
            <Button block className="mt-6" disabled={busy} onClick={() => void onUnlock()}>
              {busy ? "核验中…" : "解锁冷匣"}
            </Button>
            <button
              type="button"
              className="mt-4 w-full text-center text-sm text-mist-600"
              onClick={() => setMode("import")}
            >
              导入新匣
            </button>
          </>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-4 gap-2">
              {(
                [
                  ["new", "新建"],
                  ["mnemonic", "助记词"],
                  ["key", "私钥"],
                  ["json", "JSON"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`rounded-xl py-2 text-xs font-semibold ${
                    tab === id
                      ? "bg-gradient-to-r from-mist-500 to-mist-400 text-white"
                      : "border border-[var(--border)]"
                  }`}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "mnemonic" && (
              <textarea
                className="input-field mb-4 min-h-[88px]"
                placeholder="12 / 24 词助记词"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
              />
            )}
            {tab === "key" && (
              <input
                type="password"
                className="input-field mb-4"
                placeholder="64 位 hex 私钥"
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
              />
            )}
            {tab === "json" && (
              <textarea
                className="input-field mb-4 min-h-[88px]"
                placeholder="Keystore JSON"
                value={json}
                onChange={(e) => setJson(e.target.value)}
              />
            )}

            <label className="label-muted">密码</label>
            <input
              type="password"
              className="input-field mb-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label className="label-muted">确认密码</label>
            <input
              type="password"
              className="input-field"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <Button block className="mt-6" disabled={busy} onClick={() => void onImport()}>
              {busy ? "本地加密中…" : tab === "new" ? "生成冷匣" : "导入并加密"}
            </Button>
            {loadKeystore() && (
              <button
                type="button"
                className="mt-4 w-full text-center text-sm text-mist-600"
                onClick={() => setMode("unlock")}
              >
                已有匣，去解锁
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
