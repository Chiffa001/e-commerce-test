import { Skeleton } from "@heroui/react";

import { CartListSkeleton } from "@/modules/carts";
import { ProductListSkeleton } from "@/modules/products";
import { UserCardSkeleton } from "@/modules/user";

const DashboardLoading = () => {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <aside className="flex flex-col gap-6 lg:col-span-1">
        <UserCardSkeleton />
        <div>
          <Skeleton className="mb-3 h-6 w-28 rounded-md" />
          <CartListSkeleton />
        </div>
      </aside>

      <section className="lg:col-span-2">
        <Skeleton className="mb-3 h-6 w-28 rounded-md" />
        <ProductListSkeleton />
      </section>
    </div>
  );
};

export default DashboardLoading;
