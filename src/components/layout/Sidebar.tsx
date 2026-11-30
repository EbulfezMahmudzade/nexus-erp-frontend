import { NavLink, useNavigate } from "react-router-dom";
import { navGroups } from "./navConfig";
import { NavIcon } from "./navIcons";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";
import { useState } from "react";
import { ProfileMenu } from "./ProfileMenu";

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onCloseMobile} />}
      <aside
        className={cn(
          "fixed lg:sticky top-0 h-screen w-64 shrink-0 bg-navy-900 text-white flex flex-col z-40 transition-transform",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center gap-2 px-5 h-16 shrink-0">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 group">
            <span className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-sm">N</span>
            <span className="font-semibold tracking-tight">Nexus ERP</span>
          </button>
        </div>

        <div className="px-4 pb-3">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn("flex items-center justify-between h-10 px-3 rounded-[var(--radius-control)] text-sm font-medium border",
                isActive ? "bg-white text-navy-900 border-white" : "bg-transparent text-white/85 border-white/25 hover:border-white/50")
            }
          >
            Ümumi
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </NavLink>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="text-xs uppercase tracking-wide text-white/40 px-2 mb-2">{group.title}</p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 h-10 px-3 rounded-[var(--radius-control)] text-sm transition-colors",
                        isActive ? "bg-white text-navy-900 font-medium" : "text-white/80 hover:bg-white/10 hover:text-white"
                      )
                    }
                  >
                    <NavIcon name={item.icon} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="relative px-4 py-4 border-t border-white/10 shrink-0">
          <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 w-full text-left hover:bg-white/10 rounded-[var(--radius-control)] px-2 py-1.5 -mx-2">
            <span className="h-7 w-7 rounded-full bg-white/15 flex items-center justify-center text-xs font-medium">
              {user?.fullName?.[0] ?? "A"}
            </span>
            <span className="text-sm text-white/85 truncate">{user?.fullName?.split(" ")[0] ?? "İstifadəçi"} {user?.fullName?.split(" ")[1]?.[0] ?? ""}</span>
          </button>
          {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} anchor="sidebar" />}
        </div>
      </aside>
    </>
  );
}
