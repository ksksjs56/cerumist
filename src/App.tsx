import { useAtom } from "jotai";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ToastHost } from "./components/ToastHost";
import { GatePage } from "./pages/GatePage";
import { LabelsPage } from "./pages/LabelsPage";
import { PrefsPage } from "./pages/PrefsPage";
import { SendPage } from "./pages/SendPage";
import { VaultPage } from "./pages/VaultPage";
import { sessionAtom, themeAtom } from "./store/atoms";

function RequireSession({ children }: { children: React.ReactNode }) {
  const [session] = useAtom(sessionAtom);
  if (!session) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const [theme] = useAtom(themeAtom);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <ToastHost />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<GatePage />} />
          <Route
            path="/vault"
            element={
              <RequireSession>
                <VaultPage />
              </RequireSession>
            }
          />
          <Route
            path="/send"
            element={
              <RequireSession>
                <SendPage />
              </RequireSession>
            }
          />
          <Route
            path="/labels"
            element={
              <RequireSession>
                <LabelsPage />
              </RequireSession>
            }
          />
          <Route
            path="/prefs"
            element={
              <RequireSession>
                <PrefsPage />
              </RequireSession>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
