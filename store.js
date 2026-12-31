// Persistent economy, upgrades, skins, chapters, challenges & Mercado Pago production checkout
(() => {
  const PROFILE_KEY = "ecos_do_vazio_profile_v3";
  const PROD_API_ORIGIN = "https://ecos-do-vazio.qyxelbr-e54.workers.dev";
  const API_BASE = /^(ecos-do-vazio\.qyxelbr-e54\.workers\.dev|ecos-do-vazio-64z\.pages\.dev|localhost|127\.0\.0\.1)$/i.test(
    window.location.hostname
  )
    ? ""
    : PROD_API_ORIGIN;

  const IMPULSE_PACKAGE = {
    id: "pack_impulse",
    name: "Kit Sobrevivência",
    priceBRL: "R$ 2,90",
    priceNum: 2.9,
    badge: "OFERTA RELÂMPAGO",
    desc: "+250 Cinzas imediatas + Escudo de Brasa ativado na próxima partida.",
    cinzas: 250,
    bonusShield: 1,
    vip: false
  };

  const PACKAGES = [
    {
      id: "pack_small",
      name: "Punhado de Cinzas",
      priceBRL: "R$ 4,90",
      priceNum: 4.9,
      badge: "PIX / CARTÃO",
      desc: "Receba 350 Cinzas imediatamente para evoluir sua chama e desbloquear skins.",
      cinzas: 350,
      vip: false
    },
    {
      id: "pack_medium",
      name: "Baú do Abismo",
      priceBRL: "R$ 14,90",
      priceNum: 14.9,
      badge: "MAIS ESCOLHIDO",
      desc: "1.400 Cinzas + desbloqueio imediato da skin lendária Fogo Abissal.",
      cinzas: 1400,
      unlockSkin: "abyss",
      vip: false
    },
    {
      id: "pack_vip",
      name: "Passe Eclipse VIP",
      priceBRL: "R$ 29,90",
      priceNum: 29.9,
      badge: "MELHOR VALOR",
      desc: "2x Cinzas permanente + Skin exclusiva Coroa Solar + 1 Reviver grátis por partida + 2.500 Cinzas.",
      cinzas: 2500,
      unlockSkin: "solar",
      vip: true
    }
  ];

  const UPGRADES = [
    { id: "flame", name: "Chama Duradoura", desc: "Reduz a velocidade com que sua luz apaga (-8% por nível).", maxLevel: 5, baseCost: 45, costStep: 55 },
    { id: "speed", name: "Passos Etéreos", desc: "Aumenta sua velocidade de movimento (+7% por nível).", maxLevel: 5, baseCost: 50, costStep: 60 },
    { id: "vision", name: "Farol do Abismo", desc: "Amplia o raio de iluminação na escuridão (+10% por nível).", maxLevel: 5, baseCost: 45, costStep: 55 },
    { id: "pulse", name: "Ressonância", desc: "Recarga menor e maior alcance do Pulso de Eco (+12% por nível).", maxLevel: 5, baseCost: 60, costStep: 70 },
    { id: "magnet", name: "Ímã de Ecos", desc: "Atrai ecos próximos automaticamente (+34px por nível).", maxLevel: 5, baseCost: 70, costStep: 80 }
  ];

  const SKINS = [
    { id: "classic", name: "Brasa Clássica", desc: "A centelha original que resiste ao silêncio.", cost: 0, core: "#fff7e8", glow: [242, 201, 138], trail: [242, 201, 138], pulse: [242, 201, 138], ring: false },
    { id: "spectral", name: "Chama Espectral", desc: "Luz fria das profundezas congeladas.", cost: 150, core: "#e8ffff", glow: [105, 232, 255], trail: [82, 200, 255], pulse: [120, 240, 255], ring: false },
    { id: "abyss", name: "Fogo Abissal", desc: "Energia violeta destilada do próprio vazio.", cost: 350, core: "#f5e6ff", glow: [176, 112, 255], trail: [157, 107, 255], pulse: [195, 138, 255], ring: false },
    { id: "crimson", name: "Eclipse Sangrento", desc: "Brilho rubi intenso que rasga a névoa.", cost: 600, core: "#ffe3e8", glow: [255, 78, 108], trail: [224, 52, 82], pulse: [255, 96, 122], ring: true },
    { id: "solar", name: "Coroa Solar", desc: "Aura dourada lendária com anel orbital.", cost: 1200, vipFree: true, core: "#ffffff", glow: [255, 215, 110], trail: [255, 188, 72], pulse: [255, 226, 130], ring: true }
  ];

  const CHAPTERS = [
    { id: 1, startDepth: 1, name: "I · Limiar das Cinzas", rewardMult: 1.0, unlockDepth: 1 },
    { id: 2, startDepth: 4, name: "II · Abismo Carmesim", rewardMult: 1.35, unlockDepth: 4 },
    { id: 3, startDepth: 7, name: "III · Cripta Violeta", rewardMult: 1.75, unlockDepth: 7 },
    { id: 4, startDepth: 10, name: "IV · Núcleo do Eclipse", rewardMult: 2.25, unlockDepth: 10 }
  ];

  const CHALLENGES = [
    { id: "survive_60", title: "Fôlego no Escuro", desc: "Sobreviva 60 segundos em uma única partida.", target: 60, stat: "bestTime", reward: 50 },
    { id: "ecos_15", title: "Coletor de Memórias", desc: "Colete 15 Ecos em uma única partida.", target: 15, stat: "bestScore", reward: 70 },
    { id: "combo_4", title: "Ritmo do Abismo", desc: "Atinja Combo x4 coletando ecos em sequência.", target: 4, stat: "bestCombo", reward: 85 },
    { id: "pulse_10", title: "Onda de Choque", desc: "Use o Pulso de Eco 10 vezes no total.", target: 10, stat: "totalPulses", reward: 60 },
    { id: "boss_1", title: "Caçador de Guardiões", desc: "Derrote 1 Chefe do Abismo.", target: 1, stat: "totalBosses", reward: 130 },
    { id: "depth_4", title: "Descida Carmesim", desc: "Alcance a Profundidade IV (Abismo Carmesim).", target: 4, stat: "maxDepth", reward: 110 },
    { id: "depth_7", title: "Além da Cripta", desc: "Alcance a Profundidade VII (Cripta Violeta).", target: 7, stat: "maxDepth", reward: 220 },
    { id: "boss_3", title: "Senhor das Cinzas", desc: "Derrote 3 Chefes do Abismo no total.", target: 3, stat: "totalBosses", reward: 320 }
  ];

  function defaultProfile() {
    return {
      playerName: "",
      cinzas: 0,
      bonusShields: 0,
      vip: false,
      selectedChapter: 1,
      selectedSkin: "classic",
      ownedSkins: ["classic"],
      upgrades: { flame: 0, speed: 0, vision: 0, pulse: 0, magnet: 0 },
      claimedChallenges: [],
      redeemedPayments: [],
      stats: {
        bestScore: Number(localStorage.getItem("ecos_do_vazio_best") || 0),
        maxDepth: 1,
        bestTime: 0,
        bestCombo: 1,
        totalPulses: 0,
        totalBosses: 0,
        totalRuns: 0
      },
      lowPerfMode: false,
      lastDailyClaim: ""
    };
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return defaultProfile();
      const parsed = JSON.parse(raw);
      const def = defaultProfile();
      return {
        ...def,
        ...parsed,
        upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        ownedSkins: Array.isArray(parsed.ownedSkins) ? parsed.ownedSkins : ["classic"],
        claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : [],
        redeemedPayments: Array.isArray(parsed.redeemedPayments) ? parsed.redeemedPayments : []
      };
    } catch (_) {
      return defaultProfile();
    }
  }

  let profile = loadProfile();

  function save() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem("ecos_do_vazio_best", String(profile.stats.bestScore));
    } catch (_) {}
  }

  function getUpgradeCost(upg) {
    return upg.baseCost + (profile.upgrades[upg.id] || 0) * upg.costStep;
  }

  function buyUpgrade(id) {
    const upg = UPGRADES.find((u) => u.id === id);
    if (!upg) return false;
    const lvl = profile.upgrades[id] || 0;
    if (lvl >= upg.maxLevel) return false;
    const cost = getUpgradeCost(upg);
    if (profile.cinzas < cost) return false;
    profile.cinzas -= cost;
    profile.upgrades[id] = lvl + 1;
    save();
    return true;
  }

  function buyOrEquipSkin(id) {
    const skin = SKINS.find((s) => s.id === id);
    if (!skin) return { ok: false, action: "none" };
    if (profile.ownedSkins.includes(id)) {
      profile.selectedSkin = id;
      save();
      return { ok: true, action: "equipped" };
    }
    if (skin.vipFree && profile.vip) {
      profile.ownedSkins.push(id);
      profile.selectedSkin = id;
      save();
      return { ok: true, action: "equipped" };
    }
    if (profile.cinzas < skin.cost) return { ok: false, action: "insufficient" };
    profile.cinzas -= skin.cost;
    profile.ownedSkins.push(id);
    profile.selectedSkin = id;
    save();
    return { ok: true, action: "bought" };
  }

  function getActiveSkin() {
    return SKINS.find((s) => s.id === profile.selectedSkin) || SKINS[0];
  }

  function claimChallenge(id) {
    const ch = CHALLENGES.find((c) => c.id === id);
    if (!ch || profile.claimedChallenges.includes(id)) return 0;
    if ((profile.stats[ch.stat] || 0) < ch.target) return 0;
    profile.claimedChallenges.push(id);
    const reward = profile.vip ? ch.reward * 2 : ch.reward;
    profile.cinzas += reward;
    save();
    return reward;
  }

  function getClaimableCount() {
    let count = 0;
    for (const ch of CHALLENGES) {
      if (!profile.claimedChallenges.includes(ch.id) && (profile.stats[ch.stat] || 0) >= ch.target) {
        count++;
      }
    }
    return count;
  }

  function canClaimDaily() {
    return profile.lastDailyClaim !== new Date().toISOString().slice(0, 10);
  }

  function claimDaily() {
    if (!canClaimDaily()) return 0;
    profile.lastDailyClaim = new Date().toISOString().slice(0, 10);
    const amount = profile.vip ? 120 : 60;
    profile.cinzas += amount;
    save();
    return amount;
  }

  function grantPackage(pkgId, paymentId = null) {
    const pkg = pkgId === IMPULSE_PACKAGE.id ? IMPULSE_PACKAGE : PACKAGES.find((p) => p.id === pkgId);
    if (!pkg) return null;
    if (paymentId && profile.redeemedPayments.includes(paymentId)) {
      return { alreadyRedeemed: true, pkg };
    }
    profile.cinzas += pkg.cinzas;
    if (pkg.bonusShield) profile.bonusShields = (profile.bonusShields || 0) + pkg.bonusShield;
    if (pkg.vip) profile.vip = true;
    if (pkg.unlockSkin && !profile.ownedSkins.includes(pkg.unlockSkin)) {
      profile.ownedSkins.push(pkg.unlockSkin);
    }
    if (paymentId) profile.redeemedPayments.push(paymentId);
    save();
    return { alreadyRedeemed: false, pkg };
  }

  async function startMercadoPagoCheckout(pkgId) {
    const pkg = pkgId === IMPULSE_PACKAGE.id ? IMPULSE_PACKAGE : PACKAGES.find((p) => p.id === pkgId);
    if (!pkg) throw new Error("Pacote inválido.");

    if (window.VoidAnalytics) {
      window.VoidAnalytics.track("begin_checkout", {
        currency: "BRL",
        value: pkg.priceNum,
        item_name: pkg.name
      });
    }

    const res = await fetch(`${API_BASE}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packageId: pkgId })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.init_point) {
      throw new Error(data.error || "Não foi possível abrir o Mercado Pago.");
    }
    window.location.href = data.init_point;
  }

  async function checkMercadoPagoReturn() {
    const params = new URLSearchParams(window.location.search);
    const mpStatus = params.get("mp_status") || params.get("status");
    const paymentId = params.get("payment_id") || params.get("collection_id");
    if (!mpStatus && !paymentId) return null;

    // Clean query string immediately to keep URL neat
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);

    if (mpStatus === "failure") {
      return { state: "failure", message: "O pagamento não foi concluído. Nenhuma cobrança foi feita." };
    }

    if (paymentId) {
      try {
        const res = await fetch(`${API_BASE}/api/verify?payment_id=${encodeURIComponent(paymentId)}`);
        const data = await res.json();
        if (data.approved && data.packageId) {
          const result = grantPackage(data.packageId, data.paymentId);
          if (result && !result.alreadyRedeemed && window.VoidAnalytics) {
            window.VoidAnalytics.track("purchase", {
              transaction_id: data.paymentId,
              currency: "BRL",
              value: data.amount || result.pkg.priceNum,
              item_name: result.pkg.name
            });
          }
          return {
            state: "approved",
            pkgName: result?.pkg?.name || "Pacote",
            message: `${result?.pkg?.name || "Seu pacote"} foi entregue com sucesso na sua conta!`
          };
        }
        if (data.status === "pending" || data.status === "in_process") {
          return {
            state: "pending",
            message: "Pagamento em processamento no Mercado Pago. Assim que confirmar, volte ao jogo."
          };
        }
      } catch (_) {}
    }

    if (mpStatus === "pending") {
      return { state: "pending", message: "Aguardando confirmação do pagamento no Mercado Pago." };
    }
    return null;
  }

  async function verifyPaymentById(paymentId) {
    const clean = String(paymentId || "").replace(/\D/g, "");
    if (clean.length < 4) throw new Error("Digite um número de pagamento válido do Mercado Pago.");
    const res = await fetch(`${API_BASE}/api/verify?payment_id=${encodeURIComponent(clean)}`);
    const data = await res.json().catch(() => ({}));
    if (data.approved && data.packageId) {
      const result = grantPackage(data.packageId, data.paymentId);
      if (result?.alreadyRedeemed) {
        return { state: "already", message: "Este pagamento já foi resgatado nesta conta." };
      }
      if (window.VoidAnalytics && result?.pkg) {
        window.VoidAnalytics.track("purchase", {
          transaction_id: data.paymentId,
          currency: "BRL",
          value: data.amount || result.pkg.priceNum,
          item_name: result.pkg.name
        });
      }
      return {
        state: "approved",
        message: `${result?.pkg?.name || "Pacote"} resgatado com sucesso!`
      };
    }
    if (data.status === "pending" || data.status === "in_process") {
      return { state: "pending", message: "Pagamento ainda em processamento no Mercado Pago." };
    }
    throw new Error(data.error || "Pagamento não encontrado ou ainda não aprovado.");
  }

  async function fetchLeaderboard() {
    const res = await fetch(`${API_BASE}/api/leaderboard`);
    if (!res.ok) return { daily: [], allTime: [] };
    return res.json();
  }

  async function submitLeaderboard(score, depth) {
    if (score <= 0) return null;
    const name = (profile.playerName || "Viajante").trim();
    const res = await fetch(`${API_BASE}/api/leaderboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, score, depth, vip: profile.vip })
    });
    if (!res.ok) return null;
    return res.json();
  }

  window.VoidStore = {
    IMPULSE_PACKAGE,
    PACKAGES,
    UPGRADES,
    SKINS,
    CHAPTERS,
    CHALLENGES,
    get profile() { return profile; },
    save,
    getUpgradeCost,
    buyUpgrade,
    buyOrEquipSkin,
    getActiveSkin,
    claimChallenge,
    getClaimableCount,
    canClaimDaily,
    claimDaily,
    grantPackage,
    startMercadoPagoCheckout,
    checkMercadoPagoReturn,
    verifyPaymentById,
    fetchLeaderboard,
    submitLeaderboard
  };
})();
