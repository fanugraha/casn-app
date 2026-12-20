import { env } from "@/lib/env";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-brand-700">
        Tryout SKD CPNS
      </h1>
      <p className="max-w-md text-neutral-500">
        Halaman sedang disiapkan. Landing page hadir di Fase 6.
      </p>
      <p className="text-xs text-neutral-500">
        Terhubung ke Supabase: {new URL(env.NEXT_PUBLIC_SUPABASE_URL).host}
      </p>
    </main>
  );
}
