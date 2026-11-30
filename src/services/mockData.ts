// =====================================================================
// MOCK DATA SEED
// -----------------------------------------------------------------------
// Bu fayl müvəqqətidir. Backend hazır olduqda services/*.ts daxilindəki
// funksiyalar real HTTP çağırışları ilə əvəz olunacaq və bu fayl silinəcək.
// UI qatı heç vaxt birbaşa bu fayldan import etmir — yalnız services/*.
// =====================================================================
import type {
  Branch, Category, Product, Warehouse, Supplier, ReceivingDocument,
  TransferDocument, CountSession, WriteOffLine, FifoLayer, RetailSale,
  ReturnDocument, DashboardSummary, User,
} from "../types/entities";

export const branches: Branch[] = [
  { id: "br-main", name: "Əsas Mağaza" },
  { id: "br-p2", name: "Filial P-2" },
  { id: "br-p3", name: "Filial P-3" },
  { id: "br-p4", name: "Filial P-4" },
];

export const warehouses: Warehouse[] = [
  { id: "wh-main", name: "Əsas Anbar" },
  { id: "wh-p2", name: "Filial P-2" },
  { id: "wh-p4", name: "Filial P-4" },
];

export const suppliers: Supplier[] = [
  { id: "sup-1", name: "Textile Group" },
  { id: "sup-2", name: "Kids Line LLC" },
  { id: "sup-3", name: "Shoe World" },
];

export const currentUser: User = {
  id: "u-1",
  fullName: "Aygün Rəhimova",
  roleLabel: "Satış Meneceri",
  role: "sales_manager",
  activeBranch: branches[0],
  permissions: [
    "products.view", "products.edit", "products.delete",
    "receiving.manage", "transfer.manage", "count.manage", "writeoff.manage",
    "sales.manage", "pos.manage", "returns.manage", "reports.view",
  ],
};

export const categories: Category[] = [
  { id: "cat-women", name: "Qadın Geyimi", productCount: 23465, subCategories: [
    { id: "sc-1", name: "Köynək" }, { id: "sc-2", name: "Don" }, { id: "sc-3", name: "Şalvar" }, { id: "sc-4", name: "Ətək" },
  ]},
  { id: "cat-men", name: "Kişi Geyimi", productCount: 23465, subCategories: [
    { id: "sc-5", name: "Köynək" }, { id: "sc-6", name: "Don" }, { id: "sc-7", name: "Şalvar" }, { id: "sc-8", name: "Ətək" },
  ]},
  { id: "cat-kids", name: "Uşaq Geyimi", productCount: 23465, subCategories: [
    { id: "sc-9", name: "Qız 0-3" }, { id: "sc-10", name: "Qız 4-8" }, { id: "sc-11", name: "Oğlan 0-3" }, { id: "sc-12", name: "Oğlan 4-8" },
  ]},
  { id: "cat-acc", name: "Aksesuarlar", productCount: 23465, subCategories: [
    { id: "sc-13", name: "Çanta" }, { id: "sc-14", name: "Saat" }, { id: "sc-15", name: "Kəmər" }, { id: "sc-16", name: "Şərf" },
  ]},
  { id: "cat-shoes", name: "Ayaqqabı", productCount: 23465, subCategories: [
    { id: "sc-17", name: "İdman" }, { id: "sc-18", name: "Sandal" }, { id: "sc-19", name: "Klassik" },
  ]},
];

const productNames = [
  "Klassik Sandal", "Dəri Kəmər", "Yaz Ceketi", "Pambıq T-shirt", "Uşaq Papağı",
  "Uşaq Ayaqqabısı", "Yun Palto", "İpək Şarf", "Dəri Bot", "Yaz Ayaqqabısı",
  "Story Honzo (Cream)", "Beigi Coffe (Navy)", "Kanky Kitadakate (Green)",
];

function pick<T>(arr: T[], i: number): T { return arr[i % arr.length]; }

