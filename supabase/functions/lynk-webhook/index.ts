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
import { z } from "npm:zod@4";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const bodySchema = z.record(z.string(), z.unknown());

const emailSchema = z
  .string()
  .trim()
  .max(320)
  .transform((nilai) => nilai.toLowerCase())
  .refine(
    (nilai) => nilai === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai),
    "Email tidak valid",
  );

const nominalSchema = z
  .string()
  .trim()
  .min(1)
  .max(50)
  .refine((nilai) => {
    const angka = Number(nilai);
    return Number.isFinite(angka) && angka >= 0;
  }, "Nominal tidak valid")
  .transform((nilai) => Number(nilai));

const eventNameSchema = z.string().trim().min(1).max(100);

const payloadSchema = z.object({
  refId: z.string().trim().min(1).max(200),
  messageId: z.string().trim().max(200),
  jumlah: nominalSchema,
  email: emailSchema,
});

function rekam(nilai: unknown): Record<string, unknown> {
  if (typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)) {
    return nilai as Record<string, unknown>;
  }
  return {};
}

function teks(nilai: unknown): string {
  if (typeof nilai === "string") return nilai;
  if (typeof nilai === "number" && Number.isFinite(nilai)) return String(nilai);
  return "";
}

async function sha256Hex(teksInput: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(teksInput),
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function samaPersis(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  let beda = ba.length ^ bb.length;
  const panjang = Math.max(ba.length, bb.length);
  for (let i = 0; i < panjang; i++) {
    beda |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return beda === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }

  const merchantKey = Deno.env.get("LYNK_MERCHANT_KEY") ?? "";
  if (!merchantKey) {
    console.error("LYNK_MERCHANT_KEY belum diatur");
    return new Response("error", { status: 500 });
  }

  const mentah = await req.json().catch(() => null);
  const hasilBody = bodySchema.safeParse(mentah);
  if (!hasilBody.success) {
    return new Response("bad request", { status: 400 });
  }

  const body = hasilBody.data;
  const data = rekam(body.data);
  const messageData = rekam(data.message_data);
  const customer = rekam(messageData.customer);
  const totals = rekam(messageData.totals);
  const items = Array.isArray(messageData.items) ? messageData.items : [];
  const itemPertama = rekam(items[0]);

  const eventName = teks(body.event ?? body.event_name ?? data.event);

  // Lynk "Test URL" mengirim {"event":"test_event"} tanpa signature.
  // Tidak menyentuh DB, jadi aman dibalas 200 tanpa verifikasi signature.
  if (eventName.trim() === "test_event") {
    console.log("Test URL Lynk diterima", { keys: Object.keys(body) });
    return Response.json({ ok: true, test: true });
  }

  const refId = teks(messageData.refId ?? body.refId ?? data.refId);
  const messageId = teks(data.message_id ?? body.message_id);
  // Signature memakai grandTotal (yang diterima penjual).
  const grandTotalRaw = teks(
    totals.grandTotal ??
      messageData.grandTotal ??
      body.grandTotal ??
      data.grandTotal ??
      body.amount ??
      data.amount,
  );
  // Pencocokan harga memakai customerPay (yang dibayar pembeli); fallback grandTotal.
  const jumlahRaw = teks(
    totals.customerPay ??
      totals.grandTotal ??
      messageData.customerPay ??
      body.grandTotal ??
      data.grandTotal ??
      body.amount ??
      data.amount ??
      itemPertama.price,
  );
  const email = teks(
    customer.email ?? messageData.email ?? body.email ?? data.email,
  );

  // Signature Lynk: SHA-256(grandTotal + refId + message_id + merchant_key).
  // Verifikasi dulu sebelum memproses/mengabaikan event apa pun.
  const signature = (req.headers.get("x-lynk-signature") ?? "")
    .trim()
    .toLowerCase();
  const expected = await sha256Hex(
    `${grandTotalRaw}${refId}${messageId}${merchantKey}`,
  );

  if (!signature || !samaPersis(signature, expected)) {
    console.warn("Signature tidak valid", {
      refId,
      keys: Object.keys(body),
      dataKeys: Object.keys(data),
      messageDataKeys: Object.keys(messageData),
      totalsKeys: Object.keys(totals),
      customerKeys: Object.keys(customer),
    });
    return new Response("invalid signature", { status: 401 });
  }

  const hasilEvent = eventNameSchema.safeParse(eventName);
  if (!hasilEvent.success) {
    console.warn("Field event tidak valid atau tidak ditemukan", {
      keys: Object.keys(body),
      dataKeys: Object.keys(data),
    });
    return new Response("bad request", { status: 400 });
  }
  const namaEvent = hasilEvent.data;

  // Event selain pembayaran sukses (mis. payment.expired) → catat & balas 200.
  // Isi LYNK_EVENT_SUKSES dengan "payment.received" (event pembayaran Lynk).
  const eventSukses = (Deno.env.get("LYNK_EVENT_SUKSES") ?? "").trim();
  if (!eventSukses || namaEvent !== eventSukses) {
    console.log("Event diabaikan", {
      eventName: namaEvent,
      refId,
      alasan: eventSukses ? "bukan event sukses" : "LYNK_EVENT_SUKSES belum diatur",
      keys: Object.keys(body),
      dataKeys: Object.keys(data),
      messageDataKeys: Object.keys(messageData),
      totalsKeys: Object.keys(totals),
      customerKeys: Object.keys(customer),
    });
    return Response.json({ ok: true, ignored: namaEvent });
  }

  const hasilPayload = payloadSchema.safeParse({
    refId,
    messageId,
    jumlah: jumlahRaw,
    email,
  });
  if (!hasilPayload.success) {
    console.warn(
      "Payload tidak valid",
      hasilPayload.error.issues.map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
      })),
    );
    return new Response("bad request", { status: 400 });
  }

  const payload = hasilPayload.data;

  console.log("LYNK WEBHOOK", {
    eventName: namaEvent,
    refId: payload.refId,
  });

  const { data: status, error } = await supabase.rpc("proses_pembayaran", {
    p_ref_id: payload.refId,
    p_message_id: payload.messageId || null,
    p_email: payload.email || null,
    p_jumlah: payload.jumlah,
    p_payload: body,
  });

  if (error) {
    console.error("Gagal proses pembayaran", { refId: payload.refId });
    return new Response("error", { status: 500 });
  }

  console.log("Hasil pembayaran", {
    refId: payload.refId,
    status,
  });
  return Response.json({ ok: true, status });
});
