// Cloudflare Pages Function: POST /api/checkout
// Creates a real Mercado Pago Checkout Pro preference (Pix, Cartão, Saldo MP)
const PACKAGES = {
  pack_impulse: {
    title: "Ecos do Vazio — Kit Sobrevivência Relâmpago (250 ✦ + Escudo)",
    description: "Oferta relâmpago: 250 Cinzas imediatas + Escudo de Brasa na próxima descida.",
    unit_price: 2.9
  },
  pack_small: {
    title: "Ecos do Vazio — Punhado de Cinzas (350 ✦)",
    description: "350 Cinzas imediatas para melhorias e skins em Ecos do Vazio.",
    unit_price: 4.9
  },
  pack_medium: {
    title: "Ecos do Vazio — Baú do Abismo (1.400 ✦ + Skin)",
    description: "1.400 Cinzas + desbloqueio instantâneo da skin Fogo Abissal.",
    unit_price: 14.9
  },
  pack_vip: {
    title: "Ecos do Vazio — Passe Eclipse VIP",
    description: "2x Cinzas permanente + Skin Coroa Solar + 1 Reviver grátis/partida + 2.500 Cinzas.",
    unit_price: 29.9
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

export async function onRequestPost({ request, env }) {
  try {
    const token = env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) {
      return json({ error: "Pagamento temporariamente indisponível." }, 500);
    }

    const body = await request.json().catch(() => ({}));
    const pkgId = body.packageId;
    const pkg = PACKAGES[pkgId];
    if (!pkg) {
      return json({ error: "Pacote inválido." }, 400);
    }

    const reqUrl = new URL(request.url);
    const forwardedOrigin = request.headers.get("x-public-origin");
    const origin =
      forwardedOrigin && /^https:\/\/[a-z0-9.-]+$/i.test(forwardedOrigin)
        ? forwardedOrigin
        : `${reqUrl.protocol}//${reqUrl.host}`;

    const preference = {
      items: [
        {
          id: pkgId,
          title: pkg.title,
          description: pkg.description,
          category_id: "games",
          quantity: 1,
          currency_id: "BRL",
          unit_price: pkg.unit_price
        }
      ],
      external_reference: pkgId,
      statement_descriptor: "ECOS DO VAZIO",
      notification_url: `${origin}/api/webhook`,
      back_urls: {
        success: `${origin}/?mp_status=approved&pkg=${encodeURIComponent(pkgId)}`,
        pending: `${origin}/?mp_status=pending&pkg=${encodeURIComponent(pkgId)}`,
        failure: `${origin}/?mp_status=failure`
      },
      auto_return: "approved",
      binary_mode: false
    };

    const mpRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(preference)
    });

    const mpData = await mpRes.json();
    if (!mpRes.ok || !mpData.init_point) {
      return json(
        { error: mpData.message || "Não foi possível iniciar o checkout do Mercado Pago." },
        502
      );
    }

    return json({
      init_point: mpData.init_point,
      preference_id: mpData.id
    });
  } catch (_) {
    return json({ error: "Erro interno ao criar checkout." }, 500);
  }
}
