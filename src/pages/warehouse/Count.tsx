import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import * as wh from "../../services/warehouseService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatCurrency, formatDateTime } from "../../lib/utils";
import type { CountLine, CountSession } from "../../types/entities";

export default function Count() {
  const [session, setSession] = useState<CountSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try { setSession(await wh.getCountSession()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  async function onActualChange(lineId: string, value: string) {
    const n = value === "" ? null : Number(value);
    if (n !== null && n < 0) return;
    const updated = await wh.updateCountLine(lineId, n ?? 0);
    setSession(updated);
  }

  async function onConfirm() {
    setConfirming(true);
    try {
      await wh.confirmCountDiscrepancy();
      push("success", "Fərqlər təsdiqləndi və stoka tətbiq edildi");
      setConfirmOpen(false);
      load();
    } catch (e) { push("error", friendlyErrorMessage(e)); } finally { setConfirming(false); }
  }

  const columns: Column<CountLine>[] = [
    { key: "productName", header: "Məhsul", render: (l) => l.productName },
    { key: "systemQty", header: "Sistem qalığı", render: (l) => l.systemQty },
    { key: "actualQty", header: "Faktiki sayım", render: (l) => (
      <input
        type="number" min={0} defaultValue={l.actualQty ?? ""}
        onBlur={(e) => onActualChange(l.id, e.target.value)}
        disabled={session?.status === "completed"}
        className="h-9 w-24 rounded-[var(--radius-control)] border border-border px-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500 disabled:bg-canvas"
      />
    ) },
    { key: "diff", header: "Fərq", render: (l) => (
      <Badge tone={l.diff === 0 ? "success" : l.diff < 0 ? "danger" : "info"}>{l.diff > 0 ? `+${l.diff}` : l.diff}</Badge>
    ) },
    { key: "costImpact", header: "Maya dəyəri təsiri", render: (l) => l.costImpact === 0 ? "–" : (
      <span className={l.costImpact < 0 ? "text-danger-600" : "text-success-700"}>{l.costImpact > 0 ? "+" : ""}{formatCurrency(l.costImpact)}</span>
    ) },
  ];

  const hasDiscrepancy = session?.lines.some((l) => l.diff !== 0) ?? false;

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Anbar Əməliyyatları" }, { label: "Sayım" }]}
        title="Mal Sayımı (İnventarizasiya)"
        description="Sistem qalığı ilə faktiki sayım nəticəsi müqayisə olunur; fərqlər təsdiqləndikdən sonra stoka tətbiq edilir."
      />

      {error ? (
        <Card className="p-10"><Button variant="secondary" onClick={load}>Yenidən cəhd et</Button></Card>
      ) : loading || !session ? (
        <div className="skeleton h-96 rounded-[var(--radius-card)]" />
      ) : (
        <>
          <Card className="p-5 mb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="font-semibold text-ink-900">{session.documentNo} — {session.warehouseName}{session.categoryName ? `, ${session.categoryName} kateqoriyası` : ""}</p>
              <p className="text-sm text-ink-500">Başlama: {formatDateTime(session.startedAt)}</p>
            </div>
            <Badge tone={session.status === "in_progress" ? "warning" : "success"}>{session.status === "in_progress" ? "Davam edir" : "Tamamlandı"}</Badge>
          </Card>

          <Card>
            <Table columns={columns} rows={session.lines} rowKey={(l) => l.id} />
          </Card>

          {session.status === "in_progress" && (
            <div className="mt-4 flex gap-3">
              <Button onClick={() => setConfirmOpen(true)} disabled={!hasDiscrepancy && session.lines.some((l) => l.actualQty === null)}>
                Fərqi təsdiqlə və tətbiq et
              </Button>
              <Button variant="secondary">Sayımı davam etdir</Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Fərqi təsdiqlə"
        description="Aşkarlanan fərqlər anbar qalığına tətbiq olunacaq və maya dəyəri buna uyğun yenilənəcək. Davam etmək istəyirsiniz?"
        confirmLabel="Bəli, tətbiq et"
        loading={confirming}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onConfirm}
      />
    </div>
  );
}
