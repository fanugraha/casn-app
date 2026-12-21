"use client";

import { useActionState } from "react";
import { masuk, masukGoogle, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";
import { InputPassword } from "@/components/ui-ext/InputPassword";

export function MasukForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(masuk, undefined);
  const [googleState, googleAction, googlePending] = useActionState<AuthState, FormData>(
    masukGoogle,
    undefined,
  );

  return (
    <div className="flex flex-col gap-5">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
          tampilan="gelap"
        />
        <InputPassword
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          tampilan="gelap"
        />
        {state?.error ? (
          <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
            {state.error}
          </p>
        ) : null}
        <Button type="submit" variant="warning" loading={pending} className="w-full rounded-lg">
          {pending ? "Memproses…" : "Masuk"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-white/60">
        <span className="h-px flex-1 bg-white/30" />
        ATAU
        <span className="h-px flex-1 bg-white/30" />
      </div>

      <form action={googleAction} className="flex flex-col gap-2">
        <input type="hidden" name="next" value={next} />
        {googleState?.error ? (
          <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
            {googleState.error}
          </p>
        ) : null}
        <Button type="submit" variant="glass" loading={googlePending} className="w-full rounded-lg">
          {googlePending ? "Mengarahkan…" : "Masuk dengan Google"}
        </Button>
      </form>
    </div>
  );
}
