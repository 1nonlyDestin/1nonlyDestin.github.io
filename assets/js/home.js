/* Homepage wiring: resume/reel buttons, carousel, icon animations, contact reveal. */
(function () {
  "use strict";
  var SSP = window.SSP;
  var CONFIG = window.SITE_CONFIG || {};

  /* Resume: real download when configured, clearly unavailable otherwise. */
  var resume = document.getElementById("resume-btn");
  if (resume) {
    if (CONFIG.resumeUrl) {
      resume.href = SSP.url(CONFIG.resumeUrl);
      resume.setAttribute("download", "");
      resume.removeAttribute("role");
    } else {
      resume.removeAttribute("href");
      resume.setAttribute("aria-disabled", "true");
      resume.classList.add("is-unavailable");
      resume.title = "Resume PDF not added yet";
      var note = document.getElementById("resume-note");
      if (note) note.hidden = false;
    }
  }

  /* Reel: only shown when a video/URL is configured. */
  var reel = document.getElementById("reel-btn");
  if (reel && CONFIG.reelUrl) {
    reel.href = /^https?:/.test(CONFIG.reelUrl) ? CONFIG.reelUrl : SSP.url(CONFIG.reelUrl);
    reel.target = "_blank";
    reel.rel = "noopener";
    reel.hidden = false;
  }

  /* Featured projects carousel */
  var carouselEl = document.querySelector("[data-carousel]");
  if (carouselEl) {
    var featured = (window.PROJECTS || []).filter(function (p) { return p.featured !== false; });
    new SSP.Carousel(carouselEl, featured);
  }

  /* Icon animations: skills together with a small stagger, process in sequence. */
  var skills = document.querySelector(".skills");
  if (skills) SSP.icons.introGroup(skills, 260);
  var process = document.querySelector("[data-sequence]");
  if (process) SSP.icons.introGroup(process, "sequence");

  /* Contact section: reveal once. Reduced motion shows everything at once (CSS). */
  var cta = document.querySelector("[data-reveal-sequence]");
  if (cta) {
    if (SSP.reducedMotion()) cta.classList.add("is-revealed");
    else {
      cta.classList.add("will-reveal");
      SSP.onceInView(cta, function () { cta.classList.add("is-revealed"); }, { threshold: 0.35 });
    }
  }
})();
