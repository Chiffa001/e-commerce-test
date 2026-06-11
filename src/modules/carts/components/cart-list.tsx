"use client";

import { useState } from "react";
import { Button, Card, toast } from "@heroui/react";

import { formatPrice } from "@/lib/utils/format-price";

import { useCartActions, useCartData } from "./cart-provider";
import type { Cart, CartProduct } from "../types";

export const CartList = () => {
  const carts = useCartData();
  const { setQuantity, clearCart: clearCartOp } = useCartActions();
  const [busyItems, setBusyItems] = useState<Set<string>>(new Set());
  const [clearing, setClearing] = useState<Set<number>>(new Set());

  const itemKey = (cartId: number, productId: number) => `${cartId}:${productId}`;

  const toggle = <T,>(setter: (fn: (prev: Set<T>) => Set<T>) => void, value: T, on: boolean) =>
    setter((prev) => {
      const next = new Set(prev);
      if (on) next.add(value);
      else next.delete(value);
      return next;
    });

  async function changeQuantity(cart: Cart, product: CartProduct, delta: number) {
    const quantity = product.quantity + delta;
    if (quantity < 1) return;

    const key = itemKey(cart.id, product.id);
    toggle(setBusyItems, key, true);
    const result = await setQuantity(cart.id, product.id, quantity);
    if (!result.ok) {
      toast.danger(result.error);
    }
    toggle(setBusyItems, key, false);
  }

  async function clearCart(cartId: number) {
    toggle(setClearing, cartId, true);
    const result = await clearCartOp(cartId);
    if (result.ok) {
      toast.success("Cart cleared");
    } else {
      toast.danger(result.error);
      toggle(setClearing, cartId, false);
    }
  }

  if (carts.length === 0) {
    return (
      <Card className="p-6 text-sm text-zinc-500">Your cart is empty.</Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {carts.map((cart) => (
        <Card key={cart.id} className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900">Cart #{cart.id}</h3>
            <span className="text-xs text-zinc-400">
              {cart.totalProducts} products · {cart.totalQuantity} items
            </span>
          </div>

          <ul className="flex flex-col divide-y divide-zinc-100">
            {cart.products.map((product) => {
              const busy = busyItems.has(itemKey(cart.id, product.id));
              return (
                <li key={product.id} className="flex items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm text-zinc-700">
                    {product.title}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      isIconOnly
                      variant="outline"
                      isDisabled={busy || product.quantity <= 1}
                      onPress={() => changeQuantity(cart, product, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </Button>
                    <span className="w-6 text-center text-sm tabular-nums">{product.quantity}</span>
                    <Button
                      size="sm"
                      isIconOnly
                      variant="outline"
                      isDisabled={busy}
                      onPress={() => changeQuantity(cart, product, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </Button>
                  </div>

                  <span className="w-20 shrink-0 text-right text-sm font-medium tabular-nums text-zinc-900">
                    {formatPrice(product.total)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
            <div className="text-sm">
              <span className="font-semibold text-zinc-900">{formatPrice(cart.discountedTotal)}</span>{" "}
              <span className="text-xs text-zinc-400 line-through">{formatPrice(cart.total)}</span>
            </div>
            <Button
              size="sm"
              variant="danger-soft"
              isDisabled={clearing.has(cart.id)}
              onPress={() => clearCart(cart.id)}
            >
              {clearing.has(cart.id) ? "Clearing…" : "Clear cart"}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
};
