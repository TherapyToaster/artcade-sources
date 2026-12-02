// Toaster Pit v0.5 — EffectComposer + UnrealBloomPass + CRT / shake / burn glitch / bloom pulse.
// Official three r160.1 addons, vendored offline.
(function () {
  var composer, renderPass, bloomPass, crtPass, rendererRef;
  var quality = true, crtOn = true;
  var time = 0;
  var flash = { r: 1, g: 0.83, b: 0, a: 0 };
  var strobe = { on: false, r: 1, g: 0, b: 0.25, amt: 0, t: 0 };
  var shake = { amt: 0, x: 0, y: 0 };
  var glitch = { rgb: 0, redVig: 0, charred: 0 };
  var bloomPulse = 0, bloomBase = 0.40; // v0.6.3 glare trim (was 0.58)

  var CRT_VERT = [
    "varying vec2 vUv;",
    "void main(){",
    "  vUv = uv;",
    "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);",
    "}"
  ].join("\n");

  var CRT_FRAG = [
    "uniform sampler2D tDiffuse;",
    "uniform float time, enabled, grainAmt, vignette, ca, scan, bloomFlash;",
    "uniform vec2 resolution;",
    "uniform vec3 flashColor;",
    "uniform float flashAmt, strobeAmt;",
    "uniform vec3 strobeColor;",
    "uniform vec2 shake;",
    "uniform float rgbSplit, redVig, charred;",
    "varying vec2 vUv;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "void main(){",
    "  vec2 uv = vUv + shake;",
    "  vec2 c = uv - 0.5;",
    "  // subtle barrel (stronger when CRT is on)",
    "  float barrel = 0.038 * enabled;",
    "  uv = uv + c * dot(c,c) * barrel;",
    "  if(uv.x < -0.01 || uv.x > 1.01 || uv.y < -0.01 || uv.y > 1.01){",
    "    gl_FragColor = vec4(0.0,0.0,0.0,1.0); return;",
    "  }",
    "  uv = clamp(uv, 0.0, 1.0);",
    "  // chromatic aberration — extra RGB-split for Burns and big flashes",
    "  float caAmt = (0.0007 + ca * 0.0024 + flashAmt * 0.002 + rgbSplit * 0.012) * (0.45 + 0.55 * enabled);",
    "  vec2 dir = c * caAmt;",
    "  // burn glitch: occasional horizontal slice offset",
    "  float slice = step(0.92, hash(vec2(floor(uv.y * 48.0), floor(time * 17.0)))) * rgbSplit;",
    "  uv.x = clamp(uv.x + slice * 0.035, 0.0, 1.0);",
    "  float r = texture2D(tDiffuse, uv + dir).r;",
    "  float g = texture2D(tDiffuse, uv).g;",
    "  float b = texture2D(tDiffuse, uv - dir).b;",
    "  vec3 col = vec3(r,g,b);",
    "  // scanlines",
    "  float sl = sin((uv.y + time * 0.01) * resolution.y * 1.15) * 0.5 + 0.5;",
    "  col *= 1.0 - sl * 0.06 * scan * enabled;",
    "  // faint phosphor mask",
    "  float mask = 0.92 + 0.08 * sin(uv.x * resolution.x * 2.094);",
    "  col *= mix(1.0, mask, 0.35 * enabled);",
    "  // film grain",
    "  float n = hash(uv * resolution + vec2(time * 47.0, time * 19.0));",
    "  col += (n - 0.5) * grainAmt;",
    "  // vignette + burn red edge + charred-edge flicker",
    "  float vig = 1.0 - dot(c,c) * vignette;",
    "  col *= clamp(vig, 0.25, 1.0);",
    "  float edge = smoothstep(0.28, 0.85, dot(c,c));",
    "  float flicker = 0.7 + 0.3 * hash(vec2(time * 22.0, 3.1));",
    "  col = mix(col, col * vec3(1.15, 0.12, 0.14), edge * redVig * 0.85);",
    "  col *= 1.0 - edge * charred * flicker * 0.65;",
    "  // screen flash (big wins) and burn strobe",
    "  col += flashColor * flashAmt;",
    "  col = mix(col, strobeColor, strobeAmt * (0.10 + 0.28 * step(0.5, fract(time * 8.0))));",
    "  // slight warm lift so the basement doesn't go muddy",
    "  col *= 1.03;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function makeCrtMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        time: { value: 0 },
        enabled: { value: 1 },
        grainAmt: { value: 0.032 },
        vignette: { value: 0.62 },
        ca: { value: 0.22 },
        scan: { value: 1 },
        resolution: { value: new THREE.Vector2(1280, 720) },
        flashColor: { value: new THREE.Color(1, 0.83, 0) },
        flashAmt: { value: 0 },
        strobeAmt: { value: 0 },
        strobeColor: { value: new THREE.Color(1, 0, 0.25) },
        shake: { value: new THREE.Vector2(0, 0) },
        rgbSplit: { value: 0 },
        redVig: { value: 0 },
        charred: { value: 0 }
      },
      vertexShader: CRT_VERT,
      fragmentShader: CRT_FRAG,
      depthTest: false,
      depthWrite: false
    });
  }

  PIT.Post = {
    init: function (renderer, scene, camera) {
      rendererRef = renderer;
      var w = Math.max(2, renderer.domElement.width || 1280);
      var h = Math.max(2, renderer.domElement.height || 720);

      // Unsigned byte + sRGB: reliable in headless Chrome and on laptops.
      var rt = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        type: THREE.UnsignedByteType,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false,
        colorSpace: THREE.SRGBColorSpace
      });
      composer = new THREE.EffectComposer(renderer, rt);
      composer.setPixelRatio(1);
      composer.setSize(w, h);

      renderPass = new THREE.RenderPass(scene, camera);
      composer.addPass(renderPass);

      bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.40, 0.48, 0.76); // v0.6.3: was 0.58 / 0.62 / 0.68
      bloomPass.timestamp = 0;
      composer.addPass(bloomPass);

      crtPass = new THREE.ShaderPass(makeCrtMaterial());
      crtPass.renderToScreen = true;
      composer.addPass(crtPass);

      PIT.Post.resize(w, h);
    },

    resize: function (w, h) {
      if (!composer) return;
      composer.setSize(w, h);
      if (bloomPass && bloomPass.setSize) bloomPass.setSize(w, h);
      if (crtPass) crtPass.uniforms.resolution.value.set(w, h);
    },

    setQuality: function (q) {
      quality = !!q;
      if (bloomPass) bloomPass.enabled = quality;
      if (crtPass) {
        crtPass.uniforms.grainAmt.value = quality ? 0.032 : 0.02;
        crtPass.uniforms.scan.value = quality ? 1 : 0.55;
        crtPass.uniforms.ca.value = quality ? 0.22 : 0.1;
      }
    },
    quality: function () { return quality; },

    setCrt: function (on) {
      crtOn = !!on;
      if (crtPass) crtPass.uniforms.enabled.value = crtOn ? 1 : 0;
    },
    crtOn: function () { return crtOn; },

    setFlash: function (color, amt) {
      if (!crtPass) return;
      if (color != null) crtPass.uniforms.flashColor.value.set(color);
      flash.a = Math.max(flash.a, amt == null ? 0.25 : amt);
    },

    setStrobe: function (on, color) {
      strobe.on = !!on;
      strobe.t = on ? 0.85 : 0;
      if (color != null && crtPass) crtPass.uniforms.strobeColor.value.set(color);
    },

    // Screen shake via UV offset — never moves the camera.
    setShake: function (amt) {
      shake.amt = Math.max(shake.amt, amt == null ? 0.12 : amt);
    },
    setRgbSplit: function (amt) { glitch.rgb = Math.max(glitch.rgb, amt == null ? 0.8 : amt); },
    setRedVig: function (amt) { glitch.redVig = Math.max(glitch.redVig, amt == null ? 0.85 : amt); },
    setCharred: function (amt) { glitch.charred = Math.max(glitch.charred, amt == null ? 0.7 : amt); },
    pulseBloom: function (amt) { bloomPulse = Math.max(bloomPulse, amt == null ? 0.3 : amt); },

    render: function (dt) {
      if (!composer) return;
      time += dt;
      flash.a = Math.max(0, flash.a - dt * 2.4);
      if (strobe.on) {
        strobe.t -= dt;
        if (strobe.t <= 0) strobe.on = false;
      }
      // Shake decays; a fresh random offset each frame.
      shake.amt = Math.max(0, shake.amt - dt * 1.85);
      if (shake.amt > 0.002) {
        shake.x = (Math.random() - 0.5) * 2 * shake.amt * 0.028;
        shake.y = (Math.random() - 0.5) * 2 * shake.amt * 0.022;
      } else { shake.x = shake.y = 0; }
      glitch.rgb = Math.max(0, glitch.rgb - dt * 1.1);
      glitch.redVig = Math.max(0, glitch.redVig - dt * 0.55);
      glitch.charred = Math.max(0, glitch.charred - dt * 0.7);
      bloomPulse = Math.max(0, bloomPulse - dt * 1.6);
      if (bloomPass) bloomPass.strength = bloomBase + bloomPulse * 0.6;
      if (crtPass) {
        crtPass.uniforms.time.value = time;
        crtPass.uniforms.flashAmt.value = flash.a;
        crtPass.uniforms.strobeAmt.value = strobe.on ? Math.min(1, strobe.t * 1.4) : 0;
        crtPass.uniforms.shake.value.set(shake.x, shake.y);
        crtPass.uniforms.rgbSplit.value = glitch.rgb;
        crtPass.uniforms.redVig.value = glitch.redVig;
        crtPass.uniforms.charred.value = glitch.charred;
      }
      composer.render();
    },

    // For tests / tuning
    bloom: function () { return bloomPass; },
    composer: function () { return composer; }
  };
})();
