import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { PageHeader } from "../../components/layout/PageHeader";
import { Card, StatCard, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import { getDashboardSummary } from "../../services/salesService";
import { friendlyErrorMessage } from "../../services/apiError";
import { formatCurrency } from "../../lib/utils";
import type { DashboardSummary } from "../../types/entities";

// QEYD: Bu səhifə üçün Figma ekranı təqdim olunmayıb. Mövcud "Mal Qalıqları (FIFO)"
// hesabatı ilə eyni vizual dilə uyğun (chart + cədvəl) texniki struktur qurulub.
// Konkret sütun/filtr tərkibi biznes qaydası olduğundan Figma və ya backend
// kontraktı təqdim olunduqda dəqiqləşdirilməlidir.

export default function SalesReport() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try { setData(await getDashboardSummary()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  const columns: Column<{ name: string; amount: number; rank: number }>[] = [
    { key: "rank", header: "#", render: (r) => r.rank },
    { key: "name", header: "Məhsul", render: (r) => r.name },
    { key: "amount", header: "Satış həcmi", render: (r) => formatCurrency(r.amount) },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Hesabatlar" }, { label: "Satış Hesabatı" }]}
        title="Satış Hesabatı"
        description="Seçilmiş dövr üzrə satış dinamikası və məhsul üzrə bölgü."
      />

      {error ? (
        <Card className="p-10 text-center text-sm text-danger-700">{error}</Card>
      ) : loading || !data ? (
        <div className="skeleton h-96 rounded-[var(--radius-card)]" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <StatCard label="Dövr üzrə satış" value={formatCurrency(data.salesDynamics.reduce((s, p) => s + p.amount, 0))} />
            <StatCard label="Sifariş sayı" value={String(data.ordersCount)} trend={data.ordersTrend} />
            <StatCard label="Orta çek" value={formatCurrency(Math.round(data.todaySales / Math.max(1, data.ordersCount)))} />
          </div>

          <Card className="p-5 mb-4">
            <h3 className="font-semibold text-ink-900 text-sm mb-4">Satış dinamikası</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data.salesDynamics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e6ee" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Line type="monotone" dataKey="amount" stroke="#3c6fef" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <Table columns={columns} rows={data.topProducts} rowKey={(r) => String(r.rank)} emptyTitle="Məlumat yoxdur" />
          </Card>
        </>
      )}
    </div>
  );
}
