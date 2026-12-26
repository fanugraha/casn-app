import { Suspense } from "react";
import { SitusHeader, SitusHeaderSesi } from "@/components/public/SitusHeader";
import { SitusFooter } from "@/components/public/SitusFooter";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <Suspense fallback={<SitusHeader />}>
        <SitusHeaderSesi />
      </Suspense>
      <main
        id="konten-utama"
        tabIndex={-1}
        className="flex flex-1 flex-col items-center px-4 py-10 outline-none"
      >
        {children}
      </main>
      <SitusFooter />
    </div>
  );
}
