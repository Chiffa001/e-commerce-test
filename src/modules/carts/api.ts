import "server-only";

import { apiFetch } from "@/lib/api/core/client";

import type { AddToCartItem, AddToCartPayload, Cart, CartsResponse, DeletedCart } from "./types";

export function getUserCarts(userId: number): Promise<CartsResponse> {
  return apiFetch<CartsResponse>(`/auth/carts/user/${userId}`);
}

export function addToCart(payload: AddToCartPayload): Promise<Cart> {
  return apiFetch<Cart>("/auth/carts/add", {
    method: "POST",
    body: payload,
  });
}

export function updateCart(cartId: number, products: AddToCartItem[]): Promise<Cart> {
  return apiFetch<Cart>(`/auth/carts/${cartId}`, {
    method: "PUT",
    body: { merge: true, products },
  });
}

export function deleteCart(cartId: number): Promise<DeletedCart> {
  return apiFetch<DeletedCart>(`/auth/carts/${cartId}`, { method: "DELETE" });
}
