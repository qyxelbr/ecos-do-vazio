// Cloudflare Pages Function: GET /api/verify?payment_id=...
// Verifies Mercado Pago payment status server-side before delivering digital items
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestGet({ request, env }) {
  try {
    const token = env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) {
      return json({ approved: false, error: "Configuração ausente." }, 500);
    }

    const url = new URL(request.url);
    const paymentId = (url.searchParams.get("payment_id") || "").trim();
    if (!/^\d{4,20}$/.test(paymentId)) {
      return json({ approved: false, error: "ID de pagamento inválido." }, 400);
    }

    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!mpRes.ok) {
      return json({ approved: false, error: "Pagamento não encontrado." }, 404);
    }

    const payment = await mpRes.json();
    const approved = payment.status === "approved";
    const packageId = payment.external_reference || "";

    return json({
      approved,
      status: payment.status,
      packageId,
      paymentId: String(payment.id),
      amount: payment.transaction_amount || 0
    });
  } catch (_) {
    return json({ approved: false, error: "Erro ao verificar pagamento." }, 500);
  }
}
