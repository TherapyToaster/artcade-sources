// Toaster Pit v0.7 — on-screen interactables: 3D props on the cabinet and in the room that the
// player taps / clicks. Hover + tap highlight, screen-space hit proxies (>= 44 px), juicy feedback.
// Rules live in 21-tools.js; this file only builds, highlights and animates.
(function () {
  var P = PIT.PAL;
  var S = null, items = [], byId = {}, time = 0, ready = false;
  var box = new THREE.Box3(), v3 = new THREE.Vector3();
  var stickerGroups = [], stickerGen = -1, residue = [], stickerRun = null;
  var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  var dial, dialFace, dialPlate, dialCtx, dialTex, dialAngle = 0, dialKey = "";
  var plate, plateCtx, plateTex, plateKey = "";
  var trayPile, trayLabelCtx, trayLabelTex, trayKey = "", trayShown = 0, trayDrain = 0;
  var foamGroup, foamLeds = [], foamParts = [];
  var holdFrames = [], holdPreview = -1;
  var nftGroups = [], nftBase = [], luckyHalo;
  var tvMsg = null, jolt = 0, haloTexCache = null;
  var MIN = 44;

  function canvasTex(cv) {
    var t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }
  function cnv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return { c: c, x: c.getContext("2d") }; }
  function font(px) { return px + "px " + ((PIT.Graffiti && PIT.Graffiti.ready) ? PIT.Graffiti.FONT_STENCIL : "monospace"); }
  function std(o) { return new THREE.MeshStandardMaterial(o); }
  function chromeM(col) { return std({ color: col || 0xc8ccd4, metalness: 0.9, roughness: 0.28, envMapIntensity: 1.0 }); }
  function m(geo, mat, parent, x, y, z) { var me = new THREE.Mesh(geo, mat); me.position.set(x || 0, y || 0, z || 0); parent.add(me); return me; }
  function hitBox(parent, w, h, d, x, y, z) {
    var me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    me.position.set(x || 0, y || 0, z || 0); parent.add(me); return me;
  }

  function haloTex() {
    if (haloTexCache) return haloTexCache;
    var k = cnv(128, 128), g = k.x.createRadialGradient(64, 64, 10, 64, 64, 62);
    g.addColorStop(0, "rgba(255,255,255,0.0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.55)");
    g.addColorStop(0.75, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    k.x.fillStyle = g; k.x.fillRect(0, 0, 128, 128);
    haloTexCache = canvasTex(k.c);
    return haloTexCache;
  }
  function makeHalo(parent, w, h, color, x, y, z) {
    var me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
      map: haloTex(), color: color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    me.position.set(x || 0, y || 0, z || 0);
    me.renderOrder = 6;
    parent.add(me);
    return me;
  }

  function addItem(id, obj, hit, halo, opt) {
    var it = { id: id, obj: obj, hit: hit || obj, halo: halo, prio: (opt && opt.prio) || 0, punch: 0, hov: 0,
      baseScale: obj.scale.x, color: (opt && opt.color) || 0xffd400, bias: (opt && opt.bias) || null, off: false };
    items.push(it); byId[id] = it;
    return it;
  }

  // ---------- stickers ----------
  function drawSticker(k, def, seed) {
    var ctx = k.x, rng = PIT.makeRng(seed);
    ctx.clearRect(0, 0, 256, 256);
    if (PIT.Graffiti && PIT.Graffiti.sticker) {
      PIT.Graffiti.sticker(ctx, 128, 104, def.kind === "word" ? 216 : 176, 176, def.kind, rng, { bg: def.bg, word: def.word, rot: 0 });
    } else { ctx.fillStyle = def.bg; ctx.fillRect(30, 20, 196, 170); }
    // tape strip with the effect name
    ctx.save();
    ctx.translate(128, 218); ctx.rotate(-0.04);
    ctx.fillStyle = "rgba(0,0,0,0.88)"; ctx.fillRect(-118, -24, 236, 48);
    ctx.strokeStyle = P.yellow; ctx.lineWidth = 3; ctx.strokeRect(-115, -21, 230, 42);
    ctx.font = font(40); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = P.yellow; ctx.fillText(def.short, 0, 2);
    ctx.restore();
  }
  function buildStickers() {
    var xs = [-0.78, 0.02, 0.78], i;
    for (i = 0; i < 3; i++) {
      var g = new THREE.Group();
      g.position.set(xs[i], 0.43, 0.805);
      g.rotation.z = [0.09, -0.06, 0.11][i];
      S.machine.add(g);
      var k = cnv(256, 256), tex = canvasTex(k.c);
      var mat = std({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.55, metalness: 0.05, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.22, depthWrite: false });
      var me = m(new THREE.PlaneGeometry(0.36, 0.36), mat, g, 0, 0, 0);
      me.renderOrder = 4;
      var halo = makeHalo(g, 0.56, 0.56, 0xff00c8, 0, 0, -0.004);
      var hb = hitBox(g, 0.36, 0.3, 0.02, 0, 0.03, 0);
      // glue residue left behind after peeling
      var res = m(new THREE.PlaneGeometry(0.27, 0.25), new THREE.MeshBasicMaterial({ color: 0x2a2420, transparent: true, opacity: 0, depthWrite: false }), S.machine, xs[i], 0.43, 0.802);
      res.rotation.z = g.rotation.z; res.renderOrder = 3;
      residue[i] = res;
      stickerGroups[i] = { g: g, k: k, tex: tex, mat: mat, mesh: me, peelT: -1, rot: g.rotation.z };
      addItem("ia:sticker:" + i, g, hb, halo, { prio: 5, color: 0xff00c8, bias: "up" });
    }
  }
  function syncStickers(st) {
    var t = st && st.tools;
    if (!t) return;
    var i;
    if (t.stickerGen !== stickerGen || stickerRun !== st) {
      if (stickerRun !== st) { tvMsg = null; jolt = 0; }
      stickerRun = st;
      stickerGen = t.stickerGen;
      for (i = 0; i < 3; i++) {
        var sg = stickerGroups[i], def = PIT.STICKER_BY_ID[t.stickers[i].id];
        drawSticker(sg.k, def, 1000 + stickerGen * 7 + i);
        sg.tex.needsUpdate = true;
        sg.peelT = -1;
        sg.g.visible = true; sg.g.position.set(sg.g.position.x, 0.43, 0.805); sg.g.rotation.set(0, 0, sg.rot);
        sg.mat.opacity = 1;
        residue[i].material.opacity = 0;
      }
    }
    for (i = 0; i < 3; i++) {
      var s2 = stickerGroups[i];
      if (t.stickers[i].peeled && s2.peelT < 0) { s2.g.visible = false; residue[i].material.opacity = 0.55; }
    }
  }
  function tickStickers(dt) {
    var i, sg, u, xs = [-0.78, 0.02, 0.78];
    for (i = 0; i < stickerGroups.length; i++) {
      sg = stickerGroups[i];
      if (sg.peelT >= 0) {
        sg.peelT += dt / 0.7;
        u = Math.min(1, sg.peelT);
        sg.g.rotation.x = -u * 1.4;
        sg.g.rotation.z = sg.rot + u * 2.2;
        sg.g.position.set(xs[i] + u * 0.25, 0.43 + u * 0.55 - u * u * 0.2, 0.805 + u * 0.9);
        sg.mat.opacity = 1 - u * u;
        residue[i].material.opacity = 0.55 * u;
        if (u >= 1) { sg.peelT = -1; sg.g.visible = false; }
      }
    }
  }

  // ---------- butter dial ----------
  function drawDial(t) {
    var ctx = dialCtx, i, n = PIT.DIAL.length;
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = "rgba(0,0,0,0.9)"; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = P.yellow; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 120);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = font(36); ctx.fillStyle = P.yellow; ctx.fillText("BUTTER " + t.butter, 128, 38);
    var name = t.dial === "off" ? "OFF" : PIT.SYM_BY_ID[t.dial].name.toUpperCase();
    ctx.font = font(name.length > 11 ? 26 : 30);
    ctx.fillStyle = t.dial === "off" ? P.boneDk : (t.butter >= PIT.Tools.dialCost(t.dial) ? P.cyan : P.glitch);
    ctx.fillText(name, 128, 90);
    dialTex.needsUpdate = true;
  }
  function buildDial() {
    dial = new THREE.Group();
    dial.position.set(-1.82, 1.28, 0.44);
    S.machine.add(dial);
    m(new THREE.BoxGeometry(0.2, 0.62, 0.26), chromeM(0x8a8a94), dial, 0.12, -0.08, -0.16);       // bracket into the cheek
    var butterM = std({ color: 0xffd76a, roughness: 0.38, metalness: 0.25, emissive: 0xffd400, emissiveIntensity: 0.18 });
    var body = m(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 28), butterM, dial, 0, 0.06, 0);
    body.rotation.x = Math.PI / 2;
    dialFace = new THREE.Group(); dialFace.position.set(0, 0.06, 0.055); dial.add(dialFace);
    var notch = m(new THREE.BoxGeometry(0.04, 0.12, 0.03), std({ color: 0x111111, roughness: 0.5 }), dialFace, 0, 0.09, 0);
    m(new THREE.SphereGeometry(0.035, 10, 8), std({ color: 0xff5a00, emissive: 0xff5a00, emissiveIntensity: 0.5 }), dialFace, 0, 0, 0.01);
    notch.castShadow = false;
    // tick marks
    var i, n = PIT.DIAL.length;
    for (i = 0; i < n; i++) {
      var a = -i * (Math.PI * 2 / n), tk = m(new THREE.BoxGeometry(0.02, 0.05, 0.02), std({ color: i ? 0x111111 : 0x7a0070 }), dial, Math.sin(-a) * 0.215, 0.06 + Math.cos(a) * 0.215, 0.02);
      tk.rotation.z = a;
    }
    var k = cnv(256, 128); dialCtx = k.x; dialTex = canvasTex(k.c);
    dialPlate = m(new THREE.PlaneGeometry(0.4, 0.2), std({ map: dialTex, emissive: 0xffffff, emissiveMap: dialTex, emissiveIntensity: 0.3, roughness: 0.6 }), dial, 0, -0.27, 0.0);
    var halo = makeHalo(dial, 0.7, 0.8, 0xffd400, 0, -0.05, -0.01);
    var hb = hitBox(dial, 0.44, 0.66, 0.15, 0, -0.06, 0);
    addItem("ia:dial", dial, hb, halo, { prio: 3, color: 0xffd400 });
  }

  // ---------- smack plate ----------
  function drawPlate(t) {
    var ctx = plateCtx;
    ctx.clearRect(0, 0, 200, 230);
    var g = ctx.createLinearGradient(0, 0, 200, 230); g.addColorStop(0, "#9aa0aa"); g.addColorStop(0.5, "#d7dbe2"); g.addColorStop(1, "#7c818a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 200, 230);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; // dents
    [[60, 90, 16], [130, 70, 12], [104, 132, 20], [70, 160, 10]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, 7); ctx.fill(); });
    // spray hand print (our own)
    ctx.fillStyle = "rgba(255,90,0,0.92)";
    ctx.beginPath(); ctx.ellipse(100, 120, 34, 40, 0, 0, 7); ctx.fill();
    [[-30, -44, -0.35], [-12, -58, -0.1], [8, -60, 0.05], [27, -50, 0.28], [44, -6, 1.0]].forEach(function (f) {
      ctx.save(); ctx.translate(100 + f[0], 120 + f[1]); ctx.rotate(f[2]); ctx.fillRect(-7, -26, 14, 40); ctx.beginPath(); ctx.arc(0, -26, 7, 0, 7); ctx.fill(); ctx.restore();
    });
    ctx.fillStyle = "rgba(0,0,0,0.85)"; ctx.fillRect(0, 186, 200, 44);
    ctx.font = font(30); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = t.smacksLeft > 0 ? P.yellow : P.boneDk; ctx.fillText("SMACK x" + t.smacksLeft, 100, 209);
    ctx.fillStyle = "#000"; ctx.font = font(28); ctx.fillText("HIT ME", 100, 26);
    plateTex.needsUpdate = true;
  }
  function buildPlate() {
    plate = new THREE.Group();
    plate.position.set(1.8, 0.8, 0.42);
    S.machine.add(plate);
    m(new THREE.BoxGeometry(0.2, 0.5, 0.24), chromeM(0x8a8a94), plate, -0.12, 0, -0.14);
    var k = cnv(200, 230); plateCtx = k.x; plateTex = canvasTex(k.c);
    m(new THREE.BoxGeometry(0.34, 0.4, 0.04), chromeM(0xb8bcc4), plate, 0, 0, 0);
    m(new THREE.PlaneGeometry(0.31, 0.36), std({ map: plateTex, roughness: 0.4, metalness: 0.35, emissive: 0xffffff, emissiveMap: plateTex, emissiveIntensity: 0.2 }), plate, 0, 0, 0.021);
    var halo = makeHalo(plate, 0.6, 0.66, 0xff5a00, 0, 0, 0.0);
    var hb = hitBox(plate, 0.38, 0.44, 0.08, 0, 0, 0);
    addItem("ia:smack", plate, hb, halo, { prio: 3, color: 0xff5a00 });
  }

  // ---------- crumb tray ----------
  function buildTray() {
    var g = new THREE.Group(); g.position.set(0, 0.22, 0.72); S.machine.add(g);
    var crumbM = std({ color: 0xd4a05a, roughness: 0.85, emissive: 0x6a3a18, emissiveIntensity: 0.25 });
    trayPile = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), crumbM, PIT.TOOL.TRAY_CAP);
    var mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), rng = PIT.makeRng(77), i;
    for (i = 0; i < PIT.TOOL.TRAY_CAP; i++) {
      var col = i % 8, row = (i / 8) | 0;
      e.set(rng() * 3, rng() * 3, rng() * 3); q.setFromEuler(e);
      var sc = 0.7 + rng() * 0.8;
      mx.compose(new THREE.Vector3(-0.7 + col * 0.2 + (rng() - 0.5) * 0.08, 0.07 + row * 0.045, 0.02 + row * 0.07 + (rng() - 0.5) * 0.05), q, new THREE.Vector3(sc, sc, sc));
      trayPile.setMatrixAt(i, mx);
    }
    trayPile.count = 0;
    g.add(trayPile);
    var k = cnv(256, 48); trayLabelCtx = k.x; trayLabelTex = canvasTex(k.c);
    m(new THREE.PlaneGeometry(0.62, 0.11), std({ map: trayLabelTex, emissive: 0xffffff, emissiveMap: trayLabelTex, emissiveIntensity: 0.32, roughness: 0.5 }), g, 0, 0.0, 0.262);
    var halo = makeHalo(g, 2.3, 0.5, 0xe3b303, 0, 0.04, 0.27);
    halo.scale.set(1, 1, 1);
    var hb = hitBox(g, 1.9, 0.2, 0.55, 0, -0.07, 0.05); // stays below the stickers
    addItem("ia:tray", g, hb, halo, { prio: 1, color: 0xe3b303, bias: "down" });
  }
  function drawTrayLabel(t) {
    var ctx = trayLabelCtx;
    ctx.clearRect(0, 0, 256, 48);
    ctx.fillStyle = "rgba(0,0,0,0.9)"; ctx.fillRect(0, 0, 256, 48);
    ctx.font = font(30); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = t.tray ? P.yellow : P.boneDk;
    ctx.fillText(t.tray ? "TRAY " + t.tray + " > " + PIT.Tools.trayValue(t.tray) : "TRAY EMPTY", 128, 25);
    trayLabelTex.needsUpdate = true;
  }

  // ---------- crumb foam extinguisher ----------
  function buildFoam() {
    foamGroup = new THREE.Group();
    foamGroup.position.set(-1.98, 0, 0.62);
    S.scene.add(foamGroup);
    var bodyM = std({ color: 0x00c8d8, roughness: 0.35, metalness: 0.35, emissive: 0x00f0ff, emissiveIntensity: 0.12 });
    m(new THREE.CylinderGeometry(0.125, 0.13, 0.6, 18), bodyM, foamGroup, 0, 0.34, 0);
    m(new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), bodyM, foamGroup, 0, 0.64, 0);
    m(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 10), chromeM(), foamGroup, 0, 0.78, 0);
    var handle = m(new THREE.BoxGeometry(0.2, 0.03, 0.05), chromeM(0x2a2a2e), foamGroup, 0.06, 0.84, 0);
    handle.rotation.z = -0.25;
    var hose = m(new THREE.TorusGeometry(0.12, 0.018, 6, 14, Math.PI * 1.2), std({ color: 0x111111, roughness: 0.7 }), foamGroup, -0.12, 0.6, 0.02);
    hose.rotation.z = Math.PI * 0.4;
    m(new THREE.CylinderGeometry(0.025, 0.035, 0.1, 8), chromeM(0x333338), foamGroup, -0.24, 0.48, 0.03);
    // label band
    var k = cnv(256, 128), x = k.x;
    x.fillStyle = "#f3eee6"; x.fillRect(0, 0, 256, 128);
    x.fillStyle = "#0a0a0a"; x.font = font(54); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FOAM", 128, 46);
    x.font = font(22); x.fillStyle = "#7a0070"; x.fillText("CRUMB-SAFE", 128, 98);
    var lt = canvasTex(k.c);
    var lab = m(new THREE.CylinderGeometry(0.128, 0.128, 0.22, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9), std({ map: lt, roughness: 0.6, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 0.18 }), foamGroup, 0, 0.36, 0);
    lab.rotation.y = 0;
    var i;
    for (i = 0; i < 3; i++) {
      var led = m(new THREE.SphereGeometry(0.022, 8, 6), std({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.8 }), foamGroup, -0.06 + i * 0.06, 0.18, 0.125);
      foamLeds.push(led);
    }
    var halo = makeHalo(foamGroup, 0.6, 1.1, 0x00f0ff, 0, 0.42, 0.14);
    var hb = hitBox(foamGroup, 0.36, 0.9, 0.3, -0.03, 0.44, 0);
    addItem("ia:foam", foamGroup, hb, halo, { prio: 3, color: 0x00f0ff });
  }
  function sprayFoam() {
    var origin = new THREE.Vector3(-2.22, 0.46, 0.7), i;
    for (i = 0; i < 42; i++) {
      var me = new THREE.Mesh(new THREE.SphereGeometry(0.035 + Math.random() * 0.05, 6, 5), new THREE.MeshBasicMaterial({ color: Math.random() < 0.7 ? 0xf3fbff : 0x9ff8ff, transparent: true, opacity: 0.85, depthWrite: false }));
      me.position.copy(origin);
      me.userData = { v: new THREE.Vector3(1.6 + Math.random() * 1.4, 0.9 + Math.random() * 1.6, 0.15 + Math.random() * 0.4), life: 0.9 + Math.random() * 0.5, t: -i * 0.012 };
      S.scene.add(me); foamParts.push(me);
    }
  }
  function tickFoam(dt, t) {
    var i, p;
    for (i = foamParts.length - 1; i >= 0; i--) {
      p = foamParts[i]; p.userData.t += dt;
      if (p.userData.t < 0) { p.visible = false; continue; }
      p.visible = true;
      p.position.addScaledVector(p.userData.v, dt);
      p.userData.v.multiplyScalar(1 - dt * 1.6); p.userData.v.y -= dt * 0.8;
      var u = p.userData.t / p.userData.life;
      p.scale.setScalar(1 + u * 2.2);
      p.material.opacity = 0.85 * (1 - u);
      if (u >= 1) { S.scene.remove(p); p.geometry.dispose(); p.material.dispose(); foamParts.splice(i, 1); }
    }
    for (i = 0; i < foamLeds.length; i++) {
      var on = t && i < t.foam;
      foamLeds[i].material.emissiveIntensity = on ? 0.7 + Math.sin(time * 4 + i) * 0.15 : 0.02;
      foamLeds[i].material.color.set(on ? 0x00f0ff : 0x222222);
    }
  }

  // ---------- reel holds ----------
  function buildHolds() {
    var k = cnv(64, 192), x = k.x;
    x.strokeStyle = "#00f0ff"; x.lineWidth = 6; x.strokeRect(4, 4, 56, 184);
    x.fillStyle = "rgba(0,0,0,0.85)"; x.fillRect(4, 164, 56, 24);
    x.fillStyle = "#00f0ff"; x.font = font(20); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("HOLD", 32, 177);
    var tex = canvasTex(k.c), c, colH = 3 * S.CH + 2 * S.GAPY + 0.08;
    for (c = 0; c < 5; c++) {
      var a = S.cellAnchor[1][c];
      var me = m(new THREE.PlaneGeometry(S.CW * 1.1, colH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: true }), S.machine, a.x, a.y, 0.86);
      me.renderOrder = 7;
      holdFrames[c] = me;
    }
  }

  // ---------- TV + NFT frames ----------
  function buildTv() {
    var g = new THREE.Group(); g.position.set(0, 3.02, 0.36); S.machine.add(g);
    var halo = makeHalo(g, 1.5, 1.15, 0x00f0ff, 0, 0, 0.04);
    var hb = hitBox(g, 1.0, 0.76, 0.06, 0, 0, 0);
    addItem("ia:tv", g, hb, halo, { prio: 2, color: 0x00f0ff });
  }
  function buildNftHits() {
    if (!PIT.Nfts || !PIT.Nfts.groups) return;
    nftGroups = PIT.Nfts.groups();
    nftGroups.forEach(function (g, i) {
      nftBase[i] = { x: g.position.x, y: g.position.y, z: g.position.z, rz: g.rotation.z };
      var sl = PIT.Nfts.slots ? PIT.Nfts.slots()[i] : null, fw = sl ? sl.w : 1.05;
      var halo = makeHalo(g, fw + 0.65, fw + 0.85, 0xffd400, 0, -0.06, 0.13);
      var hb = hitBox(g, fw + 0.15, fw + 0.32, 0.1, 0, -0.08, 0.05);
      addItem("ia:nft:" + i, g, hb, halo, { prio: 0, color: 0xffd400 });
    });
  }

  function itemReady(st, id) {
    if (!st || !st.tools || !PIT.Tools) return false;
    var inf = PIT.Tools.info(st, id);
    return !!(inf && inf.ready);
  }

  PIT.Interact = {
    init: function (opts) {
      S = opts;
      items = []; byId = {};
      buildStickers(); buildDial(); buildPlate(); buildTray(); buildFoam(); buildHolds(); buildTv(); buildNftHits();
      ready = true;
    },

    // Screen-space hit proxies (CSS px) for the HUD's button list. Min 44 x 44, centered.
    rects: function () {
      if (!ready) return [];
      var st = PIT.game && PIT.game.state;
      var w = S.canvas.clientWidth || window.innerWidth, h = S.canvas.clientHeight || window.innerHeight;
      S.camera.updateMatrixWorld();
      var out = [], i, it, k, xs, ys, x0, x1, y0, y1;
      for (i = 0; i < items.length; i++) {
        it = items[i];
        if (it.off) continue;
        if (it.id.indexOf("ia:sticker:") === 0 && st && st.tools) {
          var si = +it.id.slice(11);
          if (st.tools.stickers[si] && st.tools.stickers[si].peeled) continue;
        }
        it.hit.updateWorldMatrix(true, false);
        box.setFromObject(it.hit);
        x0 = 1e9; y0 = 1e9; x1 = -1e9; y1 = -1e9;
        for (k = 0; k < 8; k++) {
          v3.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z);
          v3.project(S.camera);
          if (v3.z > 1) continue;
          var sx = (v3.x + 1) / 2 * w, sy = (1 - v3.y) / 2 * h;
          if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        }
        if (x1 < 0 || y1 < 0 || x0 > w || y0 > h || x0 > x1) continue;
        var bw = x1 - x0, bh = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        var rw = Math.max(MIN, bw), rh = Math.max(MIN, bh);
        if (it.bias === "down" && rh > bh) cy += (rh - bh) / 2 - 4;
        if (it.bias === "up" && rh > bh) cy -= (rh - bh) / 2 - 4;
        var r = { id: it.id, x: cx - rw / 2, y: cy - rh / 2, w: rw, h: rh, prio: it.prio };
        // keep proxies on-screen
        if (r.x < 0) r.x = 0; if (r.y < 0) r.y = 0;
        if (r.x + r.w > w) r.x = w - r.w; if (r.y + r.h > h) r.y = h - r.h;
        out.push(r);
      }
      out.sort(function (a, b) { return a.prio - b.prio; }); // low prio first; HUD hit-tests last-first
      return out;
    },

    // Raycast the physical 3D proxy meshes first. HUD keeps expanded >=44px rectangles
    // as a fallback for thumbs outside a small prop's visible geometry.
    raycast: function (x, y) {
      if (!ready) return null;
      var w = S.canvas.clientWidth || innerWidth, h = S.canvas.clientHeight || innerHeight;
      var st = PIT.game && PIT.game.state;
      ndc.set(x / w * 2 - 1, 1 - y / h * 2);
      ray.setFromCamera(ndc, S.camera);
      var hits = items.filter(function (it) {
        if (it.off || !it.obj.visible) return false;
        if (it.id.indexOf("ia:sticker:") === 0 && st && st.tools && st.tools.stickers[+it.id.slice(11)].peeled) return false;
        return true;
      }).map(function (it) { return it.hit; });
      var intersections = ray.intersectObjects(hits, false);
      if (!intersections.length) return null;
      for (var i = 0; i < items.length; i++) if (items[i].hit === intersections[0].object) return items[i].id;
      return null;
    },

    setHover: function (id) { holdPreview = (id && id.indexOf("cell:") === 0) ? +id.split(",")[1] : -1; this._hover = id; },

    // Feedback for a tool result from 21-tools.js
    fx: function (res) {
      if (!res) return;
      var it;
      if (res.kind === "peel") {
        var sg = stickerGroups[res.index];
        if (sg) { sg.peelT = 0; sg.g.visible = true; }
        it = byId["ia:sticker:" + res.index];
      } else if (res.kind === "dial") it = byId["ia:dial"];
      else if (res.kind === "smack") { it = byId["ia:smack"]; jolt = 1; }
      else if (res.kind === "foam") { it = byId["ia:foam"]; sprayFoam(); }
      else if (res.kind === "tray") { it = byId["ia:tray"]; trayDrain = 1; }
      else if (res.kind === "tv") {
        it = byId["ia:tv"];
        tvMsg = { t: 0, life: 2.2, won: res.won, delta: res.delta };
      } else if (res.kind === "lucky" || res.kind === "egg") {
        it = byId["ia:nft:" + res.index];
        if (it) it.wob = 1;
      } else if (res.kind === "hold") {
        if (holdFrames[res.col]) holdFrames[res.col].userData.pop = 1;
      }
      if (it) it.punch = 1;
    },
    deny: function (id) { var it = byId[id]; if (it) it.shakeT = 0.35; },

    tvFace: function (t) {
      if (tvMsg) {
        var u = tvMsg.t;
        if (u < 0.8) {
          var flip = Math.floor(u * 14) % 2;
          return { full: true, text: flip ? "DOUBLE" : "NOTHING", color: flip ? P.yellow : P.glitch, size: 34, sub: "FLIPPING..." };
        }
        return { full: true, text: tvMsg.won ? "DOUBLE!" : "NOTHING", color: tvMsg.won ? P.yellow : P.glitch, size: 40, sub: (tvMsg.delta >= 0 ? "+" : "") + tvMsg.delta + " CRUMBS" };
      }
      var st = PIT.game && PIT.game.state;
      if (PIT.game && PIT.game.screen === "play" && itemReady(st, "ia:tv") && Math.sin(t * 5) > -0.3) {
        return { full: false, text: "x2 OR 0? TAP ME", color: P.cyan, size: 20 };
      }
      return null;
    },

    tick: function (dt) {
      if (!ready) return;
      time += dt;
      var st = PIT.game && PIT.game.state, scr = PIT.game && PIT.game.screen;
      var hov = PIT.HUD && PIT.HUD.hoverId ? PIT.HUD.hoverId() : null;
      this.setHover(hov);
      var live = scr === "play" && !(PIT.Scene.isSpinning && PIT.Scene.isSpinning()) && !(PIT.HUD.modal && PIT.HUD.modal());
      var t = st && st.tools;
      if (t) {
        syncStickers(st);
        var dk = t.butter + "|" + t.dial;
        if (dk !== dialKey) { dialKey = dk; drawDial(t); }
        var pk = "" + t.smacksLeft;
        if (pk !== plateKey) { plateKey = pk; drawPlate(t); }
        var tk = "" + t.tray;
        if (tk !== trayKey) { trayKey = tk; drawTrayLabel(t); }
        // dial angle
        var want = -PIT.DIAL.indexOf(t.dial) * (Math.PI * 2 / PIT.DIAL.length);
        dialAngle += (want - dialAngle) * Math.min(1, dt * 12);
        if (dialFace) dialFace.rotation.z = dialAngle;
        // tray pile
        if (trayDrain > 0) { trayDrain = Math.max(0, trayDrain - dt * 2.2); trayShown = Math.round(trayShown * trayDrain); }
        else trayShown += (t.tray - trayShown) > 0 ? 1 : (t.tray - trayShown) < 0 ? -1 : 0;
        trayPile.count = Math.max(0, Math.min(PIT.TOOL.TRAY_CAP, trayShown));
        // holds
        for (var c = 0; c < 5; c++) {
          var hf = holdFrames[c], held = t.held[c] && scr !== "title";
          hf.userData.pop = Math.max(0, (hf.userData.pop || 0) - dt * 3);
          var target = held ? 0.85 + Math.sin(time * 6) * 0.12 : (live && holdPreview === c && st.lastGrid ? 0.35 : 0);
          hf.material.opacity += (target - hf.material.opacity) * Math.min(1, dt * 14);
          hf.scale.set(1 + hf.userData.pop * 0.08, 1 + hf.userData.pop * 0.04, 1);
        }
      } else {
        holdFrames.forEach(function (hf) { hf.material.opacity = 0; });
      }
      tickStickers(dt);
      tickFoam(dt, t);
      // smack jolt: the cabinet itself rattles (camera stays locked)
      if (jolt > 0) {
        jolt = Math.max(0, jolt - dt * 3.2);
        S.machine.position.x = Math.sin(time * 70) * 0.035 * jolt;
        S.machine.rotation.z = Math.sin(time * 55) * 0.012 * jolt;
      } else if (S.machine.position.x !== 0) { S.machine.position.x = 0; S.machine.rotation.z = 0; }
      if (tvMsg) { tvMsg.t += dt; if (tvMsg.t > tvMsg.life) tvMsg = null; }

      // highlight: hovered = bright halo + scale pop; usable = faint breathing halo
      var i, it;
      for (i = 0; i < items.length; i++) {
        it = items[i];
        var isH = live && hov === it.id;
        var rdy = live && itemReady(st, it.id);
        it.hov += ((isH ? 1 : 0) - it.hov) * Math.min(1, dt * 12);
        it.punch = Math.max(0, it.punch - dt * 3.5);
        var op = it.hov * 0.5 + (rdy ? 0.07 + 0.05 * Math.sin(time * 3 + i) : 0) + it.punch * 0.4;
        if (it.id.indexOf("ia:nft:") === 0 && t && +it.id.slice(7) === t.lucky && !t.luckyUsed && live) op = Math.max(op, 0.32 + 0.18 * Math.sin(time * 4));
        if (it.halo) it.halo.material.opacity = Math.min(0.75, op);
        var sc = it.baseScale * (1 + it.hov * 0.06 + Math.sin(it.punch * Math.PI) * 0.1);
        if (it.id.indexOf("ia:sticker:") === 0) { if (stickerGroups[+it.id.slice(11)].peelT < 0) it.obj.scale.setScalar(sc); }
        else if (it.id !== "ia:tray" && it.id !== "ia:tv") it.obj.scale.setScalar(sc);
        if (it.shakeT > 0) {
          it.shakeT = Math.max(0, it.shakeT - dt);
          it.obj.rotation.y = Math.sin(time * 60) * 0.12 * (it.shakeT / 0.35);
        } else if (it.obj.rotation.y && it.id.indexOf("ia:nft:") !== 0 && it.id.indexOf("ia:sticker:") !== 0) it.obj.rotation.y = 0;
        if (it.wob > 0) {
          it.wob = Math.max(0, it.wob - dt * 1.4);
          var ni = +it.id.slice(7), b = nftBase[ni];
          if (b) { it.obj.rotation.z = b.rz + Math.sin(time * 24) * 0.12 * it.wob; it.obj.position.z = b.z + it.wob * 0.3; }
        }
      }
    },

    _items: function () { return items.map(function (it) { return it.id; }); },
    _holdOpacity: function () { return holdFrames.map(function (h) { return +h.material.opacity.toFixed(2); }); }
  };
})();
