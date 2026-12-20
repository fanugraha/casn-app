"use client";

import { useActionState } from "react";
import { daftar, masukGoogle, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";

export function DaftarForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(daftar, undefined);
  const [googleState, googleAction, googlePending] = useActionState<AuthState, FormData>(
    masukGoogle,
    undefined,
  );

  return (
    <div className="flex flex-col gap-5">
      {state?.pesan ? (
        <p role="status" className="rounded-control bg-success-50 px-3 py-2 text-sm text-success-700">
          {state.pesan}
        </p>
      ) : null}

      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <Input
          label="Nama lengkap"
          name="nama"
          type="text"
          autoComplete="name"
          placeholder="Nama kamu"
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          minLength={8}
          required
        />
        {state?.error ? (
          <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
            {state.error}
          </p>
        ) : null}
        <Button type="submit" loading={pending} className="w-full">
          {pending ? "Memproses…" : "Daftar"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <span className="h-px flex-1 bg-neutral-100" />
        atau
        <span className="h-px flex-1 bg-neutral-100" />
      </div>

      <form action={googleAction} className="flex flex-col gap-2">
        <input type="hidden" name="next" value={next} />
        {googleState?.error ? (
          <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
            {googleState.error}
          </p>
        ) : null}
        <Button type="submit" variant="secondary" loading={googlePending} className="w-full">
          {googlePending ? "Mengarahkan…" : "Daftar dengan Google"}
        </Button>
      </form>
    </div>
  );
}
