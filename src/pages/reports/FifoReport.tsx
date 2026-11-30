import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Card, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import * as salesService from "../../services/salesService";
import { friendlyErrorMessage } from "../../services/apiError";
import { formatCurrency, formatDate } from "../../lib/utils";
import type { FifoLayer, FifoReportSummary } from "../../types/entities";

export default function FifoReport() {
  const [layers, setLayers] = useState<FifoLayer[]>([]);
  const [summary, setSummary] = useState<FifoReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try {
      const res = await salesService.getFifoLayers();
      setLayers(res.layers);
      setSummary(res.summary);
    } catch (e) {
      setError(friendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  const columns: Column<FifoLayer>[] = [
    { key: "productName", header: "Məhsul", render: (l) => l.productName },
    { key: "warehouseName", header: "Anbar", render: (l) => l.warehouseName },
    { key: "batchNo", header: "Partiya (FIFO layer)", render: (l) => `${l.batchNo} (${formatDate(l.batchDate)})` },
    { key: "qty", header: "Miqdar", render: (l) => l.qty },
    { key: "unitCost", header: "Vahid maya dəyəri", render: (l) => formatCurrency(l.unitCost) },
    { key: "totalValue", header: "Ümumi dəyər", render: (l) => formatCurrency(l.totalValue) },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Hesabatlar" }, { label: "Mal Qalıqları (FIFO)" }]}
        title="Mal Qalıqları (FIFO) Hesabatı"
        description="Anbardakı mövcud qalığın maya dəyəri FIFO ardıcıllığı ilə hesablanır — ən əvvəl alınan partiya ən əvvəl satılmış sayılır."
      />

      <Card>
        <Table columns={columns} rows={layers} rowKey={(l) => l.id} loading={loading} error={error} onRetry={load}
          emptyTitle="Hesabat üçün məlumat yoxdur" emptyDescription="Anbarda aktiv FIFO partiyası tapılmadı." />
      </Card>

      {!loading && !error && summary && (
        <p className="text-sm text-ink-700 mt-4">
          Cəmi anbar dəyəri: <span className="font-semibold">{formatCurrency(summary.totalWarehouseValue)}</span> — {summary.activeProductCount} aktiv məhsul üzrə.
        </p>
      )}
    </div>
  );
}
