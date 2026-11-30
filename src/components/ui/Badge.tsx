import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export type BadgeTone = "success" | "danger" | "warning" | "info" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-success-100 text-success-700",
  danger: "bg-danger-100 text-danger-700",
  warning: "bg-warning-100 text-warning-700",
  info: "bg-info-100 text-info-700",
  neutral: "bg-canvas text-ink-500",
};

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-[var(--radius-pill)] px-2.5 py-1 text-xs font-medium", toneClasses[tone])}>
      {children}
    </span>
  );
}
