import type { Metadata } from "next";
import { Card } from "@/components/ui-ext/Card";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Panel Admin</h1>
      <Card className="text-sm text-neutral-500">
        Kelola soal, tryout, transaksi, user, dan pengaturan hadir di Fase 5.
      </Card>
    </div>
  );
}
