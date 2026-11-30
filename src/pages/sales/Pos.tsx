import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Button, Card, Input } from "../../components/ui";
import { EmptyState } from "../../components/ui/EmptyState";
import * as salesService from "../../services/salesService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { formatCurrency } from "../../lib/utils";
import type { PaymentMethod, Product } from "../../types/entities";

export default function Pos() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [paying, setPaying] = useState<PaymentMethod | null>(null);
  const { lines, addProduct, incrementLine, removeLine, clear, total } = useCartStore();
  const push = useToastStore((s) => s.push);
  const user = useAuthStore((s) => s.user);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try { setAllProducts(await salesService.getPosProducts()); } catch (e) { setError(friendlyErrorMessage(e)); } finally { setLoading(false); }
  }

  const filtered = allProducts.filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.includes(search));

  async function onPay(method: PaymentMethod) {
    if (!user) return;
    setPaying(method);
    try {
      const res = await salesService.submitPosSale({ branchId: user.activeBranch.id, lines: lines.map((l) => ({ productId: l.productId, qty: l.qty })), paymentMethod: method }, lines);
      push("success", `Satış tamamlandı — ${res.receiptNo} (${formatCurrency(res.total)})`);
      clear();
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setPaying(null);
    }
  }

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Satış" }, { label: "POS/Kassa" }]}
        title="POS/ Kassa Satışı"
        description="Barkod və ya axtarışla məhsul seçilir, səbətə əlavə olunur, ödəniş növü seçilərək satış tamamlanır."
      />

      <div className="mb-5 max-w-md">
        <Input placeholder="Barkod skan et və ya məhsul axtar…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          {error ? (
            <Card className="p-10"><Button variant="secondary" onClick={load}>Yenidən cəhd et</Button></Card>
          ) : loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-[var(--radius-card)]" />)}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-10"><EmptyState title="Məhsul tapılmadı" description="Axtarışa uyğun məhsul yoxdur." /></Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((p) => (
                <button key={p.id} onClick={() => addProduct(p)} className="text-left">
                  <Card className="p-4 hover:border-accent-500 hover:shadow-sm transition-all">
                    <div className="h-16 w-16 rounded-lg bg-navy-900 text-white flex items-center justify-center mb-3">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M6 6h15l-2 9H8L6 6zm0 0L5 3H2M8 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                    </div>
                    <p className="text-sm font-medium text-ink-900 truncate">{p.name}</p>
                    <p className="text-xs text-ink-500">Stok: {p.stockQty}</p>
                    <p className="text-sm font-semibold text-navy-900 mt-1">{formatCurrency(p.price)}</p>
                  </Card>
                </button>
              ))}
            </div>
          )}
        </div>

        <Card className="p-5 h-fit lg:sticky lg:top-20">
          <h3 className="font-semibold text-ink-900 text-sm">Cari Satış — Kassa #2</h3>
          <p className="text-xs text-ink-500 mb-4">Filial: {user?.activeBranch.name}</p>

          {lines.length === 0 ? (
            <EmptyState title="Səbət boşdur" description="Məhsul seçərək səbətə əlavə edin." />
          ) : (
            <div className="flex flex-col gap-3 mb-4">
              {lines.map((l) => (
                <div key={l.productId} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-900 truncate">{l.productName}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <button onClick={() => incrementLine(l.productId, -1)} className="h-6 w-6 rounded-md bg-canvas text-ink-700 flex items-center justify-center">−</button>
                      <span className="text-xs w-6 text-center">x{l.qty}</span>
                      <button onClick={() => incrementLine(l.productId, 1)} className="h-6 w-6 rounded-md bg-canvas text-ink-700 flex items-center justify-center">+</button>
                      <button onClick={() => removeLine(l.productId)} className="text-xs text-danger-600 ml-1">Sil</button>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-ink-900 shrink-0">{formatCurrency(l.unitPrice * l.qty)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border pt-3 mb-4 flex items-center justify-between">
            <span className="font-medium text-ink-900">Yekun</span>
            <span className="text-lg font-semibold text-ink-900">{formatCurrency(total())}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-2">
            <Button disabled={lines.length === 0} loading={paying === "cash"} onClick={() => onPay("cash")}>Nağd</Button>
            <Button disabled={lines.length === 0} loading={paying === "card"} variant="secondary" onClick={() => onPay("card")}>Kart</Button>
          </div>
          {lines.length > 0 && (
            <button onClick={clear} className="text-xs text-ink-500 hover:text-danger-600 w-full text-center mt-1">Səbəti təmizlə</button>
          )}
        </Card>
      </div>
    </div>
  );
}
