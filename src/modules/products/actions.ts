"use server";

import { redirectOnSessionExpiry, toErrorMessage } from "@/lib/utils/server-action";
import { assertIntInRange } from "@/lib/utils/validate";

import { getProducts } from "./api";
import type { ProductsResponse } from "./types";

const MAX_SKIP = 100_000;

export type LoadProductsResult =
  | { ok: true; data: ProductsResponse }
  | { ok: false; error: string };

export async function loadMoreProductsAction(skip: number): Promise<LoadProductsResult> {
  try {
    assertIntInRange(skip, "skip", 0, MAX_SKIP);
    const data = await getProducts({ skip });
    return { ok: true, data };
  } catch (error) {
    await redirectOnSessionExpiry(error);
    return { ok: false, error: toErrorMessage(error, "Could not load products.") };
  }
}
