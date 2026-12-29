import Link from "next/link";

export function InfoLynk() {
  return (
    <div className="mb-5 rounded-lg border border-warning-200 bg-warning-50 p-3 text-xs leading-relaxed text-warning-700">
      <span className="font-semibold">Baru bayar di Lynk.id?</span> Aktivasi
      tanpa password: klik Google dengan email yang sama saat membayar, atau
      isi email + Ref ID dari struk Lynk.{" "}
      <Link
        href="/aktivasi"
        className="font-semibold underline underline-offset-2 hover:text-warning-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning-700"
      >
        Aktivasi di sini
      </Link>
    </div>
  );
}
