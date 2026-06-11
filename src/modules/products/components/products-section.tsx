import { redirectOnAuthError } from "@/lib/utils/server-action";

import type { ProductsResponse } from "../types";
import { ProductList } from "./product-list";

export async function ProductsSection({
  productsPromise,
}: {
  productsPromise: Promise<ProductsResponse>;
}) {
  let products;
  try {
    products = await productsPromise;
  } catch (error) {
    redirectOnAuthError(error);
    throw error;
  }
  return <ProductList initial={products} />;
}
