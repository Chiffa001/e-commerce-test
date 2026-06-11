"use client";

import "./globals.css";

const GlobalError = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  const detail =
    process.env.NODE_ENV === "development"
      ? error.message || "An unexpected error occurred."
      : "An unexpected error occurred. Please try again.";

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center font-sans">
        <h2 className="text-2xl font-semibold text-zinc-900">Something went wrong</h2>
        <p className="text-sm text-zinc-500">{detail}</p>
        {error.digest ? <p className="text-xs text-zinc-400">Reference: {error.digest}</p> : null}
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700"
        >
          Try again
        </button>
      </body>
    </html>
  );
};

export default GlobalError;
