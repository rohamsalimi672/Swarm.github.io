/* ==========================================================================
   Procedural Picture & Animated Video Canvas Engine
   Purely client-side so every prompt creates a live preview instantly.
   ========================================================================== */

(function () {
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDimensions(aspect, maxSide) {
    const m = maxSide || 900;
    if (aspect === "16:9") return { w: m, h: Math.round((m * 9) / 16) };
    if (aspect === "9:16") return { w: Math.round((m * 9) / 16), h: m };
    if (aspect === "4:3") return { w: m, h: Math.round((m * 3) / 4) };
    return { w: Math.round(m * 0.8), h: Math.round(m * 0.8) };
  }

  function pickPalette(prompt, style, rand) {
    const p = (prompt || "").toLowerCase();
    if (/tokyo|neon|city|rooftop|skyline|cyber/.test(p)) {
      return { bgTop: "#060412", bgMid: "#22103c", bgBot: "#090612", g1: "#a855f7", g2: "#ec4899", g3: "#818cf8", acc: "#f5d0fe" };
    }
    if (/ocean|sea|water|lake|rain|blue/.test(p)) {
      return { bgTop: "#050614", bgMid: "#14123c", bgBot: "#080614", g1: "#8b5cf6", g2: "#38bdf8", g3: "#c084fc", acc: "#ede9fe" };
    }
    if (style === "Anime") {
      return { bgTop: "#0b0620", bgMid: "#2d165a", bgBot: "#0d0720", g1: "#c084fc", g2: "#f472b6", g3: "#60a5fa", acc: "#fff" };
    }
    const g2 = rand() > 0.5 ? "#818cf8" : "#d946ef";
    return { bgTop: "#06040e", bgMid: "#1e0f3a", bgBot: "#080512", g1: "#9333ea", g2, g3: "#c4b5fd", acc: "#f5f3ff" };
  }

  function detectScene(prompt) {
    const p = (prompt || "").toLowerCase();
    if (/city|tokyo|rooftop|street|skyline/.test(p)) return "city";
    if (/sphere|object|studio|product|glass|headphone/.test(p)) return "studio";
    if (/ink|liquid|swirl|abstract|nebula|cosmic|space/.test(p)) return "cosmic";
    return "landscape";
  }

  function drawOrb(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawScene(ctx, w, h, opts, tNorm) {
    const prompt = opts.prompt || "purple dreamscape";
    const seed = opts.seed || hashString(prompt);
    const rand = mulberry32(seed);
    const pal = pickPalette(prompt, opts.style || "Photo", rand);
    const scene = detectScene(prompt);
    const t = (tNorm || 0) * Math.PI * 2;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, pal.bgTop);
    sky.addColorStop(0.55, pal.bgMid);
    sky.addColorStop(1, pal.bgBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const dx = Math.sin(t) * w * 0.04;
    const dy = Math.cos(t * 0.5) * h * 0.03;
    drawOrb(ctx, w * 0.28 + dx, h * 0.28 + dy, Math.max(w, h) * 0.48, pal.g1, 0.48);
    drawOrb(ctx, w * 0.74 - dx, h * 0.36 - dy, Math.max(w, h) * 0.42, pal.g2, 0.35);
    drawOrb(ctx, w * 0.5, h * 0.62, Math.max(w, h) * 0.34, pal.g3, 0.22);

    // Stars
    for (let i = 0; i < (scene === "studio" ? 24 : 90); i++) {
      const sx = rand() * w;
      const sy = rand() * h * 0.68;
      const r = rand() * 1.5 + 0.3;
      const ph = rand() * Math.PI * 2;
      const alpha = (0.3 + rand() * 0.6) * (tNorm === undefined ? 1 : 0.65 + 0.35 * Math.sin(t * 2 + ph));
      ctx.fillStyle = `rgba(248,244,255,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flowing aurora ribbons
    ctx.save();
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      const baseY = h * (0.24 + b * 0.11);
      const amp = h * (0.055 + b * 0.015);
      ctx.moveTo(-20, baseY);
      for (let x = -20; x <= w + 20; x += 22) {
        const y = baseY + Math.sin((x / w) * Math.PI * (2 + b * 0.5) + t + b * 1.3) * amp + Math.cos((x / w) * Math.PI * 3.1 - t * 0.5 + b) * amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 20, baseY + h * 0.2);
      ctx.lineTo(-20, baseY + h * 0.2);
      ctx.closePath();
      const rg = ctx.createLinearGradient(0, baseY - amp, 0, baseY + h * 0.18);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.3, b === 1 ? pal.g2 : pal.g1);
      rg.addColorStop(0.75, pal.g3);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.16 + (2 - b) * 0.04;
      ctx.fillStyle = rg;
      ctx.fill();
    }
    ctx.restore();

    if (scene === "city") {
      const hy = h * 0.68;
      const n = 18;
      for (let i = 0; i < n; i++) {
        const bw = w / n + rand() * w * 0.03;
        const bx = (i / n) * w - rand() * 8;
        const bh = h * (0.12 + rand() * 0.34);
        ctx.fillStyle = i % 3 === 0 ? "#0c0716" : "#120a21";
        ctx.fillRect(bx, hy - bh, bw, bh + h * 0.05);
        for (let r = 0; r < Math.floor(bh / 14); r++) {
          for (let c = 0; c < Math.floor(bw / 10); c++) {
            if (rand() > 0.62) {
              ctx.fillStyle = rand() > 0.25 ? pal.acc : pal.g2;
              ctx.globalAlpha = 0.4 + rand() * 0.5;
              ctx.fillRect(bx + 4 + c * 9, hy - bh + 8 + r * 12, 3.5, 4.5);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      const refG = ctx.createLinearGradient(0, hy, 0, h);
      refG.addColorStop(0, "#1a0c32");
      refG.addColorStop(1, "#05030a");
      ctx.fillStyle = refG;
      ctx.fillRect(0, hy, w, h - hy);
      for (let i = 0; i < 16; i++) {
        ctx.save();
        ctx.globalAlpha = 0.17;
        ctx.fillStyle = i % 2 === 0 ? pal.g1 : pal.g2;
        ctx.fillRect(rand() * w, hy + 2, 10 + rand() * 24, h * (0.16 + rand() * 0.24));
        ctx.restore();
      }
    } else if (scene === "studio") {
      const cx = w * 0.5;
      const cy = h * 0.52 + (tNorm === undefined ? 0 : Math.sin(t) * 6);
      drawOrb(ctx, cx, cy, Math.min(w, h) * 0.36, pal.g1, 0.5);
      const r = Math.min(w, h) * 0.19;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.shadowColor = pal.g3;
      ctx.shadowBlur = 32;
      const og = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      og.addColorStop(0, "#ffffff");
      og.addColorStop(0.32, pal.g3);
      og.addColorStop(0.75, "#241142");
      og.addColorStop(1, "#090612");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(tNorm === undefined ? -0.35 : -0.35 + t * 0.25);
      ctx.strokeStyle = pal.acc;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.48, r * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (scene === "cosmic") {
      const cx = w * 0.5;
      const cy = h * 0.5;
      for (let i = 5; i >= 1; i--) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * (i % 2 === 0 ? 0.35 : -0.25) + i * 0.65);
        const rx = Math.min(w, h) * (0.1 + i * 0.078);
        const ry = rx * (0.55 + 0.15 * Math.sin(t + i));
        const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
        g.addColorStop(0, pal.g1);
        g.addColorStop(0.5, pal.acc);
        g.addColorStop(1, pal.g2);
        ctx.strokeStyle = g;
        ctx.globalAlpha = 0.25 + (6 - i) * 0.09;
        ctx.lineWidth = i === 2 ? 4 : 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawOrb(ctx, cx, cy, Math.min(w, h) * 0.24, pal.acc, 0.32);
    } else {
      const mx = w * 0.5;
      const my = h * 0.33 + (tNorm === undefined ? 0 : Math.sin(t) * 5);
      const mr = Math.min(w, h) * 0.11;
      drawOrb(ctx, mx, my, mr * 3.1, pal.g3, 0.28);
      const mg = ctx.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
      mg.addColorStop(0, "#ffffff");
      mg.addColorStop(0.55, pal.acc);
      mg.addColorStop(1, pal.g1);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      const hy = h * 0.67;
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath();
        ctx.moveTo(0, hy);
        const peaks = 6 + layer * 3;
        for (let i = 0; i <= peaks; i++) {
          const px = (i / peaks) * w;
          const py = hy - h * (layer === 0 ? 0.11 : 0.05) - rand() * h * (layer === 0 ? 0.18 : 0.11);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(w, hy);
        ctx.closePath();
        ctx.fillStyle = layer === 0 ? "#160d2a" : "#0b0716";
        ctx.fill();
      }

      const wg = ctx.createLinearGradient(0, hy, 0, h);
      wg.addColorStop(0, "#241144");
      wg.addColorStop(1, "#05030a");
      ctx.fillStyle = wg;
      ctx.fillRect(0, hy, w, h - hy);

      for (let s = 0; s < 14; s++) {
        const sy = hy + 8 + s * ((h - hy) / 16);
        const sw = mr * (1.7 - s * 0.07) + Math.sin(t * 2 + s) * 10;
        ctx.fillStyle = pal.acc;
        ctx.globalAlpha = 0.24 - s * 0.013;
        ctx.fillRect(mx - sw / 2, sy, sw, 2.2);
      }
      ctx.globalAlpha = 1;
    }

    // Soft floating bokeh particles
    for (let i = 0; i < 24; i++) {
      const px = rand() * w + (tNorm === undefined ? 0 : Math.sin(t + i) * 18);
      const py = ((rand() * h - (tNorm === undefined ? 0 : tNorm * h * (0.14 + rand() * 0.28))) % h + h) % h;
      drawOrb(ctx, px, py, (1.4 + rand() * 3.5) * 3, i % 2 === 0 ? pal.acc : pal.g2, 0.26 + rand() * 0.22);
    }

    // Vignette
    const v = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(4,2,8,0.58)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

  function renderImageToCanvas(canvas, opts) {
    const dim = getDimensions(opts.aspect || "1:1", opts.maxSide || 860);
    canvas.width = dim.w;
    canvas.height = dim.h;
    drawScene(canvas.getContext("2d"), dim.w, dim.h, opts, undefined);
  }

  function attachVideoPlayer(canvas, controls, opts) {
    const dim = getDimensions(opts.aspect || "16:9", opts.maxSide || 760);
    canvas.width = dim.w;
    canvas.height = dim.h;
    const ctx = canvas.getContext("2d");
    const duration = parseInt(opts.duration || "5", 10) || 5;

    let playing = true;
    let progress = 0;
    let lastTs = performance.now();
    let rafId = null;

    const fmt = (sec) => `0:${Math.floor(Math.max(0, Math.min(duration, sec))).toString().padStart(2, "0")}`;

    function syncUI() {
      if (controls.scrubber) controls.scrubber.value = String(Math.round(progress * 1000));
      if (controls.timeEl) controls.timeEl.textContent = `${fmt(progress * duration)} / ${fmt(duration)}`;
      if (controls.playBtn) {
        controls.playBtn.innerHTML = playing
          ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1"/><rect x="13.5" y="5" width="4.5" height="14" rx="1"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l13 7-13 7V5z"/></svg>';
      }
    }

    function tick(ts) {
      if (!canvas.isConnected) {
        if (rafId) cancelAnimationFrame(rafId);
        return;
      }
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (playing) progress = (progress + dt / duration) % 1;
      drawScene(ctx, dim.w, dim.h, opts, progress);
      syncUI();
      rafId = requestAnimationFrame(tick);
    }

    if (controls.playBtn) {
      controls.playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        playing = !playing;
        lastTs = performance.now();
        syncUI();
      });
    }
    if (controls.scrubber) {
      controls.scrubber.addEventListener("input", (e) => {
        e.stopPropagation();
        progress = Number(e.target.value) / 1000;
        drawScene(ctx, dim.w, dim.h, opts, progress);
        syncUI();
      });
    }

    syncUI();
    rafId = requestAnimationFrame(tick);
    return { stop: () => rafId && cancelAnimationFrame(rafId) };
  }

  window.MediaGen = { hashString, renderImageToCanvas, attachVideoPlayer };
})();
