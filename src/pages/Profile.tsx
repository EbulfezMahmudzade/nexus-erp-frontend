import { PageHeader } from "../components/layout/PageHeader";
import { Card, Badge } from "../components/ui";
import { useAuthStore } from "../store/authStore";

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  return (
    <div>
      <PageHeader breadcrumb={[{ label: "Ümumi" }, { label: "Profilim" }]} title="Profilim" description="Hesab məlumatlarınız" />
      <Card className="p-6 max-w-xl">
        <div className="flex items-center gap-4 mb-6">
          <span className="h-16 w-16 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-xl font-semibold">
            {user.fullName[0]}
          </span>
          <div>
            <p className="text-lg font-semibold text-ink-900">{user.fullName}</p>
            <p className="text-sm text-ink-500">{user.roleLabel}</p>
          </div>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-ink-500 mb-1">Aktiv filial</dt>
            <dd className="text-ink-900 font-medium">{user.activeBranch.name}</dd>
          </div>
          <div>
            <dt className="text-ink-500 mb-1">Rol</dt>
            <dd><Badge tone="info">{user.roleLabel}</Badge></dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
