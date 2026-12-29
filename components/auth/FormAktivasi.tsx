"use client";

import { useActionState, useEffect } from "react";
import { klaimDenganRef, type AktivasiState } from "@/lib/actions/aktivasi";
import { masukGoogle, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";

export function FormAktivasi() {
  const [refState, refAction, refPending] = useActionState<AktivasiState, FormData>(
    klaimDenganRef,
    undefined,
  );
  const [googleState, googleAction, googlePending] = useActionState<
    AuthState,
    FormData
  >(masukGoogle, undefined);

  useEffect(() => {
    if (refState?.url) {
      window.location.assign(refState.url);
    }
  }, [refState?.url]);

  return (
    <div className="flex flex-col gap-5">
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
          loading={googlePending}
          disabled={googlePending}
          className="w-full"
        >
          {googlePending ? "Mengarahkan…" : "Lanjut dengan Google"}
        </Button>
        <p className="text-xs leading-relaxed text-neutral-500">
          Paling cepat: gunakan akun Google dengan email yang sama seperti saat
          membayar di Lynk.id.
        </p>
      </form>

      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <span className="h-px flex-1 bg-neutral-200" />
        ATAU
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <form action={refAction} className="flex flex-col gap-4" noValidate>
        <div>
          <p className="text-sm font-semibold text-foreground">
            Klaim dengan Email + Ref ID Lynk
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            Untuk pembayaran yang memakai email non-Google. Ref ID ada di
            struk/email pembayaran Lynk.id — jangan dibagikan ke orang lain.
          </p>
        </div>
        <Input
          label="Email saat membayar di Lynk.id"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
        />
        <Input
          label="Ref ID / nomor transaksi Lynk"
          name="refId"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="Contoh: 13f8d23beeb2aacbbc01c94060cc9999"
          required
        />
        {refState?.pesan ? (
          <p
            role="alert"
            className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700"
          >
            {refState.pesan}
          </p>
        ) : refState?.url ? (
          <p
            role="status"
            className="rounded-control bg-success-50 px-3 py-2 text-sm text-success-700"
          >
            Pembayaran cocok. Mengarahkan ke akunmu…
          </p>
        ) : null}
        <Button type="submit" variant="secondary" loading={refPending || Boolean(refState?.url)} disabled={refPending || Boolean(refState?.url)} className="w-full">
          {refPending || refState?.url ? "Memeriksa pembayaran…" : "Klaim & masuk"}</Button>
      </form>

      <p className="text-xs leading-relaxed text-neutral-500">
        Email harus sama dengan email pembayaran. Lynk.id tidak membuat password
        untuk website ini; setelah klaim, kamu langsung masuk tanpa password.
      </p>
    </div>
  );
}
