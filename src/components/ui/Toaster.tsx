import { useToastStore } from "../../store/toastStore";
import { cn } from "../../lib/utils";

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "rounded-[var(--radius-control)] border px-4 py-3 text-sm shadow-md bg-white flex items-start gap-2 animate-[fadeIn_.15s_ease-out]",
            t.kind === "success" && "border-success-100 text-success-700",
            t.kind === "error" && "border-danger-100 text-danger-700",
            t.kind === "info" && "border-info-100 text-info-700"
          )}
        >
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="text-ink-300 hover:text-ink-700">✕</button>
        </div>
      ))}
    </div>
  );
}
