// Cloudflare Pages Function: GET /api/verify?payment_id=...
// Verifies Mercado Pago payment via KV webhook cache OR live Mercado Pago API
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*"
    }
  });
}

export async function onRequestGet({ request, env }) {
  try {
    const token = env.MERCADOPAGO_ACCESS_TOKEN;
    const kv = env.VOID_DATA;
    if (!token) {
      return json({ approved: false, error: "Configuração ausente." }, 500);
    }

    const url = new URL(request.url);
    const paymentId = (url.searchParams.get("payment_id") || "").trim();
    if (!/^\d{4,20}$/.test(paymentId)) {
      return json({ approved: false, error: "ID de pagamento inválido." }, 400);
    }

    // 1. Check webhook-persisted KV record first (fast edge hit)
    if (kv) {
      const cached = await kv.get(`mp_payment:${paymentId}`);
      if (cached) {
        const rec = JSON.parse(cached);
        if (rec.approved && rec.packageId) {
          return json(rec);
        }
      }
    }

    // 2. Fall back to live Mercado Pago API check
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!mpRes.ok) {
      return json({ approved: false, error: "Pagamento não encontrado." }, 404);
    }

    const payment = await mpRes.json();
    const record = {
      approved: payment.status === "approved",
      status: payment.status,
      packageId: payment.external_reference || "",
      paymentId: String(payment.id),
      amount: payment.transaction_amount || 0
    };

    if (kv && record.approved) {
      await kv.put(`mp_payment:${paymentId}`, JSON.stringify(record), {
        expirationTtl: 60 * 60 * 24 * 90
      });
    }

    return json(record);
  } catch (_) {
    return json({ approved: false, error: "Erro ao verificar pagamento." }, 500);
  }
}
