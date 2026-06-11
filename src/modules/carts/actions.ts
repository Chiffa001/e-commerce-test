"use server";

import { redirectOnSessionExpiry, toErrorMessage } from "@/lib/utils/server-action";
import { assertIntInRange, assertPositiveInt } from "@/lib/utils/validate";
import { getMe } from "@/modules/user/api";

import { addToCart, deleteCart, getUserCarts, updateCart } from "./api";
import type { AddToCartItem, Cart } from "./types";

const MAX_QUANTITY = 1000;
const MAX_CART_ITEMS = 100;

export type AddToCartResult =
  | { ok: true; cart: Cart }
  | { ok: false; error: string };

export type CartMutationResult =
  | { ok: true; cart: Cart }
  | { ok: false; error: string };

export type ClearCartResult = { ok: true } | { ok: false; error: string };

function assertCartItems(products: AddToCartItem[]): void {
  if (!Array.isArray(products) || products.length === 0 || products.length > MAX_CART_ITEMS) {
    throw new Error("Invalid cart products.");
  }
  const ids = new Set<number>();
  for (const item of products) {
    assertPositiveInt(item.id, "product id");
    assertIntInRange(item.quantity, "quantity", 1, MAX_QUANTITY);
    if (ids.has(item.id)) {
      throw new Error("Duplicate product in cart.");
    }
    ids.add(item.id);
  }
}

async function assertCartOwnership(cartId: number): Promise<void> {
  const me = await getMe();
  const { carts } = await getUserCarts(me.id);
  if (!carts.some((cart) => cart.id === cartId)) {
    throw new Error("Cart not found.");
  }
}

export async function createCartAction(
  productId: number,
  quantity = 1,
): Promise<AddToCartResult> {
  try {
    assertPositiveInt(productId, "product id");
    assertIntInRange(quantity, "quantity", 1, MAX_QUANTITY);
    const me = await getMe();
    const cart = await addToCart({
      userId: me.id,
      products: [{ id: productId, quantity }],
    });
    return { ok: true, cart };
  } catch (error) {
    await redirectOnSessionExpiry(error);
    return { ok: false, error: toErrorMessage(error, "Could not add to cart.") };
  }
}

export async function updateCartAction(
  cartId: number,
  products: AddToCartItem[],
): Promise<CartMutationResult> {
  try {
    assertPositiveInt(cartId, "cart id");
    assertCartItems(products);
    await assertCartOwnership(cartId);
    const cart = await updateCart(cartId, products);
    return { ok: true, cart };
  } catch (error) {
    await redirectOnSessionExpiry(error);
    return { ok: false, error: toErrorMessage(error, "Could not update the cart.") };
  }
}

export async function clearCartAction(cartId: number): Promise<ClearCartResult> {
  try {
    assertPositiveInt(cartId, "cart id");
    await assertCartOwnership(cartId);
    await deleteCart(cartId);
    return { ok: true };
  } catch (error) {
    await redirectOnSessionExpiry(error);
    return { ok: false, error: toErrorMessage(error, "Could not clear the cart.") };
  }
}
