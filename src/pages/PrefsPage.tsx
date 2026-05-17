import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../hooks/useToast";
import { CHAIN_LIST } from "../lib/chains";
import { clearWallet, disconnect, saveFavorites, saveHideMinor } from "../lib/tokenCore";
import {
  favoritesAtom,
  hideMinorAtom,
  sessionAtom,
  themeAtom,
} from "../store/atoms";
import { useState } from "react";

export function PrefsPage() {
  const toast = useToast();
  const nav = useNavigate();
  const session = useAtomValue(sessionAtom);
  const [favorites, setFavorites] = useAtom(favoritesAtom);
  const [hideMinor, setHideMinor] = useAtom(hideMinorAtom);
  const [theme, setTheme] = useAtom(themeAtom);
  const setSession = useSetAtom(sessionAtom);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  function toggleFav(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    saveFavorites(next);
  }

  function toggleHideMinor() {
    const next = !hideMinor;
    setHideMinor(next);
    saveHideMinor(next);
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }

  function logout() {
    disconnect();
    clearWallet();
    setSession(null);
    setLogoutConfirm(false);
    toast.info("已锁定冷匣");
    nav("/");
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">偏好与安全</h1>

      <section className="card-glass p-6">
        <h2 className="font-semibold">外观</h2>
        <Button variant="ghost" className="mt-4" onClick={toggleTheme}>
          切换为{theme === "light" ? "暗夜" : "白昼"}模式
        </Button>
      </section>

      <section className="card-glass p-6">
        <h2 className="font-semibold">链展示</h2>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={hideMinor} onChange={toggleHideMinor} />
          隐藏冷门链（仅显示主流网络）
        </label>
        <p className="label-muted mt-4">收藏常用链（置顶）</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CHAIN_LIST.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`rounded-pill px-3 py-1.5 text-xs font-semibold ${
                favorites.includes(c.id)
                  ? "bg-mist-500 text-white"
                  : "border border-[var(--border)]"
              }`}
              onClick={() => toggleFav(c.id)}
            >
              {c.short}
            </button>
          ))}
        </div>
      </section>

      <section className="card-glass p-6">
        <h2 className="font-semibold">冷匣</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          退出将清除本机 Keystore 缓存，请确保已离线备份助记词。
        </p>
        <Button variant="danger" block className="mt-4" onClick={() => setLogoutConfirm(true)}>
          锁定并退出
        </Button>
      </section>

      <p className="text-center text-xs text-[var(--text-muted)]">
        CeruMist · TokenCore · 参考{" "}
        <a
          href="https://github.com/consenlabs/token-ui"
          className="text-mist-600 underline"
          target="_blank"
          rel="noreferrer"
        >
          token-ui
        </a>
      </p>

      {logoutConfirm && session && (
        <Modal
          title="确认退出"
          danger
          confirm="退出"
          onConfirm={logout}
          onClose={() => setLogoutConfirm(false)}
        >
          退出后需重新导入或解锁。确定继续？
        </Modal>
      )}
    </div>
  );
}
