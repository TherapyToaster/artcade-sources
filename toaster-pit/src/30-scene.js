// Toaster Pit v0.7 — locked camera, procedural audio-driven juice, richer VFX.
(function () {
  var P = PIT.PAL;
  var scene, camera, renderer, canvas3;
  var machine, lever, fridge, fridgeDoor, breadlord, bulb, bulbLight, keyLight, rimC, rimM;
  var monitorScreen, toastyMesh, crackMesh, faceCanvas, faceCtx, faceTex, staticT = 0;
  var reels = [];          // 5 drum groups
  var reelMats = [];
  var cellAnchor = [];     // [r][c] world-local positions for win glows
  var cellMesh = [];       // crisp 3x5 result faces (reliable land)
  var winGlows = [];
  var winBeams = [];
  var winTracers = [];
  var symbolCanvases = {};
  var symbolTextures = {}; // shared CanvasTextures, linear+mips
  var winCells = {};       // "r,c" -> true while a line is paying
  var floorTex, brickTex, woodTex, metalTex, rustTex, moldTex, concreteBump;
  var graffBack = null, graffSide = null; // v0.6 tagged walls
  var puddle, dustPts, steamPool = [], fxPool = [];
  var time = 0, flicker = 1, leverT = 0, doorT = 0, doorOpen = false;
  var chasers = [];
  var shafts = [];
  // Locked, straight-on, centered front view. Never moves.
  var camBase = new THREE.Vector3(0, 1.6, 5.6); // v0.6.1: pulled back (was z 5.15)
  var camLook = new THREE.Vector3(0, 1.48, 0);
  var quality = true, ready = false;
  var spin = null;
  var strobeLights = 0;
  var marqueeMat, slotGlowMats = [];
  var N_SYM = 7, REEL_COPIES = 2, REEL_N = 14;
  var CW = 0.36, CH = 0.34, GAPX = 0.05, GAPY = 0.04;
  var WINDOW_W, WINDOW_H, REEL_R;

  function hex(h) { return new THREE.Color(h); }
  function crispMap(tex) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }
  function sharpMap(tex, aniso) {
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = aniso || 8;
    if (tex.colorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
  function aniso() {
    return (renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy)
      ? Math.min(16, renderer.capabilities.getMaxAnisotropy()) : 8;
  }
  function linMap(tex, repeatX, repeatY) {
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (repeatX) tex.repeat.set(repeatX, repeatY || repeatX);
    tex.needsUpdate = true;
    return tex;
  }

  function std(opts) {
    opts = opts || {};
    var m = new THREE.MeshStandardMaterial({
      color: opts.color == null ? 0xffffff : opts.color,
      map: opts.map || null,
      bumpMap: opts.bumpMap || null,
      bumpScale: opts.bumpScale == null ? 0 : opts.bumpScale,
      roughnessMap: opts.roughnessMap || null,
      roughness: opts.roughness == null ? 0.7 : opts.roughness,
      metalness: opts.metalness == null ? 0 : opts.metalness,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity == null ? 0 : opts.emissiveIntensity,
      emissiveMap: opts.emissiveMap || null,
      transparent: !!opts.transparent,
      opacity: opts.opacity == null ? 1 : opts.opacity,
      side: opts.side || THREE.FrontSide,
      envMapIntensity: opts.envMapIntensity == null ? 1 : opts.envMapIntensity,
      flatShading: !!opts.flatShading,
      vertexColors: !!opts.vertexColors
    });
    return m;
  }

  function phys(opts) {
    opts = opts || {};
    var m = new THREE.MeshPhysicalMaterial({
      color: opts.color == null ? 0xc8ccd4 : opts.color,
      map: opts.map || null,
      roughness: opts.roughness == null ? 0.18 : opts.roughness,
      metalness: opts.metalness == null ? 0.95 : opts.metalness,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity == null ? 0 : opts.emissiveIntensity,
      envMapIntensity: opts.envMapIntensity == null ? 1.25 : opts.envMapIntensity,
      clearcoat: opts.clearcoat == null ? 0.45 : opts.clearcoat,
      clearcoatRoughness: opts.clearcoatRoughness == null ? 0.2 : opts.clearcoatRoughness,
      transparent: !!opts.transparent,
      opacity: opts.opacity == null ? 1 : opts.opacity,
      transmission: opts.transmission || 0,
      thickness: opts.thickness || 0,
      ior: opts.ior || 1.5,
      side: opts.side || THREE.FrontSide,
      reflectivity: opts.reflectivity == null ? 0.85 : opts.reflectivity
    });
    return m;
  }

  function chrome(color) {
    return phys({ color: color == null ? 0xc5c8d0 : color, metalness: 1, roughness: 0.12, clearcoat: 0.65, clearcoatRoughness: 0.12, envMapIntensity: 1.5 });
  }
  function goldMat(emit) {
    return phys({ color: 0xe3b303, metalness: 0.92, roughness: 0.26, emissive: 0xe3b303, emissiveIntensity: emit == null ? 0.28 : emit, clearcoat: 0.4, envMapIntensity: 1.35 });
  }

  function rbox(w, h, d, segs, rad) {
    if (THREE.RoundedBoxGeometry) return new THREE.RoundedBoxGeometry(w, h, d, segs == null ? 3 : segs, rad == null ? Math.min(w, h, d) * 0.08 : rad);
    return new THREE.BoxGeometry(w, h, d);
  }

  function add(mesh, parent, x, y, z, shadow) {
    if (x != null) mesh.position.set(x, y, z);
    mesh.castShadow = shadow !== false;
    mesh.receiveShadow = true;
    (parent || scene).add(mesh);
    return mesh;
  }

  function mesh(geo, mat, parent, x, y, z, shadow) {
    return add(new THREE.Mesh(geo, mat), parent, x, y, z, shadow);
  }

  // ---------- procedural world textures ----------
  function noiseCanvas(size, colors, seed, extra) {
    var rng = PIT.makeRng(seed), c = PIT.makeCanvas(size, size), ctx = c.ctx, x, y, v, i;
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        v = rng();
        i = v < 0.5 ? 0 : v < 0.78 ? 1 : v < 0.93 ? 2 : 3;
        ctx.fillStyle = colors[i] || colors[0];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    if (extra) extra(ctx, size, rng);
    return c.canvas;
  }

  function makeBrick(size) {
    var c = PIT.makeCanvas(size, size), ctx = c.ctx, rng = PIT.makeRng(77);
    var mortar = "#1a1410", tones = ["#3a2418", "#2c1c14", "#4a2c1a", "#322018", "#241610"];
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, size, size);
    var bw = 28, bh = 13, mx = 3, my = 3, row, col, x, y, t, ox;
    for (row = 0; row < 12; row++) {
      ox = (row % 2) * (bw / 2);
      for (col = -1; col < 10; col++) {
        x = col * (bw + mx) + ox;
        y = row * (bh + my);
        t = tones[(rng() * tones.length) | 0];
        ctx.fillStyle = t;
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(x, y + bh - 2, bw, 2);
        ctx.fillStyle = "rgba(255,200,120,0.07)";
        ctx.fillRect(x + 1, y + 1, bw - 4, 2);
      }
    }
    return c.canvas;
  }

  function makeConcrete(size) {
    return noiseCanvas(size, ["#1c1c1a", "#222220", "#161614", "#2a2a26"], 11, function (ctx, s, rng) {
      var i, x, y;
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 1;
      for (i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(rng() * s, rng() * s);
        ctx.lineTo(rng() * s, rng() * s);
        ctx.stroke();
      }
      // gold crumb flecks
      for (i = 0; i < 30; i++) {
        ctx.fillStyle = rng() < 0.5 ? P.gold : P.crumb;
        ctx.fillRect((rng() * s) | 0, (rng() * s) | 0, 1 + (rng() * 2) | 0, 1);
      }
    });
  }

  function makeWood(size) {
    var c = PIT.makeCanvas(size, size), ctx = c.ctx, rng = PIT.makeRng(44), x, g;
    for (x = 0; x < size; x++) {
      g = 18 + ((Math.sin(x * 0.4) + rng()) * 8) | 0;
      ctx.fillStyle = "rgb(" + (g + 18) + "," + (g + 8) + "," + g + ")";
      ctx.fillRect(x, 0, 1, size);
    }
    return c.canvas;
  }

  function makeEnv(rend) {
    // A small warm room with neon walls, baked to PMREM so chrome actually reflects the basement.
    var envScene = new THREE.Scene();
    var box = new THREE.Mesh(
      new THREE.BoxGeometry(12, 8, 12),
      new THREE.MeshBasicMaterial({ color: 0x2a1c14, side: THREE.BackSide })
    );
    envScene.add(box);
    function strip(col, x, y, z, w, h, d) {
      var m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ color: col })
      );
      m.position.set(x, y, z);
      envScene.add(m);
    }
    strip(0xffc070, 0, 3.6, 0, 8, 0.15, 8);          // warm ceiling
    strip(0x1a1814, 0, -3.8, 0, 10, 0.2, 10);        // dark floor
    strip(0xff00c8, -5.8, 0.4, 0, 0.12, 5, 8);
    strip(0x00f0ff,  5.8, 0.4, 0, 0.12, 5, 8);
    strip(0xe3b303, 0, 0.2, -5.8, 8, 0.12, 0.12);
    strip(0xff5a00, 0, 2.2, 5.6, 3, 0.2, 0.2);
    var pmrem = new THREE.PMREMGenerator(rend);
    pmrem.compileEquirectangularShader();
    var env = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
    return env;
  }

  function wallTex(cv, an, srgb) {
    var t = new THREE.CanvasTexture(cv);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = an || 1;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  }

  function makeTextures() {
    var k, src;
    var an = aniso();
    for (k in PIT.PIX.symbols) {
      src = (PIT.SymbolArt && PIT.SymbolArt.canvas(k)) || PIT.PIX.scaleUp(PIT.PIX.symbols[k], 8);
      symbolCanvases[k] = src;
      symbolTextures[k] = sharpMap(PIT.sharpTex(src, an), an);
    }
    brickTex = linMap(PIT.nearestTex(makeBrick(256), true), 3, 2);
    // override nearest from nearestTex
    brickTex.magFilter = THREE.LinearFilter;
    brickTex.minFilter = THREE.LinearMipmapLinearFilter;
    brickTex.generateMipmaps = true;
    // v0.6: tagged brick walls (one unique canvas per wall, not tiled, so tags read)
    if (PIT.GraffitiWalls) {
      var gb = PIT.GraffitiWalls.backWall(quality), gs = PIT.GraffitiWalls.sideWall();
      graffBack = { map: wallTex(gb.color, an, true), bump: wallTex(gb.bump, an, false), glow: wallTex(gb.glow, an, true) };
      graffSide = { map: wallTex(gs.color, an, true), bump: wallTex(gs.bump, an, false), glow: wallTex(gs.glow, an, true) };
    }
    floorTex = linMap(PIT.nearestTex(makeConcrete(256), true), 6, 6);
    floorTex.magFilter = THREE.LinearFilter;
    floorTex.minFilter = THREE.LinearMipmapLinearFilter;
    floorTex.generateMipmaps = true;
    woodTex = linMap(PIT.nearestTex(makeWood(128), true), 2, 1);
    woodTex.magFilter = THREE.LinearFilter;
    woodTex.minFilter = THREE.LinearMipmapLinearFilter;
    woodTex.generateMipmaps = true;
    metalTex = linMap(PIT.nearestTex(noiseCanvas(64, ["#2a2a30", "#3a3a42", "#1a1a1e", "#4a4a52"], 33), true), 2, 2);
    rustTex = linMap(PIT.nearestTex(noiseCanvas(64, ["#2a1a10", "#3a2214", P.crust, P.toast], 21), true), 1, 1);
    moldTex = linMap(PIT.nearestTex(noiseCanvas(64, [P.moldDk, "#121810", P.mold, "#0c100c"], 55, function (ctx, s, rng) {
      var i;
      for (i = 0; i < 12; i++) {
        ctx.fillStyle = "rgba(58,90,40," + (0.3 + rng() * 0.4) + ")";
        ctx.beginPath();
        ctx.arc(rng() * s, rng() * s, 3 + rng() * 8, 0, 6.28);
        ctx.fill();
      }
    }), true), 1, 1);
  }

  // ---------- room ----------
  function buildRoom() {
    // Floor
    mesh(new THREE.BoxGeometry(18, 0.16, 16), std({ map: floorTex, color: 0xc4c0b4, roughness: 0.88, metalness: 0.06, bumpMap: floorTex, bumpScale: 0.14, emissive: 0x241c10, emissiveIntensity: 0.12 }), scene, 0, -0.08, -1, false).receiveShadow = true;

    // Brick walls
    var wallM = std({ map: brickTex, color: 0xc49a78, roughness: 0.8, metalness: 0.05, bumpMap: brickTex, bumpScale: 0.62, roughnessMap: brickTex, envMapIntensity: 0.55, emissive: 0x4a2c18, emissiveIntensity: 0.16 });
    var backM = wallM, sideM = wallM;
    if (graffBack) {
      // Paint reads in the dark basement: a little emissive from the same map, plus brick bump.
      // v0.6.1: paint-only emissive map, so the pieces glow and the bricks stay gritty
      backM = std({ map: graffBack.map, color: 0xf4ece4, roughness: 0.82, metalness: 0.02, bumpMap: graffBack.bump, bumpScale: 0.9, envMapIntensity: 0.35, emissive: 0xffffff, emissiveMap: graffBack.glow, emissiveIntensity: 0.46 });
      sideM = std({ map: graffSide.map, color: 0xeee4da, roughness: 0.84, metalness: 0.02, bumpMap: graffSide.bump, bumpScale: 0.9, envMapIntensity: 0.35, emissive: 0xffffff, emissiveMap: graffSide.glow, emissiveIntensity: 0.41 });
    }
    mesh(new THREE.BoxGeometry(18, 6.2, 0.28), backM, scene, 0, 3.0, -8.05, false).name = "wall-back";
    mesh(new THREE.BoxGeometry(0.28, 6.2, 16), sideM, scene, -8.95, 3.0, -1, false).name = "wall-left";
    mesh(new THREE.BoxGeometry(0.28, 6.2, 16), sideM, scene, 8.95, 3.0, -1, false).name = "wall-right";
    if (PIT.GraffitiWalls) {
      // spray splats + a stencil on the concrete floor (decal, under the puddle)
      var fsT = wallTex(PIT.GraffitiWalls.floorSplats(), aniso(), true);
      var fsM = mesh(new THREE.PlaneGeometry(9, 4.5), std({ map: fsT, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }), scene, 0, 0.004, -3.2, false);
      fsM.rotation.x = -Math.PI / 2;
      fsM.castShadow = false;
      fsM.receiveShadow = true;
    }
    mesh(new THREE.BoxGeometry(18, 6.2, 0.28), std({ color: 0x12110f, roughness: 0.95 }), scene, 0, 3.0, 7.2, false);

    // Ceiling + joists
    mesh(new THREE.BoxGeometry(18, 0.18, 16), std({ map: woodTex, color: 0x4a3a2a, roughness: 0.9 }), scene, 0, 6.05, -1, false);
    var i;
    for (i = -7; i <= 7; i += 2) {
      mesh(new THREE.BoxGeometry(0.28, 0.42, 16), std({ map: woodTex, color: 0x3a2a1c, roughness: 0.88 }), scene, i, 5.78, -1, true);
    }

    // Stairs
    for (i = 0; i < 8; i++) {
      mesh(new THREE.BoxGeometry(2.4, 0.2, 0.75), std({ map: woodTex, color: 0x5a4030, roughness: 0.85 }), scene, -6.6, 0.18 + i * 0.3, -6.5 + i * 0.38, true);
    }

    // Pipes
    var pipeM = phys({ color: 0x5a5a64, metalness: 0.85, roughness: 0.35, map: metalTex });
    var valveM = goldMat(0.15);
    var p1 = mesh(new THREE.CylinderGeometry(0.1, 0.1, 12, 10), pipeM, scene, 4.2, 5.35, -1, true);
    p1.rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 8), valveM, scene, 4.2, 5.35, 2.4, true);
    var p2 = mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.2, 8), pipeM, scene, 4.2, 2.7, -7.5, true);
    var p3 = mesh(new THREE.CylinderGeometry(0.09, 0.09, 6, 8), pipeM, scene, -5.5, 5.4, -3, true);
    p3.rotation.z = Math.PI / 2;
    // rust elbow
    mesh(new THREE.SphereGeometry(0.14, 8, 6), std({ color: 0x6a3a20, roughness: 0.7, metalness: 0.4, map: rustTex }), scene, 4.2, 5.35, -7.5, true);

    // Smoke detector
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 12), std({ color: 0x9a9aa2, roughness: 0.45, metalness: 0.5 }), scene, 1.0, 5.68, -1.2, true);

    // Therapy couch
    var couch = new THREE.Group();
    scene.add(couch);
    couch.position.set(5.2, 0, -5.6);
    mesh(rbox(2.4, 0.42, 1.0, 2, 0.08), std({ color: 0xe3b303, roughness: 0.65, metalness: 0.15, emissive: 0xe3b303, emissiveIntensity: 0.06 }), couch, 0, 0.38, 0, true);
    mesh(rbox(2.4, 0.75, 0.24, 2, 0.06), std({ color: 0xFFD400, roughness: 0.62, metalness: 0.12, emissive: 0xFFD400, emissiveIntensity: 0.08 }), couch, 0, 0.9, -0.38, true);
    mesh(rbox(0.24, 0.58, 1.0, 2, 0.05), std({ color: 0xFFD400, roughness: 0.62 }), couch, -1.18, 0.72, 0, true);
    mesh(rbox(0.24, 0.58, 1.0, 2, 0.05), std({ color: 0xFFD400, roughness: 0.62 }), couch, 1.18, 0.72, 0, true);
    mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), std({ color: 0x2a1a10, roughness: 0.9 }), couch, -0.95, 0.14, 0.35, true);
    mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), std({ color: 0x2a1a10, roughness: 0.9 }), couch, 0.95, 0.14, 0.35, true);

    // Crate, mug, cord
    mesh(rbox(0.75, 0.55, 0.65, 1, 0.03), std({ map: woodTex, color: 0x6a4a30, roughness: 0.88 }), scene, -5.0, 0.28, -3.0, true);
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 10), goldMat(0.12), scene, -4.9, 0.66, -2.9, true);
    var cord = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 6, 12), goldMat(0.05));
    cord.rotation.x = Math.PI / 2;
    add(cord, scene, -5.1, 0.08, -2.2, true);

    // Water heater
    mesh(new THREE.CylinderGeometry(0.48, 0.5, 1.6, 10), std({ color: 0x8a8a92, roughness: 0.5, metalness: 0.55, map: metalTex }), scene, 7.4, 0.85, -5.8, true);
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 10), chrome(0xaaaab4), scene, 7.4, 1.68, -5.8, true);

    // Poster
    var posterC = PIT.makeCanvas(64, 80);
    var px = posterC.ctx;
    PIT.crisp(px);
    px.fillStyle = P.black; px.fillRect(0, 0, 64, 80);
    px.fillStyle = P.toast; px.fillRect(2, 2, 60, 76);
    px.fillStyle = P.black; px.fillRect(4, 4, 56, 72);
    PIT.drawRgbText(px, "ITS ART", 8, 28, 1, P.yellow, 1);
    PIT.drawText(px, "THERAPY", 10, 48, 1, P.gold);
    var posterTex = crispMap(PIT.nearestTex(posterC.canvas));
    if (!graffBack) mesh(new THREE.BoxGeometry(1.15, 1.45, 0.04), std({ map: posterTex, color: 0xffffff, roughness: 0.7, emissive: 0x221800, emissiveIntensity: 0.15 }), scene, -3.4, 3.35, -7.88, true);

    // SKULL WALL — our toast-crowned skull, not a crossover
    var shelf = new THREE.Group();
    shelf.position.set(-7.2, 1.55, -4.2);
    shelf.rotation.y = Math.PI / 2;
    scene.add(shelf);
    mesh(new THREE.BoxGeometry(3.2, 0.1, 0.55), std({ map: woodTex, color: 0x5a3a22, roughness: 0.85 }), shelf, 0, 0, 0, true);
    mesh(new THREE.BoxGeometry(0.08, 0.55, 0.5), std({ map: woodTex, color: 0x4a2e18, roughness: 0.85 }), shelf, -1.5, -0.28, 0, true);
    mesh(new THREE.BoxGeometry(0.08, 0.55, 0.5), std({ map: woodTex, color: 0x4a2e18, roughness: 0.85 }), shelf, 1.5, -0.28, 0, true);
    var slC = PIT.makeCanvas(160, 24);
    PIT.crisp(slC.ctx);
    slC.ctx.fillStyle = P.black; slC.ctx.fillRect(0, 0, 160, 24);
    PIT.drawRgbText(slC.ctx, "SKULL WALL", 8, 6, 2, P.bone, 1);
    var slT = crispMap(PIT.nearestTex(slC.canvas));
    mesh(new THREE.PlaneGeometry(1.5, 0.2), std({ map: slT, roughness: 0.6, emissive: 0xcbbcd9, emissiveIntensity: 0.2, metalness: 0.1 }), shelf, 0, 0.28, 0.28, false);
    var skullTex = crispMap(PIT.nearestTex(PIT.PIX.scaleUp(PIT.PIX.symbols.skull, 8)));
    for (i = 0; i < 6; i++) {
      var sx = -1.25 + i * 0.5;
      var frame = mesh(rbox(0.42, 0.48, 0.08, 1, 0.02), goldMat(0.18), shelf, sx, 0.34, 0.12, true);
      frame.rotation.y = (i - 2.5) * 0.06;
      var sk = mesh(new THREE.PlaneGeometry(0.34, 0.38), std({ map: skullTex, roughness: 0.45, metalness: 0.05, emissive: 0xcbbcd9, emissiveIntensity: 0.22 }), shelf, sx, 0.34, 0.17, false);
      sk.rotation.y = frame.rotation.y;
    }

    // Neon tubes across the back wall (cyan / magenta / gold)
    function neonTube(x, y, z, len, axis, col, emit) {
      var geo = axis === "x"
        ? new THREE.CylinderGeometry(0.045, 0.045, len, 12)
        : new THREE.CylinderGeometry(0.045, 0.045, len, 12);
      var m = mesh(geo, std({
        color: col, roughness: 0.25, metalness: 0.2,
        emissive: col, emissiveIntensity: (emit == null ? 1.15 : emit) * 0.74
      }), scene, x, y, z, false);
      if (axis === "x") m.rotation.z = Math.PI / 2;
      if (axis === "z") m.rotation.x = Math.PI / 2;
      var capM = chrome(0xdddde4);
      var c1 = mesh(new THREE.SphereGeometry(0.06, 8, 6), capM, scene, x, y, z, false);
      return m;
    }
    neonTube(0, 4.55, -7.86, 14.5, "x", 0x00f0ff, 1.25);
    neonTube(0, 5.15, -7.86, 14.5, "x", 0xff00c8, 1.05);
    neonTube(-8.55, 3.0, -1, 10, "z", 0xe3b303, 0.85);
    neonTube( 8.55, 3.0, -1, 10, "z", 0xff5a00, 0.8);
    // extra verticals framing the gallery
    neonTube(-6.4, 3.4, -7.86, 3.6, "y", 0xFFD400, 1.0);
    neonTube( 6.4, 3.4, -7.86, 3.6, "y", 0xFFD400, 1.0);

    // Hanging bare bulb + cord + shade
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6), std({ color: 0x1a1a1a, roughness: 0.8, metalness: 0.3 }), scene, 0, 5.3, 0.55, false);
    bulb = mesh(new THREE.SphereGeometry(0.11, 10, 8), std({ color: 0xFFD400, roughness: 0.25, metalness: 0.05, emissive: 0xFFD400, emissiveIntensity: 1.0 }), scene, 0, 4.58, 0.55, false);
    var filament = mesh(new THREE.TorusGeometry(0.035, 0.006, 4, 8), std({ color: 0xffffff, emissive: 0xfff0c0, emissiveIntensity: 1.45 }), scene, 0, 4.58, 0.55, false);
    filament.rotation.x = Math.PI / 2;
    var shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 8, 1, true), std({ color: 0x2a1a10, roughness: 0.8, side: THREE.DoubleSide }));
    add(shade, scene, 0, 4.78, 0.55, false);

    // Contact shadow under the machine
    var blob = mesh(new THREE.CircleGeometry(1.6, 16), std({ color: 0x000000, transparent: true, opacity: 0.45, roughness: 1 }), scene, 0, 0.015, 0.1, false);
    blob.rotation.x = -Math.PI / 2;
    blob.castShadow = false;

    // Reflective mold puddle (basement green only)
    if (THREE.Reflector) {
      var pg = new THREE.PlaneGeometry(6.4, 3.6);
      puddle = new THREE.Reflector(pg, {
        clipBias: 0.003,
        textureWidth: 512,
        textureHeight: 512,
        color: 0x3a5a28
      });
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(0, 0.018, 1.15);
      scene.add(puddle);
      // tinted glass on top so it reads as a slick, not a mirror portal
      var slick = mesh(new THREE.PlaneGeometry(6.5, 3.7), std({ color: 0x1a2a14, transparent: true, opacity: 0.32, roughness: 0.18, metalness: 0.45, map: moldTex }), scene, 0, 0.026, 1.15, false);
      slick.rotation.x = -Math.PI / 2;
      slick.castShadow = false;
    } else {
      puddle = mesh(new THREE.PlaneGeometry(6.4, 3.6), phys({ color: 0x1a2a14, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.7, transmission: 0.12 }), scene, 0, 0.022, 1.15, false);
      puddle.rotation.x = -Math.PI / 2;
    }
  }

  // ---------- machine ----------
  function paintReelStrip(col, ids) {
    // ids is length 3 (visible). Fill the rest with a shuffle of symbols.
    // 256px cells, linear filtering — high-res NFT icons stay sharp while spinning.
    var cell = 256, n = REEL_N, c = PIT.makeCanvas(cell, cell * n), ctx = c.ctx, i, id, src, list = [];
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = P.black;
    ctx.fillRect(0, 0, cell, cell * n);
    for (i = 0; i < 3; i++) list.push(ids[i]);
    var pool = Object.keys(symbolCanvases);
    while (list.length < n) list.push(pool[(Math.random() * pool.length) | 0]);
    for (i = 0; i < n; i++) {
      src = (PIT.SymbolArt && PIT.SymbolArt.canvas(list[i])) || symbolCanvases[list[i]] || symbolCanvases.plain;
      ctx.drawImage(src, 0, 0, src.width, src.height, 0, i * cell, cell, cell);
    }
    return { canvas: c.canvas, list: list };
  }

  function makeReelMaterial(tex) {
    var m = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: tex },
        blurAmt: { value: 0 },
        uvOff: { value: 0.5 + 1.5 / REEL_N }
      },
      vertexShader: [
        "varying vec2 vUv;",
        "void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D map;",
        "uniform float blurAmt;",
        "uniform float uvOff;",
        "varying vec2 vUv;",
        "void main(){",
        "  vec2 uv = vec2(vUv.y, fract(uvOff - vUv.x));",
        "  vec4 col = texture2D(map, uv);",
        "  if(blurAmt > 0.006){",
        "    vec4 acc = col;",
        "    for(int i=1;i<=12;i++){",
        "      float o = blurAmt * 0.042 * float(i);",
        "      acc += texture2D(map, uv + vec2(0.0, o));",
        "      acc += texture2D(map, uv - vec2(0.0, o));",
        "    }",
        "    col = acc / 25.0;",
        "    // vertical smear highlight so the spin reads as motion, not mush",
        "    col.rgb *= 1.0 + blurAmt * 0.12;",
        "  }",
        "  // slight lift so gold and bone bloom",
        "  col.rgb *= 1.08;",
        "  gl_FragColor = col;",
        "}"
      ].join("\n"),
      side: THREE.DoubleSide
    });
    return m;
  }

  function cellLocal(r, c) {
    var originX = -((5 * CW + 4 * GAPX) / 2) + CW / 2;
    var originY = 1.18 + ((3 * CH + 2 * GAPY) / 2) - CH / 2;
    return new THREE.Vector3(originX + c * (CW + GAPX), originY - r * (CH + GAPY), 0.77);
  }


  function symbolTex(id) {
    return symbolTextures[id] || symbolTextures.plain;
  }
  function stripTex(canvas) {
    var tex = PIT.sharpTex(canvas, aniso(), true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeCellFaces() {
    var r, c, mat, m, lp, back;
    for (r = 0; r < 3; r++) {
      cellMesh[r] = [];
      for (c = 0; c < 5; c++) {
        mat = new THREE.MeshBasicMaterial({
          map: symbolTex("plain"),
          color: 0xffffff,
          transparent: false,
          toneMapped: false,
          depthTest: true,
          depthWrite: true,
          side: THREE.DoubleSide
        });
        m = new THREE.Mesh(new THREE.PlaneGeometry(CW * 0.98, CH * 0.98), mat);
        lp = cellAnchor[r][c];
        m.position.copy(lp);
        m.position.z = 0.82;
        m.renderOrder = 3;
        m.castShadow = false;
        machine.add(m);
        cellMesh[r][c] = m;
      }
    }
  }

  function showCellCol(col, on) {
    var r;
    for (r = 0; r < 3; r++) {
      if (!cellMesh[r] || !cellMesh[r][col]) continue;
      cellMesh[r][col].visible = !!on;
      if (cellMesh[r][col].userData.back) cellMesh[r][col].userData.back.visible = !!on;
    }
  }

  function showAllCells(on) {
    var c;
    for (c = 0; c < 5; c++) showCellCol(c, on);
  }

  function setCellIcons(grid) {
    var r, c, tex;
    if (!grid || !cellMesh[0]) return;
    for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) {
      tex = symbolTex(grid[r][c]);
      cellMesh[r][c].material.map = tex;
      cellMesh[r][c].material.needsUpdate = true;
      cellMesh[r][c].visible = true;
      if (cellMesh[r][c].userData.back) cellMesh[r][c].userData.back.visible = true;
    }
  }

  function buildMachine() {
    machine = new THREE.Group();
    machine.position.set(0, 0, 0);
    scene.add(machine);

    WINDOW_W = 5 * CW + 4 * GAPX + 0.16;
    WINDOW_H = 3 * CH + 2 * GAPY + 0.12;
    // Radius so a 3-symbol arc fills the pay window (chord).
    REEL_R = WINDOW_H / (2 * Math.sin(Math.PI * 3 / REEL_N));

    // Hollow chrome toaster shell — open at the front so all 3 reel rows show
    var shellM = chrome(0xc8ccd4);
    mesh(rbox(2.95, 2.18, 0.20, 4, 0.07), shellM, machine, 0, 1.16, -1.52, true);           // back
    mesh(rbox(2.95, 0.20, 2.20, 4, 0.07), shellM, machine, 0, 2.26, -0.48, true);           // top
    mesh(rbox(2.95, 0.20, 2.20, 4, 0.07), shellM, machine, 0, 0.10, -0.48, true);           // bottom
    mesh(rbox(0.16, 2.04, 2.16, 3, 0.06), shellM, machine, -1.42, 1.16, -0.48, true);       // left inner
    mesh(rbox(0.16, 2.04, 2.16, 3, 0.06), shellM, machine,  1.42, 1.16, -0.48, true);       // right inner
    // dark backboard behind the drums
    mesh(new THREE.BoxGeometry(2.55, 1.55, 0.08), std({ color: 0x070709, roughness: 0.92 }), machine, 0, 1.18, 0.64 - 2 * REEL_R - 0.06, false);
    // gold belts + orange heat strip
    mesh(rbox(3.02, 0.12, 2.20, 2, 0.03), goldMat(0.4), machine, 0, 0.22, -0.48, true);
    mesh(rbox(3.02, 0.09, 2.20, 2, 0.03), goldMat(0.45), machine, 0, 2.18, -0.48, true);
    mesh(rbox(3.02, 0.05, 2.20, 2, 0.02), std({ color: 0xff5a00, roughness: 0.4, metalness: 0.4, emissive: 0xff5a00, emissiveIntensity: 0.65 }), machine, 0, 0.30, -0.48, true);

    // Side chrome cheeks (toaster ends)
    mesh(rbox(0.16, 1.85, 1.85, 3, 0.06), chrome(0xd0d4dc), machine, -1.54, 1.16, -0.48, true);
    mesh(rbox(0.16, 1.85, 1.85, 3, 0.06), chrome(0xd0d4dc), machine, 1.54, 1.16, -0.48, true);

    // Rubber feet
    [[-1.15, 0.35], [1.15, 0.35], [-1.15, -1.15], [1.15, -1.15]].forEach(function (p) {
      mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 8), std({ color: 0x1a1a1a, roughness: 0.9 }), machine, p[0], 0.08, p[1], true);
    });

    // Top toast slots with orange heat glow
    mesh(rbox(0.85, 0.1, 0.32, 2, 0.03), chrome(0x222226), machine, -0.52, 2.28, -0.05, true);
    mesh(rbox(0.85, 0.1, 0.32, 2, 0.03), chrome(0x222226), machine, 0.52, 2.28, -0.05, true);
    var g1 = mesh(new THREE.BoxGeometry(0.72, 0.04, 0.12), std({ color: 0xff5a00, emissive: 0xff5a00, emissiveIntensity: 0.9, roughness: 0.4 }), machine, -0.52, 2.30, -0.05, false);
    var g2 = mesh(new THREE.BoxGeometry(0.72, 0.04, 0.12), std({ color: 0xff5a00, emissive: 0xff5a00, emissiveIntensity: 0.9, roughness: 0.4 }), machine, 0.52, 2.30, -0.05, false);
    slotGlowMats.push(g1.material, g2.material);

    // Face plate: four bezels around an OPEN pay window (never a solid panel)
    var wy = 1.18, ww = WINDOW_W, wh = WINDOW_H, fz = 0.68;
    var goldF = goldMat(0.55);
    var lipM = std({ color: 0x141416, roughness: 0.45, metalness: 0.55 });
    // top / bottom / left / right gold bezels
    mesh(rbox(2.92, 0.36, 0.18, 2, 0.03), goldF, machine, 0, wy + wh / 2 + 0.16, fz, true);
    mesh(rbox(2.92, 0.30, 0.18, 2, 0.03), goldF, machine, 0, wy - wh / 2 - 0.13, fz, true);
    mesh(rbox(0.32, wh + 0.08, 0.18, 2, 0.03), goldF, machine, -(ww / 2 + 0.14), wy, fz, true);
    mesh(rbox(0.32, wh + 0.08, 0.18, 2, 0.03), goldF, machine,  (ww / 2 + 0.14), wy, fz, true);
    // dark inner lip (still around the opening, not covering it)
    mesh(rbox(ww + 0.08, 0.045, 0.1, 1, 0.01), lipM, machine, 0, wy + wh / 2 - 0.01, fz + 0.05, false);
    mesh(rbox(ww + 0.08, 0.045, 0.1, 1, 0.01), lipM, machine, 0, wy - wh / 2 + 0.01, fz + 0.05, false);
    mesh(rbox(0.045, wh, 0.1, 1, 0.01), lipM, machine, -(ww / 2) + 0.01, wy, fz + 0.05, false);
    mesh(rbox(0.045, wh, 0.1, 1, 0.01), lipM, machine,  (ww / 2) - 0.01, wy, fz + 0.05, false);
    // thin glass over the opening only
    mesh(new THREE.PlaneGeometry(ww, wh), phys({
      color: 0x88a0b0, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.10,
      transmission: 0.2, thickness: 0.02, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4
    }), machine, 0, wy, 0.76, false);
    // glass must not hide the result faces
    var _glass = machine.children[machine.children.length - 1];
    if (_glass && _glass.material) { _glass.material.depthWrite = false; _glass.castShadow = false; }

    // v0.6 spray-painted, scuffed, stickered skin over the gold bezels (window stays clear)
    if (PIT.GraffitiWalls) {
      var skinH = wh + 0.62, skinW = 2.92, skinY = wy + 0.03;
      var skinC = PIT.GraffitiWalls.cabinetSkin(skinW, skinH, { x: 0, y: wy - skinY, w: ww, h: wh });
      var skinT = wallTex(skinC, aniso(), true);
      var skin = mesh(new THREE.PlaneGeometry(skinW, skinH), std({
        map: skinT, transparent: true, depthWrite: false, roughness: 0.7, metalness: 0.15,
        emissive: 0xffffff, emissiveMap: skinT, emissiveIntensity: 0.12
      }), machine, 0, skinY, fz + 0.093, false);
      skin.castShadow = false;
      skin.renderOrder = 2;
    }

    // Glowing marquee
    var labC = PIT.makeCanvas(400, 56);
    var lx = labC.ctx;
    PIT.crisp(lx);
    lx.fillStyle = P.black; lx.fillRect(0, 0, 400, 56);
    lx.fillStyle = P.gold; lx.fillRect(2, 2, 396, 52);
    lx.fillStyle = P.black; lx.fillRect(5, 5, 390, 46);
    PIT.drawText(lx, "TOASTER SLOT", 16, 12, 5, P.yellow);
    var labTex = crispMap(PIT.nearestTex(labC.canvas));
    if (PIT.GraffitiWalls && PIT.Graffiti && PIT.Graffiti.ready) {
      labTex = wallTex(PIT.GraffitiWalls.marquee("TOASTER SLOT"), aniso(), true);
    }
    var marquee = mesh(rbox(2.25, 0.36, 0.16, 2, 0.04), goldMat(0.7), machine, 0, 2.08, 0.74, true);
    var labMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 0.30), std({
      map: labTex, color: 0xffffff, roughness: 0.35, metalness: 0.25,
      emissive: (PIT.Graffiti && PIT.Graffiti.ready) ? 0xffffff : 0xFFD400, emissiveIntensity: (PIT.Graffiti && PIT.Graffiti.ready) ? 0.54 : 0.9, emissiveMap: labTex
    }));
    labMesh.position.set(0, 2.08, 0.84);
    labMesh.castShadow = false;
    machine.add(labMesh);
    marqueeMat = labMesh.material;

    // Chunky lever on the right
    lever = new THREE.Group();
    lever.position.set(1.68, 1.58, 0.35);
    machine.add(lever);
    mesh(rbox(0.22, 0.28, 0.22, 2, 0.04), chrome(), lever, 0, 0, 0, true);
    var arm = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 10), chrome(0xb0b4bc), lever, 0, -0.12, 0.35, true);
    arm.rotation.x = Math.PI / 2.5;
    var knob = mesh(new THREE.SphereGeometry(0.13, 12, 10), std({ color: 0xff5a00, roughness: 0.35, metalness: 0.3, emissive: 0xff5a00, emissiveIntensity: 0.65 }), lever, 0, -0.22, 0.72, true);
    mesh(new THREE.TorusGeometry(0.135, 0.018, 6, 10), goldMat(0.25), lever, 0, -0.22, 0.72, true);

    // Crumb tray
    mesh(rbox(1.85, 0.08, 0.5, 2, 0.02), chrome(0x8a8a92), machine, 0, 0.22, 0.72, true);

    // 5 spinning reel cylinders
    var originX = -((5 * CW + 4 * GAPX) / 2) + CW / 2;
    var c, painted, tex, mat, pivot, cyl, r;
    cellAnchor = [[], [], []];
    for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) cellAnchor[r][c] = cellLocal(r, c);

    for (c = 0; c < 5; c++) {
      painted = paintReelStrip(c, ["plain", "plain", "plain"]);
      tex = stripTex(painted.canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      mat = makeReelMaterial(tex);
      reelMats[c] = mat;
      pivot = new THREE.Group();
      pivot.position.set(originX + c * (CW + GAPX), 1.18, 0.64 - REEL_R);
      machine.add(pivot);
      cyl = new THREE.Mesh(new THREE.CylinderGeometry(REEL_R, REEL_R, CW * 0.92, 32, 1, true, Math.PI), mat);
      cyl.rotation.z = Math.PI / 2;
      cyl.castShadow = false;
      cyl.receiveShadow = true;
      pivot.add(cyl);
      // end caps
      var capM = chrome(0x9a9aa4);
      var cap1 = new THREE.Mesh(new THREE.CircleGeometry(REEL_R * 0.98, 20), capM);
      cap1.rotation.y = Math.PI / 2;
      cap1.position.x = (CW * 0.92) / 2;
      pivot.add(cap1);
      var cap2 = cap1.clone();
      cap2.position.x = -(CW * 0.92) / 2;
      cap2.rotation.y = -Math.PI / 2;
      pivot.add(cap2);
      reels[c] = { pivot: pivot, cyl: cyl, mat: mat, tex: tex, angle: 0, vel: 0, blur: 0, painted: painted };
    }

    // Win-glow frames (one per cell), hidden until a line hits
    for (r = 0; r < 3; r++) {
      winGlows[r] = [];
      for (c = 0; c < 5; c++) {
        var fr = new THREE.Mesh(
          new THREE.PlaneGeometry(CW * 1.08, CH * 1.08),
          new THREE.MeshBasicMaterial({ color: 0xFFD400, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
        );
        var lp = cellAnchor[r][c];
        fr.position.copy(lp);
        fr.position.z = 0.78;
        fr.castShadow = false;
        machine.add(fr);
        winGlows[r][c] = fr;
      }
    }
    makeCellFaces();
    dressMachine();
  }

  function dressMachine() {
    // Rivets along the gold belts
    var i, rv, rvM = chrome(0xd0d4dc);
    for (i = -5; i <= 5; i++) {
      rv = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), rvM);
      rv.position.set(i * 0.24, 0.22, 0.64);
      machine.add(rv);
      rv = rv.clone();
      rv.position.set(i * 0.24, 2.18, 0.64);
      machine.add(rv);
    }
    // Emissive trim around the pay window
    var trim = std({ color: 0xff5a00, emissive: 0xff5a00, emissiveIntensity: 0.62, roughness: 0.35, metalness: 0.4 });
    mesh(new THREE.BoxGeometry(WINDOW_W + 0.38, 0.03, 0.04), trim, machine, 0, 1.18 + WINDOW_H / 2 + 0.34, 0.78, false);
    mesh(new THREE.BoxGeometry(WINDOW_W + 0.38, 0.03, 0.04), trim, machine, 0, 1.18 - WINDOW_H / 2 - 0.28, 0.78, false);
    // Marquee chaser lights
    chasers = [];
    var n = 14, cx, led, ledM;
    for (i = 0; i < n; i++) {
      cx = -1.05 + i * (2.1 / (n - 1));
      ledM = std({
        color: 0xFFD400, emissive: 0xFFD400, emissiveIntensity: 0.4,
        roughness: 0.3, metalness: 0.2
      });
      led = mesh(new THREE.BoxGeometry(0.08, 0.05, 0.06), ledM, machine, cx, 2.28, 0.86, false);
      chasers.push(ledM);
    }
  }

  // ---------- monitor ----------
  function drawToastyFace(talk, glitch) {
    if (!faceCtx) return;
    var ctx = faceCtx, w = faceCanvas.width, h = faceCanvas.height, src = PIT.PIX.toastyHud || PIT.PIX.toasty;
    PIT.crisp(ctx);
    ctx.fillStyle = P.black;
    ctx.fillRect(0, 0, w, h);
    // RGB-split the portrait slightly for a CRT feel
    ctx.globalAlpha = 0.55;
    ctx.drawImage(src, -1, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(src, 1, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(src, 0, talk ? -1 : 0, w, h);
    // static snow
    var i, n = glitch ? 220 : 70;
    ctx.fillStyle = "rgba(203,188,217,0.22)";
    for (i = 0; i < n; i++) ctx.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, 1, 1);
    if (glitch) {
      var y = (Math.random() * h) | 0, hh = 2 + (Math.random() * 8) | 0;
      ctx.drawImage(faceCanvas, 0, y, w, hh, (Math.random() * 8 - 4) | 0, y, w, hh);
    }
    // v0.7: Toasty TV double-or-nothing overlay / ready badge
    var ov = PIT.Interact && PIT.Interact.tvFace && PIT.Interact.tvFace(time);
    if (ov) {
      if (ov.full) { ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(0, 0, w, h); }
      ctx.save();
      ctx.font = (ov.size || 22) + "px " + ((PIT.Graffiti && PIT.Graffiti.ready) ? PIT.Graffiti.FONT_STENCIL : "monospace");
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 4; ctx.strokeStyle = "#000";
      var oy = ov.full ? h / 2 : h - 16;
      if (!ov.full) { ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(0, h - 30, w, 30); }
      ctx.strokeText(ov.text, w / 2, oy);
      ctx.fillStyle = ov.color || P.yellow;
      ctx.fillText(ov.text, w / 2, oy);
      if (ov.sub) { ctx.font = "14px " + ((PIT.Graffiti && PIT.Graffiti.ready) ? PIT.Graffiti.FONT_STENCIL : "monospace"); ctx.strokeText(ov.sub, w / 2, oy + 26); ctx.fillStyle = P.boneLt; ctx.fillText(ov.sub, w / 2, oy + 26); }
      ctx.restore();
    }
    // scanline
    ctx.fillStyle = "rgba(0,240,255,0.05)";
    ctx.fillRect(0, (time * 40) % h, w, 3);
    faceTex.needsUpdate = true;
  }

  function buildMonitor() {
    var mon = new THREE.Group();
    mon.position.set(0, 2.52, -0.02);
    machine.add(mon);
    mesh(rbox(1.22, 0.95, 0.72, 2, 0.06), std({ color: 0x16161a, roughness: 0.55, metalness: 0.4, map: metalTex }), mon, 0, 0.48, 0, true);
    mesh(rbox(1.26, 0.08, 0.76, 2, 0.02), goldMat(0.3), mon, 0, 0.06, 0, true);
    faceCanvas = PIT.makeCanvas(192, 144).canvas;
    faceCtx = faceCanvas.getContext("2d");
    PIT.crisp(faceCtx);
    faceTex = crispMap(PIT.nearestTex(faceCanvas));
    drawToastyFace(false, false);
    monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.72), std({
      map: faceTex, color: 0xffffff, roughness: 0.35, metalness: 0.05,
      emissive: 0xffffff, emissiveMap: faceTex, emissiveIntensity: 0.55
    }));
    monitorScreen.position.set(0, 0.5, 0.38);
    monitorScreen.castShadow = false;
    mon.add(monitorScreen);
    var crackTex = PIT.nearestTex(PIT.PIX.crack);
    crispMap(crackTex);
    crackMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.74), std({
      map: crackTex, transparent: true, opacity: 0.4, roughness: 0.2, metalness: 0.1, depthWrite: false
    }));
    crackMesh.position.set(0, 0.5, 0.39);
    crackMesh.castShadow = false;
    mon.add(crackMesh);
    // cyan / magenta bezel accents (bloom)
    mesh(new THREE.BoxGeometry(1.05, 0.045, 0.05), std({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.62, roughness: 0.35 }), mon, 0, 0.9, 0.37, false);
    mesh(new THREE.BoxGeometry(1.05, 0.045, 0.05), std({ color: 0xff00c8, emissive: 0xff00c8, emissiveIntensity: 0.52, roughness: 0.35 }), mon, 0, 0.12, 0.37, false);

    // Mr. Toasty figurine on the CRT
    var fig = new THREE.Group();
    fig.position.set(0.18, 1.02, 0.06);
    mon.add(fig);
    toastyMesh = fig;
    mesh(rbox(0.24, 0.3, 0.2, 2, 0.05), std({ color: 0xf0d08a, roughness: 0.6 }), fig, 0, 0.3, 0, true);
    mesh(rbox(0.3, 0.08, 0.24, 2, 0.02), goldMat(0.35), fig, 0, 0.48, 0, true);
    mesh(rbox(0.24, 0.13, 0.22, 2, 0.03), goldMat(0.4), fig, 0, 0.58, -0.02, true);
    mesh(rbox(0.28, 0.07, 0.09, 1, 0.01), std({ color: 0xe3b303, roughness: 0.3, metalness: 0.7, emissive: 0xe3b303, emissiveIntensity: 0.35 }), fig, 0, 0.34, 0.11, true);
    mesh(rbox(0.22, 0.3, 0.16, 2, 0.04), std({ color: 0x1a1a1e, roughness: 0.7 }), fig, 0, 0.02, 0, true);
  }

  function buildFridge() {
    fridge = new THREE.Group();
    fridge.position.set(-3.35, 0, 0.55);
    fridge.rotation.y = Math.PI * 0.2;
    scene.add(fridge);
    mesh(rbox(1.15, 2.5, 0.95, 3, 0.06), chrome(0x8a8a94), fridge, 0, 1.28, 0, true);
    mesh(rbox(1.2, 0.07, 1.0, 2, 0.02), goldMat(0.2), fridge, 0, 0.16, 0, true);
    mesh(rbox(1.2, 0.07, 1.0, 2, 0.02), goldMat(0.2), fridge, 0, 2.48, 0, true);
    // Interior — cyan glow
    mesh(new THREE.BoxGeometry(0.95, 2.2, 0.75), std({ color: 0x0a1618, roughness: 0.8, emissive: 0x00f0ff, emissiveIntensity: 0.35 }), fridge, 0, 1.28, -0.05, false);
    mesh(new THREE.BoxGeometry(0.9, 0.03, 0.65), chrome(0x66666e), fridge, 0, 1.8, 0, false);
    mesh(new THREE.BoxGeometry(0.9, 0.03, 0.65), chrome(0x66666e), fridge, 0, 1.2, 0, false);
    mesh(new THREE.BoxGeometry(0.9, 0.03, 0.65), chrome(0x66666e), fridge, 0, 0.65, 0, false);
    // jars on shelves (jam magenta, not red)
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8), std({ color: 0xff00c8, roughness: 0.35, metalness: 0.1, emissive: 0xff00c8, emissiveIntensity: 0.25 }), fridge, -0.2, 1.95, 0.1, true);
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8), goldMat(0.15), fridge, 0.2, 1.95, 0.1, true);

    fridgeDoor = new THREE.Group();
    fridgeDoor.position.set(-0.57, 1.28, 0.48);
    fridge.add(fridgeDoor);
    mesh(rbox(1.12, 2.36, 0.08, 3, 0.04), chrome(0x9a9aa4), fridgeDoor, 0.56, 0, 0, true);
    mesh(rbox(0.07, 0.5, 0.1, 1, 0.02), goldMat(0.25), fridgeDoor, 1.02, 0.1, 0.06, true);
    var fc = PIT.makeCanvas(96, 20);
    PIT.crisp(fc.ctx);
    fc.ctx.fillStyle = P.black; fc.ctx.fillRect(0, 0, 96, 20);
    PIT.drawRgbText(fc.ctx, "CHARMS", 8, 5, 2, P.cyan, 1);
    var ft = crispMap(PIT.nearestTex(fc.canvas));
    mesh(new THREE.PlaneGeometry(0.72, 0.15), std({ map: ft, emissive: 0x00f0ff, emissiveMap: ft, emissiveIntensity: 0.5, roughness: 0.45 }), fridgeDoor, 0.56, 0.95, 0.05, false);
  }

  function buildBreadlord() {
    breadlord = new THREE.Group();
    breadlord.position.set(3.35, 0, -0.15);
    breadlord.rotation.y = -Math.PI * 0.18;
    scene.add(breadlord);
    mesh(new THREE.BoxGeometry(1.5, 0.09, 0.75), std({ map: woodTex, color: 0x5a3a22, roughness: 0.85 }), breadlord, 0, 1.18, 0, true);
    mesh(new THREE.BoxGeometry(0.09, 1.18, 0.09), std({ map: woodTex, color: 0x4a2e18 }), breadlord, -0.6, 0.59, 0.28, true);
    mesh(new THREE.BoxGeometry(0.09, 1.18, 0.09), std({ map: woodTex, color: 0x4a2e18 }), breadlord, 0.6, 0.59, 0.28, true);
    // body
    var body = mesh(rbox(0.92, 0.65, 0.6, 2, 0.06), std({ color: 0xf0d08a, roughness: 0.7, metalness: 0.02 }), breadlord, 0, 1.55, 0, true);
    body.name = "bl-body";
    mesh(rbox(0.96, 0.1, 0.64, 2, 0.03), std({ color: 0xa35a18, roughness: 0.75 }), breadlord, 0, 1.88, 0, true);
    // mold patches — basement green only
    mesh(new THREE.BoxGeometry(0.24, 0.18, 0.03), std({ color: 0x3a5a28, roughness: 0.9, map: moldTex }), breadlord, -0.24, 1.58, 0.3, false);
    mesh(new THREE.BoxGeometry(0.18, 0.14, 0.03), std({ color: 0x1a2a14, roughness: 0.9 }), breadlord, 0.3, 1.45, 0.3, false);
    // face
    var e1 = mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), std({ color: 0x000000, roughness: 0.8 }), breadlord, -0.17, 1.62, 0.31, false);
    var e2 = mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), std({ color: 0x000000, roughness: 0.8 }), breadlord, 0.17, 1.62, 0.31, false);
    e1.name = "bl-eye"; e2.name = "bl-eye";
    mesh(new THREE.BoxGeometry(0.24, 0.05, 0.03), std({ color: 0x000000 }), breadlord, 0, 1.44, 0.31, false);
    var iou = PIT.makeCanvas(32, 16);
    PIT.crisp(iou.ctx);
    iou.ctx.fillStyle = P.bone; iou.ctx.fillRect(0, 0, 32, 16);
    iou.ctx.fillStyle = P.black; iou.ctx.fillRect(1, 1, 30, 14);
    iou.ctx.fillStyle = P.bone; iou.ctx.fillRect(2, 2, 28, 12);
    PIT.drawText(iou.ctx, "IOU", 6, 4, 1, P.black);
    mesh(new THREE.PlaneGeometry(0.32, 0.16), std({ map: crispMap(PIT.nearestTex(iou.canvas)), roughness: 0.7 }), breadlord, 0.55, 1.52, 0.12, false);
    breadlord.userData.blink = 0;
  }

  function buildLights() {
    // Warm fill so the basement READS. Green is only a hint on the ground.
    scene.add(new THREE.AmbientLight(0x7a6a58, 1.35));
    scene.add(new THREE.AmbientLight(0x1a2a14, 0.08));
    var hemi = new THREE.HemisphereLight(0xffd090, 0x2a2418, 1.05);
    scene.add(hemi);

    // Key: warm toaster-orange spot from the hanging bulb, soft shadows
    keyLight = new THREE.SpotLight(0xff5a00, 32, 20, Math.PI / 3.6, 0.5, 1.35);
    keyLight.position.set(0.2, 5.1, 2.2);
    keyLight.target.position.set(0, 0.9, -0.4);
    scene.add(keyLight); scene.add(keyLight.target);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 5;
    keyLight.shadow.bias = -0.00035;
    keyLight.shadow.camera.near = 0.6;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.fov = 58;

    // Flickering bare-bulb point — wider reach
    bulbLight = new THREE.PointLight(0xffc070, 20, 16, 1.35);
    bulbLight.position.set(0, 4.55, 0.55);
    scene.add(bulbLight);

    // Front fill so the machine face, floor and reels are clearly lit
    var fill = new THREE.SpotLight(0xffe8c0, 28, 18, Math.PI / 2.6, 0.72, 1.3);
    fill.position.set(0.2, 3.4, 6.2);
    fill.target.position.set(0, 1.1, 0);
    scene.add(fill); scene.add(fill.target);

    // Back-wall wash and side fills so brick, pipes and the Skull Wall read
    var wash = new THREE.SpotLight(0xffd4a0, 30, 22, Math.PI / 3.2, 0.65, 1.25);
    wash.position.set(-1.5, 5.4, 1.2);
    wash.target.position.set(0, 2.2, -7.5);
    scene.add(wash); scene.add(wash.target);
    var sideR = new THREE.PointLight(0xffe0b0, 22, 12, 1.5);
    sideR.position.set(5.5, 3.2, 0.5);
    scene.add(sideR);
    var sideL = new THREE.PointLight(0xffe0b0, 18, 12, 1.5);
    sideL.position.set(-5.5, 3.2, 0.4);
    scene.add(sideL);
    // v0.6.1 neon wall washes: uplights in the left/right corners + a top-band rim, no shadows
    function wallWash(col, inten, px, py, pz, tx, ty, tz, ang) {
      var l = new THREE.SpotLight(col, inten, 14, ang, 0.75, 1.2);
      l.position.set(px, py, pz);
      l.target.position.set(tx, ty, tz);
      l.castShadow = false;
      scene.add(l); scene.add(l.target);
      return l;
    }
    wallWash(0xff00c8, 22, -6.0, 0.25, -6.4, -6.0, 3.6, -8.0, Math.PI / 5);
    wallWash(0x00f0ff, 22, 7.4, 0.25, -6.4, 7.4, 3.6, -8.0, Math.PI / 5);
    wallWash(0xffd4a0, 26, 0, 5.7, -5.0, 0, 4.9, -8.0, Math.PI / 2.6);
    var floorFill = new THREE.SpotLight(0xffd8a8, 16, 14, Math.PI / 2.4, 0.8, 1.4);
    floorFill.position.set(1.2, 3.6, 3.4);
    floorFill.target.position.set(2.0, 0, 1.4);
    scene.add(floorFill); scene.add(floorFill.target);

    // Magenta and cyan rim lights
    rimC = new THREE.PointLight(0x00f0ff, 6.8, 9, 1.6);
    rimC.position.set(-2.8, 2.4, 1.8);
    scene.add(rimC);
    rimM = new THREE.PointLight(0xff00c8, 5.6, 9, 1.6);
    rimM.position.set(2.8, 2.3, 1.6);
    scene.add(rimM);

    // Monitor glow
    var monC = new THREE.PointLight(0x00f0ff, 2.6, 3.8, 2);
    monC.position.set(-0.4, 3.15, 0.9);
    scene.add(monC);
    var monM = new THREE.PointLight(0xff00c8, 2.0, 3.8, 2);
    monM.position.set(0.45, 3.15, 0.9);
    scene.add(monM);

    // Fridge interior (dim leak when closed, flood when open)
    fridge.userData.light = new THREE.PointLight(0x00f0ff, 3.2, 6, 1.6);
    fridge.userData.light.position.set(-3.15, 1.5, 0.7);
    scene.add(fridge.userData.light);

    // Small warm lamp over the Skull Wall
    var skL = new THREE.PointLight(0xffe0b0, 10, 6, 1.8);
    skL.position.set(7.6, 3.3, -2.4);
    scene.add(skL);
  }

  // ---------- particles ----------
  function softTex(color, size) {
    var c = PIT.makeCanvas(size || 32, size || 32), ctx = c.ctx, g;
    g = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    var t = new THREE.CanvasTexture(c.canvas);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    return t;
  }

  function buildDust() {
    var n = 180, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), i;
    for (i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = 0.4 + Math.random() * 4.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: softTex("rgba(255,220,150,0.9)", 32),
      color: 0xffe0a0,
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    dustPts = new THREE.Points(geo, mat);
    dustPts.position.set(0, 0, 0);
    scene.add(dustPts);
    dustPts.userData.n = n;
    dustPts.userData.pos = pos;
  }

  function spawnFx(kind, n, opts) {
    opts = opts || {};
    var i, m, col, geo, mat;
    if (!quality) n = Math.max(1, Math.ceil(n * 0.4));
    for (i = 0; i < n; i++) {
      if (kind === "crumb" || kind === "butter" || kind === "coin") {
        col = kind === "butter" ? 0xFFD400 : kind === "coin" ? 0xe3b303 : (Math.random() < 0.5 ? 0xe3b303 : 0xd4a05a);
        geo = kind === "coin" ? new THREE.CylinderGeometry(0.05, 0.05, 0.012, 8) : new THREE.BoxGeometry(0.055, 0.035, 0.045);
        mat = std({ color: col, roughness: 0.4, metalness: kind === "coin" ? 0.85 : 0.15, emissive: col, emissiveIntensity: kind === "coin" ? 0.55 : 0.2 });
        m = new THREE.Mesh(geo, mat);
      } else if (kind === "smoke") {
        mat = std({ color: 0x9a9aa0, transparent: true, opacity: 0.62, roughness: 1, depthWrite: false });
        m = new THREE.Mesh(new THREE.SphereGeometry(0.16 + Math.random() * 0.14, 7, 6), mat);
        m.userData.smoke = true;
      } else if (kind === "steam") {
        mat = std({ color: 0xeeeee8, transparent: true, opacity: 0.35, roughness: 1 });
        m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat);
        m.userData.steam = true;
      } else if (kind === "toast") {
        mat = std({ map: crispMap(PIT.nearestTex(symbolCanvases[opts.symbol || "golden"] || symbolCanvases.plain)), roughness: 0.55, emissive: 0xFFD400, emissiveIntensity: 0.25 });
        m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.05), mat);
        m.userData.toast = true;
      } else if (kind === "spark") {
        var scols = [0xFFD400, 0xe3b303, 0xff5a00, 0xfff0a0];
        col = scols[(Math.random() * scols.length) | 0];
        mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
        m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.025, 6, 5), mat);
        m.userData.spark = true;
      } else if (kind === "confetti") {
        var ccols = [0xFFD400, 0xff00c8, 0x00f0ff, 0xe3b303, 0xff5a00, 0xcbbcd9];
        col = ccols[(Math.random() * ccols.length) | 0];
        mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, toneMapped: false, side: THREE.DoubleSide });
        m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), mat);
        m.userData.confetti = true;
      } else if (kind === "rain") {
        col = Math.random() < 0.5 ? 0xe3b303 : 0xd4a05a;
        mat = std({ color: col, roughness: 0.4, metalness: 0.2, emissive: col, emissiveIntensity: 0.3 });
        m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.04), mat);
        m.userData.rain = true;
      } else {
        continue;
      }
      var ox = opts.x || 0, oy = opts.y || 1.4, oz = opts.z || 0.7;
      if (m.userData.rain) oy = opts.y != null ? opts.y : 3.8;
      m.position.set(ox + (Math.random() - 0.5) * (opts.spread || 0.9), oy + Math.random() * 0.2, oz + (Math.random() - 0.5) * 0.4);
      var up = opts.up || 2.2;
      if (m.userData.rain) up = opts.up != null ? opts.up : -0.4;
      m.userData.v = new THREE.Vector3((Math.random() - 0.5) * (opts.vx || 1.8), up + Math.random() * (opts.vy || 1.6), (Math.random() - 0.5) * 1.0);
      if (m.userData.spark) m.userData.v.y = (opts.up || 2.6) + Math.random() * 1.8;
      m.userData.life = opts.life || (0.7 + Math.random() * 0.55);
      m.userData.age = 0;
      m.userData.spin = new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8);
      m.castShadow = false;
      scene.add(m);
      fxPool.push(m);
    }
  }

  PIT.spawnCrumbs = function (n, big) { spawnFx("crumb", n || 10, { y: 1.5, z: 0.85, up: big ? 3.2 : 2.0, vy: big ? 2.2 : 1.2 }); };
  PIT.spawnButter = function (n) { spawnFx("butter", n || 8, { y: 1.5, z: 0.85, up: 2.4 }); };
  PIT.spawnSmoke = function () { spawnFx("smoke", 22, { y: 1.55, z: 0.85, up: 1.15, vy: 0.85, vx: 1.0, life: 1.45, spread: 1.25 }); };
  PIT.spawnSteam = function (n, slot) {
    var x = slot === 1 ? 0.52 : -0.52;
    spawnFx("steam", n || 3, { x: x, y: 2.35, z: 0.05, up: 0.55, vy: 0.4, vx: 0.25, life: 0.8, spread: 0.15 });
  };
  PIT.spawnToastPop = function (n) {
    var i;
    for (i = 0; i < (n || 2); i++) {
      spawnFx("toast", 1, { x: i % 2 ? 0.52 : -0.52, y: 2.36, z: 0.0, up: 2.8, vy: 1.4, vx: 0.6, life: 1.0, spread: 0.05, symbol: i ? "golden" : "plain" });
    }
  };
  PIT.spawnJackpot = function () {
    spawnFx("coin", 42, { y: 1.6, z: 0.8, up: 4.5, vy: 3.2, vx: 2.4, life: 1.6, spread: 0.8 });
    spawnFx("crumb", 24, { y: 1.6, z: 0.8, up: 3.6, vy: 2.4, life: 1.3 });
    spawnFx("confetti", 48, { y: 3.6, z: 0.6, up: 0.4, vy: 1.2, vx: 2.2, life: 2.0, spread: 2.4 });
    spawnFx("rain", 36, { y: 3.9, z: 0.5, up: -0.2, vy: 0.6, vx: 0.8, life: 1.8, spread: 2.6 });
    spawnFx("spark", 28, { y: 1.7, z: 0.9, up: 3.4, vy: 2.2, life: 0.9, spread: 1.0 });
  };
  PIT.spawnSparks = function (n) {
    spawnFx("spark", n || 14, { y: 1.55, z: 0.85, up: 2.8, vy: 1.8, life: 0.75, spread: 0.8 });
  };

  function tickFx(dt) {
    var i, m, keep = [];
    for (i = 0; i < fxPool.length; i++) {
      m = fxPool[i];
      m.userData.age += dt;
      m.position.addScaledVector(m.userData.v, dt);
      if (m.userData.steam) { m.userData.v.y += 0.15 * dt; m.scale.multiplyScalar(1 + dt * 1.1); }
      else if (m.userData.spark) { m.userData.v.y -= 3.2 * dt; if (m.material) m.material.opacity = Math.max(0, 0.95 * (1 - m.userData.age / m.userData.life)); }
      else if (m.userData.confetti) { m.userData.v.y -= 3.8 * dt; }
      else if (m.userData.rain) { m.userData.v.y -= 7.2 * dt; }
      else if (!m.userData.steam) m.userData.v.y -= (m.userData.smoke ? 0.4 : 6.4) * dt;
      if (m.userData.spin) {
        m.rotation.x += m.userData.spin.x * dt;
        m.rotation.y += m.userData.spin.y * dt;
      }
      if (m.userData.smoke || m.userData.steam) {
        if (m.material) m.material.opacity = Math.max(0, (m.userData.smoke ? 0.5 : 0.35) * (1 - m.userData.age / m.userData.life));
        if (m.userData.smoke) m.scale.multiplyScalar(1 + dt * 0.9);
      }
      if (m.userData.age < m.userData.life) keep.push(m);
      else {
        scene.remove(m);
        if (m.geometry) m.geometry.dispose();
      }
    }
    fxPool = keep;
    // dust drift
    if (dustPts && quality) {
      var pos = dustPts.userData.pos, n = dustPts.userData.n, j;
      for (j = 0; j < n; j++) {
        pos[j * 3 + 1] += dt * 0.07;
        pos[j * 3] += Math.sin(time * 0.3 + j) * dt * 0.04;
        if (pos[j * 3 + 1] > 5.2) pos[j * 3 + 1] = 0.3;
      }
      dustPts.geometry.attributes.position.needsUpdate = true;
    }
  }

  function clearWinGlows() {
    var r, c;
    winCells = {};
    for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) {
      if (winGlows[r] && winGlows[r][c]) winGlows[r][c].material.opacity = 0;
      if (cellMesh[r] && cellMesh[r][c]) {
        cellMesh[r][c].scale.setScalar(1);
        cellMesh[r][c].userData.winning = false;
        cellMesh[r][c].userData.pop = 0;
      }
    }
    winBeams.forEach(function (b) { machine.remove(b); if (b.geometry) b.geometry.dispose(); });
    winBeams = [];
    winTracers.forEach(function (b) { machine.remove(b); if (b.geometry) b.geometry.dispose(); });
    winTracers = [];
  }

  function colorForSym(id) {
    if (id === "skull") return 0xFFD400;
    if (id === "jam") return 0xff00c8;
    if (id === "butter") return 0x00f0ff;
    if (id === "golden") return 0xe3b303;
    if (id === "avocado") return 0x00f0ff;
    if (id === "burnt") return 0xff0040;
    return 0xcbbcd9;
  }

  function showWinLines(ev) {
    clearWinGlows();
    if (!ev || !ev.lines) return;
    ev.lines.forEach(function (ln) {
      if (ln.burn || !ln.positions) return;
      var col = colorForSym(ln.symbol), i, p, g, pts = [];
      for (i = 0; i < ln.positions.length; i++) {
        p = ln.positions[i];
        g = winGlows[p[0]] && winGlows[p[0]][p[1]];
        if (g) {
          g.material.color.setHex(col);
          g.material.opacity = 0.5;
          g.material.transparent = true;
        }
        if (cellMesh[p[0]] && cellMesh[p[0]][p[1]]) {
          cellMesh[p[0]][p[1]].userData.winning = true;
          cellMesh[p[0]][p[1]].userData.pop = 0;
          winCells[p[0] + "," + p[1]] = true;
        }
        if (cellAnchor[p[0]] && cellAnchor[p[0]][p[1]]) {
          var wp = cellAnchor[p[0]][p[1]].clone();
          wp.z += 0.14;
          pts.push(wp);
        }
      }
      if (pts.length >= 2) {
        var curve = new THREE.BufferGeometry().setFromPoints(pts);
        var beam = new THREE.Line(curve, new THREE.LineBasicMaterial({
          color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        machine.add(beam);
        winBeams.push(beam);
        beam.userData.born = time;
        // Animated tracer that runs along the winning tiles
        var trMat = new THREE.MeshBasicMaterial({
          color: col, transparent: true, opacity: 1,
          blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
        });
        var tr = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), trMat);
        tr.position.copy(pts[0]);
        tr.renderOrder = 6;
        machine.add(tr);
        winTracers.push(tr);
        tr.userData.pts = pts;
        tr.userData.born = time;
        tr.userData.col = col;
      }
    });
    if (PIT.Post && PIT.Post.pulseBloom) PIT.Post.pulseBloom(0.32);
  }

  function clearFx() {
    fxPool.forEach(function (m) { scene.remove(m); if (m.geometry) m.geometry.dispose(); });
    fxPool = [];
  }

  function setReelGrid(grid) {
    if (typeof clearFx === "function") clearFx();
    var c, ids, painted, tex;
    for (c = 0; c < 5; c++) {
      ids = [grid[0][c], grid[1][c], grid[2][c]];
      painted = paintReelStrip(c, ids);
      tex = stripTex(painted.canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      reels[c].tex = tex;
      reels[c].painted = painted;
      reels[c].mat.uniforms.map.value = tex;
      reels[c].mat.uniforms.blurAmt.value = 0;
      reels[c].angle = 0;
      reels[c].pivot.rotation.x = 0;
    }
    setCellIcons(grid);
  }

  function buildCRTFallback() { /* post module owns the CRT path now */ }

  function buildShafts() {
    shafts = [];
    var i, m, mat, geo;
    // Volumetric-looking cones from the hanging bulb, additive and cheap.
    for (i = 0; i < 3; i++) {
      geo = new THREE.ConeGeometry(0.85 + i * 0.35, 4.4 + i * 0.2, 20, 1, true);
      mat = new THREE.MeshBasicMaterial({
        color: i === 1 ? 0xffc070 : 0xffa040,
        transparent: true,
        opacity: 0.042,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false
      });
      m = new THREE.Mesh(geo, mat);
      m.position.set((i - 1) * 0.15, 2.4, 0.5);
      m.rotation.x = Math.PI;
      m.renderOrder = 1;
      scene.add(m);
      shafts.push(m);
    }
    // A wider floor wash
    mat = new THREE.MeshBasicMaterial({
      color: 0xffc070, transparent: true, opacity: 0.028,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false
    });
    m = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.04, 0.6);
    scene.add(m);
    shafts.push(m);
  }

  PIT.Scene = {
    init: function (canvas) {
      canvas3 = canvas;
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x16140f, 0.012);
      scene.background = new THREE.Color(0x16140f);

      camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 50);
      camera.position.copy(camBase);
      camera.lookAt(camLook);

      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15; // v0.6.3 (was 1.22)
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.autoClear = true;
      renderer.setClearColor(0x16140f, 1);

      try { scene.environment = makeEnv(renderer); } catch (e) { console.warn('envmap', e); }

      makeTextures();
      buildRoom();
      buildMachine();
      buildMonitor();
      buildFridge();
      buildBreadlord();
      buildLights();
      buildDust();
      PIT.Post.init(renderer, scene, camera);
      if (PIT.Nfts) PIT.Nfts.init(scene);
      buildShafts();
      if (PIT.Interact) PIT.Interact.init({ scene: scene, machine: machine, camera: camera, canvas: canvas3, cellAnchor: cellAnchor, CW: CW, CH: CH, GAPY: GAPY });

      var r, c, g = [];
      for (r = 0; r < 3; r++) { g[r] = []; for (c = 0; c < 5; c++) g[r][c] = "plain"; }
      setReelGrid(g);

      ready = true;
      PIT.Scene.resize();
    },

    resize: function () {
      if (!renderer) return;
      var w = canvas3.clientWidth || window.innerWidth;
      var h = canvas3.clientHeight || window.innerHeight;
      // v0.6.2: small phone screens render a bit denser so the reels stay readable
      var pr = quality ? ((w * h < 520000) ? Math.min(window.devicePixelRatio || 1, 1.5) : 1) : 0.75;
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      // Keep the machine and back wall framed: taller viewports get a slightly wider FOV.
      var aspect = camera.aspect;
      camera.fov = aspect < 1.25 ? 52 : aspect < 1.5 ? 48 : 44; // v0.6.1: +2 deg (was 50/46/42)
      // v0.6.1: narrow/portrait screens widen just enough that cabinet + lever (|x| <= 2.15 m) fit.
      var needFov = 2 * Math.atan((2.15 / (camBase.z - 0.7)) / Math.max(0.3, aspect)) * 180 / Math.PI;
      camera.fov = Math.min(96, Math.max(camera.fov, needFov));
      camera.position.copy(camBase);
      camera.lookAt(camLook);
      camera.updateProjectionMatrix();
      PIT.Post.resize(Math.max(2, (w * pr) | 0), Math.max(2, (h * pr) | 0));
    },

    setCrt: function (on) { PIT.Post.setCrt(on); },
    crtOn: function () { return PIT.Post.crtOn(); },
    setQuality: function (q) {
      quality = !!q;
      if (renderer) renderer.shadowMap.enabled = quality;
      if (keyLight) {
        keyLight.castShadow = quality;
        keyLight.shadow.mapSize.set(quality ? 1024 : 512, quality ? 1024 : 512);
      }
      if (puddle) puddle.visible = quality;
      if (dustPts) dustPts.visible = quality;
      PIT.Post.setQuality(quality);
      if (PIT.Nfts) PIT.Nfts.setQuality(quality);
      if (PIT.SymbolArt) PIT.SymbolArt.setQuality(quality);
      PIT.Scene.resize();
    },
    quality: function () { return quality; },
    getCameraState: function () {
      if (!camera) return null;
      return {
        x: camera.position.x, y: camera.position.y, z: camera.position.z,
        lx: camLook.x, ly: camLook.y, lz: camLook.z,
        fov: camera.fov, aspect: camera.aspect
      };
    },

    setGrid: function (grid) { spin = null; setReelGrid(grid); clearWinGlows(); },

    // v0.7: `held` = [bool x5]; held reels stay put (reel holds, and the smack re-rolls one reel)
    spinTo: function (grid, onDone, held) {
      clearWinGlows();
      var c, ids, painted, tex;
      for (c = 0; c < 5; c++) {
        ids = [grid[0][c], grid[1][c], grid[2][c]];
        painted = paintReelStrip(c, ids);
        tex = stripTex(painted.canvas);
        reels[c].tex = tex;
        reels[c].mat.uniforms.map.value = tex;
        // start from a random phase and travel several turns back to 0 (where results sit)
        reels[c].angle = 0;
        reels[c].from = reels[c].pivot.rotation.x;
        reels[c].to = reels[c].from + Math.PI * 2 * (5 + c * 0.45) + Math.PI * 2;
        // land on 0 mod 2π — to is exact turns so landing is the same as from%2π.
        // Force landing at a multiple of 2π from 0:
        reels[c].to = Math.PI * 2 * (6 + c * 0.5);
        reels[c].delay = c * 0.16;
        reels[c].dur = 1.25 + c * 0.16;
        reels[c].done = false;
        if (held && held[c]) { reels[c].to = 0; reels[c].delay = 0; reels[c].dur = 0; reels[c].done = true; }
      }
      if (held) {
        // compress timing so a single re-rolled reel doesn't wait for the others
        var k = 0;
        for (c = 0; c < 5; c++) if (!(held[c])) { reels[c].delay = k * 0.16; reels[c].dur = 1.05 + k * 0.16; k++; }
      }
      setCellIcons(grid);
      showAllCells(false);
      if (held) for (c = 0; c < 5; c++) if (held[c]) showCellCol(c, true);
      spin = { grid: grid, t: 0, onDone: onDone };
      if (!held || held.filter(function (h) { return !h; }).length > 1) leverT = 1; // a smack re-roll doesn't pull the lever
      PIT.spawnSteam(4, 0);
      PIT.spawnSteam(4, 1);
      if (PIT.audio && PIT.audio.spinStart) PIT.audio.spinStart();
    },

    isSpinning: function () { return !!spin; },
    _debug: function () { return { scene: scene, camera: camera }; },
    // Screen-space rects (CSS px) of the 15 reel cells and the lever knob, for touch input.
    screenRects: function () {
      if (!camera || !canvas3 || !cellAnchor || !cellAnchor.length) return null;
      var w = canvas3.clientWidth || window.innerWidth, h = canvas3.clientHeight || window.innerHeight;
      camera.updateMatrixWorld();
      var v = new THREE.Vector3();
      function proj(x, y, z) { v.set(x, y, z); machine.localToWorld(v); v.project(camera); return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h }; }
      var cells = [], r, c;
      for (r = 0; r < 3; r++) {
        cells[r] = [];
        for (c = 0; c < 5; c++) {
          var a = cellAnchor[r][c], z = 0.78;
          var p0 = proj(a.x - CW / 2, a.y + CH / 2, z), p1 = proj(a.x + CW / 2, a.y - CH / 2, z);
          cells[r][c] = { x: p0.x, y: p0.y, w: p1.x - p0.x, h: p1.y - p0.y };
        }
      }
      var k0 = proj(1.48, 1.58, 0.2), k1 = proj(1.95, 1.0, 1.15);
      var lever = { x: Math.min(k0.x, k1.x), y: Math.min(k0.y, k1.y), w: Math.abs(k1.x - k0.x), h: Math.abs(k1.y - k0.y) };
      return { cells: cells, lever: lever, w: w, h: h };
    },
    setUvOff: function (v) {
      var i;
      for (i = 0; i < reels.length; i++) reels[i].mat.uniforms.uvOff.value = v;
    },
    debugReels: function () {
      return reels.map(function (r) {
        return { list: r.painted && r.painted.list, uvOff: r.mat.uniforms.uvOff.value, rot: r.pivot.rotation.x };
      });
    },
    finishSpin: function () {
      if (!spin) return;
      var c;
      for (c = 0; c < 5; c++) {
        reels[c].pivot.rotation.x = 0;
        reels[c].mat.uniforms.blurAmt.value = 0;
        reels[c].done = true;
      }
      showAllCells(true);
      if (PIT.audio && PIT.audio.spinEnd) PIT.audio.spinEnd();
      var cb = spin.onDone;
      spin = null;
      if (cb) cb();
    },

    openFridge: function (on) {
      doorOpen = !!on;
      // Camera stays locked. The fridge door and interior light still respond.
      if (fridge && fridge.userData.light) fridge.userData.light.intensity = on ? 16 : 3.2;
    },

    shake: function (amt) {
      // Camera is locked — punch is a post UV-shake, HUD shake, and a flash.
      var a = amt || 0.12;
      if (PIT.Post && PIT.Post.setShake) PIT.Post.setShake(a);
      if (a >= 0.14 && PIT.Post && PIT.Post.setFlash) PIT.Post.setFlash(0xFFD400, Math.min(0.22, 0.07 + a * 0.32));
      if (PIT.HUD && PIT.HUD.shake) PIT.HUD.shake(a);
    },

    setToastyTalk: function (on) { if (toastyMesh) toastyMesh.userData.talk = on; },

    showWins: function (ev) { showWinLines(ev); },
    flash: function (color, amt) { PIT.Post.setFlash(color || 0xFFD400, amt == null ? 0.28 : amt); },
    burnFx: function () {
      PIT.spawnSmoke();
      spawnFx("smoke", quality ? 16 : 6, { y: 1.55, z: 0.85, up: 1.0, vy: 0.7, vx: 1.1, life: 1.5, spread: 1.3 });
      PIT.Post.setStrobe(true, 0xff0040);
      if (PIT.Post.setRgbSplit) PIT.Post.setRgbSplit(1.0);
      if (PIT.Post.setRedVig) PIT.Post.setRedVig(1.0);
      if (PIT.Post.setCharred) PIT.Post.setCharred(0.9);
      if (PIT.Post.setShake) PIT.Post.setShake(0.28);
      strobeLights = 1.05;
      if (PIT.HUD && PIT.HUD.shake) PIT.HUD.shake(0.26);
    },
    jackpot: function () {
      PIT.spawnJackpot();
      PIT.Post.setFlash(0xFFD400, 0.34);
      if (PIT.Post.pulseBloom) PIT.Post.pulseBloom(0.28);
      if (PIT.Post.setShake) PIT.Post.setShake(0.34);
    },
    popToast: function (n) { PIT.spawnToastPop(n); },

    render: function (dt) {
      if (!ready) return;
      time += dt;

      // bulb flicker
      flicker = 0.88 + Math.sin(time * 7.7) * 0.07 + (Math.random() < 0.015 ? -0.18 : 0);
      if (bulbLight) bulbLight.intensity = (quality ? 20 : 10) * flicker;
      if (keyLight) keyLight.intensity = (quality ? 32 : 15) * (0.92 + flicker * 0.08);
      if (bulb) bulb.material.emissiveIntensity = 0.8 + flicker * 0.45;
      slotGlowMats.forEach(function (m) { m.emissiveIntensity = 0.65 + flicker * 0.3; });
      if (marqueeMat) marqueeMat.emissiveIntensity = 0.84 + Math.sin(time * 3.2) * 0.18;

      // burn strobe tints the rims
      if (strobeLights > 0) {
        strobeLights = Math.max(0, strobeLights - dt);
        var pulse = ((Math.sin(time * 28) * 0.5 + 0.5) * strobeLights);
        if (rimM) rimM.intensity = 4.2 + pulse * 13;
        if (keyLight) keyLight.color.setRGB(1, 0.08 + (1 - pulse) * 0.27, 0.05);
      } else if (keyLight) keyLight.color.set(0xff5a00);

      // lever
      if (leverT > 0) {
        leverT = Math.max(0, leverT - dt * 2.0);
        var k = 1 - leverT;
        var ang = Math.sin(k * Math.PI) * 1.05;
        lever.rotation.x = ang;
      } else if (lever) lever.rotation.x = 0;

      // fridge door
      var want = doorOpen ? 1 : 0;
      doorT += (want - doorT) * Math.min(1, dt * 4);
      if (fridgeDoor) fridgeDoor.rotation.y = -doorT * 1.75;

      // reels
      if (spin) {
        spin.t += dt;
        var c, all = true, tCol, u, eased, ang;
        for (c = 0; c < 5; c++) {
          tCol = spin.t - reels[c].delay;
          if (tCol < 0) { all = false; reels[c].mat.uniforms.blurAmt.value = 0; continue; }
          if (tCol >= reels[c].dur) {
            reels[c].pivot.rotation.x = 0;
            reels[c].mat.uniforms.blurAmt.value = 0;
            if (!reels[c].done) {
              reels[c].done = true;
              showCellCol(c, true);
              if (PIT.audio && PIT.audio.reelStop) PIT.audio.reelStop(c);
            }
          } else {
            all = false;
            u = tCol / reels[c].dur;
            eased = 1 - Math.pow(1 - u, 3);
            // slight overshoot
            if (u > 0.85) eased = 1 + Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.03 * (1 - u);
            ang = reels[c].to * eased;
            reels[c].pivot.rotation.x = ang;
            reels[c].mat.uniforms.blurAmt.value = (1 - u) * (1 - u) * 2.6;
          }
        }
        if (all) {
          if (PIT.audio && PIT.audio.spinEnd) PIT.audio.spinEnd();
          var cb = spin.onDone;
          spin = null;
          if (cb) cb();
        }
      }

      // Toasty idle + monitor static
      if (toastyMesh) {
        toastyMesh.rotation.y = Math.sin(time * 1.3) * 0.14;
        toastyMesh.position.y = 1.02 + Math.sin(time * 2.2) * 0.016;
        if (toastyMesh.userData.talk) toastyMesh.position.y += Math.sin(time * 18) * 0.01;
      }
      staticT += dt;
      if (staticT > (quality ? 0.05 : 0.12)) {
        staticT = 0;
        drawToastyFace(!!(toastyMesh && toastyMesh.userData.talk), Math.random() < 0.08);
      }

      // Breadlord idle: breathe, sway, blink
      if (breadlord) {
        breadlord.rotation.y = -Math.PI * 0.18 + Math.sin(time * 0.7) * 0.05;
        breadlord.scale.y = 1 + Math.sin(time * 1.6) * 0.015;
        breadlord.userData.blink -= dt;
        var eyes = [], e;
        breadlord.traverse(function (o) { if (o.name === "bl-eye") eyes.push(o); });
        if (breadlord.userData.blink < 0) breadlord.userData.blink = 2.5 + Math.random() * 3;
        var blinking = breadlord.userData.blink < 0.12;
        eyes.forEach(function (ey) { ey.scale.y = blinking ? 0.15 : 1; });
      }

      // occasional idle steam
      if (quality && Math.random() < dt * 1.6) PIT.spawnSteam(1, Math.random() < 0.5 ? 0 : 1);

      // NFT symbol idle FX (shine, shimmer, pulse, cursed flicker)
      if (PIT.SymbolArt && PIT.SymbolArt.tick(dt)) {
        var sk;
        for (sk in symbolTextures) symbolTextures[sk].needsUpdate = true;
      }

      // win glow pulse + winning-tile pop / scale / glow
      var r, c, g, cm, pop;
      for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) {
        g = winGlows[r] && winGlows[r][c];
        cm = cellMesh[r] && cellMesh[r][c];
        if (g && g.material.opacity > 0) {
          var pulse = 0.36 + Math.sin(time * 8) * 0.2;
          g.material.opacity = pulse;
        }
        if (cm && cm.userData.winning) {
          cm.userData.pop = Math.min(1, (cm.userData.pop || 0) + dt * 7);
          pop = Math.sin(cm.userData.pop * Math.PI) * 0.12;
          cm.scale.setScalar(1.1 + pop + Math.sin(time * 11) * 0.05);
        } else if (cm) {
          cm.scale.setScalar(1);
        }
      }

      // Winning-line tracers run along each paying line
      var ti, tr, pts, u, seg, local, a, b, tw;
      for (ti = 0; ti < winTracers.length; ti++) {
        tr = winTracers[ti];
        pts = tr.userData.pts;
        if (!pts || pts.length < 2) continue;
        tw = (time - (tr.userData.born || 0)) * 1.35;
        u = tw - Math.floor(tw / (pts.length - 1)) * (pts.length - 1);
        seg = Math.min(pts.length - 2, u | 0);
        local = u - seg;
        a = pts[seg]; b = pts[seg + 1];
        tr.position.lerpVectors(a, b, local);
        var pulse = 0.85 + 0.15 * Math.sin(time * 14);
        tr.scale.setScalar(pulse * (quality ? 1 : 0.75));
        if (tr.material) tr.material.opacity = 0.55 + 0.25 * pulse;
      }

      tickFx(dt);

      // Locked camera — copy the exact pose every frame, no sway, bob, dolly, or shake.
      camera.position.copy(camBase);
      camera.lookAt(camLook);

      // Marquee chaser
      var ci;
      for (ci = 0; ci < chasers.length; ci++) {
        chasers[ci].emissiveIntensity = 0.2 + 0.85 * Math.max(0, Math.sin(time * 8 - ci * 0.55));
      }
      // Light-shaft opacity breathes with the bulb
      for (ci = 0; ci < shafts.length; ci++) {
        if (shafts[ci].material) {
          shafts[ci].material.opacity = (0.032 + flicker * 0.025) * (quality ? 1 : 0.45);
        }
      }
      if (PIT.Nfts) PIT.Nfts.tick(dt);
      if (PIT.Interact) PIT.Interact.tick(dt);

      PIT.Post.render(dt);
    }
  };
})();
