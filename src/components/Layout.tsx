import { useAtom } from "jotai";
import { NavLink, Outlet } from "react-router-dom";
import { CHAINS, type ChainId } from "../lib/chains";
import { chainAtom, sessionAtom, themeAtom } from "../store/atoms";
import { saveChainId } from "../lib/tokenCore";

const NAV = [
  { to: "/vault", label: "资产匣", end: false },
  { to: "/send", label: "速汇", end: false },
  { to: "/labels", label: "地址签", end: false },
  { to: "/prefs", label: "偏好", end: false },
] as const;

export function Layout() {
  const [session] = useAtom(sessionAtom);
  const [chainId, setChain] = useAtom(chainAtom);
  const [theme, setTheme] = useAtom(themeAtom);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }

  function onChainChange(id: ChainId) {
    setChain(id);
    saveChainId(id);
  }

  if (!session) return <Outlet />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-page)]/90 backdrop-blur-md">
        <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-mist-400 to-mist-600 text-lg font-bold text-white">
              C
            </div>
            <div>
              <p className="text-sm font-bold">CeruMist</p>
              <p className="text-xs text-[var(--text-muted)]">青雾链匣 · 离线签名</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="input-field !w-auto !py-2 text-xs font-semibold"
              value={chainId}
              onChange={(e) => onChainChange(e.target.value as ChainId)}
            >
              {Object.values(CHAINS).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-ghost !px-3"
              onClick={toggleTheme}
              aria-label="切换主题"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </div>
      </header>

      <main className="page-shell">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[var(--bg-card)]/95 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg justify-around px-2 py-2">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-xs font-semibold ${
                  isActive ? "bg-mist-100 text-mist-700 dark:bg-mist-900/40 dark:text-mist-300" : "text-[var(--text-muted)]"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <nav className="fixed bottom-6 left-1/2 z-40 hidden -translate-x-1/2 gap-2 rounded-pill border border-[var(--border)] bg-[var(--bg-card)] p-1.5 shadow-soft md:flex">
        {NAV.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `rounded-pill px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-gradient-to-r from-mist-500 to-mist-400 text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text)]"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
