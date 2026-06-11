"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@heroui/react";

const DashboardError = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  const detail =
    process.env.NODE_ENV === "development"
      ? error.message || "Failed to load the dashboard."
      : "Failed to load the dashboard. Please try again.";

  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <h2 className="text-lg font-semibold text-zinc-900">Something went wrong</h2>
      <p className="mt-2 text-sm text-zinc-500">{detail}</p>
      {error.digest ? (
        <p className="mt-1 text-xs text-zinc-400">Reference: {error.digest}</p>
      ) : null}
      <Button className="mt-6" isDisabled={isRetrying} onPress={retry}>
        {isRetrying ? "Retrying…" : "Try again"}
      </Button>
    </Card>
  );
};

export default DashboardError;
