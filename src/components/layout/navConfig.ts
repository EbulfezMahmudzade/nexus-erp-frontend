export interface NavItem {
  label: string;
  path: string;
  icon: "receive" | "transfer" | "count" | "writeoff" | "retail" | "pos" | "returns" | "products" | "categories" | "fifo" | "salesReport";
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    title: "Anbar Əməliyyatları",
    items: [
      { label: "Qəbul Aktı (Mədaxil)", path: "/warehouse/receiving", icon: "receive" },
      { label: "Transfer", path: "/warehouse/transfer", icon: "transfer" },
      { label: "Sayım", path: "/warehouse/count", icon: "count" },
      { label: "Silinmə", path: "/warehouse/writeoff", icon: "writeoff" },
    ],
  },
  {
    title: "Satış",
    items: [
      { label: "Pərakəndə Satış", path: "/sales/retail", icon: "retail" },
      { label: "POS / Kassa", path: "/sales/pos", icon: "pos" },
      { label: "Geri Qaytarma", path: "/sales/returns", icon: "returns" },
    ],
  },
  {
    title: "Kataloq",
    items: [
      { label: "Kateqoriyalar", path: "/catalog/categories", icon: "categories" },
      { label: "Məhsullar", path: "/catalog/products", icon: "products" },
    ],
  },
  {
    title: "Hesabatlar",
    items: [
      { label: "Mal Qalıqları (FIFO)", path: "/reports/fifo", icon: "fifo" },
      { label: "Satış Hesabatı", path: "/reports/sales", icon: "salesReport" },
    ],
  },
];
