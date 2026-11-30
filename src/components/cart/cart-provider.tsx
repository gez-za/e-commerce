"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  size: string;
  colorName: string;
  colorHex: string | null;
  unitPriceXaf: number;
  compareAtPriceXaf: number | null;
  quantity: number;
  maxStock: number;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotalXaf: number;
  hydrated: boolean;
  addLine: (line: CartLine) => void;
  removeLine: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "ngo-cart-v1";
const MAX_PER_LINE = 20;

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartLine =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CartLine).variantId === "string" &&
        typeof (item as CartLine).unitPriceXaf === "number" &&
        typeof (item as CartLine).quantity === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // localStorage can only be read after hydration; defer one frame to
    // avoid a synchronous cascading render.
    const frame = window.requestAnimationFrame(() => {
      setLines(readStored());
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage unavailable (private mode): cart stays in memory.
    }
  }, [lines, hydrated]);

  const addLine = useCallback((line: CartLine) => {
    setLines((current) => {
      const existing = current.find((item) => item.variantId === line.variantId);
      if (existing) {
        return current.map((item) =>
          item.variantId === line.variantId
            ? {
                ...item,
                quantity: Math.min(
                  MAX_PER_LINE,
                  item.quantity + line.quantity,
                  item.maxStock > 0 ? item.maxStock : MAX_PER_LINE,
                ),
              }
            : item,
        );
      }
      return [...current, { ...line, quantity: Math.min(line.quantity, MAX_PER_LINE) }];
    });
  }, []);

  const removeLine = useCallback((variantId: string) => {
    setLines((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setLines((current) =>
      current.flatMap((item) => {
        if (item.variantId !== variantId) return [item];
        if (quantity <= 0) return [];
        const cap = item.maxStock > 0 ? Math.min(item.maxStock, MAX_PER_LINE) : MAX_PER_LINE;
        return [{ ...item, quantity: Math.min(quantity, cap) }];
      }),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotalXaf = lines.reduce(
      (sum, line) => sum + line.unitPriceXaf * line.quantity,
      0,
    );
    return { lines, count, subtotalXaf, hydrated, addLine, removeLine, setQuantity, clear };
  }, [lines, hydrated, addLine, removeLine, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart doit être utilisé dans CartProvider");
  return context;
}
