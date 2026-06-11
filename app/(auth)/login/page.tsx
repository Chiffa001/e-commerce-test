import type { Metadata } from "next";
import { Card } from "@heroui/react";

import { LoginForm } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Sign in",
};

const LoginPage = () => {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-lg font-bold text-white shadow-lg shadow-accent/30">
            S
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">Shopwave</h1>
          <p className="text-sm text-zinc-500">Sign in to your account</p>
        </div>

        <Card className="p-8 shadow-xl shadow-zinc-900/5">
          <Card.Content>
            <LoginForm />
          </Card.Content>
          <Card.Footer className="mt-5 rounded-lg bg-zinc-50 p-3 text-center text-xs text-zinc-500">
            Test account (pre-filled): <code className="text-zinc-700">emilys</code> /{" "}
            <code className="text-zinc-700">emilyspass</code>
          </Card.Footer>
        </Card>
      </div>
    </main>
  );
};

export default LoginPage;
