import { create } from "zustand";
import type { CartLine, Product } from "../types/entities";

interface CartState {
  lines: CartLine[];
  addProduct: (p: Product) => void;
  incrementLine: (productId: string, delta: number) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  lines: [],
  addProduct: (p) => {
    const existing = get().lines.find((l) => l.productId === p.id);
    if (existing) {
      get().incrementLine(p.id, 1);
      return;
    }
    set((s) => ({
      lines: [...s.lines, { productId: p.id, productName: p.name, unitPrice: p.price, qty: 1, stockQty: p.stockQty }],
    }));
  },
  incrementLine: (productId, delta) =>
    set((s) => ({
      lines: s.lines
        .map((l) => (l.productId === productId ? { ...l, qty: Math.max(0, l.qty + delta) } : l))
        .filter((l) => l.qty > 0),
    })),
  removeLine: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
  clear: () => set({ lines: [] }),
  total: () => get().lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
}));
