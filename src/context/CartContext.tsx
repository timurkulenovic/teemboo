import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Product, Size, TeeColour } from "../types";
import { getProduct } from "../data/products";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  count: number;
  subtotal: number;
  open: () => void;
  close: () => void;
  add: (product: Product, size: Size, quantity: number, colour: TeeColour) => void;
  remove: (productId: string, size: Size, colour: TeeColour) => void;
  setQuantity: (productId: string, size: Size, quantity: number, colour: TeeColour) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "teemboo-cart";

const same = (i: CartItem, productId: string, size: Size, colour: TeeColour) =>
  i.product.id === productId && i.size === size && i.colour === colour;

function loadInitial(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    // Refresh each product from the catalogue and drop items that no longer exist or lack a colour.
    return parsed.flatMap((item) => {
      const product = getProduct(item.product?.id);
      return product && item.colour && product.mockups[item.colour] ? [{ ...item, product }] : [];
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitial);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const add = useCallback((product: Product, size: Size, quantity: number, colour: TeeColour) => {
    setItems((prev) => {
      const existing = prev.find((i) => same(i, product.id, size, colour));
      if (existing) {
        return prev.map((i) =>
          same(i, product.id, size, colour) ? { ...i, quantity: i.quantity + quantity } : i,
        );
      }
      return [...prev, { product, size, quantity, colour }];
    });
    setIsOpen(true);
  }, []);

  const remove = useCallback((productId: string, size: Size, colour: TeeColour) => {
    setItems((prev) => prev.filter((i) => !same(i, productId, size, colour)));
  }, []);

  const setQuantity = useCallback(
    (productId: string, size: Size, quantity: number, colour: TeeColour) => {
      setItems((prev) =>
        prev
          .map((i) =>
            same(i, productId, size, colour)
              ? { ...i, quantity: Math.max(0, quantity) }
              : i,
          )
          .filter((i) => i.quantity > 0),
      );
    },
    [],
  );

  const clear = useCallback(() => setItems([]), []);

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.product.price, 0),
    [items],
  );

  const value: CartContextValue = {
    items,
    isOpen,
    count,
    subtotal,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    add,
    remove,
    setQuantity,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
