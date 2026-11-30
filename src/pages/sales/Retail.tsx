import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Table, Tabs } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import type { TabItem } from "../../components/ui/Tabs";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Field";
import * as salesService from "../../services/salesService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatCurrency, formatDate } from "../../lib/utils";
import { products } from "../../services/mockData";
import type { RetailSale, RetailSaleStatus } from "../../types/entities";

const statusMap: Record<RetailSaleStatus, { tone: "warning" | "success" | "danger"; label: string }> = {
  pending: { tone: "warning", label: "Gözləyir" },
  completed: { tone: "success", label: "Tamamlandı" },
  cancelled: { tone: "danger", label: "Ləğv edildi" },
};

export default function Retail() {
  const [sales, setSales] = useState<RetailSale[]>([]);
  const [all, setAll] = useState<RetailSale[]>([]);
  const [tab, setTab] = useState<RetailSaleStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { load(); }, [tab]);

  async function load() {
    setLoading(true); setError(null);
    try {
      const [filtered, everything] = await Promise.all([salesService.getRetailSales(tab), salesService.getRetailSales("all")]);
      setSales(filtered); setAll(everything);
    } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  const tabs: TabItem[] = [
    { value: "all", label: "Hamısı", count: all.length },
    { value: "pending", label: "Yeni", count: all.filter((s) => s.status === "pending").length },
    { value: "completed", label: "Tamamlandı", count: all.filter((s) => s.status === "completed").length },
    { value: "cancelled", label: "Ləğv edildi", count: all.filter((s) => s.status === "cancelled").length },
  ];

  const columns: Column<RetailSale>[] = [
    { key: "orderNo", header: "Sifariş", render: (s) => <span className="font-medium text-ink-900">{s.orderNo}</span> },
    { key: "customerName", header: "Müştəri", render: (s) => s.customerName },
    { key: "branchName", header: "Filial", render: (s) => s.branchName },
    { key: "amount", header: "Məbləğ", render: (s) => formatCurrency(s.amount) },
    { key: "qty", header: "Miqdar", render: (s) => s.qty },
    { key: "status", header: "Status", render: (s) => <Badge tone={statusMap[s.status].tone}>{statusMap[s.status].label}</Badge> },
    { key: "createdAt", header: "Tarix", render: (s) => formatDate(s.createdAt) },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Satış" }, { label: "Pərakəndə satış" }]}
        title="Pərakəndə satış"
        description="Mağazadaxili sifariş əsaslı satış — POS-dan fərqli olaraq fakturalı satış prosesini əhatə edir."
        actions={<Button onClick={() => setNewOpen(true)}>+ Yeni satış</Button>}
      />
      <div className="mb-4"><Tabs items={tabs} value={tab} onChange={(v) => setTab(v as RetailSaleStatus | "all")} /></div>
      <Card>
        <Table columns={columns} rows={sales} rowKey={(s) => s.id} loading={loading} error={error} onRetry={load}
          emptyTitle="Satış tapılmadı" emptyDescription="Bu statusda hazırda heç bir sifariş yoxdur." />
      </Card>

      <NewSaleModal open={newOpen} onClose={() => setNewOpen(false)} onCreated={() => { setNewOpen(false); push("success", "Sifariş yaradıldı və gözləmə statusuna əlavə olundu"); load(); }} />
    </div>
  );
}

function NewSaleModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [customer, setCustomer] = useState("");
  const [productId, setProductId] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (open) { setCustomer(""); setProductId(""); setError(null); } }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Yeni pərakəndə satış" description="Müştəri və məhsul məlumatlarını daxil edin."
      footer={<><Button variant="secondary" onClick={onClose}>Ləğv et</Button>
        <Button onClick={() => { if (!customer || !productId) { setError("Müştəri adı və məhsul tələb olunur"); return; } onCreated(); }}>Sifarişi yarat</Button></>}>
      {error && <div className="mb-4 rounded-[var(--radius-control)] bg-danger-100 text-danger-700 text-sm px-3 py-2.5">{error}</div>}
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink-700">Müştəri adı <span className="text-danger-600">*</span></span>
          <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Ad Soyad"
            className="h-10 rounded-[var(--radius-control)] border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500" />
        </label>
        <Select label="Məhsul" required value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="Seçin">
          {products.slice(0, 15).map((p) => <option key={p.id} value={p.id}>{p.name} — {p.price} ₼</option>)}
        </Select>
      </div>
    </Modal>
  );
}
