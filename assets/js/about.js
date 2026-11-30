/*
 * About page. Content lives in about-data.js; this file builds the page and
 * adds the light interactions:
 * - sections and timeline chapters ease in as they reach the screen,
 * - the journey line fills as you scroll and each chapter's dot lights up,
 * - the portrait drifts slightly slower than the page (parallax),
 * - animated previews play only near the screen,
 * - capability icons play their sprite animation once, then on hover/tap.
 * Everything is static for reduced-motion users.
 */
(function () {
  "use strict";
  var SSP = window.SSP;
  var D = window.ABOUT;
  var root = document.getElementById("about");
  if (!D || !root) return;
  var reduce = SSP.reducedMotion();

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function title(text, id, sub) {
    return '<header class="about-head reveal">' +
      '<h2 class="about-title" id="' + id + '">' +
        '<img class="about-title__swoosh" src="' + SSP.url("assets/img/ui/swoosh-left.webp") + '" alt="" width="188" height="95" loading="lazy">' +
        "<span>" + esc(text) + "</span>" +
        '<img class="about-title__swoosh" src="' + SSP.url("assets/img/ui/swoosh-right.webp") + '" alt="" width="181" height="95" loading="lazy">' +
      "</h2>" +
      (sub ? '<p class="about-sub">' + esc(sub) + "</p>" : "") +
      "</header>";
  }

  /* ---------------------------------------------------------------- 1. who I am */
  var I = D.intro;
  var intro =
    '<section class="about-intro" aria-labelledby="about-h1">' +
      '<div class="about-intro__text">' +
        '<p class="about-eyebrow reveal">' + esc(I.eyebrow) + "</p>" +
        '<h1 class="about-intro__title reveal" id="about-h1">' + esc(I.title) + "</h1>" +
        '<p class="about-intro__lead reveal">' + esc(I.lead) + "</p>" +
        I.body.map(function (p, i) {
          return '<p class="about-intro__body reveal' + (i === I.body.length - 1 ? " about-intro__body--em" : "") + '">' + esc(p) + "</p>";
        }).join("") +
        '<ul class="about-facts reveal">' + I.facts.map(function (f) {
          return '<li><span class="about-facts__value">' + esc(f.value) + '</span><span class="about-facts__label">' + esc(f.label) + "</span></li>";
        }).join("") + "</ul>" +
      "</div>" +
      '<div class="about-intro__portrait reveal"><div class="about-intro__drift" data-depth="1">' +
        '<img src="' + SSP.url("assets/img/portrait/portrait-640.webp") + '" srcset="' + SSP.url("assets/img/portrait/portrait-640.webp") + " 640w, " + SSP.url("assets/img/portrait/portrait.webp") +
        ' 1030w" sizes="(min-width: 900px) 42vw, 80vw" width="1030" height="1066" alt="Portrait of Sumit S P" fetchpriority="high">' +
      "</div></div>" +
    "</section>" +
    '<section class="about-drive" aria-label="What drives me">' +
      '<ul class="about-chips reveal" aria-label="Disciplines">' + I.disciplines.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" +
      '<blockquote class="about-quote reveal"><p>' + esc(I.quote) + "</p></blockquote>" +
      '<div class="about-drive__text">' + I.drives.map(function (p) { return '<p class="reveal">' + esc(p) + "</p>"; }).join("") + "</div>" +
    "</section>";

  /* ---------------------------------------------------------------- 2. journey */
  function media(m) {
    if (m.type === "anim") {
      return '<figure class="tl-media__item"><img src="' + SSP.url(m.poster) + '" data-anim="' + SSP.url(m.src) + '" data-poster="' + SSP.url(m.poster) +
        '" alt="' + esc(m.alt) + '" loading="lazy" decoding="async"></figure>';
    }
    if (m.type === "video") {
      return '<figure class="tl-media__item"><video src="' + SSP.url(m.src) + '"' + (m.poster ? ' poster="' + SSP.url(m.poster) + '"' : "") +
        ' muted loop playsinline preload="none"' + (reduce ? " controls" : ' data-autoplay="1"') + ' aria-label="' + esc(m.alt) + '"></video></figure>';
    }
    if (m.type === "embed") {
      return '<figure class="tl-media__item tl-media__item--embed"><iframe src="' + esc(m.src) + '" title="' + esc(m.alt) +
        '" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></figure>';
    }
    return '<figure class="tl-media__item"><img src="' + SSP.url(m.src) + '" alt="' + esc(m.alt) + '" loading="lazy" decoding="async"></figure>';
  }

  function chapter(c, i) {
    var n = pad(i + 1);
    var visual = c.media && c.media.length
      ? '<div class="tl-media tl-media--' + Math.min(c.media.length, 3) + '">' + c.media.slice(0, 3).map(media).join("") + "</div>"
      : '<div class="tl-media tl-placeholder" aria-hidden="true">' +
          '<span class="tl-placeholder__num">' + n + "</span>" +
          '<span class="tl-placeholder__note">Work samples coming soon</span>' +
        "</div>";
    return '<li class="tl-item' + (c.highlight ? " tl-item--highlight" : "") + '">' +
      '<span class="tl-marker" aria-hidden="true"><span class="tl-marker__dot"></span></span>' +
      '<div class="tl-card reveal">' +
        '<p class="tl-card__chapter"><span class="tl-card__num">' + n + "</span> " + esc(c.chapter) + "</p>" +
        '<h3 class="tl-card__title">' + esc(c.title) + "</h3>" +
        (c.place ? '<p class="tl-card__place">' + esc(c.place) + "</p>" : "") +
        '<p class="tl-card__text">' + esc(c.text) + "</p>" +
        '<ul class="tl-card__tags">' + c.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        (c.link ? '<a class="tl-card__link" href="' + SSP.url(c.link.href) + '">' + esc(c.link.label) + ' <span aria-hidden="true">→</span></a>' : "") +
      "</div>" +
      '<div class="tl-visual reveal">' + visual + "</div>" +
      "</li>";
  }

  var journey =
    '<section class="about-journey" aria-labelledby="h-journey">' +
      title("My Journey", "h-journey", "How visual storytelling grew into game development") +
      '<div class="timeline">' +
        '<span class="timeline__line" aria-hidden="true"><span class="timeline__fill"></span></span>' +
        '<ol class="timeline__list">' + D.journey.map(chapter).join("") + "</ol>" +
      "</div>" +
    "</section>";

  /* ---------------------------------------------------------------- 3. what I do today */
  function capability(c) {
    var anim = c.sprite
      ? ' data-sprite="' + SSP.url(c.sprite) + '" data-duration="1700" style="--frame:' + c.frame + '"'
      : ' data-motion="' + c.motion + '"';
    return '<li class="cap reveal">' +
      '<span class="cap__icon"><span class="icon-anim"' + anim + '>' +
        '<img class="icon-anim__static" src="' + SSP.url(c.icon) + '" alt="" width="' + c.iconW + '" height="' + c.iconH +
          '" style="width:calc(' + c.iconW + ' * var(--s))" loading="lazy">' +
      "</span></span>" +
      '<h3 class="cap__title">' + esc(c.title) + "</h3>" +
      '<p class="cap__text">' + esc(c.text) + "</p>" +
      "</li>";
  }

  function project(p) {
    if (p.image) {
      var ext = /^https?:/.test(p.href);
      return '<li><a class="game-tile reveal" href="' + (ext ? p.href + '" target="_blank" rel="noopener' : SSP.url(p.href)) + '">' +
        '<span class="game-tile__thumb"><img src="' + SSP.url(p.image) + '" alt="" width="480" height="337" loading="lazy" decoding="async"></span>' +
        '<span class="game-tile__title">' + esc(p.title) + "</span></a></li>";
    }
    return '<li><div class="game-tile game-tile--soon reveal">' +
      '<span class="game-tile__thumb"><span class="game-tile__soon">Screenshots coming soon</span></span>' +
      '<span class="game-tile__title">' + esc(p.title) + "</span></div></li>";
  }

  var P = D.projects;
  var today =
    '<section class="about-today" aria-labelledby="h-today">' +
      title("What I Do Today", "h-today", "Every stage of game production, from first idea to published build") +
      '<ul class="caps">' + D.capabilities.map(capability).join("") + "</ul>" +
      '<div class="about-games">' +
        '<h3 class="about-subhead reveal">Professional projects</h3>' +
        '<ul class="game-grid">' + P.professional.map(project).join("") + "</ul>" +
        '<h3 class="about-subhead reveal">Independent games</h3>' +
        '<ul class="game-grid game-grid--two">' + P.independent.map(project).join("") + "</ul>" +
        (P.previews && P.previews.length
          ? '<h3 class="about-subhead reveal">Gameplay previews</h3>' +
            '<ul class="preview-grid">' + P.previews.map(function (v) {
              return '<li class="preview reveal"><figure><span class="preview__media"><img src="' + SSP.url(v.poster) + '" data-anim="' + SSP.url(v.src) + '" data-poster="' + SSP.url(v.poster) +
                '" alt="' + esc(v.title) + '" width="960" height="540" loading="lazy" decoding="async"></span>' +
                "<figcaption>" + esc(v.title) + "</figcaption></figure></li>";
            }).join("") + "</ul>"
          : "") +
      "</div>" +
    "</section>";

  var outro =
    '<section class="about-outro reveal" aria-label="Get in touch">' +
      '<p class="about-outro__text">' + esc(D.outro) + "</p>" +
      '<div class="about-outro__actions">' +
        '<a class="btn btn--primary btn--page" href="' + SSP.url("games/index.html") + '">See my games</a>' +
        '<a class="btn btn--outline btn--page" data-contact href="' + SSP.contactHref() + '">Get in touch</a>' +
      "</div>" +
    "</section>";

  root.innerHTML = intro + journey + today + outro;
  window.dispatchEvent(new Event("resize")); // page height changed: refresh parallax

  /* ---------------------------------------------------------------- icons */
  if (SSP.icons) SSP.icons.introGroup(root.querySelector(".caps"), 220);

  /* ---------------------------------------------------------------- previews: play near the screen */
  var anims = [].slice.call(root.querySelectorAll("img[data-anim]"));
  var videos = [].slice.call(root.querySelectorAll("video[data-autoplay]"));
  if (!reduce && "IntersectionObserver" in window) {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target;
        if (el.tagName === "VIDEO") { if (e.isIntersecting) { var p = el.play(); if (p && p.catch) p.catch(function () {}); } else el.pause(); return; }
        if (e.isIntersecting && el.dataset.playing !== "1") { el.dataset.playing = "1"; el.src = el.dataset.anim; }
        if (!e.isIntersecting && el.dataset.playing === "1") { el.dataset.playing = "0"; el.src = el.dataset.poster; }
      });
    }, { rootMargin: "200px 0px" });
    anims.concat(videos).forEach(function (el) { near.observe(el); });
  } else {
    videos.forEach(function (v) { v.controls = true; });
  }

  if (reduce || !("IntersectionObserver" in window)) return; // static page from here on

  /* ---------------------------------------------------------------- reveal on scroll */
  root.classList.add("is-animated");
  var reveal = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  root.querySelectorAll(".reveal").forEach(function (el) { reveal.observe(el); });

  /* ---------------------------------------------------------------- timeline progress + portrait parallax */
  var line = root.querySelector(".timeline");
  var fill = root.querySelector(".timeline__fill");
  var items = [].slice.call(root.querySelectorAll(".tl-item"));
  var portrait = root.querySelector("[data-depth]");
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var r = line.getBoundingClientRect();
    var mark = vh * 0.6; // the line fills up to 60% down the screen
    var pct = Math.max(0, Math.min(1, (mark - r.top) / r.height));
    fill.style.transform = "scaleY(" + pct.toFixed(4) + ")";
    for (var i = 0; i < items.length; i++) {
      var dot = items[i].querySelector(".tl-marker").getBoundingClientRect();
      items[i].classList.toggle("is-active", dot.top + dot.height / 2 < mark);
    }
    if (portrait) {
      var pr = portrait.getBoundingClientRect();
      if (pr.bottom > 0) {
        portrait.style.transform = "translate3d(0," + (window.scrollY * 0.08).toFixed(1) + "px,0)";
      }
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();
