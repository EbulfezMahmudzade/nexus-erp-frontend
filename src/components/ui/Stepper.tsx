import { cn } from "../../lib/utils";

export interface StepItem { label: string; }

export function Stepper({ steps, activeIndex }: { steps: StepItem[]; activeIndex: number }) {
  return (
    <div className="flex items-center flex-wrap gap-2">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-2">
          <span
            className={cn(
              "h-9 px-4 inline-flex items-center gap-2 rounded-[var(--radius-pill)] text-sm font-medium border",
              i === activeIndex
                ? "bg-navy-900 text-white border-navy-900"
                : i < activeIndex
                ? "bg-navy-50 text-navy-700 border-navy-100"
                : "bg-white text-ink-500 border-border"
            )}
          >
            <span className={cn("h-4 w-4 rounded-full flex items-center justify-center text-[10px]", i === activeIndex ? "bg-white/20" : i < activeIndex ? "bg-navy-700 text-white" : "bg-canvas")}>
              {i < activeIndex ? "✓" : i + 1}
            </span>
            {step.label}
          </span>
          {i < steps.length - 1 && <span className="text-ink-300">→</span>}
        </div>
      ))}
    </div>
  );
}
