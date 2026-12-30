(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hud = document.getElementById("hud");
  const scoreEl = document.getElementById("score-val");
  const depthEl = document.getElementById("depth-val");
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
  const screenChoice = document.getElementById("screen-choice");
  const screenPause = document.getElementById("screen-pause");
  const screenGameOver = document.getElementById("screen-gameover");

  const choiceEyebrow = document.getElementById("choice-eyebrow");
  const choiceTitle = document.getElementById("choice-title");
  const choiceStory = document.getElementById("choice-story");
  const choiceOptions = document.getElementById("choice-options");

  const titleBest = document.getElementById("title-best");
  const gameoverQuote = document.getElementById("gameover-quote");
  const finalScore = document.getElementById("final-score");
  const finalDepth = document.getElementById("final-depth");
  const finalBosses = document.getElementById("final-bosses");
  const finalBest = document.getElementById("final-best");

  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnRetry = document.getElementById("btn-retry");
  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");

  const audio = new window.VoidAudio();
  const STORAGE_KEY = "ecos_do_vazio_best";

  const WHISPERS = [
    "No silêncio absoluto, até a própria sombra parece distante.",
    "Vultos rápidos espreitam nas bordas da sua visão.",
    "Algo antigo despertou na profundidade.",
    "O vazio não grita — ele apenas espera.",
    "Memórias são brasas frágeis no meio da noite.",
    "Quanto mais fundo você desce, mais alto o silêncio ecoa.",
    "As sombras seguem aquilo que ainda ousa brilhar."
  ];

  const GAMEOVER_QUOTES = [
    "O silêncio tomou conta do último lampejo.",
    "A escuridão fecha o círculo, mas o eco permanece.",
    "Nem toda luz dura para sempre — mas pode ser acesa de novo."
  ];

  const BOSS_TITLES = [
    "O ECO SILENCIOSO",
    "DEVORADOR DE CINZAS",
    "SOBERANO DO VAZIO"
  ];

  const NARRATIVE_EVENTS = [
    {
      eyebrow: "ENCAMPAMENTO DO SILÊNCIO",
      title: "O ESPELHO PARTIDO",
      story:
        "Diante de você flutua um espelho feito de fumaça fria. Nele, sua própria chama parece mais forte — ou mais veloz — dependendo do que você escolher abandonar.",
      options: [
        {
          title: "Queimar mais rápido",
          desc: "Aceite a urgência do vazio para se mover como um relâmpago.",
          effect: "+22% velocidade · luz drena 15% mais rápido",
          tag: "Passo Veloz",
          apply: (m) => {
            m.speedMult *= 1.22;
            m.drainMult *= 1.15;
          }
        },
        {
          title: "Proteger a brasa",
          desc: "Feche-se em torno do calor restante e amplie sua claridade.",
          effect: "+25% raio de visão · +6 luz por eco coletado",
          tag: "Brasa Firme",
          apply: (m) => {
            m.visionMult *= 1.25;
            m.shardHealBonus += 6;
          }
        }
      ]
    },
    {
      eyebrow: "VOZES DA PROFUNDIDADE",
      title: "O PACTO DO ECO",
      story:
        "Após dissipar o guardião, as cinzas sussurram dois caminhos: transformar sua dor em onda de choque ou aprender a respirar no escuro.",
      options: [
        {
          title: "Ressonância Violenta",
          desc: "Seu Pulso de Eco se torna devastador contra sombras e chefes.",
          effect: "-35% recarga do ECO · +40% força do pulso",
          tag: "Eco Brutal",
          apply: (m) => {
            m.pulseCooldownMult *= 0.65;
            m.pulsePower *= 1.4;
          }
        },
        {
          title: "Fôlego no Abismo",
          desc: "A escuridão já não consome sua luz com tanta facilidade.",
          effect: "-25% dreno de luz · restaura 30 de luz agora",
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
      title: "MEMÓRIA ESQUECIDA",
      story:
        "Uma lembrança sem rosto brilha no chão de obsidiana. Você pode absorvê-la inteira ou deixá-la guiar seus passos adiante.",
      options: [
        {
          title: "Absorver a Centelha",
          desc: "Cada fragmento que você toca reacende sua luz com mais intensidade.",
          effect: "+10 luz por eco · +15% velocidade",
          tag: "Chama Viva",
          apply: (m) => {
            m.shardHealBonus += 10;
            m.speedMult *= 1.15;
          }
        },
        {
          title: "Olhar Além do Véu",
          desc: "Enxergue longe na escuridão e reduza o custo do Pulso de Eco.",
          effect: "+35% raio de visão · ECO custa metade da luz",
          tag: "Visão Clara",
          apply: (m) => {
            m.visionMult *= 1.35;
            m.pulseCostMult *= 0.5;
          }
        }
      ]
    }
  ];

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  let state = "title"; // title | playing | choice | paused | gameover
  let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  let lastTime = 0;
  let whisperTimer = 0;
  let screenShake = 0;

  // Input state
  const keys = new Set();
  const joy = { active: false, id: null, originX: 0, originY: 0, dx: 0, dy: 0 };

  // Run modifiers from narrative choices
  let mods = {};
  let activeTraits = [];
  let choiceIndex = 0;

  // World entities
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
    trail: []
  };

  let score = 0;
  let depth = 1;
  let bossesDefeated = 0;
  let elapsed = 0;
  let shards = [];
  let seals = []; // golden runes during boss fights
  let shadows = [];
  let boss = null;
  let projectiles = [];
  let beams = [];
  let particles = [];
  let pulses = [];
  let dust = [];

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  }

  function toRoman(num) {
    return ROMAN[num - 1] || String(num);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (dust.length === 0) initDust();
  }

  function initDust() {
    dust = [];
    const count = Math.min(85, Math.floor((width * height) / 14000));
    for (let i = 0; i < count; i++) {
      dust.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        alpha: Math.random() * 0.35 + 0.08
      });
    }
  }

  function showWhisper(text) {
    whisperBanner.textContent = text;
    whisperBanner.classList.add("show");
    whisperTimer = 4.2;
  }

  function updateBestDisplay() {
    if (bestScore > 0) {
      titleBest.textContent = `RECORDE ATUAL: ${bestScore} ECOS`;
      titleBest.classList.remove("hidden");
    } else {
      titleBest.classList.add("hidden");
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

  function spawnShard() {
    const pad = 54;
    let x, y;
    let tries = 0;
    do {
      x = pad + Math.random() * Math.max(10, width - pad * 2);
      y = pad + 60 + Math.random() * Math.max(10, height - pad * 2 - 60);
      tries++;
    } while (Math.hypot(x - player.x, y - player.y) < 130 && tries < 15);

    shards.push({ x, y, r: 8, phase: Math.random() * Math.PI * 2, revealed: 0 });
  }

  function spawnSeal() {
    const pad = 64;
    let x, y;
    let tries = 0;
    do {
      x = pad + Math.random() * Math.max(10, width - pad * 2);
      y = pad + 80 + Math.random() * Math.max(10, height - pad * 2 - 80);
      tries++;
    } while (
      (Math.hypot(x - player.x, y - player.y) < 140 ||
        (boss && Math.hypot(x - boss.x, y - boss.y) < 110)) &&
      tries < 15
    );

    seals.push({ x, y, r: 11, phase: Math.random() * Math.PI * 2 });
  }

  function spawnShadow(forceType = null) {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) {
      x = Math.random() * width;
      y = -30;
    } else if (edge === 1) {
      x = width + 30;
      y = Math.random() * height;
    } else if (edge === 2) {
      x = Math.random() * width;
      y = height + 30;
    } else {
      x = -30;
      y = Math.random() * height;
    }

    let type = forceType || "stalker";
    if (!forceType) {
      const roll = Math.random();
      if (depth >= 4 && roll < 0.22) type = "leech";
      else if (depth >= 2 && roll < 0.5) type = "dasher";
    }

    const baseSpeed = 48 + depth * 8 + Math.random() * 20;
    shadows.push({
      type,
      x,
      y,
      vx: 0,
      vy: 0,
      r: type === "leech" ? 20 : type === "dasher" ? 11 : 13 + Math.random() * 5,
      speed: type === "leech" ? baseSpeed * 0.62 : type === "dasher" ? baseSpeed * 0.95 : baseSpeed,
      wobble: Math.random() * Math.PI * 2,
      stun: 0,
      dashTimer: 2 + Math.random() * 2,
      dashState: "idle", // idle | telegraph | lunge
      dashDirX: 0,
      dashDirY: 0
    });
  }

  function spawnBoss() {
    const tier = bossesDefeated;
    const maxHp = 4 + tier * 2;
    const name = BOSS_TITLES[tier % BOSS_TITLES.length];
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
    showWhisper(`${name} emergiu do abismo.`);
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
    emitParticles(boss.x, boss.y, "#f2c98a", 26, 200);

    if (boss.hp <= 0) {
      const bx = boss.x;
      const by = boss.y;
      boss = null;
      seals = [];
      projectiles = [];
      bossHud.classList.add("hidden");
      bossesDefeated++;
      score += 5;
      scoreEl.textContent = String(score);
      player.light = Math.min(player.maxLight, player.light + 38);

      emitParticles(bx, by, "#f2c98a", 45, 260);
      emitParticles(bx, by, "#9d6bff", 35, 220);
      audio.playBossDefeat();
      vibrate([50, 40, 110]);
      screenShake = 14;

      // Trigger narrative choice after defeating a boss
      const ev = NARRATIVE_EVENTS[choiceIndex % NARRATIVE_EVENTS.length];
      choiceIndex++;
      setTimeout(() => {
        if (state === "playing") openNarrativeChoice(ev);
      }, 650);
    }
  }

  function emitParticles(x, y, color, count, speed = 120) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: Math.random() * 2.8 + 1,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        color
      });
    }
  }

  function triggerPulse() {
    if (state !== "playing") return;
    const cost = 6 * mods.pulseCostMult;
    if (player.pulseCooldown > 0 || player.light < cost + 4) return;

    player.pulseCooldown = 2.6 * mods.pulseCooldownMult;
    player.light = Math.max(4, player.light - cost);
    audio.playPulse();
    vibrate(18);

    const pulseRange = 260 * mods.pulsePower;
    pulses.push({
      x: player.x,
      y: player.y,
      r: 16,
      maxR: Math.max(width, height) * 0.48,
      alpha: 0.92
    });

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

    // Deflect boss projectiles & damage boss if close
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      if (Math.hypot(pr.x - player.x, pr.y - player.y) < pulseRange * 0.85) {
        emitParticles(pr.x, pr.y, "#9d6bff", 6, 90);
        projectiles.splice(i, 1);
      }
    }

    if (boss) {
      const dist = Math.hypot(boss.x - player.x, boss.y - player.y);
      if (dist < 185 * mods.pulsePower) {
        damageBoss(1, player.x, player.y);
      }
    }
  }

  function resetGame() {
    score = 0;
    depth = 1;
    bossesDefeated = 0;
    choiceIndex = 0;
    elapsed = 0;
    screenShake = 0;

    mods = {
      speedMult: 1,
      drainMult: 1,
      visionMult: 1,
      pulseCooldownMult: 1,
      pulsePower: 1,
      pulseCostMult: 1,
      shardHealBonus: 0
    };
    activeTraits = [];
    renderTraitsUI();

    player.x = width / 2;
    player.y = height / 2;
    player.vx = 0;
    player.vy = 0;
    player.light = 100;
    player.invuln = 1.0;
    player.pulseCooldown = 0;
    player.trail = [];

    shards = [];
    seals = [];
    shadows = [];
    boss = null;
    projectiles = [];
    beams = [];
    particles = [];
    pulses = [];
    bossHud.classList.add("hidden");

    for (let i = 0; i < 3; i++) spawnShard();
    for (let i = 0; i < 3; i++) spawnShadow("stalker");

    scoreEl.textContent = "0";
    depthEl.textContent = toRoman(depth);
    lightBarFill.style.width = "100%";

    showWhisper(WHISPERS[0]);
  }

  function startGame() {
    audio.init();
    resetGame();
    state = "playing";
    screenTitle.classList.remove("visible");
    screenChoice.classList.remove("visible");
    screenPause.classList.remove("visible");
    screenGameOver.classList.remove("visible");
    hud.classList.remove("hidden");
    if (isTouchDevice) mobileControls.classList.remove("hidden");
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    screenPause.classList.add("visible");
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    screenPause.classList.remove("visible");
  }

  function endGame() {
    state = "gameover";
    audio.playGameOver();
    vibrate([80, 50, 140]);

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(STORAGE_KEY, String(bestScore));
    }

    finalScore.textContent = String(score);
    finalDepth.textContent = toRoman(depth);
    finalBosses.textContent = String(bossesDefeated);
    finalBest.textContent = String(bestScore);
    gameoverQuote.textContent =
      GAMEOVER_QUOTES[Math.floor(Math.random() * GAMEOVER_QUOTES.length)];

    hud.classList.add("hidden");
    bossHud.classList.add("hidden");
    mobileControls.classList.add("hidden");
    screenChoice.classList.remove("visible");
    screenGameOver.classList.add("visible");
    updateBestDisplay();
  }

  function hurtPlayer(amount) {
    if (player.invuln > 0) return;
    player.light = Math.max(0, player.light - amount);
    player.invuln = 1.05;
    screenShake = 10;
    audio.playDamage();
    vibrate(45);
    emitParticles(player.x, player.y, "#d94c5c", 22, 180);
  }

  function update(dt) {
    for (const d of dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 0) d.x = width;
      if (d.x > width) d.x = 0;
      if (d.y < 0) d.y = height;
      if (d.y > height) d.y = 0;
    }

    if (state !== "playing") return;

    elapsed += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 28);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.pulseCooldown > 0) {
      player.pulseCooldown = Math.max(0, player.pulseCooldown - dt);
      btnPulse.classList.toggle("cooldown", player.pulseCooldown > 0);
    }

    if (whisperTimer > 0) {
      whisperTimer -= dt;
      if (whisperTimer <= 0) whisperBanner.classList.remove("show");
    }

    // Input movement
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
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    const maxSpeed = 248 * mods.speedMult;
    const accel = 11;
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, accel * dt);
    player.vy += (iy * maxSpeed - player.vy) * Math.min(1, accel * dt);

    player.x = Math.max(player.radius, Math.min(width - player.radius, player.x + player.vx * dt));
    player.y = Math.max(player.radius + 54, Math.min(height - player.radius, player.y + player.vy * dt));

    player.trail.push({ x: player.x, y: player.y, alpha: 0.7 });
    if (player.trail.length > 18) player.trail.shift();
    for (const t of player.trail) t.alpha *= 0.92;

    // Light drains over time
    const drainRate = (3.1 + (depth - 1) * 0.4) * mods.drainMult;
    player.light = Math.max(0, player.light - drainRate * dt);
    lightBarFill.style.width = `${player.light}%`;
    audio.updateAtmosphere(player.light / player.maxLight, Boolean(boss));

    if (player.light <= 0) {
      endGame();
      return;
    }

    // Memory shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.phase += dt * 3;
      if (s.revealed > 0) s.revealed = Math.max(0, s.revealed - dt);

      if (Math.hypot(player.x - s.x, player.y - s.y) < player.radius + s.r + 6) {
        shards.splice(i, 1);
        score++;
        player.light = Math.min(player.maxLight, player.light + 22 + mods.shardHealBonus);
        scoreEl.textContent = String(score);
        audio.playCollect();
        emitParticles(s.x, s.y, "#f2c98a", 18, 150);

        const newDepth = Math.floor(score / 5) + 1;
        if (newDepth > depth) {
          depth = newDepth;
          depthEl.textContent = toRoman(depth);

          if (depth === 2 && choiceIndex === 0) {
            choiceIndex++;
            openNarrativeChoice(NARRATIVE_EVENTS[0]);
          } else if (depth % 3 === 0 && !boss) {
            spawnBoss();
          } else {
            showWhisper(WHISPERS[(depth - 1) % WHISPERS.length]);
          }
        }

        spawnShard();
        const desiredShadows = Math.min(13, 3 + depth);
        if (shadows.length < desiredShadows) spawnShadow();
      }
    }

    // Golden Seals (during boss fights)
    for (let i = seals.length - 1; i >= 0; i--) {
      const sl = seals[i];
      sl.phase += dt * 4;
      if (Math.hypot(player.x - sl.x, player.y - sl.y) < player.radius + sl.r + 8) {
        seals.splice(i, 1);
        player.light = Math.min(player.maxLight, player.light + 16);
        damageBoss(1, sl.x, sl.y);
        if (boss) spawnSeal();
      }
    }

    // Update Boss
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

      // Boss radial projectile wave
      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        boss.attackTimer = Math.max(1.8, 3.1 - bossesDefeated * 0.25);
        const count = 6 + bossesDefeated * 2;
        const baseAngle = Math.atan2(dy, dx);
        for (let k = 0; k < count; k++) {
          const a = baseAngle + (k / count) * Math.PI * 2;
          const sp = 145 + bossesDefeated * 18;
          projectiles.push({
            x: boss.x + Math.cos(a) * boss.r,
            y: boss.y + Math.sin(a) * boss.r,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 6,
            life: 4.5
          });
        }
      }
    }

    // Update Boss Projectiles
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

    // Update Shadows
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
            sh.vx *= 0.2;
            sh.vy *= 0.2;
          }
        } else if (sh.dashState === "telegraph") {
          sh.vx *= 0.85;
          sh.vy *= 0.85;
          if (sh.dashTimer <= 0) {
            sh.dashState = "lunge";
            sh.dashTimer = 0.45;
            sh.vx = sh.dashDirX * 360;
            sh.vy = sh.dashDirY * 360;
          }
        } else if (sh.dashState === "lunge") {
          if (sh.dashTimer <= 0) {
            sh.dashState = "idle";
            sh.dashTimer = 2.4 + Math.random() * 1.4;
          }
        }
      } else {
        const chaseBoost = dist < 240 ? 1.35 : 0.85;
        const tx = (dx / dist) * sh.speed * chaseBoost + Math.cos(sh.wobble) * 18;
        const ty = (dy / dist) * sh.speed * chaseBoost + Math.sin(sh.wobble) * 18;
        sh.vx += (tx - sh.vx) * Math.min(1, 3.2 * dt);
        sh.vy += (ty - sh.vy) * Math.min(1, 3.2 * dt);

        // Leech drains light in an aura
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

    // Update pulses, beams & particles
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
  }

  function render() {
    ctx.save();

    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
    }

    const redTint = Math.min(26, (depth - 1) * 3 + (boss ? 10 : 0));
    ctx.fillStyle = `rgb(${5 + redTint}, 5, ${9 + Math.floor(redTint * 0.3)})`;
    ctx.fillRect(0, 0, width, height);

    for (const d of dust) {
      ctx.fillStyle = `rgba(190, 180, 210, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state === "title") {
      const t = performance.now() * 0.0015;
      const r = 135 + Math.sin(t) * 18;
      const grad = ctx.createRadialGradient(width / 2, height / 2, 4, width / 2, height / 2, r);
      grad.addColorStop(0, "rgba(242, 201, 138, 0.22)");
      grad.addColorStop(0.5, "rgba(217, 76, 92, 0.09)");
      grad.addColorStop(1, "rgba(5, 5, 8, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      return;
    }

    const lightRatio = player.light / player.maxLight;
    const flicker = Math.sin(elapsed * 14) * 3 + Math.cos(elapsed * 23) * 2;
    const visionRadius = Math.max(75, (95 + lightRatio * 210) * mods.visionMult + flicker);

    // Echo pulses
    for (const p of pulses) {
      ctx.strokeStyle = `rgba(242, 201, 138, ${p.alpha * 0.58})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Light beams (seal -> boss)
    for (const b of beams) {
      const a = b.life / b.maxLife;
      ctx.strokeStyle = `rgba(255, 232, 175, ${a})`;
      ctx.lineWidth = 3.5 * a;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }

    // Memory shards
    for (const s of shards) {
      const dist = Math.hypot(s.x - player.x, s.y - player.y);
      const vis = dist < visionRadius + 40 ? 1 : s.revealed > 0 ? Math.min(1, s.revealed * 0.6) : 0.16;
      const pulseR = s.r + Math.sin(s.phase) * 2.2;

      const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, pulseR * 3.4);
      glow.addColorStop(0, `rgba(242, 201, 138, ${0.85 * vis})`);
      glow.addColorStop(0.4, `rgba(217, 76, 92, ${0.25 * vis})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, pulseR * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 240, 210, ${vis})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, pulseR * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Boss Seals (always faintly visible so player can hunt them)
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
      }

      if (sh.type === "dasher" && sh.dashState === "telegraph") {
        ctx.strokeStyle = "rgba(255, 86, 118, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x + sh.dashDirX * 150, sh.y + sh.dashDirY * 150);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const auraColor =
        sh.type === "leech"
          ? `rgba(130, 72, 230, ${0.32 * vis})`
          : sh.type === "dasher"
          ? `rgba(255, 68, 120, ${0.34 * vis})`
          : `rgba(180, 32, 58, ${0.28 * vis})`;

      const aura = ctx.createRadialGradient(sh.x, sh.y, 2, sh.x, sh.y, sh.r * 2.3);
      aura.addColorStop(0, `rgba(16, 4, 12, ${0.95 * vis})`);
      aura.addColorStop(0.55, auraColor);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.r * 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(8, 4, 10, ${0.95 * vis})`;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.r * 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle =
        sh.type === "leech"
          ? `rgba(184, 140, 255, ${0.9 * vis})`
          : `rgba(235, 68, 90, ${0.9 * vis})`;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.type === "dasher" ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss
    if (boss) {
      const bGrad = ctx.createRadialGradient(boss.x, boss.y, 6, boss.x, boss.y, boss.r * 2.6);
      bGrad.addColorStop(0, boss.hurtFlash > 0 ? "rgba(255, 228, 175, 0.95)" : "rgba(18, 4, 14, 0.98)");
      bGrad.addColorStop(0.5, "rgba(180, 32, 68, 0.45)");
      bGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, boss.r * 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = boss.hurtFlash > 0 ? "#ffe7ba" : "#0b040c";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting dark orbs
      for (let k = 0; k < 4; k++) {
        const a = boss.orbitAngle + (k * Math.PI) / 2;
        const ox = boss.x + Math.cos(a) * (boss.r + 14);
        const oy = boss.y + Math.sin(a) * (boss.r + 14);
        ctx.fillStyle = "#ff5470";
        ctx.beginPath();
        ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Boss eye
      ctx.fillStyle = "#ff4d67";
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 7 + Math.sin(boss.phase * 2) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss Projectiles
    for (const pr of projectiles) {
      ctx.fillStyle = "#ff5978";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player trail
    for (let i = 0; i < player.trail.length; i++) {
      const t = player.trail[i];
      const frac = i / player.trail.length;
      ctx.fillStyle = `rgba(242, 201, 138, ${t.alpha * 0.28 * frac})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, player.radius * frac * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player
    const hitBlink = player.invuln > 0 && Math.floor(elapsed * 20) % 2 === 0;
    const playerGlow = ctx.createRadialGradient(
      player.x,
      player.y,
      2,
      player.x,
      player.y,
      visionRadius * 0.45
    );
    playerGlow.addColorStop(0, hitBlink ? "rgba(217, 76, 92, 0.9)" : "rgba(255, 236, 202, 0.9)");
    playerGlow.addColorStop(0.35, "rgba(242, 201, 138, 0.22)");
    playerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = playerGlow;
    ctx.beginPath();
    ctx.arc(player.x, player.y, visionRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hitBlink ? "#ff6b7b" : "#fff7e8";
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

    // Darkness vignette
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

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Keyboard
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      triggerPulse();
    } else if (e.code === "Escape" || e.code === "KeyP") {
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  // Dynamic floating touch joystick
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
  btnPulse.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      triggerPulse();
    },
    { passive: false }
  );

  btnStart.addEventListener("click", startGame);
  btnResume.addEventListener("click", resumeGame);
  btnRestartPause.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);
  btnPause.addEventListener("click", () => {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  });
  btnMute.addEventListener("click", () => {
    audio.init();
    const muted = audio.toggleMute();
    btnMute.classList.toggle("muted", muted);
  });

  window.addEventListener("resize", resize);
  resize();
  updateBestDisplay();
  requestAnimationFrame(loop);
})();
