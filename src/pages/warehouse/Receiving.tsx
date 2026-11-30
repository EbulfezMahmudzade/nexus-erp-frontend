import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Select, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import { Stepper } from "../../components/ui/Stepper";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import * as wh from "../../services/warehouseService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { warehouses, suppliers } from "../../services/mockData";
import type { ReceivingDocument, ReceivingLine, ReceivingStatus } from "../../types/entities";

const steps = [
  { label: "Sifariş göndərildi" },
  { label: "Fiziki qəbul (bu ekran)" },
  { label: "Faktura daxil edilir" },
  { label: "Anbar qalığı yenilənir" },
];

const statusMap: Record<ReceivingStatus, { tone: "success" | "warning" | "danger"; label: string }> = {
  draft: { tone: "warning", label: "Qaralama" },
  completed: { tone: "success", label: "Tamamlandı" },
  partially_completed: { tone: "warning", label: "Qismən tamamlandı" },
  not_completed: { tone: "danger", label: "Tamamlanmadı" },
};

const demoLines: ReceivingLine[] = [
  { id: "l1", productId: "prod-2", productSku: "021231", productName: "Dəri kəmər", orderedQty: 50, actualQty: 50 },
  { id: "l2", productId: "prod-2b", productSku: "021231", productName: "Dəri kəmər", orderedQty: 50, actualQty: 50 },
  { id: "l3", productId: "prod-2c", productSku: "021231", productName: "Dəri kəmər", orderedQty: 50, actualQty: 48 },
  { id: "l4", productId: "prod-2d", productSku: "021231", productName: "Dəri kəmər", orderedQty: 50, actualQty: 50 },
  { id: "l5", productId: "prod-2e", productSku: "021231", productName: "Dəri kəmər", orderedQty: 50, actualQty: 50 },
];

export default function Receiving() {
  const [recent, setRecent] = useState<ReceivingDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "");
  const [supplierId, setSupplierId] = useState("");
  const [lines, setLines] = useState<ReceivingLine[]>(demoLines);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try { setRecent(await wh.getReceivingDocuments()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  function onActualChange(lineId: string, value: string) {
    const n = Math.max(0, Number(value) || 0);
    setLines((prev) => prev.map((l) => (l.id === lineId ? { ...l, actualQty: n } : l)));
  }

  async function onConfirm() {
    setConfirming(true);
    try {
      const { hasDiscrepancy } = await wh.confirmReceiving(lines.map((l) => ({ orderedQty: l.orderedQty, actualQty: l.actualQty })));
      push(hasDiscrepancy ? "info" : "success", hasDiscrepancy
        ? "Mədaxil təsdiqləndi — sifariş ilə faktiki miqdar arasında fərq var, yoxlanış tələb olunur"
        : "Mədaxil uğurla təsdiqləndi, anbar qalığı yeniləndi");
      setConfirmOpen(false);
      load();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setConfirming(false);
    }
  }

  const lineColumns: Column<ReceivingLine>[] = [
    { key: "productName", header: "Məhsul", render: (l) => (
      <div><p className="text-accent-600 text-xs">{l.productSku}</p><p className="text-ink-900">{l.productName}</p></div>
    ) },
    { key: "orderedQty", header: "Sifariş", render: (l) => l.orderedQty },
    { key: "actualQty", header: "Faktiki", render: (l) => (
      <input type="number" min={0} value={l.actualQty} onChange={(e) => onActualChange(l.id, e.target.value)}
        className="h-9 w-20 rounded-[var(--radius-control)] border border-border px-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500" />
    ) },
    { key: "diff", header: "Fərq", render: (l) => {
      const diff = l.actualQty - l.orderedQty;
      return <Badge tone={diff === 0 ? "success" : "danger"}>{diff}</Badge>;
    } },
  ];

  const docColumns: Column<ReceivingDocument>[] = [
    { key: "documentNo", header: "Sənəd", render: (d) => <span className="font-medium text-ink-900">{d.documentNo}</span> },
    { key: "supplierName", header: "Təchizatçı", render: (d) => d.supplierName },
    { key: "warehouseName", header: "Anbar", render: (d) => d.warehouseName },
    { key: "status", header: "Status", render: (d) => <Badge tone={statusMap[d.status].tone}>{statusMap[d.status].label}</Badge> },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Anbar Əməliyyatları" }, { label: "Qəbul Aktı(Mədaxil)" }]}
        title="Qəbul Aktı (Mədaxil)"
        description="Təchizatçıdan gələn malın anbara fiziki qəbulu. Faktiki miqdar sifariş miqdarı ilə tutuşdurulur (three-way matching)."
      />

      <div className="mb-6 overflow-x-auto"><Stepper steps={steps} activeIndex={1} /></div>

      <Card className="p-5 mb-6">
        <h3 className="font-semibold text-ink-900 text-sm mb-4">Yeni Qəbul Aktı</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <Select label="Anbar" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
          <Select label="Təchizatçı" value={supplierId} onChange={(e) => setSupplierId(e.target.value)} placeholder="Seçin">
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <p className="text-sm font-medium text-ink-700 mb-2">Məhsullar</p>
        <div className="border border-border rounded-[var(--radius-control)] overflow-hidden">
          <Table columns={lineColumns} rows={lines} rowKey={(l) => l.id} />
        </div>
        <div className="flex gap-3 mt-4">
          <Button onClick={() => setConfirmOpen(true)}>Mədaxili Təsdiqlə</Button>
          <Button variant="secondary" onClick={() => push("info", "Qaralama yadda saxlanıldı")}>Qaralama kimi saxla</Button>
        </div>
      </Card>

      <h3 className="font-semibold text-ink-900 text-sm mb-3">Son Qəbul Aktları</h3>
      <Card>
        <Table columns={docColumns} rows={recent} rowKey={(d) => d.id} loading={loading} error={error} onRetry={load}
          emptyTitle="Hələ qəbul aktı yoxdur" emptyDescription="Yeni mədaxil təsdiqlədikdə burada görünəcək." />
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Mədaxili təsdiqlə"
        description="Faktiki miqdarlar sifariş ilə tutuşdurulacaq və anbar qalığı yenilənəcək. Fərq aşkarlansa, ayrıca qeyd olunacaq. Davam edilsin?"
        confirmLabel="Bəli, təsdiqlə"
        loading={confirming}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onConfirm}
      />
    </div>
  );
}