export const products: Product[] = Array.from({ length: 64 }).map((_, i) => {
  const status = i % 5 === 3 ? "out_of_stock" : i % 11 === 0 ? "low_stock" : "available";
  const cat = pick(categories, i);
  return {
    id: `prod-${i + 1}`,
    sku: `02123${i % 10}`,
    name: pick(productNames, i),
    categoryId: cat.id,
    categoryName: cat.name,
    brand: pick(["Nexus", "Urban", "Classico", "Kids Line"], i),
    color: pick(["Navy", "Cream", "Green", "Beige", "Qara"], i),
    price: 15 + ((i * 7) % 60),
    warehouseId: pick(warehouses, i).id,
    warehouseName: pick(warehouses, i).name,
    stockQty: status === "out_of_stock" ? 0 : 20 + ((i * 3) % 200),
    status,
    updatedAt: new Date(2026, 6, (i % 27) + 1, 20, 25).toISOString(),
  };
});

export const receivingDocuments: ReceivingDocument[] = [
  { id: "qa-1", documentNo: "QA-1042", warehouseId: "wh-p2", warehouseName: "Filial P-2", supplierId: "sup-1", supplierName: "Textile Group", status: "completed", currentStep: "stock_updated", createdAt: "2026-05-12", lines: [] },
  { id: "qa-2", documentNo: "QA-1043", warehouseId: "wh-p2", warehouseName: "Filial P-2", supplierId: "sup-2", supplierName: "Kids Line LLC", status: "completed", currentStep: "stock_updated", createdAt: "2026-05-13", lines: [] },
  { id: "qa-3", documentNo: "QA-1044", warehouseId: "wh-p2", warehouseName: "Filial P-2", supplierId: "sup-3", supplierName: "Shoe World", status: "partially_completed", currentStep: "physical_receiving", createdAt: "2026-05-14", lines: [] },
  { id: "qa-4", documentNo: "QA-1045", warehouseId: "wh-p2", warehouseName: "Filial P-2", supplierId: "sup-1", supplierName: "Textile Group", status: "completed", currentStep: "stock_updated", createdAt: "2026-05-15", lines: [] },
  { id: "qa-5", documentNo: "QA-1046", warehouseId: "wh-p2", warehouseName: "Filial P-2", supplierId: "sup-3", supplierName: "Shoe World", status: "not_completed", currentStep: "order_sent", createdAt: "2026-05-16", lines: [] },
];

export const transferDocuments: TransferDocument[] = [
  { id: "tr-1", documentNo: "TR-4567", fromWarehouseId: "wh-p4", fromWarehouseName: "Filial P-4", toWarehouseId: "wh-p2", toWarehouseName: "Filial P-2", itemCount: 4, totalQty: 112, status: "in_transit", date: "2026-07-24" },
  { id: "tr-2", documentNo: "TR-4568", fromWarehouseId: "wh-main", fromWarehouseName: "Əsas Anbar", toWarehouseId: "wh-p2", toWarehouseName: "Filial P-2", itemCount: 4, totalQty: 112, status: "in_transit", date: "2026-07-24" },
  { id: "tr-3", documentNo: "TR-4569", fromWarehouseId: "wh-main", fromWarehouseName: "Əsas Anbar", toWarehouseId: "wh-p4", toWarehouseName: "Filial P-4", itemCount: 4, totalQty: 112, status: "completed", date: "2026-07-24" },
  { id: "tr-4", documentNo: "TR-4570", fromWarehouseId: "wh-p2", fromWarehouseName: "Filial P-2", toWarehouseId: "wh-p2", toWarehouseName: "Filial P-2", itemCount: 4, totalQty: 112, status: "discrepancy", date: "2026-07-24" },
  { id: "tr-5", documentNo: "TR-4571", fromWarehouseId: "wh-main", fromWarehouseName: "Əsas Anbar", toWarehouseId: "wh-p2", toWarehouseName: "Filial P-2", itemCount: 4, totalQty: 112, status: "completed", date: "2026-07-24" },
  { id: "tr-6", documentNo: "TR-4572", fromWarehouseId: "wh-main", fromWarehouseName: "Əsas Anbar", toWarehouseId: "wh-p4", toWarehouseName: "Filial P-4", itemCount: 4, totalQty: 112, status: "discrepancy", date: "2026-07-24" },
];

