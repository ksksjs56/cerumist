import type { ReactNode } from "react";
import { Button } from "./Button";

interface Props {
  title: string;
  children: ReactNode;
  confirm?: string;
  cancel?: string;
  danger?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
}

export function Modal({
  title,
  children,
  confirm = "确认",
  cancel = "取消",
  danger,
  onConfirm,
  onClose,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm md:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="card-glass w-full max-w-md p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">{children}</div>
        <div className="mt-6 flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose}>
            {cancel}
          </Button>
          {onConfirm && (
            <Button
              variant={danger ? "danger" : "primary"}
              className="flex-1"
              onClick={onConfirm}
            >
              {confirm}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
