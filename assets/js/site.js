/*
 * Shared behaviour for every page:
 * header/navigation, mobile menu, footer, contact links, parallax and
 * small helpers (reduced motion, run-once-in-view).
 * Plain script (no modules) so pages also work when opened from disk.
 */
(function () {
  "use strict";

  var body = document.body;
  var ROOT = body.getAttribute("data-root") || "";
  var PAGE = body.getAttribute("data-nav") || body.getAttribute("data-page") || "";
  var CONFIG = window.SITE_CONFIG || {};
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  var NAV = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "games", label: "Games", href: "games/index.html" },
    { id: "animations", label: "Animations", href: "animations/index.html" },
    { id: "creative-work", label: "Creative Work", href: "creative-work/index.html" },
    { id: "ui", label: "UI", href: "ui/index.html" },
    { id: "process", label: "Process", href: "process/index.html" },
    { id: "about", label: "About", href: "about/index.html" }
  ];

  var SSP = (window.SSP = {
    root: ROOT,
    url: function (path) { return ROOT + path; },
    reducedMotion: function () { return reducedMotionQuery.matches; },
    contactHref: function () {
      return CONFIG.email ? "mailto:" + CONFIG.email : ROOT + "contact/index.html";
    },
    /* Run cb once when el first enters the viewport. */
    onceInView: function (el, cb, options) {
      if (!("IntersectionObserver" in window)) { cb(el); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { io.unobserve(entry.target); cb(entry.target); }
        });
      }, options || { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
      io.observe(el);
    }
  });

  /* ---------------------------------------------------------------- header */
  function icon(name) {
    if (name === "mail") {
      return '<svg class="btn__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.8 6.5L12 13l8.2-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    }
    return "";
  }

  function renderHeader() {
    var header = document.getElementById("site-header");
    if (!header) return;
    var links = NAV.map(function (item) {
      var current = item.id === PAGE;
      return '<li><a class="nav__link' + (current ? " is-current" : "") + '" href="' + ROOT + item.href + '"' +
        (current ? ' aria-current="page"' : "") + ">" + item.label + "</a></li>";
    }).join("");

    header.innerHTML =
      '<div class="site-header__bar">' +
        '<a class="logo" href="' + ROOT + 'index.html" aria-label="Sumit S P — home">' +
          '<img class="logo__mark" src="' + ROOT + 'assets/img/ui/logo-mark.webp" alt="" width="62" height="48">' +
          '<span class="logo__text">SUMIT S P</span>' +
        "</a>" +
        '<nav class="nav" aria-label="Main">' +
          '<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-panel">' +
            '<span class="visually-hidden">Menu</span><span class="nav__toggle-bars" aria-hidden="true"></span>' +
          "</button>" +
          '<div class="nav__panel" id="nav-panel">' +
            '<ul class="nav__list">' + links + "</ul>" +
            '<a class="btn btn--nav' + (PAGE === "contact" ? " is-current" : "") + '" data-contact href="' + ROOT + 'contact/index.html">' +
              icon("mail") + "<span>Contact</span></a>" +
          "</div>" +
        "</nav>" +
      "</div>";

    setupMobileMenu(header);
  }

  function setupMobileMenu(header) {
    var toggle = header.querySelector(".nav__toggle");
    var panel = header.querySelector(".nav__panel");
    var mq = window.matchMedia("(max-width: 899px)");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      header.classList.toggle("is-menu-open", open);
      body.classList.toggle("no-scroll", open);
      if (open) {
        var first = panel.querySelector("a");
        if (first) first.focus();
      }
    }
    function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }

    toggle.addEventListener("click", function () { setOpen(!isOpen()); });

    panel.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", function (e) {
      if (isOpen() && !header.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) { setOpen(false); toggle.focus(); }
      // keep focus inside the open menu
      if (e.key === "Tab" && isOpen()) {
        var items = [toggle].concat([].slice.call(panel.querySelectorAll("a")));
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var onChange = function () { if (!mq.matches && isOpen()) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else mq.addListener(onChange);

    // Shadow under the bar once the page scrolls
    var scrolled = false;
    window.addEventListener("scroll", function () {
      var s = window.scrollY > 8;
      if (s !== scrolled) { scrolled = s; header.classList.toggle("is-scrolled", s); }
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- footer */
  function renderFooter() {
    var footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML = '<p>© ' + new Date().getFullYear() + " Sumit S P. All rights reserved.</p>";
  }

  /* ---------------------------------------------------------------- contact */
  function wireContactLinks() {
    var href = SSP.contactHref();
    document.querySelectorAll("[data-contact]").forEach(function (a) { a.setAttribute("href", href); });
  }

  /* ---------------------------------------------------------------- parallax
   * Layers sit in an absolutely positioned .scene that spans the whole page.
   * data-parallax = how much slower than the page the layer moves (0 = none);
   *                 far layers use bigger values so they drift more.
   * data-anchor   = "top": matches the design at the top of the page,
   *                 "bottom": matches it at the bottom (no gaps either way).
   * data-pointer  = px the layer shifts with the mouse on desktop (depth cue).
   * Only transforms are written, at most once per animation frame.
   */
  SSP.pointer = { x: 0, y: 0 }; // eased -1..1, also read by particles.js

  function setupParallax() {
    var layers = [].slice.call(document.querySelectorAll("[data-parallax], [data-pan]")).map(function (el) {
      return {
        el: el,
        k: parseFloat(el.getAttribute("data-parallax")) || 0,
        bottom: el.getAttribute("data-anchor") === "bottom",
        p: parseFloat(el.getAttribute("data-pointer")) || 0,
        // data-pan: viewport-fixed layer that pans through its artwork as the
        // page scrolls (used on long pages so the art isn't stretched)
        pan: parseFloat(el.getAttribute("data-pan")) || 0,
        frame: el.querySelector(".scene__frame"),
        range: 0
      };
    });
    if (!layers.length) return;
    var mobile = window.matchMedia("(max-width: 699px)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
    var maxScroll = 0, frame = 0, enabled = false;
    var target = { x: 0, y: 0 }, cur = SSP.pointer;

    function measure() {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      layers.forEach(function (L) {
        if (L.pan && L.frame) L.range = Math.max(0, L.frame.offsetHeight - L.el.offsetHeight);
      });
    }
    function update() {
      frame = 0;
      var y = Math.min(Math.max(window.scrollY, 0), maxScroll);
      var f = mobile.matches ? 0.5 : 1; // gentler on phones
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        var k = L.k * f;
        var oy = L.pan ? -(maxScroll ? y / maxScroll : 0) * L.range * L.pan
          : L.bottom ? -(maxScroll - y) * k : y * k;
        var px = -cur.x * L.p, py = -cur.y * L.p * 0.3;
        L.el.style.transform = "translate3d(" + px.toFixed(1) + "px," + (oy + py).toFixed(1) + "px,0)";
      }
      // keep easing until the pointer offset settles
      if (Math.abs(target.x - cur.x) > 0.001 || Math.abs(target.y - cur.y) > 0.001) request();
    }
    function request() { if (!frame) frame = requestAnimationFrame(update); }

    function onPointer(e) {
      if (!finePointer.matches) return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      request();
    }
    function onLeave() { target.x = 0; target.y = 0; request(); }

    function setEnabled() {
      var on = !SSP.reducedMotion();
      if (on === enabled) { measure(); request(); return; }
      enabled = on;
      if (on) {
        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        measure(); request();
      } else {
        window.removeEventListener("scroll", request);
        window.removeEventListener("pointermove", onPointer);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        target.x = target.y = cur.x = cur.y = 0;
        layers.forEach(function (L) { L.el.style.transform = ""; });
      }
    }

    window.addEventListener("resize", function () { measure(); request(); }, { passive: true });
    window.addEventListener("load", function () { measure(); request(); });
    if (reducedMotionQuery.addEventListener) reducedMotionQuery.addEventListener("change", setEnabled);
    if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); request(); }).observe(document.body);
    setEnabled();
  }

  renderHeader();
  renderFooter();
  wireContactLinks();
  setupParallax();
})();
