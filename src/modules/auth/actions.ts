"use server";

import { redirect } from "next/navigation";

import { clearSession, setTokens } from "@/lib/utils/session";
import { toErrorMessage } from "@/lib/utils/server-action";

import { login } from "./api";

export interface LoginState {
  error?: string;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Please enter your username and password." };
  }

  try {
    const { accessToken, refreshToken } = await login({ username, password });
    await setTokens({ accessToken, refreshToken });
  } catch (error) {
    return { error: toErrorMessage(error, "Login failed.") };
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
