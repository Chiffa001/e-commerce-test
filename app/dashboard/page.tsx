import { Suspense } from "react";
import type { Metadata } from "next";

import { redirectOnAuthError } from "@/lib/utils/server-action";
import { getMe } from "@/modules/user/api";
import { getUserCarts } from "@/modules/carts/api";
import { getProducts, PRODUCTS_PAGE_SIZE } from "@/modules/products/api";
import { UserCard } from "@/modules/user";
import { CartList, CartProvider } from "@/modules/carts";
import { ProductListSkeleton, ProductsSection } from "@/modules/products";

export const metadata: Metadata = {
  title: "Dashboard",
};

const DashboardPage = async () => {
  const productsPromise = getProducts({ limit: PRODUCTS_PAGE_SIZE });
  void productsPromise.catch(() => {});

  let user, carts;
  try {
    user = await getMe();
    carts = (await getUserCarts(user.id)).carts;
  } catch (error) {
    redirectOnAuthError(error);
    throw error;
  }

  return (
    <CartProvider initialCarts={carts}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <aside className="flex flex-col gap-6 lg:col-span-1">
          <UserCard user={user} />
          <section>
            <h2 className="mb-3 text-lg font-semibold text-zinc-900">Your carts</h2>
            <CartList />
          </section>
        </aside>

        <section className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-zinc-900">Products</h2>
          <Suspense fallback={<ProductListSkeleton />}>
            <ProductsSection productsPromise={productsPromise} />
          </Suspense>
        </section>
      </div>
    </CartProvider>
  );
};

export default DashboardPage;
