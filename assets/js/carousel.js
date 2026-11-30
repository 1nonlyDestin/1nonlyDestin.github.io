/*
 * Featured projects carousel.
 * - Cards per view come from the CSS custom property --per-view (3 / 2 / 1).
 * - Seamless loop using cloned cards at both ends.
 * - Arrow buttons, swipe (pointer events), keyboard arrows when focused.
 * - Optional slow autoplay (SITE_CONFIG.carouselAutoplayMs), paused on
 *   interaction and disabled for reduced motion.
 */
(function () {
  "use strict";
  var SSP = window.SSP;

  function cardHTML(p, root, clone) {
    var t = clone ? ' tabindex="-1"' : "";
    return '<li class="carousel__slide"' + (clone ? ' aria-hidden="true" data-clone' : "") + ">" +
      '<a class="project-card" href="' + (p.playDirect && p.playUrl ? p.playUrl + '" target="_blank" rel="noopener' : root + "games/project.html?id=" + encodeURIComponent(p.slug)) + '"' + t + ">" +
        '<span class="project-card__thumb">' +
          '<img src="' + root + p.thumbSmall + '" srcset="' + root + p.thumbSmall + " 480w, " + root + p.thumb + ' 800w"' +
          ' sizes="(min-width: 1100px) 22vw, (min-width: 700px) 40vw, 80vw" width="800" height="561" loading="lazy" decoding="async" alt="' +
          (clone ? "" : p.title + " key art") + '">' +
        "</span>" +
        '<span class="project-card__body">' +
          '<span class="project-card__title">' + p.title + "</span>" +
          '<span class="project-card__desc">' + p.description + "</span>" +
          '<span class="badges">' + [p.platform, p.status].filter(Boolean).map(function (b) { return '<span class="badge">' + b + "</span>"; }).join("") + "</span>" +
        "</span>" +
      "</a></li>";
  }

  function Carousel(root, projects) {
    this.root = root;
    this.viewport = root.querySelector(".carousel__viewport");
    this.track = root.querySelector(".carousel__track");
    this.status = root.querySelector("[data-carousel-status]");
    this.projects = projects;
    this.index = 0;        // logical index of the first visible card
    this.perView = 0;
    this.animating = false;
    this.build();
    this.bind();
  }

  Carousel.prototype.readPerView = function () {
    var v = parseInt(getComputedStyle(this.root).getPropertyValue("--per-view"), 10);
    return Math.max(1, Math.min(v || 1, this.projects.length));
  };

  Carousel.prototype.build = function () {
    var n = this.projects.length, root = SSP.root;
    this.perView = this.readPerView();
    this.loop = n > 1;
    var clones = this.loop ? n : 0; // one full set each side keeps any per-view seamless
    var html = "", i;
    for (i = n - clones; i < n; i++) html += cardHTML(this.projects[i], root, true);
    for (i = 0; i < n; i++) html += cardHTML(this.projects[i], root, false);
    for (i = 0; i < clones; i++) html += cardHTML(this.projects[i], root, true);
    this.track.innerHTML = html;
    this.offset = clones;
    this.root.classList.toggle("is-static", n <= this.perView && !this.loop);
    this.go(this.index, false);
  };

  Carousel.prototype.step = function () {
    var slides = this.track.children;
    if (slides.length < 2) return slides[0] ? slides[0].getBoundingClientRect().width : 0;
    return slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
  };

  Carousel.prototype.go = function (index, animate) {
    var self = this, n = this.projects.length;
    var smooth = animate !== false && !SSP.reducedMotion();
    this.track.style.transition = smooth ? "" : "none";
    this.index = index;
    var x = -(index + this.offset) * this.step();
    this.track.style.transform = "translate3d(" + x + "px,0,0)";
    if (!smooth) { void this.track.offsetWidth; this.track.style.transition = ""; this.normalize(); }
    else {
      this.animating = true;
      clearTimeout(this.safety); // in case transitionend never fires
      this.safety = setTimeout(function () { if (self.animating) self.normalize(); }, 900);
    }
    if (this.status) {
      var real = ((index % n) + n) % n;
      this.status.textContent = "Showing " + this.projects[real].title + ", project " + (real + 1) + " of " + n;
    }
  };

  /* After moving into the cloned area, jump back to the matching real card. */
  Carousel.prototype.normalize = function () {
    var n = this.projects.length;
    this.animating = false;
    if (!this.loop) return;
    if (this.index < 0 || this.index >= n) {
      this.go(((this.index % n) + n) % n, false);
    }
    this.updateTabStops();
  };

  /* Only fully visible real cards are keyboard focusable. */
  Carousel.prototype.updateTabStops = function () {
    var slides = this.track.children, start = this.index + this.offset;
    for (var i = 0; i < slides.length; i++) {
      var visible = i >= start && i < start + this.perView;
      var link = slides[i].querySelector("a");
      if (slides[i].hasAttribute("data-clone")) continue;
      link.tabIndex = visible ? 0 : -1;
      slides[i].setAttribute("aria-hidden", visible ? "false" : "true");
    }
  };

  Carousel.prototype.next = function () { if (!this.animating) this.go(this.index + 1); };
  Carousel.prototype.prev = function () { if (!this.animating) this.go(this.index - 1); };

  Carousel.prototype.bind = function () {
    var self = this;
    this.root.querySelector(".carousel__arrow--prev").addEventListener("click", function () { self.pause(); self.prev(); });
    this.root.querySelector(".carousel__arrow--next").addEventListener("click", function () { self.pause(); self.next(); });
    this.track.addEventListener("transitionend", function (e) { if (e.target === self.track) self.normalize(); });

    this.viewport.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); self.pause(); self.next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); self.pause(); self.prev(); }
    });

    // Swipe / drag
    var startX = 0, startY = 0, dx = 0, dragging = false, baseX = 0, id = null, moved = false;
    this.viewport.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (self.animating) return;
      dragging = true; moved = false; id = e.pointerId;
      startX = e.clientX; startY = e.clientY; dx = 0;
      baseX = -(self.index + self.offset) * self.step();
      self.pause();
    });
    this.viewport.addEventListener("pointermove", function (e) {
      if (!dragging || e.pointerId !== id) return;
      dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        moved = true;
        self.viewport.setPointerCapture(id);
        self.track.style.transition = "none";
      }
      if (moved) self.track.style.transform = "translate3d(" + (baseX + dx) + "px,0,0)";
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      self.track.style.transition = "";
      var threshold = Math.min(80, self.step() * 0.2);
      if (dx < -threshold) self.go(self.index + 1);
      else if (dx > threshold) self.go(self.index - 1);
      else self.go(self.index);
    }
    this.viewport.addEventListener("pointerup", end);
    this.viewport.addEventListener("pointercancel", end);
    // Don't follow a card link at the end of a drag
    this.viewport.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); moved = false; }
    }, true);

    // Rebuild when the number of cards per view changes
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (self.readPerView() !== self.perView) self.build();
        else self.go(self.index, false);
      }, 120);
    });

    // Optional autoplay
    var ms = (window.SITE_CONFIG || {}).carouselAutoplayMs;
    if (ms && !SSP.reducedMotion()) {
      this.autoplayMs = Math.max(ms, 5000);
      ["mouseenter", "focusin", "touchstart"].forEach(function (ev) {
        self.root.addEventListener(ev, function () { self.pause(); }, { passive: true });
      });
      this.root.addEventListener("mouseleave", function () { self.resume(); });
      this.resume();
    }
  };

  Carousel.prototype.pause = function () { clearInterval(this.timer); this.timer = null; };
  Carousel.prototype.resume = function () {
    var self = this;
    if (!this.autoplayMs || this.timer) return;
    this.timer = setInterval(function () { if (!document.hidden) self.next(); }, this.autoplayMs);
  };

  SSP.Carousel = Carousel;
})();
