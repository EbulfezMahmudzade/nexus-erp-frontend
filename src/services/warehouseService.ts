import { delay, uid } from "../lib/utils";
import { ApiException } from "./apiError";
import {
  receivingDocuments as seedReceiving, transferDocuments as seedTransfers,
  countSession as seedCount, writeOffLines as seedWriteOff, warehouses, suppliers,
} from "./mockData";
import type {
  ReceivingDocument, TransferDocument, TransferStatus, CountSession,
  WriteOffLine, WriteOffFormInput, Warehouse, Supplier,
} from "../types/entities";

let receivingDocs = [...seedReceiving];
let transfers = [...seedTransfers];
let countData: CountSession = { ...seedCount, lines: [...seedCount.lines] };
let writeOffs = [...seedWriteOff];

export async function getWarehouses(): Promise<Warehouse[]> { return delay(warehouses, 200); }
export async function getSuppliers(): Promise<Supplier[]> { return delay(suppliers, 200); }

// --- Receiving (Qəbul Aktı / Mədaxil) ---
export async function getReceivingDocuments(): Promise<ReceivingDocument[]> {
  return delay(receivingDocs, 450);
}

export async function confirmReceiving(lines: { orderedQty: number; actualQty: number }[]): Promise<{ hasDiscrepancy: boolean }> {
  const hasDiscrepancy = lines.some((l) => l.orderedQty !== l.actualQty);
  await delay(null, 700);
  return { hasDiscrepancy };
}

// --- Transfer ---
export async function getTransfers(status?: TransferStatus | "all"): Promise<TransferDocument[]> {
  const filtered = !status || status === "all" ? transfers : transfers.filter((t) => t.status === status);
  return delay(filtered, 450);
}

export async function createTransfer(input: { fromWarehouseId: string; toWarehouseId: string; lines: { productId: string; qty: number }[] }): Promise<TransferDocument> {
  if (input.fromWarehouseId === input.toWarehouseId) {
    throw new ApiException({ code: "VALIDATION_ERROR", message: "Göndərən və qəbul edən anbar eyni ola bilməz", fieldErrors: { toWarehouseId: "Fərqli anbar seçin" } });
  }
  if (!input.lines.length) {
    throw new ApiException({ code: "VALIDATION_ERROR", message: "Ən azı bir məhsul əlavə edin" });
  }
  const from = warehouses.find((w) => w.id === input.fromWarehouseId)!;
  const to = warehouses.find((w) => w.id === input.toWarehouseId)!;
  const doc: TransferDocument = {
    id: uid("tr"), documentNo: `TR-${Math.floor(Math.random() * 9000 + 1000)}`,
    fromWarehouseId: from.id, fromWarehouseName: from.name, toWarehouseId: to.id, toWarehouseName: to.name,
    itemCount: input.lines.length, totalQty: input.lines.reduce((s, l) => s + l.qty, 0),
    status: "in_transit", date: new Date().toISOString().slice(0, 10),
  };
  transfers = [doc, ...transfers];
  return delay(doc, 600);
}

export async function acceptTransfer(id: string): Promise<TransferDocument> {
  const idx = transfers.findIndex((t) => t.id === id);
  if (idx === -1) throw new ApiException({ code: "NOT_FOUND", message: "Transfer tapılmadı" });
  const updated = { ...transfers[idx], status: "completed" as TransferStatus };
  transfers = transfers.map((t) => (t.id === id ? updated : t));
  return delay(updated, 500);
}

// --- Count (Sayım) ---
export async function getCountSession(): Promise<CountSession> {
  return delay(countData, 450);
}

export async function updateCountLine(lineId: string, actualQty: number): Promise<CountSession> {
  countData = {
    ...countData,
    lines: countData.lines.map((l) => l.id === lineId ? { ...l, actualQty, diff: actualQty - l.systemQty, costImpact: (actualQty - l.systemQty) * 46 } : l),
  };
  return delay(countData, 300);
}

export async function confirmCountDiscrepancy(): Promise<CountSession> {
  countData = { ...countData, status: "completed" };
  return delay(countData, 700);
}

// --- Write-off (Silinmə) ---
export async function getWriteOffs(): Promise<WriteOffLine[]> {
  return delay(writeOffs, 400);
}

export async function createWriteOff(input: WriteOffFormInput, productName: string, unitValue: number): Promise<WriteOffLine> {
  if (!input.warehouseId) throw new ApiException({ code: "VALIDATION_ERROR", message: "Anbar seçin", fieldErrors: { warehouseId: "Anbar seçin" } });
  if (!input.qty || input.qty <= 0) throw new ApiException({ code: "VALIDATION_ERROR", message: "Miqdar düzgün deyil", fieldErrors: { qty: "Miqdar 0-dan böyük olmalıdır" } });
  const line: WriteOffLine = { id: uid("wo"), productId: input.productId, productName, qty: input.qty, value: -(unitValue * input.qty), reason: input.reason, createdAt: new Date().toISOString() };
  writeOffs = [line, ...writeOffs];
  return delay(line, 600);
}
