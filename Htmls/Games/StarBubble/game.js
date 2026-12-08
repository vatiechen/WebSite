// Core Puzzle & Dragons / Tower of Saviors Style Engine
// 6x5 Free-Drag Orb Board + Connected-Component Combo Cascades + 6-Stage Special Shields & Hazards

(() => {
  const COLS = 6;
  const ROWS = 5;
  const ORB_TYPES = ["fire", "water", "wood", "light", "dark", "heart"];
  const BASE_MOVE_MS = 6500;

  // Elemental affinity matrix (Fire > Wood > Water > Fire, Light <-> Dark)
  function getAffinity(atkElem, defElem) {
    if (atkElem === "fire" && defElem === "wood") return 1.5;
    if (atkElem === "wood" && defElem === "water") return 1.5;
    if (atkElem === "water" && defElem === "fire") return 1.5;
    if (atkElem === "fire" && defElem === "water") return 0.65;
    if (atkElem === "water" && defElem === "wood") return 0.65;
    if (atkElem === "wood" && defElem === "fire") return 0.65;
    if ((atkElem === "light" && defElem === "dark") || (atkElem === "dark" && defElem === "light")) return 1.5;
    return 1.0;
  }

  // 5-Hero Team Definition (all 5 use cohesive painterly RPG portraits!)
  const HERO_DEFS = [
    {
      id: "fire",
      elem: "fire",
      name: "熾焰龍騎士・伊格納",
      img: "assets/hero-fire.jpg",
      atk: 1680,
      maxCd: 5,
      skillName: "龍焰轉換",
      skillDesc: "將盤面上所有「水珠」轉化為「火強化珠」（並解除冰封／風化），且對敵人造成 4,800 點火屬性爆發傷害！"
    },
    {
      id: "water",
      elem: "water",
      name: "蒼海冰翼聖女・賽蓮",
      img: "assets/hero-water.jpg",
      atk: 1580,
      maxCd: 5,
      skillName: "星潮治癒",
      skillDesc: "將盤面上所有「木珠」轉化為「心強化珠」，清除盤面冰封效果，並立即回復隊伍 45% 最大生命值！"
    },
    {
      id: "wood",
      elem: "wood",
      name: "翠嵐精靈・希爾芙",
      img: "assets/hero-wood.jpg",
      atk: 1620,
      maxCd: 6,
      skillName: "時空凝滯",
      skillDesc: "使敵人攻擊倒數延遲 +2 回合，且本回合自由轉珠時間延長 +4.0 秒（破拼圖盾／高 Combo 必備）！"
    },
    {
      id: "light",
      elem: "light",
      name: "聖光熾天使・奧蘿拉",
      img: "assets/hero-light.jpg",
      atk: 1740,
      maxCd: 6,
      skillName: "聖輝增幅",
      skillDesc: "本回合全隊攻擊力提升為 2.0 倍，並將所有「暗珠」轉化為「光強化珠」！"
    },
    {
      id: "dark",
      elem: "dark",
      name: "幽影蝕月・諾克斯",
      img: "assets/hero-dark.jpg",
      atk: 1800,
      maxCd: 7,
      skillName: "虛空裂界",
      skillDesc: "淨化所有異常符石並重鑄高連鎖神域盤面（強化珠加持），同時直接削減敵人 15% 當前生命值！"
    }
  ];

  // 6-Stage Boss Gauntlet with Classic TOS / PAD Special Shields
  const WAVE_DEFS = [
    {
      name: "炎獄魔狼・芬里爾",
      shortName: "1. 炎獄魔狼",
      elem: "fire",
      img: "assets/boss-fire.jpg",
      aura: "rgba(255, 78, 58, 0.42)",
      hp: 22000,
      atk: 4000,
      cd: 2,
      shield: {
        type: "enhanced",
        shortLabel: "★ 強化盾",
        icon: "★",
        ruleText: "強化盾：本回合須消除至少 1 顆「星輝強化珠」才可破防！"
      },
      hazard: null,
      traits: ["★ 強化珠盾"]
    },
    {
      name: "極寒蒼狼・史庫爾",
      shortName: "2. 極寒蒼狼",
      elem: "water",
      img: "assets/boss-water.jpg",
      aura: "rgba(44, 184, 255, 0.46)",
      hp: 32000,
      atk: 4600,
      cd: 3,
      shield: {
        type: "multiElem",
        required: 3,
        shortLabel: "❄ 冰封三屬盾",
        icon: "❄",
        ruleText: "三屬盾＋冰封：同時消除 3 種以上攻擊屬性破防（冰封珠不可起手但可推開）！"
      },
      hazard: "freeze",
      traits: ["💧🔥🍃 三屬盾", "❄ 冰封符石"]
    },
    {
      name: "翠嵐森獄獸・芬里爾亞種",
      shortName: "3. 翠嵐森獄獸",
      elem: "wood",
      img: "assets/boss-wood.jpg",
      aura: "rgba(52, 211, 107, 0.44)",
      hp: 42000,
      atk: 5100,
      cd: 2,
      shield: {
        type: "minCluster",
        required: 5,
        shortLabel: "⛓ 五連珠盾",
        icon: "⛓",
        ruleText: "五連珠盾：單組消除 5 顆以上同色珠（5連／L／T／十字）才可破防！"
      },
      hazard: null,
      traits: ["⛓ 單組 5+ 連珠盾"]
    },
    {
      name: "熾日審判者・索拉里斯",
      shortName: "4. 熾日審判者",
      elem: "light",
      img: "assets/boss-light.jpg",
      aura: "rgba(255, 213, 74, 0.48)",
      hp: 50000,
      atk: 5500,
      cd: 2,
      shield: {
        type: "puzzle",
        shortLabel: "🧩 神域拼圖盾",
        icon: "🧩",
        ruleText: "拼圖盾：以同色符石填滿盤面「金色拼圖框」並消除，破防且 1.15× 暴擊！"
      },
      hazard: null,
      traits: ["🧩 4格拼圖盾"]
    },
    {
      name: "噬魂魔神・維克托",
      shortName: "5. 噬魂魔神",
      elem: "dark",
      img: "assets/boss-dark.jpg",
      aura: "rgba(179, 92, 255, 0.45)",
      hp: 58000,
      atk: 5800,
      cd: 2,
      shield: {
        type: "combo",
        required: 5,
        shortLabel: "⚡ 風化 5C 盾",
        icon: "⚡",
        ruleText: "5+ Combo 盾＋風化雷珠：須達 5C 破防，拖曳切勿碰觸紫電風化珠（會扣血中斷）！"
      },
      hazard: "weathered",
      traits: ["🛡 5+ COMBO 盾", "⚡ 風化雷珠"]
    },
    {
      name: "終焉星神・阿斯特拉",
      shortName: "6. 終焉星神",
      elem: "dark",
      img: "assets/boss-dark.jpg",
      aura: "rgba(218, 128, 255, 0.54)",
      hp: 76000,
      atk: 6400,
      cd: 2,
      shield: {
        type: "dualComboPuzzle",
        requiredCombo: 6,
        shortLabel: "✦ 終焉雙重盾",
        icon: "✦",
        ruleText: "雙重神盾：達成「6+ Combo」或「拼圖盾」擇一削盾 75%，兩項全達 1.35× 破防暴擊！"
      },
      hazard: null,
      traits: ["🛡 6+ COMBO 盾", "🧩 星域拼圖盾"]
    }
  ];

  // Classic 4-cell Puzzle Shield Shapes (relative [dr, dc])
  const PUZZLE_SHAPES = [
    [[0, 0], [0, 1], [1, 0], [1, 1]], // 2x2 Square
    [[0, 0], [1, 0], [2, 0], [2, 1]], // L-shape
    [[0, 1], [1, 1], [2, 1], [2, 0]], // J-shape
    [[0, 0], [0, 1], [0, 2], [1, 1]], // T-shape
    [[0, 0], [0, 1], [0, 2], [1, 0]]  // Wide L
  ];

  // DOM References
  const el = {
    shell: document.getElementById("gameShell"),
    vfxCanvas: document.getElementById("vfxCanvas"),
    stageBg: document.getElementById("stageBg"),
    waveBadge: document.getElementById("waveBadge"),
    turnBadge: document.getElementById("turnBadge"),
    btnSound: document.getElementById("btnSound"),
    btnReduceFx: document.getElementById("btnReduceFx"),
    btnHelp: document.getElementById("btnHelp"),
    bossElemChip: document.getElementById("bossElemChip"),
    bossName: document.getElementById("bossName"),
    bossTraits: document.getElementById("bossTraits"),
    bossCdBadge: document.getElementById("bossCdBadge"),
    bossCdValue: document.getElementById("bossCdValue"),
    shieldBanner: document.getElementById("shieldBanner"),
    shieldIcon: document.getElementById("shieldIcon"),
    shieldText: document.getElementById("shieldText"),
    bossVisualWrap: document.getElementById("bossVisualWrap"),
    bossAura: document.getElementById("bossAura"),
    bossImg: document.getElementById("bossImg"),
    bossFallback: document.getElementById("bossFallback"),
    bossHpTrail: document.getElementById("bossHpTrail"),
    bossHpFill: document.getElementById("bossHpFill"),
    bossHpText: document.getElementById("bossHpText"),
    bossAtkPreview: document.getElementById("bossAtkPreview"),
    comboBanner: document.getElementById("comboBanner"),
    comboNum: document.getElementById("comboNum"),
    comboMultText: document.getElementById("comboMultText"),
    floatLayer: document.getElementById("floatLayer"),
    buffsBar: document.getElementById("buffsBar"),
    teamGrid: document.getElementById("teamGrid"),
    playerHpTrail: document.getElementById("playerHpTrail"),
    playerHpFill: document.getElementById("playerHpFill"),
    playerHpText: document.getElementById("playerHpText"),
    timerFill: document.getElementById("timerFill"),
    timerText: document.getElementById("timerText"),
    boardCanvas: document.getElementById("boardCanvas"),
    skillDrawer: document.getElementById("skillDrawer"),
    skillDrawerImg: document.getElementById("skillDrawerImg"),
    skillDrawerElem: document.getElementById("skillDrawerElem"),
    skillDrawerName: document.getElementById("skillDrawerName"),
    skillDrawerHero: document.getElementById("skillDrawerHero"),
    skillDrawerCd: document.getElementById("skillDrawerCd"),
    skillDrawerDesc: document.getElementById("skillDrawerDesc"),
    btnSkillCancel: document.getElementById("btnSkillCancel"),
    btnSkillCast: document.getElementById("btnSkillCast"),
    skillCutin: document.getElementById("skillCutin"),
    cutinBand: document.getElementById("cutinBand"),
    cutinPortrait: document.getElementById("cutinPortrait"),
    cutinHeroName: document.getElementById("cutinHeroName"),
    cutinSkillName: document.getElementById("cutinSkillName"),
    titleModal: document.getElementById("titleModal"),
    stageSelectGrid: document.getElementById("stageSelectGrid"),
    btnStartGame: document.getElementById("btnStartGame"),
    stageModal: document.getElementById("stageModal"),
    stageModalGrid: document.getElementById("stageModalGrid"),
    btnCloseStageModal: document.getElementById("btnCloseStageModal"),
    helpModal: document.getElementById("helpModal"),
    btnCloseHelp: document.getElementById("btnCloseHelp"),
    resultModal: document.getElementById("resultModal"),
    resultRank: document.getElementById("resultRank"),
    resultTitle: document.getElementById("resultTitle"),
    resultSubtitle: document.getElementById("resultSubtitle"),
    statMaxCombo: document.getElementById("statMaxCombo"),
    statTotalDmg: document.getElementById("statTotalDmg"),
    statTurns: document.getElementById("statTurns"),
    btnRestart: document.getElementById("btnRestart"),
    btnEndless: document.getElementById("btnEndless")
  };

  // Board Rendering Context
  const bCtx = el.boardCanvas.getContext("2d");
  let boardW = 0;
  let boardH = 0;
  let cellSize = 64;
  let boardDpr = 1;

  // Game State
  let board = [];
  let nextOrbId = 1;
  let phase = "TITLE"; // TITLE, IDLE, DRAGGING, RESOLVING, GAMEOVER
  let drag = null;
  let selectedSkillHeroIdx = -1;
  let selectedStartWave = 0;

  const state = {
    waveIdx: 0,
    endlessLevel: 0,
    turn: 1,
    waveTurns: 0,
    playerMaxHp: 19500,
    playerHp: 19500,
    playerRcv: 2600,
    boss: null,
    heroes: [],
    puzzleCells: [], // Active puzzle shield cells [{r, c}]
    buffs: {
      atkMult: 1,
      extraTimeMs: 0
    },
    stats: {
      maxCombo: 0,
      totalDamage: 0
    }
  };

  // Helpers
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const randOrb = () => ORB_TYPES[Math.floor(Math.random() * ORB_TYPES.length)];

  function createOrb(elem, enhanced = false) {
    return {
      id: nextOrbId++,
      elem,
      enhanced,
      frozen: false,
      weathered: false,
      ox: 0,
      oy: 0,
      scale: 1,
      alpha: 1,
      popGlow: 0
    };
  }

  function cellToShellXY(col, row) {
    const shellRect = el.shell.getBoundingClientRect();
    const boardRect = el.boardCanvas.getBoundingClientRect();
    return {
      x: (boardRect.left - shellRect.left) + (col + 0.5) * cellSize,
      y: (boardRect.top - shellRect.top) + (row + 0.5) * cellSize
    };
  }

  function elemCenterToShellXY(domEl) {
    const shellRect = el.shell.getBoundingClientRect();
    const r = domEl.getBoundingClientRect();
    return {
      x: r.left - shellRect.left + r.width * 0.5,
      y: r.top - shellRect.top + r.height * 0.5
    };
  }

  // ================= INITIALIZATION =================
  function initApp() {
    el.stageBg.style.backgroundImage = `url("assets/bg-sanctuary.jpg")`;
    VFX.init(el.vfxCanvas, el.shell);
    resizeBoard();
    window.addEventListener("resize", () => {
      resizeBoard();
      VFX.resize();
    });

    buildStageSelectors();
    bindUIEvents();
    bindBoardInput();
    setupNewRun(false, 0);
    phase = "TITLE";
    requestAnimationFrame(renderBoardLoop);
  }

  function buildStageSelectors() {
    const renderGrid = (container, isInGame) => {
      container.innerHTML = "";
      WAVE_DEFS.forEach((w, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stage-chip" + (!isInGame && idx === selectedStartWave ? " is-selected" : "");
        btn.dataset.idx = idx;

        const dot = document.createElement("span");
        dot.className = "elem-chip";
        dot.dataset.elem = w.elem;
        dot.textContent = GameArt.ELEMENTS[w.elem].name;

        const info = document.createElement("span");
        info.className = "stage-chip-info";
        info.innerHTML = `<span class="stage-chip-title">${w.shortName}</span><span class="stage-chip-shield">${w.shield.shortLabel}</span>`;

        btn.append(dot, info);
        btn.addEventListener("click", () => {
          if (isInGame) {
            el.stageModal.hidden = true;
            setupNewRun(false, idx);
            SoundFX.playSkill();
          } else {
            selectedStartWave = idx;
            container.querySelectorAll(".stage-chip").forEach((c, i) => {
              c.classList.toggle("is-selected", i === idx);
            });
            SoundFX.playPickup();
          }
        });
        container.appendChild(btn);
      });
    };

    renderGrid(el.stageSelectGrid, false);
    renderGrid(el.stageModalGrid, true);
  }

  function resizeBoard() {
    const rect = el.boardCanvas.getBoundingClientRect();
    boardDpr = Math.min(window.devicePixelRatio || 1, 2);
    boardW = rect.width;
    boardH = rect.height;
    cellSize = boardW / COLS;
    el.boardCanvas.width = Math.round(boardW * boardDpr);
    el.boardCanvas.height = Math.round(boardH * boardDpr);
    bCtx.setTransform(boardDpr, 0, 0, boardDpr, 0, 0);
  }

  function setupNewRun(isEndless = false, startWaveIdx = 0) {
    state.endlessLevel = isEndless ? state.endlessLevel + 1 : 0;
    state.waveIdx = startWaveIdx;
    state.turn = 1;
    state.waveTurns = 0;
    state.playerHp = state.playerMaxHp;
    state.buffs = { atkMult: 1, extraTimeMs: 0 };
    state.stats = { maxCombo: 0, totalDamage: 0 };

    state.heroes = HERO_DEFS.map((def) => ({
      ...def,
      cd: Math.max(1, def.maxCd - 2),
      pendingDmg: 0
    }));

    buildTeamUI();
    generateCleanBoard();
    loadWave(startWaveIdx);
    updatePlayerHpUI(true);
    updateBuffsUI();
    updateHudBadges();
    resetTimerBar();
    hideComboBanner();
    el.resultModal.hidden = true;
    phase = "IDLE";
  }

  function buildTeamUI() {
    el.teamGrid.innerHTML = "";
    state.heroes.forEach((hero, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "hero-card";
      card.dataset.elem = hero.elem;
      card.dataset.idx = idx;
      card.setAttribute("aria-label", `${hero.name}（技能：${hero.skillName}）`);

      const clip = document.createElement("div");
      clip.className = "hero-portrait-clip";
      const img = document.createElement("img");
      img.className = "hero-img";
      img.src = hero.img;
      img.alt = hero.name;
      clip.appendChild(img);

      const elemDot = document.createElement("span");
      elemDot.className = "elem-chip hero-elem-dot";
      elemDot.dataset.elem = hero.elem;
      elemDot.textContent = GameArt.ELEMENTS[hero.elem].name;

      const cdTag = document.createElement("span");
      cdTag.className = "hero-cd-tag";

      const dmgPop = document.createElement("span");
      dmgPop.className = "hero-dmg-charge";

      card.append(clip, elemDot, cdTag, dmgPop);
      card.addEventListener("click", () => onHeroCardClick(idx));
      el.teamGrid.appendChild(card);
    });
    updateTeamUI();
  }

  function updateTeamUI() {
    const cards = el.teamGrid.querySelectorAll(".hero-card");
    state.heroes.forEach((hero, idx) => {
      const card = cards[idx];
      if (!card) return;
      const ready = hero.cd <= 0;
      card.classList.toggle("is-ready", ready);
      const cdTag = card.querySelector(".hero-cd-tag");
      cdTag.textContent = ready ? "SKILL" : `CD ${hero.cd}`;

      const dmgEl = card.querySelector(".hero-dmg-charge");
      if (hero.pendingDmg > 0) {
        dmgEl.textContent = fmt(hero.pendingDmg);
        dmgEl.classList.add("is-active");
      } else {
        dmgEl.classList.remove("is-active");
      }
    });
  }

  // ================= STAGE & SPECIAL SHIELD SETUP =================
  function clearBoardHazards() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) {
          board[r][c].frozen = false;
          board[r][c].weathered = false;
        }
      }
    }
  }

  function blessEnhancedOrbs(count) {
    const candidates = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (orb && !orb.enhanced && orb.elem !== "heart") candidates.push({ r, c, orb });
      }
    }
    for (let i = 0; i < count && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const pick = candidates.splice(idx, 1)[0];
      pick.orb.enhanced = true;
      pick.orb.scale = 1.3;
      const pt = cellToShellXY(pick.c, pick.r);
      VFX.spawnOrbBurst(pt.x, pt.y, pick.orb.elem, true);
    }
  }

  function applyBoardHazard(type, addCount = 2, maxOnBoard = 3) {
    let existing = 0;
    const candidates = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (!orb) continue;
        if (type === "freeze" && orb.frozen) existing++;
        else if (type === "weathered" && orb.weathered) existing++;
        else if (!orb.frozen && !orb.weathered) candidates.push({ r, c, orb });
      }
    }
    const toAdd = Math.min(addCount, Math.max(0, maxOnBoard - existing));
    for (let i = 0; i < toAdd && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const pick = candidates.splice(idx, 1)[0];
      if (type === "freeze") pick.orb.frozen = true;
      if (type === "weathered") pick.orb.weathered = true;
      pick.orb.scale = 1.25;
      const pt = cellToShellXY(pick.c, pick.r);
      VFX.spawnOrbBurst(pt.x, pt.y, type === "freeze" ? "water" : "dark", false);
    }
  }

  function spawnPuzzlePattern() {
    const shape = PUZZLE_SHAPES[Math.floor(Math.random() * PUZZLE_SHAPES.length)];
    const maxR = Math.max(...shape.map((p) => p[0]));
    const maxC = Math.max(...shape.map((p) => p[1]));
    const baseR = Math.floor(Math.random() * (ROWS - maxR));
    const baseC = Math.floor(Math.random() * (COLS - maxC));
    state.puzzleCells = shape.map(([dr, dc]) => ({ r: baseR + dr, c: baseC + dc }));
  }

  function isPuzzleCurrentlyFilledSameColor() {
    if (!state.puzzleCells.length) return false;
    const first = board[state.puzzleCells[0].r]?.[state.puzzleCells[0].c];
    if (!first) return false;
    return state.puzzleCells.every(({ r, c }) => board[r]?.[c] && board[r][c].elem === first.elem);
  }

  function loadWave(idx) {
    state.waveIdx = idx;
    state.waveTurns = 0;
    clearBoardHazards();
    state.puzzleCells = [];

    const base = WAVE_DEFS[idx];
    const scale = state.endlessLevel > 0 ? Math.pow(1.45, state.endlessLevel) : 1;

    state.boss = {
      ...base,
      name: state.endlessLevel > 0 ? `${base.name} Lv.${state.endlessLevel + 1}` : base.name,
      maxHp: Math.round(base.hp * scale),
      hp: Math.round(base.hp * scale),
      atk: Math.round(base.atk * (1 + state.endlessLevel * 0.2)),
      maxCd: base.cd,
      cd: base.cd
    };

    const b = state.boss;
    el.bossName.textContent = b.name;
    el.bossElemChip.dataset.elem = b.elem;
    el.bossElemChip.textContent = GameArt.ELEMENTS[b.elem].name;
    el.bossAura.style.setProperty("--boss-aura-color", b.aura);
    el.bossAtkPreview.textContent = `⚔ 攻擊 ${fmt(b.atk)}`;

    el.bossTraits.innerHTML = "";
    b.traits.forEach((t) => {
      const span = document.createElement("span");
      span.className = "trait-tag";
      span.textContent = t;
      el.bossTraits.appendChild(span);
    });

    // Shield Rule Banner
    if (b.shield) {
      el.shieldBanner.hidden = false;
      el.shieldBanner.classList.remove("is-broken");
      el.shieldIcon.textContent = b.shield.icon;
      el.shieldText.textContent = b.shield.ruleText;
    } else {
      el.shieldBanner.hidden = true;
    }

    el.bossVisualWrap.classList.remove("is-defeated", "is-hit", "is-attacking");
    el.bossImg.src = b.img;
    el.bossImg.classList.remove("is-hidden");
    el.bossFallback.classList.remove("is-active");

    const eMeta = GameArt.ELEMENTS[b.elem];
    el.bossHpFill.style.background = `linear-gradient(90deg, ${eMeta.mid}, ${eMeta.rim})`;

    // Trigger opening stage gimmick
    if (b.shield?.type === "enhanced") {
      blessEnhancedOrbs(2);
    } else if (b.shield?.type === "puzzle" || b.shield?.type === "dualComboPuzzle") {
      spawnPuzzlePattern();
    }
    if (b.hazard) {
      applyBoardHazard(b.hazard, 2, 3);
    }

    updateBossUI(true);
    updateHudBadges();
  }

  function updateBossUI(instant = false) {
    const b = state.boss;
    if (!b) return;
    const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
    el.bossHpFill.style.width = `${pct}%`;
    if (instant) {
      el.bossHpTrail.style.transition = "none";
      el.bossHpTrail.style.width = `${pct}%`;
      requestAnimationFrame(() => { el.bossHpTrail.style.transition = ""; });
    } else {
      el.bossHpTrail.style.width = `${pct}%`;
    }
    el.bossHpText.textContent = `${fmt(Math.max(0, b.hp))} / ${fmt(b.maxHp)}`;
    el.bossCdValue.textContent = b.cd;
    el.bossCdBadge.classList.toggle("danger", b.cd <= 1);
  }

  function updatePlayerHpUI(instant = false) {
    const pct = Math.max(0, Math.min(100, (state.playerHp / state.playerMaxHp) * 100));
    el.playerHpFill.style.width = `${pct}%`;
    el.playerHpFill.classList.toggle("is-low", pct <= 30);
    if (instant) {
      el.playerHpTrail.style.transition = "none";
      el.playerHpTrail.style.width = `${pct}%`;
      requestAnimationFrame(() => { el.playerHpTrail.style.transition = ""; });
    } else {
      el.playerHpTrail.style.width = `${pct}%`;
    }
    el.playerHpText.textContent = `${fmt(Math.max(0, state.playerHp))} / ${fmt(state.playerMaxHp)}`;
  }

  function updateHudBadges() {
    const prefix = state.endlessLevel > 0 ? `無盡${state.endlessLevel} • ` : "";
    el.waveBadge.textContent = `${prefix}WAVE ${state.waveIdx + 1} / ${WAVE_DEFS.length} ▾`;
    el.turnBadge.textContent = `TURN ${state.turn}`;
  }

  function updateBuffsUI() {
    el.buffsBar.innerHTML = "";
    if (state.buffs.atkMult > 1) {
      const p = document.createElement("span");
      p.className = "buff-pill";
      p.textContent = `✨ 全隊攻擊 ×${state.buffs.atkMult.toFixed(1)}`;
      el.buffsBar.appendChild(p);
    }
    if (state.buffs.extraTimeMs > 0) {
      const p = document.createElement("span");
      p.className = "buff-pill";
      p.textContent = `⏱ 轉珠時間 +${(state.buffs.extraTimeMs / 1000).toFixed(1)}s`;
      el.buffsBar.appendChild(p);
    }
  }

  function resetTimerBar() {
    const totalSec = ((BASE_MOVE_MS + state.buffs.extraTimeMs) / 1000).toFixed(1);
    el.timerFill.style.transform = "scaleX(1)";
    el.timerFill.classList.remove("is-warning", "is-danger");
    el.timerText.textContent = `自由拖曳轉珠 • ${totalSec}s`;
  }

  function generateCleanBoard() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let elem;
        let guard = 0;
        do {
          elem = randOrb();
          guard++;
        } while (
          guard < 25 && (
            (c >= 2 && board[r][c - 1].elem === elem && board[r][c - 2].elem === elem) ||
            (r >= 2 && board[r - 1][c].elem === elem && board[r - 2][c].elem === elem)
          )
        );
        board[r][c] = createOrb(elem, false);
      }
    }
  }

  // ================= FREE-DRAG INPUT (PAD / TOS STYLE) =================
  function bindBoardInput() {
    const canvas = el.boardCanvas;

    function getLocalXY(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(boardW - 1, e.clientX - rect.left)),
        y: Math.max(0, Math.min(boardH - 1, e.clientY - rect.top))
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (phase !== "IDLE") return;
      if (e.button !== undefined && e.button !== 0) return;

      const { x, y } = getLocalXY(e);
      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS || !board[row][col]) return;

      const picked = board[row][col];

      // Frozen orb cannot be picked up directly!
      if (picked.frozen) {
        SoundFX.playPickup();
        VFX.addTrauma(0.18);
        const pt = cellToShellXY(col, row);
        VFX.spawnBoardPopup(pt.x, pt.y, "❄ 冰封中！請用別顆珠推開", "#8ceeff");
        return;
      }

      // Picking up a Weathered orb triggers immediate shock!
      if (picked.weathered) {
        triggerWeatheredShock(col, row, picked);
        return;
      }

      canvas.setPointerCapture(e.pointerId);
      phase = "DRAGGING";
      SoundFX.resetSwapPitch();
      SoundFX.playPickup();

      drag = {
        pointerId: e.pointerId,
        col,
        row,
        x,
        y,
        moved: false,
        startTime: 0,
        durationMs: BASE_MOVE_MS + state.buffs.extraTimeMs
      };
    });

    canvas.addEventListener("pointermove", (e) => {
      if (phase !== "DRAGGING" || !drag || e.pointerId !== drag.pointerId) return;
      const { x, y } = getLocalXY(e);
      drag.x = x;
      drag.y = y;

      const held = board[drag.row][drag.col];
      if (held) {
        const shellRect = el.shell.getBoundingClientRect();
        const boardRect = canvas.getBoundingClientRect();
        VFX.addDragTrail(
          boardRect.left - shellRect.left + x,
          boardRect.top - shellRect.top + y,
          held.elem
        );
      }

      const tc = Math.floor(x / cellSize);
      const tr = Math.floor(y / cellSize);
      if (tc === drag.col && tr === drag.row) return;

      let safety = 0;
      while (phase === "DRAGGING" && drag && (drag.col !== tc || drag.row !== tr) && safety < 12) {
        safety++;
        const dc = Math.sign(tc - drag.col);
        const dr = Math.sign(tr - drag.row);
        let nc = drag.col;
        let nr = drag.row;

        if (dc !== 0 && dr !== 0) {
          const centerX = (tc + 0.5) * cellSize;
          const centerY = (tr + 0.5) * cellSize;
          const dist = Math.hypot(x - centerX, y - centerY);
          if (Math.abs(tc - drag.col) === 1 && Math.abs(tr - drag.row) === 1 && dist < cellSize * 0.44) {
            nc = tc;
            nr = tr;
          } else {
            const dx = Math.abs(x - (drag.col + 0.5) * cellSize);
            const dy = Math.abs(y - (drag.row + 0.5) * cellSize);
            if (dx >= dy) nc += dc;
            else nr += dr;
          }
        } else {
          nc += dc;
          nr += dr;
        }

        if (nc === drag.col && nr === drag.row) break;
        const interrupted = performSwap(drag.col, drag.row, nc, nr);
        if (interrupted) break;
        drag.col = nc;
        drag.row = nr;
      }
    });

    const endDrag = (e) => {
      if (phase !== "DRAGGING" || !drag) return;
      if (e && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
      finishDrag();
    };

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  function triggerWeatheredShock(col, row, orb) {
    orb.weathered = false;
    const shockDmg = 1800;
    state.playerHp = Math.max(0, state.playerHp - shockDmg);
    updatePlayerHpUI();
    SoundFX.playEnemyAttack();
    VFX.addTrauma(0.65);
    const pt = cellToShellXY(col, row);
    VFX.spawnImpactExplosion(pt.x, pt.y, "dark", 22);
    VFX.spawnBoardPopup(pt.x, pt.y, `⚡ 風化觸電 -${fmt(shockDmg)}!`, "#ff70a6");
    spawnFloatNumber(`⚡ -${fmt(shockDmg)}`, "is-enemy-hit", 50, 74);

    if (state.playerHp <= 0) {
      drag = null;
      resetTimerBar();
      showGameOver(false);
    }
  }

  function performSwap(c1, r1, c2, r2) {
    const held = board[r1][c1];
    const other = board[r2][c2];

    // Touching a Weathered orb during drag deals shock damage and stops drag immediately!
    if (other && other.weathered) {
      if (!drag.moved) {
        drag.moved = true;
        drag.startTime = performance.now();
      }
      triggerWeatheredShock(c2, r2, other);
      if (phase !== "GAMEOVER") {
        finishDrag();
      }
      return true;
    }

    board[r2][c2] = held;
    board[r1][c1] = other;

    if (other) {
      other.ox = (c2 - c1) * cellSize;
      other.oy = (r2 - r1) * cellSize;
    }

    if (!drag.moved) {
      drag.moved = true;
      drag.startTime = performance.now();
    }
    SoundFX.playSwap();
    return false;
  }

  function finishDrag() {
    if (!drag) return;
    const wasMoved = drag.moved;
    drag = null;
    resetTimerBar();

    if (!wasMoved) {
      phase = "IDLE";
      return;
    }

    phase = "RESOLVING";
    resolveTurn();
  }

  // ================= MATCH DETECTION & SEQUENTIAL CASCADE =================
  function findMatchGroups() {
    const matched = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    for (let r = 0; r < ROWS; r++) {
      let run = 1;
      for (let c = 1; c <= COLS; c++) {
        const same = c < COLS && board[r][c] && board[r][c - 1] && board[r][c].elem === board[r][c - 1].elem;
        if (same) {
          run++;
        } else {
          if (run >= 3) {
            for (let k = c - run; k < c; k++) matched[r][k] = true;
          }
          run = 1;
        }
      }
    }

    for (let c = 0; c < COLS; c++) {
      let run = 1;
      for (let r = 1; r <= ROWS; r++) {
        const same = r < ROWS && board[r][c] && board[r - 1][c] && board[r][c].elem === board[r - 1][c].elem;
        if (same) {
          run++;
        } else {
          if (run >= 3) {
            for (let k = r - run; k < r; k++) matched[k][c] = true;
          }
          run = 1;
        }
      }
    }

    const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const groups = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!matched[r][c] || visited[r][c] || !board[r][c]) continue;
        const elem = board[r][c].elem;
        const cells = [];
        const queue = [[r, c]];
        visited[r][c] = true;
        let enhancedCount = 0;

        while (queue.length) {
          const [cr, cc] = queue.shift();
          cells.push({ r: cr, c: cc });
          if (board[cr][cc].enhanced) enhancedCount++;

          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (
              nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
              matched[nr][nc] && !visited[nr][nc] &&
              board[nr][nc] && board[nr][nc].elem === elem
            ) {
              visited[nr][nc] = true;
              queue.push([nr, nc]);
            }
          }
        }

        const avgC = cells.reduce((s, p) => s + p.c, 0) / cells.length;
        const avgR = cells.reduce((s, p) => s + p.r, 0) / cells.length;
        groups.push({ elem, cells, count: cells.length, enhancedCount, avgC, avgR });
      }
    }

    return groups;
  }

  function computeLeaderMultiplier(comboCount, matchedAttackElems) {
    let mult = 1.0;
    if (comboCount >= 6) mult *= 4.0;
    else if (comboCount >= 4) mult *= 2.5;
    if (matchedAttackElems.size >= 3) mult *= 1.5;
    return mult;
  }

  // Evaluate Special Shield outcome for this turn
  function evaluateShield(shield, metrics) {
    if (!shield) return { mult: 1.0, broken: true, banner: null, cls: "is-weak" };

    if (shield.type === "enhanced") {
      if (metrics.matchedEnhanced > 0) {
        return { mult: 1.0, broken: true, banner: "★ 強化盾擊破!", cls: "is-weak" };
      }
      return { mult: 0.15, broken: false, banner: "★ 未消強化珠・護盾減傷!", cls: "is-shield" };
    }

    if (shield.type === "multiElem") {
      if (metrics.matchedAttackElems.size >= shield.required) {
        return { mult: 1.0, broken: true, banner: `✦ ${shield.required} 屬同消破防!`, cls: "is-weak" };
      }
      return { mult: 0.15, broken: false, banner: `❄ 未達 ${shield.required} 屬・護盾減傷!`, cls: "is-shield" };
    }

    if (shield.type === "minCluster") {
      if (metrics.maxCluster >= shield.required) {
        return { mult: 1.0, broken: true, banner: `⛓ ${shield.required} 連珠破防!`, cls: "is-weak" };
      }
      return { mult: 0.15, broken: false, banner: `⛓ 未達單組 ${shield.required} 顆・護盾減傷!`, cls: "is-shield" };
    }

    if (shield.type === "puzzle") {
      if (metrics.puzzleSolved) {
        return { mult: 1.15, broken: true, banner: "🧩 拼圖盾完美擊破 ×1.15!", cls: "is-weak" };
      }
      return { mult: 0.15, broken: false, banner: "🧩 未完成拼圖框・護盾減傷!", cls: "is-shield" };
    }

    if (shield.type === "combo") {
      if (metrics.comboCount >= shield.required) {
        return { mult: 1.0, broken: true, banner: `✦ ${shield.required}C 護盾擊破!`, cls: "is-weak" };
      }
      return { mult: 0.15, broken: false, banner: `🛡 未達 ${shield.required}C・護盾減傷!`, cls: "is-shield" };
    }

    if (shield.type === "dualComboPuzzle") {
      const cOk = metrics.comboCount >= shield.requiredCombo;
      const pOk = metrics.puzzleSolved;
      if (cOk && pOk) {
        return { mult: 1.35, broken: true, banner: "✦ 終焉雙重神盾完全破防 ×1.35!!", cls: "is-weak" };
      }
      if (cOk || pOk) {
        return { mult: 0.75, broken: true, banner: cOk ? "⚡ 6C 達標・神盾裂解 (75%)" : "🧩 拼圖達標・神盾裂解 (75%)", cls: "is-normal" };
      }
      return { mult: 0.15, broken: false, banner: "✦ 未破終焉神盾・傷害劇減!", cls: "is-shield" };
    }

    return { mult: 1.0, broken: true, banner: null, cls: "is-normal" };
  }

  async function resolveTurn() {
    let comboCount = 0;
    let cascadeWave = 0;
    let matchedEnhanced = 0;
    let maxCluster = 0;
    let puzzleSolved = false;
    const elemPower = { fire: 0, water: 0, wood: 0, light: 0, dark: 0, heart: 0 };
    const matchedAttackElems = new Set();

    state.heroes.forEach((h) => { h.pendingDmg = 0; });
    updateTeamUI();

    while (true) {
      const groups = findMatchGroups();
      if (groups.length === 0) break;
      cascadeWave++;

      // Check Puzzle Shield completion on this wave!
      if (state.puzzleCells.length > 0 && !puzzleSolved) {
        for (const g of groups) {
          const cellKeySet = new Set(g.cells.map((p) => `${p.r},${p.c}`));
          if (state.puzzleCells.every((pc) => cellKeySet.has(`${pc.r},${pc.c}`))) {
            puzzleSolved = true;
            const pCenter = cellToShellXY(g.avgC, g.avgR);
            VFX.spawnBoardPopup(pCenter.x, pCenter.y - 26, "🧩 拼圖完成!!", "#6bffb3");
            break;
          }
        }
      }

      const pendingEnhances = [];

      for (const group of groups) {
        comboCount++;
        if (comboCount > state.stats.maxCombo) state.stats.maxCombo = comboCount;
        matchedEnhanced += group.enhancedCount;
        if (group.count > maxCluster) maxCluster = group.count;

        const sizeBonus = 1 + (group.count - 3) * 0.25;
        const enhBonus = 1 + group.enhancedCount * 0.25;
        elemPower[group.elem] += sizeBonus * enhBonus;
        if (group.elem !== "heart") matchedAttackElems.add(group.elem);

        for (const cell of group.cells) {
          const orb = board[cell.r][cell.c];
          if (orb) orb.popGlow = 1;
        }
        await sleep(75);

        const isBig = group.count >= 5 || group.enhancedCount > 0;
        SoundFX.playCombo(comboCount, isBig);

        const centerPt = cellToShellXY(group.avgC, group.avgR);
        const label = cascadeWave > 1 ? `天降 ${comboCount}C!` : `${comboCount} COMBO`;
        VFX.spawnBoardPopup(centerPt.x, centerPt.y, label, GameArt.ELEMENTS[group.elem].light);

        let targetPt;
        if (group.elem === "heart") {
          targetPt = elemCenterToShellXY(el.playerHpFill.parentElement);
        } else {
          const hIdx = state.heroes.findIndex((h) => h.elem === group.elem);
          const cardEl = el.teamGrid.children[hIdx];
          targetPt = cardEl ? elemCenterToShellXY(cardEl) : centerPt;
        }

        for (const cell of group.cells) {
          const pt = cellToShellXY(cell.c, cell.r);
          VFX.spawnOrbBurst(pt.x, pt.y, group.elem, isBig);
          board[cell.r][cell.c] = null;
        }

        if (group.count >= 5) {
          const anchor = group.cells[Math.floor(group.cells.length / 2)];
          pendingEnhances.push({ r: anchor.r, c: anchor.c, elem: group.elem });
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 22, "★ 強化珠誕生!", "#ffe991");
        }

        const comboScale = 1 + (comboCount - 1) * 0.25;
        const leaderMult = computeLeaderMultiplier(comboCount, matchedAttackElems);
        const totalMult = comboScale * leaderMult * state.buffs.atkMult;

        VFX.spawnHomingEnergy(centerPt.x, centerPt.y, targetPt.x, targetPt.y, group.elem, 4, () => {
          updatePendingHeroCharges(elemPower, totalMult);
        });

        showComboBanner(comboCount, totalMult, leaderMult);
        await sleep(Math.max(135, 220 - comboCount * 10));
      }

      for (const enh of pendingEnhances) {
        if (!board[enh.r][enh.c]) {
          const orb = createOrb(enh.elem, true);
          orb.scale = 0.2;
          board[enh.r][enh.c] = orb;
        }
      }

      applyGravityAndRefill();
      await sleep(270);
    }

    // Combat Phase
    if (comboCount > 0) {
      const comboScale = 1 + (comboCount - 1) * 0.25;
      const leaderMult = computeLeaderMultiplier(comboCount, matchedAttackElems);
      const totalMult = comboScale * leaderMult * state.buffs.atkMult;
      updatePendingHeroCharges(elemPower, totalMult);
      await sleep(220);

      // 1. Heal from Heart orbs
      if (elemPower.heart > 0) {
        const healAmt = Math.round(state.playerRcv * elemPower.heart * comboScale);
        state.playerHp = Math.min(state.playerMaxHp, state.playerHp + healAmt);
        SoundFX.playHeal();
        updatePlayerHpUI();
        spawnFloatNumber(`+${fmt(healAmt)} HP`, "is-heal", 50, 78);
        await sleep(220);
      }

      // 2. Evaluate Special Shield
      const shieldRes = evaluateShield(state.boss.shield, {
        comboCount,
        matchedEnhanced,
        maxCluster,
        puzzleSolved,
        matchedAttackElems
      });

      if (matchedAttackElems.size > 0 && shieldRes.banner) {
        spawnFloatNumber(shieldRes.banner, shieldRes.cls, 50, 25);
        el.shieldBanner.classList.toggle("is-broken", shieldRes.broken);
      }

      // 3. Hero Attacks against Boss
      const bossPt = elemCenterToShellXY(el.bossVisualWrap);
      for (let i = 0; i < state.heroes.length; i++) {
        const hero = state.heroes[i];
        if (hero.pendingDmg <= 0) continue;
        if (state.boss.hp <= 0) break;

        const cardEl = el.teamGrid.children[i];
        const heroPt = elemCenterToShellXY(cardEl);
        const affinity = getAffinity(hero.elem, state.boss.elem);
        const dmg = Math.max(1, Math.round(hero.pendingDmg * affinity * shieldRes.mult));

        cardEl.classList.add("is-attacking");
        const isWeak = (affinity > 1 || shieldRes.mult > 1) && shieldRes.broken;
        SoundFX.playAttack(hero.elem, isWeak);
        VFX.spawnAttackStrike(heroPt.x, heroPt.y, bossPt.x, bossPt.y, hero.elem, isWeak);

        await sleep(140);
        state.boss.hp = Math.max(0, state.boss.hp - dmg);
        state.stats.totalDamage += dmg;
        updateBossUI();

        el.bossVisualWrap.classList.add("is-hit");
        const cls = !shieldRes.broken ? "is-resist" : (isWeak ? "is-weak" : (affinity < 1 ? "is-resist" : "is-normal"));
        const tag = isWeak ? " WEAK!" : (affinity < 1 && shieldRes.broken ? " RESIST" : "");
        spawnFloatNumber(`${fmt(dmg)}${tag}`, cls, 38 + Math.random() * 24, 34 + Math.random() * 22);

        setTimeout(() => {
          cardEl.classList.remove("is-attacking");
          el.bossVisualWrap.classList.remove("is-hit");
        }, 190);

        await sleep(170);
      }

      state.heroes.forEach((h) => { h.pendingDmg = 0; });
      updateTeamUI();
      await sleep(220);
    }

    hideComboBanner();
    el.shieldBanner.classList.remove("is-broken");

    if (state.boss.hp <= 0) {
      await handleBossDefeated();
      return;
    }

    // Boss Turn Countdown & Attack
    state.boss.cd--;
    updateBossUI();

    if (state.boss.cd <= 0) {
      await executeBossAttack();
      if (state.playerHp <= 0) {
        showGameOver(false);
        return;
      }
      state.boss.cd = state.boss.maxCd;
      updateBossUI();
    }

    // Advance Turn & Refresh Stage Gimmicks
    state.turn++;
    state.waveTurns++;
    state.heroes.forEach((h) => { if (h.cd > 0) h.cd--; });
    state.buffs.atkMult = 1;
    state.buffs.extraTimeMs = 0;

    // Refresh stage-specific shield/hazards
    if (state.boss.hazard) {
      applyBoardHazard(state.boss.hazard, 1, 3);
    }
    if (state.boss.shield?.type === "enhanced") {
      // Ensure at least 1 enhanced orb exists on board so player is never soft-locked
      const hasEnh = board.some((row) => row.some((o) => o && o.enhanced));
      if (!hasEnh) blessEnhancedOrbs(1);
    }
    if ((state.boss.shield?.type === "puzzle" || state.boss.shield?.type === "dualComboPuzzle") && state.waveTurns % 2 === 0) {
      spawnPuzzlePattern();
    }

    updateTeamUI();
    updateBuffsUI();
    updateHudBadges();
    resetTimerBar();
    phase = "IDLE";
  }

  function updatePendingHeroCharges(elemPower, totalMult) {
    state.heroes.forEach((hero) => {
      const p = elemPower[hero.elem] || 0;
      hero.pendingDmg = p > 0 ? Math.round(hero.atk * p * totalMult) : 0;
    });
    updateTeamUI();
  }

  function applyGravityAndRefill() {
    for (let c = 0; c < COLS; c++) {
      let writeRow = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][c]) {
          if (writeRow !== r) {
            const orb = board[r][c];
            orb.oy = (r - writeRow) * cellSize;
            board[writeRow][c] = orb;
            board[r][c] = null;
          }
          writeRow--;
        }
      }
      let spawnOffset = 1;
      for (let r = writeRow; r >= 0; r--) {
        const orb = createOrb(randOrb(), false);
        orb.oy = -(writeRow + 1 + spawnOffset * 0.25) * cellSize;
        board[r][c] = orb;
        spawnOffset++;
      }
    }
  }

  async function executeBossAttack() {
    el.bossVisualWrap.classList.add("is-attacking");
    SoundFX.playEnemyAttack();
    VFX.addTrauma(0.75);
    VFX.triggerHitStop(60);

    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    const hpPt = elemCenterToShellXY(el.playerHpFill.parentElement);
    VFX.spawnImpactExplosion(hpPt.x, hpPt.y, state.boss.elem, 20);
    VFX.spawnAttackStrike(bossPt.x, bossPt.y, hpPt.x, hpPt.y, state.boss.elem, true);

    await sleep(160);
    state.playerHp = Math.max(0, state.playerHp - state.boss.atk);
    updatePlayerHpUI();
    spawnFloatNumber(`-${fmt(state.boss.atk)}`, "is-enemy-hit", 50, 76);

    await sleep(320);
    el.bossVisualWrap.classList.remove("is-attacking");
  }

  async function handleBossDefeated() {
    SoundFX.playVictory();
    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "light", 34);
    VFX.addTrauma(0.65);
    el.bossVisualWrap.classList.add("is-defeated");

    await sleep(850);

    if (state.waveIdx < WAVE_DEFS.length - 1) {
      state.turn++;
      state.heroes.forEach((h) => { if (h.cd > 0) h.cd--; });
      state.buffs.atkMult = 1;
      state.buffs.extraTimeMs = 0;
      loadWave(state.waveIdx + 1);
      updateTeamUI();
      updateBuffsUI();
      resetTimerBar();
      phase = "IDLE";
    } else {
      showGameOver(true);
    }
  }

  // ================= ACTIVE SKILLS =================
  function onHeroCardClick(idx) {
    if (phase !== "IDLE") return;
    selectedSkillHeroIdx = idx;
    const hero = state.heroes[idx];

    el.skillDrawerElem.dataset.elem = hero.elem;
    el.skillDrawerElem.textContent = GameArt.ELEMENTS[hero.elem].name;
    el.skillDrawerName.textContent = hero.skillName;
    el.skillDrawerHero.textContent = hero.name;
    el.skillDrawerDesc.textContent = hero.skillDesc;
    el.skillDrawerImg.src = hero.img;
    el.skillDrawerImg.style.display = "block";

    const ready = hero.cd <= 0;
    el.skillDrawerCd.textContent = ready ? "READY" : `冷卻中 (CD ${hero.cd})`;
    el.btnSkillCast.disabled = !ready;
    el.btnSkillCast.textContent = ready ? "發動技能" : `尚需 ${hero.cd} 回合`;
    el.skillDrawer.hidden = false;
  }

  async function castSelectedSkill() {
    if (selectedSkillHeroIdx < 0 || phase !== "IDLE") return;
    const hero = state.heroes[selectedSkillHeroIdx];
    if (hero.cd > 0) return;

    el.skillDrawer.hidden = true;
    phase = "RESOLVING";
    hero.cd = hero.maxCd;
    updateTeamUI();

    SoundFX.playSkill();
    el.cutinHeroName.textContent = hero.name;
    el.cutinSkillName.textContent = hero.skillName;
    el.cutinBand.style.setProperty("--cutin-color", GameArt.ELEMENTS[hero.elem].glow);
    el.cutinPortrait.src = hero.img;
    el.cutinPortrait.style.display = "block";
    el.skillCutin.hidden = false;
    await sleep(950);
    el.skillCutin.hidden = true;

    const bossPt = elemCenterToShellXY(el.bossVisualWrap);

    if (hero.id === "fire") {
      convertBoardOrbs("water", "fire", true, true);
      const skillDmg = Math.round(4800 * getAffinity("fire", state.boss.elem));
      state.boss.hp = Math.max(0, state.boss.hp - skillDmg);
      state.stats.totalDamage += skillDmg;
      VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "fire", 26);
      VFX.addTrauma(0.5);
      el.bossVisualWrap.classList.add("is-hit");
      spawnFloatNumber(`龍焰爆發 ${fmt(skillDmg)}!`, "is-weak", 50, 38);
      updateBossUI();
      setTimeout(() => el.bossVisualWrap.classList.remove("is-hit"), 220);
    } else if (hero.id === "water") {
      convertBoardOrbs("wood", "heart", true, true);
      clearBoardHazards();
      const heal = Math.round(state.playerMaxHp * 0.45);
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      SoundFX.playHeal();
      updatePlayerHpUI();
      spawnFloatNumber(`+${fmt(heal)} HP & 淨化!`, "is-heal", 50, 74);
    } else if (hero.id === "wood") {
      state.boss.cd += 2;
      state.buffs.extraTimeMs += 4000;
      updateBossUI();
      updateBuffsUI();
      resetTimerBar();
      spawnFloatNumber("敵人延遲 +2 CD!", "is-shield", 50, 34);
    } else if (hero.id === "light") {
      state.buffs.atkMult = 2.0;
      convertBoardOrbs("dark", "light", true, true);
      updateBuffsUI();
      spawnFloatNumber("全隊攻擊 ×2.0!", "is-weak", 50, 36);
    } else if (hero.id === "dark") {
      const pool = ["fire", "water", "wood", "light", "dark", "heart"];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const elem = pool[(r * 2 + Math.floor(c / 3) + Math.floor(Math.random() * 2)) % pool.length];
          const orb = createOrb(elem, Math.random() < 0.35);
          orb.scale = 0.25;
          board[r][c] = orb;
          const pt = cellToShellXY(c, r);
          VFX.spawnOrbBurst(pt.x, pt.y, elem, false);
        }
      }
      const gravDmg = Math.max(1, Math.round(state.boss.hp * 0.15));
      state.boss.hp = Math.max(0, state.boss.hp - gravDmg);
      state.stats.totalDamage += gravDmg;
      VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "dark", 28);
      VFX.addTrauma(0.55);
      updateBossUI();
      spawnFloatNumber(`虛空重力 -${fmt(gravDmg)}!`, "is-weak", 50, 38);
    }

    await sleep(320);
    if (state.boss.hp <= 0) {
      await handleBossDefeated();
    } else {
      phase = "IDLE";
    }
  }

  function convertBoardOrbs(fromElem, toElem, makeEnhanced = false, cleanseHazards = false) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (orb && orb.elem === fromElem) {
          orb.elem = toElem;
          if (makeEnhanced) orb.enhanced = true;
          if (cleanseHazards) {
            orb.frozen = false;
            orb.weathered = false;
          }
          orb.scale = 1.32;
          const pt = cellToShellXY(c, r);
          VFX.spawnOrbBurst(pt.x, pt.y, toElem, makeEnhanced);
        }
      }
    }
  }

  // ================= UI CALLOUTS & MODALS =================
  function showComboBanner(combo, totalMult, leaderMult) {
    el.comboNum.textContent = combo;
    const leaderNote = leaderMult > 1 ? ` (隊長技 ×${leaderMult.toFixed(2)})` : "";
    el.comboMultText.textContent = `ATK ×${totalMult.toFixed(2)}${leaderNote}`;
    el.comboBanner.classList.add("is-visible");
    el.comboBanner.classList.remove("is-pop");
    void el.comboBanner.offsetWidth;
    el.comboBanner.classList.add("is-pop");
  }

  function hideComboBanner() {
    el.comboBanner.classList.remove("is-visible", "is-pop");
  }

  function spawnFloatNumber(text, cls, leftPct, topPct) {
    const div = document.createElement("div");
    div.className = `float-num ${cls}`;
    div.textContent = text;
    div.style.left = `${leftPct}%`;
    div.style.top = `${topPct}%`;
    el.floatLayer.appendChild(div);
    setTimeout(() => div.remove(), 1150);
  }

  function showGameOver(isVictory) {
    phase = "GAMEOVER";
    if (!isVictory) SoundFX.playDefeat();

    let rank = "B";
    if (isVictory) {
      if (state.stats.maxCombo >= 7 && state.turn <= 24) rank = "S";
      else if (state.stats.maxCombo >= 5) rank = "A";
    } else {
      rank = "C";
    }

    el.resultRank.textContent = rank;
    el.resultTitle.textContent = isVictory ? "神域制霸！" : "星輝黯淡…";
    el.resultSubtitle.textContent = isVictory
      ? `你以精湛轉珠技藝擊破六大特殊盾，征服 ${state.boss.name}！`
      : `倒在 ${state.boss.name} 的神威之下，善用隊伍技能再戰吧！`;
    el.statMaxCombo.textContent = `${state.stats.maxCombo} C`;
    el.statTotalDmg.textContent = fmt(state.stats.totalDamage);
    el.statTurns.textContent = `${state.turn} 回合`;
    el.btnEndless.hidden = !isVictory;
    el.resultModal.hidden = false;
  }

  function bindUIEvents() {
    el.btnStartGame.addEventListener("click", () => {
      el.titleModal.hidden = true;
      setupNewRun(false, selectedStartWave);
      SoundFX.playSkill();
    });

    el.waveBadge.addEventListener("click", () => {
      if (phase === "IDLE") {
        el.stageModal.hidden = false;
      }
    });
    el.btnCloseStageModal.addEventListener("click", () => {
      el.stageModal.hidden = true;
    });

    el.btnSound.addEventListener("click", () => {
      const on = SoundFX.setEnabled(!SoundFX.isEnabled());
      el.btnSound.textContent = on ? "🔊" : "🔇";
      el.btnSound.classList.toggle("is-off", !on);
    });

    el.btnReduceFx.addEventListener("click", () => {
      const reduced = VFX.setReducedFx(!VFX.isReducedFx());
      el.btnReduceFx.classList.toggle("is-off", reduced);
      el.btnReduceFx.title = reduced ? "已減弱震動與特效（點擊恢復）" : "減弱震動特效";
    });

    el.btnHelp.addEventListener("click", () => {
      el.helpModal.hidden = false;
    });
    el.btnCloseHelp.addEventListener("click", () => {
      el.helpModal.hidden = true;
    });

    el.btnSkillCancel.addEventListener("click", () => {
      el.skillDrawer.hidden = true;
    });
    el.skillDrawer.addEventListener("click", (e) => {
      if (e.target === el.skillDrawer) el.skillDrawer.hidden = true;
    });
    el.btnSkillCast.addEventListener("click", castSelectedSkill);

    el.btnRestart.addEventListener("click", () => setupNewRun(false, 0));
    el.btnEndless.addEventListener("click", () => setupNewRun(true, 0));
  }

  // ================= 60FPS BOARD RENDER LOOP =================
  let lastFrame = performance.now();

  function renderBoardLoop(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    if (phase === "DRAGGING" && drag && drag.moved) {
      const elapsed = now - drag.startTime;
      const remain = Math.max(0, drag.durationMs - elapsed);
      const ratio = remain / drag.durationMs;

      el.timerFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      el.timerFill.classList.toggle("is-warning", ratio <= 0.45 && ratio > 0.22);
      el.timerFill.classList.toggle("is-danger", ratio <= 0.22);
      el.timerText.textContent = `剩餘時間 • ${(remain / 1000).toFixed(1)}s`;

      if (remain <= 0) {
        finishDrag();
      }
    }

    const lerp = 1 - Math.exp(-18 * dt);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (!orb) continue;
        orb.ox *= (1 - lerp);
        orb.oy *= (1 - lerp);
        if (Math.abs(orb.ox) < 0.25) orb.ox = 0;
        if (Math.abs(orb.oy) < 0.25) orb.oy = 0;
        orb.scale += (1 - orb.scale) * lerp;
        if (orb.popGlow > 0) orb.popGlow = Math.max(0, orb.popGlow - dt * 5);
      }
    }

    drawBoard(now);
    requestAnimationFrame(renderBoardLoop);
  }

  function drawPuzzleOverlay(now) {
    if (!state.puzzleCells.length) return;
    const filled = isPuzzleCurrentlyFilledSameColor();
    const pulse = 0.65 + 0.35 * Math.sin(now * 0.008);
    const cellSet = new Set(state.puzzleCells.map((p) => `${p.r},${p.c}`));

    bCtx.save();
    for (const { r, c } of state.puzzleCells) {
      const x = c * cellSize;
      const y = r * cellSize;

      // Glowing tile tint inside puzzle area
      bCtx.fillStyle = filled
        ? `rgba(82, 255, 168, ${0.18 + 0.1 * pulse})`
        : `rgba(255, 212, 82, ${0.14 + 0.08 * pulse})`;
      bCtx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

      // Draw outer contour edges of the puzzle region
      bCtx.strokeStyle = filled ? "#6effb6" : "#ffe078";
      bCtx.lineWidth = 3.2;
      bCtx.shadowColor = filled ? "#34e88a" : "#ffb824";
      bCtx.shadowBlur = 10;

      bCtx.beginPath();
      if (!cellSet.has(`${r - 1},${c}`)) { bCtx.moveTo(x + 2, y + 2); bCtx.lineTo(x + cellSize - 2, y + 2); }
      if (!cellSet.has(`${r + 1},${c}`)) { bCtx.moveTo(x + 2, y + cellSize - 2); bCtx.lineTo(x + cellSize - 2, y + cellSize - 2); }
      if (!cellSet.has(`${r},${c - 1}`)) { bCtx.moveTo(x + 2, y + 2); bCtx.lineTo(x + 2, y + cellSize - 2); }
      if (!cellSet.has(`${r},${c + 1}`)) { bCtx.moveTo(x + cellSize - 2, y + 2); bCtx.lineTo(x + cellSize - 2, y + cellSize - 2); }
      bCtx.stroke();
    }
    bCtx.restore();
  }

  function drawOrbHazards(orb, drawSize, now) {
    // Frozen Frost Crystal Overlay
    if (orb.frozen) {
      const r = drawSize * 0.45;
      bCtx.save();
      bCtx.fillStyle = "rgba(130, 232, 255, 0.28)";
      bCtx.strokeStyle = "#b8f6ff";
      bCtx.lineWidth = 2.4;
      bCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) bCtx.moveTo(px, py);
        else bCtx.lineTo(px, py);
      }
      bCtx.closePath();
      bCtx.fill();
      bCtx.stroke();

      // Inner ice cross glint
      bCtx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.moveTo(-r * 0.45, -r * 0.45);
      bCtx.lineTo(r * 0.45, r * 0.45);
      bCtx.moveTo(r * 0.45, -r * 0.45);
      bCtx.lineTo(-r * 0.45, r * 0.45);
      bCtx.stroke();
      bCtx.restore();
    }

    // Weathered Lightning Hazard Overlay
    if (orb.weathered) {
      const r = drawSize * 0.46;
      const flicker = 0.55 + 0.45 * Math.sin(now * 0.02 + orb.id * 3);
      bCtx.save();
      bCtx.strokeStyle = `rgba(255, 76, 178, ${flicker})`;
      bCtx.shadowColor = "#c832ff";
      bCtx.shadowBlur = 12;
      bCtx.lineWidth = 2.6;
      bCtx.beginPath();
      bCtx.arc(0, 0, r, 0, Math.PI * 2);
      bCtx.stroke();

      // Jagged electric bolt across orb
      bCtx.strokeStyle = "#ffe6ff";
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(-r * 0.55, -r * 0.35);
      bCtx.lineTo(-r * 0.1, -r * 0.05);
      bCtx.lineTo(-r * 0.25, r * 0.1);
      bCtx.lineTo(r * 0.5, r * 0.42);
      bCtx.stroke();
      bCtx.restore();
    }
  }

  function drawBoard(now) {
    bCtx.clearRect(0, 0, boardW, boardH);

    // 1. Carved Runic Checkerboard Tiles
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const isAlt = (r + c) % 2 === 0;
        bCtx.fillStyle = isAlt ? "#121831" : "#0b1022";
        bCtx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        bCtx.strokeStyle = "rgba(216, 169, 71, 0.08)";
        bCtx.lineWidth = 1;
        bCtx.strokeRect(c * cellSize + 0.5, r * cellSize + 0.5, cellSize - 1, cellSize - 1);
      }
    }

    // 1.5 Puzzle Shield Golden Frame (underneath orbs)
    drawPuzzleOverlay(now);

    if (phase === "DRAGGING" && drag) {
      bCtx.save();
      bCtx.fillStyle = "rgba(255, 224, 130, 0.14)";
      bCtx.fillRect(drag.col * cellSize, drag.row * cellSize, cellSize, cellSize);
      bCtx.strokeStyle = "rgba(255, 230, 155, 0.65)";
      bCtx.lineWidth = 2;
      bCtx.strokeRect(drag.col * cellSize + 1, drag.row * cellSize + 1, cellSize - 2, cellSize - 2);
      bCtx.restore();
    }

    const spritePx = 128;
    const drawSize = cellSize * 0.96;

    // 2. Render resting / sliding / falling orbs
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (phase === "DRAGGING" && drag && drag.col === c && drag.row === r) continue;
        const orb = board[r][c];
        if (!orb) continue;

        const cx = (c + 0.5) * cellSize + orb.ox;
        const cy = (r + 0.5) * cellSize + orb.oy;
        const sprite = GameArt.getOrbSprite(orb.elem, orb.enhanced, spritePx);
        const s = drawSize * orb.scale;

        bCtx.save();
        bCtx.translate(cx, cy);
        if (orb.popGlow > 0) {
          bCtx.shadowColor = "#ffffff";
          bCtx.shadowBlur = 18 * orb.popGlow;
          const pulse = 1 + orb.popGlow * 0.14;
          bCtx.scale(pulse, pulse);
        }
        bCtx.drawImage(sprite, -s * 0.5, -s * 0.5, s, s);

        if (orb.enhanced) {
          const twinkle = 0.45 + 0.55 * Math.sin(now * 0.007 + orb.id);
          bCtx.globalAlpha = twinkle * 0.6;
          bCtx.strokeStyle = "#fff5bf";
          bCtx.lineWidth = 2;
          bCtx.beginPath();
          bCtx.arc(0, 0, drawSize * 0.43, 0, Math.PI * 2);
          bCtx.stroke();
          bCtx.globalAlpha = 1;
        }

        drawOrbHazards(orb, drawSize, now);
        bCtx.restore();
      }
    }

    // 3. Render held dragged orb floating above board
    if (phase === "DRAGGING" && drag) {
      const held = board[drag.row][drag.col];
      if (held) {
        const sprite = GameArt.getOrbSprite(held.elem, held.enhanced, spritePx);
        const s = drawSize * 1.18;
        bCtx.save();
        bCtx.translate(drag.x, drag.y);

        bCtx.fillStyle = "rgba(0, 0, 0, 0.42)";
        bCtx.beginPath();
        bCtx.arc(4, 10, s * 0.42, 0, Math.PI * 2);
        bCtx.fill();

        bCtx.strokeStyle = "#ffe999";
        bCtx.lineWidth = 2.5;
        bCtx.shadowColor = GameArt.ELEMENTS[held.elem].color;
        bCtx.shadowBlur = 18;
        bCtx.beginPath();
        bCtx.arc(0, 0, s * 0.46, 0, Math.PI * 2);
        bCtx.stroke();

        bCtx.drawImage(sprite, -s * 0.5, -s * 0.5, s, s);
        bCtx.restore();
      }
    }
  }

  window.addEventListener("DOMContentLoaded", initApp);
})();
