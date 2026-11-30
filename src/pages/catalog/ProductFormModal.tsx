import { useEffect, useState } from "react";
import { Button, Input, Modal, Select } from "../../components/ui";
import * as catalogService from "../../services/catalogService";
import { ApiException } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import { warehouses } from "../../services/mockData";
import type { Category, Product, ProductFormInput } from "../../types/entities";

const emptyForm: ProductFormInput = { sku: "", name: "", categoryId: "", brand: "", color: "", price: 0, warehouseId: "", stockQty: 0 };

export function ProductFormModal({
  open, product, categories, onClose, onSaved,
}: { open: boolean; product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<ProductFormInput>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => {
    if (open) {
      setForm(product
        ? { sku: product.sku, name: product.name, categoryId: product.categoryId, brand: product.brand ?? "", color: product.color ?? "", price: product.price, warehouseId: product.warehouseId, stockQty: product.stockQty }
        : emptyForm);
      setErrors({});
      setDirty(false);
    }
  }, [open, product]);

  function set<K extends keyof ProductFormInput>(key: K, value: ProductFormInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  }

  function requestClose() {
    if (dirty) setConfirmClose(true); else onClose();
  }

  async function onSubmit() {
    setSaving(true);
    setErrors({});
    try {
      if (product) await catalogService.updateProduct(product.id, form);
      else await catalogService.createProduct(form);
      push("success", product ? "Məhsul yeniləndi" : "Yeni məhsul əlavə olundu");
      onSaved();
    } catch (e) {
      if (e instanceof ApiException && e.fieldErrors) {
        setErrors(e.fieldErrors);
      } else if (e instanceof ApiException) {
        push("error", e.message);
      } else {
        push("error", "Naməlum xəta baş verdi");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={requestClose}
        title={product ? "Məhsulu redaktə et" : "Yeni məhsul"}
        description="Bütün məcburi sahələri doldurun."
        footer={
          <>
            <Button variant="secondary" onClick={requestClose}>Ləğv et</Button>
            <Button onClick={onSubmit} loading={saving}>Yadda saxla</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="SKU" required value={form.sku} onChange={(e) => set("sku", e.target.value)} error={errors.sku} />
          <Input label="Məhsul adı" required value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
          <Select label="Kateqoriya" required value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} error={errors.categoryId} placeholder="Seçin">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label="Anbar" required value={form.warehouseId} onChange={(e) => set("warehouseId", e.target.value)} error={errors.warehouseId} placeholder="Seçin">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </Select>
          <Input label="Brend" value={form.brand} onChange={(e) => set("brand", e.target.value)} />
          <Input label="Rəng" value={form.color} onChange={(e) => set("color", e.target.value)} />
          <Input label="Qiymət (₼)" type="number" min={0} step={0.01} required value={form.price} onChange={(e) => set("price", Number(e.target.value))} error={errors.price} />
          <Input label="Stok sayı" type="number" min={0} required value={form.stockQty} onChange={(e) => set("stockQty", Number(e.target.value))} error={errors.stockQty} />
        </div>
      </Modal>

      <Modal
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        title="Yadda saxlanmamış dəyişikliklər"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmClose(false)}>Davam et</Button>
            <Button variant="danger" onClick={() => { setConfirmClose(false); onClose(); }}>Dəyişiklikləri ləğv et</Button>
          </>
        }
      >
        <p className="text-sm text-ink-700">Formada yadda saxlanmamış dəyişikliklər var. Bağlasanız, onlar itəcək.</p>
      </Modal>
    </>
  );
}
