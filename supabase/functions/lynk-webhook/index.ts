// Supabase Edge Function: lynk-webhook
// Lokasi: supabase/functions/lynk-webhook/index.ts
//
// Deploy (tanpa cek JWT, karena Lynk tidak mengirim token Supabase):
//   supabase secrets set LYNK_MERCHANT_KEY=xxxxx
//   supabase functions deploy lynk-webhook --no-verify-jwt
//
// URL untuk dipasang di dashboard Lynk.id:
//   https://<project-ref>.supabase.co/functions/v1/lynk-webhook

import { createClient } from "jsr:@supabase/supabase-js@2";

const MERCHANT_KEY = Deno.env.get("LYNK_MERCHANT_KEY")!;
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function samaPersis(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  const body = await req.json().catch(() => null);
  if (!body) return new Response("bad request", { status: 400 });

  // Log payload mentah: lihat di Dashboard → Edge Functions → Logs
  console.log("LYNK PAYLOAD:", JSON.stringify(body));

  // Event selain pembayaran sukses (mis. "Test URL" dari dashboard) → catat & balas 200.
  // Isi LYNK_EVENT_SUKSES dengan nama event dari kolom "Event Name" di Webhook History.
  const eventName = String(body.event ?? body.event_name ?? body.data?.event ?? "");
  const eventSukses = Deno.env.get("LYNK_EVENT_SUKSES");
  if (eventSukses && eventName !== eventSukses) {
    console.log("Event diabaikan:", eventName);
    return Response.json({ ok: true, ignored: eventName });
  }

  // TODO: sesuaikan path field setelah melihat payload asli dari transaksi tes
  const refId     = String(body.refId ?? body.data?.refId ?? "");
  const messageId = String(body.message_id ?? body.data?.message_id ?? "");
  const amountRaw = body.grandTotal ?? body.data?.grandTotal ?? body.amount ?? "";
  const email     = String(body.email ?? body.data?.customer?.email ?? "");

  // Signature Lynk: SHA256(amount + refId + message_id + merchant_key)
  // Pakai nilai amount persis seperti yang dikirim (jangan diformat ulang)
  const signature = req.headers.get("x-lynk-signature") ?? "";
  const expected  = await sha256Hex(`${amountRaw}${refId}${messageId}${MERCHANT_KEY}`);

  if (!refId || !samaPersis(signature, expected)) {
    console.warn("Signature tidak valid", { refId });
    return new Response("invalid signature", { status: 401 });
  }

  const { data, error } = await supabase.rpc("proses_pembayaran", {
    p_ref_id: refId,
    p_message_id: messageId,
    p_email: email,
    p_jumlah: Number(amountRaw) || null,
    p_payload: body,
  });

  if (error) {
    console.error("Gagal proses:", error);
    return new Response("error", { status: 500 }); // biar Lynk mencoba kirim ulang
  }

  console.log("Hasil:", data); // diterapkan | menunggu_daftar | perlu_cek | duplikat
  return Response.json({ ok: true, status: data });
});
