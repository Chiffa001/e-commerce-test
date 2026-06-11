import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Cart } from "../types";

const { getMe } = vi.hoisted(() => ({ getMe: vi.fn() }));
const { addToCart, deleteCart, getUserCarts, updateCart } = vi.hoisted(() => ({
  addToCart: vi.fn(),
  deleteCart: vi.fn(),
  getUserCarts: vi.fn(),
  updateCart: vi.fn(),
}));
const { redirectOnSessionExpiry } = vi.hoisted(() => ({
  redirectOnSessionExpiry: vi.fn(async () => {}),
}));

vi.mock("@/modules/user/api", () => ({ getMe }));
vi.mock("../api", () => ({ addToCart, deleteCart, getUserCarts, updateCart }));
vi.mock("@/lib/utils/server-action", () => ({
  redirectOnSessionExpiry,
  toErrorMessage: (error: unknown, fallback = "fallback") =>
    error instanceof Error && error.message ? error.message : fallback,
}));

import { clearCartAction, createCartAction, updateCartAction } from "../actions";

const USER_ID = 7;
const OWNED_CART = 100;
const FOREIGN_CART = 999;

function cart(partial: Partial<Cart>): Cart {
  return { id: 0, products: [], total: 0, discountedTotal: 0, userId: USER_ID, totalProducts: 0, totalQuantity: 0, ...partial };
}

beforeEach(() => {
  vi.clearAllMocks();
  getMe.mockResolvedValue({ id: USER_ID });
  getUserCarts.mockResolvedValue({
    carts: [cart({ id: OWNED_CART })],
    total: 1,
    skip: 0,
    limit: 1,
  });
});

describe("updateCartAction (проверка владельца)", () => {
  const products = [
    { id: 5, quantity: 2 },
    { id: 9, quantity: 1 },
  ];

  it("мутирует корзину, принадлежащую текущему пользователю, и пробрасывает полный список товаров", async () => {
    const updated = cart({ id: OWNED_CART, totalQuantity: 3 });
    updateCart.mockResolvedValue(updated);

    const result = await updateCartAction(OWNED_CART, products);

    expect(getUserCarts).toHaveBeenCalledWith(USER_ID);
    expect(updateCart).toHaveBeenCalledWith(OWNED_CART, products);
    expect(result).toEqual({ ok: true, cart: updated });
  });

  it("отклоняет чужой cartId и НЕ вызывает updateCart", async () => {
    const result = await updateCartAction(FOREIGN_CART, products);

    expect(updateCart).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, error: "Cart not found." });
  });
});

describe("clearCartAction (проверка владельца)", () => {
  it("удаляет корзину, принадлежащую текущему пользователю", async () => {
    deleteCart.mockResolvedValue(cart({ id: OWNED_CART }));

    const result = await clearCartAction(OWNED_CART);

    expect(deleteCart).toHaveBeenCalledWith(OWNED_CART);
    expect(result).toEqual({ ok: true });
  });

  it("отклоняет чужой cartId и НЕ вызывает deleteCart", async () => {
    const result = await clearCartAction(FOREIGN_CART);

    expect(deleteCart).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, error: "Cart not found." });
  });
});

describe("валидация аргументов Server Actions", () => {
  it("updateCartAction отклоняет некорректный cartId до обращения к API", async () => {
    for (const bad of [0, -1, 1.5]) {
      const result = await updateCartAction(bad, [{ id: 5, quantity: 1 }]);
      expect(result).toEqual({ ok: false, error: "Invalid cart id." });
    }
    expect(getUserCarts).not.toHaveBeenCalled();
    expect(updateCart).not.toHaveBeenCalled();
  });

  it("updateCartAction отклоняет пустой/слишком большой список товаров", async () => {
    const tooMany = Array.from({ length: 101 }, (_, i) => ({ id: i + 1, quantity: 1 }));
    for (const bad of [[], tooMany]) {
      const result = await updateCartAction(OWNED_CART, bad);
      expect(result).toEqual({ ok: false, error: "Invalid cart products." });
    }
    expect(updateCart).not.toHaveBeenCalled();
  });

  it("updateCartAction отклоняет дубли товаров и некорректное количество", async () => {
    expect(await updateCartAction(OWNED_CART, [{ id: 5, quantity: 1 }, { id: 5, quantity: 2 }])).toEqual({
      ok: false,
      error: "Duplicate product in cart.",
    });
    for (const qty of [0, 1001, -1]) {
      expect(await updateCartAction(OWNED_CART, [{ id: 5, quantity: qty }])).toEqual({
        ok: false,
        error: "Invalid quantity.",
      });
    }
    expect(updateCart).not.toHaveBeenCalled();
  });

  it("createCartAction отклоняет некорректные productId/quantity", async () => {
    expect(await createCartAction(0)).toEqual({ ok: false, error: "Invalid product id." });
    expect(await createCartAction(5, 1001)).toEqual({ ok: false, error: "Invalid quantity." });
    expect(addToCart).not.toHaveBeenCalled();
  });

  it("clearCartAction отклоняет некорректный cartId", async () => {
    expect(await clearCartAction(-1)).toEqual({ ok: false, error: "Invalid cart id." });
    expect(deleteCart).not.toHaveBeenCalled();
  });
});
