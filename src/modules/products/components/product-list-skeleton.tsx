import { Card, Skeleton } from "@heroui/react";

export const ProductListSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {["a", "b", "c", "d", "e", "f"].map((key) => (
      <Card key={key} className="flex flex-col gap-3 p-4">
        <Skeleton className="h-32 w-full rounded-md" />
        <Skeleton className="h-4 w-3/4 rounded-md" />
        <Skeleton className="h-4 w-1/3 rounded-md" />
        <Skeleton className="h-9 w-full rounded-md" />
      </Card>
    ))}
  </div>
);
