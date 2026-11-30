import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Select, Table, Tabs } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import type { TabItem } from "../../components/ui/Tabs";
import { Modal } from "../../components/ui/Modal";
import * as wh from "../../services/warehouseService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatDate } from "../../lib/utils";
import type { TransferDocument, TransferStatus, Warehouse } from "../../types/entities";
import { products } from "../../services/mockData";

const statusTone: Record<TransferStatus, { tone: "warning" | "success" | "danger"; label: string }> = {
  in_transit: { tone: "warning", label: "Yolda" },
  completed: { tone: "success", label: "Tamamlandı" },
  discrepancy: { tone: "danger", label: "Fərq aşkarlandı" },
};

export default function Transfer() {
  const [docs, setDocs] = useState<TransferDocument[]>([]);
  const [all, setAll] = useState<TransferDocument[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [tab, setTab] = useState<TransferStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [productId, setProductId] = useState(""); const [qty, setQty] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);

  useEffect(() => { wh.getWarehouses().then(setWarehouses); }, []);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [filtered, everything] = await Promise.all([wh.getTransfers(tab), wh.getTransfers("all")]);
      setDocs(filtered); setAll(everything);
    } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const tabs: TabItem[] = [
    { value: "all", label: "Hamısı", count: all.length },
    { value: "in_transit", label: "Yolda", count: all.filter((d) => d.status === "in_transit").length },
    { value: "completed", label: "Tamamlandı", count: all.filter((d) => d.status === "completed").length },
    { value: "discrepancy", label: "Fərq aşkarlandı", count: all.filter((d) => d.status === "discrepancy").length },
  ];

  async function onAccept(id: string) {
    setAcceptingId(id);
    try {
      await wh.acceptTransfer(id);
      push("success", "Transfer qəbul edildi");
      load();
    } catch (e) { push("error", friendlyErrorMessage(e)); } finally { setAcceptingId(null); }
  }

  async function onCreate() {
    setFormError(null);
    if (!from || !to) { setFormError("Anbarları seçin"); return; }
    if (from === to) { setFormError("Göndərən və qəbul edən anbar eyni ola bilməz"); return; }
    if (!productId || qty <= 0) { setFormError("Məhsul və miqdar düzgün deyil"); return; }
    setSaving(true);
    try {
      await wh.createTransfer({ fromWarehouseId: from, toWarehouseId: to, lines: [{ productId, qty }] });
      push("success", "Yeni transfer yaradıldı");
      setNewOpen(false); setFrom(""); setTo(""); setProductId(""); setQty(1);
      load();
    } catch (e) { setFormError(friendlyErrorMessage(e)); } finally { setSaving(false); }
  }

  const columns: Column<TransferDocument>[] = [
    { key: "documentNo", header: "Sənəd", render: (d) => <span className="font-medium text-ink-900">{d.documentNo}</span> },
    { key: "fromWarehouseName", header: "Göndərən", render: (d) => d.fromWarehouseName },
    { key: "toWarehouseName", header: "Qəbul edən", render: (d) => d.toWarehouseName },
    { key: "itemCount", header: "Məhsul sayı", render: (d) => d.itemCount },
    { key: "totalQty", header: "Miqdar", render: (d) => d.totalQty },
    { key: "status", header: "Status", render: (d) => <Badge tone={statusTone[d.status].tone}>{statusTone[d.status].label}</Badge> },
    { key: "date", header: "Tarix", render: (d) => formatDate(d.date) },
    { key: "actions", header: "", align: "right", render: (d) =>
      d.status === "in_transit" ? (
        <Button size="sm" variant="secondary" loading={acceptingId === d.id} onClick={() => onAccept(d.id)}>Qəbul et</Button>
      ) : (
        <Button size="sm" variant="ghost">Bax</Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Anbar Əməliyyatları" }, { label: "Transfer" }]}
        title="Transfer (Anbarlar arası)"
        description="Məxaric (göndərmə) və Mədaxil (qəbul) iki ayrı təsdiq addımından ibarətdir; audit izi qorunur."
        actions={<Button onClick={() => setNewOpen(true)}>+ Yeni Transfer</Button>}
      />

      <div className="mb-4"><Tabs items={tabs} value={tab} onChange={(v) => setTab(v as TransferStatus | "all")} /></div>

      <Card>
        <Table
          columns={columns}
          rows={docs}
          rowKey={(d) => d.id}
          loading={loading}
          error={error}
          onRetry={load}
          emptyTitle="Transfer tapılmadı"
          emptyDescription="Bu status üzrə hələ heç bir transfer sənədi yoxdur."
        />
      </Card>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Yeni Transfer"
        description="Anbarlar arası mal köçürməsi üçün göndərən/qəbul edən anbarı və məhsulu seçin."
        footer={<><Button variant="secondary" onClick={() => setNewOpen(false)}>Ləğv et</Button><Button onClick={onCreate} loading={saving}>Transferi başlat</Button></>}
      >
        {formError && <div className="mb-4 rounded-[var(--radius-control)] bg-danger-100 text-danger-700 text-sm px-3 py-2.5">{formError}</div>}
        <div className="grid grid-cols-2 gap-4">
          <Select label="Göndərən anbar" required value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Seçin">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
          <Select label="Qəbul edən anbar" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="Seçin">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
          <div className="col-span-2">
            <Select label="Məhsul" required value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="Seçin">
              {products.slice(0, 15).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </Select>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-700">Miqdar</span>
            <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="h-10 rounded-[var(--radius-control)] border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500" />
          </label>
        </div>
      </Modal>
    </div>
  );
}
