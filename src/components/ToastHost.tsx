import { useAtom } from "jotai";
import { useEffect } from "react";
import { toastAtom } from "../store/atoms";

export function ToastHost() {
  const [toast, setToast] = useAtom(toastAtom);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  if (!toast) return null;

  const border =
    toast.type === "ok"
      ? "border-emerald-400"
      : toast.type === "err"
        ? "border-rose-400"
        : "border-mist-400";

  return (
    <div
      className={`fixed bottom-24 left-1/2 z-[100] -translate-x-1/2 rounded-pill border bg-[var(--bg-card)] px-5 py-3 text-sm font-medium shadow-soft ${border}`}
    >
      {toast.msg}
    </div>
  );
}
