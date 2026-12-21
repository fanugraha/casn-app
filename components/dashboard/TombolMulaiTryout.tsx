"use client";

import { useActionState } from "react";
import { mulaiTryout, type MulaiState } from "@/lib/actions/cat";
import { Button } from "@/components/ui-ext/Button";

export function TombolMulaiTryout({ tryoutId }: { tryoutId: string }) {
  const [state, action, pending] = useActionState<MulaiState, FormData>(
    mulaiTryout,
    undefined,
  );

  return (
    <form action={action} className="flex w-full flex-col gap-2">
      <input type="hidden" name="tryoutId" value={tryoutId} />
      {state?.error ? (
        <p role="alert" className="text-xs text-danger-700">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} disabled={pending} className="w-full">
        {pending ? "Menyiapkan…" : "Mulai tryout"}
      </Button>
    </form>
  );
}
