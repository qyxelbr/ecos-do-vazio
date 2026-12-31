(() => {
  const Store = window.VoidStore;
  const audio = new window.VoidAudio();
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  // DOM Elements
  const hud = document.getElementById("hud");
  const scoreEl = document.getElementById("score-val");
  const comboBadge = document.getElementById("combo-badge");
  const biomeLabel = document.getElementById("biome-label");
  const depthEl = document.getElementById("depth-val");
  const hudCinzas = document.getElementById("hud-cinzas");
  const lightBarFill = document.getElementById("light-bar-fill");
  const traitsBar = document.getElementById("traits-bar");
  const pauseTraits = document.getElementById("pause-traits");
  const whisperBanner = document.getElementById("whisper-banner");

  const bossHud = document.getElementById("boss-hud");
  const bossNameEl = document.getElementById("boss-name");
  const bossBarFill = document.getElementById("boss-bar-fill");

  const mobileControls = document.getElementById("mobile-controls");
  const joystickZone = document.getElementById("joystick-zone");
  const joystickBase = document.getElementById("joystick-base");
  const joystickKnob = document.getElementById("joystick-knob");
  const btnPulse = document.getElementById("btn-pulse");

  const screenTitle = document.getElementById("screen-title");
  const screenStore = document.getElementById("screen-store");
  const screenRanking = document.getElementById("screen-ranking");
  const screenPaymentStatus = document.getElementById("screen-payment-status");
  const screenLegal = document.getElementById("screen-legal");
  const screenChallenges = document.getElementById("screen-challenges");
  const screenChoice = document.getElementById("screen-choice");
  const screenPause = document.getElementById("screen-pause");
  const screenGameOver = document.getElementById("screen-gameover");
  const tutorialPill = document.getElementById("tutorial-pill");

  const titleCinzas = document.getElementById("title-cinzas");
  const storeCinzas = document.getElementById("store-cinzas");
  const challengesCinzas = document.getElementById("challenges-cinzas");
  const vipBadge = document.getElementById("vip-badge");
  const chapterList = document.getElementById("chapter-list");
  const challengesDot = document.getElementById("challenges-dot");
  const titleBest = document.getElementById("title-best");

  const storeContent = document.getElementById("store-content");
  const challengesList = document.getElementById("challenges-list");
  const rankingList = document.getElementById("ranking-list");
  const inputNick = document.getElementById("input-nick");
  const btnSaveNick = document.getElementById("btn-save-nick");
  const rankTabBtns = document.querySelectorAll(".rank-tab-btn");
  const tabBtns = document.querySelectorAll(".tab-btn");

  const payStatusEyebrow = document.getElementById("pay-status-eyebrow");
  const payStatusTitle = document.getElementById("pay-status-title");
  const payStatusMsg = document.getElementById("pay-status-msg");
  const btnPayStatusOk = document.getElementById("btn-pay-status-ok");
  const btnLegal = document.getElementById("btn-legal");
  const btnCloseLegal = document.getElementById("btn-close-legal");
  const btnShare = document.getElementById("btn-share");
  const btnOpenRanking = document.getElementById("btn-open-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const btnGameOverRanking = document.getElementById("btn-gameover-ranking");
  const btnImpulseOffer = document.getElementById("btn-impulse-offer");
  const btnInstallPwa = document.getElementById("btn-install-pwa");

  const choiceEyebrow = document.getElementById("choice-eyebrow");
  const choiceTitle = document.getElementById("choice-title");
  const choiceStory = document.getElementById("choice-story");
  const choiceOptions = document.getElementById("choice-options");

  const gameoverQuote = document.getElementById("gameover-quote");
  const finalScore = document.getElementById("final-score");
  const finalCinzas = document.getElementById("final-cinzas");
  const finalDepth = document.getElementById("final-depth");
  const finalBest = document.getElementById("final-best");

  const btnStart = document.getElementById("btn-start");
  const btnOpenStore = document.getElementById("btn-open-store");
  const btnCloseStore = document.getElementById("btn-close-store");
  const btnOpenChallenges = document.getElementById("btn-open-challenges");
  const btnCloseChallenges = document.getElementById("btn-close-challenges");
  const btnDaily = document.getElementById("btn-daily");
  const btnPerf = document.getElementById("btn-perf");
  const btnResume = document.getElementById("btn-resume");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnMenuPause = document.getElementById("btn-menu-pause");
  const btnRevive = document.getElementById("btn-revive");
  const btnRetry = document.getElementById("btn-retry");
  const btnGameOverStore = document.getElementById("btn-gameover-store");
  const btnGameOverMenu = document.getElementById("btn-gameover-menu");
  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");

  const BIOMES = [
    { minDepth: 1, label: "CINZAS", title: "LIMIAR DAS CINZAS", bg: [6, 6, 11], dust: "rgba(195,188,215," },
    { minDepth: 4, label: "CARMESIM", title: "ABISMO CARMESIM", bg: [22, 6, 12], dust: "rgba(255,140,155," },
    { minDepth: 7, label: "CRIPTA", title: "CRIPTA VIOLETA", bg: [14, 7, 26], dust: "rgba(185,150,255," },
    { minDepth: 10, label: "ECLIPSE", title: "NÚCLEO DO ECLIPSE", bg: [24, 10, 8], dust: "rgba(255,205,130," }
  ];

  const BOSS_TITLES = [
    "O ECO SILENCIOSO",
    "DEVORADOR DE CINZAS",
    "TECELÃO DO VAZIO",
    "SOBERANO DO ECLIPSE"
  ];

  const GAMEOVER_QUOTES = [
    "O silêncio tomou conta do último lampejo.",
    "Suas cinzas permanecem — use-as para voltar mais forte.",
    "Nem toda luz dura para sempre, mas pode arder mais alto na próxima descida."
  ];

  const NARRATIVE_EVENTS = [
    {
      eyebrow: "ENCAMPAMENTO DO SILÊNCIO",
      title: "O ESPELHO PARTIDO",
      story: "Sua chama reflete duas versões de si mesma no vidro negro.",
      options: [
        {
          title: "Queimar mais rápido",
          desc: "Velocidade extrema sob risco constante.",
          effect: "+22% velocidade · +15% dreno de luz",
          tag: "Passo Veloz",
          apply: (m) => { m.speedMult *= 1.22; m.drainMult *= 1.15; }
        },
        {
          title: "Proteger a brasa",
          desc: "Amplie sua claridade e o calor de cada eco.",
          effect: "+25% visão · +6 luz por eco",
          tag: "Brasa Firme",
          apply: (m) => { m.visionMult *= 1.25; m.shardHealBonus += 6; }
        }
      ]
    },
    {
      eyebrow: "VOZES DA PROFUNDIDADE",
      title: "O PACTO DO ECO",
      story: "Das cinzas do guardião restam dois caminhos.",
      options: [
        {
          title: "Ressonância Violenta",
          desc: "Pulso de Eco mais frequente e devastador.",
          effect: "-35% recarga do ECO · +40% alcance",
          tag: "Eco Brutal",
          apply: (m) => { m.pulseCooldownMult *= 0.65; m.pulsePower *= 1.4; }
        },
        {
          title: "Fôlego no Abismo",
          desc: "A escuridão já não consome sua luz tão rápido.",
          effect: "-25% dreno de luz · +30 luz imediata",
          tag: "Calma Fria",
          apply: (m) => {
            m.drainMult *= 0.75;
            player.light = Math.min(player.maxLight, player.light + 30);
          }
        }
      ]
    },
    {
      eyebrow: "CÂMARA SUBMERSA",
      title: "CHAMA DOURADA",
      story: "Uma relíquia antiga pulsa sob a obsidiana.",
      options: [
        {
          title: "Ganância das Cinzas",
          desc: "Multiplique as Cinzas coletadas nesta partida.",
          effect: "+50% Cinzas na partida · +25% ímã",
          tag: "Caçador ✦",
          apply: (m) => { m.cinzasMult *= 1.5; m.magnetBonus += 45; }
        },
        {
          title: "Olhar Além do Véu",
          desc: "Domine a escuridão sem gastar tanta energia.",
          effect: "+35% visão · ECO custa metade da luz",
          tag: "Visão Clara",
          apply: (m) => { m.visionMult *= 1.35; m.pulseCostMult *= 0.5; }
        }
      ]
    }
  ];

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  let state = "title"; // title | playing | choice | paused | gameover
  let activeStoreTab = "upgrades";
  let activeRankTab = "daily";
  let cachedLeaderboard = { daily: [], allTime: [] };
  let rankingReturnTarget = "title";
  let storeReturnTarget = "title";

  let lastTime = 0;
  let whisperTimer = 0;
  let screenShake = 0;
  let screenFlash = 0;
  let flashColor = "255,220,150";
  let lastLightPct = -1;
  let hasMovedThisRun = false;

  const keys = new Set();
  const joy = { active: false, id: null, originX: 0, originY: 0, dx: 0, dy: 0 };

  let mods = {};
  let activeTraits = [];
  let choiceIndex = 0;
  let currentBiomeIdx = 0;

  const player = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 12,
    light: 100,
    maxLight: 100,
    invuln: 0,
    pulseCooldown: 0,
    shield: false,
    frenzyTimer: 0,
    trail: []
  };

  let score = 0;
  let depth = 1;
  let runCinzas = 0;
  let combo = 1;
  let comboTimer = 0;
  let bossesDefeated = 0;
  let revivesUsed = 0;
  let elapsed = 0;
  let powerupTimer = 11;

  let shards = [];
  let powerups = [];
  let seals = [];
  let shadows = [];
  let boss = null;
  let projectiles = [];
  let beams = [];
  let particles = [];
  let popups = [];
  let pulses = [];
  let dust = [];

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  function toRoman(num) {
    return ROMAN[num - 1] || String(num);
  }

  function getBiomeForDepth(d) {
    let idx = 0;
    for (let i = 0; i < BIOMES.length; i++) {
      if (d >= BIOMES[i].minDepth) idx = i;
    }
    return idx;
  }

  function maxParticles() {
    return Store.profile.lowPerfMode ? 36 : isTouchDevice ? 68 : 95;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const cap = Store.profile.lowPerfMode ? 1 : isTouchDevice ? 1.5 : 2;
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initDust();
  }

  function initDust() {
    dust = [];
    const density = Store.profile.lowPerfMode ? 34000 : isTouchDevice ? 20000 : 14000;
    const cap = Store.profile.lowPerfMode ? 28 : isTouchDevice ? 50 : 75;
    const count = Math.min(cap, Math.floor((width * height) / density));
    for (let i = 0; i < count; i++) {
      dust.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.4,
        vx: (Math.random() - 0.5) * 11,
        vy: (Math.random() - 0.5) * 11,
        alpha: Math.random() * 0.32 + 0.08
      });
    }
  }

  function showWhisper(text) {
    whisperBanner.textContent = text;
    whisperBanner.classList.add("show");
    whisperTimer = 3.6;
  }

  function spawnPopup(x, y, text, color = "#f2c98a") {
    if (popups.length >= 16) popups.shift();
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function emitParticles(x, y, color, count, speed = 120) {
    const cap = maxParticles();
    const n = Store.profile.lowPerfMode ? Math.ceil(count * 0.5) : count;
    for (let i = 0; i < n; i++) {
      if (particles.length >= cap) particles.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: Math.random() * 2.5 + 1,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        color
      });
    }
  }

  // ==================== HUB, STORE & CHALLENGES UI ====================
  function syncWalletUI() {
    const p = Store.profile;
    titleCinzas.textContent = String(p.cinzas);
    storeCinzas.textContent = String(p.cinzas);
    challengesCinzas.textContent = String(p.cinzas);
    hudCinzas.textContent = String(p.cinzas);
    vipBadge.classList.toggle("hidden", !p.vip);

    const claimable = Store.getClaimableCount();
    challengesDot.textContent = String(claimable);
    challengesDot.classList.toggle("hidden", claimable === 0);

    if (Store.canClaimDaily()) {
      btnDaily.textContent = p.vip ? "🎁 Bônus Diário (+120 ✦)" : "🎁 Bônus Diário (+60 ✦)";
      btnDaily.classList.add("highlight");
      btnDaily.disabled = false;
    } else {
      btnDaily.textContent = "✓ Bônus Diário resgatado";
      btnDaily.classList.remove("highlight");
      btnDaily.disabled = true;
    }

    btnPerf.textContent = p.lowPerfMode ? "⚡ Modo: Leve (Mobile)" : "⚡ Modo: Normal";

    if (p.stats.bestScore > 0) {
      titleBest.textContent = `RECORDE: ${p.stats.bestScore} ECOS · PROF. MÁX: ${toRoman(p.stats.maxDepth)}`;
      titleBest.classList.remove("hidden");
    } else {
      titleBest.classList.add("hidden");
    }
  }

  function renderChapters() {
    const p = Store.profile;
    chapterList.innerHTML = "";
    Store.CHAPTERS.forEach((ch) => {
      const unlocked = p.stats.maxDepth >= ch.unlockDepth;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chapter-btn${p.selectedChapter === ch.id ? " active" : ""}${unlocked ? "" : " locked"}`;
      btn.innerHTML = `
        <span class="chapter-name">${ch.name}</span>
        <span class="chapter-meta">${unlocked ? `✦ ${ch.rewardMult}x Cinzas` : `🔒 Prof. ${toRoman(ch.unlockDepth)}`}</span>
      `;
      if (unlocked) {
        btn.addEventListener("click", () => {
          p.selectedChapter = ch.id;
          Store.save();
          renderChapters();
        });
      }
      chapterList.appendChild(btn);
    });
  }

  function renderStore() {
    const p = Store.profile;
    storeContent.innerHTML = "";

    if (activeStoreTab === "upgrades") {
      Store.UPGRADES.forEach((u) => {
        const lvl = p.upgrades[u.id] || 0;
        const isMax = lvl >= u.maxLevel;
        const cost = Store.getUpgradeCost(u);
        const pips = Array.from({ length: u.maxLevel }, (_, i) =>
          `<span class="pip${i < lvl ? " filled" : ""}"></span>`
        ).join("");

        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-info">
            <div class="item-head"><span class="item-name">${u.name}</span></div>
            <p class="item-desc">${u.desc}</p>
            <div class="level-pips">${pips}</div>
          </div>
          <button class="action-pill" type="button" ${isMax || p.cinzas < cost ? "disabled" : ""}>
            ${isMax ? "MÁX" : `${cost} ✦`}
          </button>
        `;
        const btn = card.querySelector("button");
        if (!isMax) {
          btn.addEventListener("click", () => {
            audio.init();
            if (Store.buyUpgrade(u.id)) {
              audio.playReward();
              vibrate(25);
              syncWalletUI();
              renderStore();
            }
          });
        }
        storeContent.appendChild(card);
      });
    } else if (activeStoreTab === "skins") {
      Store.SKINS.forEach((s) => {
        const owned = p.ownedSkins.includes(s.id) || (s.vipFree && p.vip);
        const equipped = p.selectedSkin === s.id;
        const [r, g, b] = s.glow;

        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <span class="skin-swatch" style="background: radial-gradient(circle, ${s.core}, rgb(${r},${g},${b}))"></span>
          <div class="item-info">
            <div class="item-head">
              <span class="item-name">${s.name}</span>
              ${s.vipFree ? '<span class="item-badge">VIP</span>' : ""}
            </div>
            <p class="item-desc">${s.desc}</p>
          </div>
          <button class="action-pill${equipped ? " equipped" : ""}" type="button" ${!owned && p.cinzas < s.cost ? "disabled" : ""}>
            ${equipped ? "EQUIPADA" : owned ? "EQUIPAR" : `${s.cost} ✦`}
          </button>
        `;
        const btn = card.querySelector("button");
        if (!equipped) {
          btn.addEventListener("click", () => {
            audio.init();
            const res = Store.buyOrEquipSkin(s.id);
            if (res.ok) {
              audio.playReward();
              vibrate(20);
              syncWalletUI();
              renderStore();
            }
          });
        }
        storeContent.appendChild(card);
      });
    } else {
      const trust = document.createElement("div");
      trust.className = "mp-trust-banner";
      trust.textContent = "🔒 Checkout Oficial Mercado Pago · Pix na hora, Cartão ou Saldo";
      storeContent.appendChild(trust);

      Store.PACKAGES.forEach((pkg) => {
        const alreadyVip = pkg.vip && p.vip;
        const card = document.createElement("div");
        card.className = `item-card${pkg.vip ? " featured" : ""}`;
        card.innerHTML = `
          <div class="item-info">
            <div class="item-head">
              <span class="item-name">${pkg.name}</span>
              <span class="item-badge">${pkg.badge}</span>
            </div>
            <p class="item-desc">${pkg.desc}</p>
          </div>
          <button class="action-pill buy-brl" type="button" ${alreadyVip ? "disabled" : ""}>
            ${alreadyVip ? "ATIVO" : pkg.priceBRL}
          </button>
        `;
        const btn = card.querySelector("button");
        if (!alreadyVip) {
          btn.addEventListener("click", () => startCheckoutFlow(pkg, btn));
        }
        storeContent.appendChild(card);
      });

      // Payment recovery box (Webhook + KV guarantee if player closed tab during Pix)
      const rec = document.createElement("div");
      rec.className = "recover-box";
      rec.innerHTML = `
        <span class="recover-label">Pagou no Pix e fechou a aba? Resgate pelo nº do pagamento Mercado Pago:</span>
        <div class="recover-row">
          <input id="input-recover-id" type="text" inputmode="numeric" placeholder="Ex: 1234567890" />
          <button id="btn-recover-pay" class="mini-btn" type="button">Resgatar</button>
        </div>
      `;
      rec.querySelector("#btn-recover-pay").addEventListener("click", async () => {
        const val = rec.querySelector("#input-recover-id").value;
        try {
          showPaymentModal("MERCADO PAGO", "VERIFICANDO...", "Consultando seu pagamento...", false);
          const r = await Store.verifyPaymentById(val);
          syncWalletUI();
          renderStore();
          showPaymentModal("MERCADO PAGO", r.state === "approved" ? "ENTREGUE!" : "STATUS", r.message, true);
        } catch (err) {
          showPaymentModal("MERCADO PAGO", "NÃO ENCONTRADO", err.message, true);
        }
      });
      storeContent.appendChild(rec);
    }
  }

  function renderLeaderboardList() {
    const list = cachedLeaderboard[activeRankTab] || [];
    rankingList.innerHTML = "";
    if (list.length === 0) {
      rankingList.innerHTML = '<p class="subtitle" style="text-align:center;margin:16px 0;">Nenhum recorde registrado ainda. Seja o 1º do ranking!</p>';
      return;
    }
    list.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = `rank-row${idx < 3 ? " top3" : ""}`;
      const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
      row.innerHTML = `
        <span class="rank-pos">${medal}</span>
        <span class="rank-name">${item.vip ? "👑 " : ""}${item.name}</span>
        <span class="rank-score">${item.score} Ecos · ${toRoman(item.depth)}</span>
      `;
      rankingList.appendChild(row);
    });
  }

  async function openRanking(from = "title") {
    rankingReturnTarget = from;
    screenTitle.classList.remove("visible");
    screenGameOver.classList.remove("visible");
    inputNick.value = Store.profile.playerName || "";
    rankingList.innerHTML = '<p class="subtitle" style="text-align:center;margin:16px 0;">Carregando ranking global...</p>';
    screenRanking.classList.add("visible");
    try {
      cachedLeaderboard = await Store.fetchLeaderboard();
    } catch (_) {}
    renderLeaderboardList();
  }

  function closeRanking() {
    screenRanking.classList.remove("visible");
    if (rankingReturnTarget === "gameover") {
      screenGameOver.classList.add("visible");
    } else {
      screenTitle.classList.add("visible");
    }
  }

  function showPaymentModal(eyebrow, title, msg, showOk = true) {
    payStatusEyebrow.textContent = eyebrow;
    payStatusTitle.textContent = title;
    payStatusMsg.textContent = msg;
    btnPayStatusOk.classList.toggle("hidden", !showOk);
    screenPaymentStatus.classList.add("visible");
  }

  async function startCheckoutFlow(pkg, btn) {
    try {
      btn.disabled = true;
      btn.textContent = "Abrindo...";
      showPaymentModal("MERCADO PAGO", "CONECTANDO...", `Preparando checkout seguro para ${pkg.name} (${pkg.priceBRL}).`, false);
      await Store.startMercadoPagoCheckout(pkg.id);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = pkg.priceBRL;
      showPaymentModal("PAGAMENTO", "NÃO FOI POSSÍVEL ABRIR", err.message || "Tente novamente em instantes.", true);
    }
  }

  function renderChallenges() {
    const p = Store.profile;
    challengesList.innerHTML = "";
    Store.CHALLENGES.forEach((ch) => {
      const val = Math.min(ch.target, Math.floor(p.stats[ch.stat] || 0));
      const pct = Math.min(100, Math.round((val / ch.target) * 100));
      const claimed = p.claimedChallenges.includes(ch.id);
      const ready = !claimed && val >= ch.target;
      const reward = p.vip ? ch.reward * 2 : ch.reward;

      const card = document.createElement("div");
      card.className = `item-card${ready ? " featured" : ""}`;
      card.innerHTML = `
        <div class="item-info">
          <div class="item-head"><span class="item-name">${ch.title}</span></div>
          <p class="item-desc">${ch.desc} (${val}/${ch.target})</p>
          <div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="action-pill" type="button" ${ready ? "" : "disabled"}>
          ${claimed ? "✓ FEITO" : ready ? `+${reward} ✦` : `${reward} ✦`}
        </button>
      `;
      if (ready) {
        card.querySelector("button").addEventListener("click", () => {
          audio.init();
          const gained = Store.claimChallenge(ch.id);
          if (gained > 0) {
            audio.playReward();
            vibrate(30);
            syncWalletUI();
            renderChallenges();
          }
        });
      }
      challengesList.appendChild(card);
    });
  }

  function openStore(from = "title") {
    storeReturnTarget = from;
    screenTitle.classList.remove("visible");
    screenGameOver.classList.remove("visible");
    renderStore();
    syncWalletUI();
    screenStore.classList.add("visible");
  }

  function closeStore() {
    screenStore.classList.remove("visible");
    if (storeReturnTarget === "gameover") {
      updateReviveButton();
      screenGameOver.classList.add("visible");
    } else {
      renderChapters();
      screenTitle.classList.add("visible");
    }
  }

  function renderTraitsUI() {
    const html = activeTraits.map((t) => `<span class="trait-pill">${t}</span>`).join("");
    traitsBar.innerHTML = html;
    pauseTraits.innerHTML = html;
  }

  function openNarrativeChoice(ev) {
    state = "choice";
    choiceEyebrow.textContent = ev.eyebrow;
    choiceTitle.textContent = ev.title;
    choiceStory.textContent = ev.story;
    choiceOptions.innerHTML = "";

    ev.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.innerHTML = `
        <span class="choice-btn-title">${opt.title}</span>
        <span class="choice-btn-desc">${opt.desc}</span>
        <span class="choice-btn-effect">${opt.effect}</span>
      `;
      btn.addEventListener("click", () => {
        opt.apply(mods);
        activeTraits.push(opt.tag);
        renderTraitsUI();
        audio.playChoice();
        vibrate(20);
        screenChoice.classList.remove("visible");
        state = "playing";
        player.invuln = 1.2;
      });
      choiceOptions.appendChild(btn);
    });

    screenChoice.classList.add("visible");
  }

  // ==================== GAMEPLAY SPAWNING & COMBAT ====================
  function spawnShard() {
    const pad = 54;
    let x, y;
    let tries = 0;
    do {
      x = pad + Math.random() * Math.max(10, width - pad * 2);
      y = pad + 64 + Math.random() * Math.max(10, height - pad * 2 - 64);
      tries++;
    } while (Math.hypot(x - player.x, y - player.y) < 120 && tries < 14);
    shards.push({ x, y, r: 8, phase: Math.random() * Math.PI * 2, revealed: 0 });
  }

  function spawnPowerup() {
    if (powerups.length >= 2) return;
    const types = ["shield", "frenzy", "nova"];
    const type = types[Math.floor(Math.random() * types.length)];
    const pad = 70;
    const x = pad + Math.random() * Math.max(10, width - pad * 2);
    const y = pad + 75 + Math.random() * Math.max(10, height - pad * 2 - 75);
    powerups.push({ type, x, y, r: 12, phase: 0, life: 13 });
  }

  function spawnSeal() {
    const pad = 64;
    let x, y;
    let tries = 0;
    do {
      x = pad + Math.random() * Math.max(10, width - pad * 2);
      y = pad + 84 + Math.random() * Math.max(10, height - pad * 2 - 84);
      tries++;
    } while (
      (Math.hypot(x - player.x, y - player.y) < 140 ||
        (boss && Math.hypot(x - boss.x, y - boss.y) < 110)) &&
      tries < 14
    );
    seals.push({ x, y, r: 11, phase: Math.random() * Math.PI * 2 });
  }

  function spawnShadow(forceType = null) {
    const edge = Math.floor(Math.random() * 4);
    const x = edge === 1 ? width + 30 : edge === 3 ? -30 : Math.random() * width;
    const y = edge === 0 ? -30 : edge === 2 ? height + 30 : Math.random() * height;

    let type = forceType || "stalker";
    if (!forceType) {
      const roll = Math.random();
      if (depth >= 7 && roll < 0.22) type = "orbiter";
      else if (depth >= 4 && roll < 0.42) type = "leech";
      else if (depth >= 2 && roll < 0.68) type = "dasher";
    }

    const baseSpeed = 48 + Math.min(10, depth) * 7.5 + Math.random() * 18;
    shadows.push({
      type,
      x,
      y,
      vx: 0,
      vy: 0,
      r: type === "leech" ? 20 : type === "dasher" ? 11 : type === "orbiter" ? 14 : 13 + Math.random() * 5,
      speed: type === "leech" ? baseSpeed * 0.62 : type === "orbiter" ? baseSpeed * 0.85 : baseSpeed,
      wobble: Math.random() * Math.PI * 2,
      stun: 0,
      dashTimer: 2 + Math.random() * 2,
      dashState: "idle",
      dashDirX: 0,
      dashDirY: 0,
      shootTimer: 2.6 + Math.random() * 1.5
    });
  }

  function spawnBoss() {
    const tier = Math.floor(depth / 3) - 1;
    const maxHp = 4 + Math.max(0, tier) * 2;
    const name = BOSS_TITLES[Math.max(0, tier) % BOSS_TITLES.length];
    boss = {
      name,
      x: width / 2,
      y: -60,
      vx: 0,
      vy: 0,
      r: 34,
      hp: maxHp,
      maxHp,
      phase: 0,
      attackTimer: 2.2,
      hurtFlash: 0,
      orbitAngle: 0
    };
    bossNameEl.textContent = name;
    bossBarFill.style.width = "100%";
    bossHud.classList.remove("hidden");

    seals = [];
    spawnSeal();
    spawnSeal();
    audio.playBossSpawn();
    vibrate([40, 40, 80]);
    showWhisper(`${name} emergiu do abismo!`);
  }

  function addCinzas(amount, x, y) {
    const total = Math.max(1, Math.round(amount * mods.cinzasMult * (Store.profile.vip ? 2 : 1)));
    runCinzas += total;
    Store.profile.cinzas += total;
    hudCinzas.textContent = String(Store.profile.cinzas);
    if (x !== undefined) spawnPopup(x, y - 14, `+${total} ✦`, "#f2c98a");
  }

  function damageBoss(amount, sourceX, sourceY) {
    if (!boss) return;
    boss.hp = Math.max(0, boss.hp - amount);
    boss.hurtFlash = 0.45;
    bossBarFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    screenShake = 8;
    audio.playBossHit();
    vibrate(35);

    beams.push({ x1: sourceX, y1: sourceY, x2: boss.x, y2: boss.y, life: 0.35, maxLife: 0.35 });
    emitParticles(boss.x, boss.y, "#f2c98a", 24, 195);

    if (boss.hp <= 0) {
      const bx = boss.x;
      const by = boss.y;
      boss = null;
      seals = [];
      projectiles = [];
      bossHud.classList.add("hidden");

      bossesDefeated++;
      Store.profile.stats.totalBosses++;
      score += 5;
      scoreEl.textContent = String(score);
      addCinzas(35 + bossesDefeated * 10, bx, by);
      player.light = Math.min(player.maxLight, player.light + 40);
      Store.save();

      emitParticles(bx, by, "#f2c98a", 40, 250);
      emitParticles(bx, by, "#9d6bff", 30, 210);
      audio.playBossDefeat();
      vibrate([50, 40, 110]);
      screenShake = 14;

      const ev = NARRATIVE_EVENTS[choiceIndex % NARRATIVE_EVENTS.length];
      choiceIndex++;
      setTimeout(() => {
        if (state === "playing") openNarrativeChoice(ev);
      }, 650);
    }
  }

  function triggerPulse() {
    if (state !== "playing") return;
    const cost = 6 * mods.pulseCostMult;
    if (player.pulseCooldown > 0 || player.light < cost + 4) return;

    player.pulseCooldown = 2.6 * mods.pulseCooldownMult;
    player.light = Math.max(4, player.light - cost);
    Store.profile.stats.totalPulses++;
    audio.playPulse();
    vibrate(18);

    const pulseRange = 260 * mods.pulsePower;
    pulses.push({ x: player.x, y: player.y, r: 16, maxR: Math.max(width, height) * 0.46, alpha: 0.92 });

    for (const s of shards) s.revealed = 3.5;

    for (const sh of shadows) {
      const dx = sh.x - player.x;
      const dy = sh.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < pulseRange) {
        const push = (1 - dist / pulseRange) * 360 * mods.pulsePower;
        sh.vx += (dx / dist) * push;
        sh.vy += (dy / dist) * push;
        sh.stun = 1.2 * mods.pulsePower;
        sh.dashState = "idle";
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      if (Math.hypot(pr.x - player.x, pr.y - player.y) < pulseRange * 0.85) {
        emitParticles(pr.x, pr.y, "#9d6bff", 5, 90);
        projectiles.splice(i, 1);
      }
    }

    if (boss && Math.hypot(boss.x - player.x, boss.y - player.y) < 185 * mods.pulsePower) {
      damageBoss(1, player.x, player.y);
    }
  }

  function resetGame() {
    const p = Store.profile;
    const ch = Store.CHAPTERS.find((c) => c.id === p.selectedChapter) || Store.CHAPTERS[0];
    const upg = p.upgrades;

    score = 0;
    depth = ch.startDepth;
    runCinzas = 0;
    combo = 1;
    comboTimer = 0;
    bossesDefeated = 0;
    revivesUsed = 0;
    choiceIndex = 0;
    elapsed = 0;
    screenShake = 0;
    lastLightPct = -1;

    mods = {
      speedMult: 1 + upg.speed * 0.07,
      drainMult: Math.max(0.45, 1 - upg.flame * 0.08),
      visionMult: 1 + upg.vision * 0.1,
      pulseCooldownMult: Math.max(0.5, 1 - upg.pulse * 0.08),
      pulsePower: 1 + upg.pulse * 0.12,
      pulseCostMult: 1,
      shardHealBonus: 0,
      magnetRadius: 24 + upg.magnet * 34,
      magnetBonus: 0,
      cinzasMult: ch.rewardMult
    };
    activeTraits = [];
    renderTraitsUI();

    currentBiomeIdx = getBiomeForDepth(depth);
    biomeLabel.textContent = BIOMES[currentBiomeIdx].label;

    player.x = width / 2;
    player.y = height / 2;
    player.vx = 0;
    player.vy = 0;
    player.light = 100;
    player.invuln = 1.2;
    player.pulseCooldown = 0;
    if (p.bonusShields > 0) {
      p.bonusShields--;
      Store.save();
      player.shield = true;
    } else {
      player.shield = false;
    }
    player.frenzyTimer = 0;
    player.trail = [];
    hasMovedThisRun = false;
    powerupTimer = 10;

    shards = [];
    powerups = [];
    seals = [];
    shadows = [];
    boss = null;
    projectiles = [];
    beams = [];
    particles = [];
    popups = [];
    pulses = [];
    bossHud.classList.add("hidden");
    comboBadge.classList.add("hidden");

    for (let i = 0; i < 3; i++) spawnShard();
    const startShadows = Math.min(8, 3 + Math.floor(depth / 2));
    for (let i = 0; i < startShadows; i++) spawnShadow();

    scoreEl.textContent = "0";
    depthEl.textContent = toRoman(depth);
    hudCinzas.textContent = String(p.cinzas);
    lightBarFill.style.width = "100%";
    showWhisper(BIOMES[currentBiomeIdx].title);
  }

  function startGame() {
    audio.init();
    resetGame();
    Store.profile.stats.totalRuns++;
    Store.save();
    if (window.VoidAnalytics) {
      window.VoidAnalytics.track("level_start", { item_name: `chapter_${Store.profile.selectedChapter}` });
    }
    state = "playing";
    screenTitle.classList.remove("visible");
    screenStore.classList.remove("visible");
    screenChallenges.classList.remove("visible");
    screenChoice.classList.remove("visible");
    screenPause.classList.remove("visible");
    screenGameOver.classList.remove("visible");
    hud.classList.remove("hidden");
    if (Store.profile.stats.totalRuns <= 2) tutorialPill.classList.remove("hidden");
    if (isTouchDevice) mobileControls.classList.remove("hidden");
  }

  function returnToMenu() {
    state = "title";
    boss = null;
    hud.classList.add("hidden");
    bossHud.classList.add("hidden");
    mobileControls.classList.add("hidden");
    screenPause.classList.remove("visible");
    screenGameOver.classList.remove("visible");
    screenChoice.classList.remove("visible");
    Store.save();
    syncWalletUI();
    renderChapters();
    screenTitle.classList.add("visible");
  }

  function updateReviveButton() {
    const p = Store.profile;
    const freeVip = p.vip && revivesUsed === 0;
    const cost = freeVip ? 0 : 50 * (revivesUsed + 1);
    btnRevive.textContent = freeVip
      ? "✦ REVIVER GRÁTIS (VIP)"
      : `✦ REVIVER AGORA (${cost} ✦)`;
    btnRevive.disabled = !freeVip && p.cinzas < cost;
  }

  function revivePlayer() {
    const p = Store.profile;
    const freeVip = p.vip && revivesUsed === 0;
    const cost = freeVip ? 0 : 50 * (revivesUsed + 1);
    if (!freeVip && p.cinzas < cost) return;

    if (!freeVip) p.cinzas -= cost;
    revivesUsed++;
    Store.save();
    hudCinzas.textContent = String(p.cinzas);

    player.light = 75;
    player.invuln = 2.4;
    projectiles = [];
    for (const sh of shadows) {
      const dx = sh.x - player.x;
      const dy = sh.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 240) {
        sh.vx = (dx / dist) * 320;
        sh.vy = (dy / dist) * 320;
        sh.stun = 1.4;
      }
    }

    audio.playRevive();
    vibrate([30, 30, 60]);
    screenGameOver.classList.remove("visible");
    hud.classList.remove("hidden");
    if (boss) bossHud.classList.remove("hidden");
    if (isTouchDevice) mobileControls.classList.remove("hidden");
    state = "playing";
    showWhisper("A chama se reacende!");
  }

  function endGame() {
    state = "gameover";
    audio.playGameOver();
    vibrate([80, 50, 140]);

    const st = Store.profile.stats;
    if (score > st.bestScore) st.bestScore = score;
    if (depth > st.maxDepth) st.maxDepth = depth;
    if (elapsed > st.bestTime) st.bestTime = Math.floor(elapsed);
    Store.save();

    finalScore.textContent = String(score);
    finalCinzas.textContent = `+${runCinzas} ✦`;
    finalDepth.textContent = toRoman(depth);
    finalBest.textContent = String(st.bestScore);
    gameoverQuote.textContent = GAMEOVER_QUOTES[Math.floor(Math.random() * GAMEOVER_QUOTES.length)];

    // Show R$ 2,90 impulse offer when player had an engaging run
    btnImpulseOffer.classList.toggle("hidden", score < 2);

    // Submit score to Global & Daily Leaderboard in background
    if (score > 0) {
      Store.submitLeaderboard(score, depth).catch(() => {});
    }

    updateReviveButton();
    hud.classList.add("hidden");
    bossHud.classList.add("hidden");
    mobileControls.classList.add("hidden");
    screenChoice.classList.remove("visible");
    screenGameOver.classList.add("visible");
    syncWalletUI();
  }

  function hurtPlayer(amount) {
    if (player.invuln > 0) return;
    if (player.shield) {
      player.shield = false;
      player.invuln = 1.2;
      screenShake = 6;
      screenFlash = 0.25;
      flashColor = "110,235,255";
      audio.playPulse();
      vibrate(25);
      spawnPopup(player.x, player.y - 16, "ESCUDO!", "#7ceeff");
      emitParticles(player.x, player.y, "#7ceeff", 18, 170);
      return;
    }
    player.light = Math.max(0, player.light - amount);
    player.invuln = 1.05;
    combo = 1;
    comboTimer = 0;
    comboBadge.classList.add("hidden");
    screenShake = 10;
    screenFlash = 0.3;
    flashColor = "220,50,75";
    audio.playDamage();
    vibrate(45);
    emitParticles(player.x, player.y, "#d94c5c", 20, 175);
  }

  // ==================== MAIN UPDATE & RENDER ====================
  function update(dt) {
    for (const d of dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 0) d.x = width;
      else if (d.x > width) d.x = 0;
      if (d.y < 0) d.y = height;
      else if (d.y > height) d.y = 0;
    }

    if (state !== "playing") return;

    elapsed += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 28);
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - dt * 1.4);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.frenzyTimer > 0) player.frenzyTimer = Math.max(0, player.frenzyTimer - dt);
    if (player.pulseCooldown > 0) {
      player.pulseCooldown = Math.max(0, player.pulseCooldown - dt);
      btnPulse.classList.toggle("cooldown", player.pulseCooldown > 0);
    }

    powerupTimer -= dt;
    if (powerupTimer <= 0) {
      powerupTimer = 14 + Math.random() * 6;
      spawnPowerup();
    }

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        comboBadge.classList.add("hidden");
      }
    }

    if (whisperTimer > 0) {
      whisperTimer -= dt;
      if (whisperTimer <= 0) whisperBanner.classList.remove("show");
    }

    // Input
    let ix = 0;
    let iy = 0;
    if (keys.has("ArrowUp") || keys.has("KeyW")) iy -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) iy += 1;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) ix -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) ix += 1;
    if (joy.active) {
      ix += joy.dx;
      iy += joy.dy;
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.1 && !hasMovedThisRun) {
      hasMovedThisRun = true;
      tutorialPill.classList.add("hidden");
    }
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    const frenzyBoost = player.frenzyTimer > 0 ? 1.35 : 1;
    const maxSpeed = 250 * mods.speedMult * frenzyBoost;
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, 11 * dt);
    player.vy += (iy * maxSpeed - player.vy) * Math.min(1, 11 * dt);

    player.x = Math.max(player.radius, Math.min(width - player.radius, player.x + player.vx * dt));
    player.y = Math.max(player.radius + 54, Math.min(height - player.radius, player.y + player.vy * dt));

    const maxTrail = Store.profile.lowPerfMode ? 10 : 16;
    player.trail.push({ x: player.x, y: player.y, alpha: 0.7 });
    if (player.trail.length > maxTrail) player.trail.shift();
    for (const t of player.trail) t.alpha *= 0.91;

    // Drain light
    const drainRate = (3.0 + (depth - 1) * 0.36) * mods.drainMult;
    player.light = Math.max(0, player.light - drainRate * dt);
    const pct = Math.round(player.light);
    if (pct !== lastLightPct) {
      lastLightPct = pct;
      lightBarFill.style.width = `${pct}%`;
    }
    audio.updateAtmosphere(player.light / player.maxLight, Boolean(boss));

    if (player.light <= 0) {
      endGame();
      return;
    }

    // Shards + Magnet
    const magnetR = (mods.magnetRadius + mods.magnetBonus) * (player.frenzyTimer > 0 ? 2 : 1);
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.phase += dt * 3;
      if (s.revealed > 0) s.revealed = Math.max(0, s.revealed - dt);

      const dx = player.x - s.x;
      const dy = player.y - s.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < magnetR && dist > 1) {
        const pull = (1 - dist / magnetR) * 280 * dt;
        s.x += (dx / dist) * pull;
        s.y += (dy / dist) * pull;
      }

      if (dist < player.radius + s.r + 7) {
        shards.splice(i, 1);
        score++;
        combo = comboTimer > 0 ? Math.min(6, combo + 1) : 1;
        comboTimer = 3.8;
        if (combo > Store.profile.stats.bestCombo) Store.profile.stats.bestCombo = combo;

        if (combo > 1) {
          comboBadge.textContent = `x${combo}`;
          comboBadge.classList.remove("hidden");
        }

        player.light = Math.min(player.maxLight, player.light + 21 + mods.shardHealBonus);
        scoreEl.textContent = String(score);
        addCinzas(2 + combo, s.x, s.y);
        audio.playCollect(combo);
        emitParticles(s.x, s.y, "#f2c98a", 14, 140);

        const ch = Store.CHAPTERS.find((c) => c.id === Store.profile.selectedChapter) || Store.CHAPTERS[0];
        const newDepth = ch.startDepth + Math.floor(score / 5);
        if (newDepth > depth) {
          depth = newDepth;
          depthEl.textContent = toRoman(depth);
          if (depth > Store.profile.stats.maxDepth) Store.profile.stats.maxDepth = depth;

          const newBiome = getBiomeForDepth(depth);
          if (newBiome !== currentBiomeIdx) {
            currentBiomeIdx = newBiome;
            biomeLabel.textContent = BIOMES[currentBiomeIdx].label;
            showWhisper(`NOVO BIOMA: ${BIOMES[currentBiomeIdx].title}`);
          }

          if (score === 5 && choiceIndex === 0) {
            choiceIndex++;
            openNarrativeChoice(NARRATIVE_EVENTS[0]);
          } else if (depth % 3 === 0 && !boss) {
            spawnBoss();
          }
        }

        spawnShard();
        const desiredShadows = Math.min(13, 3 + Math.floor(depth * 0.9));
        if (shadows.length < desiredShadows) spawnShadow();
      }
    }

    // Power-up orbs
    for (let i = powerups.length - 1; i >= 0; i--) {
      const pu = powerups[i];
      pu.phase += dt * 4;
      pu.life -= dt;
      if (pu.life <= 0) {
        powerups.splice(i, 1);
        continue;
      }
      if (Math.hypot(player.x - pu.x, player.y - pu.y) < player.radius + pu.r + 8) {
        powerups.splice(i, 1);
        audio.playReward();
        vibrate(30);
        if (pu.type === "shield") {
          player.shield = true;
          spawnPopup(pu.x, pu.y, "🛡 ESCUDO!", "#7ceeff");
          emitParticles(pu.x, pu.y, "#7ceeff", 16, 150);
        } else if (pu.type === "frenzy") {
          player.frenzyTimer = 5.5;
          spawnPopup(pu.x, pu.y, "⚡ FRENESI!", "#ffe066");
          emitParticles(pu.x, pu.y, "#ffe066", 16, 160);
        } else if (pu.type === "nova") {
          screenFlash = 0.38;
          flashColor = "255,215,120";
          screenShake = 11;
          pulses.push({ x: player.x, y: player.y, r: 16, maxR: 340, alpha: 1 });
          let bonus = 0;
          for (const sh of shadows) {
            const dx = sh.x - player.x;
            const dy = sh.y - player.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 340) {
              sh.vx = (dx / d) * 420;
              sh.vy = (dy / d) * 420;
              sh.stun = 2.0;
              bonus += 2;
            }
          }
          projectiles = [];
          if (bonus > 0) addCinzas(bonus, pu.x, pu.y);
          spawnPopup(pu.x, pu.y - 18, "☀ SUPERNOVA!", "#fff1c2");
          emitParticles(pu.x, pu.y, "#ffcf70", 26, 220);
        }
      }
    }

    // Seals
    for (let i = seals.length - 1; i >= 0; i--) {
      const sl = seals[i];
      sl.phase += dt * 4;
      if (Math.hypot(player.x - sl.x, player.y - sl.y) < player.radius + sl.r + 8) {
        seals.splice(i, 1);
        player.light = Math.min(player.maxLight, player.light + 16);
        spawnPopup(sl.x, sl.y, "SELO!", "#fff1c2");
        damageBoss(1, sl.x, sl.y);
        if (boss) spawnSeal();
      }
    }

    // Boss
    if (boss) {
      boss.phase += dt * 2.2;
      boss.orbitAngle += dt * 1.9;
      if (boss.hurtFlash > 0) boss.hurtFlash = Math.max(0, boss.hurtFlash - dt);

      const dx = player.x - boss.x;
      const dy = player.y - boss.y;
      const dist = Math.hypot(dx, dy) || 1;
      const bossSpeed = 58 + bossesDefeated * 10;

      boss.vx += ((dx / dist) * bossSpeed - boss.vx) * Math.min(1, 2.2 * dt);
      boss.vy += ((dy / dist) * bossSpeed - boss.vy) * Math.min(1, 2.2 * dt);
      boss.x += boss.vx * dt;
      boss.y += boss.vy * dt;

      if (dist < player.radius + boss.r - 4) {
        hurtPlayer(26);
        boss.vx = -(dx / dist) * 180;
        boss.vy = -(dy / dist) * 180;
      }

      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        boss.attackTimer = Math.max(1.75, 3.0 - bossesDefeated * 0.25);
        const count = Math.min(12, 6 + bossesDefeated * 2);
        const baseAngle = Math.atan2(dy, dx);
        for (let k = 0; k < count; k++) {
          const a = baseAngle + (k / count) * Math.PI * 2;
          const sp = 145 + bossesDefeated * 16;
          projectiles.push({
            x: boss.x + Math.cos(a) * boss.r,
            y: boss.y + Math.sin(a) * boss.r,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 6,
            life: 4.2,
            color: "#ff5978"
          });
        }
      }
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      if (Math.hypot(player.x - pr.x, player.y - pr.y) < player.radius + pr.r) {
        hurtPlayer(16);
        projectiles.splice(i, 1);
        continue;
      }
      if (pr.life <= 0 || pr.x < -40 || pr.x > width + 40 || pr.y < -40 || pr.y > height + 40) {
        projectiles.splice(i, 1);
      }
    }

    // Shadows
    for (const sh of shadows) {
      sh.wobble += dt * 2.6;
      const dx = player.x - sh.x;
      const dy = player.y - sh.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (sh.stun > 0) {
        sh.stun -= dt;
        sh.vx *= 0.92;
        sh.vy *= 0.92;
      } else if (sh.type === "dasher") {
        sh.dashTimer -= dt;
        if (sh.dashState === "idle") {
          const tx = (dx / dist) * sh.speed + Math.cos(sh.wobble) * 16;
          const ty = (dy / dist) * sh.speed + Math.sin(sh.wobble) * 16;
          sh.vx += (tx - sh.vx) * Math.min(1, 3 * dt);
          sh.vy += (ty - sh.vy) * Math.min(1, 3 * dt);
          if (sh.dashTimer <= 0 && dist < 320) {
            sh.dashState = "telegraph";
            sh.dashTimer = 0.55;
            sh.dashDirX = dx / dist;
            sh.dashDirY = dy / dist;
          }
        } else if (sh.dashState === "telegraph") {
          sh.vx *= 0.85;
          sh.vy *= 0.85;
          if (sh.dashTimer <= 0) {
            sh.dashState = "lunge";
            sh.dashTimer = 0.44;
            sh.vx = sh.dashDirX * 360;
            sh.vy = sh.dashDirY * 360;
          }
        } else if (sh.dashTimer <= 0) {
          sh.dashState = "idle";
          sh.dashTimer = 2.4 + Math.random() * 1.4;
        }
      } else if (sh.type === "orbiter") {
        const desired = 190;
        const radial = dist > desired ? 1 : -0.6;
        const tx = (dx / dist) * sh.speed * radial - (dy / dist) * sh.speed * 0.7;
        const ty = (dy / dist) * sh.speed * radial + (dx / dist) * sh.speed * 0.7;
        sh.vx += (tx - sh.vx) * Math.min(1, 2.5 * dt);
        sh.vy += (ty - sh.vy) * Math.min(1, 2.5 * dt);
        sh.shootTimer -= dt;
        if (sh.shootTimer <= 0 && dist < 340) {
          sh.shootTimer = 3.2;
          projectiles.push({
            x: sh.x,
            y: sh.y,
            vx: (dx / dist) * 150,
            vy: (dy / dist) * 150,
            r: 5,
            life: 3.5,
            color: "#b482ff"
          });
        }
      } else {
        const chaseBoost = dist < 240 ? 1.35 : 0.85;
        const tx = (dx / dist) * sh.speed * chaseBoost + Math.cos(sh.wobble) * 18;
        const ty = (dy / dist) * sh.speed * chaseBoost + Math.sin(sh.wobble) * 18;
        sh.vx += (tx - sh.vx) * Math.min(1, 3.2 * dt);
        sh.vy += (ty - sh.vy) * Math.min(1, 3.2 * dt);
        if (sh.type === "leech" && dist < 95) {
          player.light = Math.max(0, player.light - 8.5 * dt);
        }
      }

      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;

      if (dist < player.radius + sh.r - 2) {
        hurtPlayer(sh.type === "leech" ? 28 : 22);
        sh.vx = -(dx / dist) * 240;
        sh.vy = -(dy / dist) * 240;
        sh.stun = 0.85;
        sh.dashState = "idle";
      }
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.r += 430 * dt;
      p.alpha = Math.max(0, 1 - p.r / p.maxR);
      if (p.r >= p.maxR) pulses.splice(i, 1);
    }

    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 32 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  function render() {
    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }

    const biome = BIOMES[currentBiomeIdx];
    const [br, bg, bb] = biome.bg;
    ctx.fillStyle = `rgb(${br},${bg},${bb})`;
    ctx.fillRect(0, 0, width, height);

    for (const d of dust) {
      ctx.fillStyle = `${biome.dust}${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const skin = Store.getActiveSkin();
    const [sr, sg, sb] = skin.glow;

    if (state === "title") {
      const t = performance.now() * 0.0014;
      const cx = width / 2;
      const cy = height / 2;
      const r = 155 + Math.sin(t) * 20;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.4);
      grad.addColorStop(0, `rgba(${sr},${sg},${sb},0.28)`);
      grad.addColorStop(0.5, "rgba(217, 76, 92, 0.12)");
      grad.addColorStop(1, "rgba(5, 5, 8, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = `rgba(${sr},${sg},${sb},0.16)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, t, t + Math.PI * 1.3);
      ctx.stroke();

      ctx.strokeStyle = "rgba(217, 76, 92, 0.14)";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.35, -t * 0.8, -t * 0.8 + Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const lightRatio = player.light / player.maxLight;
    const flicker = Math.sin(elapsed * 14) * 2.5;
    const visionRadius = Math.max(75, (95 + lightRatio * 210) * mods.visionMult + flicker);

    // Pulses
    const [pr, pg, pb] = skin.pulse;
    for (const p of pulses) {
      ctx.strokeStyle = `rgba(${pr},${pg},${pb},${p.alpha * 0.62})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Beams
    for (const b of beams) {
      const a = b.life / b.maxLife;
      ctx.strokeStyle = `rgba(255, 232, 175, ${a})`;
      ctx.lineWidth = 3.5 * a;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }

    // Shards
    for (const s of shards) {
      const dist = Math.hypot(s.x - player.x, s.y - player.y);
      const vis = dist < visionRadius + 40 ? 1 : s.revealed > 0 ? Math.min(1, s.revealed * 0.6) : 0.16;
      const pulseR = s.r + Math.sin(s.phase) * 2;

      const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, pulseR * 3);
      glow.addColorStop(0, `rgba(242, 201, 138, ${0.85 * vis})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, pulseR * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 240, 210, ${vis})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, pulseR * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Power-ups
    for (const pu of powerups) {
      const col = pu.type === "shield" ? "#7ceeff" : pu.type === "frenzy" ? "#ffe066" : "#ff9b54";
      const pr = pu.r + Math.sin(pu.phase) * 2.2;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, pr + 4, pu.phase, pu.phase + Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, pr * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }

    // Seals
    for (const sl of seals) {
      const pulseR = sl.r + Math.sin(sl.phase) * 2.5;
      ctx.strokeStyle = "rgba(255, 220, 135, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, pulseR + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, pulseR * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shadows
    for (const sh of shadows) {
      const dist = Math.hypot(sh.x - player.x, sh.y - player.y);
      const vis = dist < visionRadius + 55 ? 1 : 0.2;

      if (sh.type === "leech") {
        ctx.strokeStyle = `rgba(157, 107, 255, ${0.22 * vis})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 95, 0, Math.PI * 2);
        ctx.stroke();
      } else if (sh.type === "dasher" && sh.dashState === "telegraph") {
        ctx.strokeStyle = "rgba(255, 86, 118, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x + sh.dashDirX * 150, sh.y + sh.dashDirY * 150);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = `rgba(8, 4, 10, ${0.95 * vis})`;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle =
        sh.type === "leech"
          ? `rgba(157, 107, 255, ${0.65 * vis})`
          : sh.type === "orbiter"
          ? `rgba(120, 210, 255, ${0.7 * vis})`
          : `rgba(217, 76, 92, ${0.55 * vis})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle =
        sh.type === "orbiter"
          ? `rgba(140, 230, 255, ${0.95 * vis})`
          : sh.type === "leech"
          ? `rgba(184, 140, 255, ${0.95 * vis})`
          : `rgba(235, 68, 90, ${0.95 * vis})`;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.type === "dasher" ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss
    if (boss) {
      const bGrad = ctx.createRadialGradient(boss.x, boss.y, 6, boss.x, boss.y, boss.r * 2.4);
      bGrad.addColorStop(0, boss.hurtFlash > 0 ? "rgba(255, 228, 175, 0.95)" : "rgba(18, 4, 14, 0.98)");
      bGrad.addColorStop(0.55, "rgba(180, 32, 68, 0.45)");
      bGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, boss.r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = boss.hurtFlash > 0 ? "#ffe7ba" : "#0b040c";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 4; k++) {
        const a = boss.orbitAngle + (k * Math.PI) / 2;
        ctx.fillStyle = "#ff5470";
        ctx.beginPath();
        ctx.arc(boss.x + Math.cos(a) * (boss.r + 14), boss.y + Math.sin(a) * (boss.r + 14), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#ff4d67";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 7 + Math.sin(boss.phase * 2) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Projectiles
    for (const pr of projectiles) {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player trail
    const [tr, tg, tb] = skin.trail;
    for (let i = 0; i < player.trail.length; i++) {
      const t = player.trail[i];
      const frac = i / player.trail.length;
      ctx.fillStyle = `rgba(${tr},${tg},${tb},${t.alpha * 0.3 * frac})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, player.radius * frac * 0.88, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player glow & core
    const hitBlink = player.invuln > 0 && Math.floor(elapsed * 20) % 2 === 0;
    const pGlow = ctx.createRadialGradient(player.x, player.y, 2, player.x, player.y, visionRadius * 0.44);
    pGlow.addColorStop(0, hitBlink ? "rgba(217, 76, 92, 0.9)" : `rgba(${sr},${sg},${sb},0.85)`);
    pGlow.addColorStop(0.35, `rgba(${sr},${sg},${sb},0.22)`);
    pGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(player.x, player.y, visionRadius * 0.44, 0, Math.PI * 2);
    ctx.fill();

    if (player.shield) {
      ctx.strokeStyle = "rgba(124, 238, 255, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (skin.ring) {
      ctx.strokeStyle = `rgba(${sr},${sg},${sb},0.75)`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 5, elapsed * 2, elapsed * 2 + Math.PI * 1.4);
      ctx.stroke();
    }

    ctx.fillStyle = hitBlink ? "#ff6b7b" : skin.core;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating popups
    if (popups.length > 0) {
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    }

    // Darkness vignette + low-light crimson heartbeat
    const darkGrad = ctx.createRadialGradient(
      player.x,
      player.y,
      visionRadius * 0.25,
      player.x,
      player.y,
      visionRadius
    );
    darkGrad.addColorStop(0, "rgba(5, 5, 8, 0)");
    darkGrad.addColorStop(0.75, "rgba(5, 5, 8, 0.56)");
    darkGrad.addColorStop(1, "rgba(3, 3, 6, 0.92)");
    ctx.fillStyle = darkGrad;
    ctx.fillRect(0, 0, width, height);

    if (lightRatio < 0.26) {
      const pulse = (0.5 + 0.5 * Math.sin(elapsed * 8)) * (1 - lightRatio / 0.26) * 0.26;
      ctx.strokeStyle = `rgba(225, 45, 70, ${pulse})`;
      ctx.lineWidth = 18;
      ctx.strokeRect(0, 0, width, height);
    }

    if (screenFlash > 0) {
      ctx.fillStyle = `rgba(${flashColor}, ${screenFlash * 0.35})`;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ==================== EVENT LISTENERS ====================
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") triggerPulse();
    else if (e.code === "Escape" || e.code === "KeyP") {
      if (state === "playing") {
        state = "paused";
        screenPause.classList.add("visible");
      } else if (state === "paused") {
        state = "playing";
        screenPause.classList.remove("visible");
      }
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") {
      state = "paused";
      screenPause.classList.add("visible");
    }
  });

  // Floating Touch Joystick
  function updateJoystick(clientX, clientY) {
    const maxDist = 44;
    const dx = clientX - joy.originX;
    const dy = clientY - joy.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxDist, dist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    joy.dx = clamped > 4 ? kx / maxDist : 0;
    joy.dy = clamped > 4 ? ky / maxDist : 0;
  }

  joystickZone.addEventListener(
    "touchstart",
    (e) => {
      if (joy.active) return;
      const touch = e.changedTouches[0];
      isTouchDevice = true;
      joy.active = true;
      joy.id = touch.identifier;
      const zoneRect = joystickZone.getBoundingClientRect();
      const baseSize = 112;
      const relX = Math.max(baseSize / 2, Math.min(zoneRect.width - baseSize / 2, touch.clientX - zoneRect.left));
      const relY = Math.max(baseSize / 2, Math.min(zoneRect.height - baseSize / 2, touch.clientY - zoneRect.top));
      joystickBase.style.left = `${relX - baseSize / 2}px`;
      joystickBase.style.top = `${relY - baseSize / 2}px`;
      joystickBase.style.bottom = "auto";
      joy.originX = zoneRect.left + relX;
      joy.originY = zoneRect.top + relY;
      joystickBase.classList.add("active");
      updateJoystick(touch.clientX, touch.clientY);
    },
    { passive: true }
  );

  joystickZone.addEventListener(
    "touchmove",
    (e) => {
      if (!joy.active) return;
      for (const touch of e.changedTouches) {
        if (touch.identifier === joy.id) {
          updateJoystick(touch.clientX, touch.clientY);
          break;
        }
      }
    },
    { passive: true }
  );

  function endJoystick(e) {
    if (!joy.active) return;
    for (const touch of e.changedTouches) {
      if (touch.identifier === joy.id) {
        joy.active = false;
        joy.id = null;
        joy.dx = 0;
        joy.dy = 0;
        joystickKnob.style.transform = "translate(0px, 0px)";
        joystickBase.classList.remove("active");
        break;
      }
    }
  }
  joystickZone.addEventListener("touchend", endJoystick, { passive: true });
  joystickZone.addEventListener("touchcancel", endJoystick, { passive: true });

  btnPulse.addEventListener("click", triggerPulse);
  btnPulse.addEventListener("touchstart", (e) => { e.preventDefault(); triggerPulse(); }, { passive: false });

  // Hub & Modal buttons
  btnStart.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);
  btnRevive.addEventListener("click", revivePlayer);
  btnResume.addEventListener("click", () => { state = "playing"; screenPause.classList.remove("visible"); });
  btnRestartPause.addEventListener("click", startGame);
  btnMenuPause.addEventListener("click", returnToMenu);
  btnGameOverMenu.addEventListener("click", returnToMenu);
  btnGameOverStore.addEventListener("click", () => openStore("gameover"));
  btnGameOverRanking.addEventListener("click", () => openRanking("gameover"));
  btnOpenStore.addEventListener("click", () => openStore("title"));
  btnOpenRanking.addEventListener("click", () => openRanking("title"));
  btnCloseRanking.addEventListener("click", closeRanking);
  btnCloseStore.addEventListener("click", closeStore);

  btnImpulseOffer.addEventListener("click", () => {
    startCheckoutFlow(Store.IMPULSE_PACKAGE, btnImpulseOffer);
  });

  btnSaveNick.addEventListener("click", async () => {
    const clean = inputNick.value.trim().slice(0, 14);
    Store.profile.playerName = clean;
    Store.save();
    btnSaveNick.textContent = "Salvo!";
    if (Store.profile.stats.bestScore > 0) {
      const updated = await Store.submitLeaderboard(Store.profile.stats.bestScore, Store.profile.stats.maxDepth).catch(() => null);
      if (updated) {
        cachedLeaderboard = { daily: updated.daily || [], allTime: updated.allTime || [] };
        renderLeaderboardList();
      }
    }
    setTimeout(() => { btnSaveNick.textContent = "Salvar"; }, 1600);
  });

  rankTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      rankTabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeRankTab = btn.dataset.ranktab;
      renderLeaderboardList();
    });
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeStoreTab = btn.dataset.tab;
      renderStore();
    });
  });

  btnOpenChallenges.addEventListener("click", () => {
    screenTitle.classList.remove("visible");
    renderChallenges();
    syncWalletUI();
    screenChallenges.classList.add("visible");
  });

  btnCloseChallenges.addEventListener("click", () => {
    screenChallenges.classList.remove("visible");
    syncWalletUI();
    renderChapters();
    screenTitle.classList.add("visible");
  });

  btnDaily.addEventListener("click", () => {
    audio.init();
    const amount = Store.claimDaily();
    if (amount > 0) {
      audio.playReward();
      vibrate(30);
      syncWalletUI();
      showWhisper(`Bônus Diário: +${amount} Cinzas!`);
    }
  });

  btnPerf.addEventListener("click", () => {
    Store.profile.lowPerfMode = !Store.profile.lowPerfMode;
    Store.save();
    resize();
    syncWalletUI();
  });

  btnPayStatusOk.addEventListener("click", () => {
    screenPaymentStatus.classList.remove("visible");
    syncWalletUI();
    renderStore();
  });

  btnLegal.addEventListener("click", () => {
    screenTitle.classList.remove("visible");
    screenLegal.classList.add("visible");
  });

  btnCloseLegal.addEventListener("click", () => {
    screenLegal.classList.remove("visible");
    screenTitle.classList.add("visible");
  });

  btnShare.addEventListener("click", async () => {
    const shareText = `Cheguei na Profundidade ${toRoman(depth)} com ${score} Ecos em ECOS DO VAZIO! Consegue me superar?`;
    const shareUrl = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title: "ECOS DO VAZIO", text: shareText, url: shareUrl });
        return;
      } catch (_) {}
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${shareUrl}`).catch(() => {});
      btnShare.textContent = "✓ COPIADO!";
      setTimeout(() => { btnShare.textContent = "↗ DESAFIAR"; }, 2000);
    }
  });

  btnPause.addEventListener("click", () => {
    if (state === "playing") {
      state = "paused";
      screenPause.classList.add("visible");
    } else if (state === "paused") {
      state = "playing";
      screenPause.classList.remove("visible");
    }
  });

  btnMute.addEventListener("click", () => {
    audio.init();
    btnMute.classList.toggle("muted", audio.toggleMute());
  });

  // PWA Install Prompt (Android Chrome / Edge)
  let deferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    btnInstallPwa.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    btnInstallPwa.classList.add("hidden");
    showWhisper("App instalado na tela inicial!");
  });

  btnInstallPwa.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") {
      btnInstallPwa.classList.add("hidden");
    }
    deferredInstallPrompt = null;
  });

  window.addEventListener("resize", resize);
  resize();
  syncWalletUI();
  renderChapters();

  // Check if returning from Mercado Pago Checkout
  Store.checkMercadoPagoReturn().then((res) => {
    if (!res) return;
    syncWalletUI();
    renderChapters();
    if (res.state === "approved") {
      showPaymentModal("COMPRA APROVADA", "RECOMPENSA ENTREGUE!", res.message, true);
    } else if (res.state === "pending") {
      showPaymentModal("MERCADO PAGO", "PAGAMENTO PENDENTE", res.message, true);
    } else if (res.state === "failure") {
      showPaymentModal("MERCADO PAGO", "PAGAMENTO NÃO CONCLUÍDO", res.message, true);
    }
  });

  requestAnimationFrame(loop);
})();
