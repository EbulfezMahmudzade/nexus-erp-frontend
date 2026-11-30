import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortable?: boolean;
  width?: string;
  align?: "left" | "right" | "center";
}

interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onToggleRow?: (key: string) => void;
  onToggleAll?: (checked: boolean) => void;
  sort?: { field: string; direction: "asc" | "desc" };
  onSortChange?: (field: string) => void;
}

export function Table<T>({
  columns, rows, rowKey, loading, error, onRetry,
  emptyTitle = "Məlumat tapılmadı", emptyDescription = "Bu bölmədə hələ heç bir qeyd yoxdur.",
  selectable, selectedKeys, onToggleRow, onToggleAll, sort, onSortChange,
}: TableProps<T>) {
  if (error) {
    return (
      <div className="p-10">
        <ErrorState message={error} onRetry={onRetry} />
      </div>
    );
  }

  const allChecked = selectable && rows.length > 0 && rows.every((r) => selectedKeys?.has(rowKey(r)));

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-navy-50 text-ink-700 text-left">
            {selectable && (
              <th className="w-10 px-4 py-3">
                <input type="checkbox" checked={allChecked} onChange={(e) => onToggleAll?.(e.target.checked)} className="rounded border-border" />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn("px-4 py-3 font-medium whitespace-nowrap select-none", col.align === "right" && "text-right", col.sortable && "cursor-pointer hover:text-navy-900")}
                style={{ width: col.width }}
                onClick={() => col.sortable && onSortChange?.(col.key)}
              >
                <span className="inline-flex items-center gap-1">
                  {col.header}
                  {col.sortable && sort?.field === col.key && <span>{sort.direction === "asc" ? "↑" : "↓"}</span>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-t border-border">
                  {selectable && <td className="px-4 py-3"><div className="skeleton h-4 w-4 rounded" /></td>}
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3"><div className="skeleton h-4 w-full max-w-[140px] rounded" /></td>
                  ))}
                </tr>
              ))
            : rows.map((row) => {
                const key = rowKey(row);
                return (
                  <tr key={key} className="border-t border-border hover:bg-navy-50/60 transition-colors">
                    {selectable && (
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selectedKeys?.has(key) ?? false} onChange={() => onToggleRow?.(key)} className="rounded border-border" />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className={cn("px-4 py-3 align-middle", col.align === "right" && "text-right")}>
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
        </tbody>
      </table>
      {!loading && rows.length === 0 && (
        <div className="p-10">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      )}
    </div>
  );
}
