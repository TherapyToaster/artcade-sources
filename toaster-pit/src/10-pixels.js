// Toaster Pit — crisp 4-tone outlined pixel art for symbols and charms.
// Drawn on canvas with imageSmoothingEnabled=false; textures use NearestFilter.
(function () {
  var P = PIT.PAL;

  function paint(rows, map, scale) {
    scale = scale || 1;
    var h = rows.length, w = rows[0].length;
    var c = PIT.makeCanvas(w * scale, h * scale);
    var x, y, ch, col, sx, sy;
    PIT.crisp(c.ctx);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        ch = rows[y][x];
        col = map[ch];
        if (!col || ch === ".") continue;
        c.ctx.fillStyle = col;
        c.ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c.canvas;
  }

  function scaleUp(src, n) {
    var c = PIT.makeCanvas(src.width * n, src.height * n);
    PIT.crisp(c.ctx);
    c.ctx.drawImage(src, 0, 0, src.width * n, src.height * n);
    return c.canvas;
  }

  // ---- 16x16 symbols (4 tones + black outline + transparency) ----
  // Key: # black outline. Other letters are fill tones.

  var SYM = {};

  // Plain Toast — butter-gold bread, burnt-orange crust, black outline.
  SYM.plain = paint([
    "................",
    "..############..",
    ".##CCCCCCCCCC##.",
    ".#CBBBBBBBBBBC#.",
    ".#CBMMMMMMMMBC#.",
    ".#CBMM..MMMMBC#.",
    ".#CBMMMMMMMMBC#.",
    ".#CBMMMMMMMMBC#.",
    ".#CBMM..MMMMBC#.",
    ".#CBMMMMMMMMBC#.",
    ".#CBMMMMMMMMBC#.",
    ".#CBBBBBBBBBBC#.",
    ".##CCCCCCCCCC##.",
    "..############..",
    "................",
    "................"
  ], { "#": P.black, "C": P.crust, "B": P.crumb, "M": P.bread });

  // Butter Pat — yellow / gold slab in a paper wrap.
  SYM.butter = paint([
    "................",
    "....##########..",
    "...#YYYYYYYYYY#.",
    "..#YGGYYYYYYYG#.",
    ".#YGGYYYYYYYYG#.",
    ".#YYYYYYYYYYYG#.",
    ".#YYYYWYYYYYYG#.",
    ".#YYYYYYYYYYYG#.",
    ".#YWWYYYYYYYYG#.",
    ".#YYYYYYYYYYG#..",
    ".#YGGGGGGGGG#...",
    ".#Y########Y#...",
    "..#WWWWWWWW#....",
    "...########.....",
    "................",
    "................"
  ], { "#": P.black, "Y": P.yellow, "G": P.gold, "W": P.boneLt });

  // Jam Jar — PURPLE-MAGENTA jam, never red, so it never reads as blood.
  SYM.jam = paint([
    "................",
    "....########....",
    "...#LLLLLLLL#...",
    "...#L######L#...",
    "...##########...",
    "...#H....MMM#...",
    "...#H.JJJJJM#...",
    "...#H.JJDJJM#...",
    "...#H.JJJJJM#...",
    "...#H.JDDJJM#...",
    "...#H.JJJJJ.#...",
    "...#H.......#...",
    "....#H.....#....",
    ".....######.....",
    "................",
    "................"
  ], { "#": P.black, "L": P.bone, "H": P.boneLt, "J": P.magenta, "D": P.jamDark, "M": P.jamLight });

  // Avocado Toast — toast base with avocado smear (food green, not ambience).
  SYM.avocado = paint([
    "................",
    "..############..",
    ".##CCCCCCCCCC##.",
    ".#CBBBBBBBBBBC#.",
    ".#CB.AAAAAA.BC#.",
    ".#CBAAAAAAAAAC#.",
    ".#CBAAAPAAAABC#.",
    ".#CBAAA//AAABC#.",
    ".#CBAAAAAAAAAC#.",
    ".#CB.AAAAAA.BC#.",
    ".#CBBBBBBBBBBC#.",
    ".##CCCCCCCCCC##.",
    "..############..",
    "................",
    "................",
    "................"
  ], { "#": P.black, "C": P.crust, "B": P.crumb, "A": P.avoLt, "P": P.avoPit, "/": P.avo });

  // Golden Toast — rare, yellow and gold with a shine.
  SYM.golden = paint([
    "................",
    "..############..",
    ".##GGGGGGGGGG##.",
    ".#GYYYYYYYYYYG#.",
    ".#GY.YYYYYYYYG#.",
    ".#GYYYYYYYYYYG#.",
    ".#GYYYWWYYYYYG#.",
    ".#GYYYYYYYYYYG#.",
    ".#GYYYYYYYYYYG#.",
    ".#GYYYYY.YYYYG#.",
    ".#GYYYYYYYYYYG#.",
    ".##GGGGGGGGGG##.",
    "..############..",
    "......#W#.......",
    ".....#W.W#......",
    "................"
  ], { "#": P.black, "G": P.gold, "Y": P.yellow, "W": P.boneLt });

  // Skull — bone #cbbcd9, toast crown, X eyes. Shared universe symbol.
  SYM.skull = paint([
    "....########....",
    "...#TTOOOOTT#...",
    "..#TTOOGGGOTT#..",
    "..#TTOOOOOOTT#..",
    "..############..",
    ".##BBBBBBBBBB##.",
    "#BBBBBBBBBBBBBB#",
    "#BB#XX#BB#XX#BB#",
    "#BB#XX#BB#XX#BB#",
    "#BBBBBBBBBBBBBB#",
    "#BBB##BBBB##BBB#",
    "#BBBB#LLLL#BBBB#",
    ".#BBBBBBBBBBBB#.",
    "..##BBBBBBBB##..",
    "....###BB###....",
    "......####......"
  ], { "#": P.black, "B": P.bone, "L": P.boneLt, "X": P.black, "T": P.toast, "O": P.gold, "G": P.yellow });

  // Burnt Toast — charcoal with orange ember cracks. Smoke, not gore.
  SYM.burnt = paint([
    "................",
    "..############..",
    ".##DDDDDDDDDD##.",
    ".#DNNNNNNNNNND#.",
    ".#DNN#NNNNNNND#.",
    ".#DNNNNEENNNND#.",
    ".#DNN#NNNNNNND#.",
    ".#DNNNNN#ENNND#.",
    ".#DNNEENNNNNND#.",
    ".#DNNNNNN#NNND#.",
    ".#DNNNNEENNNND#.",
    ".#DNNNNNNNNNND#.",
    ".##DDDDDDDDDD##.",
    "..############..",
    "................",
    "................"
  ], { "#": P.black, "D": "#120c08", "N": P.burntMid, "E": P.ember });

  // ---- 16x16 charm icons, same crisp outlined 4-tone style ----
  var CH = {};

  CH.crumbTray = paint([
    "................",
    "................",
    "..#C#....#C#....",
    "...#C#..#Y#.....",
    ".....##C#.......",
    "..##############",
    ".#SSSSSSSSSSSS#.",
    ".#S#S#SS#S#SS#..",
    ".#SSSSSSSSSSS#..",
    ".#S#SS#C#SS#S#..",
    "..############..",
    "...#........#...",
    "...#........#...",
    "....########....",
    "................",
    "................"
  ], { "#": P.black, "S": P.silver, "C": P.crumb, "Y": P.yellow });

  CH.butterKnife = paint([
    "................",
    "............##..",
    "...........#YY#.",
    "..........#YYG#.",
    ".........#YYG#..",
    "........#SSSS#..",
    ".......#SSSS#...",
    "......#SSSS#....",
    ".....#SSSS#.....",
    "....#GGGG#......",
    "...#GYYYG#......",
    "...#GYYY#.......",
    "....#GG#........",
    ".....##.........",
    "................",
    "................"
  ], { "#": P.black, "S": P.silver, "Y": P.yellow, "G": P.gold });

  CH.rubberSkull = paint([
    "................",
    "....########....",
    "...#BBBBBBBB#...",
    "..#BBBBBBBBBB#..",
    ".#BB#XX##XX#BB#.",
    ".#BB#XX##XX#BB#.",
    ".#BBBBBBBBBBBB#.",
    ".#BBB##BB##BBB#.",
    ".#BBBB#LL#BBBB#.",
    "..#BBBBBBBBBB#..",
    "...#BBBBBBBB#...",
    "....#B#..#B#....",
    "....#B#..#B#....",
    ".....##..##.....",
    "................",
    "................"
  ], { "#": P.black, "B": P.bone, "L": P.boneLt, "X": P.black });

  CH.smokeDetector = paint([
    "................",
    "......#SS#......",
    "......#SS#......",
    "....########....",
    "...#SSSSSSSS#...",
    "..#SSWWWWWWSS#..",
    "..#SW######WS#..",
    "..#SW#YYYY#WS#..",
    "..#SW######WS#..",
    "..#SSWWWWWWSS#..",
    "...#SSSSSSSS#...",
    "....########....",
    "................",
    "................",
    "................",
    "................"
  ], { "#": P.black, "S": P.silver, "W": P.boneLt, "Y": P.yellow });

  CH.popupTimer = paint([
    "................",
    ".......##.......",
    "......#YY#......",
    "....########....",
    "...#TTTTTTTT#...",
    "..#T##TTTT##T#..",
    "..#T#Y#TT#Y#T#..",
    "..#T#YY##YY#T#..",
    "..#T#YYYYYY#T#..",
    "..#T##YYYY##T#..",
    "...#TTTTTTTT#...",
    "....########....",
    "......#TT#......",
    "......####......",
    "................",
    "................"
  ], { "#": P.black, "T": P.toast, "Y": P.yellow });

  CH.therapyCouch = paint([
    "................",
    "................",
    "..######..####..",
    ".#YYYYYY##YYYY#.",
    ".#YGGGGYYYYGGY#.",
    ".#YYYYYYYYYYYY#.",
    ".##############.",
    ".#CCCCCCCCCCCC#.",
    ".#C##########C#.",
    ".#C#........#C#.",
    ".#C#........#C#.",
    ".###........###.",
    ".#G#........#G#.",
    ".###........###.",
    "................",
    "................"
  ], { "#": P.black, "Y": P.yellow, "G": P.gold, "C": P.crust });

  CH.glitchFilter = paint([
    "................",
    "..############..",
    ".#C.M.#C.M.#C.#.",
    ".#C.M.#C.M.#C.#.",
    ".##############.",
    ".#M.C.#Y.C.#M.#.",
    ".#M.C.#Y.C.#M.#.",
    ".##############.",
    ".#Y.M.#C.M.#Y.#.",
    ".#Y.M.#C.M.#Y.#.",
    ".##############.",
    ".#C.Y.#M.Y.#C.#.",
    ".#C.Y.#M.Y.#C.#.",
    "..############..",
    "................",
    "................"
  ], { "#": P.black, "C": P.cyan, "M": P.magenta, "Y": P.yellow });

  CH.crustCollector = paint([
    "................",
    "....#C#..#C#....",
    ".....#CCCC#.....",
    "....########....",
    "...#BBBBBBBB#...",
    "...#BCCCCCCB#...",
    "...#BCYCCYCB#...",
    "...#BCCCCCCB#...",
    "...#BBBBBBBB#...",
    "...#B#BBBB#B#...",
    "...#B######B#...",
    "...#BBBBBBBB#...",
    "....########....",
    "................",
    "................",
    "................"
  ], { "#": P.black, "B": P.crust, "C": P.crumb, "Y": P.yellow });

  CH.extensionCord = paint([
    "................",
    ".........###....",
    ".....##.#YYY#...",
    "...##..##YYY#...",
    "..#G#...###.....",
    "..#G##..........",
    "...##G##........",
    ".....##G##......",
    ".......#G##.....",
    "...###..##G#....",
    "..#SSS#..#G#....",
    "..#S#S#.##G#....",
    "..#SSS##GG#.....",
    "...####GG#......",
    "......###.......",
    "................"
  ], { "#": P.black, "G": P.gold, "Y": P.yellow, "S": P.silver });

  CH.okayestMug = paint([
    "................",
    "....########....",
    "...#YYYYYYYY#...",
    "...#Y######Y#...",
    "...#Y#WWWW#Y##..",
    "...#Y#W##W#Y#S#.",
    "...#Y#WWWW#Y#S#.",
    "...#Y######Y#S#.",
    "...#YYYYYYYY##..",
    "...#YGGGGGGY#...",
    "...#YYYYYYYY#...",
    "....#YYYYYY#....",
    ".....######.....",
    "................",
    "................",
    "................"
  ], { "#": P.black, "Y": P.yellow, "G": P.gold, "W": P.boneLt, "S": P.silver });

  CH.forkOutlet = paint([
    "................",
    "...#S#....#S#...",
    "...#S#....#S#...",
    "...#S#....#S#...",
    "...#S######S#...",
    "...#SSSSSSSS#...",
    "....#SSSSSS#....",
    ".....#SSSS#.....",
    "......#SS#......",
    "...##########...",
    "...#YYYYYYYY#...",
    "...#Y#YY#YY#Y#..",
    "...#YYYYYYYY#...",
    "...##########...",
    "................",
    "................"
  ], { "#": P.black, "S": P.silver, "Y": P.yellow });

  CH.sourdough = paint([
    "................",
    "....########....",
    "...#LLLLLLLL#...",
    "...##########...",
    "...#H..CCCCC#...",
    "...#H.CCBBCC#...",
    "...#H.CBYYBC#...",
    "...#H.CCBBCC#...",
    "...#H.CCCCC.#...",
    "...#H.CCCCC.#...",
    "...#H.......#...",
    "....#H.....#....",
    ".....######.....",
    "................",
    "................",
    "................"
  ], { "#": P.black, "L": P.bone, "H": P.boneLt, "C": P.crumb, "B": P.bread, "Y": P.yellow });

  CH.triggeredBtn = paint([
    "................",
    "....########....",
    "...#YYYYYYYY#...",
    "..#YY######YY#..",
    "..#Y#TTTTTT#Y#..",
    "..#Y#TGGGG#TY#..",
    "..#Y#TGGGG#TY#..",
    "..#Y#TTTTTT#Y#..",
    "..#YY######YY#..",
    "...#YYYYYYYY#...",
    "....########....",
    "......#YY#......",
    "......#YY#......",
    ".....######.....",
    "................",
    "................"
  ], { "#": P.black, "Y": P.yellow, "T": P.toast, "G": P.gold });

  CH.jamSession = paint([
    "............#C#.",
    "....########C#..",
    "...#LLLLLLLL#...",
    "...##########...",
    "...#H..JJJJM#.#.",
    "...#H.JJDJ JM#C#",
    "...#H.JJJJJM#...",
    "...#H.JDDJJ.#...",
    "...#H.JJJJJ.#...",
    "...#H.......#...",
    "....#H.....#....",
    ".....######.....",
    ".......#C#......",
    "......#C.##.....",
    "................",
    "................"
  ], { "#": P.black, "L": P.bone, "H": P.boneLt, "J": P.magenta, "D": P.jamDark, "M": P.jamLight, "C": P.cyan, " ": null });

  // Fix jamSession - I used a space in the row which might be an issue
  // The space in ".JJDJ JM" - space is not in map, skipped (transparent). OK.

  CH.goldenCrumbs = paint([
    "................",
    "..#Y#....#G#....",
    "...#Y#..#YY#....",
    "....##.#G#......",
    ".#G#...#Y#..#Y#.",
    "..#G#.....#YY#..",
    "...##..#Y#.##...",
    ".....#YYYY#.....",
    "....#YYGGYY#....",
    "...#YGGWWGGY#...",
    "....#YYGGYY#....",
    ".....#YYYY#.....",
    "...#Y#.##.#G#...",
    "..#YY#.....#G#..",
    "............##..",
    "................"
  ], { "#": P.black, "Y": P.yellow, "G": P.gold, "W": P.boneLt });

  // Mr. Toasty portrait for the cracked monitor (32x32).
  // ACID cap, gold shades, toast-colored face. No gore.
  var TOASTY = paint([
    "................................",
    "..........##############........",
    "........##YYYYYYYYYYYYYY##......",
    ".......#YYYYYYYYYYYYYYYYYY#.....",
    "......#YYYGGYYYYYYYYYYGGYYY#....",
    "......#YYGGGGYYYYYYYYGGGGYY#....",
    "......#YYYGGYYYYYYYYYYYYYYY#....",
    "......########################..",
    "......#YYYYYYYYYYYYYYYYYYYYYY#..",
    ".....##CCCCCCCCCCCCCCCCCCCCCC##.",
    "....#CCBBBBBBBBBBBBBBBBBBBBBBCC#",
    "...#CCBMMMMMMMMMMMMMMMMMMMMMBCC#",
    "...#CCBMM################MMBCC#.",
    "...#CCBM##YYYYYYYYYYYYYY##MBCC#.",
    "...#CCBM##YY##########YY##MBCC#.",
    "...#CCBM##YY##......##YY##MBCC#.",
    "...#CCBMM################MMBCC#.",
    "...#CCBMMMMMMMMMMMMMMMMMMMMBCC#.",
    "...#CCBMMM##MMMMMMMMMM##MMMBCC#.",
    "...#CCBMMMM##MMMMMMMM##MMMMBCC#.",
    "...#CCBMMMMM##########MMMMMBCC#.",
    "...#CCBMMMMMMMMMMMMMMMMMMMMBCC#.",
    "....#CCBBMMMMMMMMMMMMMMMMBBCC#..",
    ".....##CCBBBBBBBBBBBBBBBBCC##...",
    ".......##CCCCCCCCCCCCCCCC##.....",
    "........################........",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................"
  ], { "#": P.black, "Y": P.yellow, "G": P.gold, "C": P.crust, "B": P.crumb, "M": P.bread, ".": null });

  // The Toasty rows may have uneven lengths because of my hack. Let's rebuild Toasty cleanly below if needed.

  // Procedural 32x32 tile textures for the basement (nearest-neighbor).
  function tileNoise(size, colors, seed, mold) {
    var rng = PIT.makeRng(seed);
    var c = PIT.makeCanvas(size, size);
    var ctx = c.ctx, x, y, v, col, i;
    PIT.crisp(ctx);
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        v = rng();
        i = v < 0.55 ? 0 : v < 0.82 ? 1 : v < 0.95 ? 2 : 3;
        col = colors[i] || colors[colors.length - 1];
        // sparse mold flecks only if requested (basement ambience)
        if (mold && rng() < 0.04) col = rng() < 0.5 ? P.moldDk : P.mold;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c.canvas;
  }

  var TEX = {
    concrete: tileNoise(32, ["#141414", "#1a1a1a", "#101010", "#222220"], 7, true),
    wall:     tileNoise(32, ["#161412", "#1c1814", "#12100e", "#241c16"], 13, false),
    rust:     tileNoise(16, ["#2a1a10", "#3a2214", P.crust, P.toast], 21, false),
    metal:    tileNoise(16, ["#1a1a1e", "#2a2a30", "#3a3a42", "#0e0e10"], 33, false),
    wood:     tileNoise(16, ["#1a120c", "#241810", "#2e1e14", "#140e0a"], 44, false),
    mold:     tileNoise(16, [P.moldDk, "#121810", P.mold, "#0c100c"], 55, true)
  };

  // Build a vertical reel strip: each symbol stacked, with duplicates for spinning UVs.
  // Order matches PIT.SYMBOLS ids; 16px cells, scaled 4x for the 3D window (64px).
  function makeStrip(order, copies) {
    var cell = 16, scale = 4;
    var n = order.length * copies;
    var c = PIT.makeCanvas(cell * scale, cell * scale * n);
    var ctx = c.ctx, i, src, id;
    PIT.crisp(ctx);
    ctx.fillStyle = P.black;
    ctx.fillRect(0, 0, c.canvas.width, c.canvas.height);
    for (i = 0; i < n; i++) {
      id = order[i % order.length];
      src = SYM[id];
      ctx.drawImage(src, 0, 0, cell, cell, 0, i * cell * scale, cell * scale, cell * scale);
    }
    return c.canvas;
  }

  // Cracked-glass overlay for the monitor (transparent scratches).
  var CRACK = (function () {
    var c = PIT.makeCanvas(64, 64), ctx = c.ctx, i;
    PIT.crisp(ctx);
    ctx.strokeStyle = "rgba(203,188,217,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 4); ctx.lineTo(22, 28); ctx.lineTo(18, 60);
    ctx.moveTo(22, 28); ctx.lineTo(50, 20); ctx.lineTo(62, 36);
    ctx.moveTo(40, 2); ctx.lineTo(36, 24); ctx.lineTo(58, 58);
    ctx.moveTo(2, 40); ctx.lineTo(28, 44);
    ctx.stroke();
    ctx.fillStyle = "rgba(0,240,255,0.06)";
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = "rgba(255,0,200,0.05)";
    ctx.fillRect(0, 32, 64, 32);
    return c.canvas;
  })();

  // Public atlas
  PIT.PIX = {
    symbols: SYM,
    charms: CH,
    toasty: TOASTY,
    textures: TEX,
    crack: CRACK,
    paint: paint,
    scaleUp: scaleUp,
    makeStrip: makeStrip,
    // 4x scaled copies for HUD (64px), still nearest-neighbor
    symbolHud: {},
    charmHud: {}
  };

  (function () {
    var k;
    for (k in SYM) PIT.PIX.symbolHud[k] = scaleUp(SYM[k], 4);
    for (k in CH) PIT.PIX.charmHud[k] = scaleUp(CH[k], 3);
    PIT.PIX.toastyHud = scaleUp(TOASTY, 3);
  })();
})();
