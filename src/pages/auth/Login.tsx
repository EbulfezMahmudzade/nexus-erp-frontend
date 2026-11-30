import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { Button, Input } from "../../components/ui";

export default function Login() {
  const { login, status } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("aygun@nexus.az");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fe: typeof fieldErrors = {};
    if (!email.trim()) fe.email = "E-mail tələb olunur";
    if (!password.trim()) fe.password = "Şifrə tələb olunur";
    setFieldErrors(fe);
    if (Object.keys(fe).length) return;

    try {
      await login(email, password);
      const from = (location.state as { from?: string })?.from ?? "/dashboard";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Daxil olarkən xəta baş verdi");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 px-4">
      <div className="w-full max-w-sm bg-white rounded-[var(--radius-card)] p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-6">
          <span className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center font-bold text-sm">N</span>
          <span className="font-semibold text-lg text-ink-900">Nexus ERP</span>
        </div>
        <h1 className="text-lg font-semibold text-ink-900 mb-1">Hesabınıza daxil olun</h1>
        <p className="text-sm text-ink-500 mb-6">Davam etmək üçün məlumatlarınızı daxil edin.</p>

        {error && (
          <div className="mb-4 rounded-[var(--radius-control)] bg-danger-100 text-danger-700 text-sm px-3 py-2.5">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} placeholder="ad@sirket.az" />
          <Input label="Şifrə" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} placeholder="••••••••" />
          <Button type="submit" loading={status === "loading"} className="w-full mt-1">Daxil ol</Button>
        </form>
        <p className="text-xs text-ink-500 mt-5 text-center">Nümunə üçün istənilən e-mail və 4+ simvollu şifrə istifadə edin.</p>
      </div>
    </div>
  );
}
