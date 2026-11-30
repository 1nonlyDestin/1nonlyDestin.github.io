/*
 * Inner pages: Games list, project detail and "Coming Soon" placeholders.
 * Each page's HTML only sets <body data-page="..."> and a <main id="main">;
 * the content is rendered here so the structure stays consistent.
 */
(function () {
  "use strict";
  var SSP = window.SSP;
  var CONFIG = window.SITE_CONFIG || {};
  var PROJECTS = window.PROJECTS || [];
  var main = document.getElementById("main");
  var page = document.body.getAttribute("data-page");
  if (!main) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function badges(p) {
    return [p.platform, p.status].filter(Boolean).map(function (b) {
      return '<span class="badge">' + esc(b) + "</span>";
    }).join("");
  }

  function vimeo(v, cls) {
    return '<figure class="video' + (cls ? " " + cls : "") + '">' +
      '<div class="video__frame" style="aspect-ratio:' + v.w + " / " + v.h + '">' +
        '<iframe src="https://player.vimeo.com/video/' + encodeURIComponent(v.vimeo) + '?dnt=1&amp;title=0&amp;byline=0&amp;portrait=0"' +
        ' title="' + esc(v.title) + '" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen' +
        ' referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
      "</div>" +
      '<figcaption class="video__title">' + esc(v.title) + "</figcaption></figure>";
  }

  function sectionHead(id, title, intro) {
    return '<header class="pd-section__head"><h2 class="pd-section__title" id="h-' + id + '">' + esc(title) + "</h2>" +
      (intro ? '<p class="pd-section__intro">' + esc(intro) + "</p>" : "") + "</header>";
  }

  // Full project page (videos, level art, animation) for projects that have media.
  function richProject(p, m) {
    var videos = p.videos || [], levels = (m && m.levels) || [], screens = (m && m.screens) || [], anims = (m && m.animations) || [];
    var lead = videos[0];
    var jump = [];
    if (videos.length > 1) jump.push(["videos", "Videos"]);
    if (levels.length) jump.push(["level-art", "Level art"]);
    if (screens.length) jump.push(["ui-screens", "UI screens"]);
    if (anims.length) jump.push(["animation", "Animation"]);

    var out = '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SSP.url("games/index.html") + '">Games</a> <span aria-hidden="true">/</span> <span aria-current="page">' + esc(p.title) + "</span></nav>" +
      '<article class="project-detail">' +
        '<div class="project-detail__media">' + (lead ? vimeo(lead, "video--lead") : '<img src="' + SSP.url(p.thumb) + '" width="800" height="561" alt="' + esc(p.title) + ' key art">') + "</div>" +
        '<div class="project-detail__info">' +
          '<h1 class="page-hero__title">' + esc(p.title) + "</h1>" +
          '<p class="page-hero__intro">' + esc(p.description) + "</p>" +
          '<p class="badges">' + badges(p) + "</p>" +
          (jump.length ? '<ul class="pd-jump">' + jump.map(function (j) {
            return '<li><a class="pd-jump__link" href="#' + j[0] + '">' + j[1] + "</a></li>";
          }).join("") + "</ul>" : "") +
        "</div>" +
      "</article>";

    if (videos.length > 1) {
      out += '<section class="pd-section" id="videos" aria-labelledby="h-videos">' + sectionHead("videos", "More videos") +
        '<div class="video-grid">' + videos.slice(1).map(function (v) { return vimeo(v); }).join("") + "</div></section>";
    }

    function shots(list, offset) {
      return '<ul class="level-grid">' + list.map(function (l, i) {
        return '<li' + (l.wide ? ' class="is-wide"' : "") + '><button class="level-card" type="button" data-level="' + (offset + i) + '">' +
          '<img src="' + SSP.url(l.thumb) + '" width="' + l.w + '" height="' + l.h + '" alt="' + esc(l.title) + '" loading="lazy" decoding="async">' +
          '<span class="level-card__title">' + esc(l.title) + "</span></button></li>";
      }).join("") + "</ul>";
    }
    if (levels.length) {
      out += '<section class="pd-section" id="level-art" aria-labelledby="h-level-art">' +
        sectionHead("level-art", "Level art", "Environments and level layouts from the game. Select one to see it larger.") +
        shots(levels, 0) + "</section>";
    }
    if (screens.length) {
      out += '<section class="pd-section" id="ui-screens" aria-labelledby="h-ui-screens">' +
        sectionHead("ui-screens", "UI screens", "Menu and in-game screens.") + shots(screens, levels.length) + "</section>";
    }

    if (anims.length) {
      out += '<section class="pd-section" id="animation" aria-labelledby="h-animation">' +
        sectionHead("animation", "Character animation", anims.some(function (x) { return x.poses.length; })
          ? "The character’s moves, playing in a loop. For the short moves, the key poses are laid out underneath, frame by frame."
          : "The character’s moves, playing in a loop.") +
        '<ul class="game-anims">' + anims.map(function (a) {
          return '<li class="game-anim' + (a.poses.length ? " game-anim--poses" : "") + '">' +
            '<div class="game-anim__stage"><img src="' + SSP.url(a.src) + '" width="' + a.w + '" height="' + a.h + '" alt="' + esc(a.title) + ' animation" loading="lazy" decoding="async"></div>' +
            '<div class="game-anim__body"><h3 class="game-anim__title">' + esc(a.title) + "</h3>" +
            '<p class="game-anim__meta">' + a.frames + (a.poses.length ? " key poses" : " frames") + "</p>" +
            (a.poses.length ? '<ol class="game-poses" aria-label="' + esc(a.title) + ' key poses">' + a.poses.map(function (src, i) {
              return '<li><img src="' + SSP.url(src) + '" width="' + a.w + '" height="' + a.h + '" alt="' + esc(a.title) + " pose " + (i + 1) + '" loading="lazy" decoding="async"><span>' + (i + 1) + "</span></li>";
            }).join("") + "</ol>" : "") +
            "</div></li>";
        }).join("") + "</ul></section>";
    }
    return out;
  }

  var LIGHTBOX = '<dialog class="lightbox lightbox--level" id="pd-lightbox" aria-labelledby="pd-lb-title">' +
    '<div class="lightbox__inner">' +
      '<button class="lightbox__close" type="button" data-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
      '<div class="lightbox__stage">' +
        '<button class="lightbox__nav lightbox__nav--prev" type="button" data-prev aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<div class="lightbox__media"><img id="pd-lb-img" alt=""></div>' +
        '<button class="lightbox__nav lightbox__nav--next" type="button" data-next aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      "</div>" +
      '<div class="lightbox__caption"><h2 class="lightbox__title" id="pd-lb-title"></h2><p class="lightbox__meta" id="pd-lb-meta"></p></div>' +
    "</div></dialog>";

  function wireLightbox(levels) {
    var dlg = document.getElementById("pd-lightbox");
    if (!dlg || !levels.length || !dlg.showModal) return;
    var img = document.getElementById("pd-lb-img"), title = document.getElementById("pd-lb-title"), meta = document.getElementById("pd-lb-meta");
    var index = 0, opener = null;
    function show(i) {
      index = (i + levels.length) % levels.length;
      var l = levels[index];
      img.src = SSP.url(l.src); img.width = l.w; img.height = l.h; img.alt = l.title;
      title.textContent = l.title;
      meta.textContent = (index + 1) + " of " + levels.length;
    }
    main.addEventListener("click", function (e) {
      var b = e.target.closest("[data-level]");
      if (!b) return;
      opener = b; show(+b.getAttribute("data-level")); dlg.showModal();
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
      else if (e.target.closest("[data-prev]")) show(index - 1);
      else if (e.target.closest("[data-next]")) show(index + 1);
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    dlg.addEventListener("close", function () { if (opener) opener.focus(); });
  }

  // Case studies on the Process page; "anchor" is a section on the project page.
  var CASE_STUDIES = [
    { slug: "sol", anchor: "animation", title: "Sol — character animation",
      text: "Key poses for the fox spirit’s dash, jump and side slash, plus the full frame sequences for its tantrum and transport moves." },
    { slug: "wisp", anchor: "level-art", title: "Wisp — level design",
      text: "Full layouts of levels 1 and 2, the menu and pause screens, and gameplay from both levels." }
  ];

  var PLACEHOLDERS = {
    process: {
      title: "Process",
      intro: "Detailed development case studies — from first concept to a playable build.",
      planned: ["Bow & Arrow case study", "One more selected game"]
    }
  };

  function hero(title, intro) {
    return '<header class="page-hero"><p class="page-hero__eyebrow">Sumit S P</p>' +
      '<h1 class="page-hero__title">' + esc(title) + "</h1>" +
      (intro ? '<p class="page-hero__intro">' + esc(intro) + "</p>" : "") + "</header>";
  }

  function comingSoon(items) {
    return '<section class="coming-soon" aria-label="Coming soon">' +
      '<p class="coming-soon__badge">Coming Soon</p>' +
      "<p>This page is being built. Here’s what it will include:</p>" +
      '<ul class="coming-soon__list">' + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
      '<a class="btn btn--outline btn--page" href="' + SSP.url("index.html") + '">Back to Home</a>' +
      "</section>";
  }

  function card(p) {
    var href = p.playDirect && p.playUrl ? esc(p.playUrl) + '" target="_blank" rel="noopener' : SSP.url("games/project.html?id=" + encodeURIComponent(p.slug));
    return '<li><a class="project-card" href="' + href + '">' +
      '<span class="project-card__thumb"><img src="' + SSP.url(p.thumbSmall) + '" srcset="' + SSP.url(p.thumbSmall) + " 480w, " + SSP.url(p.thumb) +
      ' 800w" sizes="(min-width: 900px) 30vw, (min-width: 600px) 45vw, 92vw" width="800" height="561" loading="lazy" alt="' + esc(p.title) + ' key art"></span>' +
      '<span class="project-card__body"><span class="project-card__title">' + esc(p.title) + "</span>" +
      '<span class="project-card__desc">' + esc(p.description) + "</span>" +
      '<span class="badges">' + badges(p) + "</span></span>" +
      "</a></li>";
  }

  var html = "";

  if (page === "games") {
    html = hero("Games", "Game projects and prototypes. Select a project for details.") +
      '<ul class="project-grid">' + PROJECTS.map(card).join("") + "</ul>" +
      '<p class="page-note">Full portfolio gallery coming soon.</p>';
  }

  else if (page === "project") {
    var id = new URLSearchParams(location.search).get("id");
    var p = PROJECTS.filter(function (x) { return x.slug === id; })[0];
    if (!p) {
      html = hero("Project not found", "That project doesn’t exist (yet).") +
        '<p class="page-note"><a class="btn btn--outline btn--page" href="' + SSP.url("games/index.html") + '">See all games</a></p>';
    } else if (p.videos || p.media) {
      document.title = p.title + " — Sumit S P";
      var media = p.media ? (window.GAME_MEDIA || {})[p.slug] : null;
      html = richProject(p, media) + LIGHTBOX;
      var levelsForBox = media ? (media.levels || []).concat(media.screens || []) : [];
    } else if (p.itchEmbed) {
      document.title = p.title + " — Sumit S P";
      var e = p.itchEmbed;
      html = '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SSP.url("games/index.html") + '">Games</a> <span aria-hidden="true">/</span> <span aria-current="page">' + esc(p.title) + "</span></nav>" +
        '<header class="play-head"><h1 class="page-hero__title">' + esc(p.title) + "</h1>" +
          '<p class="page-hero__intro">' + esc(p.description) + "</p>" +
          '<p class="badges">' + badges(p) + "</p></header>" +
        '<section class="play" aria-label="Play ' + esc(p.title) + '">' +
          '<div class="play__frame" id="play-frame" style="aspect-ratio:' + e.w + " / " + e.h + '">' +
            '<iframe src="https://itch.io/embed-upload/' + encodeURIComponent(e.upload) + '?color=040c18" title="Play ' + esc(p.title) + '"' +
            ' allow="autoplay; fullscreen; gamepad" allowfullscreen></iframe>' +
          "</div>" +
          (e.hint ? '<p class="play__hint">' + esc(e.hint) + "</p>" : "") +
          '<div class="play__actions">' +
            '<button class="btn btn--primary btn--page" type="button" data-fullscreen>Play fullscreen</button>' +
            (p.playUrl ? '<a class="btn btn--outline btn--page" href="' + esc(p.playUrl) + '" target="_blank" rel="noopener">Open on itch.io</a>' : "") +
          "</div>" +
        "</section>" +
        '<section class="detail-sections" aria-label="Project details">' +
          ["Screenshots", "Mechanics", "Development notes"].map(function (s) {
            return '<div class="detail-block"><h2>' + s + '</h2><p class="coming-soon__badge">Coming Soon</p></div>';
          }).join("") +
        "</section>";
    } else {
      document.title = p.title + " — Sumit S P";
      var play = p.playUrl
        ? '<a class="btn btn--primary btn--page" href="' + esc(p.playUrl) + '" target="_blank" rel="noopener">Play ' + esc(p.title) + "</a>"
        : '<span class="btn btn--primary btn--page is-unavailable" aria-disabled="true">Playable link coming soon</span>';
      var sections = ["Gameplay video", "Screenshots", "Mechanics", "Development notes"];
      html = '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SSP.url("games/index.html") + '">Games</a> <span aria-hidden="true">/</span> <span aria-current="page">' + esc(p.title) + "</span></nav>" +
        '<article class="project-detail">' +
          '<div class="project-detail__media"><img src="' + SSP.url(p.thumb) + '" width="800" height="561" alt="' + esc(p.title) + ' key art"></div>' +
          '<div class="project-detail__info">' +
            '<h1 class="page-hero__title">' + esc(p.title) + "</h1>" +
            '<p class="page-hero__intro">' + esc(p.description) + "</p>" +
            '<p class="badges">' + badges(p) + "</p>" +
            '<div class="project-detail__actions">' + play + "</div>" +
          "</div>" +
        "</article>" +
        '<section class="detail-sections" aria-label="Project details">' +
          sections.map(function (s) {
            return '<div class="detail-block"><h2>' + s + '</h2><p class="coming-soon__badge">Coming Soon</p></div>';
          }).join("") +
        "</section>";
    }
  }

  else if (page === "contact") {
    html = hero("Contact", "Open to opportunities, collaborations, and exciting game projects.") +
      '<section class="coming-soon">' +
      (CONFIG.email || CONFIG.phone
        ? (CONFIG.email ? '<p>Email: <a href="mailto:' + esc(CONFIG.email) + '">' + esc(CONFIG.email) + "</a></p>" : "") +
          (CONFIG.phone ? '<p>Phone: <a href="tel:' + esc(CONFIG.phone.replace(/[^+\d]/g, "")) + '">' + esc(CONFIG.phone) + "</a></p>" : "") +
          (CONFIG.email ? '<a class="btn btn--primary btn--page" href="mailto:' + esc(CONFIG.email) + '">Send an email</a>' : "")
        : '<p class="coming-soon__badge">Coming Soon</p><p>Contact details will be added here shortly.</p>' +
          '<a class="btn btn--outline btn--page" href="' + SSP.url("index.html") + '">Back to Home</a>') +
      "</section>";
  }

  else if (page === "process") {
    var studies = CASE_STUDIES.map(function (c) {
      var proj = PROJECTS.filter(function (x) { return x.slug === c.slug; })[0];
      if (!proj) return "";
      return '<li><a class="project-card" href="' + SSP.url("games/project.html?id=" + encodeURIComponent(c.slug)) + "#" + c.anchor + '">' +
        '<span class="project-card__thumb"><img src="' + SSP.url(proj.thumbSmall) + '" srcset="' + SSP.url(proj.thumbSmall) + " 480w, " + SSP.url(proj.thumb) +
        ' 800w" sizes="(min-width: 900px) 30vw, (min-width: 600px) 45vw, 92vw" width="800" height="561" loading="lazy" alt="' + esc(proj.title) + ' key art"></span>' +
        '<span class="project-card__body"><span class="project-card__title">' + esc(c.title) + "</span>" +
        '<span class="project-card__desc">' + esc(c.text) + "</span></span></a></li>";
    }).join("");
    var d0 = PLACEHOLDERS.process;
    html = hero(d0.title, d0.intro) +
      '<ul class="project-grid">' + studies + "</ul>" +
      '<section class="coming-soon coming-soon--more" aria-label="Coming soon"><p class="coming-soon__badge">Coming Soon</p>' +
      '<ul class="coming-soon__list">' + d0.planned.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></section>";
  }

  else if (PLACEHOLDERS[page]) {
    var d = PLACEHOLDERS[page];
    html = hero(d.title, d.intro) + comingSoon(d.planned);
  }

  main.innerHTML = '<div class="page-wrap">' + html + "</div>";
  if (typeof levelsForBox !== "undefined") wireLightbox(levelsForBox);
  var fs = main.querySelector("[data-fullscreen]"), frame = document.getElementById("play-frame");
  if (fs && frame) {
    if (!frame.requestFullscreen) fs.hidden = true;
    else fs.addEventListener("click", function () { frame.requestFullscreen(); });
  }
  // Content arrived after load: honour a #section in the URL.
  if (location.hash && location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(function () { target.scrollIntoView(); });
  }
})();
