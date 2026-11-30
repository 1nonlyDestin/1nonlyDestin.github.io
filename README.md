# Sumit S P — Portfolio Website

Static site (HTML, CSS, plain JavaScript). No build step, no dependencies.
It works on GitHub Pages and also when you open it straight from disk.

## Run locally

From the project folder (`Resume_portfolio_2026`):

```bash
python3 -m http.server 8080 --directory portfolio-site
```

Then open http://localhost:8080. You can also double-click `portfolio-site/index.html`.

## Things to fill in

Everything is in `assets/js/config.js`:

| Setting | What it does |
| --- | --- |
| `email` | When set, Contact and Get in Touch open a `mailto:` link. When empty, they go to the Contact page. |
| `resumeUrl` | Put the PDF in `assets/docs/` and set e.g. `"assets/docs/Sumit-SP-Resume.pdf"`. Until then, the button shows as unavailable. |
| `reelUrl` | A video file or YouTube/Vimeo URL. The "View Portfolio Reel" button only appears when this is set. |
| `carouselAutoplayMs` | `0` = off. If you set it, the minimum is 5000 ms. Autoplay pauses on interaction and never runs for reduced-motion users. |

**Add a project:** add an entry to `assets/js/projects.js` and drop its thumbnail in `assets/img/projects/`.
It then appears in the homepage carousel, on the Games page, and at `games/project.html?id=<slug>`.

## Folder structure

```
portfolio-site/
  index.html              homepage
  games/index.html        Games list (built from projects.js)
  games/project.html      project detail template (?id=slug)
  animations/index.html   Animations gallery (built from animations-data.js)
  creative-work/index.html  Creative Work gallery (built from creative-data.js)
  about/index.html        About page (built from about-data.js)
  process/ contact/       "Coming Soon" pages
  404.html                GitHub Pages not-found page
  assets/
    css/base.css          tokens, header/nav, buttons, parallax scene (all pages)
    css/home.css          homepage layout (desktop / tablet / mobile)
    css/pages.css         inner pages + the shared lightbox
    css/animations.css    Animations page
    css/creative.css      Creative Work page
    css/about.css         About page
    js/config.js          site settings (email, resume, reel)
    js/projects.js        project data
    js/site.js            header, mobile menu, footer, contact links, parallax
    js/sprite.js          12-frame sprite-sheet icon animation
    js/carousel.js        featured projects carousel
    js/home.js            homepage wiring + contact reveal
    js/pages.js           inner-page rendering
    js/animations.js      Animations gallery
    js/creative.js        Creative Work gallery and before/after slider
    js/about-data.js      About page text, journey chapters, skills, projects
    js/about.js           About page rendering and scroll animations
    img/                  optimized WebP copies (originals untouched)
```

## Where the assets came from

`tools/extract_assets.py` (in the project root) regenerates every image from the originals:

- **Parallax layers.** From `Website/PSD/Home_page`, back to front:
  "Layer 1" (sky, rays, forest) → back particles → "Layer 2" (stones) → "Layer 42" (fog) → a few front particles.
  The PSD's "Gradient Map 1" colour grade is baked into the far layer and the stones, so they match `Home_page2.jpg`. The fog is exported as its own layer.
- **Light rays.** `bg/rays.webp` is pulled out of the far layer (its bright streaks above the treeline).
  Two copies are screen-blended on top and fade and sweep slowly, so the rays brighten, shimmer and settle back to the original.
- **Portrait.** The "m1" photo, clipped to the "Layer 7" brush mask.
- **Thumbnails.** The embedded 1920×1080 smart objects, cropped to the same framing as the design.
- **Icons, logo mark, title swooshes and "Great" script.** Cut from their PSD layers.
- **Sprite sheets** (`Website/Images/*.png`). Each is 1448×1086: 4 columns × 3 rows, 12 frames of 362px, played left to right and top to bottom.
  - Process sheets: Concept, Design, Art & Assets, Development. Used as supplied, at half size.
  - Skill sheets: Game Design, Art & Animation, Development, UI/UX. These have visible grid lines and dark outlines, so the cleaned copies remove the grid and keep the white stroke.
  - **Testing and Publish have no sprite sheet yet.** They use a short CSS motion on the static icon. Add a sheet and set `data-sprite` on the icon in `index.html` to replace it.

