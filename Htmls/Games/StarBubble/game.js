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
      bio: "曾為星穹最耀眼的晨星熾天使，因窺見終焉混沌而墮入深淵，以漆黑羽翼與禁咒守護世界最後的平衡。",
      skillName: "墜天審判",
      getSkillDesc: (evo) => `直接削減敵人 ${evo === 7 ? "28%" : "22%"} 當前生命，將光珠與心珠轉化為暗強化珠並淨化異常！`
    },

    // --- 5 Brand-New v3.0 SSR / UR Heroes (Total 15 Heroes!) ---
    {
      id: "crimsonBlade",
      rarity: "SSR",
      starter: false,
      elem: "fire",
      names: { 5: "紅蓮劍姬・緋櫻", 6: "緋炎劍聖・緋櫻", 7: "紅蓮鬼神・緋櫻【神化】" },
      img: "assets/hero-crimson-blade.jpg",
      evoImg: "assets/hero-crimson-blade.jpg",
      baseAtk: 2260,
      baseCd: 5,
      leaderName: "紅蓮連斬",
      leaderDesc: "火／暗屬攻擊 ×4.0（其餘 ×2.4），達成 6 Combo 全隊再 ×1.4（最高 ×5.6）！",
      bio: "出身東方紅蓮劍宗的天才女劍士，揮刀時櫻花化作烈焰漫天飛舞，一閃之間能斬裂任何結界。",
      skillName: "紅蓮十字斬",
      getSkillDesc: (evo) => `隨機將 6 顆非火符石轉化為「火強化珠」，並對敵人造成 ${evo === 7 ? "16,000" : "12,000"} 火屬性斬擊！`
    },
    {
      id: "frostQueen",
      rarity: "UR",
      starter: false,
      elem: "water",
      names: { 5: "冰霜女皇・芙蕾雅", 6: "極寒女帝・芙蕾雅", 7: "永凍星后・芙蕾雅【神化】" },
      img: "assets/hero-frost-queen.jpg",
      evoImg: "assets/hero-frost-queen.jpg",
      baseAtk: 2580,
      baseCd: 6,
      leaderName: "絕對零度",
      leaderDesc: "全隊攻擊 ×3.5，同時消水與心珠再 ×1.8（最高 ×6.3），且常駐受到傷害減免 20%！",
      bio: "統御極北冰晶王座的永凍女皇，一念之間即可凍結時間與暴風雪，是攻守兼備的頂級星神。",
      skillName: "永凍聖域",
      getSkillDesc: (evo) => `敵人延遲 +${evo === 7 ? 3 : 2} CD、淨化全盤異常，並將木珠與暗珠轉化為水／心強化珠！`
    },
    {
      id: "stormGod",
      rarity: "SSR",
      starter: false,
      elem: "wood",
      names: { 5: "雷嵐戰神・索爾", 6: "轟雷武神・索爾", 7: "天霆戰帝・索爾【神化】" },
      img: "assets/hero-storm-god.jpg",
      evoImg: "assets/hero-storm-god.jpg",
      baseAtk: 2240,
      baseCd: 5,
      leaderName: "雷霆萬鈞",
      leaderDesc: "木／光屬攻擊 ×4.2（其餘 ×2.4），單組消除 ≥5 顆再 ×1.3（最高 ×5.46）！",
      bio: "駕馭翡翠暴風與金色神雷的古老戰神，豪邁無畏，最擅長以壓倒性的雷霆擊碎巨龍鱗甲。",
      skillName: "神雷轟頂",
      getSkillDesc: (evo) => `削減敵人 ${evo === 7 ? "24%" : "20%"} 當前生命，且本回合全隊攻擊力提升為 ×${evo === 7 ? "2.5" : "2.2"}！`
    },
    {
      id: "sunPriest",
      rarity: "SSR",
      starter: false,
      elem: "light",
      names: { 5: "太陽神官・阿波羅", 6: "烈陽大祭司・阿波羅", 7: "永晝聖神・阿波羅【神化】" },
      img: "assets/hero-sun-priest.jpg",
      evoImg: "assets/hero-sun-priest.jpg",
      baseAtk: 2190,
      baseCd: 5,
      leaderName: "輝煌聖域",
      leaderDesc: "轉珠時間永久 +2.0 秒！同時消除 4 種以上攻擊屬性全隊攻擊 ×5.4！",
      bio: "星輝神殿的首席太陽祭司，能將無盡陽光化為治癒與守護結界，引領迷途旅人跨越混沌。",
      skillName: "聖陽加護",
      getSkillDesc: (evo) => `立即回復 ${evo === 7 ? "85%" : "65%"} HP、全盤淨化，並使本回合受到敵人傷害減半 50%！`
    },
    {
      id: "chaosDragon",
      rarity: "UR",
      starter: false,
      elem: "dark",
      names: { 5: "混沌龍帝・巴哈姆特零", 6: "滅世龍皇・巴哈姆特零", 7: "創世混沌龍・零【神化】" },
      img: "assets/hero-chaos-dragon.jpg",
      evoImg: "assets/hero-chaos-dragon.jpg",
      baseAtk: 2700,
      baseCd: 6,
      leaderName: "混沌毀滅",
      leaderDesc: "全隊攻擊 ×3.8，達成 7 Combo 再 ×2.0（最高 ×7.6 全遊最高極限火力倍率！）",
      bio: "誕生於宇宙原初裂縫的混沌龍帝化身，體內流淌著毀滅與重生的雙重星炎，唯最強轉珠師方能駕馭。",
      skillName: "零界滅世",
      getSkillDesc: (evo) => `【終極破盾】本回合無視一切護盾、削減敵人 ${evo === 7 ? "30%" : "25%"} 生命，並將全盤面化為強化珠！`
    }
  ];

  const HERO_BIOS = {
    fire: "自幼與炎龍締結契約的皇家騎士團長，揮舞星炎大劍守護神域前線，永遠衝鋒在最前方。",
    water: "星海聖殿的銀翼聖女，擅長以冰晶星術撫平戰友傷口並淨化一切邪惡詛咒。",
    wood: "守護世界樹千年的精靈遊俠，能操控時間微風，為隊友爭取最珍貴的思考瞬間。",
    light: "降臨凡間的六翼熾天使，聖光所至之處萬邪退散，能瞬間點燃全隊的極限潛能。",
    dark: "潛行於月蝕之影中的神秘刺客，精通空間裂隙術式，能於絕境中重鑄整個戰場盤面。",
    phoenix: "歷經九次涅槃重生的不死火鳳女帝，只要她立於隊伍之首，絕境亦無法吞噬希望。",
    samurai: "漂泊於蒼藍怒海的孤高劍豪，劍意如流水綿延不絕，大幅延長轉珠節奏掌控全場。",
    emerald: "繼承遠古翡翠龍王血脈的尊貴龍姬，凝聚龐大連珠時將喚醒毀天滅地的翠嵐龍息。",
    celestial: "掌管星河運轉的創世星女，光翼展開之時萬盾皆碎，被譽為神域最強的破盾救世主。"
  };

  const HERO_BY_ID = Object.fromEntries(HERO_CATALOG.map((h) => [h.id, h]));

  // 3 Equippable Astral Dragon Crafts (星輝龍刻)
  const DRAGON_CRAFTS = [
    { id: "eternal", name: "✨ 終焉龍核", short: "✨ 終焉龍核", desc: "計分 +20%，輕鬆達 T3 無視護盾", scoreMult: 1.2, atkBonus: 0, healBonus: 0, rowElem: null },
    { id: "crimson", name: "🔥 烈焰龍紋", short: "🔥 烈焰龍紋", desc: "增傷 +0.4×，底排轉火強化珠", scoreMult: 1.0, atkBonus: 0.4, healBonus: 0, rowElem: "fire" },
    { id: "astral",  name: "💧 星潮龍印", short: "💧 星潮龍印", desc: "回復 +25%，淨化並底排轉心珠", scoreMult: 1.0, atkBonus: 0, healBonus: 0.25, rowElem: "heart" }
  ];
  const DC_BY_ID = Object.fromEntries(DRAGON_CRAFTS.map((d) => [d.id, d]));

  // 4 Legendary Friend Support Leaders (雙隊長疊加)
  const FRIEND_LEADERS = [
    { id: "apollo",  name: "⚔ 烈陽・阿波羅", desc: "全隊 ×1.5，5C 再 ×1.25", atkBase: 1.5, combo5Bonus: 1.25, hpMult: 1.0, moveMs: 0, autoHealPct: 0, crystalMult: 1.0 },
    { id: "chronos", name: "⏱ 時光・克洛諾斯", desc: "轉珠 +2.0s，全隊 ×1.35", atkBase: 1.35, combo5Bonus: 1.0, hpMult: 1.0, moveMs: 2000, autoHealPct: 0, crystalMult: 1.0 },
    { id: "gaia",    name: "💚 生命・蓋亞", desc: "生命 ×1.35，每回自回 10%", atkBase: 1.3, combo5Bonus: 1.0, hpMult: 1.35, moveMs: 0, autoHealPct: 0.1, crystalMult: 1.0 },
    { id: "freya",   name: "✨ 幸運・芙蕾雅", desc: "全隊 ×1.3，結晶掉落 +35%", atkBase: 1.3, combo5Bonus: 1.0, hpMult: 1.0, moveMs: 0, autoHealPct: 0, crystalMult: 1.35 }
  ];
  const FRIEND_BY_ID = Object.fromEntries(FRIEND_LEADERS.map((f) => [f.id, f]));

  // 10 Achievements with Claimable Rewards
  const ACHIEVEMENTS = [
    { id: "c5",       title: "初試啼聲",   desc: "單回合達成 5 Combo 以上",           crystals: 150, stones: 0 },
    { id: "c8",       title: "轉珠大師",   desc: "單回合達成 8 Combo 以上",           crystals: 300, stones: 1 },
    { id: "c10",      title: "神域連擊王", desc: "單回合達成 10 Combo 以上",          crystals: 500, stones: 2 },
    { id: "dmg100k",  title: "十萬重擊",   desc: "單次戰鬥累計造成 100,000 以上傷害", crystals: 250, stones: 0 },
    { id: "puzzle",   title: "拼圖破陣者", desc: "成功擊破「神域拼圖盾」1 次",        crystals: 250, stones: 1 },
    { id: "dcmax",    title: "龍脈覺醒",   desc: "星輝龍刻小遊戲達成 T3 MAX (6000分)", crystals: 350, stones: 1 },
    { id: "pull10",   title: "星輝召喚師", desc: "累計進行 10 次星輝召喚",            crystals: 300, stones: 1 },
    { id: "getssr",   title: "神話降臨",   desc: "召喚獲得任一位 SSR 或 UR 英雄",     crystals: 300, stones: 0 },
    { id: "evo1",     title: "神化之路",   desc: "將任一位英雄進化至 ★6 或 ★7",       crystals: 400, stones: 2 },
    { id: "clear10",  title: "終焉制霸者", desc: "擊敗最終首領「終焉星神・阿斯特拉」", crystals: 1000, stones: 3 }
  ];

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
      hp: 42000, atk: 5000, cd: 2, reward: { crystals: 260, evoStones: 1 },
      shield: { type: "minCluster", required: 5, shortLabel: "⛓ 五連珠盾", icon: "⛓", ruleText: "五連珠盾：單組消除 5 顆以上同色珠（5連／L／T／十字）才可破防！", tip: "火屬「龍焰轉換」或 SSR 翡翠龍姬隊長技可輕鬆打出超暴力五連爆發！" },
      hazard: null, traits: ["⛓ 單組 5+ 連珠盾"],
      phase2: {
        nameSuffix: "【狂暴二階】",
        hpRatio: 0.65,
        atkMult: 1.15,
        shield: { type: "combo", required: 5, shortLabel: "🛡 5+ COMBO 盾", icon: "🔥", ruleText: "狂暴二階・5+ Combo 盾：達成 5 Combo 以上即可徹底擊殺！" },
        hazard: null,
        traits: ["🔥 狂暴二階", "🛡 5+ COMBO 盾"]
      }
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
      hp: 76000, atk: 6100, cd: 2, reward: { crystals: 440, evoStones: 1 },
      shield: { type: "elemPairCombo", requiredElems: ["fire", "water"], requiredCombo: 4, shortLabel: "🔥💧 水火同消 4C 盾", icon: "🔥", ruleText: "水火同消 4C 盾：同時消除「火珠＋水珠」且達 4 Combo 以上才可破防！", tip: "確保盤面各有一組 3 連火珠與水珠，並堆到 4C 破防！" },
      hazard: null, traits: ["🔥💧 水火同消", "🛡 4+ COMBO 盾"],
      phase2: {
        nameSuffix: "【熔岩覺醒】",
        hpRatio: 0.65,
        atkMult: 1.18,
        shield: { type: "minCluster", required: 5, shortLabel: "⚡ 風化五連盾", icon: "🔥", ruleText: "熔岩覺醒：避開風化雷珠並單組消除 ≥5 顆破防！" },
        hazard: "weathered",
        traits: ["🔥 熔岩覺醒", "⛓ 五連珠盾", "⚡ 風化雷珠"]
      }
    },
    {
      chapter: "第二章・聖殿審判", code: "2-4", name: "深淵海皇・利維坦", elem: "water",
      img: "assets/boss-leviathan.jpg", fallbackImg: "assets/boss-water.jpg", aura: "rgba(24, 198, 255, 0.52)",
      hp: 88000, atk: 6400, cd: 3, reward: { crystals: 520, evoStones: 1 },
      shield: { type: "combo", required: 6, shortLabel: "❄ 冰封 6C 盾", icon: "❄", ruleText: "冰封 6C 盾：每回合冰封符石，須達成 6 Combo 以上才可破防！", tip: "CD 3 給予充裕準備回合，搭配木屬延時或滄瀾劍豪輕鬆 6C！" },
      hazard: "freeze", traits: ["🛡 6+ COMBO 盾", "❄ 冰封符石"],
      phase2: {
        nameSuffix: "【深淵覺醒】",
        hpRatio: 0.65,
        atkMult: 1.15,
        shield: { type: "puzzle", shortLabel: "🌊 深淵拼圖盾", icon: "🧩", ruleText: "深淵覺醒：以同色珠填滿金色拼圖框並消除破防！" },
        hazard: "freeze",
        traits: ["🌊 深淵覺醒", "🧩 拼圖盾", "❄ 冰封符石"]
      }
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
      hp: 122000, atk: 7200, cd: 2, reward: { crystals: 680, evoStones: 2 },
      shield: { type: "puzzle", shortLabel: "⚡ 風化拼圖盾", icon: "🧩", ruleText: "風化拼圖盾：避開風化雷珠並用同色填滿金色拼圖框消除，破防且 1.15× 暴擊！", tip: "若風化珠擋路，直接開賽蓮／諾克斯淨化，或用 UR 露米娜「創世星輝」直接無視護盾！" },
      hazard: "weathered", traits: ["🧩 4格拼圖盾", "⚡ 風化雷珠"],
      phase2: {
        nameSuffix: "【夜神狂暴】",
        hpRatio: 0.65,
        atkMult: 1.15,
        shield: { type: "combo", required: 6, shortLabel: "⚡ 狂暴 6C 盾", icon: "⚡", ruleText: "夜神狂暴：避開風化雷珠並達成 6 Combo 以上破防！" },
        hazard: "weathered",
        traits: ["🌙 夜神狂暴", "🛡 6+ COMBO 盾", "⚡ 風化雷珠"]
      }
    },
    {
      chapter: "第三章・終焉星域", code: "3-3", name: "終焉星神・阿斯特拉", elem: "dark",
      img: "assets/boss-dark.jpg", fallbackImg: "assets/boss-dark.jpg", aura: "rgba(224, 138, 255, 0.58)",
      hp: 150000, atk: 7600, cd: 2, reward: { crystals: 1100, evoStones: 3 },
      shield: { type: "dualComboPuzzle", requiredCombo: 6, shortLabel: "✦ 終焉雙重神盾", icon: "✦", ruleText: "雙重神盾：達成「6+ Combo」或「拼圖盾」擇一削盾 75%，兩項全達 1.35× 破防暴擊！", tip: "帶上抽到的 SSR/UR 英雄並進化神化，開「創世星輝」或「星輝龍刻」一舉轟殺！" },
      hazard: null, traits: ["🛡 6+ COMBO 盾", "🧩 星域拼圖盾"],
      phase2: {
        nameSuffix: "【終焉真身】",
        hpRatio: 0.72,
        atkMult: 1.2,
        shield: { type: "combo", required: 7, shortLabel: "✦ 終焉 7C 審判盾", icon: "✦", ruleText: "終焉真身降臨！須達成 7 Combo 以上（或開龍刻／無視護盾技）才可徹底擊破！" },
        hazard: "weathered",
        traits: ["✦ 終焉真身", "🛡 7+ COMBO 盾", "⚡ 風化雷珠"]
      }
    },
    // --- Chapter 4: 混沌神域 (Stages 11 ~ 14 Endgame Challenge!) ---
    {
      chapter: "第四章・混沌神域", code: "4-1", name: "炎霜雙頭巨龍・奇美拉", elem: "fire",
      img: "assets/boss-chimera.jpg", fallbackImg: "assets/boss-dragon-fire.jpg", aura: "rgba(255, 86, 86, 0.56)",
      hp: 185000, atk: 8000, cd: 2, reward: { crystals: 720, evoStones: 2 },
      shield: { type: "elemPairCombo", requiredElems: ["fire", "water"], requiredCombo: 5, shortLabel: "🔥💧 冰火 5C 盾", icon: "🔥", ruleText: "冰火雙首盾：同時消除「火珠＋水珠」且達 5 Combo 以上破防！", tip: "雙頭龍攻勢猛烈，可帶冰霜女皇或太陽神官減傷，同時確保水火 5C 破防！" },
      hazard: null, traits: ["🔥💧 水火同消", "🛡 5+ COMBO 盾"],
      phase2: {
        nameSuffix: "【極寒暴走】", hpRatio: 0.7, atkMult: 1.15,
        shield: { type: "combo", required: 6, shortLabel: "❄ 冰封 6C 盾", icon: "❄", ruleText: "極寒暴走：每回合冰封符石，須達 6 Combo 以上才可破防！" },
        hazard: "freeze", traits: ["❄ 極寒暴走", "🛡 6+ COMBO 盾", "❄ 冰封符石"]
      }
    },
    {
      chapter: "第四章・混沌神域", code: "4-2", name: "審判機神・梅塔特隆", elem: "light",
      img: "assets/boss-metatron.jpg", fallbackImg: "assets/boss-seraph.jpg", aura: "rgba(255, 224, 96, 0.58)",
      hp: 220000, atk: 8400, cd: 2, reward: { crystals: 820, evoStones: 2 },
      shield: { type: "enhancedMinCluster", required: 5, shortLabel: "★ 機神強化五連盾", icon: "★", ruleText: "機神結界：須同時「消除強化珠」且「單組 ≥5 顆」才可破防！", tip: "建議開轉強化珠技搭配五連，或善用 L 字消解鎖＋星輝龍刻！" },
      hazard: null, traits: ["★ 強化盾", "⛓ 單組 5+ 連珠"],
      phase2: {
        nameSuffix: "【光翼展開】", hpRatio: 0.72, atkMult: 1.18,
        shield: { type: "puzzle", shortLabel: "⚡ 風化拼圖盾", icon: "🧩", ruleText: "光翼展開：避開風化雷珠並以同色填滿金色拼圖框消除破防！" },
        hazard: "weathered", traits: ["✨ 光翼展開", "🧩 4格拼圖盾", "⚡ 風化雷珠"]
      }
    },
    {
      chapter: "第四章・混沌神域", code: "4-3", name: "虛空古神・克蘇魯", elem: "water",
      img: "assets/boss-eldritch.jpg", fallbackImg: "assets/boss-leviathan.jpg", aura: "rgba(44, 212, 255, 0.58)",
      hp: 260000, atk: 8800, cd: 2, reward: { crystals: 950, evoStones: 3 },
      shield: { type: "multiElem", required: 4, shortLabel: "❄ 深海四屬盾", icon: "❄", ruleText: "深海四屬盾：同時消除 4 種以上不同攻擊屬性才可破防！", tip: "帶「五色創世陣」或太陽神官隊長，同時消 4 屬即可破防並觸發高倍暴擊！" },
      hazard: "freeze", traits: ["🌈 4 屬同消盾", "❄ 冰封符石"],
      phase2: {
        nameSuffix: "【深淵甦醒】", hpRatio: 0.75, atkMult: 1.18,
        shield: { type: "combo", required: 7, shortLabel: "❄ 冰封 7C 盾", icon: "❄", ruleText: "深淵甦醒：冰封干擾下達成 7 Combo 以上（或開破盾技）才可擊破！" },
        hazard: "freeze", traits: ["🌊 深淵甦醒", "🛡 7+ COMBO 盾", "❄ 冰封符石"]
      }
    },
    {
      chapter: "第四章・混沌神域", code: "4-4", name: "創世混沌神・奧米加【EX】", elem: "dark",
      img: "assets/boss-dark.jpg", fallbackImg: "assets/boss-dark.jpg", aura: "rgba(232, 121, 249, 0.65)",
      hp: 320000, atk: 9500, cd: 2, reward: { crystals: 1500, evoStones: 4 },
      shield: { type: "dualComboPuzzle", requiredCombo: 6, shortLabel: "✦ 混沌雙重神盾", icon: "✦", ruleText: "混沌雙重盾：達 6C 或完成拼圖擇一削盾 75%，雙達 1.35× 破防暴擊！", tip: "全遊戲最高難度 EX 隱藏首領！請善用 ★7 神化英雄、雙隊長、十字心減傷 50% 與星輝龍刻！" },
      hazard: null, traits: ["🛡 6+ COMBO 盾", "🧩 星域拼圖盾"],
      phase2: {
        nameSuffix: "【零界降臨】", hpRatio: 0.8, atkMult: 1.2,
        shield: { type: "comboEnhanced", requiredCombo: 7, shortLabel: "✦ 7C＋強化究極盾", icon: "✦", ruleText: "零界究極盾：須同時達成「7+ Combo」且「消除強化珠」才可破防！" },
        hazard: "weathered", traits: ["✦ 零界降臨", "🛡 7+ COMBO＋強化盾", "⚡ 風化雷珠"]
      }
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
    btnAchieve: document.getElementById("btnAchieve"),
    achieveDot: document.getElementById("achieveDot"),
    btnBgm: document.getElementById("btnBgm"),
    btnSound: document.getElementById("btnSound"),
    btnReduceFx: document.getElementById("btnReduceFx"),
    btnHelp: document.getElementById("btnHelp"),
    btnInspectBoss: document.getElementById("btnInspectBoss"),
    bossElemChip: document.getElementById("bossElemChip"),
    bossName: document.getElementById("bossName"),
    bossPhaseGems: document.getElementById("bossPhaseGems"),
    bossTraits: document.getElementById("bossTraits"),
    bossCdBadge: document.getElementById("bossCdBadge"),
    bossCdValue: document.getElementById("bossCdValue"),
    shieldBanner: document.getElementById("shieldBanner"),
    shieldIcon: document.getElementById("shieldIcon"),
    shieldText: document.getElementById("shieldText"),
    bossVisualWrap: document.getElementById("bossVisualWrap"),
    bossAura: document.getElementById("bossAura"),
    bossShieldHalo: document.getElementById("bossShieldHalo"),
    shieldFxBanner: document.getElementById("shieldFxBanner"),
    shieldFxTitle: document.getElementById("shieldFxTitle"),
    shieldFxSub: document.getElementById("shieldFxSub"),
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
    friendRow: document.getElementById("friendRow"),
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
    btnBoardHint: document.getElementById("btnBoardHint"),
    synergyBox: document.getElementById("synergyBox"),
    practiceBar: document.getElementById("practiceBar"),
    btnPracUndo: document.getElementById("btnPracUndo"),
    btnPracShuffle: document.getElementById("btnPracShuffle"),
    btnPracInfTime: document.getElementById("btnPracInfTime"),
    btnPracPuzzle: document.getElementById("btnPracPuzzle"),
    btnPracExit: document.getElementById("btnPracExit"),
    boardCanvas: document.getElementById("boardCanvas"),
    skillDrawer: document.getElementById("skillDrawer"),
    skillDrawerImg: document.getElementById("skillDrawerImg"),
    skillDrawerElem: document.getElementById("skillDrawerElem"),
    skillDrawerName: document.getElementById("skillDrawerName"),
    skillDrawerHero: document.getElementById("skillDrawerHero"),
    skillDrawerCd: document.getElementById("skillDrawerCd"),
    skillDrawerDesc: document.getElementById("skillDrawerDesc"),
    btnSkillCancel: document.getElementById("btnSkillCancel"),
    btnSkillInspectHero: document.getElementById("btnSkillInspectHero"),
    btnSkillCast: document.getElementById("btnSkillCast"),
    heroDetailModal: document.getElementById("heroDetailModal"),
    heroDetailArtWrap: document.getElementById("heroDetailArtWrap"),
    heroDetailImg: document.getElementById("heroDetailImg"),
    heroDetailRarity: document.getElementById("heroDetailRarity"),
    btnToggleHeroArt: document.getElementById("btnToggleHeroArt"),
    heroDetailElem: document.getElementById("heroDetailElem"),
    heroDetailName: document.getElementById("heroDetailName"),
    heroDetailStar: document.getElementById("heroDetailStar"),
    heroDetailLv: document.getElementById("heroDetailLv"),
    heroDetailAtk: document.getElementById("heroDetailAtk"),
    heroDetailCd: document.getElementById("heroDetailCd"),
    heroDetailLb: document.getElementById("heroDetailLb"),
    heroDetailBio: document.getElementById("heroDetailBio"),
    heroDetailLeaderTitle: document.getElementById("heroDetailLeaderTitle"),
    heroDetailLeaderDesc: document.getElementById("heroDetailLeaderDesc"),
    heroDetailSkillTitle: document.getElementById("heroDetailSkillTitle"),
    heroDetailSkillDesc: document.getElementById("heroDetailSkillDesc"),
    btnCloseHeroDetail: document.getElementById("btnCloseHeroDetail"),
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
    btnTitlePractice: document.getElementById("btnTitlePractice"),
    btnTitleDaily: document.getElementById("btnTitleDaily"),
    btnTitleAchieve: document.getElementById("btnTitleAchieve"),
    btnTitleCompendium: document.getElementById("btnTitleCompendium"),
    btnHeroToCompendium: document.getElementById("btnHeroToCompendium"),
    compendiumModal: document.getElementById("compendiumModal"),
    compBonusBanner: document.getElementById("compBonusBanner"),
    tabCompHeroes: document.getElementById("tabCompHeroes"),
    tabCompBosses: document.getElementById("tabCompBosses"),
    compList: document.getElementById("compList"),
    btnExportSave: document.getElementById("btnExportSave"),
    btnImportSave: document.getElementById("btnImportSave"),
    btnCloseCompendium: document.getElementById("btnCloseCompendium"),
    achieveModal: document.getElementById("achieveModal"),
    achieveSummary: document.getElementById("achieveSummary"),
    achieveList: document.getElementById("achieveList"),
    btnClaimAllAchieve: document.getElementById("btnClaimAllAchieve"),
    btnCloseAchieve: document.getElementById("btnCloseAchieve"),
    achieveToast: document.getElementById("achieveToast"),
    achieveToastTitle: document.getElementById("achieveToastTitle"),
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
      totalPulls: 0,
      gachaBonusClaimed: true,
      dragonCraftId: "eternal",
      friendId: "apollo",
      clearedStages: [],
      achievements: {},
      dailyBest: {},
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
        totalPulls: typeof parsed.totalPulls === "number" ? parsed.totalPulls : 0,
        gachaBonusClaimed: Boolean(parsed.gachaBonusClaimed),
        dragonCraftId: parsed.dragonCraftId && DC_BY_ID[parsed.dragonCraftId] ? parsed.dragonCraftId : "eternal",
        friendId: parsed.friendId && FRIEND_BY_ID[parsed.friendId] ? parsed.friendId : "apollo",
        clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
        achievements: parsed.achievements && typeof parsed.achievements === "object" ? parsed.achievements : {},
        dailyBest: parsed.dailyBest && typeof parsed.dailyBest === "object" ? parsed.dailyBest : {},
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

  function getCompendiumBonuses() {
    const ownedHeroes = Object.values(saveData.heroes || {}).filter((h) => h && h.owned).length;
    const clearedBosses = (saveData.clearedStages || []).length;
    return {
      ownedHeroes,
      clearedBosses,
      atkPct: ownedHeroes * 4,
      hpPct: clearedBosses * 3,
      atkMult: 1 + ownedHeroes * 0.04,
      hpMult: 1 + clearedBosses * 0.03
    };
  }

  function computeHeroRuntimeStats(heroId) {
    const def = HERO_BY_ID[heroId] || HERO_CATALOG[0];
    const prog = saveData.heroes[def.id] || { owned: false, lv: 1, evo: 5, lb: 0 };
    const lv = Math.max(1, Math.min(50, prog.lv || 1));
    const evo = prog.evo >= 7 ? 7 : (prog.evo >= 6 ? 6 : 5);
    const lb = prog.lb || 0;
    const evoAtkMult = evo === 7 ? 1.75 : (evo === 6 ? 1.35 : 1.0);
    const lbMult = 1 + lb * 0.08;
    const compBonus = getCompendiumBonuses();
    const atk = Math.round((def.baseAtk + (lv - 1) * 95) * evoAtkMult * lbMult * compBonus.atkMult);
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

  function computeTeamSynergy() {
    const teamDefs = saveData.team.map((id) => HERO_BY_ID[id]).filter(Boolean);
    const elemCounts = { fire: 0, water: 0, wood: 0, light: 0, dark: 0 };
    let highRarityCount = 0;
    teamDefs.forEach((d) => {
      if (elemCounts[d.elem] !== undefined) elemCounts[d.elem]++;
      if (d.rarity === "SSR" || d.rarity === "UR") highRarityCount++;
    });

    const tags = [];
    let allAtkMult = 1.0;
    let rcvMult = 1.0;
    let turnDcBonus = 0;
    let startCdReduction = 0;
    const elemAtkMult = { fire: 1, water: 1, wood: 1, light: 1, dark: 1 };

    if (Object.values(elemCounts).every((n) => n >= 1)) {
      allAtkMult *= 1.2;
      turnDcBonus += 8;
      tags.push("🌈 五色創世陣（全攻+20%・每回龍刻+8%）");
    }
    if (elemCounts.fire >= 2) {
      elemAtkMult.fire *= 1.35;
      tags.push("🔥 烈焰共鳴陣（火攻+35%）");
    }
    if (elemCounts.water >= 2) {
      elemAtkMult.water *= 1.35;
      rcvMult *= 1.25;
      tags.push("💧 蒼海共鳴陣（水攻+35%・回復+25%）");
    }
    if (highRarityCount >= 2) {
      allAtkMult *= 1.15;
      startCdReduction = 2;
      tags.push("✨ 神話降臨陣（全攻+15%・開場CD-2）");
    }

    return { tags, allAtkMult, rcvMult, turnDcBonus, startCdReduction, elemAtkMult };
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
    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    const compBonus = getCompendiumBonuses();
    const syn = computeTeamSynergy();
    hp = Math.round(hp * friend.hpMult * compBonus.hpMult);
    rcv = Math.round(rcv * syn.rcvMult);
    return { hp, rcv };
  }

  function getLeaderMoveTimeBonusMs() {
    const leaderId = saveData.team[0];
    let ms = 0;
    if (leaderId === "samurai") ms += 2500;
    else if (leaderId === "sunPriest") ms += 2000;
    else if (leaderId === "wood") ms += 1500;
    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    ms += friend.moveMs;
    return ms;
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
    practiceMode: false,
    practiceInfTime: true,
    practicePuzzle: false,
    practiceSnapshot: null,
    dailyMode: false,
    dailyTurnsLeft: 0,
    hintPath: null,
    hintExpiresAt: 0,
    boss: null,
    heroes: [],
    puzzleCells: [],
    buffs: { atkMult: 1, extraTimeMs: 0, ignoreShield: false, dmgReduce: 0 },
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
    updateAchieveNotifDot();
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
    const syn = computeTeamSynergy();
    state.heroes = saveData.team.map((id) => {
      const rt = computeHeroRuntimeStats(id);
      const startCd = Math.max(0, rt.maxCd - 2 - syn.startCdReduction);
      const cd = prevMap[id] !== undefined ? Math.min(prevMap[id], rt.maxCd) : startCd;
      return { ...rt, cd, pendingDmg: 0 };
    });

    el.rcvChip.textContent = `RCV ${fmt(state.playerRcv)}`;
    buildTeamUI();
    updatePlayerHpUI(true);
    resetTimerBar();
  }

  function setupNewRun(isEndless = false, startWaveIdx = 0) {
    state.practiceMode = false;
    state.dailyMode = false;
    state.practiceSnapshot = null;
    el.practiceBar.hidden = true;
    SoundFX.setBgmMode("normal");

    state.endlessLevel = isEndless ? state.endlessLevel + 1 : 0;
    state.waveIdx = startWaveIdx;
    state.turn = 1;
    state.waveTurns = 0;
    state.dcCharge = 40;
    state.gutsUsed = false;
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false, dmgReduce: 0 };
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

    // Featured UR + top SSR preview row (5 slots)
    const featured = HERO_CATALOG.filter((h) => h.rarity === "UR").concat(HERO_CATALOG.filter((h) => h.rarity === "SSR")).slice(0, 5);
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
    saveData.totalPulls = (saveData.totalPulls || 0) + count;
    const results = [];
    let hasHigh = false;
    for (let i = 0; i < count; i++) {
      const forceHigh = count === 10 && i === 9 && !hasHigh;
      const r = rollOneHero(forceHigh);
      if (r.hero.rarity === "SSR" || r.hero.rarity === "UR") hasHigh = true;
      results.push(r);
    }

    if (saveData.totalPulls >= 10) unlockAchievement("pull10");
    if (hasHigh) unlockAchievement("getssr");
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
      card.style.cursor = "pointer";
      card.title = "點擊放大檢視角色詳情";
      card.addEventListener("click", () => openHeroDetailModal(h.id));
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
      cd: base.cd,
      inPhase2: false
    };

    el.bossVisualWrap.classList.remove("is-phase2");
    renderBossPhaseGems();
    SoundFX.setBgmMode("normal");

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
      el.shieldBanner.classList.remove("is-broken", "is-failed");
      el.shieldIcon.textContent = b.shield.icon;
      el.shieldText.textContent = b.shield.ruleText;
      el.bossShieldHalo.hidden = false;
      el.bossShieldHalo.classList.remove("is-shattered");
    } else {
      el.shieldBanner.hidden = true;
      el.bossShieldHalo.hidden = true;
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

  function renderBossPhaseGems() {
    const b = state.boss;
    if (!b || !b.phase2) {
      el.bossPhaseGems.innerHTML = "";
      return;
    }
    el.bossPhaseGems.innerHTML = b.inPhase2
      ? `<span class="phase-gem is-spent"></span><span class="phase-gem"></span>`
      : `<span class="phase-gem"></span><span class="phase-gem"></span>`;
  }

  function enterPracticeMode() {
    state.practiceMode = true;
    state.practiceInfTime = true;
    state.practicePuzzle = false;
    state.practiceSnapshot = null;
    state.turn = 1;
    state.dcCharge = 100;
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false };
    state.puzzleCells = [];
    el.titleModal.hidden = true;
    el.stageModal.hidden = true;
    el.resultModal.hidden = true;
    el.practiceBar.hidden = false;
    el.btnPracInfTime.classList.add("is-active");
    el.btnPracInfTime.textContent = "∞ 無限時";
    el.btnPracPuzzle.classList.remove("is-active");

    syncTeamStatsFromSave(false);
    generateCleanBoard();

    state.boss = {
      chapter: "自由排珠練習場",
      code: "PRAC",
      name: "🧪 星輝試煉木樁（無傷練習）",
      elem: "light",
      img: "assets/boss-light.jpg",
      fallbackImg: "assets/boss-light.jpg",
      aura: "rgba(110, 232, 255, 0.45)",
      maxHp: 9999999,
      hp: 9999999,
      atk: 0,
      maxCd: 99,
      cd: 99,
      inPhase2: false,
      phase2: null,
      shield: null,
      hazard: null,
      traits: ["🧪 無限血量", "↩ 支援一鍵還原盤面"]
    };

    el.bossName.textContent = state.boss.name;
    el.bossElemChip.dataset.elem = "light";
    el.bossElemChip.textContent = "練";
    el.bossAura.style.setProperty("--boss-aura-color", state.boss.aura);
    el.bossWeakHint.textContent = "自由練習中・不會扣血";
    el.bossAtkPreview.textContent = "🛡 無攻擊木樁";
    el.bossTraits.innerHTML = `<span class="trait-tag">🧪 自由排珠練習</span><span class="trait-tag">↩ 可還原盤面</span>`;
    el.bossPhaseGems.innerHTML = "";
    el.shieldBanner.hidden = true;
    el.bossShieldHalo.hidden = true;
    el.bossVisualWrap.classList.remove("is-defeated", "is-hit", "is-attacking", "is-phase2");
    el.bossImg.src = state.boss.img;
    el.bossHpFill.style.background = "linear-gradient(90deg, #0ea5e9, #67e8f9)";

    updateBossUI(true);
    updateDragonCraftUI();
    updateBuffsUI();
    el.waveBadge.textContent = "🧪 練習模式 ▾";
    el.turnBadge.textContent = "PRAC";
    resetTimerBar();
    SoundFX.setBgmMode("normal");
    SoundFX.startBgm();
    phase = "IDLE";
  }

  function snapshotPracticeBoard() {
    state.practiceSnapshot = board.map((row) => row.map((o) => (o ? { elem: o.elem, enhanced: o.enhanced } : null)));
  }

  function restorePracticeBoard() {
    if (!state.practiceSnapshot || phase !== "IDLE") return;
    board = state.practiceSnapshot.map((row) =>
      row.map((o) => (o ? createOrb(o.elem, o.enhanced) : createOrb(randOrb(), false)))
    );
    SoundFX.playSkill();
    spawnFloatNumber("↩ 已還原剛才盤面！", "is-weak", 50, 48);
  }

  function updateHudBadges() {
    if (state.dailyMode) {
      el.waveBadge.textContent = `📅 每日試煉`;
      el.turnBadge.textContent = `餘 ${state.dailyTurnsLeft} 回`;
      el.hudCrystalMini.textContent = fmt(saveData.crystals);
      return;
    }
    if (state.practiceMode) {
      el.waveBadge.textContent = "🧪 練習模式 ▾";
      el.turnBadge.textContent = `T${state.turn}`;
      el.hudCrystalMini.textContent = fmt(saveData.crystals);
      return;
    }
    const prefix = state.endlessLevel > 0 ? `無盡${state.endlessLevel}・` : "";
    el.waveBadge.textContent = `${prefix}STAGE ${state.waveIdx + 1}/${WAVE_DEFS.length} ▾`;
    el.turnBadge.textContent = `T${state.turn}`;
    el.hudCrystalMini.textContent = fmt(saveData.crystals);
  }

  function updateBuffsUI() {
    el.buffsBar.innerHTML = "";
    if (state.buffs.dmgReduce > 0) {
      const p = document.createElement("span");
      p.className = "buff-pill";
      p.textContent = `💖 心十字減傷 ${Math.round(state.buffs.dmgReduce * 100)}%`;
      el.buffsBar.appendChild(p);
    }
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
    if (state.practiceMode && state.practiceInfTime) {
      el.timerFill.style.transform = "scaleX(1)";
      el.timerFill.classList.remove("is-warning", "is-danger");
      el.timerText.textContent = "練習模式 • ∞ 無限時間";
      return;
    }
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
    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    el.leaderSkillCard.innerHTML = `<strong>👑 隊長「${leader.leaderName}」× 🤝 戰友「${friend.name}」：</strong><br>${leader.leaderDesc}<br><span style="color:#9bf2ff;">戰友加成：${friend.desc}</span>`;

    // Render Active Team Synergies
    const syn = computeTeamSynergy();
    el.synergyBox.innerHTML = syn.tags.length
      ? syn.tags.map((t) => `<span class="synergy-pill">${t}</span>`).join("")
      : `<span class="synergy-pill" style="opacity:0.6;">調整隊伍屬性或放入 ≥2 位 SSR/UR 可啟動連攜陣！</span>`;

    // Render 4 Friend Support Leaders (雙隊長疊加)
    el.friendRow.innerHTML = "";
    FRIEND_LEADERS.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "friend-chip" + (saveData.friendId === f.id ? " is-active" : "");
      btn.innerHTML = `<strong>${f.name}</strong>${f.desc}`;
      btn.addEventListener("click", () => {
        saveData.friendId = f.id;
        persistSave();
        syncTeamStatsFromSave(true);
        SoundFX.playPickup();
        renderHeroModalHeader();
        renderTeamBuilderPane();
      });
      el.friendRow.appendChild(btn);
    });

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
      img.title = "點擊放大檢視角色詳情";
      img.style.cursor = "pointer";
      img.onerror = () => { if (img.getAttribute("src") !== h.img) img.src = h.img; };
      img.addEventListener("click", () => openHeroDetailModal(def.id));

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
          unlockAchievement("evo1");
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
      state.hintPath = null; // Clear hint overlay on drag start
      SoundFX.resetSwapPitch();
      SoundFX.playPickup();
      if (state.practiceMode) snapshotPracticeBoard();

      drag = {
        pointerId: e.pointerId,
        col,
        row,
        x,
        y,
        moved: false,
        steps: 0,
        trailCells: [{ c: col, r: row }],
        startTime: 0,
        durationMs: (state.practiceMode && state.practiceInfTime)
          ? 9999999
          : (BASE_MOVE_MS + getLeaderMoveTimeBonusMs() + state.buffs.extraTimeMs)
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
    drag.steps++;
    drag.trailCells.push({ c: c2, r: r2 });
    if (drag.trailCells.length > 10) drag.trailCells.shift();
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

  // Computes per-hero Leader Multiplier (Slot 0 Leader × Friend Support Leader!)
  function computeHeroLeaderMult(heroElem, ctx) {
    const leaderId = saveData.team[0];
    let base = 1.0;
    if (leaderId === "fire") {
      base = ctx.combo >= 6 ? 4.0 : (ctx.combo >= 4 ? 2.5 : 1.0);
      if (ctx.attackElems.size >= 3) base *= 1.5;
    } else if (leaderId === "water") {
      base = 2.2 * (ctx.matchedHeart ? 1.6 : 1.0);
    } else if (leaderId === "wood") {
      base = ctx.combo >= 5 ? 3.6 : 1.8;
    } else if (leaderId === "light") {
      base = (heroElem === "light" ? 3.8 : 2.2) * (ctx.combo >= 4 ? 1.3 : 1.0);
    } else if (leaderId === "dark") {
      base = (heroElem === "dark" ? 3.5 : 2.0) * (ctx.combo >= 6 ? 1.6 : 1.0);
    } else if (leaderId === "phoenix") {
      base = (heroElem === "fire" || heroElem === "light") ? 3.8 : 2.4;
    } else if (leaderId === "samurai") {
      base = ctx.combo >= 5 ? 4.5 : 2.0;
    } else if (leaderId === "emerald") {
      base = ctx.maxCluster >= 5 ? 4.8 : 2.4;
    } else if (leaderId === "celestial") {
      base = 3.0 * (ctx.combo >= 6 ? 2.0 : 1.0);
    } else if (leaderId === "lucifer") {
      base = ((heroElem === "dark" || heroElem === "fire") ? 4.5 : 2.8) * (ctx.attackElems.size >= 3 ? 1.5 : 1.0);
    } else if (leaderId === "crimsonBlade") {
      base = ((heroElem === "fire" || heroElem === "dark") ? 4.0 : 2.4) * (ctx.combo >= 6 ? 1.4 : 1.0);
    } else if (leaderId === "frostQueen") {
      base = 3.5 * (ctx.attackElems.has("water") && ctx.matchedHeart ? 1.8 : 1.0);
    } else if (leaderId === "stormGod") {
      base = ((heroElem === "wood" || heroElem === "light") ? 4.2 : 2.4) * (ctx.maxCluster >= 5 ? 1.3 : 1.0);
    } else if (leaderId === "sunPriest") {
      base = ctx.attackElems.size >= 4 ? 5.4 : 2.2;
    } else if (leaderId === "chaosDragon") {
      base = 3.8 * (ctx.combo >= 7 ? 2.0 : 1.0);
    }

    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    const friendMult = friend.atkBase * (ctx.combo >= 5 ? friend.combo5Bonus : 1.0);
    return base * friendMult;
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
    if (shield.type === "comboEnhanced") {
      const ok = metrics.comboCount >= shield.requiredCombo && metrics.matchedEnhanced > 0;
      return ok
        ? { mult: 1.25, broken: true, banner: `✦ ${shield.requiredCombo}C＋強化究極破防 ×1.25!!`, cls: "is-weak" }
        : { mult: 0.15, broken: false, banner: `✦ 須達 ${shield.requiredCombo}C 且消強化珠!`, cls: "is-shield" };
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

  // Detect Pro Shape Awakenings: Heart Cross, L-Shape, Full Row, Heart Column
  function analyzeGroupShape(group) {
    const set = new Set(group.cells.map((p) => `${p.r},${p.c}`));
    const result = { isHeartCross: false, isLShape: false, isFullRow: false, isHeartColumn: false };

    // 1. Heart Cross (exact 5-cell '+' shape)
    if (group.elem === "heart" && group.count === 5) {
      for (const { r, c } of group.cells) {
        if (set.has(`${r - 1},${c}`) && set.has(`${r + 1},${c}`) && set.has(`${r},${c - 1}`) && set.has(`${r},${c + 1}`)) {
          result.isHeartCross = true;
          break;
        }
      }
    }

    // 2. L-Shape (exact 5-cell 3x3 corner L)
    if (group.count === 5 && !result.isHeartCross) {
      for (const { r, c } of group.cells) {
        const up = set.has(`${r - 1},${c}`) && set.has(`${r - 2},${c}`);
        const dn = set.has(`${r + 1},${c}`) && set.has(`${r + 2},${c}`);
        const lt = set.has(`${r},${c - 1}`) && set.has(`${r},${c - 2}`);
        const rt = set.has(`${r},${c + 1}`) && set.has(`${r},${c + 2}`);
        if ((up || dn) && (lt || rt)) {
          result.isLShape = true;
          break;
        }
      }
    }

    // 3. Full Row (all 6 columns in a single row)
    for (let r = 0; r < ROWS; r++) {
      let rowCnt = 0;
      for (let c = 0; c < COLS; c++) if (set.has(`${r},${c}`)) rowCnt++;
      if (rowCnt === COLS) { result.isFullRow = true; break; }
    }

    // 4. Heart Column Follow-Up (all 5 rows in a single column)
    if (group.elem === "heart") {
      for (let c = 0; c < COLS; c++) {
        let colCnt = 0;
        for (let r = 0; r < ROWS; r++) if (set.has(`${r},${c}`)) colCnt++;
        if (colCnt === ROWS) { result.isHeartColumn = true; break; }
      }
    }

    return result;
  }

  async function resolveTurn() {
    let comboCount = 0;
    let cascadeWave = 0;
    let matchedEnhanced = 0;
    let maxCluster = 0;
    let puzzleSolved = false;
    let followUpTrueDmg = 0;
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
            unlockAchievement("puzzle");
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
        if (comboCount >= 5) unlockAchievement("c5");
        if (comboCount >= 8) unlockAchievement("c8");
        if (comboCount >= 10) unlockAchievement("c10");
        matchedEnhanced += group.enhancedCount;
        if (group.count > maxCluster) maxCluster = group.count;

        const shape = analyzeGroupShape(group);
        let shapeMult = 1.0;
        const sizeBonus = 1 + (group.count - 3) * 0.25;
        const enhBonus = 1 + group.enhancedCount * 0.25;

        const centerPt = cellToShellXY(group.avgC, group.avgR);
        if (shape.isHeartCross) {
          state.buffs.dmgReduce = 0.5;
          state.buffs.atkMult = Math.max(state.buffs.atkMult, 1.35);
          updateBuffsUI();
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 36, "💖 十字心減傷 50%!", "#ff99cc");
        }
        if (shape.isLShape) {
          shapeMult *= 1.5;
          clearBoardHazards();
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 36, "🔓 L字解鎖・淨化 ×1.5!", "#8bf5ff");
        }
        if (shape.isFullRow) {
          shapeMult *= 1.6;
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 36, "🔥 橫排破軍 ×1.6!", "#ffe580");
        }
        if (shape.isHeartColumn) {
          followUpTrueDmg += 8000;
          VFX.spawnBoardPopup(centerPt.x, centerPt.y - 36, "⚡ 直排追打 +8,000真傷!", "#ffe991");
        }

        elemPower[group.elem] += sizeBonus * enhBonus * shapeMult;
        if (group.elem !== "heart") matchedAttackElems.add(group.elem);

        for (const cell of group.cells) {
          const orb = board[cell.r][cell.c];
          if (orb) orb.popGlow = 1;
        }
        await sleep(75);

        const isBig = group.count >= 5 || group.enhancedCount > 0 || shape.isLShape || shape.isFullRow || shape.isHeartCross;
        SoundFX.playCombo(comboCount, isBig);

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

      if (matchedAttackElems.size > 0 && state.boss.shield && shieldRes.banner) {
        triggerShieldFx(shieldRes.broken, shieldRes.banner);
        await sleep(360);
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
        if (state.stats.totalDamage >= 100000) unlockAchievement("dmg100k");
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

      // Heart Column Follow-Up Shield-Piercing True Damage!
      if (followUpTrueDmg > 0 && state.boss.hp > 0) {
        dealGravityDamage(followUpTrueDmg, "light", "⚡ 直排追打真傷", bossPt);
        await sleep(240);
      }

      state.heroes.forEach((h) => { h.pendingDmg = 0; });
      updateTeamUI();
      await sleep(220);
    }

    hideComboBanner();
    el.shieldBanner.classList.remove("is-broken", "is-failed");
    if (state.boss && state.boss.shield && state.boss.hp > 0) {
      el.bossShieldHalo.hidden = false;
      el.bossShieldHalo.classList.remove("is-shattered");
    }

    if (state.dailyMode) {
      state.dailyTurnsLeft--;
      state.turn++;
      state.heroes.forEach((h) => { if (h.cd > 0) h.cd--; });
      state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false };
      updateTeamUI();
      updateBuffsUI();
      updateHudBadges();
      if (state.dailyTurnsLeft <= 0) {
        finishDailyTrial();
        return;
      }
      resetTimerBar();
      phase = "IDLE";
      return;
    }

    if (state.practiceMode) {
      // Refill dummy HP & refresh turn cleanly in Practice Mode
      state.boss.hp = state.boss.maxHp;
      updateBossUI(true);
      state.turn++;
      state.heroes.forEach((h) => { h.cd = 0; });
      state.dcCharge = 100;
      updateDragonCraftUI();
      updateTeamUI();
      updateHudBadges();
      resetTimerBar();
      phase = "IDLE";
      return;
    }

    if (state.boss.hp <= 0) {
      if (state.boss.phase2 && !state.boss.inPhase2) {
        await triggerBossPhase2();
        return;
      }
      await handleBossDefeated();
      return;
    }

    // Leader & Friend Auto-Heal each turn
    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    const autoHealPct = (saveData.team[0] === "celestial" ? 0.15 : 0) + friend.autoHealPct;
    if (autoHealPct > 0 && state.playerHp < state.playerMaxHp) {
      const autoHeal = Math.round(state.playerMaxHp * autoHealPct);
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
    const synEnd = computeTeamSynergy();
    if (synEnd.turnDcBonus > 0) addDragonCraftCharge(synEnd.turnDcBonus);
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false, dmgReduce: 0 };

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
    const syn = computeTeamSynergy();
    state.heroes.forEach((hero) => {
      const p = elemPower[hero.elem] || 0;
      if (p <= 0) { hero.pendingDmg = 0; return; }
      const lMult = computeHeroLeaderMult(hero.elem, leaderCtx);
      const synMult = syn.allAtkMult * (syn.elemAtkMult[hero.elem] || 1);
      hero.pendingDmg = Math.round(hero.atk * p * comboScale * lMult * synMult * state.buffs.atkMult);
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
    const leaderReduce = saveData.team[0] === "frostQueen" ? 0.2 : 0;
    const totalReduce = Math.min(0.75, state.buffs.dmgReduce + leaderReduce);
    const reducedAtk = totalReduce > 0
      ? Math.round(state.boss.atk * (1 - totalReduce))
      : state.boss.atk;
    applyPlayerDamage(reducedAtk);
    const hitLabel = totalReduce > 0 ? `-${fmt(reducedAtk)} (減傷${Math.round(totalReduce * 100)}%!)` : `-${fmt(reducedAtk)}`;
    spawnFloatNumber(hitLabel, "is-enemy-hit", 50, 76);

    await sleep(320);
    el.bossVisualWrap.classList.remove("is-attacking");
  }

  async function triggerBossPhase2() {
    const b = state.boss;
    const p2 = b.phase2;
    b.inPhase2 = true;
    b.name = `${b.name}${p2.nameSuffix || "【狂暴二階】"}`;
    b.maxHp = Math.round(b.maxHp * (p2.hpRatio || 0.65));
    b.hp = b.maxHp;
    b.atk = Math.round(b.atk * (p2.atkMult || 1.15));
    b.cd = b.maxCd;
    b.shield = p2.shield || b.shield;
    b.hazard = p2.hazard || null;
    b.traits = p2.traits || ["🔥 狂暴二階"];

    SoundFX.setBgmMode("phase2");
    SoundFX.playSkill();
    VFX.addTrauma(0.85);
    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "dark", 36);
    spawnFloatNumber("⚠ 首領進入狂暴二階變身!!", "is-enemy-hit", 50, 32);

    el.bossVisualWrap.classList.add("is-phase2");
    el.bossName.textContent = b.name;
    el.bossAtkPreview.textContent = `⚔ 攻擊 ${fmt(b.atk)}・每 ${b.maxCd} 回合`;
    el.bossTraits.innerHTML = "";
    b.traits.forEach((t) => {
      const span = document.createElement("span");
      span.className = "trait-tag";
      span.textContent = t;
      el.bossTraits.appendChild(span);
    });
    renderBossPhaseGems();

    if (b.shield) {
      el.shieldBanner.hidden = false;
      el.shieldBanner.classList.remove("is-broken", "is-failed");
      el.shieldIcon.textContent = b.shield.icon;
      el.shieldText.textContent = b.shield.ruleText;
      el.bossShieldHalo.hidden = false;
      el.bossShieldHalo.classList.remove("is-shattered");
    }

    state.puzzleCells = [];
    if (b.shield?.type === "puzzle" || b.shield?.type === "dualComboPuzzle") spawnPuzzlePattern();
    if (b.hazard) applyBoardHazard(b.hazard, 2, 3);

    updateBossUI(true);
    await sleep(750);
    phase = "IDLE";
  }

  async function handleBossDefeated() {
    SoundFX.playVictory();
    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "light", 34);
    VFX.addTrauma(0.65);
    el.bossVisualWrap.classList.add("is-defeated");

    const isFirstClear = !saveData.clearedStages.includes(state.waveIdx);
    const r = state.boss.reward || { crystals: 140, evoStones: 0 };
    const friend = FRIEND_BY_ID[saveData.friendId] || FRIEND_LEADERS[0];
    const gainCrystals = Math.round((isFirstClear ? r.crystals * 1.5 : r.crystals) * friend.crystalMult);
    const gainStones = r.evoStones || 0;

    saveData.crystals += gainCrystals;
    saveData.evoStones += gainStones;
    if (isFirstClear) saveData.clearedStages.push(state.waveIdx);
    if (state.waveIdx === WAVE_DEFS.length - 1) unlockAchievement("clear10");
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
    } else if (hero.id === "crimsonBlade") {
      const candidates = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (board[r][c] && board[r][c].elem !== "fire") candidates.push({ r, c });
      }
      for (let k = 0; k < 6 && candidates.length; k++) {
        const pick = candidates.splice(Math.floor(Math.random() * candidates.length), 1)[0];
        board[pick.r][pick.c].elem = "fire";
        board[pick.r][pick.c].enhanced = true;
        board[pick.r][pick.c].scale = 1.32;
        const pt = cellToShellXY(pick.c, pick.r);
        VFX.spawnOrbBurst(pt.x, pt.y, "fire", true);
      }
      dealDirectSkillDamage(evo === 7 ? 16000 : 12000, "fire", "紅蓮十字斬", bossPt);
    } else if (hero.id === "frostQueen") {
      const delay = evo === 7 ? 3 : 2;
      state.boss.cd += delay;
      convertBoardOrbs("wood", "water", true, true);
      convertBoardOrbs("dark", "heart", true, true);
      clearBoardHazards();
      updateBossUI();
      spawnFloatNumber(`永凍聖域 延遲+${delay}CD!`, "is-weak", 50, 36);
    } else if (hero.id === "stormGod") {
      const mult = evo === 7 ? 2.5 : 2.2;
      state.buffs.atkMult = Math.max(state.buffs.atkMult, mult);
      updateBuffsUI();
      const gravDmg = Math.max(1, Math.round(state.boss.hp * (evo === 7 ? 0.24 : 0.20)));
      dealGravityDamage(gravDmg, "wood", "神雷轟頂", bossPt);
    } else if (hero.id === "sunPriest") {
      const heal = Math.round(state.playerMaxHp * (evo === 7 ? 0.85 : 0.65));
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
      state.buffs.dmgReduce = Math.max(state.buffs.dmgReduce, 0.5);
      clearBoardHazards();
      SoundFX.playHeal();
      updatePlayerHpUI();
      updateBuffsUI();
      spawnFloatNumber(`聖陽加護 +${fmt(heal)}HP 減傷50%!`, "is-heal", 50, 70);
    } else if (hero.id === "chaosDragon") {
      state.buffs.ignoreShield = true;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (board[r][c]) { board[r][c].enhanced = true; board[r][c].frozen = false; board[r][c].weathered = false; board[r][c].scale = 1.3; }
      }
      updateBuffsUI();
      const gravDmg = Math.max(1, Math.round(state.boss.hp * (evo === 7 ? 0.30 : 0.25)));
      dealGravityDamage(gravDmg, "dark", "零界滅世・無視護盾", bossPt);
    }

    await sleep(320);
    if (state.boss.hp <= 0 && !state.practiceMode) {
      if (state.boss.phase2 && !state.boss.inPhase2) await triggerBossPhase2();
      else await handleBossDefeated();
    } else {
      if (state.practiceMode) { state.boss.hp = state.boss.maxHp; updateBossUI(true); }
      phase = "IDLE";
    }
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
      SoundFX.startBgm();
    });

    el.btnTitleStages.addEventListener("click", () => { SoundFX.startBgm(); openStageModal(); });
    el.btnTitleGacha.addEventListener("click", () => { SoundFX.startBgm(); openGachaModal(); });
    el.btnTitleHeroes.addEventListener("click", () => { SoundFX.startBgm(); openHeroModal("team"); });
    el.btnTitlePractice.addEventListener("click", enterPracticeMode);
    el.btnTitleDaily.addEventListener("click", enterDailyTrial);
    el.btnTitleAchieve.addEventListener("click", openAchieveModal);
    el.btnTitleCompendium.addEventListener("click", () => openCompendiumModal("heroes"));
    el.btnHeroToCompendium.addEventListener("click", () => { el.heroModal.hidden = true; openCompendiumModal("heroes"); });
    el.tabCompHeroes.addEventListener("click", () => renderCompendiumTab("heroes"));
    el.tabCompBosses.addEventListener("click", () => renderCompendiumTab("bosses"));
    el.btnCloseCompendium.addEventListener("click", () => { el.compendiumModal.hidden = true; });
    el.btnExportSave.addEventListener("click", exportSaveCode);
    el.btnImportSave.addEventListener("click", importSaveCode);
    el.btnAchieve.addEventListener("click", openAchieveModal);
    el.btnCloseAchieve.addEventListener("click", () => { el.achieveModal.hidden = true; });
    el.btnClaimAllAchieve.addEventListener("click", claimAllAchievements);

    el.btnPracUndo.addEventListener("click", restorePracticeBoard);
    el.btnPracShuffle.addEventListener("click", () => {
      if (phase !== "IDLE") return;
      generateCleanBoard();
      state.practiceSnapshot = null;
      SoundFX.playSwap();
    });
    el.btnPracInfTime.addEventListener("click", () => {
      state.practiceInfTime = !state.practiceInfTime;
      el.btnPracInfTime.classList.toggle("is-active", state.practiceInfTime);
      el.btnPracInfTime.textContent = state.practiceInfTime ? "∞ 無限時" : "⏱ 6.5秒";
      resetTimerBar();
    });
    el.btnPracPuzzle.addEventListener("click", () => {
      state.practicePuzzle = !state.practicePuzzle;
      el.btnPracPuzzle.classList.toggle("is-active", state.practicePuzzle);
      if (state.practicePuzzle) spawnPuzzlePattern();
      else state.puzzleCells = [];
      SoundFX.playPickup();
    });
    el.btnPracExit.addEventListener("click", () => {
      state.practiceMode = false;
      el.practiceBar.hidden = true;
      el.titleModal.hidden = false;
      phase = "TITLE";
    });

    el.btnBgm.addEventListener("click", () => {
      const on = SoundFX.setBgmEnabled(!SoundFX.isBgmEnabled());
      el.btnBgm.classList.toggle("is-off", !on);
      el.btnBgm.title = on ? "關閉奇幻 BGM" : "開啟奇幻 BGM";
    });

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
    el.btnBoardHint.addEventListener("click", triggerBoardHint);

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
    el.btnSkillInspectHero.addEventListener("click", () => {
      if (selectedSkillHeroIdx >= 0 && state.heroes[selectedSkillHeroIdx]) {
        el.skillDrawer.hidden = true;
        openHeroDetailModal(state.heroes[selectedSkillHeroIdx].id);
      }
    });
    el.btnCloseHeroDetail.addEventListener("click", () => { el.heroDetailModal.hidden = true; });
    el.heroDetailModal.addEventListener("click", (e) => {
      if (e.target === el.heroDetailModal) el.heroDetailModal.hidden = true;
    });
    el.skillDrawer.addEventListener("click", (e) => { if (e.target === el.skillDrawer) el.skillDrawer.hidden = true; });
    el.btnSkillCast.addEventListener("click", castSelectedSkill);

    el.btnRestart.addEventListener("click", () => {
      if (state.dailyMode) enterDailyTrial();
      else setupNewRun(false, state.waveIdx);
    });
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
      unlockAchievement("dcmax");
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
    if (state.boss.hp <= 0 && !state.practiceMode) {
      if (state.boss.phase2 && !state.boss.inPhase2) await triggerBossPhase2();
      else await handleBossDefeated();
    } else {
      if (state.practiceMode) { state.boss.hp = state.boss.maxHp; updateBossUI(true); }
      phase = "IDLE";
    }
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

  // ================= ACHIEVEMENTS & DAILY SEEDED TRIAL =================
  let toastTimer = null;

  function unlockAchievement(id) {
    if (!saveData.achievements) saveData.achievements = {};
    if (saveData.achievements[id]?.unlocked) return;
    saveData.achievements[id] = { unlocked: true, claimed: false };
    persistSave();
    updateAchieveNotifDot();

    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) {
      el.achieveToastTitle.textContent = `${def.title}（點擊 🏆 領獎）`;
      el.achieveToast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.achieveToast.hidden = true; }, 3200);
    }
  }

  function updateAchieveNotifDot() {
    const hasUnclaimed = ACHIEVEMENTS.some((a) => {
      const st = saveData.achievements?.[a.id];
      return st && st.unlocked && !st.claimed;
    });
    el.achieveDot.hidden = !hasUnclaimed;
  }

  function openAchieveModal() {
    renderAchieveModal();
    el.achieveModal.hidden = false;
  }

  function renderAchieveModal() {
    let unlockedCount = 0;
    let claimableCount = 0;
    el.achieveList.innerHTML = "";

    ACHIEVEMENTS.forEach((a) => {
      const st = saveData.achievements?.[a.id] || { unlocked: false, claimed: false };
      if (st.unlocked) unlockedCount++;
      if (st.unlocked && !st.claimed) claimableCount++;

      const card = document.createElement("div");
      card.className = "achieve-card" + (st.claimed ? " is-claimed" : (st.unlocked ? " is-unlocked" : ""));

      const stoneTxt = a.stones > 0 ? ` ＋ 💎進化聖石 ×${a.stones}` : "";
      const body = document.createElement("div");
      body.className = "achieve-body";
      body.innerHTML = `
        <div class="achieve-title">${st.unlocked ? "🏆 " : "🔒 "}${a.title}</div>
        <div class="achieve-desc">${a.desc}</div>
        <div class="achieve-reward-txt">獎勵：✦ 星輝結晶 +${a.crystals}${stoneTxt}</div>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = st.unlocked && !st.claimed ? "btn-primary achieve-claim-btn" : "btn-secondary achieve-claim-btn";
      if (st.claimed) {
        btn.disabled = true;
        btn.textContent = "已領取";
      } else if (st.unlocked) {
        btn.textContent = "領取";
        btn.addEventListener("click", () => {
          saveData.achievements[a.id].claimed = true;
          saveData.crystals += a.crystals;
          saveData.evoStones += a.stones;
          persistSave();
          updateAchieveNotifDot();
          SoundFX.playVictory();
          renderAchieveModal();
        });
      } else {
        btn.disabled = true;
        btn.textContent = "未達成";
      }

      card.append(body, btn);
      el.achieveList.appendChild(card);
    });

    el.achieveSummary.textContent = `已完成 ${unlockedCount} / ${ACHIEVEMENTS.length} 項成就`;
    el.btnClaimAllAchieve.disabled = claimableCount === 0;
  }

  function claimAllAchievements() {
    let totalC = 0, totalS = 0;
    ACHIEVEMENTS.forEach((a) => {
      const st = saveData.achievements?.[a.id];
      if (st && st.unlocked && !st.claimed) {
        st.claimed = true;
        totalC += a.crystals;
        totalS += a.stones;
      }
    });
    if (totalC > 0 || totalS > 0) {
      saveData.crystals += totalC;
      saveData.evoStones += totalS;
      persistSave();
      updateAchieveNotifDot();
      SoundFX.playVictory();
      renderAchieveModal();
    }
  }

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  }

  function generateSeededBoard(seedNum) {
    const rng = mulberry32(seedNum);
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let elem;
        let guard = 0;
        do {
          elem = ORB_TYPES[Math.floor(rng() * ORB_TYPES.length)];
          guard++;
        } while (
          guard < 25 && (
            (c >= 2 && board[r][c - 1].elem === elem && board[r][c - 2].elem === elem) ||
            (r >= 2 && board[r - 1][c].elem === elem && board[r - 2][c].elem === elem)
          )
        );
        board[r][c] = createOrb(elem, rng() < 0.14);
      }
    }
  }

  function enterDailyTrial() {
    const todayKey = getTodayKey();
    state.practiceMode = false;
    state.dailyMode = true;
    state.dailyTurnsLeft = 3;
    state.turn = 1;
    state.dcCharge = 60;
    state.buffs = { atkMult: 1, extraTimeMs: 0, ignoreShield: false, dmgReduce: 0 };
    state.stats = { maxCombo: 0, totalDamage: 0, earnedCrystals: 0, earnedStones: 0 };
    state.puzzleCells = [];
    el.titleModal.hidden = true;
    el.stageModal.hidden = true;
    el.resultModal.hidden = true;
    el.practiceBar.hidden = true;

    syncTeamStatsFromSave(false);
    generateSeededBoard(Number(todayKey));

    const prevBest = saveData.dailyBest?.[todayKey]?.score || 0;
    state.boss = {
      chapter: `每日星域試煉 (${todayKey})`,
      code: "DAILY",
      name: "📅 每日星輝審判像（3回合衝分）",
      elem: "dark",
      img: "assets/boss-seraph.jpg",
      fallbackImg: "assets/boss-light.jpg",
      aura: "rgba(255, 215, 94, 0.52)",
      maxHp: 99999999,
      hp: 99999999,
      atk: 0,
      maxCd: 99,
      cd: 99,
      inPhase2: false,
      phase2: null,
      shield: null,
      hazard: null,
      traits: [`🏆 今日最高：${fmt(prevBest)}`, "📅 固定種子盤面"]
    };

    el.bossName.textContent = state.boss.name;
    el.bossElemChip.dataset.elem = "dark";
    el.bossElemChip.textContent = "日";
    el.bossAura.style.setProperty("--boss-aura-color", state.boss.aura);
    el.bossWeakHint.textContent = `今日紀錄：${fmt(prevBest)} 傷害`;
    el.bossAtkPreview.textContent = "⏱ 限時 3 回合總傷害比拚";
    el.bossTraits.innerHTML = `<span class="trait-tag">📅 ${todayKey} 固定盤面</span><span class="trait-tag">✦ 每日首完 +200 結晶</span>`;
    el.bossPhaseGems.innerHTML = "";
    el.shieldBanner.hidden = true;
    el.bossVisualWrap.classList.remove("is-defeated", "is-hit", "is-attacking", "is-phase2");
    el.bossImg.src = state.boss.img;
    el.bossHpFill.style.background = "linear-gradient(90deg, #d97706, #fde047)";

    updateBossUI(true);
    updateDragonCraftUI();
    updateBuffsUI();
    updateHudBadges();
    resetTimerBar();
    SoundFX.setBgmMode("phase2");
    SoundFX.startBgm();
    phase = "IDLE";
  }

  function finishDailyTrial() {
    phase = "GAMEOVER";
    SoundFX.playVictory();
    const todayKey = getTodayKey();
    if (!saveData.dailyBest) saveData.dailyBest = {};
    const rec = saveData.dailyBest[todayKey] || { score: 0, claimed: false };
    const isNewRecord = state.stats.totalDamage > rec.score;
    if (isNewRecord) rec.score = state.stats.totalDamage;

    let bonus = 0;
    if (!rec.claimed) {
      rec.claimed = true;
      bonus = 200;
      saveData.crystals += bonus;
      state.stats.earnedCrystals += bonus;
    }
    saveData.dailyBest[todayKey] = rec;
    persistSave();

    const dmg = state.stats.totalDamage;
    const rank = dmg >= 180000 ? "S" : (dmg >= 90000 ? "A" : "B");
    el.resultRank.textContent = rank;
    el.resultTitle.textContent = isNewRecord ? "📅 每日試煉新紀錄！" : "📅 每日試煉完成！";
    el.resultSubtitle.textContent = `今日最高 3 回合總傷害：${fmt(rec.score)}（每日盤面固定，歡迎反覆挑戰！）`;
    el.resultRewards.innerHTML = bonus > 0
      ? `<span class="reward-chip">✦ 每日首完獎勵 +200 結晶</span>`
      : `<span class="reward-chip">✓ 今日結晶獎勵已領取</span>`;
    el.statMaxCombo.textContent = `${state.stats.maxCombo} C`;
    el.statTotalDmg.textContent = fmt(dmg);
    el.statTurns.textContent = "3 回合";
    el.btnEndless.hidden = true;
    el.resultModal.hidden = false;
  }

  // ================= COMPENDIUM & SAVE EXPORT/IMPORT =================
  function openCompendiumModal(tab = "heroes") {
    const b = getCompendiumBonuses();
    el.compBonusBanner.textContent = `圖鑑永久加成：全隊 ATK +${b.atkPct}% (${b.ownedHeroes}/${HERO_CATALOG.length}) • 最大 HP +${b.hpPct}% (${b.clearedBosses}/${WAVE_DEFS.length})`;
    renderCompendiumTab(tab);
    el.compendiumModal.hidden = false;
  }

  function renderCompendiumTab(tab) {
    const isHeroes = tab === "heroes";
    el.tabCompHeroes.classList.toggle("is-active", isHeroes);
    el.tabCompBosses.classList.toggle("is-active", !isHeroes);
    el.compList.innerHTML = "";

    if (isHeroes) {
      HERO_CATALOG.forEach((def) => {
        const h = computeHeroRuntimeStats(def.id);
        const card = document.createElement("div");
        card.className = "comp-card" + (!h.owned ? " is-undiscovered" : "");
        if (h.owned) {
          card.style.cursor = "pointer";
          card.title = "點擊放大檢視完整角色說明";
          card.addEventListener("click", () => openHeroDetailModal(def.id));
        }
        card.innerHTML = `
          <img class="comp-thumb" src="${h.activeImg}" alt="${h.displayName}">
          <div class="comp-body">
            <div class="comp-title">
              <span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span>
              <span class="elem-chip" data-elem="${h.elem}" style="width:16px;height:16px;font-size:9px;">${GameArt.ELEMENTS[h.elem].name}</span>
              <span>${h.owned ? h.displayName : "？？？"}</span>
            </div>
            <div class="comp-sub">
              ${h.owned
                ? `👑 ${h.leaderName}：${h.leaderDesc}<br>⚡ ${h.skillName}（Lv.${h.lv} ★${h.evo} ATK ${fmt(h.atk)}）`
                : "透過「🎴 星輝召喚」即可解鎖圖鑑並獲得全隊 ATK +4% 永久加成！"}
            </div>
          </div>
        `;
        el.compList.appendChild(card);
      });
    } else {
      WAVE_DEFS.forEach((w, idx) => {
        const cleared = saveData.clearedStages.includes(idx);
        const card = document.createElement("div");
        card.className = "comp-card" + (!cleared ? " is-undiscovered" : "");
        card.innerHTML = `
          <img class="comp-thumb" src="${w.img}" alt="${w.name}">
          <div class="comp-body">
            <div class="comp-title">
              <span class="elem-chip" data-elem="${w.elem}" style="width:16px;height:16px;font-size:9px;">${GameArt.ELEMENTS[w.elem].name}</span>
              <span>${w.code} ${cleared ? w.name : "？？？"}</span>
              ${w.phase2 ? `<span class="trait-tag">雙血首領</span>` : ""}
            </div>
            <div class="comp-sub">
              ${cleared
                ? `${w.shield.shortLabel}・HP ${fmt(w.hp)}・${w.chapter}`
                : "擊敗此關卡首領即可解鎖圖鑑並獲得隊伍最大 HP +3% 永久加成！"}
            </div>
          </div>
        `;
        el.compList.appendChild(card);
      });
    }
  }

  function exportSaveCode() {
    try {
      const json = JSON.stringify(saveData);
      const code = btoa(unescape(encodeURIComponent(json)));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => {
          window.alert("存檔備份碼已複製到剪貼簿！\n可貼到記事本保存或在其他瀏覽器匯入。");
        }).catch(() => {
          window.prompt("請複製以下存檔備份碼：", code);
        });
      } else {
        window.prompt("請複製以下存檔備份碼：", code);
      }
    } catch {
      window.alert("匯出存檔失敗。");
    }
  }

  function importSaveCode() {
    const code = window.prompt("請貼上先前匯出的存檔備份碼：");
    if (!code || !code.trim()) return;
    try {
      const json = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object" || !parsed.heroes) {
        throw new Error("invalid");
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      saveData = loadSave();
      persistSave();
      updateAchieveNotifDot();
      syncTeamStatsFromSave(false);
      openCompendiumModal("heroes");
      SoundFX.playVictory();
      window.alert("存檔匯入成功！所有英雄、結晶與圖鑑進度已同步恢復。");
    } catch {
      window.alert("存檔碼格式不正確，請確認是否完整複製。");
    }
  }

  // ================= AI BOARD PATH SOLVER (BEAM SEARCH HINT) =================
  function evaluateStringGrid(g) {
    const matched = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    for (let r = 0; r < ROWS; r++) {
      let run = 1;
      for (let c = 1; c <= COLS; c++) {
        if (c < COLS && g[r][c] === g[r][c - 1]) run++;
        else { if (run >= 3) for (let k = c - run; k < c; k++) matched[r][k] = true; run = 1; }
      }
    }
    for (let c = 0; c < COLS; c++) {
      let run = 1;
      for (let r = 1; r <= ROWS; r++) {
        if (r < ROWS && g[r][c] === g[r - 1][c]) run++;
        else { if (run >= 3) for (let k = r - run; k < r; k++) matched[k][c] = true; run = 1; }
      }
    }
    const vis = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    let combos = 0;
    let totalMatched = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!matched[r][c] || vis[r][c]) continue;
        combos++;
        const elem = g[r][c];
        const q = [[r, c]];
        vis[r][c] = true;
        while (q.length) {
          const [cr, cc] = q.shift();
          totalMatched++;
          for (const [dr, dc] of dirs) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && matched[nr][nc] && !vis[nr][nc] && g[nr][nc] === elem) {
              vis[nr][nc] = true;
              q.push([nr, nc]);
            }
          }
        }
      }
    }
    let score = combos * 120 + totalMatched * 15;
    if (state.puzzleCells.length > 0) {
      const firstElem = g[state.puzzleCells[0].r][state.puzzleCells[0].c];
      const allSame = state.puzzleCells.every((p) => g[p.r][p.c] === firstElem && matched[p.r][p.c]);
      if (allSame) score += 350;
    }
    return { combos, score };
  }

  function computeHintPath() {
    const baseGrid = board.map((row) => row.map((o) => (o ? o.elem : "fire")));
    const blocked = board.map((row) => row.map((o) => Boolean(o && o.weathered)));
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let beam = [];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const orb = board[r][c];
        if (!orb || orb.frozen || orb.weathered) continue;
        beam.push({ grid: baseGrid.map((row) => row.slice()), r, c, path: [{ r, c }], score: 0, combos: 0 });
      }
    }

    let best = beam[0] || null;
    for (let depth = 0; depth < 9; depth++) {
      const nextBeam = [];
      for (const node of beam) {
        const prev = node.path.length >= 2 ? node.path[node.path.length - 2] : null;
        for (const [dr, dc] of dirs) {
          const nr = node.r + dr, nc = node.c + dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (blocked[nr][nc]) continue;
          if (prev && prev.r === nr && prev.c === nc) continue;

          const ng = node.grid.map((row) => row.slice());
          const tmp = ng[node.r][node.c];
          ng[node.r][node.c] = ng[nr][nc];
          ng[nr][nc] = tmp;

          const ev = evaluateStringGrid(ng);
          const cand = {
            grid: ng,
            r: nr,
            c: nc,
            path: node.path.concat({ r: nr, c: nc }),
            score: ev.score - depth * 4,
            combos: ev.combos
          };
          if (!best || cand.score > best.score) best = cand;
          nextBeam.push(cand);
        }
      }
      nextBeam.sort((a, b) => b.score - a.score);
      beam = nextBeam.slice(0, 26);
      if (beam.length === 0) break;
    }

    return best && best.path.length >= 2 ? best : null;
  }

  function triggerBoardHint() {
    if (phase !== "IDLE") return;
    const res = computeHintPath();
    if (!res) {
      spawnFloatNumber("目前盤面無建議路徑", "is-normal", 50, 50);
      return;
    }
    state.hintPath = res.path;
    state.hintExpiresAt = performance.now() + 4200;
    SoundFX.playPickup();
    spawnFloatNumber(`💡 智能引導：預計 ${res.combos} Combo!`, "is-weak", 50, 56);
  }

  function drawHintOverlay(now) {
    if (!state.hintPath || state.hintPath.length < 2) return;
    if (now > state.hintExpiresAt) { state.hintPath = null; return; }

    const path = state.hintPath;
    const alpha = Math.min(1, (state.hintExpiresAt - now) / 600);
    bCtx.save();
    bCtx.globalAlpha = alpha;

    // Animated golden dashed path
    bCtx.strokeStyle = "#ffe985";
    bCtx.shadowColor = "#ffaa00";
    bCtx.shadowBlur = 12;
    bCtx.lineWidth = 4.5;
    bCtx.lineCap = "round";
    bCtx.lineJoin = "round";
    bCtx.setLineDash([10, 7]);
    bCtx.lineDashOffset = -(now * 0.045);

    bCtx.beginPath();
    path.forEach((pt, idx) => {
      const x = (pt.c + 0.5) * cellSize;
      const y = (pt.r + 0.5) * cellSize;
      if (idx === 0) bCtx.moveTo(x, y);
      else bCtx.lineTo(x, y);
    });
    bCtx.stroke();
    bCtx.setLineDash([]);

    // Pulsing Start Circle
    const sPt = path[0];
    const sx = (sPt.c + 0.5) * cellSize;
    const sy = (sPt.r + 0.5) * cellSize;
    const pulse = 1 + 0.14 * Math.sin(now * 0.012);
    bCtx.strokeStyle = "#6effb6";
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.arc(sx, sy, cellSize * 0.36 * pulse, 0, Math.PI * 2);
    bCtx.stroke();

    // Endpoint Arrowhead
    const ePt = path[path.length - 1];
    const pPt = path[path.length - 2];
    const ex = (ePt.c + 0.5) * cellSize;
    const ey = (ePt.r + 0.5) * cellSize;
    const ang = Math.atan2(ePt.r - pPt.r, ePt.c - pPt.c);
    bCtx.translate(ex, ey);
    bCtx.rotate(ang);
    bCtx.fillStyle = "#ffe985";
    bCtx.beginPath();
    bCtx.moveTo(10, 0);
    bCtx.lineTo(-8, -8);
    bCtx.lineTo(-8, 8);
    bCtx.closePath();
    bCtx.fill();

    bCtx.restore();
  }

  function drawDragBreadcrumbs() {
    if (phase !== "DRAGGING" || !drag || !drag.trailCells || drag.trailCells.length < 2) return;
    bCtx.save();
    bCtx.strokeStyle = "rgba(255, 232, 138, 0.55)";
    bCtx.lineWidth = 4;
    bCtx.lineCap = "round";
    bCtx.lineJoin = "round";
    bCtx.beginPath();
    drag.trailCells.forEach((pt, idx) => {
      const x = (pt.c + 0.5) * cellSize;
      const y = (pt.r + 0.5) * cellSize;
      if (idx === 0) bCtx.moveTo(x, y);
      else bCtx.lineTo(x, y);
    });
    bCtx.lineTo(drag.x, drag.y);
    bCtx.stroke();
    bCtx.restore();
  }

  // ================= SHIELD BREAK FX & ENLARGED HERO DETAIL MODAL =================
  let shieldFxTimer = null;

  function triggerShieldFx(broken, subText) {
    const bossPt = elemCenterToShellXY(el.bossVisualWrap);
    el.shieldFxBanner.classList.remove("is-break", "is-block");
    el.shieldBanner.classList.remove("is-broken", "is-failed");

    if (broken) {
      SoundFX.playShieldBreak();
      VFX.addTrauma(0.65);
      VFX.triggerHitStop(65);
      VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "light", 30);
      VFX.spawnImpactExplosion(bossPt.x, bossPt.y, "water", 18);
      el.bossShieldHalo.classList.add("is-shattered");
      el.shieldBanner.classList.add("is-broken");
      el.shieldFxBanner.classList.add("is-break");
      el.shieldFxTitle.textContent = "💥 SHIELD BREAK!!";
      el.shieldFxSub.textContent = subText || "護盾擊破！全額傷害生效";
    } else {
      SoundFX.playShieldBlock();
      VFX.addTrauma(0.25);
      el.shieldBanner.classList.add("is-failed");
      el.shieldFxBanner.classList.add("is-block");
      el.shieldFxTitle.textContent = "🛡 SHIELD BLOCK!";
      el.shieldFxSub.textContent = subText || "未達破防條件・傷害減免 85%";
    }

    el.shieldFxBanner.hidden = false;
    void el.shieldFxBanner.offsetWidth;
    clearTimeout(shieldFxTimer);
    shieldFxTimer = setTimeout(() => { el.shieldFxBanner.hidden = true; }, 1180);
  }

  let detailShowingEvo = true;

  function openHeroDetailModal(heroId) {
    const h = computeHeroRuntimeStats(heroId);
    const hasDistinctEvoArt = h.evoImg && h.evoImg !== h.img;
    detailShowingEvo = h.evo >= 6 && hasDistinctEvoArt;

    const refreshArt = () => {
      el.heroDetailImg.src = detailShowingEvo ? h.evoImg : h.img;
      el.btnToggleHeroArt.textContent = detailShowingEvo ? "🔄 切換基礎立繪" : "🔄 切換神化立繪";
    };

    el.heroDetailArtWrap.className = `hero-detail-art-wrap rarity-${h.rarity}`;
    el.heroDetailRarity.className = `hero-detail-rarity rarity-${h.rarity}`;
    el.heroDetailRarity.textContent = h.rarity;
    el.btnToggleHeroArt.hidden = !hasDistinctEvoArt;
    el.btnToggleHeroArt.onclick = () => {
      detailShowingEvo = !detailShowingEvo;
      refreshArt();
      SoundFX.playPickup();
    };
    refreshArt();

    el.heroDetailElem.dataset.elem = h.elem;
    el.heroDetailElem.textContent = GameArt.ELEMENTS[h.elem].name;
    el.heroDetailName.textContent = h.displayName;
    el.heroDetailStar.textContent = `★${h.evo}`;
    el.heroDetailLv.textContent = `Lv.${h.lv} / 50`;
    el.heroDetailAtk.textContent = `ATK ${fmt(h.atk)}`;
    el.heroDetailCd.textContent = `技能 CD ${h.maxCd}`;
    el.heroDetailLb.textContent = `突破 +${h.lb}`;

    el.heroDetailBio.textContent = h.bio || HERO_BIOS[h.id] || "星輝神域中備受敬仰的傳奇英雄。";
    el.heroDetailLeaderTitle.textContent = `👑 隊長技：${h.leaderName}`;
    el.heroDetailLeaderDesc.textContent = h.leaderDesc;
    el.heroDetailSkillTitle.textContent = `⚡ 個人主動技：${h.skillName}（冷卻 ${h.maxCd} 回合）`;
    el.heroDetailSkillDesc.textContent = h.skillDesc;

    el.heroDetailModal.hidden = false;
    SoundFX.playPickup();
  }

  // ================= 60FPS BOARD RENDER LOOP =================
  let lastFrame = performance.now();

  function renderBoardLoop(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    if (phase === "DRAGGING" && drag && drag.moved) {
      if (state.practiceMode && state.practiceInfTime) {
        el.timerFill.style.transform = "scaleX(1)";
        el.timerText.textContent = "練習模式 • ∞ 無限時間";
      } else {
        const elapsed = now - drag.startTime;
        const remain = Math.max(0, drag.durationMs - elapsed);
        const ratio = remain / drag.durationMs;

        el.timerFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
        el.timerFill.classList.toggle("is-warning", ratio <= 0.45 && ratio > 0.22);
        el.timerFill.classList.toggle("is-danger", ratio <= 0.22);
        el.timerText.textContent = `${drag.steps}步 • ${(remain / 1000).toFixed(1)}s`;

        if (remain <= 0) finishDrag();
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
      drawDragBreadcrumbs();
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

    drawHintOverlay(now);
  }

  window.addEventListener("DOMContentLoaded", initApp);
})();
