import { Card, Skeleton } from "@heroui/react";

export const CartListSkeleton = () => (
  <Card className="flex flex-col gap-3 p-6">
    <Skeleton className="h-4 w-full rounded-md" />
    <Skeleton className="h-4 w-full rounded-md" />
    <Skeleton className="h-4 w-2/3 rounded-md" />
  </Card>
);
