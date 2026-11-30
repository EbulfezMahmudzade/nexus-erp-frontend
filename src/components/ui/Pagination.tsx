import { cn } from "../../lib/utils";
import { Select } from "./Field";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = Array.from({ length: totalPages }).map((_, i) => i + 1).slice(0, 6);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border flex-wrap gap-3">
      <div className="flex items-center gap-2 text-sm text-ink-500">
        <span>Göstərilir:</span>
        <Select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="h-8 w-20">
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
        </Select>
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-2 rounded-md text-sm text-ink-500 hover:bg-navy-50 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          Əvvəl
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn("h-8 w-8 rounded-md text-sm", p === page ? "bg-navy-900 text-white" : "text-ink-700 hover:bg-navy-50")}
          >
            {p}
          </button>
        ))}
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-2 rounded-md text-sm text-ink-500 hover:bg-navy-50 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          Next
        </button>
      </div>
    </div>
  );
}
