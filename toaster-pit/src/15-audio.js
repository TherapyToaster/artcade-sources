// Toaster Pit v0.5 — original procedural soundtrack and SFX, WebAudio only.
// Creepy lo-fi basement synth in the Mr. Toasty vibe. No third-party audio files.
(function () {
  var ctx = null, master, musicBus, sfxBus, crunch;
  var muted = false, volume = 1, started = false;
  var tension = 0, targetTension = 0;
  var music = { on: false, next: 0, step: 0, bar: 0, timer: 0 };
  var whir = null, whirGain = null, whirFilter = null;
  var drones = []; // long-lived music voices we fade on mute/stop

  var ROOT = 73.42; // D2 — warm-dark basement tonic
  var MINOR = [0, 2, 3, 5, 7, 8, 10, 12];

  function ac() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.22;
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.85;
    // Gentle glue so the basement mix doesn't clip
    crunch = ctx.createDynamicsCompressor();
    crunch.threshold.value = -16;
    crunch.knee.value = 12;
    crunch.ratio.value = 3;
    crunch.attack.value = 0.01;
    crunch.release.value = 0.22;
    musicBus.connect(crunch);
    crunch.connect(master);
    sfxBus.connect(master);
    master.connect(ctx.destination);
    applyGain(ctx.currentTime);
    return ctx;
  }

  function applyGain(t) {
    if (!master) return;
    var g = muted ? 0.0001 : 0.42 * volume;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value || 0.0001), t);
    master.gain.exponentialRampToValueAtTime(g, t + 0.08);
  }

  function resume() {
    var c = ac();
    if (!c) return;
    if (c.state === "suspended") c.resume();
    if (!started) {
      started = true;
      if (!muted) startMusic();
    }
  }

  function env(g, t, a, peak, d, s, r) {
    var p = g.gain;
    p.cancelScheduledValues(t);
    p.setValueAtTime(0.0001, t);
    p.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + Math.max(0.004, a));
    p.exponentialRampToValueAtTime(Math.max(0.0002, s), t + a + d);
    p.exponentialRampToValueAtTime(0.0001, t + a + d + r);
  }

  function freqOf(deg, oct) {
    return ROOT * Math.pow(2, (MINOR[(deg % 8 + 8) % 8] + 12 * (oct || 0)) / 12);
  }

  function osc(type, freq, t, dur, peak, atk, dest, slide) {
    var c = ac(); if (!c) return null;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    env(g, t, atk || 0.01, peak, dur * 0.25, peak * 0.45, dur * 0.7);
    o.connect(g); g.connect(dest || sfxBus);
    o.start(t); o.stop(t + dur + 0.08);
    return o;
  }

  function noiseBuf(dur) {
    var c = ac(), n = Math.max(1, (c.sampleRate * dur) | 0);
    var buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function brownBuf(dur) {
    var c = ac(), n = Math.max(1, (c.sampleRate * dur) | 0);
    var buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    var i, last = 0;
    for (i = 0; i < n; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    return buf;
  }

  function noise(dur, peak, bpFreq, q, t0, dest, type) {
    var c = ac(); if (!c) return;
    var t = t0 != null ? t0 : c.currentTime;
    var src = c.createBufferSource();
    src.buffer = type === "brown" ? brownBuf(dur) : noiseBuf(dur);
    var f = c.createBiquadFilter();
    f.type = bpFreq < 0 ? "lowpass" : "bandpass";
    f.frequency.value = Math.abs(bpFreq) || 800;
    f.Q.value = q || 0.8;
    var g = c.createGain();
    env(g, t, 0.006, peak || 0.2, dur * 0.2, (peak || 0.2) * 0.35, dur * 0.7);
    src.connect(f); f.connect(g); g.connect(dest || sfxBus);
    src.start(t); src.stop(t + dur + 0.05);
  }

  // ---------- soundtrack ----------
  // 16-step bars at a lo-fi crawl; tension shortens the step and opens the filter.
  function stepLen() {
    var bpm = 68 + tension * 28; // 68 quiet, 96 on the last pulls
    return 60 / bpm / 4; // 16th
  }

  function kick(t, amt) {
    var c = ac();
    var o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(92, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    env(g, t, 0.004, 0.28 * amt, 0.05, 0.1 * amt, 0.18);
    o.connect(g); g.connect(musicBus);
    o.start(t); o.stop(t + 0.28);
    noise(0.05, 0.06 * amt, -180, 0.7, t, musicBus, "brown");
  }

  function hat(t, amt, open) {
    noise(open ? 0.09 : 0.035, (open ? 0.045 : 0.028) * amt, open ? 7000 : 9000, open ? 0.5 : 1.2, t, musicBus);
  }

  function bass(t, freq, dur, amt) {
    var c = ac();
    var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(280 + tension * 420, t);
    o.type = "sine";
    o2.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 0.5, t);
    env(g, t, 0.02, 0.32 * amt, dur * 0.3, 0.16 * amt, dur * 0.55);
    o.connect(g); o2.connect(g); g.connect(f); f.connect(musicBus);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  function pad(t, freqs, dur, amt) {
    var c = ac(), i;
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(360 + tension * 500, t);
    f.Q.value = 0.6;
    var g = c.createGain();
    env(g, t, 0.18, 0.07 * amt, dur * 0.3, 0.045 * amt, dur * 0.6);
    for (i = 0; i < freqs.length; i++) {
      var o = c.createOscillator(), o2 = c.createOscillator();
      o.type = "sawtooth"; o2.type = "sawtooth";
      o.frequency.setValueAtTime(freqs[i], t);
      o2.frequency.setValueAtTime(freqs[i] * 1.003, t);
      var gg = c.createGain(); gg.gain.value = 0.45;
      o.connect(g); o2.connect(gg); gg.connect(g);
      o.start(t); o2.start(t);
      o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
    }
    g.connect(f); f.connect(musicBus);
  }

  function lead(t, freq, dur, amt) {
    var c = ac();
    var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(900 + tension * 1400, t);
    o.type = "square";
    o2.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.005, t);
    var g2 = c.createGain(); g2.gain.value = 0.22;
    env(g, t, 0.012, 0.11 * amt, dur * 0.25, 0.05 * amt, dur * 0.65);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(f); f.connect(musicBus);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  // A quiet delayed "ghost" of the lead — basement echo, not a sample.
  function ghost(t, freq, dur, amt) {
    lead(t + 0.22, freq * 0.5, dur * 0.8, amt * 0.35);
  }

  // Lo-fi crackle bed (looping brown noise), started once.
  function startCrackle() {
    var c = ac(); if (!c) return;
    var src = c.createBufferSource();
    src.buffer = brownBuf(3.2);
    src.loop = true;
    var f = c.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.5;
    var g = c.createGain();
    g.gain.value = 0.025;
    src.connect(f); f.connect(g); g.connect(musicBus);
    src.start();
    drones.push(src, g);
  }

  // Slow sub drone that breathes; leans sharper when tension rises.
  function startDrone() {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    var lfo = c.createOscillator(), lg = c.createGain();
    o.type = "sine"; o2.type = "sine";
    o.frequency.value = ROOT;
    o2.frequency.value = ROOT * 1.498; // fifth, slightly detuned below
    lfo.type = "sine"; lfo.frequency.value = 0.13;
    lg.gain.value = 4;
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.value = 0.07;
    o.connect(g); o2.connect(g); g.connect(musicBus);
    o.start(); o2.start(); lfo.start();
    drones.push(o, o2, lfo, g);
    music._droneGain = g;
  }

  function scheduleStep(t, step, bar) {
    var amt = 0.75 + tension * 0.55;
    var s = step % 16;
    var evenBar = (bar % 2) === 0;

    // Kick
    if (s === 0 || s === 8) kick(t, amt);
    if (tension > 0.55 && (s === 6 || s === 14)) kick(t, amt * 0.55);

    // Hats — denser when the deadline looms
    if (s % 2 === 0) hat(t, amt, s % 8 === 6);
    if (tension > 0.4 && s % 2 === 1) hat(t, amt * 0.55, false);
    if (tension > 0.75 && s % 4 === 3) hat(t, amt * 0.7, true);

    // Bass line (two-bar): D, A, F, C / D, G, A, A
    var bassNotes = evenBar
      ? { 0: freqOf(0, -1), 4: freqOf(4, -1), 8: freqOf(2, -1), 12: freqOf(6, -1) }
      : { 0: freqOf(0, -1), 4: freqOf(5, -1), 8: freqOf(4, -1), 12: freqOf(4, -1) };
    if (bassNotes[s]) bass(t, bassNotes[s], stepLen() * 3.4, amt);

    // Pad stabs on bar starts
    if (s === 0) {
      var chords = evenBar
        ? [freqOf(0, 1), freqOf(2, 1), freqOf(4, 1)]
        : [freqOf(2, 1), freqOf(4, 1), freqOf(6, 1)];
      pad(t, chords, stepLen() * 14, amt);
    }

    // Sparse lead — Toasty motif: D–F–A–G, then a descending sigh
    var motifA = { 0: 0, 3: 2, 6: 4, 10: 5, 14: 3 };
    var motifB = { 2: 4, 5: 3, 8: 2, 11: 0, 13: 6 };
    var motif = (bar % 4 < 2) ? motifA : motifB;
    if (motif[s] != null) {
      var fq = freqOf(motif[s], 2);
      lead(t, fq, stepLen() * 2.4, amt * (tension > 0.5 ? 1.15 : 0.9));
      if (evenBar) ghost(t, fq, stepLen() * 2, amt);
    }

    // Tension color: a low tritone pulse (Ab against D) on the last pulls
    if (tension > 0.65 && (s === 0 || s === 8)) {
      osc("sawtooth", ROOT * Math.pow(2, 6 / 12), t, stepLen() * 2, 0.05 * tension, 0.03, musicBus, ROOT * Math.pow(2, 6 / 12) * 0.99);
    }
  }

  function tickMusic() {
    if (!ctx || !music.on || muted) return;
    var now = ctx.currentTime;
    // Look-ahead: schedule ~120ms ahead
    while (music.next < now + 0.12) {
      scheduleStep(music.next, music.step, music.bar);
      music.step++;
      if (music.step >= 16) { music.step = 0; music.bar++; }
      // Smooth tension toward the target between steps
      tension += (targetTension - tension) * 0.18;
      if (music._droneGain) {
        var dg = 0.07 + tension * 0.06;
        music._droneGain.gain.setTargetAtTime(dg, music.next, 0.25);
      }
      music.next += stepLen();
    }
  }

  function startMusic() {
    var c = ac(); if (!c || music.on) return;
    if (c.state === "suspended") c.resume();
    startCrackle();
    startDrone();
    music.on = true;
    music.step = 0;
    music.bar = 0;
    music.next = c.currentTime + 0.08;
    if (!music.timer) music.timer = setInterval(tickMusic, 25);
  }

  function stopMusic() {
    music.on = false;
    var c = ctx, t = c ? c.currentTime : 0, i;
    for (i = 0; i < drones.length; i++) {
      try {
        if (drones[i].gain) {
          drones[i].gain.cancelScheduledValues(t);
          drones[i].gain.setValueAtTime(drones[i].gain.value || 0.0001, t);
          drones[i].gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        } else if (drones[i].stop) drones[i].stop(t + 0.32);
      } catch (e) {}
    }
    drones = [];
    music._droneGain = null;
  }

  // ---------- SFX ----------
  function lever() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    // Pull whoosh
    noise(0.14, 0.28, 420, 0.6, t, sfxBus);
    osc("sawtooth", 180, t, 0.16, 0.16, 0.006, sfxBus, 62);
    // Clunk a beat later
    setTimeout(function () {
      var c2 = ac(); if (!c2 || muted) return;
      var t2 = c2.currentTime;
      osc("sine", 86, t2, 0.12, 0.34, 0.002, sfxBus, 48);
      noise(0.07, 0.28, 180, 0.8, t2, sfxBus, "brown");
      osc("triangle", 140, t2 + 0.03, 0.06, 0.12, 0.002, sfxBus, 90);
    }, 90);
  }

  function spinStart() {
    var c = ac(); if (!c || muted) return;
    stopWhir();
    var src = c.createBufferSource();
    src.buffer = brownBuf(1.4);
    src.loop = true;
    var f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 520;
    f.Q.value = 1.1;
    var g = c.createGain();
    g.gain.value = 0.0001;
    src.connect(f); f.connect(g); g.connect(sfxBus);
    var t = c.currentTime;
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.18);
    src.start(t);
    // A faint rising whir tone
    var o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, t);
    o.frequency.linearRampToValueAtTime(160, t + 1.4);
    var og = c.createGain(); og.gain.value = 0.04;
    o.connect(og); og.connect(sfxBus);
    o.start(t);
    whir = { src: src, osc: o, g: g, og: og, f: f };
    whirGain = g;
    whirFilter = f;
  }

  function stopWhir(quick) {
    if (!whir || !ctx) return;
    var t = ctx.currentTime, w = whir;
    try {
      w.g.gain.cancelScheduledValues(t);
      w.g.gain.setValueAtTime(Math.max(0.0001, w.g.gain.value), t);
      w.g.gain.exponentialRampToValueAtTime(0.0001, t + (quick ? 0.08 : 0.22));
      if (w.og) {
        w.og.gain.cancelScheduledValues(t);
        w.og.gain.setValueAtTime(Math.max(0.0001, w.og.gain.value), t);
        w.og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      }
      if (w.src) w.src.stop(t + 0.28);
      if (w.osc) w.osc.stop(t + 0.28);
    } catch (e) {}
    whir = whirGain = whirFilter = null;
  }

  function reelStop(col) {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    var p = 70 + (col || 0) * 9;
    osc("sine", p + 40, t, 0.09, 0.28, 0.002, sfxBus, p);
    noise(0.05, 0.2, 240 + (col || 0) * 30, 0.9, t, sfxBus, "brown");
    osc("triangle", 220 + (col || 0) * 18, t, 0.04, 0.08, 0.001, sfxBus);
    // Last reel: kill the whir
    if (col >= 4) stopWhir(false);
  }

  function smallJingle(t) {
    osc("sine", 740, t, 0.18, 0.2, 0.008, sfxBus);
    osc("sine", 988, t + 0.09, 0.22, 0.16, 0.01, sfxBus);
    osc("triangle", 1480, t + 0.16, 0.2, 0.08, 0.01, sfxBus);
  }
  function medJingle(t) {
    var notes = [587, 740, 880, 1175]; // D–F#–A–D, buttery
    var i;
    for (i = 0; i < notes.length; i++) {
      osc("triangle", notes[i], t + i * 0.09, 0.28, 0.16, 0.01, sfxBus);
      osc("sine", notes[i] * 2, t + i * 0.09 + 0.02, 0.18, 0.06, 0.012, sfxBus);
    }
  }
  function bigJingle(t) {
    var notes = [392, 494, 587, 740, 880, 1175, 1480];
    var i;
    for (i = 0; i < notes.length; i++) {
      osc("triangle", notes[i], t + i * 0.08, 0.4, 0.18, 0.01, sfxBus);
      osc("sine", notes[i] * 2.005, t + i * 0.08 + 0.03, 0.22, 0.07, 0.012, sfxBus);
    }
    // Golden shimmer tail
    osc("sine", 1760, t + 0.62, 0.5, 0.1, 0.02, sfxBus);
    osc("sine", 2349, t + 0.72, 0.45, 0.07, 0.03, sfxBus);
    noise(0.3, 0.06, 4000, 0.4, t + 0.1, sfxBus);
  }

  function win(pay) {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    // Toaster pop under every win
    noise(0.12, 0.28, 560, 0.55, t, sfxBus);
    osc("triangle", 140, t, 0.16, 0.22, 0.004, sfxBus, 50);
    if (pay >= 80) bigJingle(t + 0.06);
    else if (pay >= 40) medJingle(t + 0.05);
    else smallJingle(t + 0.04);
  }

  function coin() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    osc("sine", 1480, t, 0.05, 0.1, 0.002, sfxBus, 2100);
    osc("triangle", 2200, t, 0.04, 0.05, 0.002, sfxBus);
  }

  function burn() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime, i;
    // Sizzle
    noise(1.15, 0.28, 3200, 0.55, t, sfxBus);
    noise(1.0, 0.18, 900, 0.5, t, sfxBus, "brown");
    // Distorted low drone
    osc("sawtooth", 48, t, 1.15, 0.22, 0.04, sfxBus, 36);
    osc("square", 54, t, 1.0, 0.1, 0.05, sfxBus, 40);
    // Glitch chirps
    for (i = 0; i < 8; i++) {
      (function (k) {
        var tt = t + 0.07 + k * 0.12;
        osc("square", 1400 + (k % 3) * 700, tt, 0.06, 0.1, 0.002, sfxBus, 280);
        if (k % 2 === 0) noise(0.04, 0.1, 5000, 1.4, tt, sfxBus);
      })(i);
    }
  }

  function buy() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    osc("square", 440, t, 0.07, 0.12, 0.004, sfxBus);
    osc("square", 660, t + 0.06, 0.09, 0.1, 0.006, sfxBus);
    osc("sine", 880, t + 0.12, 0.14, 0.1, 0.01, sfxBus);
    noise(0.05, 0.08, 1800, 1, t, sfxBus);
  }

  function charm() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    osc("sine", 990, t, 0.1, 0.12, 0.006, sfxBus);
    osc("triangle", 1480, t + 0.05, 0.12, 0.1, 0.008, sfxBus);
    osc("sine", 1980, t + 0.1, 0.14, 0.07, 0.01, sfxBus);
  }

  function paid() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    var notes = [392, 494, 587, 784, 988, 1175];
    var i;
    noise(0.14, 0.2, 500, 0.5, t, sfxBus);
    for (i = 0; i < notes.length; i++) {
      osc("triangle", notes[i], t + i * 0.1, 0.42, 0.2, 0.012, sfxBus);
      osc("sine", notes[i] * 2, t + i * 0.1 + 0.03, 0.28, 0.08, 0.014, sfxBus);
    }
  }

  function gameOver() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    // Descending gloomy sighs, not a shriek — the basement keeps the crumbs.
    osc("sawtooth", 196, t, 0.7, 0.16, 0.04, sfxBus, 98);
    osc("triangle", 147, t + 0.22, 0.8, 0.14, 0.05, sfxBus, 73);
    osc("sine", 98, t + 0.45, 1.1, 0.18, 0.06, sfxBus, 49);
    noise(1.1, 0.14, 700, 0.5, t, sfxBus, "brown");
    osc("square", 220, t + 0.7, 0.35, 0.06, 0.02, sfxBus, 90);
  }

  function click() {
    noise(0.035, 0.12, 1400, 1.1);
    osc("square", 200, ac().currentTime, 0.05, 0.07, 0.002, sfxBus);
  }

  function deny() {
    osc("square", 140, ac().currentTime, 0.16, 0.12, 0.005, sfxBus, 90);
  }

  // ---------- v0.7 interactable SFX (procedural, original) ----------
  function peel() {
    var t = ac().currentTime;
    noise(0.26, 0.22, 3200, 0.6, t, sfxBus);          // tape rip
    noise(0.12, 0.14, 5200, 1.4, t + 0.12, sfxBus);
    osc("triangle", 900, t + 0.2, 0.12, 0.08, 0.004, sfxBus, 1500);
  }
  function smack() {
    var t = ac().currentTime;
    noise(0.12, 0.42, 160, 0.7, t, sfxBus, "brown");  // palm thump
    osc("sine", 72, t, 0.18, 0.4, 0.002, sfxBus, 40);
    osc("triangle", 430, t + 0.01, 0.42, 0.09, 0.002, sfxBus);   // sheet-metal ring
    osc("triangle", 655, t + 0.01, 0.36, 0.06, 0.002, sfxBus);
  }
  function foam() {
    var t = ac().currentTime;
    noise(0.75, 0.3, 2600, 0.5, t, sfxBus);           // hiss
    noise(0.5, 0.18, 900, 0.6, t + 0.05, sfxBus);
    osc("sine", 220, t, 0.3, 0.06, 0.02, sfxBus, 160);
  }
  function dialTick() {
    var t = ac().currentTime;
    noise(0.02, 0.18, 2600, 2, t, sfxBus);
    noise(0.02, 0.12, 2000, 2, t + 0.06, sfxBus);
    osc("square", 520, t, 0.03, 0.05, 0.001, sfxBus);
  }
  function hold(on) {
    var t = ac().currentTime;
    osc("square", on ? 440 : 330, t, 0.06, 0.08, 0.002, sfxBus);
    osc("square", on ? 660 : 247, t + 0.06, 0.07, 0.08, 0.002, sfxBus);
  }
  function trayCash(n) {
    var k, c = Math.min(10, 3 + ((n || 0) / 3) | 0);
    for (k = 0; k < c; k++) setTimeout(function () { if (!muted && ac()) coin(); }, k * 55);
    noise(0.3, 0.16, 1800, 0.7, ac().currentTime, sfxBus);   // crumbs sliding
  }
  function tvFlip(won) {
    var t = ac().currentTime, k;
    for (k = 0; k < 8; k++) osc("square", k % 2 ? 660 : 494, t + k * 0.09, 0.05, 0.05, 0.002, sfxBus);
    setTimeout(function () {
      if (muted || !ac()) return;
      var t2 = ac().currentTime;
      if (won) medJingle(t2);
      else { osc("sawtooth", 330, t2, 0.5, 0.12, 0.01, sfxBus, 90); noise(0.2, 0.1, 400, 0.6, t2, sfxBus); }
    }, 780);
  }
  function glint() {
    var t = ac().currentTime;
    [1046, 1318, 1568, 2093].forEach(function (f, i) { osc("sine", f, t + i * 0.06, 0.25, 0.08, 0.004, sfxBus); });
  }
  function chatter() {
    var t = ac().currentTime, k;
    for (k = 0; k < 4; k++) { noise(0.03, 0.16, 1500 + k * 200, 2.5, t + k * 0.07, sfxBus); osc("square", 180 + k * 30, t + k * 0.07, 0.03, 0.05, 0.001, sfxBus); }
  }

  function deadline() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    osc("triangle", 196, t, 0.32, 0.16, 0.02, sfxBus);
    osc("triangle", 247, t + 0.12, 0.38, 0.13, 0.03, sfxBus);
    osc("sine", 147, t + 0.28, 0.5, 0.12, 0.04, sfxBus);
  }

  function bank() {
    var c = ac(); if (!c || muted) return;
    var t = c.currentTime;
    osc("sine", 520, t, 0.12, 0.12, 0.006, sfxBus);
    osc("sine", 780, t + 0.08, 0.16, 0.11, 0.01, sfxBus);
  }

  // Soft fridge hum, only while the shop is open.
  var humNode = null, humGain = null;
  function hum(on) {
    var c = ac(); if (!c) return;
    if (!on) {
      if (humGain) {
        var t = c.currentTime;
        humGain.gain.cancelScheduledValues(t);
        humGain.gain.setValueAtTime(Math.max(0.0001, humGain.gain.value), t);
        humGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        if (humNode) try { humNode.stop(t + 0.35); } catch (e) {}
        humNode = humGain = null;
      }
      return;
    }
    if (muted || humNode) return;
    humNode = c.createOscillator();
    humNode.type = "sine";
    humNode.frequency.value = 58;
    var o2 = c.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = 117;
    humGain = c.createGain();
    humGain.gain.value = 0.0001;
    var t = c.currentTime;
    humGain.gain.exponentialRampToValueAtTime(0.04, t + 0.4);
    var g2 = c.createGain(); g2.gain.value = 0.015;
    humNode.connect(humGain); humGain.connect(sfxBus);
    o2.connect(g2); g2.connect(sfxBus);
    humNode.start(t); o2.start(t);
    humNode._buddy = o2;
  }

  PIT.audio = {
    resume: resume,
    muted: function () { return muted; },
    volume: function () { return muted ? 0 : volume; },
    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, v));
      if (volume <= 0.001) { muted = true; stopMusic(); stopWhir(true); hum(false); }
      else if (muted && volume > 0) { muted = false; if (started) startMusic(); }
      if (ctx) applyGain(ctx.currentTime);
      return volume;
    },
    toggleMute: function () {
      muted = !muted;
      if (ctx) applyGain(ctx.currentTime);
      if (muted) { stopMusic(); stopWhir(true); hum(false); }
      else if (started) startMusic();
      return muted;
    },
    // 0 = calm, 1 = last pulls of a deadline. Swells the loop.
    setTension: function (t) { targetTension = Math.max(0, Math.min(1, t)); },
    tension: function () { return tension; },
    started: function () { return started; },
    ctxState: function () { return ctx ? ctx.state : 'none'; },

    click: function () { if (!muted && ac()) click(); },
    lever: function () { if (!muted && ac()) lever(); },
    spinStart: function () { if (!muted && ac()) spinStart(); },
    reelStop: function (col) { if (!muted && ac()) reelStop(col == null ? 0 : col); },
    spinEnd: function () { stopWhir(false); },
    win: function (pay) { if (!muted && ac()) win(pay || 0); },
    // Back-compat with v0.4 call sites
    pop: function () { if (!muted && ac()) { noise(0.12, 0.28, 560, 0.55); osc("triangle", 140, ac().currentTime, 0.16, 0.22, 0.004, sfxBus, 50); } },
    ding: function (big) { if (!muted && ac()) { var t = ac().currentTime; if (big) medJingle(t); else smallJingle(t); } },
    coin: function () { if (!muted && ac()) coin(); },
    burn: function () { if (!muted && ac()) burn(); },
    buy: function () { if (!muted && ac()) buy(); },
    charm: function () { if (!muted && ac()) charm(); },
    paid: function () { if (!muted && ac()) paid(); },
    gameOver: function () { if (!muted && ac()) gameOver(); },
    deny: function () { if (!muted && ac()) deny(); },
    deadline: function () { if (!muted && ac()) deadline(); },
    bank: function () { if (!muted && ac()) bank(); },
    hum: hum,
    peel: function () { if (!muted && ac()) peel(); },
    smack: function () { if (!muted && ac()) smack(); },
    foam: function () { if (!muted && ac()) foam(); },
    dial: function () { if (!muted && ac()) dialTick(); },
    hold: function (on) { if (!muted && ac()) hold(on); },
    trayCash: function (n) { if (!muted && ac()) trayCash(n); },
    tvFlip: function (won) { if (!muted && ac()) tvFlip(won); },
    glint: function () { if (!muted && ac()) glint(); },
    chatter: function () { if (!muted && ac()) chatter(); }
  };
})();
