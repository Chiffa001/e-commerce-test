"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

import { clearCartAction, createCartAction, updateCartAction } from "../actions";
import { productsForQuantity } from "../cart-merge";
import type { Cart } from "../types";

export type CartOpResult = { ok: true } | { ok: false; error: string };

interface CartActions {
  addProduct: (productId: number) => Promise<CartOpResult>;
  setQuantity: (cartId: number, productId: number, quantity: number) => Promise<CartOpResult>;
  clearCart: (cartId: number) => Promise<CartOpResult>;
}

const CartDataContext = createContext<Cart[] | null>(null);
const CartActionsContext = createContext<CartActions | null>(null);

export const useCartData = (): Cart[] => {
  const carts = useContext(CartDataContext);
  if (carts === null) {
    throw new Error("useCartData must be used within <CartProvider>");
  }
  return carts;
};

export const useCartActions = (): CartActions => {
  const actions = useContext(CartActionsContext);
  if (!actions) {
    throw new Error("useCartActions must be used within <CartProvider>");
  }
  return actions;
};

interface CartProviderProps {
  initialCarts: Cart[];
  children: React.ReactNode;
}

export const CartProvider = ({ initialCarts, children }: CartProviderProps) => {
  const [carts, setCarts] = useState<Cart[]>(initialCarts);

  const cartsRef = useRef(carts);

  const queueRef = useRef<Promise<unknown>>(Promise.resolve());

  const commit = useCallback((next: Cart[]) => {
    cartsRef.current = next;
    setCarts(next);
  }, []);

  const enqueue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const run = queueRef.current.then(task, task);
    queueRef.current = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }, []);

  const addProduct = useCallback(async (productId: number): Promise<CartOpResult> => {
    const res = await createCartAction(productId);
    return res.ok ? { ok: true } : { ok: false, error: res.error };
  }, []);

  const setQuantity = useCallback(
    (cartId: number, productId: number, quantity: number): Promise<CartOpResult> =>
      enqueue(async () => {
        const cart = cartsRef.current.find((c) => c.id === cartId);
        if (!cart) {
          return { ok: false, error: "Cart not found." };
        }
        const res = await updateCartAction(cartId, productsForQuantity(cart, productId, quantity));
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        commit(cartsRef.current.map((c) => (c.id === cartId ? res.cart : c)));
        return { ok: true };
      }),
    [enqueue, commit],
  );

  const clearCart = useCallback(
    (cartId: number): Promise<CartOpResult> =>
      enqueue(async () => {
        const res = await clearCartAction(cartId);
        if (!res.ok) {
          return { ok: false, error: res.error };
        }
        commit(cartsRef.current.filter((c) => c.id !== cartId));
        return { ok: true };
      }),
    [enqueue, commit],
  );

  const actions = useMemo<CartActions>(
    () => ({ addProduct, setQuantity, clearCart }),
    [addProduct, setQuantity, clearCart],
  );

  return (
    <CartActionsContext.Provider value={actions}>
      <CartDataContext.Provider value={carts}>{children}</CartDataContext.Provider>
    </CartActionsContext.Provider>
  );
};
