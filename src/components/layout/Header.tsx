import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { ProfileMenu } from "./ProfileMenu";

export function Header({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const user = useAuthStore((s) => s.user);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) navigate(`/catalog/products?search=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-20 h-16 bg-canvas/90 backdrop-blur border-b border-border flex items-center gap-4 px-4 lg:px-6">
      <button onClick={onOpenMobileMenu} className="lg:hidden p-2 -ml-2 text-ink-700" aria-label="Menyunu aç">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      </button>

      <form onSubmit={onSearch} className="flex-1 max-w-md">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7" /><path d="M21 21l-4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Axtar..(məhsul,sifariş,müştəri)"
            className="w-full h-10 rounded-[var(--radius-control)] border border-border bg-white pl-9 pr-3 text-sm placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500"
          />
        </div>
      </form>

      <div className="flex items-center gap-1 ml-auto">
        <IconBtn label="Sürətli əməliyyat">
          <path d="M13 2L3 14h7l-1 8 11-14h-7l1-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </IconBtn>
        <IconBtn label="Bildirişlər">
          <path d="M12 3a6 6 0 00-6 6v3.5L4 16h16l-2-3.5V9a6 6 0 00-6-6zM10 20a2 2 0 004 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </IconBtn>
        <IconBtn label="Tema">
          <path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </IconBtn>

        <div className="relative ml-2">
          <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-[var(--radius-control)] hover:bg-navy-50">
            <span className="h-8 w-8 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-sm font-medium">
              {user?.fullName?.[0] ?? "A"}
            </span>
            <span className="hidden sm:block text-left">
              <span className="block text-sm font-medium text-ink-900 leading-tight">{user?.fullName}</span>
              <span className="block text-xs text-ink-500 leading-tight">{user?.activeBranch.name}</span>
            </span>
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="text-ink-500"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} anchor="header" />}
        </div>
      </div>
    </header>
  );
}

function IconBtn({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <button aria-label={label} title={label} className="h-9 w-9 flex items-center justify-center rounded-[var(--radius-control)] text-ink-700 hover:bg-navy-50">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">{children}</svg>
    </button>
  );
}
