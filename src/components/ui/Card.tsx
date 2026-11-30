import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("bg-surface rounded-[var(--radius-card)] border border-border", className)}>
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  trend?: number;
  icon?: ReactNode;
  accent?: "danger";
}

export function StatCard({ label, value, trend, icon, accent }: StatCardProps) {
  return (
    <Card className={cn("p-4 flex flex-col gap-3", accent === "danger" && "border-l-4 border-l-danger-600")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-500">{label}</span>
        {icon && (
          <span className={cn("h-7 w-7 rounded-md flex items-center justify-center", accent === "danger" ? "bg-danger-100 text-danger-600" : "bg-navy-50 text-navy-700")}>
            {icon}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold text-ink-900">{value}</span>
        {trend !== undefined && (
          <span className={cn("flex items-center gap-0.5 text-xs font-medium", trend >= 0 ? "text-success-700" : "text-danger-700")}>
            {trend >= 0 ? "↗" : "↘"} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </Card>
  );
}