export const countSession: CountSession = {
  id: "sy-93", documentNo: "SY-0093", warehouseId: "wh-main", warehouseName: "Əsas Anbar",
  categoryId: "cat-shoes", categoryName: "Ayaqqabı", startedAt: "2026-07-24T09:00:00",
  status: "in_progress",
  lines: [
    { id: "cl-1", productId: "prod-1", productName: "Klassik Sandal", systemQty: 45, actualQty: 45, diff: 0, costImpact: 0 },
    { id: "cl-2", productId: "prod-10", productName: "Yaz Ayaqqabısı", systemQty: 45, actualQty: 41, diff: -4, costImpact: -184 },
    { id: "cl-3", productId: "prod-1b", productName: "Klassik Sandal", systemQty: 45, actualQty: 45, diff: 0, costImpact: 0 },
    { id: "cl-4", productId: "prod-6", productName: "Uşaq Ayaqqabısı", systemQty: 45, actualQty: 45, diff: 0, costImpact: 0 },
    { id: "cl-5", productId: "prod-9", productName: "Dəri Bot", systemQty: 45, actualQty: 41, diff: -4, costImpact: -184 },
    { id: "cl-6", productId: "prod-6b", productName: "Uşaq Ayaqqabısı", systemQty: 45, actualQty: 41, diff: -4, costImpact: -184 },
    { id: "cl-7", productId: "prod-9b", productName: "Dəri Bot", systemQty: 45, actualQty: 47, diff: 2, costImpact: 84 },
  ],
};

export const writeOffLines: WriteOffLine[] = [
  { id: "wo-1", productId: "prod-7", productName: "Yun Palto", qty: 3, value: -267, reason: "damage", createdAt: "2026-07-01" },
  { id: "wo-2", productId: "prod-8", productName: "İpək Şarf", qty: 3, value: -267, reason: "expired", createdAt: "2026-07-03" },
  { id: "wo-3", productId: "prod-4", productName: "Pambıq T-shirt", qty: 3, value: -267, reason: "damage", createdAt: "2026-07-05" },
  { id: "wo-4", productId: "prod-8b", productName: "İpək Şarf", qty: 3, value: -267, reason: "loss", createdAt: "2026-07-07" },
  { id: "wo-5", productId: "prod-7b", productName: "Yun Palto", qty: 3, value: -267, reason: "damage", createdAt: "2026-07-09" },
];

export const fifoLayers: FifoLayer[] = [
  { id: "f-1", productId: "prod-1", productName: "Klassik Sandal", warehouseId: "wh-main", warehouseName: "Əsas Anbar", batchNo: "QA-0987", batchDate: "2026-05-12", qty: 20, unitCost: 20.5, totalValue: 410 },
  { id: "f-2", productId: "prod-2", productName: "Dəri Kəmər", warehouseId: "wh-p2", warehouseName: "Filial P-2", batchNo: "QA-0987", batchDate: "2026-05-12", qty: 20, unitCost: 26.75, totalValue: 535 },
  { id: "f-3", productId: "prod-tr", productName: "TR-4567", warehouseId: "wh-main", warehouseName: "Əsas Anbar", batchNo: "QA-0987", batchDate: "2026-05-12", qty: 20, unitCost: 26.75, totalValue: 535 },
  { id: "f-4", productId: "prod-tr2", productName: "TR-4567", warehouseId: "wh-p2", warehouseName: "Filial P-2", batchNo: "QA-0987", batchDate: "2026-05-12", qty: 20, unitCost: 87.33, totalValue: 1746.6 },
];

