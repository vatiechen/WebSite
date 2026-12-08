// 60fps Canvas 2D VFX Engine for Astral Realm: Orb Chronicles
// Handles drag trails, crystal shatter particles, shockwave rings, Bezier homing energy orbs,
// elemental slash/beam attacks, floating board callouts, and trauma-based screen shake.

window.VFX = (() => {
  let canvas = null;
  let ctx = null;
  let shellEl = null;
  let dpr = 1;
  let width = 0;
  let height = 0;

  let reducedFx = false;
  let trauma = 0;
  let shakeTime = 0;
  let hitStopUntil = 0;

  const particles = [];
  const rings = [];
  const homings = [];
  const slashes = [];
  const trails = [];
  const popups = [];

  function init(canvasEl, containerEl) {
    canvas = canvasEl;
    shellEl = containerEl;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas || !shellEl) return;
    const rect = shellEl.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setReducedFx(val) {
    reducedFx = Boolean(val);
    if (reducedFx && shellEl) {
      shellEl.style.transform = "";
      trauma = 0;
    }
    return reducedFx;
  }

  function isReducedFx() {
    return reducedFx;
  }

  function addTrauma(amount) {
    if (reducedFx) return;
    trauma = Math.min(1, trauma + amount);
  }

  function triggerHitStop(ms = 45) {
    if (reducedFx) return;
    hitStopUntil = Math.max(hitStopUntil, performance.now() + ms);
  }

  function getColor(elem) {
    return (window.GameArt && window.GameArt.ELEMENTS[elem]?.color) || "#ffe28a";
  }

  function getLightColor(elem) {
    return (window.GameArt && window.GameArt.ELEMENTS[elem]?.light) || "#ffffff";
  }

  // Glowing stardust trail behind dragged orb
  function addDragTrail(x, y, elem) {
    const color = getColor(elem);
    trails.push({
      x, y,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.5) * 18 - 8,
      r: 3 + Math.random() * 4.5,
      color,
      life: 0,
      maxLife: 0.28 + Math.random() * 0.14
    });
  }

  // Crystal orb shatter burst + expanding shockwave ring
  function spawnOrbBurst(x, y, elem, isEnhanced = false) {
    const color = getColor(elem);
    const light = getLightColor(elem);
    const count = reducedFx ? 6 : (isEnhanced ? 18 : 11);

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 75 + Math.random() * (isEnhanced ? 185 : 135);
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        gravity: 240,
        size: 2.8 + Math.random() * 4.2,
        color: i % 3 === 0 ? light : color,
        shape: i % 2 === 0 ? "diamond" : "circle",
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.25
      });
    }

    rings.push({
      x, y,
      r: 8,
      maxR: isEnhanced ? 56 : 40,
      color: isEnhanced ? "#ffe894" : color,
      lineWidth: isEnhanced ? 4 : 2.6,
      life: 0,
      maxLife: 0.34
    });
  }

  // Quadratic Bezier homing energy motes flying from cleared orb -> Hero Card / HP Bar
  function spawnHomingEnergy(sx, sy, tx, ty, elem, count = 4, onArrive = null) {
    const color = getColor(elem);
    const light = getLightColor(elem);
    const n = reducedFx ? 2 : count;
    for (let i = 0; i < n; i++) {
      const side = (i % 2 === 0 ? 1 : -1) * (40 + Math.random() * 75);
      homings.push({
        sx, sy,
        cx: (sx + tx) * 0.5 + side,
        cy: Math.min(sy, ty) - 35 - Math.random() * 55,
        tx, ty,
        color,
        light,
        size: 4 + Math.random() * 2.5,
        t: 0,
        delay: i * 0.035,
        duration: 0.38 + Math.random() * 0.1,
        onArrive: i === 0 ? onArrive : null
      });
    }
  }

  // Hero -> Boss Elemental Attack Slash + Explosion
  function spawnAttackStrike(sx, sy, tx, ty, elem, isWeak = false) {
    const color = getColor(elem);
    const light = getLightColor(elem);

    // Sweeping arc slash across boss
    slashes.push({
      x: tx + (Math.random() - 0.5) * 34,
      y: ty + (Math.random() - 0.5) * 28,
      angle: -0.75 + Math.random() * 1.5,
      length: isWeak ? 155 : 118,
      color,
      light,
      life: 0,
      maxLife: 0.32
    });

    // Energy beam from hero to boss
    homings.push({
      sx, sy,
      cx: (sx + tx) * 0.5 + (Math.random() - 0.5) * 60,
      cy: (sy + ty) * 0.5,
      tx, ty,
      color,
      light,
      size: isWeak ? 8.5 : 6.5,
      t: 0,
      delay: 0,
      duration: 0.16,
      onArrive: () => {
        spawnImpactExplosion(tx, ty, elem, isWeak ? 24 : 14);
        addTrauma(isWeak ? 0.58 : 0.34);
        if (isWeak) triggerHitStop(55);
      }
    });
  }

  function spawnImpactExplosion(x, y, elem, count = 18) {
    const color = getColor(elem);
    const light = getLightColor(elem);
    const n = reducedFx ? Math.ceil(count * 0.45) : count;

    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 240;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity: 160,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? "#ffffff" : (i % 2 === 0 ? light : color),
        shape: "diamond",
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.3
      });
    }

    rings.push({
      x, y,
      r: 12,
      maxR: 92,
      color: light,
      lineWidth: 4.5,
      life: 0,
      maxLife: 0.38
    });
  }

  // Board-space floating combo callout ("3 COMBO!", "強化!")
  function spawnBoardPopup(x, y, text, color = "#ffe896") {
    popups.push({
      x, y,
      text,
      color,
      life: 0,
      maxLife: 0.72
    });
  }

  let lastTs = performance.now();

  function loop(ts) {
    const rawDt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    // Micro hit-stop pauses VFX motion slightly for crunchy impact
    const dt = ts < hitStopUntil ? rawDt * 0.12 : rawDt;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function update(dt) {
    // Trauma screen shake decay (quadratic shake = smooth & punchy)
    if (trauma > 0 && shellEl && !reducedFx) {
      trauma = Math.max(0, trauma - dt * 2.1);
      shakeTime += dt * 42;
      const shake = trauma * trauma;
      const ox = Math.sin(shakeTime * 1.7) * 11 * shake;
      const oy = Math.cos(shakeTime * 2.3) * 9 * shake;
      shellEl.style.transform = trauma > 0.005 ? `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)` : "";
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      const p = trails[i];
      p.life += dt;
      if (p.life >= p.maxLife) { trails.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) { rings.splice(i, 1); }
    }

    for (let i = homings.length - 1; i >= 0; i--) {
      const h = homings[i];
      if (h.delay > 0) { h.delay -= dt; continue; }
      h.t += dt / h.duration;
      if (h.t >= 1) {
        if (h.onArrive) h.onArrive();
        homings.splice(i, 1);
      }
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.life += dt;
      if (s.life >= s.maxLife) { slashes.splice(i, 1); }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) { popups.splice(i, 1); }
    }
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Drag Trails
    for (const p of trails) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.globalAlpha = alpha * 0.78;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shockwave Rings
    for (const r of rings) {
      const k = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - k, 3);
      const rad = r.r + (r.maxR - r.r) * ease;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * (1 - k * 0.65);
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crystal Particles
    for (const p of particles) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const s = p.size * (0.4 + alpha * 0.7);
      if (p.shape === "diamond") {
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.35);
        ctx.lineTo(s * 0.75, 0);
        ctx.lineTo(0, s * 1.35);
        ctx.lineTo(-s * 0.75, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Homing Energy Orbs (Quadratic Bezier)
    for (const h of homings) {
      if (h.delay > 0) continue;
      const t = Math.min(1, Math.max(0, h.t));
      const inv = 1 - t;
      const x = inv * inv * h.sx + 2 * inv * t * h.cx + t * t * h.tx;
      const y = inv * inv * h.sy + 2 * inv * t * h.cy + t * t * h.ty;

      // Tail
      const pt = Math.max(0, t - 0.14);
      const pinv = 1 - pt;
      const px = pinv * pinv * h.sx + 2 * pinv * pt * h.cx + pt * pt * h.tx;
      const py = pinv * pinv * h.sy + 2 * pinv * pt * h.cy + pt * pt * h.ty;

      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = h.color;
      ctx.lineWidth = h.size * 1.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = h.light;
      ctx.beginPath();
      ctx.arc(x, y, h.size * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    // Elemental Slashes
    for (const s of slashes) {
      const k = s.life / s.maxLife;
      const alpha = Math.sin(k * Math.PI);
      const len = s.length * (0.45 + 0.65 * Math.min(1, k * 2.2));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;

      const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.5, s.color);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, len * 0.55, 11 * (1 - k * 0.5), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(0, 0, len * 0.45, 3.2 * (1 - k * 0.4), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Board Combo Popups (normal composite for crisp text)
    for (const pop of popups) {
      const k = pop.life / pop.maxLife;
      const alpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      const scale = k < 0.18 ? 0.6 + (k / 0.18) * 0.55 : 1.05 - Math.min(0.1, (k - 0.18) * 0.2);
      const yOff = -28 * k;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pop.x, pop.y + yOff);
      ctx.scale(scale, scale);
      ctx.font = '900 17px "Cinzel", "Noto Sans TC", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(6, 9, 22, 0.92)";
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
  }

  return {
    init,
    resize,
    setReducedFx,
    isReducedFx,
    addTrauma,
    triggerHitStop,
    addDragTrail,
    spawnOrbBurst,
    spawnHomingEnergy,
    spawnAttackStrike,
    spawnImpactExplosion,
    spawnBoardPopup
  };
})();
