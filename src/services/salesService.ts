import { delay, uid } from "../lib/utils";
import { ApiException } from "./apiError";
import {
  retailSales as seedRetail, returnDocuments as seedReturns, fifoLayers,
  dashboardSummary, products as seedProducts,
} from "./mockData";
import type {
  RetailSale, RetailSaleStatus, ReturnDocument, FifoLayer, FifoReportSummary,
  DashboardSummary, CartLine, PosSaleInput,
} from "../types/entities";

let retailSales = [...seedRetail];
let returns = [...seedReturns];

// --- Retail sales ---
export async function getRetailSales(status?: RetailSaleStatus | "all"): Promise<RetailSale[]> {
  const filtered = !status || status === "all" ? retailSales : retailSales.filter((s) => s.status === status);
  return delay(filtered, 450);
}

// --- POS ---
export async function getPosProducts() {
  return delay(seedProducts.filter((p) => p.status !== "out_of_stock").slice(0, 8), 350);
}

export async function submitPosSale(input: PosSaleInput, lines: CartLine[]): Promise<{ receiptNo: string; total: number }> {
  if (!lines.length) throw new ApiException({ code: "VALIDATION_ERROR", message: "Səbət boşdur" });
  const oversell = lines.find((l) => l.qty > l.stockQty);
  if (oversell) {
    throw new ApiException({ code: "CONFLICT", message: `"${oversell.productName}" üçün stokda kifayət qədər məhsul yoxdur` });
  }
  const total = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  await delay(null, 700);
  void input;
  return { receiptNo: `POS-${Math.floor(Math.random() * 9000 + 1000)}`, total };
}

// --- Returns ---
export async function findSaleForReturn(saleNo: string) {
  if (!saleNo.trim()) throw new ApiException({ code: "VALIDATION_ERROR", message: "Satış nömrəsi daxil edin" });
  if (saleNo.toUpperCase() === "NOTFOUND") throw new ApiException({ code: "NOT_FOUND", message: "Satış tapılmadı" });
  return delay({
    saleNo,
    lines: [
      { productId: "prod-1", productName: "Klassik Sandal", soldQty: 2, returnQty: 0 },
      { productId: "prod-5", productName: "Uşaq Papağı", soldQty: 1, returnQty: 0 },
      { productId: "prod-5b", productName: "Uşaq Papağı", soldQty: 1, returnQty: 0 },
      { productId: "prod-1b", productName: "Klassik Sandal", soldQty: 1, returnQty: 0 },
    ],
  }, 500);
}

export async function getReturns(): Promise<ReturnDocument[]> {
  return delay(returns, 400);
}

export async function confirmReturn(lines: { returnQty: number }[]): Promise<ReturnDocument> {
  const totalReturned = lines.reduce((s, l) => s + l.returnQty, 0);
  if (totalReturned === 0) throw new ApiException({ code: "VALIDATION_ERROR", message: "Qaytarılan miqdar 0-dır" });
  const doc: ReturnDocument = { id: uid("rt"), documentNo: `RT-${Math.floor(Math.random() * 9000 + 1000)}`, kind: "pos", amount: -totalReturned * 29, status: "processing", createdAt: new Date().toISOString() };
  returns = [doc, ...returns];
  return delay(doc, 700);
}

// --- Reports ---
export async function getFifoLayers(): Promise<{ layers: FifoLayer[]; summary: FifoReportSummary }> {
  return delay({ layers: fifoLayers, summary: { totalWarehouseValue: 1177750, activeProductCount: 312 } }, 500);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return delay(dashboardSummary, 500);
}
