// High-Craft Elemental Jewel Orb Sprite Renderer & Layered Fantasy SVG Art
// Pre-renders 2x high-DPI cut-crystal runic orbs so 60fps canvas rendering is ultra crisp & fast.

window.GameArt = (() => {
  const ELEMENTS = {
    fire: {
      name: "火",
      color: "#ff4e3a",
      light: "#ffd2a1",
      mid: "#f03622",
      deep: "#6e0a0e",
      rim: "#ffae70",
      glow: "rgba(255, 82, 54, 0.75)"
    },
    water: {
      name: "水",
      color: "#2cb8ff",
      light: "#c4f4ff",
      mid: "#1888f0",
      deep: "#082966",
      rim: "#8ce2ff",
      glow: "rgba(44, 184, 255, 0.75)"
    },
    wood: {
      name: "木",
      color: "#34d36b",
      light: "#c9ffd5",
      mid: "#1aa84c",
      deep: "#074220",
      rim: "#8ff2a8",
      glow: "rgba(52, 211, 107, 0.75)"
    },
    light: {
      name: "光",
      color: "#ffd54a",
      light: "#fffbe0",
      mid: "#f0b418",
      deep: "#704204",
      rim: "#fff09c",
      glow: "rgba(255, 213, 74, 0.8)"
    },
    dark: {
      name: "暗",
      color: "#b35cff",
      light: "#f0ccff",
      mid: "#7d2be8",
      deep: "#24084d",
      rim: "#d59eff",
      glow: "rgba(179, 92, 255, 0.75)"
    },
    heart: {
      name: "心",
      color: "#ff5da8",
      light: "#ffd6eb",
      mid: "#e62c84",
      deep: "#660a3a",
      rim: "#ffa6d2",
      glow: "rgba(255, 93, 168, 0.78)"
    }
  };

  const orbCache = new Map();

  function drawElementCrest(ctx, elem, r) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = r * 0.14;
    ctx.shadowOffsetY = r * 0.06;

    if (elem === "fire") {
      // Stylized twin-lick arcane flame
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.54);
      ctx.bezierCurveTo(r * 0.22, -r * 0.25, r * 0.44, -r * 0.05, r * 0.36, r * 0.24);
      ctx.bezierCurveTo(r * 0.3, r * 0.48, r * 0.1, r * 0.54, 0, r * 0.52);
      ctx.bezierCurveTo(-r * 0.28, r * 0.52, -r * 0.44, r * 0.28, -r * 0.36, -r * 0.02);
      ctx.bezierCurveTo(-r * 0.3, -r * 0.2, -r * 0.16, -r * 0.18, -r * 0.14, -r * 0.32);
      ctx.bezierCurveTo(-r * 0.1, -r * 0.44, -r * 0.04, -r * 0.5, 0, -r * 0.54);
      ctx.closePath();
      ctx.fill();

      // Inner dark flame cutout
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(215, 42, 18, 0.62)";
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.1);
      ctx.bezierCurveTo(r * 0.16, r * 0.08, r * 0.16, r * 0.34, 0, r * 0.38);
      ctx.bezierCurveTo(-r * 0.16, r * 0.34, -r * 0.16, r * 0.08, 0, -r * 0.1);
      ctx.fill();
    } else if (elem === "water") {
      // Crystal water droplet with inner crescent glint
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.54);
      ctx.bezierCurveTo(r * 0.24, -r * 0.18, r * 0.42, r * 0.06, r * 0.36, r * 0.26);
      ctx.bezierCurveTo(r * 0.3, r * 0.46, r * 0.14, r * 0.54, 0, r * 0.54);
      ctx.bezierCurveTo(-r * 0.14, r * 0.54, -r * 0.3, r * 0.46, -r * 0.36, r * 0.26);
      ctx.bezierCurveTo(-r * 0.42, r * 0.06, -r * 0.24, -r * 0.18, 0, -r * 0.54);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(24, 136, 240, 0.48)";
      ctx.beginPath();
      ctx.arc(-r * 0.06, r * 0.18, r * 0.16, 0.2 * Math.PI, 1.15 * Math.PI);
      ctx.fill();
    } else if (elem === "wood") {
      // Twin-vein emerald spirit leaf
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.42);
      ctx.bezierCurveTo(r * 0.46, r * 0.08, r * 0.18, r * 0.44, -r * 0.34, r * 0.42);
      ctx.bezierCurveTo(-r * 0.44, -r * 0.08, -r * 0.12, -r * 0.44, r * 0.42, -r * 0.42);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(12, 118, 52, 0.72)";
      ctx.lineWidth = r * 0.08;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, r * 0.42);
      ctx.quadraticCurveTo(0, r * 0.02, r * 0.24, -r * 0.24);
      ctx.stroke();
    } else if (elem === "light") {
      // Radiant 8-point celestial star
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.56 : r * 0.22;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(245, 168, 12, 0.55)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (elem === "dark") {
      // Eclipse crescent moon + mini star
      ctx.beginPath();
      ctx.arc(-r * 0.04, 0, r * 0.44, 0.25 * Math.PI, 1.75 * Math.PI, false);
      ctx.quadraticCurveTo(-r * 0.12, 0, r * 0.27, r * 0.31);
      ctx.closePath();
      ctx.fill();

      // Small star inside crescent
      ctx.beginPath();
      const sx = r * 0.22;
      const sy = -r * 0.04;
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.16 : r * 0.06;
        const x = sx + Math.cos(ang) * rad;
        const y = sy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (elem === "heart") {
      // Faceted crystal heart
      ctx.beginPath();
      ctx.moveTo(0, r * 0.48);
      ctx.bezierCurveTo(-r * 0.55, r * 0.14, -r * 0.56, -r * 0.36, -r * 0.24, -r * 0.44);
      ctx.bezierCurveTo(-r * 0.06, -r * 0.48, 0, -r * 0.3, 0, -r * 0.22);
      ctx.bezierCurveTo(0, -r * 0.3, r * 0.06, -r * 0.48, r * 0.24, -r * 0.44);
      ctx.bezierCurveTo(r * 0.56, -r * 0.36, r * 0.55, r * 0.14, 0, r * 0.48);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function renderOrbSprite(elem, enhanced, size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;
    const meta = ELEMENTS[elem];

    ctx.save();
    ctx.translate(cx, cy);

    // Outer ambient drop glow
    const outerGlow = ctx.createRadialGradient(0, 0, r * 0.72, 0, 0, r * 1.18);
    outerGlow.addColorStop(0, meta.glow);
    outerGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Base jewel sphere gradient (off-center highlight for 3D gem depth)
    const bodyGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.08, 0, 0, r);
    bodyGrad.addColorStop(0, meta.light);
    bodyGrad.addColorStop(0.38, meta.mid);
    bodyGrad.addColorStop(0.82, meta.deep);
    bodyGrad.addColorStop(1, "#050712");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Bottom internal caustic bounce light
    const caustic = ctx.createRadialGradient(0, r * 0.55, r * 0.05, 0, r * 0.45, r * 0.7);
    caustic.addColorStop(0, meta.rim);
    caustic.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = caustic;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Subtle inner runic ring
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = Math.max(1.2, size * 0.015);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    // Elemental crest emblem
    drawElementCrest(ctx, elem, r * 0.78);

    // Glossy top-left curved specular highlight
    const spec = ctx.createLinearGradient(-r * 0.5, -r * 0.88, r * 0.1, -r * 0.1);
    spec.addColorStop(0, "rgba(255, 255, 255, 0.78)");
    spec.addColorStop(0.6, "rgba(255, 255, 255, 0.14)");
    spec.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, -r * 0.46, r * 0.48, r * 0.24, -0.38, 0, Math.PI * 2);
    ctx.fill();

    // Metallic rim border (gold if enhanced, elemental rim if normal)
    ctx.strokeStyle = enhanced ? "#ffe991" : meta.rim;
    ctx.lineWidth = enhanced ? size * 0.036 : size * 0.022;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.97, 0, Math.PI * 2);
    ctx.stroke();

    // Enhanced orb "+" golden star badge at bottom-right
    if (enhanced) {
      const bx = r * 0.58;
      const by = r * 0.56;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = "#fff5bf";
      ctx.shadowColor = "#ffaa00";
      ctx.shadowBlur = size * 0.08;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.34 : r * 0.12;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    return canvas;
  }

  function getOrbSprite(elem, enhanced = false, size = 128) {
    const key = `${elem}_${enhanced ? 1 : 0}_${size}`;
    if (!orbCache.has(key)) {
      orbCache.set(key, renderOrbSprite(elem, enhanced, size));
    }
    return orbCache.get(key);
  }

  // Bespoke painterly-style layered SVG for Water Hero (蒼海星術師・賽蓮)
  function getWaterHeroSVG() {
    return `
      <svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="whBg" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#1d5f9e"/>
            <stop offset="65%" stop-color="#0b1f45"/>
            <stop offset="100%" stop-color="#050b1c"/>
          </radialGradient>
          <linearGradient id="whHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#eefaff"/>
            <stop offset="50%" stop-color="#9ad9ff"/>
            <stop offset="100%" stop-color="#3c7ec4"/>
          </linearGradient>
          <linearGradient id="whRobe" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#1c78c8"/>
            <stop offset="100%" stop-color="#0a2554"/>
          </linearGradient>
          <linearGradient id="whGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff4b8"/>
            <stop offset="100%" stop-color="#c98e2b"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" fill="url(#whBg)"/>
        <!-- Arcane Halo Ring -->
        <circle cx="60" cy="54" r="44" fill="none" stroke="#6ee2ff" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="6 4"/>
        <circle cx="60" cy="54" r="36" fill="none" stroke="#ffe799" stroke-opacity="0.28" stroke-width="1"/>
        <!-- Flowing Silver-Azure Hair Back -->
        <path d="M24 115 C18 72 26 24 60 22 C94 24 102 72 96 115 Z" fill="url(#whHair)" opacity="0.9"/>
        <!-- Shoulders & Robe -->
        <path d="M18 120 C24 92 40 84 60 84 C80 84 96 92 102 120 Z" fill="url(#whRobe)"/>
        <path d="M40 86 L60 104 L80 86" fill="none" stroke="url(#whGold)" stroke-width="3"/>
        <polygon points="60,92 66,101 60,110 54,101" fill="#63e8ff" stroke="#fff" stroke-width="1"/>
        <!-- Neck & Face -->
        <rect x="53" y="72" width="14" height="16" rx="6" fill="#fce4da"/>
        <path d="M40 48 C40 34 48 28 60 28 C72 28 80 34 80 48 C80 65 71 78 60 79 C49 78 40 65 40 48 Z" fill="#fff0e8"/>
        <!-- Eyes -->
        <ellipse cx="51" cy="54" rx="4.2" ry="3.6" fill="#0d4a8a"/>
        <ellipse cx="69" cy="54" rx="4.2" ry="3.6" fill="#0d4a8a"/>
        <circle cx="52" cy="53" r="1.6" fill="#8df4ff"/>
        <circle cx="70" cy="53" r="1.6" fill="#8df4ff"/>
        <circle cx="50" cy="52" r="1" fill="#fff"/>
        <circle cx="68" cy="52" r="1" fill="#fff"/>
        <!-- Gentle smile -->
        <path d="M56 67 Q60 70 64 67" fill="none" stroke="#c98585" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Front Bangs -->
        <path d="M36 46 C38 26 50 20 60 20 C72 20 84 26 84 48 C78 36 72 34 66 44 C62 34 56 34 50 44 C45 36 40 38 36 46 Z" fill="url(#whHair)"/>
        <!-- Sapphire Tiara -->
        <path d="M42 32 Q60 22 78 32" fill="none" stroke="url(#whGold)" stroke-width="2.5"/>
        <polygon points="60,18 65,28 60,34 55,28" fill="#5ce6ff" stroke="#fff6cf" stroke-width="1.2"/>
        <!-- Sparkles -->
        <circle cx="24" cy="34" r="2.2" fill="#9bf2ff"/>
        <circle cx="96" cy="40" r="1.8" fill="#ffe999"/>
        <circle cx="88" cy="24" r="2.4" fill="#6ae0ff"/>
      </svg>`;
  }

  // Bespoke painterly-style layered SVG for Water Boss (蒼穹古龍・阿奎拉)
  function getWaterBossSVG() {
    return `
      <svg viewBox="0 0 220 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="wbAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#4ce6ff" stop-opacity="0.55"/>
            <stop offset="60%" stop-color="#1058b8" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#000" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="wbWing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a8f6ff"/>
            <stop offset="45%" stop-color="#2299e6"/>
            <stop offset="100%" stop-color="#0b2f70"/>
          </linearGradient>
          <linearGradient id="wbScale" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#7ef0ff"/>
            <stop offset="50%" stop-color="#1976d2"/>
            <stop offset="100%" stop-color="#091f4d"/>
          </linearGradient>
        </defs>
        <circle cx="110" cy="100" r="92" fill="url(#wbAura)"/>
        <!-- Runic Frost Ring -->
        <circle cx="110" cy="96" r="72" fill="none" stroke="#80f0ff" stroke-opacity="0.4" stroke-width="1.6" stroke-dasharray="10 6"/>
        <!-- Glacial Wings -->
        <path d="M106 105 L24 38 L46 84 L18 98 L58 118 L38 144 L94 128 Z" fill="url(#wbWing)" stroke="#bdf8ff" stroke-width="1.5" opacity="0.92"/>
        <path d="M114 105 L196 38 L174 84 L202 98 L162 118 L182 144 L126 128 Z" fill="url(#wbWing)" stroke="#bdf8ff" stroke-width="1.5" opacity="0.92"/>
        <!-- Dragon Neck & Armored Chest -->
        <path d="M84 166 C82 128 92 98 110 88 C128 98 138 128 136 166 Q110 180 84 166 Z" fill="url(#wbScale)" stroke="#9af2ff" stroke-width="1.5"/>
        <!-- Glowing Frost Core -->
        <polygon points="110,114 122,134 110,154 98,134" fill="#d9fdff" stroke="#42d4ff" stroke-width="2"/>
        <!-- Swept Crystal Horns -->
        <path d="M96 66 L70 24 L86 48 L78 54 L94 74 Z" fill="#ccf9ff" stroke="#53c8ff" stroke-width="1.2"/>
        <path d="M124 66 L150 24 L134 48 L142 54 L126 74 Z" fill="#ccf9ff" stroke="#53c8ff" stroke-width="1.2"/>
        <!-- Dragon Head -->
        <path d="M86 68 L110 48 L134 68 L126 98 L110 108 L94 98 Z" fill="url(#wbScale)" stroke="#bff8ff" stroke-width="1.8"/>
        <!-- Glowing Cyan Eyes -->
        <polygon points="94,76 105,80 97,85" fill="#fff"/>
        <polygon points="126,76 115,80 123,85" fill="#fff"/>
        <!-- Floating Ice Shards -->
        <polygon points="48,32 54,44 48,56 42,44" fill="#b8f8ff" opacity="0.85"/>
        <polygon points="172,32 178,44 172,56 166,44" fill="#b8f8ff" opacity="0.85"/>
        <polygon points="110,18 116,30 110,42 104,30" fill="#ffe999" opacity="0.9"/>
      </svg>`;
  }

  return {
    ELEMENTS,
    getOrbSprite,
    getWaterHeroSVG,
    getWaterBossSVG
  };
})();
