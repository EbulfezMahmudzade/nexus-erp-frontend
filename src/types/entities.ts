// =====================================================================
// DOMAIN TYPES — bu fayl gələcək backend kontraktının "shape"-ini əks etdirir.
// Backend komandası bu interfeyslərə uyğun JSON qaytardıqda, yalnız
// src/services/* daxilindəki mock funksiyalar real fetch/axios çağırışları
// ilə əvəz olunmalıdır. UI qatı bu tiplərdən asılıdır, mock-dan yox.
// =====================================================================

export type UUID = string;

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface SortParam {
  field: string;
  direction: "asc" | "desc";
}

export type ApiErrorCode =
  | "BAD_REQUEST" // 400
  | "UNAUTHORIZED" // 401
  | "FORBIDDEN" // 403
  | "NOT_FOUND" // 404
  | "CONFLICT" // 409
  | "VALIDATION_ERROR" // 422
  | "SERVER_ERROR" // 500
  | "NETWORK_ERROR"
  | "TIMEOUT";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  fieldErrors?: Record<string, string>;
}

// --- Auth / User -------------------------------------------------------

export interface Branch {
  id: UUID;
  name: string;
}

export interface Company {
  id: UUID;
  name: string;
}

export type UserRole = "admin" | "sales_manager" | "warehouse_operator" | "cashier";

export interface User {
  id: UUID;
  fullName: string;
  roleLabel: string; // e.g. "Satış Meneceri"
  role: UserRole;
  avatarUrl?: string;
  activeBranch: Branch;
  permissions: Permission[];
}

export type Permission =
  | "products.view" | "products.edit" | "products.delete"
  | "receiving.manage" | "transfer.manage" | "count.manage" | "writeoff.manage"
  | "sales.manage" | "pos.manage" | "returns.manage"
  | "reports.view";

// --- Catalog -------------------------------------------------------------

export interface Category {
  id: UUID;
  name: string;
  productCount: number;
  iconUrl?: string;
  subCategories: SubCategory[];
}

export interface SubCategory {
  id: UUID;
  name: string;
}

export type ProductStatus = "available" | "out_of_stock" | "low_stock";

export interface Product {
  id: UUID;
  sku: string;
  name: string;
  imageUrl?: string;
  categoryId: UUID;
  categoryName: string;
  brand?: string;
  color?: string;
  price: number;
  warehouseId: UUID;
  warehouseName: string;
  stockQty: number;
  status: ProductStatus;
  updatedAt: string; // ISO date
}

export interface ProductListFilters {
  search?: string;
  categoryId?: UUID;
  brand?: string;
  warehouseId?: UUID;
  status?: ProductStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sort?: SortParam;
}

export interface ProductFormInput {
  sku: string;
  name: string;
  categoryId: UUID;
  brand?: string;
  color?: string;
  price: number;
  warehouseId: UUID;
  stockQty: number;
}

// --- Warehouse -----------------------------------------------------------

export interface Warehouse {
  id: UUID;
  name: string;
}

export interface Supplier {
  id: UUID;
  name: string;
}

export type ReceivingStatus = "draft" | "completed" | "partially_completed" | "not_completed";
export type ReceivingStep = "order_sent" | "physical_receiving" | "invoice_entry" | "stock_updated";

export interface ReceivingLine {
  id: UUID;
  productId: UUID;
  productSku: string;
  productName: string;
  productImageUrl?: string;
  orderedQty: number;
  actualQty: number;
}

export interface ReceivingDocument {
  id: UUID;
  documentNo: string;
  relatedOrderId?: UUID;
  warehouseId: UUID;
  warehouseName: string;
  supplierId?: UUID;
  supplierName: string;
  status: ReceivingStatus;
  currentStep: ReceivingStep;
  lines: ReceivingLine[];
  createdAt: string;
}

export type TransferStatus = "in_transit" | "completed" | "discrepancy";

export interface TransferLine {
  productId: UUID;
  productName: string;
  qty: number;
}

export interface TransferDocument {
  id: UUID;
  documentNo: string;
  fromWarehouseId: UUID;
  fromWarehouseName: string;
  toWarehouseId: UUID;
  toWarehouseName: string;
  itemCount: number;
  totalQty: number;
  status: TransferStatus;
  date: string;
  lines?: TransferLine[];
}

export type CountStatus = "in_progress" | "completed";

export interface CountLine {
  id: UUID;
  productId: UUID;
  productName: string;
  systemQty: number;
  actualQty: number | null;
  diff: number;
  costImpact: number;
}

export interface CountSession {
  id: UUID;
  documentNo: string;
  warehouseId: UUID;
  warehouseName: string;
  categoryId?: UUID;
  categoryName?: string;
  startedAt: string;
  status: CountStatus;
  lines: CountLine[];
}

export type WriteOffReason = "damage" | "expired" | "loss" | "other";

export interface WriteOffLine {
  id: UUID;
  productId: UUID;
  productName: string;
  qty: number;
  value: number;
  reason: WriteOffReason;
  createdAt: string;
}

export interface WriteOffFormInput {
  warehouseId: UUID;
  reason: WriteOffReason;
  supplierId?: UUID;
  productId: UUID;
  qty: number;
}

// --- FIFO / Reports --------------------------------------------------------

export interface FifoLayer {
  id: UUID;
  productId: UUID;
  productName: string;
  warehouseId: UUID;
  warehouseName: string;
  batchNo: string;
  batchDate: string;
  qty: number;
  unitCost: number;
  totalValue: number;
}

export interface FifoReportSummary {
  totalWarehouseValue: number;
  activeProductCount: number;
}

export interface SalesReportPoint {
  date: string;
  amount: number;
}

// --- Sales / POS / Returns ---------------------------------------------------

export type RetailSaleStatus = "pending" | "completed" | "cancelled";

export interface RetailSale {
  id: UUID;
  orderNo: string;
  customerId?: UUID;
  customerName: string;
  branchId: UUID;
  branchName: string;
  amount: number;
  qty: number;
  status: RetailSaleStatus;
  createdAt: string;
}

export interface CartLine {
  productId: UUID;
  productName: string;
  unitPrice: number;
  qty: number;
  stockQty: number;
}

export type PaymentMethod = "cash" | "card";

export interface PosSaleInput {
  branchId: UUID;
  lines: { productId: UUID; qty: number }[];
  paymentMethod: PaymentMethod;
}

export type ReturnDocKind = "pos" | "retail";
export type ReturnStatus = "processing" | "completed";

export interface ReturnableLine {
  productId: UUID;
  productName: string;
  soldQty: number;
  returnQty: number;
}

export interface ReturnDocument {
  id: UUID;
  documentNo: string;
  kind: ReturnDocKind;
  amount: number;
  status: ReturnStatus;
  createdAt: string;
}

// --- Dashboard -------------------------------------------------------------

export interface DashboardSummary {
  todaySales: number;
  todaySalesTrend: number;
  ordersCount: number;
  ordersTrend: number;
  warehouseValue: number;
  warehouseValueTrend: number;
  attentionItemsCount: number;
  attentionItemsTrend: number;
  salesDynamics: SalesReportPoint[];
  categoryBreakdown: { category: string; percent: number }[];
  topProducts: { name: string; amount: number; rank: number }[];
  criticalStock: { productName: string; warehouseName: string }[];
  branchComparison: { branchName: string; value: number }[];
  recentActivity: { id: UUID; message: string; timeAgo: string }[];
}
