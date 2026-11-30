/*
 * Ambient environment particles: drifting spirit motes, spores and star glints.
 *
 * Two canvases inside .scene:
 *   data-particles="back"  – most particles, between the far layer and the stones
 *   data-particles="front" – a few large, soft bokeh motes above the fog
 * Depth (z, 0 = far .. 1 = near) sets each particle's size, brightness, speed
 * and how much it moves when you scroll or move the mouse, so nearer motes
 * slide past faster than distant ones.
 *
 * Cheap to run: pre-rendered glow sprites, additive blending, one rAF loop,
 * capped pixel ratio. Reduced motion draws a single still frame.
 */
(function () {
  "use strict";
  var SSP = window.SSP || {};
  var canvases = [].slice.call(document.querySelectorAll("canvas[data-particles]"));
  if (!canvases.length || !canvases[0].getContext) return;

  // Fantasy palette: spirit cyan, sea-glass teal, ember gold, faint violet
  var PALETTE = [
    { rgb: [130, 240, 255], w: 0.44 },
    { rgb: [100, 228, 214], w: 0.22 },
    { rgb: [255, 222, 150], w: 0.18 },
    { rgb: [196, 172, 255], w: 0.10 },
    { rgb: [236, 250, 255], w: 0.06 }
  ];

  var CONFIG = {
    back: { density: 120, min: 45, max: 150, z: [0, 0.75], glints: 0.12, dpr: 1.5 },
    front: { density: 9, min: 4, max: 12, z: [0.88, 1], glints: 0, dpr: 1 }
  };

  /* ---------------------------------------------------------------- sprites */
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  function glowSprite(c) {
    var s = 64, cv = document.createElement("canvas"); cv.width = cv.height = s;
    var g = cv.getContext("2d"), grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.14, rgba(c, 0.95));
    grd.addColorStop(0.4, rgba(c, 0.38));
    grd.addColorStop(1, rgba(c, 0));
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
    return cv;
  }

  function bokehSprite(c) {
    var s = 128, cv = document.createElement("canvas"); cv.width = cv.height = s;
    var g = cv.getContext("2d"), grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, rgba(c, 0.55));
    grd.addColorStop(0.55, rgba(c, 0.32));
    grd.addColorStop(0.8, rgba(c, 0.12));
    grd.addColorStop(1, rgba(c, 0));
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
    return cv;
  }

  function glintSprite(c) {
    var s = 96, h = s / 2, cv = document.createElement("canvas"); cv.width = cv.height = s;
    var g = cv.getContext("2d");
    g.drawImage(glowSprite(c), h - 16, h - 16, 32, 32);
    g.globalCompositeOperation = "lighter";
    [[1, 0], [0, 1]].forEach(function (d) { // four-point star flare
      var lg = g.createLinearGradient(h - d[0] * h, h - d[1] * h, h + d[0] * h, h + d[1] * h);
      lg.addColorStop(0, rgba(c, 0));
      lg.addColorStop(0.5, "rgba(255,255,255,0.9)");
      lg.addColorStop(1, rgba(c, 0));
      g.fillStyle = lg;
      if (d[0]) g.fillRect(0, h - 1, s, 2); else g.fillRect(h - 1, 0, 2, s);
    });
    return cv;
  }

  var sprites = PALETTE.map(function (p) {
    return { glow: glowSprite(p.rgb), bokeh: bokehSprite(p.rgb), glint: glintSprite(p.rgb), w: p.w };
  });
  function pickSprite() {
    var r = Math.random(), acc = 0;
    for (var i = 0; i < sprites.length; i++) { acc += sprites[i].w; if (r <= acc) return sprites[i]; }
    return sprites[0];
  }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------------------------------------------------------------- fields */
  function Field(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.kind = canvas.getAttribute("data-particles") === "front" ? "front" : "back";
    this.cfg = CONFIG[this.kind];
    this.particles = [];
    this.w = this.h = 0;
  }

  Field.prototype.resize = function () {
    var w = window.innerWidth, h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, this.cfg.dpr);
    var oldW = this.w || w, oldH = this.h || h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w; this.h = h;

    var c = this.cfg;
    var count = Math.round(Math.min(c.max, Math.max(c.min, (w * h) / (1920 * 1080) * c.density)));
    var ps = this.particles;
    ps.forEach(function (p) { p.x *= w / oldW; p.y *= h / oldH; }); // keep layout on resize
    while (ps.length < count) ps.push(this.spawn(true));
    ps.length = count;
  };

  Field.prototype.spawn = function (anywhere) {
    var c = this.cfg, z = rand(c.z[0], c.z[1]);
    var front = this.kind === "front";
    var glint = !front && z > 0.35 && Math.random() < c.glints;
    return {
      x: rand(0, this.w),
      y: anywhere ? rand(0, this.h) : this.h + 30,
      z: z,
      sprite: pickSprite(),
      glint: glint,
      // nearer = bigger, brighter, quicker
      size: front ? rand(34, 78) : glint ? 12 + z * 22 : 4 + z * z * 20,
      alpha: front ? rand(0.12, 0.24) : 0.35 + z * 0.6,
      vy: -(front ? rand(6, 14) : 3 + z * 16) * rand(0.7, 1.3),
      vx: rand(-3, 3) * (0.4 + z),
      sway: rand(6, 22) * (0.4 + z),
      swayF: rand(0.15, 0.5),
      tw: rand(0.5, 1.6),
      ph: rand(0, Math.PI * 2),
      ph2: rand(0, Math.PI * 2),
      scrollK: front ? 1.25 : 0.12 + z * 0.8,  // share of scroll movement
      pointerK: front ? 46 : 3 + z * 26        // px shift at full mouse offset
    };
  };

  Field.prototype.step = function (dt, scrollDelta) {
    var ps = this.particles, w = this.w, h = this.h, m = 60;
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      p.y += p.vy * dt - scrollDelta * p.scrollK;
      p.x += p.vx * dt;
      if (p.y < -m) { p.y += h + 2 * m; p.x = rand(0, w); }
      else if (p.y > h + m) { p.y -= h + 2 * m; p.x = rand(0, w); }
      if (p.x < -m) p.x += w + 2 * m; else if (p.x > w + m) p.x -= w + 2 * m;
    }
  };

  Field.prototype.draw = function (t) {
    var g = this.ctx, ps = this.particles, px = SSP.pointer ? SSP.pointer.x : 0, py = SSP.pointer ? SSP.pointer.y : 0;
    g.clearRect(0, 0, this.w, this.h);
    g.globalCompositeOperation = "lighter";
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      var twinkle = Math.sin(t * p.tw + p.ph2);
      var a = p.glint
        ? p.alpha * Math.pow(Math.max(0, twinkle), 3)          // brief star flashes
        : p.alpha * (0.55 + 0.45 * twinkle);
      if (a < 0.01) continue;
      var x = p.x + Math.sin(t * p.swayF + p.ph) * p.sway - px * p.pointerK;
      var y = p.y - py * p.pointerK * 0.4;
      var s = p.size;
      g.globalAlpha = a;
      if (this.kind === "front") g.drawImage(p.sprite.bokeh, x - s / 2, y - s / 2, s, s);
      else if (p.glint) {
        g.save(); g.translate(x, y); g.rotate(0.35 + p.ph * 0.1);
        g.drawImage(p.sprite.glint, -s / 2, -s / 2, s, s); g.restore();
      } else g.drawImage(p.sprite.glow, x - s / 2, y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  };

  /* ---------------------------------------------------------------- loop */
  var fields = canvases.map(function (c) { return new Field(c); });
  function resizeAll() { fields.forEach(function (f) { f.resize(); }); }
  resizeAll();

  var reduce = SSP.reducedMotion && SSP.reducedMotion();
  if (reduce) { fields.forEach(function (f) { f.draw(0); }); return; }

  var last = performance.now(), lastScroll = window.scrollY, raf = 0;
  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var sy = window.scrollY, d = sy - lastScroll; lastScroll = sy;
    var t = now / 1000;
    for (var i = 0; i < fields.length; i++) { fields[i].step(dt, d); fields[i].draw(t); }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeAll, 100);
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { last = performance.now(); lastScroll = window.scrollY; raf = requestAnimationFrame(tick); }
  });

  // Stop for users who switch reduced motion on while the page is open
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var onMq = function () { if (mq.matches) { cancelAnimationFrame(raf); raf = 0; } };
  if (mq.addEventListener) mq.addEventListener("change", onMq);
})();