export const retailSales: RetailSale[] = Array.from({ length: 7 }).map((_, i) => ({
  id: `rs-${i + 1}`, orderNo: "TR-4567", customerName: "Leyla Məmmədova",
  branchId: "br-p2", branchName: "Filial P-2", amount: 267, qty: 112,
  status: i < 2 ? "pending" : "completed",
  createdAt: "2026-07-24",
}));

export const returnDocuments: ReturnDocument[] = [
  { id: "rt-1", documentNo: "RT-0212", kind: "pos", amount: -58, status: "processing", createdAt: "2026-07-20" },
  { id: "rt-2", documentNo: "RT-0212", kind: "retail", amount: -58, status: "completed", createdAt: "2026-07-20" },
  { id: "rt-3", documentNo: "RT-0212", kind: "pos", amount: 214, status: "completed", createdAt: "2026-07-19" },
  { id: "rt-4", documentNo: "RT-0212", kind: "retail", amount: 19, status: "completed", createdAt: "2026-07-19" },
];

export const dashboardSummary: DashboardSummary = {
  todaySales: 5345, todaySalesTrend: 12.4,
  ordersCount: 52, ordersTrend: 11,
  warehouseValue: 11345, warehouseValueTrend: 11,
  attentionItemsCount: 8, attentionItemsTrend: -11,
  salesDynamics: [
    { date: "01.07", amount: 4200 }, { date: "02.07", amount: 5000 }, { date: "03.07", amount: 4600 },
    { date: "04.07", amount: 3600 }, { date: "05.07", amount: 3400 }, { date: "06.07", amount: 3300 },
  ],
  categoryBreakdown: [
    { category: "Qadın geyim", percent: 30 }, { category: "Kişi geyim", percent: 25 },
    { category: "Uşaq geyim", percent: 30 }, { category: "Ayaqqabı", percent: 15 },
  ],
  topProducts: [
    { rank: 1, name: "Dəri kəmər", amount: 123 }, { rank: 2, name: "Ayaqqabı", amount: 123 },
    { rank: 3, name: "Yaz Ceketi", amount: 100 }, { rank: 4, name: "Pambıq T-shirt", amount: 98 },
    { rank: 5, name: "Uşaq papağı", amount: 56 }, { rank: 6, name: "Uşaq ayaqqabısı", amount: 34 },
  ],
  criticalStock: [
    { productName: "Klassik Sandal", warehouseName: "Əsas anbar" },
    { productName: "İpək Şarf", warehouseName: "Əsas anbar" },
    { productName: "Uşaq papağı", warehouseName: "Əsas anbar" },
    { productName: "Uşaq Ayaqqabısı", warehouseName: "Əsas anbar" },
    { productName: "Yun Palto", warehouseName: "Əsas anbar" },
  ],
  branchComparison: [
    { branchName: "Əsas Mağaza", value: 8600 }, { branchName: "Filial P-2", value: 10200 },
    { branchName: "Filial P-3", value: 6100 }, { branchName: "Filial P-4", value: 9400 },
  ],
  recentActivity: [
    { id: "a1", message: "12 məhsulda stok minimum həddə çatıb", timeAgo: "8 dəq əvvəl" },
    { id: "a2", message: "PO-3456 sifarişi təchizatçı tərəfindən göndərildi", timeAgo: "8 dəq əvvəl" },
    { id: "a3", message: "Bu gün 56 satış tamamlandı — 12.345 ₼", timeAgo: "1 saat əvvəl" },
    { id: "a4", message: "TR-4567 transferi Filial P-4-ə çatdı", timeAgo: "1 saat əvvəl" },
    { id: "a5", message: "Sayım zamanı 3 məhsulda fərq aşkarlandı", timeAgo: "1 saat əvvəl" },
  ],
};
