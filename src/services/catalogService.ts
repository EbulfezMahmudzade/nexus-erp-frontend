// UI -> bu fayl -> (gələcəkdə) backend. Komponentlər heç vaxt birbaşa mockData import etməməlidir.
import { delay, uid } from "../lib/utils";
import { ApiException } from "./apiError";
import { categories as seedCategories, products as seedProducts } from "./mockData";
import type { Category, PaginatedResponse, Product, ProductFormInput, ProductListFilters } from "../types/entities";

let categories = [...seedCategories];
let products = [...seedProducts];

export async function getCategories(): Promise<Category[]> {
  return delay(categories, 400);
}

export async function createCategory(name: string): Promise<Category> {
  if (!name.trim()) throw new ApiException({ code: "VALIDATION_ERROR", message: "Ad tələb olunur" });
  const cat: Category = { id: uid("cat"), name, productCount: 0, subCategories: [] };
  categories = [...categories, cat];
  return delay(cat, 500);
}

export async function getProducts(filters: ProductListFilters): Promise<PaginatedResponse<Product>> {
  let result = [...products];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(q) || p.sku.includes(q));
  }
  if (filters.categoryId) result = result.filter((p) => p.categoryId === filters.categoryId);
  if (filters.brand) result = result.filter((p) => p.brand === filters.brand);
  if (filters.warehouseId) result = result.filter((p) => p.warehouseId === filters.warehouseId);
  if (filters.status) result = result.filter((p) => p.status === filters.status);

  if (filters.sort) {
    const { field, direction } = filters.sort;
    result.sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[field];
      const bv = (b as unknown as Record<string, unknown>)[field];
      if (typeof av === "number" && typeof bv === "number") return direction === "asc" ? av - bv : bv - av;
      return direction === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }

  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 10;
  const total = result.length;
  const start = (page - 1) * pageSize;
  const items = result.slice(start, start + pageSize);

  return delay({ items, pagination: { page, pageSize, total } }, 500);
}

export async function getProductStats() {
  const total = products.length;
  const inStock = products.filter((p) => p.status !== "out_of_stock").length;
  const lowStock = products.filter((p) => p.status === "low_stock").length;
  const outOfStock = products.filter((p) => p.status === "out_of_stock").length;
  return delay({ total, inStock, lowStock, outOfStock }, 300);
}

function validateProductInput(input: ProductFormInput) {
  const fieldErrors: Record<string, string> = {};
  if (!input.name.trim()) fieldErrors.name = "Məhsul adı tələb olunur";
  if (!input.sku.trim()) fieldErrors.sku = "SKU tələb olunur";
  if (!input.categoryId) fieldErrors.categoryId = "Kateqoriya seçin";
  if (!input.warehouseId) fieldErrors.warehouseId = "Anbar seçin";
  if (!(input.price > 0)) fieldErrors.price = "Qiymət 0-dan böyük olmalıdır";
  if (input.stockQty < 0) fieldErrors.stockQty = "Say mənfi ola bilməz";
  if (Object.keys(fieldErrors).length) {
    throw new ApiException({ code: "VALIDATION_ERROR", message: "Formada xətalar var", fieldErrors });
  }
}

export async function createProduct(input: ProductFormInput): Promise<Product> {
  validateProductInput(input);
  if (products.some((p) => p.sku === input.sku)) {
    throw new ApiException({ code: "CONFLICT", message: "Bu SKU artıq mövcuddur" });
  }
  const cat = categories.find((c) => c.id === input.categoryId);
  const product: Product = {
    id: uid("prod"),
    sku: input.sku,
    name: input.name,
    categoryId: input.categoryId,
    categoryName: cat?.name ?? "",
    brand: input.brand,
    color: input.color,
    price: input.price,
    warehouseId: input.warehouseId,
    warehouseName: input.warehouseId,
    stockQty: input.stockQty,
    status: input.stockQty === 0 ? "out_of_stock" : input.stockQty < 15 ? "low_stock" : "available",
    updatedAt: new Date().toISOString(),
  };
  products = [product, ...products];
  return delay(product, 600);
}

export async function updateProduct(id: string, input: ProductFormInput): Promise<Product> {
  validateProductInput(input);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw new ApiException({ code: "NOT_FOUND", message: "Məhsul tapılmadı" });
  const updated: Product = {
    ...products[idx],
    ...input,
    status: input.stockQty === 0 ? "out_of_stock" : input.stockQty < 15 ? "low_stock" : "available",
    updatedAt: new Date().toISOString(),
  };
  products = products.map((p) => (p.id === id ? updated : p));
  return delay(updated, 600);
}

export async function deleteProduct(id: string): Promise<void> {
  products = products.filter((p) => p.id !== id);
  return delay(undefined, 400);
}

export async function bulkDeleteProducts(ids: string[]): Promise<void> {
  products = products.filter((p) => !ids.includes(p.id));
  return delay(undefined, 500);
}