To re-run (needs Python packages `psd-tools pillow numpy`):

```bash
python3 tools/extract_assets.py
```

## Animations page

`animations/index.html` shows every GIF from `Gifs/` and every sprite sheet from `Sprite_sheets/`, grouped into four categories:
- Characters (74)
- Hazards (19)
- VFX & Particles (7)
- Gameplay & Environments (9)

Within each category the GIFs are grouped further, e.g. Ninja, Bear warrior, or Traps & machines.

`tools/build_animations.py` builds the page assets from the originals:
- It trims each GIF to the area its animation uses, then converts it to animated WebP plus a still poster frame. The 126 MB of GIFs become about 19 MB.
- It writes `assets/js/animations-data.js`.
- Exact duplicate files (e.g. `Blast (1).gif`) are left out.

On the page, cards show the poster first. The animation loads only when a card nears the screen, and goes back to the poster when it's far away.

Sprite sheets in `Sprite_sheets/` (fox fighter, deep-sea fish, water burst) go through the same pipeline. Each sheet is sliced into frames and keeps every fin, trail and effect with the frame it belongs to. Their `CATALOG` lines carry the grid and timing, e.g. `(4, 2, 85, 0)` = 4 columns, 2 rows, 85 ms per frame, no pause at the end.

**To add, move or rename an animation:** edit `CATALOG` in that script, then run:

```bash
python3 tools/build_animations.py
```

This page is long, so the sky, rays and fog stay fixed behind the screen and pan through the artwork as you scroll (`data-pan`). The stones sit at the bottom of the page.

## Game pages (Sol, Wisp)

`games/project.html?id=sol` and `?id=wisp`, linked from the home carousel, the
Games page, the About page and the Process page (case-study cards open them at
the Animation / Level art section).

- **Videos:** Vimeo embeds listed in `videos` on the project in
  `assets/js/projects.js` (the first one is the large video at the top). To add
  one, add `{ vimeo: "<id from vimeo.com/<id>>", title: "...", w: 16, h: 9 }`.
  Players load with Vimeo's do-not-track option.
- **Level art, UI screens, animation:** built by `tools/build_game_pages.py`
  (the `GAMES` list at the top) from `Website/Images/Sol/`, `Website/Images/Wisp/`
  and the PNG frame folders in `Website/videos/` (Dash, Jump_new, Side_slash,
  Tantrum, Transport_1st time). Wisp reuses its Spirit wisp animations from the
  Animations page. Output: `assets/img/projects/<slug>/` and
  `assets/js/game-media.js`. Re-run with `python tools/build_game_pages.py`.
- Very wide level layouts are shown full width and uncropped.
- Any project with `videos` and/or `media: true` gets this layout; others show
  the "Coming Soon" blocks.

## UI Design page

`ui/index.html` (menu: Home, Games, Animations, Creative Work, **UI**, Process, About).

- **Games portal video:** `assets/video/games-portal.mp4`, a 1280px copy of `Website/UI/Demo_video2.mp4` with the audio track removed (about 14 MB), set at the top of `assets/js/ui.js`.
- **Game UI kit, base shape → final, iFood app menu:** built by `tools/build_ui.py`
  from `Website/UI/` (1.jpg, 2.jpg, 3.jpg sheets and the four `Ifood_mobile_UI_*.jpg`).
  Each piece on the sheets is found and cut out with a transparent background;
  names, groups and the grey/colour pairs are listed at the top of the script.
  Output: `assets/img/ui-work/` and `assets/js/ui-data.js`.
  Re-run with `python tools/build_ui.py`.

## Creative Work page

