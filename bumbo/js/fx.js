/**
 * Skullz: Crumb Dungeon — juice, particles, projectiles, scene, CRT post-process.
 * All original. Canvas 2D CRT with optional WebGL. No CDN.
 */
(function (global) {
  const PAL = (global.SPR && SPR.PAL) || {};
  const W = 1280, H = 720;

  const FX = {
    reduced: false,
    crtOn: true,
    particles: [],
    projectiles: [],
    sparks: [],
    ult: { t: 0, type: "bone", life: 0 },
    sceneCache: null,
    sceneKey: "",
    gl: null,
    glReady: false,
    prog: null,
    quad: null,
    tex: null,
    dest: null,
    noise: null,
    time: 0,
    visCanvas: null,
    _glFailed: false
  };

  function loadReduced() {
    try {
      const v = localStorage.getItem("crumb_fx_reduced");
      if (v === "1") FX.reduced = true;
    } catch (e) {}
  }
  function saveReduced() {
    try { localStorage.setItem("crumb_fx_reduced", FX.reduced ? "1" : "0"); } catch (e) {}
  }

  function setReduced(b) {
    FX.reduced = !!b;
    saveReduced();
  }
  function toggleReduced() {
    setReduced(!FX.reduced);
    return FX.reduced;
  }

  function init(visCanvas) {
    loadReduced();
    FX.visCanvas = visCanvas;
    // Offscreen GL so the visible #game canvas can stay 2D (screenshots, fallback).
    try {
      FX.glCanvas = document.createElement("canvas");
      FX.glCanvas.width = W;
      FX.glCanvas.height = H;
      tryInitGL(FX.glCanvas);
    } catch (e) {
      FX._glFailed = true;
    }
    return FX;
  }

  // ---------- Particles ----------
  function burst(x, y, color, n, opts) {
    if (FX.reduced) return;
    opts = opts || {};
    n = Math.min(n || 14, 40);
    const spd = opts.speed || 90;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const s = spd * (0.35 + Math.random() * 0.8);
      FX.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (opts.up || 20),
        life: 0,
        max: opts.life || (0.35 + Math.random() * 0.35),
        color: color,
        size: opts.size || (2 + Math.random() * 3),
        kind: opts.kind || "sq",
        g: opts.g == null ? 180 : opts.g
      });
    }
  }

  function sparkle(x, y, color, n) {
    burst(x, y, color || PAL.green || "#6ee08a", n || 12, { speed: 50, up: 40, kind: "star", g: 40, life: 0.6 });
  }

  function projectile(type, x0, y0, x1, y1, onhit) {
    const dur = FX.reduced ? 0.08 : 0.28;
    FX.projectiles.push({
      type: type, x0: x0, y0: y0, x1: x1, y1: y1,
      t: 0, dur: dur, onhit: onhit, hit: false,
      trail: []
    });
    return dur;
  }

  function triggerUlt(type) {
    FX.ult = { t: 0, type: type || "wild", life: FX.reduced ? 0.25 : 0.75 };
  }

  function easeOut(t) { return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function update(dt) {
    FX.time += dt;
    if (FX.ult.life > 0) {
      FX.ult.t += dt;
      if (FX.ult.t >= FX.ult.life) FX.ult.life = 0;
    }
    for (let i = FX.particles.length - 1; i >= 0; i--) {
      const p = FX.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.vx *= 0.98;
      if (p.life >= p.max) FX.particles.splice(i, 1);
    }
    if (FX.particles.length > 220) FX.particles.splice(0, FX.particles.length - 220);
    for (let i = FX.projectiles.length - 1; i >= 0; i--) {
      const p = FX.projectiles[i];
      p.t += dt;
      const u = Math.min(1, p.t / p.dur);
      const x = p.x0 + (p.x1 - p.x0) * easeOut(u);
      const y = p.y0 + (p.y1 - p.y0) * easeOut(u) - Math.sin(u * Math.PI) * 40;
      if (!FX.reduced) {
        p.trail.push({ x: x, y: y, a: 1 });
        if (p.trail.length > 8) p.trail.shift();
      }
      if (u >= 0.85 && !p.hit) {
        p.hit = true;
        if (p.onhit) p.onhit(x, y);
        const col = (SPR.TILE_COLOR && SPR.TILE_COLOR[p.type]) || PAL.yellow;
        burst(x, y, col, 16, { speed: 120, kind: p.type });
      }
      if (p.t >= p.dur + 0.05) FX.projectiles.splice(i, 1);
    }
  }

  function draw(ctx) {
    // trails + projectiles
    for (let i = 0; i < FX.projectiles.length; i++) {
      const p = FX.projectiles[i];
      const u = Math.min(1, p.t / p.dur);
      const x = p.x0 + (p.x1 - p.x0) * easeOut(u);
      const y = p.y0 + (p.y1 - p.y0) * easeOut(u) - Math.sin(u * Math.PI) * 40;
      const col = (SPR.TILE_COLOR && SPR.TILE_COLOR[p.type]) || "#FFD400";
      // trail
      for (let k = 0; k < p.trail.length; k++) {
        const tr = p.trail[k];
        ctx.globalAlpha = (k / p.trail.length) * 0.5;
        ctx.fillStyle = col;
        ctx.fillRect(tr.x - 2, tr.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      drawProjSprite(ctx, p.type, x, y, u + FX.time * 6);
    }
    // particles
    for (let i = 0; i < FX.particles.length; i++) {
      const p = FX.particles[i];
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.kind === "star") {
        ctx.fillRect(p.x, p.y - p.size, 2, p.size * 2);
        ctx.fillRect(p.x - p.size, p.y, p.size * 2, 2);
      } else {
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawProjSprite(ctx, type, x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1.6, 1.6);
    if (type === "bone") {
      ctx.fillStyle = "#e8dcc8";
      ctx.fillRect(-10, -3, 20, 6);
      ctx.fillRect(-13, -7, 7, 7);
      ctx.fillRect(-13, 0, 7, 7);
      ctx.fillRect(6, -7, 7, 7);
      ctx.fillRect(6, 0, 7, 7);
      ctx.fillStyle = "#fff6e8";
      ctx.fillRect(-6, -2, 8, 2);
    } else if (type === "ember") {
      ctx.fillStyle = "#ff3355";
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff6a00";
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff4c0";
      ctx.beginPath(); ctx.arc(-1, -1, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === "jam") {
      // magenta glob, gold shine — never blood
      ctx.fillStyle = "#a01868";
      ctx.beginPath(); ctx.arc(0, 1, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff4f9a";
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff9ec8";
      ctx.beginPath(); ctx.arc(-2, -2, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff2a0";
      ctx.fillRect(-2, -3, 2, 2);
    } else if (type === "spark") {
      ctx.fillStyle = "#00e8ff";
      ctx.fillRect(-2, -10, 4, 20);
      ctx.fillRect(-10, -2, 20, 4);
      ctx.fillStyle = "#fff380";
      ctx.fillRect(-2, -2, 4, 4);
    } else if (type === "butter") {
      ctx.fillStyle = "#e0b020";
      ctx.fillRect(-8, -5, 16, 10);
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(-7, -4, 14, 8);
      ctx.fillStyle = "#fff6b0";
      ctx.fillRect(-5, -3, 6, 2);
    } else if (type === "crumb") {
      ctx.fillStyle = "#8a5a28";
      ctx.fillRect(-7, -7, 14, 14);
      ctx.fillStyle = "#f0d090";
      ctx.fillRect(-5, -5, 10, 10);
    } else {
      ctx.fillStyle = "#FFD400";
      ctx.fillRect(-5, -5, 10, 10);
    }
    ctx.restore();
  }

  function drawUlt(ctx, w, h) {
    if (FX.ult.life <= 0) return;
    const u = FX.ult.t / FX.ult.life;
    const col = (SPR.TILE_COLOR && SPR.TILE_COLOR[FX.ult.type]) || "#FFD400";
    ctx.save();
    // flash
    const flash = u < 0.28 ? (1 - u / 0.28) * 0.7 : 0;
    ctx.fillStyle = col;
    ctx.globalAlpha = flash;
    ctx.fillRect(0, 0, w, h);
    // expanding ring
    const r = 40 + u * 900;
    ctx.globalAlpha = Math.max(0, 0.85 - u);
    ctx.strokeStyle = col;
    ctx.lineWidth = 18 - u * 10;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.38, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.38, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    // second ring
    ctx.globalAlpha = Math.max(0, 0.6 - u);
    ctx.strokeStyle = PAL.cyan || "#00e8ff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.38, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    // title
    ctx.globalAlpha = Math.min(1, (1 - u) * 1.6);
    const msg = "ULTIMATE";
    const sc = 8;
    const tw = SPR.textWidth(msg, sc);
    SPR.drawTextGlitch(ctx, msg, (w - tw) / 2, h * 0.32, PAL.yellow, sc, FX.time * 20);
    const sub = String(FX.ult.type || "").toUpperCase();
    const sw = SPR.textWidth(sub, 4);
    SPR.drawText(ctx, sub, (w - sw) / 2, h * 0.32 + 72, col, 4);
    ctx.restore();
  }

  // ---------- Layered scene ----------
  function drawScene(ctx, time, room, reduced) {
    const key = (room && room.name) || "default";
    if (!FX.sceneCache || FX.sceneKey !== key) {
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const octx = off.getContext("2d");
      octx.imageSmoothingEnabled = false;
      paintStaticRoom(octx, room);
      FX.sceneCache = off;
      FX.sceneKey = key;
    }
    ctx.drawImage(FX.sceneCache, 0, 0);
    if (!reduced) paintAnimatedOverlays(ctx, time, room);
  }

  function roomTint(room) {
    if (!room) return { wall: "#14141e", accent: "#FFD400", fog: "rgba(0,232,255,0.03)" };
    if (room.boss) return { wall: "#16120a", accent: "#FFD400", fog: "rgba(255,212,0,0.05)" };
    if (room.elite) return { wall: "#101420", accent: "#00e8ff", fog: "rgba(0,232,255,0.06)" };
    const n = room.name || "";
    if (n.indexOf("Butter") >= 0) return { wall: "#16140c", accent: "#ffe066", fog: "rgba(255,224,102,0.05)" };
    if (n.indexOf("Cutlery") >= 0) return { wall: "#12141a", accent: "#c8c8d4", fog: "rgba(200,200,212,0.04)" };
    if (n.indexOf("Chrome") >= 0) return { wall: "#10141a", accent: "#00e8ff", fog: "rgba(0,232,255,0.06)" };
    return { wall: "#141218", accent: "#d4a056", fog: "rgba(212,160,86,0.04)" };
  }

  function paintStaticRoom(ctx, room) {
    const tint = roomTint(room);
    ctx.fillStyle = "#07070b";
    ctx.fillRect(0, 0, W, H);
    // far wall bricks
    ctx.fillStyle = tint.wall;
    ctx.fillRect(0, 0, W, 280);
    const brick = "#1a1824", brick2 = "#201e2c", mortar = "#0a0a12";
    for (let row = 0; row < 18; row++) {
      const off = (row % 2) * 16;
      for (let col = -1; col < 42; col++) {
        const x = col * 32 + off, y = row * 16;
        ctx.fillStyle = ((col + row) % 3 === 0) ? brick2 : brick;
        ctx.fillRect(x, y, 31, 15);
        ctx.fillStyle = mortar;
        ctx.fillRect(x, y, 32, 1);
        ctx.fillRect(x, y, 1, 16);
        if ((col + row) % 11 === 0) {
          ctx.fillStyle = "rgba(0,232,255,0.06)";
          ctx.fillRect(x + 6, y + 4, 8, 2);
        }
        // grime
        if ((col * 13 + row * 7) % 17 === 0) {
          ctx.fillStyle = "rgba(0,0,0,0.25)";
          ctx.fillRect(x + 4, y + 6, 18, 6);
        }
      }
    }
    // hanging cables
    ctx.strokeStyle = "#2a2a36";
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const x0 = 70 + i * 155;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      for (let y = 0; y < 180; y += 8) {
        ctx.lineTo(x0 + Math.sin(y * 0.08 + i) * 6, y);
      }
      ctx.stroke();
      ctx.fillStyle = PAL.yellowDim || "#c9a800";
      for (let y = 20; y < 180; y += 36) {
        ctx.fillRect(x0 + Math.sin(y * 0.08 + i) * 6 - 1, y, 3, 2);
      }
    }
    // wall TVs (static drawn animated later — just bezels here)
    function wallTV(x, y, tw, th) {
      ctx.fillStyle = "#3a3a46";
      ctx.fillRect(x - 6, y - 6, tw + 12, th + 18);
      ctx.fillStyle = "#6e6e7a";
      ctx.fillRect(x - 4, y - 4, tw + 8, th + 12);
      ctx.fillStyle = "#000";
      ctx.fillRect(x, y, tw, th);
      ctx.fillStyle = "#3a3a46";
      ctx.fillRect(x + 6, y + th + 2, 8, 5);
      ctx.fillStyle = "#FFD400";
      ctx.fillRect(x + tw - 22, y + th + 2, 16, 4);
    }
    wallTV(40, 36, 110, 72);
    wallTV(280, 22, 150, 90);
    wallTV(1080, 40, 120, 76);
    // mid kitchen counter
    ctx.fillStyle = "#2a2420";
    ctx.fillRect(0, 268, 920, 28);
    ctx.fillStyle = "#3a342c";
    ctx.fillRect(0, 268, 920, 5);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 294, 920, 3);
    // rust stains on counter
    ctx.fillStyle = "rgba(138,90,40,0.3)";
    ctx.fillRect(80, 274, 40, 8);
    ctx.fillRect(400, 276, 60, 6);
    // oven
    ctx.fillStyle = "#2a2a32";
    ctx.fillRect(50, 188, 130, 82);
    ctx.fillStyle = "#1a1a22";
    ctx.fillRect(58, 196, 114, 58);
    ctx.fillStyle = "#0a0604";
    ctx.fillRect(64, 202, 102, 46);
    ctx.fillStyle = "#a02800";
    ctx.fillRect(80, 222, 40, 10);
    ctx.fillStyle = "#ff6a00";
    ctx.fillRect(86, 224, 24, 6);
    ctx.fillStyle = "#6e6e7a";
    ctx.beginPath(); ctx.arc(110, 266, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFD400";
    ctx.beginPath(); ctx.arc(110, 266, 3, 0, Math.PI * 2); ctx.fill();
    // hanging pan
    ctx.fillStyle = "#6e6e7a";
    ctx.fillRect(250, 110, 5, 50);
    ctx.beginPath(); ctx.ellipse(252, 168, 28, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a3a46";
    ctx.beginPath(); ctx.ellipse(252, 168, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
    // toast rack
    ctx.fillStyle = "#3a3a46";
    ctx.fillRect(400, 220, 70, 50);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#6e6e7a";
      ctx.fillRect(408 + i * 16, 208, 8, 60);
      ctx.fillStyle = i % 2 ? "#d4a056" : "#8a5a28";
      ctx.fillRect(409 + i * 16, 214, 6, 22);
    }
    // pipes
    ctx.fillStyle = "#4a4a58";
    ctx.fillRect(700, 80, 14, 190);
    ctx.fillRect(700, 140, 80, 10);
    ctx.fillStyle = "#6e6e7a";
    ctx.fillRect(703, 80, 4, 190);
    // floor
    ctx.fillStyle = "#101014";
    ctx.fillRect(0, 298, W, H - 298);
    for (let y = 300; y < H; y += 22) {
      for (let x = 0; x < W; x += 28) {
        ctx.fillStyle = ((x / 28 + y / 22) | 0) % 2 ? "#1a1a24" : "#14141c";
        ctx.fillRect(x, y, 27, 21);
        if ((x + y) % 90 === 0) {
          ctx.fillStyle = "rgba(212,160,86,0.25)";
          ctx.fillRect(x + 6, y + 8, 3, 3); // crumbs
        }
        if ((x + y) % 140 === 0) {
          ctx.fillStyle = "rgba(255,224,102,0.15)";
          ctx.fillRect(x + 10, y + 6, 10, 6); // grease
        }
      }
    }
    // caution stripe
    for (let x = 0; x < W; x += 28) {
      ctx.fillStyle = (x / 28) % 2 === 0 ? "#FFD400" : "#000";
      ctx.fillRect(x, 690, 28, 10);
    }
    // floor cables
    ctx.strokeStyle = "#1a1a22";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const y0 = 340 + i * 50;
      ctx.moveTo(0, y0);
      for (let x = 0; x < 900; x += 10) {
        ctx.lineTo(x, y0 + Math.sin(x * 0.04 + i) * 7);
      }
      ctx.stroke();
    }
    // side panel wall (right) darker so UI pops
    const g = ctx.createLinearGradient(900, 0, 1280, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.4, "rgba(0,0,0,0.25)");
    g.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = g;
    ctx.fillRect(900, 0, 380, H);
  }

  function paintAnimatedOverlays(ctx, time, room) {
    const tint = roomTint(room);
    // flicker lights
    const flick = 0.85 + Math.sin(time * 17) * 0.05 + ((time * 3) % 1 < 0.03 ? -0.15 : 0);
    ctx.fillStyle = tint.fog;
    ctx.globalAlpha = flick;
    ctx.fillRect(0, 0, W, 280);
    ctx.globalAlpha = 1;
    // TV static on wall sets
    function tvStatic(x, y, tw, th) {
      SPR.drawStatic(ctx, x, y, tw, th, 0.14, time + x);
      // scan
      const b = ((time * 80 + x) | 0) % th;
      ctx.fillStyle = "rgba(0,232,255,0.12)";
      ctx.fillRect(x, y + b, tw, 6);
    }
    tvStatic(40, 36, 110, 72);
    tvStatic(280, 22, 150, 90);
    tvStatic(1080, 40, 120, 76);
    // oven glow pulse
    ctx.globalAlpha = 0.4 + Math.sin(time * 6) * 0.25;
    ctx.fillStyle = "#ff6a00";
    ctx.fillRect(86, 224, 24, 6);
    if (SPR.IM && SPR.IM.glow && SPR.IM.glow.ember) {
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(SPR.IM.glow.ember, 70, 200, 60, 50);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    // floating dust
    const rand = (typeof Board !== "undefined" && Board.rng) ? Board.rng(42) : Math.random;
    // use deterministic positions, drift with time
    for (let i = 0; i < 28; i++) {
      const px = (i * 97 + time * (8 + i % 5) * 6) % W;
      const py = 40 + ((i * 53) % 400) + Math.sin(time * 0.7 + i) * 8;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,212,0,0.22)" : "rgba(200,200,212,0.16)";
      ctx.fillRect(px, py, 2, 2);
    }
    // fluorescent flicker band
    if (((time * 11) | 0) % 17 === 0) {
      ctx.fillStyle = "rgba(0,232,255,0.04)";
      ctx.fillRect(0, 0, W, 280);
    }
    // slow scan
    const band = ((time * 36) | 0) % H;
    ctx.fillStyle = "rgba(0,232,255,0.025)";
    ctx.fillRect(0, band, W, 20);
  }

  // ---------- CRT post-process ----------
  const VERT = "attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos*0.5+0.5; vUv.y = 1.0-vUv.y; gl_Position = vec4(aPos,0.0,1.0); }";
  const FRAG = [
    "precision mediump float;",
    "uniform sampler2D uTex;",
    "uniform vec2 uRes;",
    "uniform float uTime, uBloom, uAberration, uCurve, uNoise, uScan;",
    "varying vec2 vUv;",
    "vec2 curve(vec2 uv){",
    "  uv = uv*2.0-1.0;",
    "  vec2 off = vec2(uv.y*uv.y, uv.x*uv.x) * uCurve;",
    "  uv *= 1.0 + off;",
    "  return uv*0.5+0.5;",
    "}",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }",
    "void main(){",
    "  vec2 uv = curve(vUv);",
    "  if(uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0){ gl_FragColor=vec4(0.0,0.0,0.0,1.0); return; }",
    "  float ca = uAberration * (0.25 + length(uv-0.5)*1.4);",
    "  float r = texture2D(uTex, uv + vec2(ca,0.0)).r;",
    "  float g = texture2D(uTex, uv).g;",
    "  float b = texture2D(uTex, uv - vec2(ca,0.0)).b;",
    "  vec3 col = vec3(r,g,b);",
    "  vec3 acc = vec3(0.0);",
    "  acc += texture2D(uTex, uv+vec2(1.5,0.0)/uRes).rgb;",
    "  acc += texture2D(uTex, uv+vec2(-1.5,0.0)/uRes).rgb;",
    "  acc += texture2D(uTex, uv+vec2(0.0,1.5)/uRes).rgb;",
    "  acc += texture2D(uTex, uv+vec2(0.0,-1.5)/uRes).rgb;",
    "  acc += texture2D(uTex, uv+vec2(2.5,2.5)/uRes).rgb;",
    "  acc += texture2D(uTex, uv+vec2(-2.5,2.5)/uRes).rgb;",
    "  acc *= 0.166;",
    "  float lum = dot(acc, vec3(0.3,0.5,0.2));",
    "  col += acc * uBloom * max(0.0, lum-0.5);",
    "  float scan = 0.86 + 0.14 * sin(uv.y * uRes.y * 3.14159);",
    "  col *= mix(1.0, scan, uScan);",
    "  float bar = smoothstep(0.06, 0.0, abs(fract(uTime*0.07)-uv.y));",
    "  col += vec3(0.0,0.035,0.045) * bar;",
    "  float vig = 1.0 - 0.5 * dot(uv-0.5, uv-0.5) * 3.2;",
    "  col *= vig;",
    "  float n = hash(uv + fract(uTime*0.17));",
    "  col += (n-0.5) * uNoise;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("CRT shader", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function tryInitGL(canvas) {
    if (FX._glFailed) return;
    let gl = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: false, antialias: false, preserveDrawingBuffer: true,
        premultipliedAlpha: false
      });
    } catch (e) { gl = null; }
    if (!gl) { FX._glFailed = true; return; }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { FX._glFailed = true; return; }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("CRT link", gl.getProgramInfoLog(prog));
      FX._glFailed = true;
      return;
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    FX.gl = gl;
    FX.prog = prog;
    FX.quad = buf;
    FX.tex = tex;
    FX.glReady = true;
    FX._locs = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      uTex: gl.getUniformLocation(prog, "uTex"),
      uRes: gl.getUniformLocation(prog, "uRes"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uBloom: gl.getUniformLocation(prog, "uBloom"),
      uAberration: gl.getUniformLocation(prog, "uAberration"),
      uCurve: gl.getUniformLocation(prog, "uCurve"),
      uNoise: gl.getUniformLocation(prog, "uNoise"),
      uScan: gl.getUniformLocation(prog, "uScan")
    };
  }

  function presentGL(scene) {
    const gl = FX.gl;
    const loc = FX._locs;
    gl.viewport(0, 0, W, H);
    gl.useProgram(FX.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, FX.quad);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, FX.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    gl.uniform1i(loc.uTex, 0);
    gl.uniform2f(loc.uRes, W, H);
    gl.uniform1f(loc.uTime, FX.time);
    const red = FX.reduced;
    gl.uniform1f(loc.uBloom, red ? 0.04 : 0.32);
    gl.uniform1f(loc.uAberration, red ? 0.0003 : 0.0015);
    gl.uniform1f(loc.uCurve, red ? 0.03 : 0.075);
    gl.uniform1f(loc.uNoise, red ? 0.012 : 0.032);
    gl.uniform1f(loc.uScan, red ? 0.4 : 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function present2D(scene, dest) {
    // If dest already has a 2d context (or we create one)
    let ctx;
    try { ctx = dest.getContext("2d"); } catch (e) { return; }
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    // slight scale for curvature approximation — just draw centered
    if (FX.reduced) {
      ctx.drawImage(scene, 0, 0);
    } else {
      // mild barrel via 3 strips? too expensive. Draw with slight RGB split.
      ctx.globalAlpha = 1;
      ctx.drawImage(scene, 0, 0);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.12;
      ctx.drawImage(scene, -1.5, 0);
      ctx.globalAlpha = 0.1;
      ctx.drawImage(scene, 1.5, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
    SPR.drawScanlines(ctx, W, H, FX.reduced ? 0.1 : 0.18);
    SPR.drawVignette(ctx, W, H);
    // noise
    if (!FX.reduced) {
      ctx.globalAlpha = 0.07;
      const rand = Math.random;
      for (let i = 0; i < 80; i++) {
        const v = (rand() * 255) | 0;
        ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        ctx.fillRect(rand() * W, rand() * H, 2, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  function present(sceneCanvas, destCanvas) {
    if (FX.crtOn && FX.glReady && FX.gl && !FX._glFailed) {
      try {
        presentGL(sceneCanvas);
        const ctx = destCanvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(FX.glCanvas, 0, 0, W, H);
        }
        return;
      } catch (e) {
        console.warn("CRT GL present failed, using 2D", e);
        FX.glReady = false;
        FX._glFailed = true;
      }
    }
    present2D(sceneCanvas, destCanvas);
  }

  // Public
  const API = {
    FX: FX,
    init: init,
    setReduced: setReduced,
    toggleReduced: toggleReduced,
    burst: burst,
    sparkle: sparkle,
    projectile: projectile,
    triggerUlt: triggerUlt,
    update: update,
    draw: draw,
    drawUlt: drawUlt,
    drawScene: drawScene,
    present: present,
    easeOut: easeOut,
    easeInOut: easeInOut,
    paintStaticRoom: paintStaticRoom
  };
  global.FX = API;
})(typeof window !== "undefined" ? window : globalThis);
