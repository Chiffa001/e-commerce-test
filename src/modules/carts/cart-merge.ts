import type { AddToCartItem, Cart } from "./types";

const toItems = (cart: Cart): AddToCartItem[] =>
  cart.products.map((product) => ({ id: product.id, quantity: product.quantity }));

export function productsForQuantity(
  cart: Cart,
  productId: number,
  quantity: number,
): AddToCartItem[] {
  return toItems(cart)
    .map((item) => (item.id === productId ? { ...item, quantity } : item))
    .filter((item) => item.quantity >= 1);
}
