// Core Puzzle & Dragons / Tower of Saviors Style Engine (v2.1 Gacha & Team Builder)
// 6x5 Free-Drag Orb Board + 10-Stage Boss Gauntlet + 8 Special Shields
// + Astral Gacha Summoning (SR/SSR/UR + Pity + Limit Break) + Free 5-Slot Team & 10 Leader Skills

(() => {
  const COLS = 6;
  const ROWS = 5;
  const ORB_TYPES = ["fire", "water", "wood", "light", "dark", "heart"];
  const BASE_MOVE_MS = 6500;
  const SAVE_KEY = "astral_realm_orb_save_v2";
  const SINGLE_COST = 150;
  const TEN_COST = 1350;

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

  function getElemWeaknessText(bossElem) {
    const map = {
      fire:  { short: "弱點：水 1.5×", full: "被「水屬」剋制（傷害 1.5×）；對「木屬」具備抗性（傷害 0.65×）。" },
      water: { short: "弱點：木 1.5×", full: "被「木屬」剋制（傷害 1.5×）；對「火屬」具備抗性（傷害 0.65×）。" },
      wood:  { short: "弱點：火 1.5×", full: "被「火屬」剋制（傷害 1.5×）；對「水屬」具備抗性（傷害 0.65×）。" },
      light: { short: "弱點：暗 1.5×", full: "光暗互剋！被「暗屬」剋制（傷害 1.5×），無抗性弱點。" },
      dark:  { short: "弱點：光 1.5×", full: "光暗互剋！被「光屬」剋制（傷害 1.5×），無抗性弱點。" }
    };
    return map[bossElem] || { short: "無弱點", full: "無特殊屬性相剋。" };
  }

  // 10 Collectible Heroes: 5 Starter SR + 3 Limited SSR + 2 Mythic UR
  const HERO_CATALOG = [
    // --- 5 Starter SR Heroes ---
    {
      id: "fire",
      rarity: "SR",
      starter: true,
      elem: "fire",
      names: { 5: "熾焰龍騎士・伊格納", 6: "熾焰龍王・伊格納", 7: "熾焰龍帝・伊格納【神化】" },
      img: "assets/hero-fire.jpg",
      evoImg: "assets/hero-fire-evo.jpg",
      baseAtk: 1680,
      baseCd: 5,
      leaderName: "星輝共鳴",
      leaderDesc: "4 Combo 全隊 ×2.5、6 Combo ×4.0，同時消 3 種攻擊屬性再 ×1.5。",
      skillName: "龍焰轉換",
      getSkillDesc: (evo) => `水珠轉火強化珠並解異常，造成 ${evo === 7 ? "11,000" : evo === 6 ? "7,500" : "4,800"} 火屬性爆發傷害！`
    },
    {
      id: "water",
      rarity: "SR",
      starter: true,
      elem: "water",
      names: { 5: "蒼海冰翼聖女・賽蓮", 6: "蒼海星導女皇・賽蓮", 7: "蒼海星皇・賽蓮【神化】" },
      img: "assets/hero-water.jpg",
      evoImg: "assets/hero-water-evo.jpg",
      baseAtk: 1580,
      baseCd: 5,
      leaderName: "星潮守護",
      leaderDesc: "全隊攻擊 ×2.2，消除心珠時全隊攻擊再 ×1.6 且回復力大幅提升！",
      skillName: "星潮治癒",
      getSkillDesc: (evo) => `木珠轉心強化珠、淨化全盤面冰封／風化，並回復 ${evo === 7 ? "80%" : evo === 6 ? "60%" : "45%"} 最大生命！`
    },
    {
      id: "wood",
      rarity: "SR",
      starter: true,
      elem: "wood",
      names: { 5: "翠嵐精靈・希爾芙", 6: "翠嵐聖賢・希爾芙", 7: "翠嵐時空神・希爾芙【神化】" },
      img: "assets/hero-wood.jpg",
      evoImg: "assets/hero-wood-evo.jpg",
      baseAtk: 1620,
      baseCd: 6,
      leaderName: "風之加護",
      leaderDesc: "轉珠時間永久 +1.5 秒；達成 5 Combo 全隊攻擊 ×3.6！",
      skillName: "時空凝滯",
      getSkillDesc: (evo) => `敵人延遲 +${evo === 7 ? 3 : 2} 回合，本回合轉珠時間延長 +${evo === 7 ? "6.0" : evo === 6 ? "5.0" : "4.0"} 秒！`
    },
    {
      id: "light",
      rarity: "SR",
      starter: true,
      elem: "light",
      names: { 5: "聖光熾天使・奧蘿拉", 6: "聖光大天使・奧蘿拉", 7: "聖光創世神・奧蘿拉【神化】" },
      img: "assets/hero-light.jpg",
      evoImg: "assets/hero-light-evo.jpg",
      baseAtk: 1740,
      baseCd: 6,
      leaderName: "聖光審判",
      leaderDesc: "光屬攻擊 ×3.8，其他屬性 ×2.2；消除 4 Combo 再 ×1.3！",
      skillName: "聖輝增幅",
      getSkillDesc: (evo) => `本回合全隊攻擊力 ×${evo === 7 ? "2.6" : evo === 6 ? "2.3" : "2.0"}，並將暗珠轉為光強化珠！`
    },
    {
      id: "dark",
      rarity: "SR",
      starter: true,
      elem: "dark",
      names: { 5: "幽影蝕月・諾克斯", 6: "幽影星君・諾克斯", 7: "幽影終焉帝・諾克斯【神化】" },
      img: "assets/hero-dark.jpg",
      evoImg: "assets/hero-dark-evo.jpg",
      baseAtk: 1800,
      baseCd: 7,
      leaderName: "蝕月連擊",
      leaderDesc: "暗屬攻擊 ×3.5，達成 6 Combo 全隊再 ×1.6！",
      skillName: "虛空裂界",
      getSkillDesc: (evo) => `淨化異常並重鑄高連鎖神域盤面，同時削減敵人 ${evo === 7 ? "22%" : evo === 6 ? "18%" : "15%"} 當前生命！`
    },

    // --- 3 Limited SSR Summon Heroes ---
    {
      id: "phoenix",
      rarity: "SSR",
      starter: false,
      elem: "fire",
      names: { 5: "鳳凰聖女・菲尼克斯", 6: "炎鳳女帝・菲尼克斯", 7: "不死聖鳳・菲尼克斯【神化】" },
      img: "assets/hero-phoenix.jpg",
      evoImg: "assets/hero-phoenix.jpg",
      baseAtk: 2150,
      baseCd: 5,
      leaderName: "不死炎羽",
      leaderDesc: "火／光屬攻擊 ×3.8（其餘 ×2.4）；每場戰鬥致命傷時「根性復活」1 次（保留 1 HP）！",
      skillName: "涅槃烈焰",
      getSkillDesc: (evo) => `淨化異常並將全盤面重鑄為「火・光・心」三色強化珠，回復 ${evo === 7 ? "50%" : "30%"} HP！`
    },
    {
      id: "samurai",
      rarity: "SSR",
      starter: false,
      elem: "water",
      names: { 5: "滄瀾劍豪・瀨戶", 6: "滄龍劍聖・瀨戶", 7: "無雙海神・瀨戶【神化】" },
      img: "assets/hero-samurai.jpg",
      evoImg: "assets/hero-samurai.jpg",
      baseAtk: 2200,
      baseCd: 5,
      leaderName: "流水無雙",
      leaderDesc: "轉珠時間永久 +2.5 秒！達成 5 Combo 全隊攻擊 ×4.5（新手與拼圖盾最強隊長）！",
      skillName: "蒼龍一閃",
      getSkillDesc: (evo) => `火珠轉水強化珠，且本回合全隊攻擊 ×${evo === 7 ? "2.4" : "2.0"}、直接斬擊敵人 8,000 水傷！`
    },
    {
      id: "emerald",
      rarity: "SSR",
      starter: false,
      elem: "wood",
      names: { 5: "翡翠龍姬・艾莉絲", 6: "翡翠龍后・艾莉絲", 7: "森羅龍神・艾莉絲【神化】" },
      img: "assets/hero-emerald-dragon.jpg",
      evoImg: "assets/hero-emerald-dragon.jpg",
      baseAtk: 2180,
      baseCd: 5,
      leaderName: "森羅萬象",
      leaderDesc: "單組消除 ≥5 顆同色珠時全隊攻擊 ×4.8（五連珠盾神隊長），平時 ×2.4！",
      skillName: "翡翠龍息",
      getSkillDesc: (evo) => `暗珠轉木強化珠，並對敵人造成 ${evo === 7 ? "14,000" : "9,500"} 木屬性貫穿龍息傷害！`
    },

    // --- 2 Mythic UR Summon Heroes ---
    {
      id: "celestial",
      rarity: "UR",
      starter: false,
      elem: "light",
      names: { 5: "星穹聖女・露米娜", 6: "星穹神后・露米娜", 7: "創世星神・露米娜【神化】" },
      img: "assets/hero-celestial.jpg",
      evoImg: "assets/hero-celestial.jpg",
      baseAtk: 2550,
      baseCd: 6,
      leaderName: "星穹創世",
      leaderDesc: "全隊攻擊 ×3.0，達 6 Combo 再 ×2.0（最高 ×6.0），且每回合自動回復 15% 最大生命！",
      skillName: "創世星輝",
      getSkillDesc: (evo) => `【破盾神技】本回合直接無視敵人一切特殊護盾！並將全盤面化為強化珠、全隊攻擊 ×${evo === 7 ? "2.2" : "1.8"}！`
    },
    {
      id: "lucifer",
      rarity: "UR",
      starter: false,
      elem: "dark",
      names: { 5: "終焉魔導・路西法", 6: "墮天魔帝・路西法", 7: "深淵主宰・路西法【神化】" },
      img: "assets/hero-lucifer.jpg",
      evoImg: "assets/hero-lucifer.jpg",
      baseAtk: 2620,
      baseCd: 6,
      leaderName: "深淵霸主",
      leaderDesc: "暗／火屬攻擊 ×4.5（其餘 ×2.8），同時消 3 種攻擊屬性再 ×1.5（最高 ×6.75）！",
      skillName: "墜天審判",
      getSkillDesc: (evo) => `直接削減敵人 ${evo === 7 ? "28%" : "22%"} 當前生命，將光珠與心珠轉化為暗強化珠並淨化異常！`
    }
  ];

  const HERO_BY_ID = Object.fromEntries(HERO_CATALOG.map((h) => [h.id, h]));

  // 3 Equippable Astral Dragon Crafts (星輝龍刻)
  const DRAGON_CRAFTS = [
    { id: "eternal", name: "✨ 終焉龍核", short: "✨ 終焉龍核", desc: "計分 +20%，輕鬆達 T3 無視護盾", scoreMult: 1.2, atkBonus: 0, healBonus: 0, rowElem: null },
    { id: "crimson", name: "🔥 烈焰龍紋", short: "🔥 烈焰龍紋", desc: "增傷 +0.4×，底排轉火強化珠", scoreMult: 1.0, atkBonus: 0.4, healBonus: 0, rowElem: "fire" },
    { id: "astral",  name: "💧 星潮龍印", short: "💧 星潮龍印", desc: "回復 +25%，淨化並底排轉心珠", scoreMult: 1.0, atkBonus: 0, healBonus: 0.25, rowElem: "heart" }
  ];
  const DC_BY_ID = Object.fromEntries(DRAGON_CRAFTS.map((d) => [d.id, d]));

  // 10-Stage Boss Gauntlet across 3 Chapters
  const WAVE_DEFS = [
    {
      chapter: "第一章・元素試煉", code: "1-1", name: "炎獄魔狼・芬里爾", elem: "fire",
      img: "assets/boss-fire.jpg", fallbackImg: "assets/boss-fire.jpg", aura: "rgba(255, 78, 58, 0.42)",
      hp: 22000, atk: 3900, cd: 2, reward: { crystals: 140, evoStones: 0 },
      shield: { type: "enhanced", shortLabel: "★ 強化盾", icon: "★", ruleText: "強化盾：本回合須消除至少 1 顆「星輝強化珠」才可破防！", tip: "優先將場上帶金星的強化珠排入 3 連消除；亦可一次消 5 顆製造強化珠！" },
      hazard: null, traits: ["★ 強化珠盾"]
    },
    {
      chapter: "第一章・元素試煉", code: "1-2", name: "極寒蒼狼・史庫爾", elem: "water",
      img: "assets/boss-water.jpg", fallbackImg: "assets/boss-water.jpg", aura: "rgba(44, 184, 255, 0.46)",
      hp: 32000, atk: 4500, cd: 3, reward: { crystals: 180, evoStones: 0 },
      shield: { type: "multiElem", required: 3, shortLabel: "❄ 冰封三屬盾", icon: "❄", ruleText: "三屬盾＋冰封：同時消除 3 種以上攻擊屬性破防（冰封珠不可起手但可推開）！", tip: "改抓旁邊正常珠「推過」冰封珠來換位。同時消到 3 種攻擊屬性即可破防！" },
      hazard: "freeze", traits: ["💧🔥🍃 三屬盾", "❄ 冰封符石"]
    },
    {
      chapter: "第一章・元素試煉", code: "1-3", name: "翠嵐森獄獸・伊格德拉", elem: "wood",
      img: "assets/boss-wood.jpg", fallbackImg: "assets/boss-wood.jpg", aura: "rgba(52, 211, 107, 0.44)",
      hp: 42000, atk: 5000, cd: 2, reward: { crystals: 230, evoStones: 1 },
      shield: { type: "minCluster", required: 5, shortLabel: "⛓ 五連珠盾", icon: "⛓", ruleText: "五連珠盾：單組消除 5 顆以上同色珠（5連／L／T／十字）才可破防！", tip: "火屬「龍焰轉換」或 SSR 翡翠龍姬隊長技可輕鬆打出超暴力五連爆發！" },
      hazard: null, traits: ["⛓ 單組 5+ 連珠盾"]
    },
    {
      chapter: "第二章・聖殿審判", code: "2-1", name: "熾日審判者・索拉里斯", elem: "light",
      img: "assets/boss-light.jpg", fallbackImg: "assets/boss-light.jpg", aura: "rgba(255, 213, 74, 0.48)",
      hp: 52000, atk: 5400, cd: 2, reward: { crystals: 270, evoStones: 0 },
      shield: { type: "puzzle", shortLabel: "🧩 神域拼圖盾", icon: "🧩", ruleText: "拼圖盾：以同色符石填滿盤面「金色拼圖框」並消除，破防且 1.15× 暴擊！", tip: "填滿同色時金框會亮起「翠綠星輝」！推薦帶 SSR 滄瀾劍豪隊長（+2.5s 轉珠）穩穩拼！" },
      hazard: null, traits: ["🧩 4格拼圖盾"]
    },
    {
      chapter: "第二章・聖殿審判", code: "2-2", name: "噬魂魔神・維克托", elem: "dark",
      img: "assets/boss-dark.jpg", fallbackImg: "assets/boss-dark.jpg", aura: "rgba(179, 92, 255, 0.45)",
      hp: 62000, atk: 5700, cd: 2, reward: { crystals: 310, evoStones: 1 },
      shield: { type: "combo", required: 5, shortLabel: "⚡ 風化 5C 盾", icon: "⚡", ruleText: "5+ Combo 盾＋風化雷珠：須達 5C 破防，拖曳切勿碰觸紫電風化珠（扣血中斷）！", tip: "繞開紫電風化珠，或先用賽蓮／諾克斯／露米娜技能淨化盤面！" },
      hazard: "weathered", traits: ["🛡 5+ COMBO 盾", "⚡ 風化雷珠"]
    },
    {
      chapter: "第二章・聖殿審判", code: "2-3", name: "熔岩毀滅巨龍・巴哈姆特", elem: "fire",
      img: "assets/boss-dragon-fire.jpg", fallbackImg: "assets/boss-fire.jpg", aura: "rgba(255, 96, 36, 0.52)",
      hp: 76000, atk: 6100, cd: 2, reward: { crystals: 380, evoStones: 1 },
      shield: { type: "elemPairCombo", requiredElems: ["fire", "water"], requiredCombo: 4, shortLabel: "🔥💧 水火同消 4C 盾", icon: "🔥", ruleText: "水火同消 4C 盾：同時消除「火珠＋水珠」且達 4 Combo 以上才可破防！", tip: "確保盤面各有一組 3 連火珠與水珠，並堆到 4C 破防！" },
      hazard: null, traits: ["🔥💧 水火同消", "🛡 4+ COMBO 盾"]
    },
    {
      chapter: "第二章・聖殿審判", code: "2-4", name: "深淵海皇・利維坦", elem: "water",
      img: "assets/boss-leviathan.jpg", fallbackImg: "assets/boss-water.jpg", aura: "rgba(24, 198, 255, 0.52)",
      hp: 88000, atk: 6400, cd: 3, reward: { crystals: 450, evoStones: 1 },
      shield: { type: "combo", required: 6, shortLabel: "❄ 冰封 6C 盾", icon: "❄", ruleText: "冰封 6C 盾：每回合冰封符石，須達成 6 Combo 以上才可破防！", tip: "CD 3 給予充裕準備回合，搭配木屬延時或滄瀾劍豪輕鬆 6C！" },
      hazard: "freeze", traits: ["🛡 6+ COMBO 盾", "❄ 冰封符石"]
    },
    {
      chapter: "第三章・終焉星域", code: "3-1", name: "永恆聖龍・塞拉菲姆", elem: "light",
      img: "assets/boss-seraph.jpg", fallbackImg: "assets/boss-light.jpg", aura: "rgba(255, 224, 102, 0.54)",
      hp: 105000, atk: 6800, cd: 2, reward: { crystals: 520, evoStones: 2 },
      shield: { type: "enhancedMinCluster", required: 5, shortLabel: "★ 強化五連盾", icon: "★", ruleText: "強化五連盾：本回合須同時「消除強化珠」且「單組 ≥5 顆」才可破防！", tip: "開轉強化珠技能即可輕鬆達成強化＋五連雙條件！" },
      hazard: null, traits: ["★ 強化盾", "⛓ 單組 5+ 連珠"]
    },
    {
      chapter: "第三章・終焉星域", code: "3-2", name: "虛空夜神・尼克斯", elem: "dark",
      img: "assets/boss-nyx.jpg", fallbackImg: "assets/boss-dark.jpg", aura: "rgba(188, 72, 255, 0.54)",
      hp: 122000, atk: 7200, cd: 2, reward: { crystals: 600, evoStones: 2 },
      shield: { type: "puzzle", shortLabel: "⚡ 風化拼圖盾", icon: "🧩", ruleText: "風化拼圖盾：避開風化雷珠並用同色填滿金色拼圖框消除，破防且 1.15× 暴擊！", tip: "若風化珠擋路，直接開賽蓮／諾克斯淨化，或用 UR 露米娜「創世星輝」直接無視護盾！" },
      hazard: "weathered", traits: ["🧩 4格拼圖盾", "⚡ 風化雷珠"]
    },
    {
      chapter: "第三章・終焉星域", code: "3-3", name: "終焉星神・阿斯特拉", elem: "dark",
      img: "assets/boss-dark.jpg", fallbackImg: "assets/boss-dark.jpg", aura: "rgba(224, 138, 255, 0.58)",
      hp: 150000, atk: 7600, cd: 2, reward: { crystals: 900, evoStones: 3 },
      shield: { type: "dualComboPuzzle", requiredCombo: 6, shortLabel: "✦ 終焉雙重神盾", icon: "✦", ruleText: "雙重神盾：達成「6+ Combo」或「拼圖盾」擇一削盾 75%，兩項全達 1.35× 破防暴擊！", tip: "帶上抽到的 SSR/UR 英雄並進化神化，開「創世星輝」或「聖輝增幅＋時空凝滯」一舉轟殺！" },
      hazard: null, traits: ["🛡 6+ COMBO 盾", "🧩 星域拼圖盾"]
    }
  ];

  const PUZZLE_SHAPES = [
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 1], [1, 1], [2, 1], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0]]
  ];

  // DOM References
  const el = {
    shell: document.getElementById("gameShell"),
    vfxCanvas: document.getElementById("vfxCanvas"),
    stageBg: document.getElementById("stageBg"),
    waveBadge: document.getElementById("waveBadge"),
    turnBadge: document.getElementById("turnBadge"),
    btnOpenGacha: document.getElementById("btnOpenGacha"),
    btnOpenHeroes: document.getElementById("btnOpenHeroes"),
    hudCrystalMini: document.getElementById("hudCrystalMini"),
    btnSound: document.getElementById("btnSound"),
    btnReduceFx: document.getElementById("btnReduceFx"),
    btnHelp: document.getElementById("btnHelp"),
    btnInspectBoss: document.getElementById("btnInspectBoss"),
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
    bossWeakHint: document.getElementById("bossWeakHint"),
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
    rcvChip: document.getElementById("rcvChip"),
    btnDragonCraft: document.getElementById("btnDragonCraft"),
    dcBtnFill: document.getElementById("dcBtnFill"),
    dcBtnText: document.getElementById("dcBtnText"),
    dcEquipRow: document.getElementById("dcEquipRow"),
    dragonCraftOverlay: document.getElementById("dragonCraftOverlay"),
    dcOverlayName: document.getElementById("dcOverlayName"),
    dcChainText: document.getElementById("dcChainText"),
    dcScoreVal: document.getElementById("dcScoreVal"),
    dcTier1: document.getElementById("dcTier1"),
    dcTier2: document.getElementById("dcTier2"),
    dcTier3: document.getElementById("dcTier3"),
    dcTimerFill: document.getElementById("dcTimerFill"),
    dcHintText: document.getElementById("dcHintText"),
    dcCanvas: document.getElementById("dcCanvas"),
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
    btnStartGame: document.getElementById("btnStartGame"),
    btnTitleStages: document.getElementById("btnTitleStages"),
    btnTitleGacha: document.getElementById("btnTitleGacha"),
    btnTitleHeroes: document.getElementById("btnTitleHeroes"),
    enemyModal: document.getElementById("enemyModal"),
    enemyDossierImg: document.getElementById("enemyDossierImg"),
    enemyDossierElem: document.getElementById("enemyDossierElem"),
    enemyDossierName: document.getElementById("enemyDossierName"),
    enemyDossierChapter: document.getElementById("enemyDossierChapter"),
    enemyDossierHp: document.getElementById("enemyDossierHp"),
    enemyDossierAtk: document.getElementById("enemyDossierAtk"),
    enemyDossierCd: document.getElementById("enemyDossierCd"),
    enemyDossierAffinity: document.getElementById("enemyDossierAffinity"),
    enemyDossierShieldTitle: document.getElementById("enemyDossierShieldTitle"),
    enemyDossierShieldDesc: document.getElementById("enemyDossierShieldDesc"),
    enemyDossierTip: document.getElementById("enemyDossierTip"),
    enemyDossierReward: document.getElementById("enemyDossierReward"),
    btnCloseEnemyModal: document.getElementById("btnCloseEnemyModal"),
    stageModal: document.getElementById("stageModal"),
    stageModalList: document.getElementById("stageModalList"),
    btnCloseStageModal: document.getElementById("btnCloseStageModal"),
    heroModal: document.getElementById("heroModal"),
    resCrystals: document.getElementById("resCrystals"),
    resEvoStones: document.getElementById("resEvoStones"),
    teamSummaryLine: document.getElementById("teamSummaryLine"),
    tabTeam: document.getElementById("tabTeam"),
    tabUpgrade: document.getElementById("tabUpgrade"),
    teamBuilderPane: document.getElementById("teamBuilderPane"),
    activeSlotsGrid: document.getElementById("activeSlotsGrid"),
    leaderSkillCard: document.getElementById("leaderSkillCard"),
    rosterGrid: document.getElementById("rosterGrid"),
    barracksList: document.getElementById("barracksList"),
    btnResetSave: document.getElementById("btnResetSave"),
    btnHeroToGacha: document.getElementById("btnHeroToGacha"),
    btnCloseHeroModal: document.getElementById("btnCloseHeroModal"),
    gachaModal: document.getElementById("gachaModal"),
    gachaCrystals: document.getElementById("gachaCrystals"),
    gachaStones: document.getElementById("gachaStones"),
    gachaFeaturedRow: document.getElementById("gachaFeaturedRow"),
    pityCounterText: document.getElementById("pityCounterText"),
    pityFill: document.getElementById("pityFill"),
    gachaResultsWrap: document.getElementById("gachaResultsWrap"),
    gachaResultsGrid: document.getElementById("gachaResultsGrid"),
    btnPull1: document.getElementById("btnPull1"),
    btnPull10: document.getElementById("btnPull10"),
    btnGachaToTeam: document.getElementById("btnGachaToTeam"),
    btnCloseGacha: document.getElementById("btnCloseGacha"),
    summonAnimOverlay: document.getElementById("summonAnimOverlay"),
    summonBeam: document.getElementById("summonBeam"),
    summonRarityFlash: document.getElementById("summonRarityFlash"),
    btnSkipSummon: document.getElementById("btnSkipSummon"),
    helpModal: document.getElementById("helpModal"),
    btnCloseHelp: document.getElementById("btnCloseHelp"),
    resultModal: document.getElementById("resultModal"),
    resultRank: document.getElementById("resultRank"),
    resultTitle: document.getElementById("resultTitle"),
    resultSubtitle: document.getElementById("resultSubtitle"),
    resultRewards: document.getElementById("resultRewards"),
    statMaxCombo: document.getElementById("statMaxCombo"),
    statTotalDmg: document.getElementById("statTotalDmg"),
    statTurns: document.getElementById("statTurns"),
    btnRestart: document.getElementById("btnRestart"),
    btnResultGacha: document.getElementById("btnResultGacha"),
    btnResultHeroes: document.getElementById("btnResultHeroes"),
    btnResultStages: document.getElementById("btnResultStages"),
    btnEndless: document.getElementById("btnEndless")
  };

  // Board Rendering Context
  const bCtx = el.boardCanvas.getContext("2d");
  let boardW = 0;
  let boardH = 0;
  let cellSize = 64;
  let boardDpr = 1;

  // Persistent Progression Save Data
  function defaultSave() {
    return {
      crystals: 600, // Starter crystals so players can try gacha immediately!
      evoStones: 1,
      pityCount: 0,
      gachaBonusClaimed: true,
      dragonCraftId: "eternal",
      clearedStages: [],
      team: ["fire", "water", "wood", "light", "dark"],
      heroes: {
        fire:  { owned: true, lv: 1, evo: 5, lb: 0 },
        water: { owned: true, lv: 1, evo: 5, lb: 0 },
        wood:  { owned: true, lv: 1, evo: 5, lb: 0 },
        light: { owned: true, lv: 1, evo: 5, lb: 0 },
        dark:  { owned: true, lv: 1, evo: 5, lb: 0 }
      }
    };
  }

  let saveData = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const def = defaultSave();
      const mergedHeroes = { ...def.heroes };
      if (parsed.heroes) {
        Object.keys(parsed.heroes).forEach((id) => {
          mergedHeroes[id] = { owned: true, lv: 1, evo: 5, lb: 0, ...parsed.heroes[id] };
        });
      }
      const data = {
        crystals: typeof parsed.crystals === "number" ? parsed.crystals : def.crystals,
        evoStones: typeof parsed.evoStones === "number" ? parsed.evoStones : def.evoStones,
        pityCount: typeof parsed.pityCount === "number" ? parsed.pityCount : 0,
        gachaBonusClaimed: Boolean(parsed.gachaBonusClaimed),
        dragonCraftId: parsed.dragonCraftId && DC_BY_ID[parsed.dragonCraftId] ? parsed.dragonCraftId : "eternal",
        clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
        team: Array.isArray(parsed.team) && parsed.team.length === 5 ? parsed.team : def.team,
        heroes: mergedHeroes
      };
      // One-time celebration gift for existing v2.0 saves upgrading to v2.1 Gacha!
      if (!data.gachaBonusClaimed) {
        data.crystals += 450;
        data.gachaBonusClaimed = true;
      }
      return data;
    } catch {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch { /* ignore */ }
    el.hudCrystalMini.textContent = fmt(saveData.crystals);
  }

  function computeHeroRuntimeStats(heroId) {
    const def = HERO_BY_ID[heroId] || HERO_CATALOG[0];
    const prog = saveData.heroes[def.id] || { owned: false, lv: 1, evo: 5, lb: 0 };
    const lv = Math.max(1, Math.min(50, prog.lv || 1));
    const evo = prog.evo >= 7 ? 7 : (prog.evo >= 6 ? 6 : 5);
    const lb = prog.lb || 0;
    const evoAtkMult = evo === 7 ? 1.75 : (evo === 6 ? 1.35 : 1.0);
    const lbMult = 1 + lb * 0.08;
    const atk = Math.round((def.baseAtk + (lv - 1) * 95) * evoAtkMult * lbMult);
    const maxCd = Math.max(2, def.baseCd - (evo - 5));
    const activeImg = evo >= 6 ? def.evoImg : def.img;
    return {
      ...def,
      owned: Boolean(prog.owned),
      lv,
      evo,
      lb,
      displayName: def.names[evo] || def.names[5],
      activeImg,
      atk,
      maxCd,
      skillDesc: def.getSkillDesc(evo)
    };
  }

  function computeTeamTotals() {
    let hp = 19500;
    let rcv = 2600;
    saveData.team.forEach((id) => {
      const def = HERO_BY_ID[id];
      const p = saveData.heroes[id] || { lv: 1, evo: 5, lb: 0 };
      const rarityHpBonus = def?.rarity === "UR" ? 2600 : (def?.rarity === "SSR" ? 1400 : 0);
      hp += rarityHpBonus + (p.lv - 1) * 350 + (p.evo === 7 ? 5300 : (p.evo === 6 ? 1800 : 0)) + (p.lb || 0) * 400;
      rcv += (p.lv - 1) * 45 + (p.evo === 7 ? 750 : (p.evo === 6 ? 300 : 0));
    });
    return { hp, rcv };
  }

  function getLeaderMoveTimeBonusMs() {
    const leaderId = saveData.team[0];
    if (leaderId === "samurai") return 2500;
    if (leaderId === "wood") return 1500;
    return 0;
  }

  function getLevelUpCost(lv) { return 60 + lv * 20; }

  function getEvoRequirement(evo) {
    if (evo === 5) return { nextEvo: 6, minLv: 4, crystals: 150, stones: 1, label: "★6 覺醒進化" };
    if (evo === 6) return { nextEvo: 7, minLv: 10, crystals: 350, stones: 2, label: "★7 究極神化" };
    return null;
  }

  // Game State
  let board = [];
  let nextOrbId = 1;
  let phase = "TITLE";
  let drag = null;
  let selectedSkillHeroIdx = -1;
  let selectedTeamSlot = 0;
  let summonSkipResolver = null;

  const state = {
    waveIdx: 0,
    endlessLevel: 0,
    turn: 1,
    waveTurns: 0,
    playerMaxHp: 19500,
    playerHp: 19500,
    playerRcv: 2600,
    dcCharge: 40,
    gutsUsed: false,
    boss: null,
    heroes: [],
    puzzleCells: [],
    buffs: { atkMult: 1, extraTimeMs: 0, ignoreShield: false },
    stats: { maxCombo: 0, totalDamage: 0, earnedCrystals: 0, earnedStones: 0 }
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const randOrb = () => ORB_TYPES[Math.floor(Math.random() * ORB_TYPES.length)];

  function createOrb(elem, enhanced = false) {
    return { id: nextOrbId++, elem, enhanced, frozen: false, weathered: false, ox: 0, oy: 0, scale: 1, alpha: 1, popGlow: 0 };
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
    window.addEventListener("resize", () => { resizeBoard(); VFX.resize(); });

    persistSave();
    bindUIEvents();
    bindBoardInput();
    setupNewRun(false, 0);
    phase = "TITLE";
    requestAnimationFrame(renderBoardLoop);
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

  function syncTeamStatsFromSave(healRatio = true) {
    const totals = computeTeamTotals();
    const oldMax = state.playerMaxHp || totals.hp;
    const ratio = state.playerHp / oldMax;
    state.playerMaxHp = totals.hp;
    state.playerRcv = totals.rcv;
    state.playerHp = healRatio
      ? Math.min(state.playerMaxHp, Math.round(state.playerMaxHp * Math.max(0.1, ratio)))
      : state.playerMaxHp;

    const prevMap = Object.fromEntries(state.heroes.map((h) => [h.id, h.cd]));
    state.heroes = saveData.team.map((id) => {
      const rt = computeHeroRuntimeStats(id);
      const cd = prevMap[id] !== undefined ? Math.min(prevMap[id], rt.maxCd) : Math.max(1, rt.maxCd - 2);
      return { ...rt, cd, pendingDmg: 0 };
    });

    el.rcvChip.textContent = `RCV ${fmt(state.playerRcv)}`;
    buildTeamUI();
    updatePlayerHpUI(true);
    resetTimerBar();
  }

  function setupNewRun(isEndless = false, startWaveIdx = 0) {
    state.endlessLevel = isEndless ? state.endlessLevel + 1 : 0;
    state.waveIdx = startWaveIdx;
    state.turn = 1;
    state.waveTurns = 0;
    state.dcCharge = 40;
    state.gutsUsed = false;
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false };
    state.stats = { maxCombo: 0, totalDamage: 0, earnedCrystals: 0, earnedStones: 0 };
    state.heroes = [];

    syncTeamStatsFromSave(false);
    generateCleanBoard();
    loadWave(startWaveIdx);
    updateDragonCraftUI();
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
      card.className = `hero-card evo-${hero.evo}`;
      card.dataset.elem = hero.elem;
      card.dataset.idx = idx;
      card.setAttribute("aria-label", `${hero.displayName} Lv.${hero.lv}（技能：${hero.skillName}）`);

      const clip = document.createElement("div");
      clip.className = "hero-portrait-clip";
      const img = document.createElement("img");
      img.className = "hero-img";
      img.src = hero.activeImg;
      img.alt = hero.displayName;
      img.onerror = () => { if (img.getAttribute("src") !== hero.img) img.src = hero.img; };
      clip.appendChild(img);

      const elemDot = document.createElement("span");
      elemDot.className = "elem-chip hero-elem-dot";
      elemDot.dataset.elem = hero.elem;
      elemDot.textContent = idx === 0 ? "👑" : GameArt.ELEMENTS[hero.elem].name;

      const starTag = document.createElement("span");
      starTag.className = "hero-star-tag";
      starTag.textContent = hero.rarity === "UR" ? "UR" : (hero.rarity === "SSR" ? "SSR" : `★${hero.evo}`);

      const cdTag = document.createElement("span");
      cdTag.className = "hero-cd-tag";

      const dmgPop = document.createElement("span");
      dmgPop.className = "hero-dmg-charge";

      card.append(clip, elemDot, starTag, cdTag, dmgPop);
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

  // ================= GACHA SUMMON SYSTEM (星輝召喚) =================
  function renderGachaModal() {
    el.gachaCrystals.textContent = fmt(saveData.crystals);
    el.gachaStones.textContent = fmt(saveData.evoStones);
    const rem = Math.max(1, 10 - saveData.pityCount);
    el.pityCounterText.textContent = `距離保底還剩 ${rem} 抽`;
    el.pityFill.style.width = `${Math.min(100, (saveData.pityCount / 10) * 100)}%`;

    el.btnPull1.disabled = saveData.crystals < SINGLE_COST;
    el.btnPull10.disabled = saveData.crystals < TEN_COST;

    // Featured SSR & UR preview row
    const featured = HERO_CATALOG.filter((h) => !h.starter);
    el.gachaFeaturedRow.innerHTML = "";
    featured.forEach((h) => {
      const box = document.createElement("div");
      box.className = "featured-hero-mini" + (h.rarity === "UR" ? " is-ur" : "");
      box.title = `[${h.rarity}] ${h.names[5]} — ${h.leaderName}`;
      box.innerHTML = `<img src="${h.img}" alt="${h.names[5]}"><span class="rarity-${h.rarity}">${h.rarity}</span>`;
      el.gachaFeaturedRow.appendChild(box);
    });
  }

  function openGachaModal() {
    el.gachaResultsWrap.hidden = true;
    renderGachaModal();
    el.gachaModal.hidden = false;
  }

  function rollOneHero(forceHighRarity = false) {
    saveData.pityCount++;
    const hitPity = saveData.pityCount >= 10 || forceHighRarity;
    const roll = Math.random();
    let rarity = "SR";

    if (hitPity) {
      rarity = roll < 0.25 ? "UR" : "SSR";
    } else {
      if (roll < 0.06) rarity = "UR";
      else if (roll < 0.30) rarity = "SSR";
      else rarity = "SR";
    }

    if (rarity === "UR" || rarity === "SSR") {
      saveData.pityCount = 0;
    }

    const pool = HERO_CATALOG.filter((h) => h.rarity === rarity);
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const existing = saveData.heroes[chosen.id];
    let isNew = false;
    let rebate = 0;
    if (!existing || !existing.owned) {
      isNew = true;
      saveData.heroes[chosen.id] = {
        owned: true,
        lv: 1,
        evo: chosen.rarity === "UR" ? 6 : 5,
        lb: 0
      };
    } else {
      existing.lb = (existing.lb || 0) + 1;
      saveData.evoStones += 1;
      rebate = chosen.rarity === "UR" ? 100 : (chosen.rarity === "SSR" ? 60 : 30);
      saveData.crystals += rebate;
    }

    return { hero: chosen, isNew, lbAfter: saveData.heroes[chosen.id].lb, rebate };
  }

  async function playSummonAnimation(highestRarity) {
    const colorMap = { SR: "#38bdf8", SSR: "#ffd54a", UR: "#e879f9" };
    el.summonBeam.style.setProperty("--beam-color", colorMap[highestRarity] || "#ffd54a");
    el.summonRarityFlash.style.setProperty("--beam-color", colorMap[highestRarity] || "#ffd54a");
    el.summonRarityFlash.textContent = highestRarity === "UR" ? "✦ UR 神降 ✦" : (highestRarity === "SSR" ? "★ SSR 降臨 ★" : "SR 召喚");

    // Restart CSS animations cleanly
    el.summonAnimOverlay.hidden = false;
    SoundFX.playSkill();
    if (highestRarity === "UR") {
      VFX.addTrauma(0.75);
      setTimeout(() => SoundFX.playVictory(), 280);
    } else if (highestRarity === "SSR") {
      VFX.addTrauma(0.45);
      setTimeout(() => SoundFX.playCombo(7, true), 250);
    }

    await new Promise((resolve) => {
      summonSkipResolver = resolve;
      setTimeout(() => {
        if (summonSkipResolver === resolve) {
          summonSkipResolver = null;
          resolve();
        }
      }, 1050);
    });
    el.summonAnimOverlay.hidden = true;
  }

  async function executeGachaPull(count) {
    const cost = count === 10 ? TEN_COST : SINGLE_COST;
    if (saveData.crystals < cost) return;

    saveData.crystals -= cost;
    const results = [];
    let hasHigh = false;
    for (let i = 0; i < count; i++) {
      const forceHigh = count === 10 && i === 9 && !hasHigh;
      const r = rollOneHero(forceHigh);
      if (r.hero.rarity === "SSR" || r.hero.rarity === "UR") hasHigh = true;
      results.push(r);
    }

    persistSave();
    syncTeamStatsFromSave(true);

    const highest = results.some((r) => r.hero.rarity === "UR")
      ? "UR"
      : (results.some((r) => r.hero.rarity === "SSR") ? "SSR" : "SR");

    await playSummonAnimation(highest);

    // Render Result Grid
    el.gachaResultsGrid.className = "gacha-results-grid" + (count === 1 ? " is-single" : "");
    el.gachaResultsGrid.innerHTML = "";

    results.forEach((res, idx) => {
      const h = res.hero;
      const card = document.createElement("div");
      card.className = `pull-card rarity-${h.rarity}` + (count === 1 ? " is-single-card" : "");
      card.style.animationDelay = `${idx * 0.05}s`;

      const badgeHtml = res.isNew
        ? `<span class="pull-new-badge">NEW!</span>`
        : `<span class="pull-dupe-badge">突破+${res.lbAfter}</span>`;

      if (count === 1) {
        card.innerHTML = `
          ${badgeHtml}
          <img src="${h.img}" alt="${h.names[5]}">
          <div>
            <div><span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span><strong style="color:#fff6dc;font-size:14px;">${h.names[5]}</strong></div>
            <p style="font-size:11px;color:#ffe494;margin-top:4px;">👑 隊長技「${h.leaderName}」：${h.leaderDesc}</p>
            <p style="font-size:10.5px;color:#b7c4e6;margin-top:3px;">${res.isNew ? "已加入英雄神殿，可前往「自由編隊」上陣！" : `重複轉換：突破 +1、💎進化聖石 +1、✦返還 +${res.rebate}`}</p>
          </div>
        `;
      } else {
        card.innerHTML = `
          ${badgeHtml}
          <img src="${h.img}" alt="${h.names[5]}">
          <div class="pull-card-name"><span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span>${h.names[5].split("・")[0]}</div>
        `;
      }
      el.gachaResultsGrid.appendChild(card);
    });

    el.gachaResultsWrap.hidden = false;
    renderGachaModal();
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
    const weakInfo = getElemWeaknessText(b.elem);
    el.bossName.textContent = b.name;
    el.bossElemChip.dataset.elem = b.elem;
    el.bossElemChip.textContent = GameArt.ELEMENTS[b.elem].name;
    el.bossAura.style.setProperty("--boss-aura-color", b.aura);
    el.bossWeakHint.textContent = weakInfo.short;
    el.bossAtkPreview.textContent = `⚔ 攻擊 ${fmt(b.atk)}・每 ${b.maxCd} 回合`;

    el.bossTraits.innerHTML = "";
    b.traits.forEach((t) => {
      const span = document.createElement("span");
      span.className = "trait-tag";
      span.textContent = t;
      el.bossTraits.appendChild(span);
    });

    if (b.shield) {
      el.shieldBanner.hidden = false;
      el.shieldBanner.classList.remove("is-broken");
      el.shieldIcon.textContent = b.shield.icon;
      el.shieldText.textContent = b.shield.ruleText;
    } else {
      el.shieldBanner.hidden = true;
    }

    el.bossVisualWrap.classList.remove("is-defeated", "is-hit", "is-attacking");
    el.bossImg.onerror = () => {
      if (b.fallbackImg && el.bossImg.getAttribute("src") !== b.fallbackImg) el.bossImg.src = b.fallbackImg;
    };
    el.bossImg.src = b.img;
    el.bossImg.classList.remove("is-hidden");
    el.bossFallback.classList.remove("is-active");

    const eMeta = GameArt.ELEMENTS[b.elem];
    el.bossHpFill.style.background = `linear-gradient(90deg, ${eMeta.mid}, ${eMeta.rim})`;

    if (b.shield?.type === "enhanced" || b.shield?.type === "enhancedMinCluster") blessEnhancedOrbs(2);
    if (b.shield?.type === "puzzle" || b.shield?.type === "dualComboPuzzle") spawnPuzzlePattern();
    if (b.hazard) applyBoardHazard(b.hazard, 2, 3);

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
    el.bossHpText.textContent = `HP ${fmt(Math.max(0, b.hp))} / ${fmt(b.maxHp)} (${Math.ceil(pct)}%)`;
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
    const prefix = state.endlessLevel > 0 ? `無盡${state.endlessLevel}・` : "";
    el.waveBadge.textContent = `${prefix}STAGE ${state.waveIdx + 1}/${WAVE_DEFS.length} ▾`;
    el.turnBadge.textContent = `T${state.turn}`;
    el.hudCrystalMini.textContent = fmt(saveData.crystals);
  }

  function updateBuffsUI() {
    el.buffsBar.innerHTML = "";
    if (state.buffs.ignoreShield) {
      const p = document.createElement("span");
      p.className = "buff-pill";
      p.textContent = "✦ 無視敵人護盾生效中";
      el.buffsBar.appendChild(p);
    }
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
    const totalMs = BASE_MOVE_MS + getLeaderMoveTimeBonusMs() + state.buffs.extraTimeMs;
    el.timerFill.style.transform = "scaleX(1)";
    el.timerFill.classList.remove("is-warning", "is-danger");
    el.timerText.textContent = `自由拖曳轉珠 • ${(totalMs / 1000).toFixed(1)}s`;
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

  // ================= ENEMY DOSSIER, STAGE SELECT, TEAM BUILDER & BARRACKS =================
  function openEnemyDossier() {
    const b = state.boss;
    if (!b) return;
    const weak = getElemWeaknessText(b.elem);
    el.enemyDossierImg.onerror = () => { if (b.fallbackImg) el.enemyDossierImg.src = b.fallbackImg; };
    el.enemyDossierImg.src = b.img;
    el.enemyDossierElem.dataset.elem = b.elem;
    el.enemyDossierElem.textContent = GameArt.ELEMENTS[b.elem].name;
    el.enemyDossierName.textContent = b.name;
    el.enemyDossierChapter.textContent = `${b.chapter}（關卡 ${b.code}）`;
    el.enemyDossierHp.textContent = `HP ${fmt(b.hp)} / ${fmt(b.maxHp)}`;
    el.enemyDossierAtk.textContent = `攻擊 ${fmt(b.atk)}`;
    el.enemyDossierCd.textContent = `倒數 CD ${b.cd} / ${b.maxCd}`;
    el.enemyDossierAffinity.textContent = weak.full;
    el.enemyDossierShieldTitle.textContent = `特殊護盾：${b.shield ? b.shield.shortLabel : "無"}`;
    el.enemyDossierShieldDesc.textContent = b.shield ? b.shield.ruleText : "此敵人無特殊護盾。";
    el.enemyDossierTip.textContent = b.shield ? b.shield.tip : "盡量堆高 Combo 即可快速擊破！";
    const r = b.reward || { crystals: 120, evoStones: 0 };
    el.enemyDossierReward.textContent = `擊破可獲：✦ 星輝結晶 +${r.crystals}${r.evoStones > 0 ? ` ＋ 💎 進化聖石 ×${r.evoStones}` : ""}（首通 +50% 結晶！）`;
    el.enemyModal.hidden = false;
  }

  function openStageModal() {
    el.stageModalList.innerHTML = "";
    const chapters = [];
    WAVE_DEFS.forEach((w, idx) => {
      let ch = chapters.find((c) => c.title === w.chapter);
      if (!ch) { ch = { title: w.chapter, items: [] }; chapters.push(ch); }
      ch.items.push({ ...w, idx });
    });

    chapters.forEach((ch) => {
      const section = document.createElement("div");
      const h = document.createElement("div");
      h.className = "chapter-heading";
      h.textContent = ch.title;
      section.appendChild(h);

      const list = document.createElement("div");
      list.className = "chapter-stages";
      ch.items.forEach((w) => {
        const cleared = saveData.clearedStages.includes(w.idx);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stage-row-btn" + (w.idx === state.waveIdx && phase !== "TITLE" ? " is-current" : "");

        const img = document.createElement("img");
        img.className = "stage-row-thumb";
        img.src = w.img;
        img.alt = w.name;
        img.onerror = () => { if (w.fallbackImg) img.src = w.fallbackImg; };

        const body = document.createElement("div");
        body.className = "stage-row-body";
        body.innerHTML = `
          <div class="stage-row-top">
            <span class="elem-chip" data-elem="${w.elem}" style="width:18px;height:18px;font-size:10px;">${GameArt.ELEMENTS[w.elem].name}</span>
            <span class="stage-row-name">${w.code} ${w.name}</span>
          </div>
          <div class="stage-row-sub">${w.shield.shortLabel}・HP ${fmt(w.hp)}・✦+${w.reward.crystals}${w.reward.evoStones > 0 ? `・💎×${w.reward.evoStones}` : ""}</div>
        `;
        btn.append(img, body);
        if (cleared) {
          const badge = document.createElement("span");
          badge.className = "stage-clear-badge";
          badge.textContent = "✓ 通關";
          btn.appendChild(badge);
        }
        btn.addEventListener("click", () => {
          el.stageModal.hidden = true;
          el.titleModal.hidden = true;
          el.resultModal.hidden = true;
          setupNewRun(false, w.idx);
          SoundFX.playSkill();
        });
        list.appendChild(btn);
      });
      section.appendChild(list);
      el.stageModalList.appendChild(section);
    });
    el.stageModal.hidden = false;
  }

  function renderTeamBuilderPane() {
    el.activeSlotsGrid.innerHTML = "";
    saveData.team.forEach((heroId, slotIdx) => {
      const h = computeHeroRuntimeStats(heroId);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-btn" + (slotIdx === selectedTeamSlot ? " is-selected" : "");
      btn.innerHTML = `<img src="${h.activeImg}" alt="${h.displayName}">${slotIdx === 0 ? `<span class="slot-leader-badge">👑隊長</span>` : ""}`;
      btn.addEventListener("click", () => {
        selectedTeamSlot = slotIdx;
        SoundFX.playPickup();
        renderTeamBuilderPane();
      });
      el.activeSlotsGrid.appendChild(btn);
    });

    const leader = computeHeroRuntimeStats(saveData.team[0]);
    el.leaderSkillCard.innerHTML = `<strong>👑 隊長技「${leader.leaderName}」(${leader.displayName})：</strong><br>${leader.leaderDesc}`;

    // Render 3 Equippable Dragon Crafts
    el.dcEquipRow.innerHTML = "";
    DRAGON_CRAFTS.forEach((dc) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dc-equip-chip" + (saveData.dragonCraftId === dc.id ? " is-active" : "");
      btn.textContent = dc.short;
      btn.title = dc.desc;
      btn.addEventListener("click", () => {
        saveData.dragonCraftId = dc.id;
        persistSave();
        SoundFX.playPickup();
        renderTeamBuilderPane();
      });
      el.dcEquipRow.appendChild(btn);
    });

    el.rosterGrid.innerHTML = "";
    HERO_CATALOG.forEach((def) => {
      const h = computeHeroRuntimeStats(def.id);
      const inTeamIdx = saveData.team.indexOf(def.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "roster-card" + (inTeamIdx >= 0 ? " is-in-team" : "") + (!h.owned ? " is-locked" : "");
      btn.disabled = !h.owned;

      btn.innerHTML = `
        <img class="roster-thumb" src="${h.activeImg}" alt="${h.displayName}">
        <div class="roster-meta">
          <div class="roster-name"><span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span>${h.displayName.split("・")[0]}</div>
          <div class="roster-sub">${h.owned ? `Lv.${h.lv} ★${h.evo}${h.lb > 0 ? ` +${h.lb}` : ""} • ATK ${fmt(h.atk)}` : "🔒 星輝召喚獲得"}</div>
        </div>
      `;

      btn.addEventListener("click", () => {
        if (!h.owned) return;
        const curSlotHero = saveData.team[selectedTeamSlot];
        if (inTeamIdx >= 0) {
          saveData.team[inTeamIdx] = curSlotHero;
        }
        saveData.team[selectedTeamSlot] = def.id;
        persistSave();
        syncTeamStatsFromSave(true);
        SoundFX.playSwap();
        renderHeroModalHeader();
        renderTeamBuilderPane();
      });
      el.rosterGrid.appendChild(btn);
    });
  }

  function renderUpgradeListPane() {
    el.barracksList.innerHTML = "";
    HERO_CATALOG.filter((def) => saveData.heroes[def.id]?.owned).forEach((def) => {
      const h = computeHeroRuntimeStats(def.id);
      const lvCost = getLevelUpCost(h.lv);
      const canLvUp = h.lv < 50 && saveData.crystals >= lvCost;
      const evoReq = getEvoRequirement(h.evo);
      const canEvo = evoReq && h.lv >= evoReq.minLv && saveData.crystals >= evoReq.crystals && saveData.evoStones >= evoReq.stones;

      const card = document.createElement("div");
      card.className = `barracks-card evo-${h.evo}`;

      const top = document.createElement("div");
      top.className = "barracks-top";
      const img = document.createElement("img");
      img.className = "barracks-avatar";
      img.src = h.activeImg;
      img.alt = h.displayName;
      img.onerror = () => { if (img.getAttribute("src") !== h.img) img.src = h.img; };

      const info = document.createElement("div");
      info.className = "barracks-info";
      info.innerHTML = `
        <div class="barracks-name-row">
          <span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span>
          <span class="elem-chip" data-elem="${h.elem}" style="width:17px;height:17px;font-size:9.5px;">${GameArt.ELEMENTS[h.elem].name}</span>
          <span class="barracks-name">${h.displayName}</span>
          <span class="barracks-star">★${h.evo}${h.lb > 0 ? ` 突破+${h.lb}` : ""}</span>
        </div>
        <div class="barracks-stats">Lv.${h.lv}/50 • ATK <strong>${fmt(h.atk)}</strong> • 技能 CD ${h.maxCd}</div>
        <div class="barracks-skill-note">技能「${h.skillName}」：${h.skillDesc}</div>
      `;
      top.append(img, info);

      const actions = document.createElement("div");
      actions.className = "barracks-actions";

      const btnLv = document.createElement("button");
      btnLv.type = "button";
      btnLv.className = "btn-primary";
      btnLv.disabled = !canLvUp;
      btnLv.textContent = h.lv >= 50 ? "已達滿級" : `升級 +1 (✦${lvCost})`;
      btnLv.addEventListener("click", () => {
        if (saveData.crystals < lvCost || saveData.heroes[def.id].lv >= 50) return;
        saveData.crystals -= lvCost;
        saveData.heroes[def.id].lv++;
        persistSave();
        syncTeamStatsFromSave(true);
        SoundFX.playCombo(4, true);
        renderHeroModalHeader();
        renderUpgradeListPane();
      });

      const btnEvo = document.createElement("button");
      btnEvo.type = "button";
      btnEvo.className = "btn-evo";
      if (!evoReq) {
        btnEvo.disabled = true;
        btnEvo.textContent = "★7 究極神化達成";
      } else {
        btnEvo.disabled = !canEvo;
        const lvWarn = h.lv < evoReq.minLv ? `需Lv.${evoReq.minLv} ` : "";
        btnEvo.textContent = `${evoReq.label} (${lvWarn}✦${evoReq.crystals} 💎${evoReq.stones})`;
        btnEvo.addEventListener("click", () => {
          if (!canEvo) return;
          saveData.crystals -= evoReq.crystals;
          saveData.evoStones -= evoReq.stones;
          saveData.heroes[def.id].evo = evoReq.nextEvo;
          persistSave();
          syncTeamStatsFromSave(true);
          SoundFX.playVictory();
          VFX.addTrauma(0.45);
          renderHeroModalHeader();
          renderUpgradeListPane();
        });
      }

      actions.append(btnLv, btnEvo);
      card.append(top, actions);
      el.barracksList.appendChild(card);
    });
  }

  function renderHeroModalHeader() {
    el.resCrystals.textContent = fmt(saveData.crystals);
    el.resEvoStones.textContent = fmt(saveData.evoStones);
    const totals = computeTeamTotals();
    const ownedCount = Object.values(saveData.heroes).filter((h) => h.owned).length;
    el.teamSummaryLine.textContent = `總生命 ${fmt(totals.hp)} • 總回復 ${fmt(totals.rcv)} • 已收集 ${ownedCount}/${HERO_CATALOG.length} 英雄`;
  }

  function openHeroModal(defaultTab = "team") {
    renderHeroModalHeader();
    setHeroTab(defaultTab);
    el.heroModal.hidden = false;
  }

  function setHeroTab(tab) {
    const isTeam = tab === "team";
    el.tabTeam.classList.toggle("is-active", isTeam);
    el.tabUpgrade.classList.toggle("is-active", !isTeam);
    el.teamBuilderPane.hidden = !isTeam;
    el.barracksList.hidden = isTeam;
    if (isTeam) renderTeamBuilderPane();
    else renderUpgradeListPane();
  }

  // ================= FREE-DRAG INPUT =================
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
      if (picked.frozen) {
        SoundFX.playPickup();
        VFX.addTrauma(0.18);
        const pt = cellToShellXY(col, row);
        VFX.spawnBoardPopup(pt.x, pt.y, "❄ 冰封中！請用別顆珠推開", "#8ceeff");
        return;
      }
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
        durationMs: BASE_MOVE_MS + getLeaderMoveTimeBonusMs() + state.buffs.extraTimeMs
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
        VFX.addDragTrail(boardRect.left - shellRect.left + x, boardRect.top - shellRect.top + y, held.elem);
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
            nc = tc; nr = tr;
          } else {
            const dx = Math.abs(x - (drag.col + 0.5) * cellSize);
            const dy = Math.abs(y - (drag.row + 0.5) * cellSize);
            if (dx >= dy) nc += dc; else nr += dr;
          }
        } else {
          nc += dc; nr += dr;
        }

        if (nc === drag.col && nr === drag.row) break;
        const interrupted = performSwap(drag.col, drag.row, nc, nr);
        if (interrupted) break;
        drag.col = nc; drag.row = nr;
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
    applyPlayerDamage(shockDmg);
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

  function applyPlayerDamage(dmg) {
    const nextHp = state.playerHp - dmg;
    // Phoenix Leader Skill: Guts revival once per battle!
    if (nextHp <= 0 && saveData.team[0] === "phoenix" && !state.gutsUsed) {
      state.gutsUsed = true;
      state.playerHp = 1;
      updatePlayerHpUI();
      spawnFloatNumber("🔥 不死炎羽・根性復活!", "is-weak", 50, 62);
      SoundFX.playSkill();
      return;
    }
    state.playerHp = Math.max(0, nextHp);
    updatePlayerHpUI();
  }

  function performSwap(c1, r1, c2, r2) {
    const held = board[r1][c1];
    const other = board[r2][c2];

    if (other && other.weathered) {
      if (!drag.moved) { drag.moved = true; drag.startTime = performance.now(); }
      triggerWeatheredShock(c2, r2, other);
      if (phase !== "GAMEOVER") finishDrag();
      return true;
    }

    board[r2][c2] = held;
    board[r1][c1] = other;
    if (other) {
      other.ox = (c2 - c1) * cellSize;
      other.oy = (r2 - r1) * cellSize;
    }
    if (!drag.moved) { drag.moved = true; drag.startTime = performance.now(); }
    SoundFX.playSwap();
    return false;
  }

  function finishDrag() {
    if (!drag) return;
    const wasMoved = drag.moved;
    drag = null;
    resetTimerBar();
    if (!wasMoved) { phase = "IDLE"; return; }
    phase = "RESOLVING";
    resolveTurn();
  }

  // ================= MATCHING & DYNAMIC LEADER SKILL =================
  function findMatchGroups() {
    const matched = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    for (let r = 0; r < ROWS; r++) {
      let run = 1;
      for (let c = 1; c <= COLS; c++) {
        const same = c < COLS && board[r][c] && board[r][c - 1] && board[r][c].elem === board[r][c - 1].elem;
        if (same) run++;
        else { if (run >= 3) for (let k = c - run; k < c; k++) matched[r][k] = true; run = 1; }
      }
    }
    for (let c = 0; c < COLS; c++) {
      let run = 1;
      for (let r = 1; r <= ROWS; r++) {
        const same = r < ROWS && board[r][c] && board[r - 1][c] && board[r][c].elem === board[r - 1][c].elem;
        if (same) run++;
        else { if (run >= 3) for (let k = r - run; k < r; k++) matched[k][c] = true; run = 1; }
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
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && matched[nr][nc] && !visited[nr][nc] && board[nr][nc] && board[nr][nc].elem === elem) {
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

  // Computes per-hero Leader Multiplier based on Slot 0 Leader!
  function computeHeroLeaderMult(heroElem, ctx) {
    const leaderId = saveData.team[0];
    if (leaderId === "fire") {
      let m = ctx.combo >= 6 ? 4.0 : (ctx.combo >= 4 ? 2.5 : 1.0);
      if (ctx.attackElems.size >= 3) m *= 1.5;
      return m;
    }
    if (leaderId === "water") {
      return 2.2 * (ctx.matchedHeart ? 1.6 : 1.0);
    }
    if (leaderId === "wood") {
      return ctx.combo >= 5 ? 3.6 : 1.8;
    }
    if (leaderId === "light") {
      let m = heroElem === "light" ? 3.8 : 2.2;
      if (ctx.combo >= 4) m *= 1.3;
      return m;
    }
    if (leaderId === "dark") {
      let m = heroElem === "dark" ? 3.5 : 2.0;
      if (ctx.combo >= 6) m *= 1.6;
      return m;
    }
    if (leaderId === "phoenix") {
      return (heroElem === "fire" || heroElem === "light") ? 3.8 : 2.4;
    }
    if (leaderId === "samurai") {
      return ctx.combo >= 5 ? 4.5 : 2.0;
    }
    if (leaderId === "emerald") {
      return ctx.maxCluster >= 5 ? 4.8 : 2.4;
    }
    if (leaderId === "celestial") {
      return 3.0 * (ctx.combo >= 6 ? 2.0 : 1.0);
    }
    if (leaderId === "lucifer") {
      let m = (heroElem === "dark" || heroElem === "fire") ? 4.5 : 2.8;
      if (ctx.attackElems.size >= 3) m *= 1.5;
      return m;
    }
    return 1.0;
  }

  function evaluateShield(shield, metrics) {
    if (!shield) return { mult: 1.0, broken: true, banner: null, cls: "is-weak" };
    if (state.buffs.ignoreShield) {
      return { mult: 1.2, broken: true, banner: "✦ 創世星輝・無視護盾破防!", cls: "is-weak" };
    }
    if (shield.type === "enhanced") {
      return metrics.matchedEnhanced > 0
        ? { mult: 1.0, broken: true, banner: "★ 強化盾擊破!", cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: "★ 未消強化珠・護盾減傷!", cls: "is-shield" };
    }
    if (shield.type === "multiElem") {
      return metrics.matchedAttackElems.size >= shield.required
        ? { mult: 1.0, broken: true, banner: `✦ ${shield.required} 屬同消破防!`, cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: `❄ 未達 ${shield.required} 屬・護盾減傷!`, cls: "is-shield" };
    }
    if (shield.type === "minCluster") {
      return metrics.maxCluster >= shield.required
        ? { mult: 1.0, broken: true, banner: `⛓ ${shield.required} 連珠破防!`, cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: `⛓ 未達單組 ${shield.required} 顆・護盾減傷!`, cls: "is-shield" };
    }
    if (shield.type === "enhancedMinCluster") {
      return (metrics.matchedEnhanced > 0 && metrics.maxCluster >= shield.required)
        ? { mult: 1.1, broken: true, banner: "★ 強化五連盾擊破 ×1.1!", cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: "★ 須同時消強化珠與 5 連!", cls: "is-shield" };
    }
    if (shield.type === "elemPairCombo") {
      const ok = shield.requiredElems.every((e) => metrics.matchedAttackElems.has(e)) && metrics.comboCount >= shield.requiredCombo;
      return ok
        ? { mult: 1.1, broken: true, banner: "🔥💧 水火同消 4C 破防!", cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: "🔥💧 未達水火同消＋4C!", cls: "is-shield" };
    }
    if (shield.type === "puzzle") {
      return metrics.puzzleSolved
        ? { mult: 1.15, broken: true, banner: "🧩 拼圖盾完美擊破 ×1.15!", cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: "🧩 未完成拼圖框・護盾減傷!", cls: "is-shield" };
    }
    if (shield.type === "combo") {
      return metrics.comboCount >= shield.required
        ? { mult: 1.0, broken: true, banner: `✦ ${shield.required}C 護盾擊破!`, cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: `🛡 未達 ${shield.required}C・護盾減傷!`, cls: "is-shield" };
    }
    if (shield.type === "dualComboPuzzle") {
      const cOk = metrics.comboCount >= shield.requiredCombo;
      const pOk = metrics.puzzleSolved;
      if (cOk && pOk) return { mult: 1.35, broken: true, banner: "✦ 終焉雙重神盾完全破防 ×1.35!!", cls: "is-weak" };
      if (cOk || pOk) return { mult: 0.75, broken: true, banner: cOk ? "⚡ 6C 達標・神盾裂解 (75%)" : "🧩 拼圖達標・神盾裂解 (75%)", cls: "is-normal" };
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
        VFX.spawnBoardPopup(centerPt.x, centerPt.y, cascadeWave > 1 ? `天降 ${comboCount}C!` : `${comboCount} COMBO`, GameArt.ELEMENTS[group.elem].light);

        let targetPt;
        if (group.elem === "heart") {
          targetPt = elemCenterToShellXY(el.playerHpFill.parentElement);
        } else {
          const hIdx = state.heroes.findIndex((h) => h.elem === group.elem);
          const cardEl = el.teamGrid.children[hIdx >= 0 ? hIdx : 0];
          targetPt = cardEl ? elemCenterToShellXY(cardEl) : centerPt;
        }

        for (const cell of group.cells) {
          const orb = board[cell.r][cell.c];
          const pt = cellToShellXY(cell.c, cell.r);
          VFX.spawnOrbBurst(pt.x, pt.y, group.elem, isBig);
          addDragonCraftCharge(orb && orb.enhanced ? 6 : 3.5);
          board[cell.r][cell.c] = null;
        }

        if (group.count >= 5) {
          const anchor = group.cells[Math.floor(group.cells.length / 2)];
          pendingEnhances.push({ r: anchor.r, c: anchor.c, elem: group.elem });
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 22, "★ 強化珠誕生!", "#ffe991");
        }

        const comboScale = 1 + (comboCount - 1) * 0.25;
        const leaderCtx = { combo: comboCount, attackElems: matchedAttackElems, maxCluster, matchedHeart: elemPower.heart > 0 };
        const sampleLeaderMult = computeHeroLeaderMult(state.heroes[0].elem, leaderCtx);
        const displayMult = comboScale * sampleLeaderMult * state.buffs.atkMult;

        VFX.spawnHomingEnergy(centerPt.x, centerPt.y, targetPt.x, targetPt.y, group.elem, 4, () => {
          updatePendingHeroCharges(elemPower, comboScale, leaderCtx);
        });

        showComboBanner(comboCount, displayMult, sampleLeaderMult);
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

    if (comboCount > 0) {
      const comboScale = 1 + (comboCount - 1) * 0.25;
      const leaderCtx = { combo: comboCount, attackElems: matchedAttackElems, maxCluster, matchedHeart: elemPower.heart > 0 };
      updatePendingHeroCharges(elemPower, comboScale, leaderCtx);
      await sleep(220);

      if (elemPower.heart > 0) {
        const rcvBoost = saveData.team[0] === "water" ? 1.4 : 1.0;
        const healAmt = Math.round(state.playerRcv * elemPower.heart * comboScale * rcvBoost);
        state.playerHp = Math.min(state.playerMaxHp, state.playerHp + healAmt);
        SoundFX.playHeal();
        updatePlayerHpUI();
        spawnFloatNumber(`+${fmt(healAmt)} HP`, "is-heal", 50, 78);
        await sleep(220);
      }

      const shieldRes = evaluateShield(state.boss.shield, {
        comboCount, matchedEnhanced, maxCluster, puzzleSolved, matchedAttackElems
      });

      if (matchedAttackElems.size > 0 && shieldRes.banner) {
        spawnFloatNumber(shieldRes.banner, shieldRes.cls, 50, 25);
        el.shieldBanner.classList.toggle("is-broken", shieldRes.broken);
      }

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

    // UR Celestial Leader Auto-Heal (15% Max HP each turn)
    if (saveData.team[0] === "celestial" && state.playerHp < state.playerMaxHp) {
      const autoHeal = Math.round(state.playerMaxHp * 0.15);
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + autoHeal);
      updatePlayerHpUI();
      spawnFloatNumber(`✦ 自動回復 +${fmt(autoHeal)}`, "is-heal", 50, 70);
    }

    state.boss.cd--;
    updateBossUI();
    if (state.boss.cd <= 0) {
      await executeBossAttack();
      if (state.playerHp <= 0) { showGameOver(false); return; }
      state.boss.cd = state.boss.maxCd;
      updateBossUI();
    }

    state.turn++;
    state.waveTurns++;
    state.heroes.forEach((h) => { if (h.cd > 0) h.cd--; });
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false };

    if (state.boss.hazard) applyBoardHazard(state.boss.hazard, 1, 3);
    if (state.boss.shield?.type === "enhanced" || state.boss.shield?.type === "enhancedMinCluster") {
      if (!board.some((row) => row.some((o) => o && o.enhanced))) blessEnhancedOrbs(1);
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

  function updatePendingHeroCharges(elemPower, comboScale, leaderCtx) {
    state.heroes.forEach((hero) => {
      const p = elemPower[hero.elem] || 0;
      if (p <= 0) { hero.pendingDmg = 0; return; }
      const lMult = computeHeroLeaderMult(hero.elem, leaderCtx);
      hero.pendingDmg = Math.round(hero.atk * p * comboScale * lMult * state.buffs.atkMult);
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
    applyPlayerDamage(state.boss.atk);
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

    const isFirstClear = !saveData.clearedStages.includes(state.waveIdx);
    const r = state.boss.reward || { crystals: 140, evoStones: 0 };
    const gainCrystals = isFirstClear ? Math.round(r.crystals * 1.5) : r.crystals;
    const gainStones = r.evoStones || 0;

    saveData.crystals += gainCrystals;
    saveData.evoStones += gainStones;
    if (isFirstClear) saveData.clearedStages.push(state.waveIdx);
    persistSave();

    state.stats.earnedCrystals += gainCrystals;
    state.stats.earnedStones += gainStones;
    spawnFloatNumber(`✦ +${gainCrystals}${gainStones > 0 ? ` 💎+${gainStones}` : ""}${isFirstClear ? " (首通!)" : ""}`, "is-weak", 50, 44);

    await sleep(950);

    if (state.waveIdx < WAVE_DEFS.length - 1) {
      state.turn++;
      state.heroes.forEach((h) => { if (h.cd > 0) h.cd--; });
      state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false };
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + Math.round(state.playerMaxHp * 0.25));
      updatePlayerHpUI();
      loadWave(state.waveIdx + 1);
      updateTeamUI();
      updateBuffsUI();
      resetTimerBar();
      phase = "IDLE";
    } else {
      showGameOver(true);
    }
  }

  // ================= ACTIVE SKILLS (ALL 10 HEROES) =================
  function onHeroCardClick(idx) {
    if (phase !== "IDLE") return;
    selectedSkillHeroIdx = idx;
    const hero = state.heroes[idx];

    el.skillDrawerElem.dataset.elem = hero.elem;
    el.skillDrawerElem.textContent = GameArt.ELEMENTS[hero.elem].name;
    el.skillDrawerName.textContent = hero.skillName;
    el.skillDrawerHero.textContent = `${hero.displayName} (Lv.${hero.lv} ★${hero.evo})`;
    el.skillDrawerDesc.textContent = hero.skillDesc;
    el.skillDrawerImg.onerror = () => { if (el.skillDrawerImg.getAttribute("src") !== hero.img) el.skillDrawerImg.src = hero.img; };
    el.skillDrawerImg.src = hero.activeImg;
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
    el.cutinHeroName.textContent = hero.displayName;
    el.cutinSkillName.textContent = hero.skillName;
    el.cutinBand.style.setProperty("--cutin-color", GameArt.ELEMENTS[hero.elem].glow);
    el.cutinPortrait.onerror = () => { if (el.cutinPortrait.getAttribute("src") !== hero.img) el.cutinPortrait.src = hero.img; };
    el.cutinPortrait.src = hero.activeImg;
    el.cutinPortrait.style.display = "block";
    el.skillCutin.hidden = false;
    await sleep(900);
    el.skillCutin.hidden = true;

    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    const evo = hero.evo;

    if (hero.id === "fire") {
      convertBoardOrbs("water", "fire", true, true);
      dealDirectSkillDamage(evo === 7 ? 11000 : (evo === 6 ? 7500 : 4800), "fire", "龍焰爆發", bossPt);
    } else if (hero.id === "water") {
      convertBoardOrbs("wood", "heart", true, true);
      clearBoardHazards();
      const heal = Math.round(state.playerMaxHp * (evo === 7 ? 0.8 : (evo === 6 ? 0.6 : 0.45)));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      SoundFX.playHeal();
      updatePlayerHpUI();
      spawnFloatNumber(`+${fmt(heal)} HP & 全盤淨化!`, "is-heal", 50, 74);
    } else if (hero.id === "wood") {
      const delay = evo === 7 ? 3 : 2;
      state.boss.cd += delay;
      state.buffs.extraTimeMs += evo === 7 ? 6000 : (evo === 6 ? 5000 : 4000);
      updateBossUI(); updateBuffsUI(); resetTimerBar();
      spawnFloatNumber(`敵人延遲 +${delay} CD!`, "is-shield", 50, 34);
    } else if (hero.id === "light") {
      const mult = evo === 7 ? 2.6 : (evo === 6 ? 2.3 : 2.0);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, mult);
      convertBoardOrbs("dark", "light", true, true);
      updateBuffsUI();
      spawnFloatNumber(`全隊攻擊 ×${mult.toFixed(1)}!`, "is-weak", 50, 36);
    } else if (hero.id === "dark") {
      reforgeBoard(["fire", "water", "wood", "light", "dark", "heart"], 0.4);
      const gravDmg = Math.max(1, Math.round(state.boss.hp * (evo === 7 ? 0.22 : (evo === 6 ? 0.18 : 0.15))));
      dealGravityDamage(gravDmg, "dark", "虛空重力", bossPt);
    } else if (hero.id === "phoenix") {
      reforgeBoard(["fire", "light", "heart"], 1.0);
      const heal = Math.round(state.playerMaxHp * (evo === 7 ? 0.5 : 0.3));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      SoundFX.playHeal();
      updatePlayerHpUI();
      spawnFloatNumber(`涅槃三色陣 +${fmt(heal)} HP!`, "is-weak", 50, 42);
    } else if (hero.id === "samurai") {
      convertBoardOrbs("fire", "water", true, true);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, evo === 7 ? 2.4 : 2.0);
      updateBuffsUI();
      dealDirectSkillDamage(8000, "water", "蒼龍一閃", bossPt);
    } else if (hero.id === "emerald") {
      convertBoardOrbs("dark", "wood", true, true);
      dealDirectSkillDamage(evo === 7 ? 14000 : 9500, "wood", "翡翠龍息", bossPt);
    } else if (hero.id === "celestial") {
      state.buffs.ignoreShield = true;
      state.buffs.atkMult = Math.max(state.buffs.atkMult, evo === 7 ? 2.2 : 1.8);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c]) {
            board[r][c].enhanced = true;
            board[r][c].frozen = false;
            board[r][c].weathered = false;
            board[r][c].scale = 1.3;
          }
        }
      }
      VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "light", 30);
      updateBuffsUI();
      spawnFloatNumber("✦ 創世星輝・無視護盾!", "is-weak", 50, 34);
    } else if (hero.id === "lucifer") {
      convertBoardOrbs("light", "dark", true, true);
      convertBoardOrbs("heart", "dark", true, true);
      clearBoardHazards();
      const gravDmg = Math.max(1, Math.round(state.boss.hp * (evo === 7 ? 0.28 : 0.22)));
      dealGravityDamage(gravDmg, "dark", "墜天審判", bossPt);
    }

    await sleep(320);
    if (state.boss.hp <= 0) await handleBossDefeated();
    else phase = "IDLE";
  }

  function dealDirectSkillDamage(baseDmg, elem, label, bossPt) {
    const dmg = Math.round(baseDmg * getAffinity(elem, state.boss.elem));
    state.boss.hp = Math.max(0, state.boss.hp - dmg);
    state.stats.totalDamage += dmg;
    VFX.spawnImpactExplosion(bossPt.x, bossPt.y, elem, 26);
    VFX.addTrauma(0.5);
    el.bossVisualWrap.classList.add("is-hit");
    spawnFloatNumber(`${label} ${fmt(dmg)}!`, "is-weak", 50, 38);
    updateBossUI();
    setTimeout(() => el.bossVisualWrap.classList.remove("is-hit"), 220);
  }

  function dealGravityDamage(gravDmg, elem, label, bossPt) {
    state.boss.hp = Math.max(0, state.boss.hp - gravDmg);
    state.stats.totalDamage += gravDmg;
    VFX.spawnImpactExplosion(bossPt.x, bossPt.y, elem, 28);
    VFX.addTrauma(0.55);
    updateBossUI();
    spawnFloatNumber(`${label} -${fmt(gravDmg)}!`, "is-weak", 50, 38);
  }

  function reforgeBoard(pool, enhanceChance) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const elem = pool[(r * 2 + Math.floor(c / 3) + Math.floor(Math.random() * pool.length)) % pool.length];
        const orb = createOrb(elem, Math.random() < enhanceChance);
        orb.scale = 0.25;
        board[r][c] = orb;
        const pt = cellToShellXY(c, r);
        VFX.spawnOrbBurst(pt.x, pt.y, elem, false);
      }
    }
  }

  function convertBoardOrbs(fromElem, toElem, makeEnhanced = false, cleanseHazards = false) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (orb && orb.elem === fromElem) {
          orb.elem = toElem;
          if (makeEnhanced) orb.enhanced = true;
          if (cleanseHazards) { orb.frozen = false; orb.weathered = false; }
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
    if (!isVictory) {
      SoundFX.playDefeat();
      const consolation = 60 + state.waveIdx * 20;
      saveData.crystals += consolation;
      state.stats.earnedCrystals += consolation;
      persistSave();
    }

    const rank = isVictory ? (state.stats.maxCombo >= 7 ? "S" : (state.stats.maxCombo >= 5 ? "A" : "B")) : "C";
    el.resultRank.textContent = rank;
    el.resultTitle.textContent = isVictory ? "神域制霸！" : "星輝黯淡…";
    el.resultSubtitle.textContent = isVictory
      ? `你征服了終焉星神・阿斯特拉，完成全十關神域試煉！`
      : `倒在 ${state.boss.name} 面前！可先去抽卡或升級進化再戰！`;

    el.resultRewards.innerHTML = "";
    if (state.stats.earnedCrystals > 0) {
      const c = document.createElement("span");
      c.className = "reward-chip";
      c.textContent = `✦ 獲得星輝結晶 +${fmt(state.stats.earnedCrystals)}`;
      el.resultRewards.appendChild(c);
    }
    if (state.stats.earnedStones > 0) {
      const s = document.createElement("span");
      s.className = "reward-chip";
      s.textContent = `💎 獲得進化聖石 +${state.stats.earnedStones}`;
      el.resultRewards.appendChild(s);
    }

    el.statMaxCombo.textContent = `${state.stats.maxCombo} C`;
    el.statTotalDmg.textContent = fmt(state.stats.totalDamage);
    el.statTurns.textContent = `${state.turn} 回合`;
    el.btnEndless.hidden = !isVictory;
    el.resultModal.hidden = false;
  }

  function bindUIEvents() {
    el.btnStartGame.addEventListener("click", () => {
      el.titleModal.hidden = true;
      setupNewRun(false, 0);
      SoundFX.playSkill();
    });

    el.btnTitleStages.addEventListener("click", openStageModal);
    el.btnTitleGacha.addEventListener("click", openGachaModal);
    el.btnTitleHeroes.addEventListener("click", () => openHeroModal("team"));

    el.waveBadge.addEventListener("click", () => {
      if (phase === "IDLE" || phase === "TITLE") openStageModal();
    });
    el.btnCloseStageModal.addEventListener("click", () => { el.stageModal.hidden = true; });

    el.btnOpenGacha.addEventListener("click", () => {
      if (phase === "IDLE" || phase === "TITLE" || phase === "GAMEOVER") openGachaModal();
    });
    el.btnCloseGacha.addEventListener("click", () => { el.gachaModal.hidden = true; });
    el.btnGachaToTeam.addEventListener("click", () => { el.gachaModal.hidden = true; openHeroModal("team"); });
    el.btnPull1.addEventListener("click", () => executeGachaPull(1));
    el.btnPull10.addEventListener("click", () => executeGachaPull(10));
    el.btnSkipSummon.addEventListener("click", () => {
      if (summonSkipResolver) {
        const fn = summonSkipResolver;
        summonSkipResolver = null;
        fn();
      }
    });

    el.btnDragonCraft.addEventListener("click", () => {
      if (phase !== "IDLE") return;
      if (state.dcCharge < 100) {
        const pt = elemCenterToShellXY(el.btnDragonCraft);
        VFX.spawnBoardPopup(pt.x, pt.y - 24, `龍刻充能 ${Math.floor(state.dcCharge)}% (滿100%發動)`, "#e9d5ff");
        SoundFX.playPickup();
        return;
      }
      startDragonCraftMinigame();
    });

    el.btnOpenHeroes.addEventListener("click", () => {
      if (phase === "IDLE" || phase === "TITLE" || phase === "GAMEOVER") openHeroModal("team");
    });
    el.tabTeam.addEventListener("click", () => setHeroTab("team"));
    el.tabUpgrade.addEventListener("click", () => setHeroTab("upgrade"));
    el.btnHeroToGacha.addEventListener("click", () => { el.heroModal.hidden = true; openGachaModal(); });
    el.btnCloseHeroModal.addEventListener("click", () => { el.heroModal.hidden = true; });

    el.btnResetSave.addEventListener("click", () => {
      if (window.confirm("確定要重置所有英雄、抽卡保底、星輝結晶與通關紀錄嗎？")) {
        saveData = defaultSave();
        persistSave();
        syncTeamStatsFromSave(false);
        renderHeroModalHeader();
        renderTeamBuilderPane();
        renderUpgradeListPane();
      }
    });

    el.btnInspectBoss.addEventListener("click", openEnemyDossier);
    el.bossVisualWrap.addEventListener("click", openEnemyDossier);
    el.btnCloseEnemyModal.addEventListener("click", () => { el.enemyModal.hidden = true; });

    el.btnSound.addEventListener("click", () => {
      const on = SoundFX.setEnabled(!SoundFX.isEnabled());
      el.btnSound.textContent = on ? "🔊" : "🔇";
      el.btnSound.classList.toggle("is-off", !on);
    });

    el.btnReduceFx.addEventListener("click", () => {
      const reduced = VFX.setReducedFx(!VFX.isReducedFx());
      el.btnReduceFx.classList.toggle("is-off", reduced);
    });

    el.btnHelp.addEventListener("click", () => { el.helpModal.hidden = false; });
    el.btnCloseHelp.addEventListener("click", () => { el.helpModal.hidden = true; });

    el.btnSkillCancel.addEventListener("click", () => { el.skillDrawer.hidden = true; });
    el.skillDrawer.addEventListener("click", (e) => { if (e.target === el.skillDrawer) el.skillDrawer.hidden = true; });
    el.btnSkillCast.addEventListener("click", castSelectedSkill);

    el.btnRestart.addEventListener("click", () => setupNewRun(false, state.waveIdx));
    el.btnResultGacha.addEventListener("click", openGachaModal);
    el.btnResultHeroes.addEventListener("click", () => openHeroModal("team"));
    el.btnResultStages.addEventListener("click", openStageModal);
    el.btnEndless.addEventListener("click", () => setupNewRun(true, 0));
  }

  // ================= ASTRAL DRAGON CRAFT (5s INTERACTIVE MINIGAME) =================
  function updateDragonCraftUI() {
    const pct = Math.max(0, Math.min(100, Math.floor(state.dcCharge)));
    el.dcBtnFill.style.width = `${pct}%`;
    const ready = pct >= 100;
    el.btnDragonCraft.classList.toggle("is-ready", ready);
    el.dcBtnText.textContent = ready ? "🐉 MAX!" : `🐉 ${pct}%`;
  }

  function addDragonCraftCharge(amount) {
    const wasReady = state.dcCharge >= 100;
    state.dcCharge = Math.min(100, state.dcCharge + amount);
    updateDragonCraftUI();
    if (!wasReady && state.dcCharge >= 100) {
      SoundFX.playCombo(8, true);
      const pt = elemCenterToShellXY(el.btnDragonCraft);
      VFX.spawnBoardPopup(pt.x, pt.y - 26, "🐉 星輝龍刻 MAX!!", "#ffe991");
    }
  }

  async function startDragonCraftMinigame() {
    phase = "RESOLVING";
    state.dcCharge = 0;
    updateDragonCraftUI();

    const craft = DC_BY_ID[saveData.dragonCraftId] || DRAGON_CRAFTS[0];
    el.dcOverlayName.textContent = craft.name;
    el.dcHintText.textContent = `快速點擊發光符石與金色星核！（${craft.desc}）`;
    el.dcScoreVal.textContent = "0";
    el.dcChainText.textContent = "CHAIN ×1.0";
    el.dcTier1.className = "dc-tier-pill";
    el.dcTier2.className = "dc-tier-pill";
    el.dcTier3.className = "dc-tier-pill";
    el.dcTimerFill.style.transform = "scaleX(1)";
    el.dragonCraftOverlay.hidden = false;

    SoundFX.playSkill();
    VFX.addTrauma(0.45);

    const dcCanvas = el.dcCanvas;
    const dcCtx = dcCanvas.getContext("2d");
    const rect = dcCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    dcCanvas.width = Math.round(w * dpr);
    dcCanvas.height = Math.round(h * dpr);
    dcCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const DURATION_MS = 5000;
    const startTs = performance.now();
    let score = 0;
    let chain = 0;
    let lastHitTs = 0;
    const targets = [];
    const bursts = [];

    function spawnTarget() {
      const isGold = Math.random() < 0.24;
      const r = isGold ? 28 : 32;
      const pad = r + 14;
      targets.push({
        x: pad + Math.random() * Math.max(20, w - pad * 2),
        y: pad + Math.random() * Math.max(20, h - pad * 2),
        r,
        elem: isGold ? "light" : ORB_TYPES[Math.floor(Math.random() * 5)],
        isGold,
        born: performance.now(),
        ttl: isGold ? 1500 : 2100
      });
    }

    for (let i = 0; i < 7; i++) spawnTarget();

    const onTap = (e) => {
      const rBox = dcCanvas.getBoundingClientRect();
      const tx = e.clientX - rBox.left;
      const ty = e.clientY - rBox.top;
      const now = performance.now();

      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        if (Math.hypot(tx - t.x, ty - t.y) <= t.r * 1.32) {
          targets.splice(i, 1);
          chain = (now - lastHitTs < 750) ? Math.min(20, chain + 1) : 1;
          lastHitTs = now;
          const chainMult = 1 + Math.min(1.5, (chain - 1) * 0.12);
          const pts = Math.round((t.isGold ? 360 : 210) * chainMult * craft.scoreMult);
          score += pts;

          el.dcScoreVal.textContent = fmt(score);
          el.dcChainText.textContent = `CHAIN ×${chainMult.toFixed(1)}`;
          el.dcTier1.classList.toggle("is-lit", score >= 1500);
          el.dcTier2.classList.toggle("is-lit", score >= 3500);
          el.dcTier3.classList.toggle("is-lit-max", score >= 6000);

          SoundFX.playCombo(Math.min(12, chain), t.isGold);
          bursts.push({ x: t.x, y: t.y, color: t.isGold ? "#ffe985" : GameArt.ELEMENTS[t.elem].color, text: `+${pts}`, life: 0, maxLife: 0.45 });
          spawnTarget();
          break;
        }
      }
    };

    dcCanvas.addEventListener("pointerdown", onTap);

    await new Promise((resolve) => {
      let prev = performance.now();
      function frame(now) {
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        const elapsed = now - startTs;
        const remain = Math.max(0, DURATION_MS - elapsed);
        el.dcTimerFill.style.transform = `scaleX(${(remain / DURATION_MS).toFixed(4)})`;

        dcCtx.clearRect(0, 0, w, h);

        // Rotating cosmic ring backdrop
        dcCtx.save();
        dcCtx.translate(w * 0.5, h * 0.5);
        dcCtx.rotate(now * 0.0012);
        dcCtx.strokeStyle = "rgba(216, 169, 71, 0.22)";
        dcCtx.lineWidth = 2;
        dcCtx.setLineDash([12, 8]);
        dcCtx.beginPath();
        dcCtx.arc(0, 0, Math.min(w, h) * 0.38, 0, Math.PI * 2);
        dcCtx.stroke();
        dcCtx.restore();

        // Update & draw targets
        for (let i = targets.length - 1; i >= 0; i--) {
          const t = targets[i];
          const age = now - t.born;
          if (age >= t.ttl) {
            targets.splice(i, 1);
            spawnTarget();
            continue;
          }
          const popScale = age < 140 ? 0.3 + (age / 140) * 0.7 : 1;
          const pulse = 1 + 0.08 * Math.sin(now * 0.015 + i);
          const drawR = t.r * popScale * pulse;

          dcCtx.save();
          dcCtx.translate(t.x, t.y);
          const sprite = GameArt.getOrbSprite(t.elem, t.isGold, 128);
          dcCtx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
          if (t.isGold) {
            dcCtx.strokeStyle = "#fff5b8";
            dcCtx.lineWidth = 3;
            dcCtx.beginPath();
            dcCtx.arc(0, 0, drawR * 1.05, 0, Math.PI * 2);
            dcCtx.stroke();
          }
          dcCtx.restore();
        }

        // Bursts
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.life += dt;
          if (b.life >= b.maxLife) { bursts.splice(i, 1); continue; }
          const k = b.life / b.maxLife;
          dcCtx.save();
          dcCtx.globalAlpha = 1 - k;
          dcCtx.strokeStyle = b.color;
          dcCtx.lineWidth = 3 * (1 - k);
          dcCtx.beginPath();
          dcCtx.arc(b.x, b.y, 14 + k * 48, 0, Math.PI * 2);
          dcCtx.stroke();
          dcCtx.font = '900 18px "Cinzel", sans-serif';
          dcCtx.textAlign = "center";
          dcCtx.fillStyle = "#fff8d6";
          dcCtx.fillText(b.text, b.x, b.y - k * 28);
          dcCtx.restore();
        }

        if (remain <= 0) {
          dcCanvas.removeEventListener("pointerdown", onTap);
          resolve();
          return;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });

    el.dragonCraftOverlay.hidden = true;

    // Apply Tiered Dragon Craft Rewards!
    const tier = score >= 6000 ? 3 : (score >= 3500 ? 2 : (score >= 1500 ? 1 : 0));
    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    SoundFX.playVictory();
    VFX.addTrauma(0.65);

    if (tier === 0) {
      const heal = Math.round(state.playerMaxHp * (0.15 + craft.healBonus));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, 1.2 + craft.atkBonus);
      updatePlayerHpUI();
      updateBuffsUI();
      spawnFloatNumber(`🐉 龍刻微光 ATK×${state.buffs.atkMult.toFixed(1)}`, "is-normal", 50, 38);
    } else if (tier === 1) {
      const heal = Math.round(state.playerMaxHp * (0.25 + craft.healBonus));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, 1.4 + craft.atkBonus);
      if (craft.id === "astral") clearBoardHazards();
      updatePlayerHpUI();
      updateBuffsUI();
      spawnFloatNumber(`🐉 T1 龍刻！ATK×${state.buffs.atkMult.toFixed(1)} +${fmt(heal)}HP`, "is-weak", 50, 36);
    } else if (tier === 2) {
      const heal = Math.round(state.playerMaxHp * (0.45 + craft.healBonus));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, 1.8 + craft.atkBonus);
      state.boss.cd += 1;
      if (craft.id === "astral") clearBoardHazards();
      enhanceBottomRow(craft.rowElem);
      updateBossUI();
      updatePlayerHpUI();
      updateBuffsUI();
      spawnFloatNumber(`🐉 T2 龍脈爆發！ATK×${state.buffs.atkMult.toFixed(1)} 延遲+1`, "is-weak", 50, 34);
    } else {
      // Tier 3 MAX: Dragon Awakening!
      const heal = Math.round(state.playerMaxHp * Math.min(1, 0.70 + craft.healBonus));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      state.buffs.atkMult = Math.max(state.buffs.atkMult, 2.4 + craft.atkBonus);
      state.buffs.ignoreShield = true;
      state.boss.cd += 2;
      clearBoardHazards();
      enhanceBottomRow(craft.rowElem);
      dealGravityDamage(10000, "light", "🐉 T3 龍脈真傷", bossPt);
      updateBossUI();
      updatePlayerHpUI();
      updateBuffsUI();
      spawnFloatNumber(`✦ T3 龍脈覺醒！無視護盾 ATK×${state.buffs.atkMult.toFixed(1)}`, "is-weak", 50, 26);
    }

    await sleep(380);
    if (state.boss.hp <= 0) await handleBossDefeated();
    else phase = "IDLE";
  }

  function enhanceBottomRow(targetElem) {
    const r = ROWS - 1;
    for (let c = 0; c < COLS; c++) {
      const orb = board[r][c];
      if (!orb) continue;
      if (targetElem) orb.elem = targetElem;
      orb.enhanced = true;
      orb.frozen = false;
      orb.weathered = false;
      orb.scale = 1.35;
      const pt = cellToShellXY(c, r);
      VFX.spawnOrbBurst(pt.x, pt.y, orb.elem, true);
    }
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

      if (remain <= 0) finishDrag();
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
      const x = c * cellSize, y = r * cellSize;
      bCtx.fillStyle = filled ? `rgba(82, 255, 168, ${0.18 + 0.1 * pulse})` : `rgba(255, 212, 82, ${0.14 + 0.08 * pulse})`;
      bCtx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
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
    if (orb.frozen) {
      const r = drawSize * 0.45;
      bCtx.save();
      bCtx.fillStyle = "rgba(130, 232, 255, 0.28)";
      bCtx.strokeStyle = "#b8f6ff";
      bCtx.lineWidth = 2.4;
      bCtx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
        if (i === 0) bCtx.moveTo(px, py); else bCtx.lineTo(px, py);
      }
      bCtx.closePath(); bCtx.fill(); bCtx.stroke();
      bCtx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.moveTo(-r * 0.45, -r * 0.45); bCtx.lineTo(r * 0.45, r * 0.45);
      bCtx.moveTo(r * 0.45, -r * 0.45); bCtx.lineTo(-r * 0.45, r * 0.45);
      bCtx.stroke();
      bCtx.restore();
    }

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
      bCtx.strokeStyle = "#ffe6ff";
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(-r * 0.55, -r * 0.35); bCtx.lineTo(-r * 0.1, -r * 0.05);
      bCtx.lineTo(-r * 0.25, r * 0.1); bCtx.lineTo(r * 0.5, r * 0.42);
      bCtx.stroke();
      bCtx.restore();
    }
  }

  function drawBoard(now) {
    bCtx.clearRect(0, 0, boardW, boardH);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        bCtx.fillStyle = (r + c) % 2 === 0 ? "#121831" : "#0b1022";
        bCtx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        bCtx.strokeStyle = "rgba(216, 169, 71, 0.08)";
        bCtx.lineWidth = 1;
        bCtx.strokeRect(c * cellSize + 0.5, r * cellSize + 0.5, cellSize - 1, cellSize - 1);
      }
    }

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
