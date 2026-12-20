"use client";

import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";

export default function PesertaError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <h1 className="text-lg font-semibold text-foreground">Ada kendala saat memuat</h1>
      <p className="max-w-sm text-sm text-neutral-500">
        Data belum bisa dimuat. Coba lagi sebentar lagi, ya.
      </p>
      <Button type="button" onClick={reset}>
        Coba lagi
      </Button>
    </Card>
  );
}
