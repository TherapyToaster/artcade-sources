// Toaster Pit v0.8.6 — animated NFT wall. Ten gallery frames on the back wall play the NFT GIF packs
// (156 + 13 + 4 + 6 + 17 + 6 + 9 pieces, credited per piece; see 34b-gifwall-data.js and assets/gifwall/CREDITS.md) from small
// lazy-loaded WebP sprite sheets. The pieces rotate: a fresh hang every deadline plus one frame swap
// every ~24 s, so the whole pack cycles through. Q low quality = static first frame, no timed swaps.
// file:// (no http) falls back to Coty's embedded stills (SkulRz PFP, Messed and Mixed) since WebGL
// refuses file:// images.
(function () {
  var P = PIT.PAL;
  var frames = [];
  var ready = false;
  var time = 0;
  var quality = true;

  // Hardcoded so we never depend on fetch (file:// and offline).
  var MANIFEST = [
    { id: "skulrz4211",  file: "assets/nfts/skulrz4211.jpg",  collection: "SkulRz PFP",          title: "SkulRz PFP #4211",        anim: "crt" },
    { id: "messed58",    file: "assets/nfts/messed58.jpg",    collection: "Messed and Mixed",    title: "Messed and Mixed #58",    anim: "scan" },
    { id: "messed74",    file: "assets/nfts/messed74.jpg",    collection: "Messed and Mixed",    title: "Messed and Mixed #74",    anim: "crt" },
    { id: "skulrz4289",  file: "assets/nfts/skulrz4289.jpg",  collection: "SkulRz PFP",          title: "SkulRz PFP #4289",        anim: "glitch" },
    { id: "messed186",   file: "assets/nfts/messed186.jpg",   collection: "Messed and Mixed",    title: "Messed and Mixed #186",    anim: "scan" },
    { id: "skulrz4076",  file: "assets/nfts/skulrz4076.jpg",  collection: "SkulRz PFP",          title: "SkulRz PFP #4076",        anim: "crt" },
    { id: "skulrz4173",  file: "assets/nfts/skulrz4173.jpg",  collection: "SkulRz PFP",          title: "SkulRz PFP #4173",        anim: "glitch" },
    { id: "skulrz4493",  file: "assets/nfts/skulrz4493.jpg",  collection: "SkulRz PFP",          title: "SkulRz PFP #4493",        anim: "scan" }
  ];

  // v0.8: ten frames on the back wall, none behind the cabinet (the two v0.3 frames at x=±3.55, y=2.55
  // sat behind it and moved out to x=±6.75). The first six are the ones the lucky-frame mechanic uses
  // (all visible on desktop; the inner four also on phones).
  var FS = 1.2;
  var SLOTS = [
    { x: -3.55, y: 3.95, z: -7.86, w: FS, h: FS },
    { x:  3.55, y: 3.95, z: -7.86, w: FS, h: FS },
    { x: -5.15, y: 3.95, z: -7.86, w: FS, h: FS },
    { x:  5.15, y: 3.95, z: -7.86, w: FS, h: FS },
    { x: -5.15, y: 2.45, z: -7.86, w: FS, h: FS },
    { x:  5.15, y: 2.45, z: -7.86, w: FS, h: FS },
    { x: -6.75, y: 3.95, z: -7.86, w: FS, h: FS },
    { x:  6.75, y: 3.95, z: -7.86, w: FS, h: FS },
    { x: -6.75, y: 2.45, z: -7.86, w: FS, h: FS },
    { x:  6.75, y: 2.45, z: -7.86, w: FS, h: FS }
  ];
  var BASE = PIT.GIF_BASE || "assets/gifwall/";
  var CAN_SHEETS = typeof location !== "undefined" && /^https?:$/.test(location.protocol);
  var SWAP_EVERY = 24;      // seconds between single-frame swaps (high quality)
  var pool = [], queue = [], qpos = 0, lastDeadline = -1, swapAcc = 0, swapSlot = 0, loadedCount = 0, failCount = 0;
  var maxAniso = 4, fontsDone = false;

  function hexMat(opts) {
    return new THREE.MeshStandardMaterial(opts);
  }

  function gold(emit) {
    return hexMat({
      color: 0xe3b303, metalness: 0.9, roughness: 0.28,
      emissive: 0xe3b303, emissiveIntensity: emit == null ? 0.35 : emit,
      envMapIntensity: 1.2
    });
  }

  function chrome() {
    return hexMat({
      color: 0xc8ccd4, metalness: 0.95, roughness: 0.18,
      envMapIntensity: 1.4
    });
  }

  function paintFrame(f, t) {
    var ctx = f.ctx, img = f.img, s = 256, anim = f.anim;
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, s, s);
    ctx.drawImage(img, 0, 0, s, s);

    // Rolling scanline / CRT bar
    var barY = ((t * (anim === "scan" ? 55 : 32) + f.phase * 80) % (s + 20)) - 10;
    var grd = ctx.createLinearGradient(0, barY - 8, 0, barY + 14);
    grd.addColorStop(0, "rgba(0,240,255,0)");
    grd.addColorStop(0.5, anim === "scan" ? "rgba(0,240,255,0.28)" : "rgba(255,212,0,0.16)");
    grd.addColorStop(1, "rgba(255,0,200,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, barY - 8, s, 22);

    // Scanlines
    var i, a = anim === "crt" ? 0.18 : 0.1;
    ctx.fillStyle = "rgba(0,0,0," + a + ")";
    for (i = 0; i < s; i += 2) ctx.fillRect(0, i, s, 1);

    // Occasional RGB-split glitch
    var gChance = anim === "glitch" ? 0.08 : 0.025;
    if (Math.random() < gChance || (anim === "glitch" && ((t * 3 + f.phase) % 2.4) < 0.12)) {
      var sliceY = (Math.random() * s) | 0;
      var sliceH = 4 + ((Math.random() * 18) | 0);
      var dx = (Math.random() < 0.5 ? -1 : 1) * (3 + (Math.random() * 10));
      try {
        var sl = ctx.getImageData(0, sliceY, s, sliceH);
        ctx.putImageData(sl, dx, sliceY);
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = "rgba(255,0,200,0.18)";
        ctx.fillRect(dx, sliceY, s, sliceH);
        ctx.fillStyle = "rgba(0,240,255,0.14)";
        ctx.fillRect(-dx, sliceY, s, sliceH);
        ctx.globalCompositeOperation = "source-over";
      } catch (e) { /* tainted canvas — skip */ }
    }

    // Subtle vignette + flicker
    var flick = 0.94 + Math.sin(t * 9 + f.phase * 6) * 0.04;
    ctx.fillStyle = "rgba(0,0,0," + (0.18 * flick) + ")";
    ctx.beginPath();
    var vg = ctx.createRadialGradient(s / 2, s / 2, s * 0.35, s / 2, s / 2, s * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, s, s);

    // Thin cyan/magenta edge
    ctx.strokeStyle = "rgba(0,240,255,0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.strokeStyle = "rgba(255,0,200,0.35)";
    ctx.strokeRect(4, 4, s - 8, s - 8);
    ctx.restore();
    f.tex.needsUpdate = true;
  }

  function drawPlaque(f, piece) {
    var px = f.pctx, W = 512, H = 96;
    px.clearRect(0, 0, W, H);
    px.fillStyle = "#000"; px.fillRect(0, 0, W, H);
    px.fillStyle = piece && piece.own ? "#FFD400" : "#e3b303"; px.fillRect(3, 3, W - 6, H - 6);
    px.fillStyle = "#07060a"; px.fillRect(7, 7, W - 14, H - 14);
    var fam = (PIT.Graffiti && PIT.Graffiti.ready && PIT.Graffiti.FONT_STENCIL) ? PIT.Graffiti.FONT_STENCIL : "monospace";
    var title = piece ? piece.title : "", sub = piece ? piece.sub : "";
    px.textBaseline = "middle";
    px.fillStyle = "#FFD400";
    var fs = 30; px.font = fs + "px " + fam;
    while (fs > 14 && px.measureText(title).width > W - 30) { fs -= 2; px.font = fs + "px " + fam; }
    px.fillText(title, 16, 34);
    px.fillStyle = piece && piece.own ? "#ff00c8" : "#00f0ff";
    fs = 22; px.font = fs + "px " + fam;
    while (fs > 11 && px.measureText(sub).width > W - 30) { fs -= 1; px.font = fs + "px " + fam; }
    px.fillText(sub, 16, 68);
    f.ptex.needsUpdate = true;
  }

  function scanTex() {
    if (scanTex.t) return scanTex.t;
    var c = document.createElement("canvas"); c.width = 8; c.height = 128;
    var x = c.getContext("2d");
    x.clearRect(0, 0, 8, 128);
    x.fillStyle = "rgba(0,0,0,0.22)";
    for (var i = 0; i < 128; i += 2) x.fillRect(0, i, 8, 1);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    scanTex.t = t;
    return t;
  }

  function makeScreen(slot, i) {
    var canv = document.createElement("canvas");
    canv.width = canv.height = 256;
    var ctx = canv.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#10080c";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#FFD400";
    ctx.font = "14px monospace";
    ctx.fillText("LOADING", 96, 130);

    var tex = new THREE.CanvasTexture(canv);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    var group = new THREE.Group();
    group.position.set(slot.x, slot.y, slot.z);

    var bezel = new THREE.Mesh(new THREE.BoxGeometry(slot.w + 0.12, slot.h + 0.12, 0.08), gold(0.4));
    bezel.castShadow = true;
    group.add(bezel);
    var inner = new THREE.Mesh(new THREE.BoxGeometry(slot.w + 0.02, slot.h + 0.02, 0.06), chrome());
    inner.position.z = 0.02;
    group.add(inner);

    var mat = new THREE.MeshStandardMaterial({
      map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.62,
      roughness: 0.28, metalness: 0.05, envMapIntensity: 0.4
    });
    var screen = new THREE.Mesh(new THREE.PlaneGeometry(slot.w, slot.h), mat);
    screen.position.z = 0.07;
    group.add(screen);

    // v0.8: CRT scanlines over the animated sheet (cheap static overlay)
    var scan = new THREE.Mesh(new THREE.PlaneGeometry(slot.w, slot.h), new THREE.MeshBasicMaterial({
      map: scanTex(), transparent: true, depthWrite: false, opacity: 0.55
    }));
    scan.position.z = 0.075;
    scan.visible = false;
    group.add(scan);

    var glass = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w + 0.02, slot.h + 0.02),
      new THREE.MeshPhysicalMaterial({
        color: 0x88a0c0, metalness: 0.1, roughness: 0.06,
        transparent: true, opacity: 0.1, transmission: 0.2,
        clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false
      })
    );
    glass.position.z = 0.09;
    group.add(glass);

    var pC = document.createElement("canvas");
    pC.width = 512; pC.height = 96;
    var pTex = new THREE.CanvasTexture(pC);
    pTex.colorSpace = THREE.SRGBColorSpace;
    pTex.magFilter = THREE.LinearFilter;
    var plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(slot.w * 0.98, 0.19),
      new THREE.MeshStandardMaterial({ map: pTex, emissive: 0x221800, emissiveMap: pTex, emissiveIntensity: 0.55, roughness: 0.5, metalness: 0.2 })
    );
    plaque.position.set(0, -(slot.h / 2) - 0.15, 0.06);
    group.add(plaque);

    var ledM = new THREE.MeshStandardMaterial({
      color: i % 2 ? 0x00f0ff : 0xff00c8, emissive: i % 2 ? 0x00f0ff : 0xff00c8, emissiveIntensity: 0.7, roughness: 0.3
    });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) {
      var led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), ledM);
      led.position.set(d[0] * (slot.w / 2 + 0.04), d[1] * (slot.h / 2 + 0.04), 0.08);
      group.add(led);
    });

    return {
      group: group, ctx: ctx, tex: tex, mat: mat, img: null, scan: scan,
      pctx: pC.getContext("2d"), ptex: pTex,
      anim: ["crt", "scan", "glitch"][i % 3], phase: Math.random() * 10, ledM: ledM,
      piece: null, sheet: null, fx: 0, slot: i
    };
  }

  // Embedded still (Coty's own SkulRz / Messed and Mixed) as placeholder and as the file:// fallback.
  function loadStill(frame, k) {
    var entry = MANIFEST[k % MANIFEST.length];
    var img = new Image();
    img.onload = function () { frame.img = img; if (!frame.sheet) paintFrame(frame, 0); };
    img.src = (PIT.NFT_DATA && PIT.NFT_DATA[entry.id]) || entry.file;
    frame.still = entry;
  }

  function pieceOf(g) {
    var artist = g.a || "";
    return {
      id: g.id, title: g.t, collection: g.col, artist: artist, own: !!g.own, chain: g.ch,
      sub: g.col + (artist ? "  /  " + artist : ""), g: g
    };
  }

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = (rnd() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function buildQueue() {
    var rnd = Math.random;
    // v0.8.4: Coty's newest own pieces lead the own-art frames too
    var own = shuffle(pool.filter(function (p) { return p.own; }), rnd).sort(function (a, b) { return (b.g.new || 0) - (a.g.new || 0); });
    // v0.8.2: newest add-on pack first (g.new = pack rank), shuffled within each pack
    var fresh = shuffle(pool.filter(function (p) { return !p.own && p.g.new; }), rnd).sort(function (a, b) { return b.g.new - a.g.new; });
    var rest = shuffle(pool.filter(function (p) { return !p.own && !p.g.new; }), rnd);
    // first hang: Coty's own art in the two centre frames + two more; v0.8.1: the newest additions fill
    // most of the other frames, and the rest of them lead the rotation
    var first = [], o = 0, f = 0, r = 0, plan = ["own", "own", "new", "new", "own", "new", "new", "own", "new", "new"];
    plan.forEach(function (k) {
      if (k === "own" && o < own.length) first.push(own[o++]);
      else if ((k === "new" || k === "own") && f < fresh.length) first.push(fresh[f++]);
      else first.push(rest[r++]);
    });
    var tail = fresh.slice(f).concat(shuffle(own.slice(o).concat(rest.slice(r)), rnd));
    queue = first.concat(tail).filter(Boolean);
    qpos = 0;
  }

  function onWall(p) {
    for (var i = 0; i < frames.length; i++) if (frames[i].piece === p || frames[i].pending === p) return true;
    return false;
  }

  function nextPiece() {
    if (!queue.length) return null;
    for (var tries = 0; tries < queue.length; tries++) {
      if (qpos >= queue.length) { shuffle(queue, Math.random); qpos = 0; }
      var p = queue[qpos++];
      if (!onWall(p)) return p;
    }
    return queue[0];
  }

  var prefetchHold = [];
  function prefetch() {
    if (!CAN_SHEETS) return;
    for (var k = 0; k < 2; k++) {
      var p = queue[(qpos + k) % queue.length];
      if (!p || p._pref) continue;
      p._pref = true;
      var im = new Image(); im.decoding = "async"; im.src = BASE + p.id + ".webp";
      prefetchHold.push(im); if (prefetchHold.length > 6) prefetchHold.shift();
    }
  }

  function applySheet(f, p, img) {
    var g = p.g;
    var t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = maxAniso;
    t.repeat.set(1 / g.c, 1 / g.r);
    t.needsUpdate = true;
    var old = f.sheet && f.sheet.tex;
    f.sheet = { tex: t, n: g.n, c: g.c, r: g.r, d: g.d, t: 0, k: -1 };
    setCell(f, 0);
    f.mat.map = t; f.mat.emissiveMap = t; f.mat.needsUpdate = true;
    f.scan.visible = true;
    if (old) old.dispose();
    f.fx = 1;
    loadedCount++;
  }

  function setCell(f, k) {
    var s = f.sheet;
    if (!s || s.k === k) return;
    s.k = k;
    var cx = k % s.c, ry = (k / s.c) | 0;
    s.tex.offset.set(cx / s.c, 1 - (ry + 1) / s.r);
  }

  function assign(f, p) {
    if (!p) return;
    f.pending = p;
    if (!CAN_SHEETS) { f.pending = null; return; }
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      if (f.pending !== p) return;
      f.pending = null; f.piece = p;
      drawPlaque(f, p);
      applySheet(f, p, img);
    };
    img.onerror = function () {
      failCount++;
      if (f.pending !== p) return;
      f.pending = null; // keep whatever is showing (and its credit)
    };
    img.src = BASE + p.id + ".webp";
  }

  function stillPiece(f) {
    var e = f.still || MANIFEST[0];
    return { id: e.id, title: e.title, collection: e.collection, artist: "Coty Lake", own: true, sub: e.collection + "  /  Coty Lake" };
  }

  function rotateAll() {
    for (var i = 0; i < frames.length; i++) assign(frames[i], nextPiece());
    prefetch();
  }

  PIT.Nfts = {
    init: function (scene) {
      frames = [];
      pool = (PIT.GIFWALL || []).filter(function (g) { return !g.hide; }).map(pieceOf);
      buildQueue();
      try { var r = PIT.Scene && PIT.Scene._renderer && PIT.Scene._renderer(); if (r) maxAniso = Math.min(4, r.capabilities.getMaxAnisotropy()); } catch (e) {}
      var i, f, light;
      for (i = 0; i < SLOTS.length; i++) {
        f = makeScreen(SLOTS[i], i);
        scene.add(f.group);
        loadStill(f, i);
        drawPlaque(f, stillPiece(f));
        frames.push(f);
      }
      for (i = 0; i < frames.length; i++) assign(frames[i], nextPiece());
      prefetch();
      light = new THREE.PointLight(0xffe0b0, 8, 7, 1.6);
      light.position.set(-4.4, 3.4, -6.6);
      scene.add(light);
      light = new THREE.PointLight(0xffe0b0, 8, 7, 1.6);
      light.position.set(4.4, 3.4, -6.6);
      scene.add(light);
      ready = true;
    },

    setQuality: function (q) { quality = !!q; },

    tick: function (dt) {
      if (!ready) return;
      time += dt;
      if (!fontsDone && PIT.Graffiti && PIT.Graffiti.ready) {
        fontsDone = true;
        frames.forEach(function (f) { drawPlaque(f, f.piece || stillPiece(f)); });
      }
      var st = PIT.game && PIT.game.state;
      if (st && st.deadline !== lastDeadline) {
        if (lastDeadline !== -1) rotateAll();
        lastDeadline = st.deadline;
      }
      if (quality && CAN_SHEETS && queue.length > frames.length) {
        swapAcc += dt;
        if (swapAcc >= SWAP_EVERY) {
          swapAcc = 0;
          assign(frames[swapSlot % frames.length], nextPiece());
          swapSlot = (swapSlot + 3) % frames.length; // hop around the wall
          prefetch();
        }
      }
      var interval = quality ? 0.05 : 0.16;
      var i, f, s, ms = dt * 1000;
      for (i = 0; i < frames.length; i++) {
        f = frames[i];
        s = f.sheet;
        if (s) {
          if (quality && s.n > 1) {
            s.t += ms;
            var guard = 0, d = Math.max(40, s.d[s.k < 0 ? 0 : s.k] || 100);
            while (s.t >= d && guard++ < 8) { s.t -= d; setCell(f, (s.k + 1) % s.n); d = Math.max(40, s.d[s.k] || 100); }
          } else setCell(f, 0);
        } else {
          f._acc = (f._acc || 0) + dt;
          if (f._acc >= interval) { f._acc = 0; paintFrame(f, time); }
        }
        if (f.fx > 0) f.fx = Math.max(0, f.fx - dt * 2.2);
        if (f.ledM) f.ledM.emissiveIntensity = 0.52 + Math.sin(time * 5 + f.phase) * 0.28 + f.fx * 0.6;
        if (f.mat) {
          var base = s ? 0.66 : 0.62;
          f.mat.emissiveIntensity = (base + Math.sin(time * 2.2 + f.phase) * 0.06) * (1 - 0.75 * Math.sin(Math.min(1, f.fx) * Math.PI));
        }
        if (s && f.fx > 0 && quality) s.tex.offset.x = (s.k % s.c) / s.c + (Math.random() - 0.5) * 0.02 * f.fx;
      }
    },

    // current piece per slot: { title, collection, artist, own, sub }
    list: function () { return frames.map(function (f) { return f.piece || stillPiece(f); }); },
    piece: function (i) { return this.list()[i] || null; },
    groups: function () { return frames.map(function (f) { return f.group; }); },
    slots: function () { return SLOTS.slice(0, frames.length); },
    count: function () { return frames.length; },
    rotate: rotateAll,
    total: function () { return pool.length; },
    // grouped credits for the menu: [{ collection, artists, count, own }]
    credits: function () {
      var by = {}, order = [];
      pool.forEach(function (p) {
        var k = p.collection;
        if (!by[k]) { by[k] = { collection: k, artists: [], count: 0, own: p.own, fresh: false }; order.push(k); }
        var e = by[k]; e.count++; if (p.g && p.g.new) e.fresh = true;
        (p.artist ? p.artist.split(", ") : []).forEach(function (a) { if (a && e.artists.indexOf(a) < 0) e.artists.push(a); });
      });
      return order.map(function (k) { return by[k]; }).sort(function (a, b) { return (b.own - a.own) || a.collection.toLowerCase().localeCompare(b.collection.toLowerCase()); });
    },
    _debug: function () {
      return { fresh: pool.filter(function (p) { return p.g.new; }).length, newest: pool.filter(function (p) { return p.g.new === 6; }).map(function (p) { return p.id; }), sheets: CAN_SHEETS, loaded: loadedCount, failed: failCount, pool: pool.length, queue: queue.length, qpos: qpos,
        wall: frames.map(function (f) { return { isNew: !!(f.piece && f.piece.g && f.piece.g.new), rank: (f.piece && f.piece.g && f.piece.g.new) || 0, id: f.piece && f.piece.id, k: f.sheet ? f.sheet.k : -1, n: f.sheet ? f.sheet.n : 0, anim: !!f.sheet }; }) };
    },
    _swapNow: function () { swapAcc = SWAP_EVERY; }
  };
})();
