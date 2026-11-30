import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, CartesianGrid } from "recharts";
import { PageHeader } from "../components/layout/PageHeader";
import { Card, StatCard, Badge } from "../components/ui";
import { getDashboardSummary } from "../services/salesService";
import { friendlyErrorMessage } from "../services/apiError";
import { formatCurrency } from "../lib/utils";
import type { DashboardSummary } from "../types/entities";
import { useAuthStore } from "../store/authStore";

const PIE_COLORS = ["#0d1c46", "#3c6fef", "#8fb0f5", "#c7d7fb"];

export default function Dashboard() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((s) => s.user);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try {
      setData(await getDashboardSummary());
    } catch (e) {
      setError(friendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toLocaleDateString("az-AZ", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div>
      <PageHeader breadcrumb={[{ label: "Ana Səhifə" }]} title={`Xoş gəldin, ${user?.fullName?.split(" ")[0] ?? ""}!`} description={`${user?.activeBranch.name} · Bu gün, ${today}`} />

      {error && <Card className="p-6 mb-6 text-center text-sm text-danger-700">{error}</Card>}

      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-[var(--radius-card)]" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Bugünkü Satış" value={formatCurrency(data.todaySales)} trend={data.todaySalesTrend} icon={<Glyph d="M3 3v18h18M7 15l4-4 3 3 5-6" />} />
            <StatCard label="Sifarişlər" value={String(data.ordersCount)} trend={data.ordersTrend} icon={<Glyph d="M6 6h15l-2 9H8L6 6zm0 0L5 3H2" />} />
            <StatCard label="Anbar Dəyəri" value={formatCurrency(data.warehouseValue)} trend={data.warehouseValueTrend} icon={<Glyph d="M4 7h16v13H4zM4 7l2-4h12l2 4" />} />
            <StatCard label="Diqqət tələb edən mallar" value={String(data.attentionItemsCount)} trend={data.attentionItemsTrend} accent="danger" icon={<Glyph d="M12 8v5M12 16h.01M10.3 3.9L2.8 17a1.5 1.5 0 001.3 2.2h16a1.5 1.5 0 001.3-2.2L13.7 3.9a1.5 1.5 0 00-2.6 0z" />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <Card className="p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-ink-900 text-sm">Satış Dinamikası</h3>
                  <p className="text-xs text-ink-500">Son 14 gün üzrə</p>
                </div>
                <Badge tone="success">+18% həftəlik</Badge>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data.salesDynamics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3e6ee" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Line type="monotone" dataKey="amount" stroke="#3c6fef" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold text-ink-900 text-sm mb-1">Kateqoriya üzrə satış</h3>
              <p className="text-xs text-ink-500 mb-4">Bu ay</p>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={data.categoryBreakdown} dataKey="percent" nameKey="category" innerRadius={45} outerRadius={70} paddingAngle={2}>
                    {data.categoryBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${Number(v)}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {data.categoryBreakdown.map((c, i) => (
                  <div key={c.category} className="flex items-center gap-1.5 text-xs text-ink-700">
                    <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {c.category}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <Card className="p-5">
              <h3 className="font-semibold text-ink-900 text-sm mb-4">Ən çox satılan məhsullar</h3>
              <div className="space-y-3">
                {data.topProducts.map((p) => (
                  <div key={p.rank} className="flex items-center gap-3">
                    <span className="text-xs text-ink-400 w-4">{String(p.rank).padStart(2, "0")}</span>
                    <span className="flex-1 text-sm text-ink-900">{p.name}</span>
                    <span className="h-1.5 w-24 rounded-full bg-canvas overflow-hidden hidden sm:block">
                      <span className="block h-full bg-navy-700 rounded-full" style={{ width: `${Math.min(100, p.amount / 1.3)}%` }} />
                    </span>
                    <Badge tone="info">{formatCurrency(p.amount)}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold text-ink-900 text-sm mb-4">Kritik Stok Səviyyəsi</h3>
              <div className="space-y-3">
                {data.criticalStock.map((s, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-ink-900">{s.productName}</p>
                      <p className="text-xs text-ink-500">{s.warehouseName}</p>
                    </div>
                    <Badge tone="warning">Az qalıb</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5">
              <h3 className="font-semibold text-ink-900 text-sm mb-4">Filial Müqayisəsi</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.branchComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3e6ee" vertical={false} />
                  <XAxis dataKey="branchName" tick={{ fontSize: 11, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7488" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="value" fill="#0d1c46" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold text-ink-900 text-sm mb-4">Son əməliyyatlar</h3>
              <div className="space-y-3">
                {data.recentActivity.map((a) => (
                  <div key={a.id} className="flex items-start gap-3">
                    <span className="h-6 w-6 rounded-full bg-navy-50 text-navy-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Glyph d="M12 7v5l3 3" className="scale-75" />
                    </span>
                    <div>
                      <p className="text-sm text-ink-900">{a.message}</p>
                      <p className="text-xs text-ink-500">{a.timeAgo}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function Glyph({ d, className }: { d: string; className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className={className}>
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
