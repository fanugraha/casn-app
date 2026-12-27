import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-700 lg:flex-row">
      <section className="flex flex-col px-8 py-6 lg:w-1/2 lg:justify-center lg:px-16 lg:py-10">
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center rounded-md font-display text-2xl font-extrabold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 lg:mb-10"
        >
          <span className="text-white">Tryout</span>
          <span className="text-amber-300"> SKD CPNS</span>
        </Link>
        <h1 className="hidden font-display text-3xl font-extrabold leading-tight text-white lg:block lg:text-5xl">
          BELAJAR TERARAH
          <br />
          <span className="text-amber-300">HASIL MENGESANKAN</span>
        </h1>
        <p className="mt-4 hidden max-w-sm text-brand-100 lg:block">
          Try out, simulasi CAT, dan pembahasan yang disusun sesuai kategori
          ujianmu.
        </p>
      </section>

      <main
        id="konten-utama"
        tabIndex={-1}
        className="flex flex-1 flex-col justify-center bg-brand-600 px-8 pb-10 pt-4 outline-none lg:w-1/2 lg:flex-none lg:px-16 lg:py-10"
      >
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
