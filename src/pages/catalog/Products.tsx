import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "../../components/layout/PageHeader";
import { Badge, Button, Card, Input, Pagination, Select, StatCard, Table } from "../../components/ui";
import type { Column } from "../../components/ui/Table";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { ProductFormModal } from "./ProductFormModal";
import * as catalogService from "../../services/catalogService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { formatCurrency, formatDate } from "../../lib/utils";
import type { Category, Product, ProductListFilters, ProductStatus } from "../../types/entities";

const statusTone: Record<ProductStatus, { tone: "success" | "danger" | "warning"; label: string }> = {
  available: { tone: "success", label: "Available" },
  out_of_stock: { tone: "danger", label: "Out of Stock" },
  low_stock: { tone: "warning", label: "Az qalıb" },
};

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ total: 0, inStock: 0, lowStock: 0, outOfStock: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<ProductStatus | "">("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ field: string; direction: "asc" | "desc" } | undefined>();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { catalogService.getCategories().then(setCategories).catch(() => {}); }, []);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const filters: ProductListFilters = { search: search || undefined, categoryId: categoryId || undefined, status: (status || undefined) as ProductStatus | undefined, page, pageSize, sort };
    try {
      const [res, statRes] = await Promise.all([catalogService.getProducts(filters), catalogService.getProductStats()]);
      setProducts(res.items);
      setTotal(res.pagination.total);
      setStats(statRes);
    } catch (e) {
      setError(friendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, status, page, pageSize, sort]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, categoryId, status]);
  useEffect(() => { setParams(search ? { search } : {}, { replace: true }); }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleRow(id: string) {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function toggleAll(checked: boolean) {
    setSelected(checked ? new Set(products.map((p) => p.id)) : new Set());
  }

  async function onDeleteConfirmed() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await catalogService.deleteProduct(deleteTarget.id);
      push("success", "Məhsul silindi");
      setDeleteTarget(null);
      load();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  async function onBulkDeleteConfirmed() {
    setDeleting(true);
    try {
      await catalogService.bulkDeleteProducts(Array.from(selected));
      push("success", `${selected.size} məhsul silindi`);
      setSelected(new Set());
      setBulkDeleteOpen(false);
      load();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  const columns: Column<Product>[] = [
    { key: "name", header: "Məhsul adı", sortable: true, render: (p) => (
      <div>
        <p className="text-accent-600 text-xs font-medium">{p.sku}</p>
        <p className="text-ink-900">{p.name}</p>
      </div>
    ) },
    { key: "categoryName", header: "Kateqoriya", render: (p) => p.categoryName },
    { key: "color", header: "Rəng", render: (p) => p.color ?? "—" },
    { key: "price", header: "Qiymət", sortable: true, render: (p) => formatCurrency(p.price) },
    { key: "stockQty", header: "Say", sortable: true, render: (p) => p.stockQty },
    { key: "warehouseName", header: "Anbar", render: (p) => p.warehouseName },
    { key: "updatedAt", header: "Tarix", render: (p) => formatDate(p.updatedAt) },
    { key: "status", header: "Status", render: (p) => <Badge tone={statusTone[p.status].tone}>{statusTone[p.status].label}</Badge> },
    { key: "actions", header: "Action", align: "right", render: (p) => (
      <div className="flex items-center justify-end gap-1">
        <RowIconButton label="Bax" onClick={() => { setEditing(p); setFormOpen(true); }}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 100-6 3 3 0 000 6z" />
        </RowIconButton>
        <RowIconButton label="Redaktə et" onClick={() => { setEditing(p); setFormOpen(true); }}>
          <path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3z" />
        </RowIconButton>
        <RowIconButton label="Sil" tone="danger" onClick={() => setDeleteTarget(p)}>
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </RowIconButton>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Kataloq" }, { label: "Məhsullar" }]}
        title="Məhsullar"
        description={`${total} qeyd tapıldı`}
        actions={
          <>
            <Button variant="secondary" icon={<Glyph d="M12 3v13m0 0l-4-4m4 4l4-4M5 21h14" />}>Export</Button>
            <Button icon={<span className="text-base leading-none">+</span>} onClick={() => { setEditing(null); setFormOpen(true); }}>Yeni</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Cəmi Məhsul" value={String(stats.total)} icon={<Glyph d="M4 6h16M4 6l1 14h14l1-14M4 6l2-3h12l2 3" />} />
        <StatCard label="Stokda" value={String(stats.inStock)} icon={<Glyph d="M6 6h15l-2 9H8L6 6zm0 0L5 3H2" />} />
        <StatCard label="Az qalıb" value={String(stats.lowStock)} icon={<Glyph d="M12 8v5M12 16h.01" />} />
        <StatCard label="Bitib" value={String(stats.outOfStock)} accent="danger" icon={<Glyph d="M12 8v5M12 16h.01M10.3 3.9L2.8 17a1.5 1.5 0 001.3 2.2h16a1.5 1.5 0 001.3-2.2L13.7 3.9a1.5 1.5 0 00-2.6 0z" />} />
      </div>

      <Card className="mb-4 p-4 flex flex-wrap items-end gap-3">
        <div className="w-56">
          <Input placeholder="Axtar" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="w-44">
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="Kateqoriya">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
        <div className="w-40">
          <Select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus | "")} placeholder="Status">
            <option value="available">Available</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="low_stock">Az qalıb</option>
          </Select>
        </div>
        {selected.size > 0 && (
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-ink-500">{selected.size} seçildi</span>
            <Button variant="danger" size="sm" onClick={() => setBulkDeleteOpen(true)}>Seçilənləri sil</Button>
          </div>
        )}
      </Card>

      <Card>
        <Table
          columns={columns}
          rows={products}
          rowKey={(p) => p.id}
          loading={loading}
          error={error}
          onRetry={load}
          emptyTitle="Məhsul tapılmadı"
          emptyDescription="Axtarış və ya filter şərtlərinə uyğun məhsul yoxdur. Filtrləri dəyişməyi sınayın."
          selectable
          selectedKeys={selected}
          onToggleRow={toggleRow}
          onToggleAll={toggleAll}
          sort={sort}
          onSortChange={(field) => setSort((prev) => prev?.field === field ? { field, direction: prev.direction === "asc" ? "desc" : "asc" } : { field, direction: "asc" })}
        />
        {!loading && !error && products.length > 0 && (
          <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />
        )}
      </Card>

      <ProductFormModal
        open={formOpen}
        product={editing}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={() => { setFormOpen(false); load(); }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Məhsulu sil"
        description={`"${deleteTarget?.name}" məhsulunu silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz.`}
        tone="danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={onDeleteConfirmed}
      />
      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Seçilən məhsulları sil"
        description={`${selected.size} məhsulu silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz.`}
        tone="danger"
        loading={deleting}
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={onBulkDeleteConfirmed}
      />
    </div>
  );
}

function RowIconButton({ children, label, onClick, tone }: { children: React.ReactNode; label: string; onClick: () => void; tone?: "danger" }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={`h-7 w-7 flex items-center justify-center rounded-md hover:bg-canvas ${tone === "danger" ? "text-danger-600" : "text-ink-500"}`}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</g>
      </svg>
    </button>
  );
}

function Glyph({ d }: { d: string }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
