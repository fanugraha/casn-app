import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-50/40">
      <header className="flex items-center justify-center px-6 pt-10">
        <Link href="/" className="text-lg font-semibold tracking-tight text-brand-700">
          Tryout SKD CPNS
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
