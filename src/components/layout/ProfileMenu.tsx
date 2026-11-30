import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";
import { useToastStore } from "../../store/toastStore";
import { getAllBranches } from "../../services/authService";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

export function ProfileMenu({ onClose, anchor }: { onClose: () => void; anchor: "sidebar" | "header" }) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, logout, switchBranch } = useAuthStore();
  const push = useToastStore((s) => s.push);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [onClose]);

  return (
    <>
      <div
        ref={ref}
        className={cn(
          "absolute z-50 w-56 bg-white rounded-[var(--radius-card)] shadow-xl border border-border py-2 text-ink-900",
          anchor === "sidebar" ? "bottom-16 left-4" : "top-14 right-0"
        )}
      >
        <div className="px-4 py-2 border-b border-border mb-1">
          <p className="text-sm font-semibold truncate">{user?.fullName}</p>
          <p className="text-xs text-ink-500">{user?.roleLabel}</p>
        </div>
        <MenuItem label="Profilim" onClick={() => { onClose(); navigate("/profile"); }} />
        <MenuItem label="Filialı Dəyiş" onClick={() => { setBranchModal(true); }} />
        <MenuItem label="Şirkəti Dəyiş" onClick={() => { push("info", "Şirkət dəyişmə funksiyası backend hazır olduqda aktivləşəcək."); onClose(); }} />
        <MenuItem label="Tema Dəyiş" onClick={() => setDark((v) => !v)} />
        <div className="border-t border-border mt-1 pt-1">
          <MenuItem label="Çıxış" tone="danger" onClick={() => setConfirmLogout(true)} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Sistemdən çıxış"
        description="Hesabdan çıxmaq istədiyinizə əminsiniz?"
        confirmLabel="Çıxış et"
        tone="danger"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={async () => { await logout(); navigate("/login"); }}
      />

      <Modal open={branchModal} onClose={() => setBranchModal(false)} title="Filialı dəyiş" description="Aktiv işlədiyiniz filialı seçin">
        <div className="flex flex-col gap-2">
          {getAllBranches().map((b) => (
            <button
              key={b.id}
              onClick={async () => { await switchBranch(b.id); push("success", `${b.name} filialına keçdiniz`); setBranchModal(false); onClose(); }}
              className={cn("text-left h-10 px-3 rounded-[var(--radius-control)] border text-sm hover:bg-navy-50", user?.activeBranch.id === b.id ? "border-navy-900 bg-navy-50 font-medium" : "border-border")}
            >
              {b.name}
            </button>
          ))}
        </div>
      </Modal>
      {dark && (
        <Modal open={dark} onClose={() => setDark(false)} title="Tünd tema" size="sm" footer={<Button onClick={() => setDark(false)}>Anladım</Button>}>
          <p className="text-sm text-ink-700">Tünd tema hazırda hazırlanır və tezliklə aktivləşəcək.</p>
        </Modal>
      )}
    </>
  );
}

function MenuItem({ label, onClick, tone }: { label: string; onClick: () => void; tone?: "danger" }) {
  return (
    <button
      onClick={onClick}
      className={cn("w-full text-left px-4 py-2 text-sm hover:bg-navy-50", tone === "danger" ? "text-danger-600" : "text-ink-900")}
    >
      {label}
    </button>
  );
}
