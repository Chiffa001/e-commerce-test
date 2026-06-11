"use client";

import { useActionState } from "react";
import { Button, Input, Label, TextField } from "@heroui/react";

import { loginAction, type LoginState } from "../actions";

const initialState: LoginState = {};

export const LoginForm = () => {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error ? (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <TextField
        name="username"
        type="text"
        defaultValue="emilys"
        isRequired
        isDisabled={isPending}
      >
        <Label>Username</Label>
        <Input autoComplete="username" />
      </TextField>

      <TextField
        name="password"
        type="password"
        defaultValue="emilyspass"
        isRequired
        isDisabled={isPending}
      >
        <Label>Password</Label>
        <Input autoComplete="current-password" />
      </TextField>

      <Button type="submit" fullWidth isDisabled={isPending} className="mt-2">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
};
