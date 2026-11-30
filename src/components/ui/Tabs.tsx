import { cn } from "../../lib/utils";

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
}

export function Tabs({ items, value, onChange }: TabsProps) {
  return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      {items.map((item, i) => (
        <div key={item.value} className="flex items-center gap-2">
          <button
            onClick={() => onChange(item.value)}
            className={cn(
              "h-9 px-4 rounded-[var(--radius-pill)] text-sm font-medium border transition-colors",
              value === item.value
                ? "bg-navy-900 text-white border-navy-900"
                : "bg-white text-ink-700 border-border hover:bg-navy-50"
            )}
          >
            {item.label}
            {item.count !== undefined && <span className="ml-1 opacity-80">({item.count})</span>}
          </button>
          {i < items.length - 1 && <span className="text-ink-300">→</span>}
        </div>
      ))}
    </div>
  );
}
