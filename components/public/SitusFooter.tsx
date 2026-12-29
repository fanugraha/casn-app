import Link from "next/link";

function KolomFooter({
  judul,
  links,
}: {
  judul: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
        {judul}
      </p>
      <ul className="mt-2 space-y-0.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex min-h-10 items-center rounded-md text-white/65 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SitusFooter() {
  return (
    <footer className="relative mt-auto bg-gradient-to-b from-brand-600 to-brand-700 text-white">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-baseline gap-0.5 font-display text-xl font-extrabold tracking-tight">
            <span className="text-white">Tryout</span>
            <span className="text-amber-300"> SKD CPNS</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
            Simulasi CAT SKD CPNS dengan penilaian otomatis dan pembahasan
            lengkap untuk persiapan seleksi.
          </p>
        </div>

        <KolomFooter
          judul="Jelajahi"
          links={[
            { href: "/#fitur", label: "Fitur" },
            { href: "/#alur", label: "Alur" },
            { href: "/#harga", label: "Harga" },
            { href: "/#faq", label: "FAQ" },
          ]}
        />

        <KolomFooter
          judul="Informasi"
          links={[
            { href: "/syarat", label: "Syarat & Ketentuan" },
            { href: "/refund", label: "Kebijakan Refund" },
            { href: "/kontak", label: "Kontak" },
          ]}
        />

        <KolomFooter
          judul="Akun"
          links={[
            { href: "/login", label: "Masuk" },
            { href: "/daftar", label: "Daftar Akun" },
            { href: "/dashboard", label: "Dashboard" },
            { href: "/aktivasi", label: "Aktivasi Pembelian Lynk" },
            { href: "/sudah-bayar", label: "Bantuan Pembayaran" },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-6 text-xs text-white/40 sm:flex-row sm:justify-between md:px-6">
          <p>© 2026 Tryout SKD CPNS. Semua hak dilindungi.</p>
          <p>Pembayaran diproses melalui Lynk.id.</p>
        </div>
      </div>
    </footer>
  );
}
