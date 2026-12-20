"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function useDeteksiTabGanda(sesiId: string): boolean {
  const [lokal, setLokal] = useState(false);
  const [lintasPerangkat, setLintasPerangkat] = useState(false);

  useEffect(() => {
    const idTab =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const bc =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(`tryout-sesi:${sesiId}`)
        : null;
    const lain = new Map<string, number>();

    function perbaruiLokal() {
      const sekarang = Date.now();
      for (const [id, waktu] of lain) {
        if (sekarang - waktu > 6000) lain.delete(id);
      }
      setLokal(lain.size > 0);
    }

    function kirim(tipe: "aktif" | "tutup") {
      bc?.postMessage({ tipe, id: idTab });
    }

    function onMessage(event: MessageEvent) {
      const data = event.data as { tipe?: unknown; id?: unknown } | null;
      if (!data || typeof data.id !== "string" || data.id === idTab) return;
      if (data.tipe === "tutup") {
        lain.delete(data.id);
      } else if (data.tipe === "aktif") {
        lain.set(data.id, Date.now());
      }
      perbaruiLokal();
    }

    if (bc) bc.addEventListener("message", onMessage);
    kirim("aktif");
    const heartbeat = window.setInterval(() => {
      kirim("aktif");
      perbaruiLokal();
    }, 2000);
    const onPageHide = () => kirim("tutup");
    window.addEventListener("pagehide", onPageHide);

    const supabase = createClient();
    const channel = supabase.channel(`tryout-presence:${sesiId}`, {
      config: { presence: { key: idTab } },
    });
    channel.on("presence", { event: "sync" }, () => {
      const jumlah = Object.keys(channel.presenceState()).length;
      setLintasPerangkat(jumlah > 1);
    });
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        void channel.track({ mulai: new Date().toISOString() });
      }
    });

    return () => {
      window.clearInterval(heartbeat);
      window.removeEventListener("pagehide", onPageHide);
      kirim("tutup");
      if (bc) {
        bc.removeEventListener("message", onMessage);
        bc.close();
      }
      void supabase.removeChannel(channel);
    };
  }, [sesiId]);

  return lokal || lintasPerangkat;
}
