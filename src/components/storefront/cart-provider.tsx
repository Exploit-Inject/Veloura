"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CartStorageItem {
  productId: string;
  quantity: number;
  expectedPrice?: number;
  size?: string;
}

interface CartContextValue {
  items: CartStorageItem[];
  itemCount: number;
  addItem: (
    productId: string,
    quantity?: number,
    expectedPrice?: number,
    size?: string
  ) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  removeItem: (productId: string, size?: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "veloura_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartStorageItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartStorageItem[];
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(parsed);
        }
      }
    } catch {
      // Ignore corrupt localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (productId: string, quantity = 1, expectedPrice?: number, size?: string) => {
      const normalizedSize = size?.trim() || undefined;
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productId === productId &&
            (i.size ?? "") === (normalizedSize ?? "")
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(99, next[idx].quantity + quantity),
            expectedPrice: expectedPrice ?? next[idx].expectedPrice,
          };
          return next;
        }
        return [
          ...prev,
          { productId, quantity, expectedPrice, size: normalizedSize },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size?: string) => {
      const normalizedSize = size?.trim() || "";
      setItems((prev) =>
        quantity <= 0
          ? prev.filter(
              (i) =>
                !(
                  i.productId === productId &&
                  (i.size ?? "") === normalizedSize
                )
            )
          : prev.map((i) =>
              i.productId === productId && (i.size ?? "") === normalizedSize
                ? { ...i, quantity: Math.min(99, quantity) }
                : i
            )
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, size?: string) => {
    const normalizedSize = size?.trim() || "";
    setItems((prev) =>
      prev.filter(
        (i) =>
          !(i.productId === productId && (i.size ?? "") === normalizedSize)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
