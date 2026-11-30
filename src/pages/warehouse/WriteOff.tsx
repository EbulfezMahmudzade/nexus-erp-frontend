import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Input, Select, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import * as wh from "../../services/warehouseService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatCurrency, formatDate } from "../../lib/utils";
import { products, warehouses } from "../../services/mockData";
import type { WriteOffLine, WriteOffReason } from "../../types/entities";

const reasonMap: Record<WriteOffReason, { label: string; tone: "danger" | "warning" | "neutral" }> = {
  damage: { label: "Zədə", tone: "danger" },
  expired: { label: "Vaxtı keçib", tone: "warning" },
  loss: { label: "İtki", tone: "neutral" },
  other: { label: "Digər", tone: "neutral" },
};

export default function WriteOff() {
  const [lines, setLines] = useState<WriteOffLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [warehouseId, setWarehouseId] = useState("");
  const [reason, setReason] = useState<WriteOffReason>("damage");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState<number | "">("");
  const [fieldErrors, setFieldErrors] = useState<{ warehouseId?: string; productId?: string; qty?: string }>({});
  const [saving, setSaving] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try { setLines(await wh.getWriteOffs()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    const fe: typeof fieldErrors = {};
    if (!warehouseId) fe.warehouseId = "Anbar seçin";
    if (!productId) fe.productId = "Məhsul seçin";
    if (!qty || qty <= 0) fe.qty = "Miqdar 0-dan böyük olmalıdır";
    if (Object.keys(fe).length) { setFieldErrors(fe); return; }

    const product = products.find((p) => p.id === productId)!;
    if (Number(qty) > product.stockQty) {
      setFieldErrors({ qty: `Stokda cəmi ${product.stockQty} ədəd var` });
      return;
    }

    setSaving(true);
    try {
      await wh.createWriteOff({ warehouseId, reason, productId, qty: Number(qty) }, product.name, product.price);
      push("success", "Silinmə sənədə qeydə alındı");
      setWarehouseId(""); setProductId(""); setQty(""); setReason("damage");
      load();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const columns: Column<WriteOffLine>[] = [
    { key: "productName", header: "Məhsul", render: (l) => l.productName },
    { key: "qty", header: "Miqdar", render: (l) => l.qty },
    { key: "value", header: "Dəyər", render: (l) => <span className="text-danger-600">{formatCurrency(l.value)}</span> },
    { key: "reason", header: "Səbəb", render: (l) => <Badge tone={reasonMap[l.reason].tone}>{reasonMap[l.reason].label}</Badge> },
    { key: "createdAt", header: "Tarix", render: (l) => formatDate(l.createdAt) },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Anbar Əməliyyatları" }, { label: "Silinmə" }]}
        title="Mal Silinməsi (Zay/İtki)"
        description="Zədəli və ya yararsız malın stokdan çıxarılması; hər silinmə səbəb kodu ilə qeyd olunur."
      />

      <Card className="p-5 mb-6">
        <h3 className="font-semibold text-ink-900 text-sm mb-4">Yeni Silinmə Sənədi</h3>
        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <Select label="Anbar" required value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} error={fieldErrors.warehouseId} placeholder="Seçin">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
          <Select label="Səbəb" required value={reason} onChange={(e) => setReason(e.target.value as WriteOffReason)}>
            <option value="damage">Zədə</option>
            <option value="expired">Vaxtı keçib</option>
            <option value="loss">İtki</option>
            <option value="other">Digər</option>
          </Select>
          <Select label="Məhsul" required value={productId} onChange={(e) => setProductId(e.target.value)} error={fieldErrors.productId} placeholder="Axtar">
            {products.slice(0, 20).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Input label="Miqdar" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value === "" ? "" : Number(e.target.value))} error={fieldErrors.qty} />
          <div className="lg:col-span-4">
            <Button type="submit" loading={saving}>Silinməni qeydə al</Button>
          </div>
        </form>
      </Card>

      <h3 className="font-semibold text-ink-900 text-sm mb-3">Bu Ay Silinmələr</h3>
      <Card>
        <Table columns={columns} rows={lines} rowKey={(l) => l.id} loading={loading} error={error} onRetry={load}
          emptyTitle="Bu ay silinmə qeydə alınmayıb" emptyDescription="Yeni silinmə sənədi yaratdıqda burada görünəcək." />
      </Card>
    </div>
  );
}
