/*
 * Sprite-sheet icon animation.
 *
 * Markup:
 *   <span class="icon-anim" data-sprite="sheet.webp" style="--frame:180">
 *     <img class="icon-anim__static" src="icon.webp" alt="">
 *   </span>
 *
 * Sheets are 4 columns x 3 rows = 12 frames, read left-to-right, top-to-bottom
 * (verified against the supplied files: 1448x1086, 362px square frames).
 * Playback is eased and cross-fades between neighbouring frames for smoothness.
 * The last frame is the idle pose. The static icon is shown until the sheet
 * has loaded, when JavaScript is off, and for reduced-motion users.
 *
 * Elements with data-motion="..." (no sheet supplied yet) get a CSS class
 * that plays a short keyframe animation on the static icon instead.
 */
(function () {
  "use strict";
  var SSP = window.SSP;
  var COLS = 4, ROWS = 3, FRAMES = 12;
  var DEFAULT_MS = 1300;   // per-icon override: data-duration="1700"

  function setFrame(layer, i) {
    var col = i % COLS, row = Math.floor(i / COLS);
    layer.style.backgroundPosition = (col * 100 / (COLS - 1)) + "% " + (row * 100 / (ROWS - 1)) + "%";
  }
  function easeInOutSine(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }

  function IconAnim(el) {
    this.el = el;
    this.src = el.getAttribute("data-sprite");
    this.motion = el.getAttribute("data-motion");
    this.ms = parseInt(el.getAttribute("data-duration"), 10) || DEFAULT_MS;
    this.loaded = false;
    this.playing = false;
    this.pendingPlay = false;
    this.a = this.b = null;
    var self = this;

    var replay = function () { self.play(); };
    el.addEventListener("mouseenter", replay);
    el.addEventListener("focus", replay);
    el.addEventListener("click", replay); // touch devices: tap replays
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); self.play(); }
    });

    if (this.src && !SSP.reducedMotion()) {
      // Load the sheet only when the icon gets close to the viewport.
      SSP.onceInView(el, function () { self.load(); }, { rootMargin: "300px 0px" });
    }
  }

  IconAnim.prototype.load = function () {
    var self = this;
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      // Two stacked frame layers: the current frame plus the next one fading
      // in on top, so the 12 drawn frames blend into continuous motion.
      var s = document.createElement("span");
      s.className = "icon-anim__sprite";
      s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<span class="icon-anim__frame"></span><span class="icon-anim__frame"></span>';
      self.a = s.children[0]; self.b = s.children[1];
      self.a.style.backgroundImage = self.b.style.backgroundImage = "url('" + self.src + "')";
      self.el.appendChild(s);
      self.loaded = true;
      self.render(self.pendingPlay ? 0 : FRAMES - 1);
      self.el.classList.add("has-sprite");
      if (self.pendingPlay) { self.pendingPlay = false; self.play(); }
    };
    img.onerror = function () { self.pendingPlay = false; }; // keep the static icon
    img.src = this.src;
  };

  /* p is a fractional frame position, 0 .. FRAMES - 1 */
  IconAnim.prototype.render = function (p) {
    var i = Math.min(FRAMES - 1, Math.floor(p)), f = p - i;
    setFrame(this.a, i);
    if (i < FRAMES - 1 && f > 0.001) {
      setFrame(this.b, i + 1);
      this.b.style.opacity = f.toFixed(3);
    } else {
      this.b.style.opacity = "0";
    }
  };

  /* Returns the animation duration in ms (used to sequence icons). */
  IconAnim.prototype.duration = function () {
    return this.src ? this.ms : 800;
  };

  IconAnim.prototype.prime = function () {
    // Called before an intro: show the first frame so it can draw itself in.
    if (this.loaded) this.render(0);
    else this.pendingPlay = true;
    this.el.classList.add("is-primed");
  };

  IconAnim.prototype.play = function () {
    if (SSP.reducedMotion() || this.playing) return;
    var self = this;
    this.el.classList.remove("is-primed");

    if (!this.src) {
      if (!this.motion) return;
      this.playing = true;
      this.el.classList.remove("is-playing");
      void this.el.offsetWidth; // restart CSS animation
      this.el.classList.add("is-playing");
      setTimeout(function () { self.el.classList.remove("is-playing"); self.playing = false; }, this.duration());
      return;
    }
    if (!this.loaded) { this.pendingPlay = true; return; }

    this.playing = true;
    var start = null, ms = this.ms;
    function step(t) {
      if (start === null) start = t;
      var x = Math.min(1, (t - start) / ms);
      self.render(easeInOutSine(x) * (FRAMES - 1));
      if (x < 1) requestAnimationFrame(step);
      else self.playing = false; // rests on the final idle frame
    }
    requestAnimationFrame(step);
  };

  /*
   * Play a group of icons once when the group enters the viewport.
   * stagger: ms between starts; "sequence" waits for each icon to finish.
   */
  function introGroup(container, stagger) {
    var items = [].slice.call(container.querySelectorAll(".icon-anim")).map(function (el) {
      return el._iconAnim || (el._iconAnim = new IconAnim(el));
    });
    if (SSP.reducedMotion()) return items;
    SSP.onceInView(container, function () {
      var delay = 0;
      items.forEach(function (item) {
        item.prime();
        setTimeout(function () { item.play(); }, delay);
        delay += stagger === "sequence" ? Math.round(item.duration() * 0.55) : stagger;
      });
    });
    return items;
  }

  window.SSP.icons = { IconAnim: IconAnim, introGroup: introGroup };
})();