`creative-work/index.html` shows one category at a time. The tabs are grouped, in this order:
- Art: Illustration (22, including three step-by-step sequences), Photo Manipulation (22, with before/after sliders for the stag and the zebra), Sketches & Drawings (19)
- Marketing: Digital Marketing & Branding (22, including 4 campaign series shown full width)
- Photography: Macro (36), Light Painting (7), Nature (32), Street & City (19), Still Life & Miniatures (9)

Each tab is a link to `#<category>` (for example `creative-work/index.html#macro`), so other pages can link straight to a category and the back button works. In the large view, previous/next stay inside the open category.

The pieces are cut from the collages in `Website/Images/Digital_art_photomanupilation` and `Website/Images/Digital_marketing`, or taken whole from the single images in `Website/Images/Creative_additions` and `Website/Images/More work`, by `tools/build_creative.py`:
- Each piece is cropped at its exact box and saved as WebP. Nothing is resized up or retouched; the originals are untouched.
- Pieces wider than 720px also get a smaller gallery copy. The full size opens in the lightbox.
- Full-size copies are capped at 1600px on the longest side.
- It writes `assets/js/creative-data.js`. All pieces together are about 25 MB, but only the open category's gallery copies load, as you scroll.
- `kind: "step"` pieces with the same `group` form a sequence, in catalog order; `GROUPS` holds each sequence's title and one-line intro.

Each `CATALOG` line holds the section, file, crop box, alt text and an optional caption. Marketing captions are the brand names shown in the work. Art pieces have no captions yet; add a title in the sixth value to show one.

**To add or change a piece:** edit `CATALOG`, then run:

```bash
python3 tools/build_creative.py
```

A piece marked `"before"` is paired with the piece after it as a drag-to-compare slider. Pieces marked `"strip"` are shown full width under "Campaign series".

## About page

All the About text lives in `assets/js/about-data.js`, so you can edit it without touching the layout:
- `intro`: the title, introduction, the three stats, disciplines and the quote.
- `journey`: one entry per chapter of the timeline, in order.
- `capabilities`: the six "What I do today" cards and their animated icons.
- `projects`: professional and independent games, plus the gameplay previews.

**To add photos, motion graphics or work samples to a chapter**, put the files in `assets/img/about/` (WebP, about 1200px wide) and list them in that chapter's `media`. The comment at the top of the file shows the format for images, animated WebP, short muted videos and YouTube/Vimeo embeds. Up to three per chapter look best.
A chapter with no media shows a "Work samples coming soon" panel on larger screens. On phones the panel is hidden.

**To add screenshots for Cannon Clash or Snappy Swimmer**, add `image` (and `href` once the project has a page) to its entry under `projects.professional`.

Motion: sections and chapters ease in as they reach the screen, the timeline line fills as you scroll, each chapter's dot lights up, and the portrait drifts slightly. With reduced motion turned on, the page is fully static and previews show a still frame.

## Tuning the environment

- **Parallax strength.** Each `.scene__layer` in the HTML has two settings:
  - `data-parallax`: how much the layer lags behind the scroll. Far 0.42, stones 0.16, fog 0.06.
  - `data-pointer`: how many px it shifts with the mouse on desktop.
  Phones use half the scroll strength and no mouse movement.
- **Particles** (`assets/js/particles.js`): `CONFIG` sets density and depth range per canvas, and `PALETTE` sets the colours. They stay still for reduced-motion users.
- **Icon animation speed.** Set `data-duration` (ms) on any `.icon-anim`. Skills use 1700 and process icons use 1300 by default.
  Playback is eased and blends between neighbouring frames.

## Deploy to GitHub Pages

1. Create a GitHub repository (for example `portfolio`).
2. Put the **contents** of `portfolio-site/` at the repository root. Don't include the PSDs or the `Website/` folder.
3. Commit and push to `main`.
4. On GitHub, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
5. After a minute the site is live at `https://<username>.github.io/<repo>/`.

All links are relative, so the site works under a repository sub-path.
`.nojekyll` is included so GitHub serves files as-is.
For a user site (`<username>.github.io` repository), edit the small script in `404.html` so "Back to Home" points to `/`.
