import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Input, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import { EmptyState } from "../../components/ui/EmptyState";
import * as salesService from "../../services/salesService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatCurrency, formatDate } from "../../lib/utils";
import type { ReturnableLine, ReturnDocument, ReturnDocKind, ReturnStatus } from "../../types/entities";

const kindLabel: Record<ReturnDocKind, string> = { pos: "Kassa", retail: "Pərakəndə" };
const statusMap: Record<ReturnStatus, { tone: "warning" | "success"; label: string }> = {
  processing: { tone: "warning", label: "Emal olunur" },
  completed: { tone: "success", label: "Tamamlandı" },
};

export default function Returns() {
  const [saleNo, setSaleNo] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [foundLines, setFoundLines] = useState<ReturnableLine[] | null>(null);
  const [confirming, setConfirming] = useState(false);

  const [returns, setReturns] = useState<ReturnDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);

  useEffect(() => { loadReturns(); }, []);

  async function loadReturns() {
    setLoading(true); setError(null);
    try { setReturns(await salesService.getReturns()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchError(null);
    setSearching(true);
    try {
      const res = await salesService.findSaleForReturn(saleNo);
      setFoundLines(res.lines);
    } catch (e) {
      setFoundLines(null);
      setSearchError(friendlyErrorMessage(e));
    } finally {
      setSearching(false);
    }
  }

  function updateReturnQty(productId: string, value: string) {
    if (!foundLines) return;
    setFoundLines(foundLines.map((l) => {
      if (l.productId !== productId) return l;
      const n = Math.max(0, Math.min(l.soldQty, Number(value) || 0));
      return { ...l, returnQty: n };
    }));
  }

  async function onConfirmReturn() {
    if (!foundLines) return;
    setConfirming(true);
    try {
      await salesService.confirmReturn(foundLines);
      push("success", "Qaytarma qeydə alındı və emala göndərildi");
      setFoundLines(null);
      setSaleNo("");
      loadReturns();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setConfirming(false);
    }
  }

  const columns: Column<ReturnDocument>[] = [
    { key: "documentNo", header: "Sənəd", render: (r) => <span className="font-medium text-ink-900">{r.documentNo}</span> },
    { key: "kind", header: "Növ", render: (r) => kindLabel[r.kind] },
    { key: "amount", header: "Məbləğ", render: (r) => <span className={r.amount < 0 ? "text-danger-600" : "text-success-700"}>{formatCurrency(r.amount)}</span> },
    { key: "status", header: "Status", render: (r) => <Badge tone={statusMap[r.status].tone}>{statusMap[r.status].label}</Badge> },
    { key: "createdAt", header: "Tarix", render: (r) => formatDate(r.createdAt) },
  ];

  const totalReturning = foundLines?.reduce((s, l) => s + l.returnQty, 0) ?? 0;

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Satış" }, { label: "Geri Qaytarma" }]}
        title="Geri Qaytarma"
        description="Pərakəndə satış və Kassa (POS) satışından geri qaytarma ayrı sənəd növləridir; hər ikisi orijinal satışa istinad edir."
      />

      <Card className="p-5 mb-6">
        <h3 className="font-semibold text-ink-900 text-sm mb-4">Orijinal Satışı Tap</h3>
        <form onSubmit={onSearch} className="flex items-end gap-3 flex-wrap mb-4">
          <div className="w-64">
            <Input label="Satış nömrəsi / Müştəri" value={saleNo} onChange={(e) => setSaleNo(e.target.value)} placeholder="POS-8821" error={searchError ?? undefined} />
          </div>
          <Button type="submit" variant="secondary" loading={searching}>Axtar</Button>
        </form>

        {foundLines === null ? (
          <EmptyState title="Satış tapılmadı" description="Qaytarma etmək üçün satış nömrəsi və ya müştəri adı ilə axtarış edin." />
        ) : (
          <>
            <div className="overflow-x-auto border border-border rounded-[var(--radius-control)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-navy-50 text-ink-700 text-left">
                    <th className="px-4 py-3 font-medium">Məhsul</th>
                    <th className="px-4 py-3 font-medium">Satılıb</th>
                    <th className="px-4 py-3 font-medium">Qaytarılır</th>
                  </tr>
                </thead>
                <tbody>
                  {foundLines.map((l) => (
                    <tr key={l.productId} className="border-t border-border">
                      <td className="px-4 py-3">{l.productName}</td>
                      <td className="px-4 py-3">{l.soldQty}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number" min={0} max={l.soldQty} value={l.returnQty}
                          onChange={(e) => updateReturnQty(l.productId, e.target.value)}
                          className="h-9 w-20 rounded-[var(--radius-control)] border border-border px-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-ink-500">{totalReturning > 0 ? `${totalReturning} ədəd qaytarılacaq` : "Qaytarılacaq miqdar seçin"}</p>
              <Button onClick={onConfirmReturn} loading={confirming} disabled={totalReturning === 0}>Qaytarmanı təsdiqlə</Button>
            </div>
          </>
        )}
      </Card>

      <h3 className="font-semibold text-ink-900 text-sm mb-3">Son Qaytarmalar</h3>
      <Card>
        <Table columns={columns} rows={returns} rowKey={(r) => r.id} loading={loading} error={error} onRetry={loadReturns}
          emptyTitle="Hələ qaytarma yoxdur" emptyDescription="Təsdiqlənmiş qaytarmalar burada görünəcək." />
      </Card>
    </div>
  );
}
