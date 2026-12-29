"use client";

import { useActionState } from "react";
import { kirimTautanAktivasi, type AktivasiState } from "@/lib/actions/aktivasi";
import { masukGoogle, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";

export function FormAktivasi() {
  const [state, action, pending] = useActionState<AktivasiState, FormData>(
    kirimTautanAktivasi,
    undefined,
  );
  const [googleState, googleAction, googlePending] = useActionState<
    AuthState,
    FormData
  >(masukGoogle, undefined);

  return (
    <div className="flex flex-col gap-5">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email yang dipakai saat membayar di Lynk.id"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
        />
        {state?.pesan ? (
          <p
            role={state.ok ? "status" : "alert"}
            className={`rounded-control px-3 py-2 text-sm ${
              state.ok
                ? "bg-success-50 text-success-700"
                : "bg-danger-50 text-danger-700"
            }`}
          >
            {state.pesan}
          </p>
        ) : null}
        <Button type="submit" loading={pending} disabled={pending} className="w-full">
          {pending ? "Mengirim tautan…" : "Kirim tautan aktivasi"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <span className="h-px flex-1 bg-neutral-200" />
        ATAU
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <form action={googleAction} className="flex flex-col gap-2">
        <input type="hidden" name="next" value="/aktivasi" />
        {googleState?.error ? (
          <p
            role="alert"
            className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700"
          >
            {googleState.error}
          </p>
        ) : null}
        <Button
          type="submit"
          variant="secondary"
          loading={googlePending}
          disabled={googlePending}
          className="w-full"
        >
          {googlePending ? "Mengarahkan…" : "Lanjut dengan Google"}
        </Button>
        <p className="text-xs leading-relaxed text-neutral-500">
          Gunakan akun Google dengan email yang sama seperti saat membayar di
          Lynk.id.
        </p>
      </form>
    </div>
  );
}
