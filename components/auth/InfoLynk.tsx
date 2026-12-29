import Link from "next/link";

export function InfoLynk() {
  return (
    <div className="mb-5 rounded-lg border border-warning-200 bg-warning-50 p-3 text-xs leading-relaxed text-warning-700">
      <span className="font-semibold">Baru bayar di Lynk.id?</span> Aktivasi
      tanpa password: masukkan email yang sama seperti saat membayar. Lynk.id
      tidak membuat password untuk website ini.{" "}
      <Link
        href="/aktivasi"
        className="font-semibold underline underline-offset-2 hover:text-warning-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning-700"
      >
        Aktivasi di sini
      </Link>
    </div>
  );
}
