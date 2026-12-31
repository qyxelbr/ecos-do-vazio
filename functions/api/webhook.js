// Cloudflare Pages Function: POST /api/webhook
// Receives Mercado Pago payment notifications and persists approved payments in KV (VOID_DATA)
export async function onRequestPost({ request, env }) {
  try {
    const token = env.MERCADOPAGO_ACCESS_TOKEN;
    const kv = env.VOID_DATA;
    if (!token || !kv) {
      return new Response("OK", { status: 200 });
    }

    const url = new URL(request.url);
    const body = await request.json().catch(() => ({}));
    const paymentId =
      body?.data?.id ||
      url.searchParams.get("data.id") ||
      url.searchParams.get("id");

    const topic = body?.type || body?.topic || url.searchParams.get("type") || url.searchParams.get("topic");
    if (!paymentId || (topic && !String(topic).includes("payment"))) {
      return new Response("OK", { status: 200 });
    }

    const cleanId = String(paymentId).trim();
    if (!/^\d{4,20}$/.test(cleanId)) {
      return new Response("OK", { status: 200 });
    }

    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${cleanId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!mpRes.ok) {
      return new Response("OK", { status: 200 });
    }

    const payment = await mpRes.json();
    const record = {
      paymentId: String(payment.id),
      status: payment.status,
      approved: payment.status === "approved",
      packageId: payment.external_reference || "",
      amount: payment.transaction_amount || 0,
      updatedAt: Date.now()
    };

    await kv.put(`mp_payment:${cleanId}`, JSON.stringify(record), {
      expirationTtl: 60 * 60 * 24 * 90 // keep for 90 days
    });

    return new Response("OK", { status: 200 });
  } catch (_) {
    return new Response("OK", { status: 200 });
  }
}
