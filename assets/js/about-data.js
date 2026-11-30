/*
 * About page content. Edit this file to change the text, add media to a
 * journey chapter, or add a project. about.js builds the page from it.
 * Paths are relative to the site root.
 *
 * Journey media (each chapter's "media" list) takes any mix of:
 *   { type: "image", src: "assets/img/about/blitz-1.webp", alt: "What the photo shows" }
 *   { type: "anim",  src: "assets/anim/....webp", poster: "assets/anim/...-poster.webp", alt: "..." }
 *       (animated WebP/GIF: shows the poster, plays when on screen)
 *   { type: "video", src: "assets/video/clip.mp4", poster: "assets/img/about/clip.webp", alt: "..." }
 *       (short muted loop; keep it small, or use YouTube/Vimeo for long videos)
 *   { type: "embed", src: "https://www.youtube-nocookie.com/embed/VIDEO_ID", alt: "Video title" }
 * Up to three items look best. With an empty list the chapter shows a
 * "coming soon" panel on larger screens (hidden on phones).
 */
window.ABOUT = {
  intro: {
    eyebrow: "About me",
    title: "From Visual Storytelling to Interactive Experiences",
    lead: "I'm a multidisciplinary creative professional based in Bangalore, India, with over 10 years of experience across graphic design, motion graphics, animation, visual storytelling, and interactive media.",
    body: [
      "My career hasn't followed a traditional path. I've worked across different creative disciplines, explored new technologies, built my own studio, collaborated with clients, and continuously challenged myself to learn something new.",
      "Today, I bring those experiences together through game design, creative technology, and AI-assisted development."
    ],
    facts: [
      { value: "10+", label: "years in creative work" },
      { value: "Bangalore", label: "India" },
      { value: "7", label: "game projects" }
    ],
    disciplines: ["Graphic design", "Motion graphics", "Animation", "VFX", "Photography", "Cinematography", "Video editing", "Game design"],
    drives: [
      "I've always been a curious person. Whether it was visual effects, cinematography, animation, graphic design, or game development, I've enjoyed exploring how things work and challenging myself to create something new.",
      "For a long time, much of my work remained within personal projects or professional environments. Now, I'm focused on bringing those skills together, building complete interactive experiences, sharing my creative process, and creating work that people can actually experience."
    ],
    quote: "I believe creativity becomes more powerful when you combine disciplines rather than limit yourself to just one."
  },

  journey: [
    {
      chapter: "Where it started",
      title: "3D Interior Visualization",
      text: "My professional journey began in 3D interior visualization.",
      tags: ["3D", "Interiors", "Visualization"],
      media: []
    },
    {
      chapter: "Teaching the craft",
      title: "VFX & Animation Faculty",
      place: "Coimbatore",
      text: "I moved into visual effects and animation, working as a VFX faculty member in Coimbatore.",
      tags: ["VFX", "Animation", "Teaching"],
      media: []
    },
    {
      chapter: "Building my own studio",
      title: "Founder, Blitz Studio",
      text: "I founded Blitz Studio, working on photography, cinematography, video production, editing, graphic design, and creative projects for clients. It taught me how to manage creative projects, understand client expectations, and turn ideas into finished visual experiences.",
      tags: ["Photography", "Cinematography", "Video production", "Editing", "Graphic design"],
      media: [],
      link: { label: "See photo manipulation work", href: "creative-work/index.html#photo-manipulation" }
    },
    {
      chapter: "Storytelling at scale",
      title: "Creative Associate, BYJU'S",
      text: "Two years producing motion graphics, educational videos, infographics, and digital content.",
      tags: ["Motion graphics", "Educational video", "Infographics"],
      media: []
    },
    {
      chapter: "Brands and campaigns",
      title: "Freelance, HiveMinds & Atyog",
      text: "Freelance projects and creative roles at HiveMinds and Atyog, gaining experience in digital marketing, branding, and visual communication.",
      tags: ["Digital marketing", "Branding", "Visual communication"],
      media: [],
      link: { label: "See marketing & branding work", href: "creative-work/index.html#marketing" }
    },
    {
      chapter: "Finding games",
      title: "iFood.tv / Web Media Technologies (Future Today)",
      text: "I joined as a Graphic Designer creating visual content for OTT and streaming platforms. Over time my work grew from game artwork and visual assets into designing gameplay mechanics, environments, levels, progression systems, and interactive experiences.",
      tags: ["OTT design", "Game art", "Level design"],
      media: [
        { type: "anim", src: "assets/anim/gameplay-level-design-studies-key-and-door.webp",
          poster: "assets/anim/gameplay-level-design-studies-key-and-door-poster.webp", alt: "Level design study: key and door" },
        { type: "anim", src: "assets/anim/gameplay-environments-parallax-forest-scene.webp",
          poster: "assets/anim/gameplay-environments-parallax-forest-scene-poster.webp", alt: "Parallax forest game environment" }
      ],
      link: { label: "See all animations", href: "animations/index.html" }
    },
    {
      chapter: "The turning point",
      title: "Game Design & AI-Assisted Development",
      text: "Hands-on training at work introduced me to AI-assisted development. I realized I could pair my design experience with AI-powered tools to take ideas beyond static visuals and turn them into playable games, which pushed me into HTML5, JavaScript, Roku game development, and interactive prototyping through tutorials, documentation, research, and experimentation.",
      tags: ["AI-assisted development", "HTML5", "JavaScript", "Roku"],
      highlight: true,
      media: [
        { type: "image", src: "assets/img/projects/bow-and-arrow-480.webp", alt: "Bow & Arrow key art" },
        { type: "image", src: "assets/img/projects/glimlu-480.webp", alt: "Glimlu key art" },
        { type: "image", src: "assets/img/projects/moonshard-requiem-480.webp", alt: "Moonshard Requiem key art" }
      ],
      link: { label: "See my games", href: "games/index.html" }
    }
  ],

  // "What I do today". sprite = 12-frame sheet (see sprite.js); motion = CSS motion for icons without a sheet
  capabilities: [
    { title: "Game Design & Level Design",
      text: "Developing gameplay ideas, mechanics, progression systems, levels, and player experiences.",
      icon: "assets/img/icons/skill-game-design.webp", iconW: 118, iconH: 73,
      sprite: "assets/img/sprites/skill-game-design.webp", frame: 204 },
    { title: "Art Direction & Animation",
      text: "Creating visual identities, characters, environments, UI elements, animations, and game assets.",
      icon: "assets/img/icons/skill-art.webp", iconW: 103, iconH: 85,
      sprite: "assets/img/sprites/skill-art.webp", frame: 182 },
    { title: "AI-Assisted Game Development",
      text: "Using AI coding tools to implement gameplay systems, integrate assets, develop prototypes, and troubleshoot technical challenges.",
      icon: "assets/img/icons/skill-dev.webp", iconW: 99, iconH: 75,
      sprite: "assets/img/sprites/skill-dev.webp", frame: 200 },
    { title: "Gameplay Systems & Prototyping",
      text: "Building playable prototypes in HTML5, JavaScript and Roku to try out mechanics, controls and new gameplay concepts early.",
      icon: "assets/img/icons/process-design.webp", iconW: 92, iconH: 107,
      sprite: "assets/img/sprites/process-design.webp", frame: 180 },
    { title: "Testing & Optimization",
      text: "Identifying bugs, improving controls, refining gameplay, and optimizing performance.",
      icon: "assets/img/icons/process-testing.webp", iconW: 134, iconH: 85, motion: "assemble" },
    { title: "Publishing & Player Feedback",
      text: "Preparing playable builds, exploring distribution platforms, and studying player engagement to improve future projects.",
      icon: "assets/img/icons/process-publish.webp", iconW: 110, iconH: 110, motion: "launch" }
  ],

  // Projects. With an image the card links to its detail page; without one it shows a placeholder.
  projects: {
    professional: [
      { title: "Bow & Arrow", image: "assets/img/projects/bow-and-arrow-480.webp", href: "https://fawesome.tv/games/1913/bowandarrow" },
      { title: "Wisp", image: "assets/img/projects/wisp-480.webp", href: "games/project.html?id=wisp" },
      { title: "Sol", image: "assets/img/projects/sol-480.webp", href: "games/project.html?id=sol" },
      { title: "Cannon Clash" },
      { title: "Snappy Swimmer" }
    ],
    independent: [
      { title: "Glimlu", image: "assets/img/projects/glimlu-480.webp", href: "games/project.html?id=glimlu" },
      { title: "Moonshard Requiem", image: "assets/img/projects/moonshard-requiem-480.webp", href: "games/project.html?id=moonshard-requiem" }
    ],
    // Short gameplay previews (animated WebP from the Animations page)
    previews: [
      { title: "Space Odyssey — menu to gameplay", src: "assets/anim/gameplay-ui-game-flow-space-odyssey-menu-to-gameplay.webp",
        poster: "assets/anim/gameplay-ui-game-flow-space-odyssey-menu-to-gameplay-poster.webp" },
      { title: "Level design study — trust me, spikes", src: "assets/anim/gameplay-level-design-studies-trust-me-spikes.webp",
        poster: "assets/anim/gameplay-level-design-studies-trust-me-spikes-poster.webp" },
      { title: "Level design study — spike gate", src: "assets/anim/gameplay-level-design-studies-spike-gate.webp",
        poster: "assets/anim/gameplay-level-design-studies-spike-gate-poster.webp" }
    ]
  },

  outro: "Currently focused on game design, interactive experiences, creative technology, and AI-assisted development."
};
