import "server-only";

import { apiFetch } from "@/lib/api/core/client";

import type { ProductsResponse } from "./types";

export const PRODUCTS_PAGE_SIZE = 5;

interface GetProductsParams {
  limit?: number;
  skip?: number;
}

export function getProducts({
  limit = PRODUCTS_PAGE_SIZE,
  skip = 0,
}: GetProductsParams = {}): Promise<ProductsResponse> {
  return apiFetch<ProductsResponse>("/auth/products", {
    query: { limit, skip },
  });
}
