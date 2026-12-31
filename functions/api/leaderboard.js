// Cloudflare Pages Function: GET & POST /api/leaderboard
// Global & Daily Top 20 leaderboard backed by Cloudflare KV (VOID_DATA)
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

function todayKey() {
  // Brazil UTC-3 date key
  const now = new Date(Date.now() - 3 * 3600 * 1000);
  return `leaderboard:day:${now.toISOString().slice(0, 10)}`;
}

async function readList(kv, key) {
  if (!kv) return [];
  try {
    const raw = await kv.get(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function mergeScore(list, entry) {
  const next = list.slice();
  const idx = next.findIndex((item) => item.name.toLowerCase() === entry.name.toLowerCase());
  if (idx >= 0) {
    if (entry.score > next[idx].score || (entry.score === next[idx].score && entry.depth > next[idx].depth)) {
      next[idx] = entry;
    } else if (entry.vip && !next[idx].vip) {
      next[idx].vip = true;
    }
  } else {
    next.push(entry);
  }
  next.sort((a, b) => b.score - a.score || b.depth - a.depth);
  return next.slice(0, 20);
}

export async function onRequestGet({ env }) {
  const kv = env.VOID_DATA;
  const [daily, allTime] = await Promise.all([
    readList(kv, todayKey()),
    readList(kv, "leaderboard:all")
  ]);
  return json({ daily, allTime });
}

export async function onRequestPost({ request, env }) {
  try {
    const kv = env.VOID_DATA;
    if (!kv) return json({ error: "Ranking indisponível." }, 503);

    const body = await request.json().catch(() => ({}));
    const rawName = String(body.name || "").trim().replace(/[^\p{L}\p{N}_\- ]/gu, "").slice(0, 14);
    const name = rawName.length >= 2 ? rawName : "Viajante";
    const score = Math.max(0, Math.min(99999, Math.floor(Number(body.score) || 0)));
    const depth = Math.max(1, Math.min(999, Math.floor(Number(body.depth) || 1)));
    const vip = Boolean(body.vip);

    if (score <= 0) {
      return json({ ok: false, error: "Pontuação inválida." }, 400);
    }

    const entry = { name, score, depth, vip, ts: Date.now() };
    const dayK = todayKey();
    const [curDaily, curAll] = await Promise.all([
      readList(kv, dayK),
      readList(kv, "leaderboard:all")
    ]);

    const daily = mergeScore(curDaily, entry);
    const allTime = mergeScore(curAll, entry);

    await Promise.all([
      kv.put(dayK, JSON.stringify(daily), { expirationTtl: 60 * 60 * 48 }),
      kv.put("leaderboard:all", JSON.stringify(allTime))
    ]);

    return json({ ok: true, daily, allTime });
  } catch (_) {
    return json({ error: "Erro ao salvar pontuação." }, 500);
  }
}
