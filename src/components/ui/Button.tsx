import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger";
  block?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  block,
  className = "",
  children,
  ...rest
}: Props) {
  const base = block ? "w-full " : "";
  const v =
    variant === "primary"
      ? "btn-primary"
      : variant === "danger"
        ? "inline-flex items-center justify-center rounded-pill bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white"
        : "btn-ghost";
  return (
    <button type="button" className={`${base}${v} ${className}`} {...rest}>
      {children}
    </button>
  );
}
