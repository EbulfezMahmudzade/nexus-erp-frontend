import { useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Button, Card, Input, Modal } from "../../components/ui";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { getCategories, createCategory } from "../../services/catalogService";
import { friendlyErrorMessage } from "../../services/apiError";
import { useToastStore } from "../../store/toastStore";
import type { Category } from "../../types/entities";

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const push = useToastStore((s) => s.push);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true); setError(null);
    try {
      setCategories(await getCategories());
    } catch (e) {
      setError(friendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function onCreate() {
    setNameError(undefined);
    if (!name.trim()) { setNameError("Kateqoriya adı tələb olunur"); return; }
    setSaving(true);
    try {
      const cat = await createCategory(name.trim());
      setCategories((prev) => [...prev, cat]);
      push("success", "Yeni kateqoriya əlavə olundu");
      setModalOpen(false);
      setName("");
    } catch (e) {
      push("error", friendlyErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Kataloq" }, { label: "Kateqoriyalar" }]}
        title="Kateqoriyalar"
        description="Vahid iyerarxik kateqoriya ağacı — köhnə sistemdəki 5 paralel siyahı (Qrup / Kateqoriya / Alt Kateqoriya / Növ qrupu / Mal növü) burada tək struktura birləşdirilib."
        actions={<Button onClick={() => setModalOpen(true)}>+ Yeni kateqoriya</Button>}
      />

      {error ? (
        <Card className="p-10"><ErrorState message={error} onRetry={load} /></Card>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-[var(--radius-card)]" />)}
        </div>
      ) : categories.length === 0 ? (
        <Card className="p-10"><EmptyState title="Hələ kateqoriya yoxdur" description="İlk kateqoriyanızı əlavə edin." action={<Button size="sm" onClick={() => setModalOpen(true)}>+ Yeni kateqoriya</Button>} /></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <Card key={cat.id} className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <span className="h-11 w-11 rounded-lg bg-navy-900 text-white flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                </span>
                <div>
                  <h3 className="font-semibold text-ink-900">{cat.name}</h3>
                  <p className="text-xs text-ink-500">{cat.productCount.toLocaleString("az-AZ")} məhsul</p>
                </div>
              </div>
              {cat.subCategories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cat.subCategories.map((sc) => (
                    <span key={sc.id} className="text-xs px-3 py-1.5 rounded-md bg-canvas text-ink-700">{sc.name}</span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setName(""); setNameError(undefined); }}
        title="Yeni kateqoriya"
        description="Kateqoriya adını daxil edin. Alt kateqoriyaları daha sonra əlavə edə bilərsiniz."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Ləğv et</Button>
            <Button onClick={onCreate} loading={saving}>Yadda saxla</Button>
          </>
        }
      >
        <Input label="Kateqoriya adı" required value={name} onChange={(e) => setName(e.target.value)} error={nameError} placeholder="Məs. Qadın Geyimi" />
      </Modal>
    </div>
  );
}
