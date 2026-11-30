import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface PageHeaderProps {
  breadcrumb: { label: string; to?: string }[];
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ breadcrumb, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 mb-6">
      <nav className="flex items-center gap-1.5 text-sm text-ink-500">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="mr-0.5"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" stroke="currentColor" strokeWidth="1.6" /></svg>
        {breadcrumb.map((b, i) => (
          <span key={b.label} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-ink-300">/</span>}
            {b.to ? <Link to={b.to} className="hover:text-navy-700">{b.label}</Link> : <span>{b.label}</span>}
          </span>
        ))}
      </nav>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">{title}</h1>
          {description && <p className="text-sm text-ink-500 mt-1 max-w-2xl">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
