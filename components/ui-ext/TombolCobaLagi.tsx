"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui-ext/Button";

export function TombolCobaLagi({ label = "Coba lagi" }: { label?: string }) {
  const router = useRouter();
  const [memuat, mulai] = useTransition();

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      loading={memuat}
      disabled={memuat}
      onClick={() => mulai(() => router.refresh())}
    >
      {label}
    </Button>
  );
}
