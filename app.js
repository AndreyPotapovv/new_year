/* Full-screen New Year card for Lida — staged motion, ornaments, music, gift and kitten. */
(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const FINAL_STAGE = 7;

  // Screen-reader labels. There is deliberately no visible HUD under the card.
  const NEXT_ACTIONS = [
    "Открыть открытку",
    "Снять ленту",
    "Открыть верхний клапан",
    "Открыть нижний клапан",
    "Открыть левый клапан",
    "Открыть правый клапан",
    "Показать поздравление",
    "Открыть открытку заново",
  ];

  const ANNOUNCE = [
    "Открытка снова закрыта. Нажмите, чтобы открыть её заново.",
    "Бант развязан.",
    "Лента сползла влево.",
    "Верхняя сторона открытки открыта.",
    "Нижняя сторона открытки открыта.",
    "Левая сторона открытки открыта.",
    "Правая сторона открытки открыта.",
    "С Новым годом, моя любимая Лида!",
  ];

  // Time a step stays locked while its animation plays (ms).
  const LOCK_MS = [0, 1500, 1350, 1250, 1250, 1250, 1250, 1100];

  const page = document.getElementById("page");
  const advance = document.getElementById("advance");
  const live = document.getElementById("live");
  const streamersSvg = document.getElementById("streamers");
  const ornamentLayer = document.querySelector(".ornament-layer--top");
  const ribbon = document.getElementById("ribbon");
  const bow = document.getElementById("bow");
  const bowSvg = bow.querySelector(".bow__svg");
  const goNext = document.getElementById("goNext");
  const appLive = document.getElementById("appLive");
  const treeScene = document.getElementById("treeScene");
  const treeStage = document.getElementById("treeStage");
  const treeBalls = document.getElementById("treeBalls");
  const treeSparkles = document.getElementById("treeSparkles");
  const fireEmbers = document.getElementById("fireEmbers");
  const giftLayer = document.getElementById("giftLayer");
  const giftBox = document.getElementById("giftBox");
  const catTravel = document.getElementById("catTravel");
  const catMover = document.getElementById("catMover");
  const catStill = document.getElementById("catStill");
  const backToCard = document.getElementById("backToCard");
  const musicToggle = document.getElementById("musicToggle");
  const sceneMusic = document.getElementById("sceneMusic");
  const memoryModal = document.getElementById("memoryModal");
  const memoryBackdrop = document.getElementById("memoryBackdrop");
  const memoryWindow = document.getElementById("memoryWindow");
  const memoryClose = document.getElementById("memoryClose");
  const memoryPrev = document.getElementById("memoryPrev");
  const memoryNext = document.getElementById("memoryNext");
  const memoryDots = document.getElementById("memoryDots");
  const memoryBody = document.getElementById("memoryBody");
  const memoryPhotoBox = document.getElementById("memoryPhotoBox");
  const memoryPhoto = document.getElementById("memoryPhoto");
  const memoryKicker = document.getElementById("memoryKicker");
  const memoryCaption = document.getElementById("memoryCaption");
  const memoryNote = document.getElementById("memoryNote");

  let stage = 0;
  let locked = false;
  let lockTimer = 0;
  let streamersSignature = "";
  let currentView = "card";
  let currentMemory = 0;
  let memoryOpen = false;
  let lastMemoryTrigger = null;
  let memoryAnimations = [];
  let viewFocusTimer = 0;
  let memoryFocusTimer = 0;
  let musicWanted = true;
  let musicPlaying = false;
  let musicFadeTimer = 0;
  let giftBusy = false;
  let catCycle = 0;
  let catGifEl = null;
  let catMotion = null;
  let catPreload = null;
  const giftTimers = new Set();
  const memoryDotButtons = [];

  /** Animations created with the Web Animations API, grouped for clean resets. */
  const activeAnimations = new Map();

  function rememberAnimations(key, animations) {
    const list = activeAnimations.get(key) || [];
    list.push(...animations.filter(Boolean));
    activeAnimations.set(key, list);
  }

  function cancelAllAnimations() {
    activeAnimations.forEach((animations) => {
      animations.forEach((animation) => {
        try {
          animation.cancel();
        } catch {
          // already gone
        }
      });
    });
    activeAnimations.clear();
  }

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  function applyState(nextStage, { announce = true } = {}) {
    stage = nextStage;
    const s = stage;

    page.dataset.stage = String(s);
    page.classList.toggle("is-bow-gone", s >= 1);
    page.classList.toggle("is-ribbon-gone", s >= 2);
    page.classList.toggle("is-top-open", s >= 3);
    page.classList.toggle("is-bottom-open", s >= 4);
    page.classList.toggle("is-left-open", s >= 5);
    page.classList.toggle("is-right-open", s >= 6);
    page.classList.toggle("is-final", s >= FINAL_STAGE);
    goNext.disabled = s < FINAL_STAGE;
    advance.disabled = s >= FINAL_STAGE;

    advance.setAttribute(
      "aria-label",
      s >= FINAL_STAGE ? "Открытка открыта" : `${NEXT_ACTIONS[s]}. Шаг ${s + 1} из 7`
    );

    if (announce) {
      live.textContent = ANNOUNCE[s];
    }
  }

  /* ------------------------------------------------------------------------
     Step 1 — the bow gently comes untied, loop by loop
     ------------------------------------------------------------------------ */
  function animateBowUntie() {
    const leftLoop = bow.querySelector(".bow__loop--left");
    const rightLoop = bow.querySelector(".bow__loop--right");
    const leftTail = bow.querySelector(".bow__tail--left");
    const rightTail = bow.querySelector(".bow__tail--right");
    const knot = bow.querySelector(".bow__knot");
    const shadow = bow.querySelector(".bow__shadow");

    const animations = [];

    // A barely visible sigh of the whole bow keeps the motion organic.
    animations.push(
      bowSvg.animate(
        [
          { transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)", easing: "ease-in-out" },
          { transform: "translate3d(0, -2px, 0) rotate(-1.5deg) scale(1.016)", offset: 0.24, easing: "ease-in-out" },
          { transform: "translate3d(0, 1px, 0) rotate(0.9deg) scale(0.998)", offset: 0.54, easing: "ease-in-out" },
          { transform: "translate3d(0, 5px, 0) rotate(-0.35deg) scale(1)", offset: 0.8, easing: "ease-in-out" },
          { transform: "translate3d(0, 8px, 0) rotate(0deg) scale(1)" },
        ],
        { duration: 1450, easing: "linear", fill: "forwards" }
      )
    );

    const loopFrames = (direction) => [
      {
        transform: "translate3d(0, 0, 0) rotate(0deg) scale(1, 1)",
        opacity: 1,
        offset: 0,
        easing: "cubic-bezier(0.3, 0.2, 0.3, 1)",
      },
      {
        transform: `translate3d(${direction * 3}px, -5px, 0) rotate(${direction * 8}deg) scale(0.96, 0.83)`,
        opacity: 1,
        offset: 0.18,
        easing: "cubic-bezier(0.35, 0.12, 0.3, 1)",
      },
      {
        transform: `translate3d(${direction * 31}px, -9px, 0) rotate(${direction * 19}deg) scale(0.89, 0.56)`,
        opacity: 1,
        offset: 0.46,
        easing: "cubic-bezier(0.4, 0.06, 0.35, 1)",
      },
      {
        transform: `translate3d(${direction * 104}px, 5px, 0) rotate(${direction * 32}deg) scale(0.8, 0.42)`,
        opacity: 0.98,
        offset: 0.72,
        easing: "cubic-bezier(0.45, 0.05, 0.65, 0.9)",
      },
      {
        transform: `translate3d(${direction * 220}px, 34px, 0) rotate(${direction * 50}deg) scale(0.7, 0.3)`,
        opacity: 0,
        offset: 1,
      },
    ];

    animations.push(
      leftLoop.animate(loopFrames(-1), {
        duration: 1300,
        delay: 80,
        easing: "linear",
        fill: "forwards",
      })
    );
    animations.push(
      rightLoop.animate(loopFrames(1), {
        duration: 1300,
        delay: 120,
        easing: "linear",
        fill: "forwards",
      })
    );

    const tailFrames = (direction) => [
      {
        transform: "translate3d(0, 0, 0) rotate(0deg) scale(1, 1)",
        opacity: 1,
        offset: 0,
        easing: "cubic-bezier(0.3, 0.3, 0.3, 1)",
      },
      {
        transform: `translate3d(${direction * 2}px, 6px, 0) rotate(${direction * -3}deg) scale(1.01, 0.98)`,
        opacity: 1,
        offset: 0.2,
        easing: "cubic-bezier(0.35, 0.12, 0.35, 1)",
      },
      {
        transform: `translate3d(${direction * 9}px, 38px, 0) rotate(${direction * -7}deg) scale(0.98, 0.98)`,
        opacity: 1,
        offset: 0.5,
        easing: "cubic-bezier(0.4, 0.08, 0.4, 1)",
      },
      {
        transform: `translate3d(${direction * 20}px, 96px, 0) rotate(${direction * -13}deg) scale(0.94, 0.96)`,
        opacity: 0.92,
        offset: 0.78,
        easing: "cubic-bezier(0.45, 0.05, 0.65, 0.9)",
      },
      {
        transform: `translate3d(${direction * 34}px, 166px, 0) rotate(${direction * -20}deg) scale(0.9, 0.94)`,
        opacity: 0,
        offset: 1,
      },
    ];

    animations.push(
      leftTail.animate(tailFrames(-1), {
        duration: 1380,
        delay: 35,
        easing: "linear",
        fill: "forwards",
      })
    );
    animations.push(
      rightTail.animate(tailFrames(1), {
        duration: 1380,
        delay: 65,
        easing: "linear",
        fill: "forwards",
      })
    );

    animations.push(
      knot.animate(
        [
          {
            transform: "translate3d(0, 0, 0) rotate(0deg) scale(1, 1)",
            opacity: 1,
            offset: 0,
            easing: "cubic-bezier(0.3, 0.3, 0.3, 1)",
          },
          {
            transform: "translate3d(0, 1px, 0) rotate(-4deg) scale(0.94, 0.9)",
            opacity: 1,
            offset: 0.24,
            easing: "cubic-bezier(0.35, 0.12, 0.3, 1)",
          },
          {
            transform: "translate3d(0, 7px, 0) rotate(10deg) scale(0.74, 0.66)",
            opacity: 1,
            offset: 0.58,
            easing: "cubic-bezier(0.45, 0.05, 0.65, 0.9)",
          },
          { transform: "translate3d(0, 24px, 0) rotate(28deg) scale(0.28, 0.34)", opacity: 0, offset: 1 },
        ],
        { duration: 950, delay: 260, easing: "linear", fill: "forwards" }
      )
    );

    animations.push(
      shadow.animate(
        [
          { opacity: 1, transform: "scale(1)", easing: "ease-out" },
          { opacity: 0.42, transform: "scale(0.82)", offset: 0.55, easing: "ease-out" },
          { opacity: 0, transform: "scale(0.64)" },
        ],
        { duration: 650, delay: 120, easing: "linear", fill: "forwards" }
      )
    );

    rememberAnimations("bow", animations);
  }

  /* ------------------------------------------------------------------------
     Step 2 — the satin ribbon loosens and slips away to the left
     ------------------------------------------------------------------------ */
  function animateRibbonSlide() {
    const animation = ribbon.animate(
      [
        {
          transform: "translate3d(0, -50%, 0) rotate(0deg) scaleY(1) skewY(0deg)",
          opacity: 1,
          offset: 0,
          easing: "cubic-bezier(0.3, 0.3, 0.3, 1)",
        },
        {
          transform: "translate3d(-2.5%, -48%, 0) rotate(-1.6deg) scaleY(0.9) skewY(0.6deg)",
          opacity: 1,
          offset: 0.16,
          easing: "cubic-bezier(0.35, 0.12, 0.3, 1)",
        },
        {
          transform: "translate3d(-27%, -41%, 0) rotate(-4.4deg) scaleY(0.85) skewY(2deg)",
          opacity: 1,
          offset: 0.5,
          easing: "cubic-bezier(0.42, 0.06, 0.35, 1)",
        },
        {
          transform: "translate3d(-79%, -32%, 0) rotate(-7deg) scaleY(0.82) skewY(3.2deg)",
          opacity: 1,
          offset: 0.78,
          easing: "cubic-bezier(0.45, 0.05, 0.65, 0.9)",
        },
        {
          transform: "translate3d(-128%, -25%, 0) rotate(-9deg) scaleY(0.8) skewY(2deg)",
          opacity: 0,
          offset: 1,
        },
      ],
      { duration: 1300, easing: "linear", fill: "forwards" }
    );

    rememberAnimations("ribbon", [animation]);
  }

  /* ------------------------------------------------------------------------
     Steps 3–6 — each paper side folds open around its own hinge
     ------------------------------------------------------------------------ */
  const FLAP_MOTION = {
    top: { axis: "rotateX", direction: 1 },
    bottom: { axis: "rotateX", direction: -1 },
    left: { axis: "rotateY", direction: -1 },
    right: { axis: "rotateY", direction: 1 },
  };

  function animateFlap(side) {
    const flap = page.querySelector(`.flap--${side}`);
    const motion = FLAP_MOTION[side];
    if (!flap || !motion) return;

    const viewportMin = Math.min(window.innerWidth, window.innerHeight);
    const perspective = Math.max(1000, Math.min(1700, Math.round(viewportMin * 1.5)));
    const rotation = (degrees) =>
      `perspective(${perspective}px) ${motion.axis}(${(degrees * motion.direction).toFixed(2)}deg)`;

    const animation = flap.animate(
      [
        { transform: rotation(0), opacity: 1, offset: 0, easing: "cubic-bezier(0.3, 0.3, 0.35, 1)" },
        { transform: rotation(6), opacity: 1, offset: 0.15, easing: "cubic-bezier(0.42, 0.06, 0.3, 1)" },
        { transform: rotation(53), opacity: 1, offset: 0.54, easing: "cubic-bezier(0.4, 0.1, 0.35, 1)" },
        { transform: rotation(95), opacity: 0.9, offset: 0.86, easing: "ease-in" },
        { transform: rotation(112), opacity: 0, offset: 1 },
      ],
      { duration: 1200, easing: "linear", fill: "forwards" }
    );

    rememberAnimations(`flap-${side}`, [animation]);
  }

  /* ------------------------------------------------------------------------
     The seven-step opening
     ------------------------------------------------------------------------ */
  function advanceStage() {
    // Once the greeting is on screen, clicks on the background do nothing.
    // The only forward action is the "Далее" button.
    if (locked || stage === FINAL_STAGE) return;

    locked = true;
    window.clearTimeout(lockTimer);

    const next = stage + 1;
    applyState(next);

    if (next === 1) animateBowUntie();
    else if (next === 2) animateRibbonSlide();
    else if (next >= 3 && next <= 6) {
      animateFlap(["top", "bottom", "left", "right"][next - 3]);
    }

    lockTimer = window.setTimeout(() => {
      locked = false;
    }, LOCK_MS[next]);
  }

  /* ------------------------------------------------------------------------
     Serpentine garlands — drawn only in the final greeting state
     ------------------------------------------------------------------------ */
  const STREAMER_PATHS = [
    "M -12 6 C -9 -8 5 -11 11 -2 C 16 7 4 14 -3 8 C -10 2 -3 -6 3 -2",
    "M -15 2 C -11 -10 1 -12 6 -4 C 11 4 4 12 -2 8 C -8 4 -7 -4 0 -4 C 7 -4 12 2 18 6",
    "M -19 3 C -13 -10 -4 -10 0 0 C 4 10 12 11 19 -1",
    "M -18 7 C -14 -7 0 -9 4 -1 C 8 8 0 13 -5 8 C -9 4 -5 -1 0 0 C 8 2 10 10 19 6",
    "M -8 12 C -12 0 -2 -12 6 -7 C 14 -2 9 11 0 11 C -6 11 -6 3 0 0",
    "M -16 5 C -11 -6 -5 -6 2 1 C 9 8 14 5 18 -4",
  ];

  const STREAMER_COLORS = ["#e86b50", "#f0a03f", "#f2c84e", "#55b479", "#d94b43"];
  const CONFETTI_COLORS = ["#f0a03f", "#55b479", "#e86b50", "#f2c84e"];

  function svgEl(tag, attrs = {}) {
    const element = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, String(value)));
    return element;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildStreamers(force = false) {
    const bounds = page.getBoundingClientRect();
    const width = Math.round(bounds.width);
    const height = Math.round(bounds.height);
    if (width < 40 || height < 40) return;

    const signature = `${width}x${height}`;
    if (!force && signature === streamersSignature) return;
    streamersSignature = signature;

    streamersSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    streamersSvg.replaceChildren();

    const rng = mulberry32(20270107);
    const ornamentH = ornamentLayer.getBoundingClientRect().height || 80;
    const narrow = width < 520;
    const perSide = narrow ? 3 : width < 900 ? 4 : 5;
    const scaleMin = narrow ? 0.8 : 0.94;
    const scaleMax = narrow ? 1.22 : 1.56;
    const strokeWidth = Math.max(1.8, Math.min(2.9, 1.45 + Math.min(width, height) * 0.0026));
    streamersSvg.style.setProperty("--streamer-stroke", `${strokeWidth.toFixed(2)}px`);

    const bandMin = ornamentH * 0.24;
    const bandMax = Math.max(bandMin + 6, Math.min(ornamentH * 0.97, height * 0.19));
    const left = [width * 0.035, width * 0.385];
    const right = [width * 0.615, width * 0.965];

    function addCurl(x, y, band, side, rank) {
      const template = STREAMER_PATHS[Math.floor(rng() * STREAMER_PATHS.length)];
      const colourIndex = (rank + (band ? 2 : 0) + (side > 0 ? 2 : 0)) % 4;
      const stroke = STREAMER_COLORS[colourIndex];
      const scale = scaleMin + rng() * (scaleMax - scaleMin);
      const flip = rng() < 0.5 ? -1 : 1;
      const angle = (rng() - 0.5) * 42;
      const delay = 0.34 + band * 0.2 + (rank / Math.max(1, perSide)) * 0.38 + rng() * 0.08;

      const placed = svgEl("g", {
        transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${(
          scale * flip
        ).toFixed(2)} ${scale.toFixed(2)})`,
      });
      const floating = svgEl("g", { class: "streamer-float" });
      const path = svgEl("path", { class: "streamer", d: template });
      path.style.stroke = stroke;
      path.style.setProperty("--delay", `${delay.toFixed(2)}s`);

      floating.style.setProperty("--float-dur", `${(3.8 + rng() * 2.4).toFixed(2)}s`);
      floating.style.setProperty("--float-delay", `${(-rng() * 4.2).toFixed(2)}s`);
      floating.style.setProperty("--drift-x", `${((rng() - 0.5) * 5).toFixed(1)}px`);
      floating.style.setProperty("--drift-y", `${(-2.5 - rng() * 3.5).toFixed(1)}px`);
      floating.style.setProperty("--drift-r", `${((rng() - 0.5) * 6).toFixed(1)}deg`);

      floating.appendChild(path);
      placed.appendChild(floating);
      streamersSvg.appendChild(placed);
      path.style.setProperty("--len", `${path.getTotalLength().toFixed(1)}px`);

    }

    for (let band = 0; band < 2; band += 1) {
      for (const side of [-1, 1]) {
        const [start, end] = side < 0 ? left : right;

        for (let k = 0; k < perSide; k += 1) {
          const position = (k + 0.35 + rng() * 0.3) / perSide;
          let x = start + position * (end - start);
          x += (rng() - 0.5) * width * 0.022;

          let y = bandMin + rng() * (bandMax - bandMin);
          y += (rng() - 0.5) * ornamentH * 0.16;
          y = Math.max(ornamentH * 0.16, Math.min(bandMax, y));
          if (band === 1) y = height - y;

          addCurl(x, y, band, side, k);
        }
      }
    }

    // A little airborne confetti between the curls.
    const dotCount = narrow ? 8 : 14;
    for (let i = 0; i < dotCount; i += 1) {
      const band = i % 2;
      const x = width * (0.04 + rng() * 0.92);
      const yBand = ornamentH * (0.18 + rng() * 0.8);
      const y = band === 0 ? yBand : height - yBand;
      const radius = narrow ? 1.5 + rng() * 1.5 : 2 + rng() * 2;
      const dot = svgEl("circle", {
        class: "confetti-dot",
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: radius.toFixed(1),
        fill: CONFETTI_COLORS[Math.floor(rng() * CONFETTI_COLORS.length)],
      });
      dot.style.setProperty("--delay", `${(0.55 + rng() * 0.85).toFixed(2)}s`);
      streamersSvg.appendChild(dot);
    }
  }

  /* ------------------------------------------------------------------------
     Scene 2 — the Christmas room, its fire, candles and glowing ornaments
     ------------------------------------------------------------------------ */
  const TREE_W = 941;
  const TREE_H = 1672;
  const BALL_CENTER_X = 60;
  const BALL_CENTER_Y = 86;
  const FOUR_STAR =
    "M0 -1 C.12 -.22 .22 -.12 1 0 C.22 .12 .12 .22 0 1 C-.12 .22 -.22 .12 -1 0 C-.22 -.12 -.12 -.22 0 -1Z";

  // Gift + kitten sequence. The GIF is laid out on a 384 × 451 canvas and
  // plays once for 13.07 s; the matching still is shown for the 5 s pause.
  const CAT_GIF_SRC = "./assets/giphy_sticker.gif";
  const CAT_STILL_SRC = "./assets/giphy_sticker_last.png";
  const CAT_DURATION = 13070;
  const CAT_HOLD = 5000;
  const CAT_WIDTH_RATIO = 0.36;
  const CAT_FADE_MS = 380;
  const GIFT_LEAVE_MS = 340;

  // For twelve evenly spaced moments of the GIF: the horizontal centre and
  // the bottom edge of its visible pixels, in the GIF's own coordinates.
  // They let the kitten's visible feet — not the transparent canvas — follow
  // the green route from the mockup.
  const CAT_FRAME_BOUNDS = [
    [160.5, 198],
    [130, 279],
    [160.5, 372],
    [152, 402],
    [180.5, 406],
    [192, 422],
    [171.5, 406],
    [192, 411],
    [192, 444],
    [192, 451],
    [192, 427],
    [181, 418],
    [182.5, 422],
  ];

  // The route from the rug's left edge to the X-marked spot on the right,
  // expressed as fractions of the tree stage (941 × 1672 reference space).
  // A single cubic Bézier through the green line from the mockup.
  const CAT_ROUTE = [
    [0.3055, 0.7329],
    [0.39, 0.79],
    [0.44, 0.855],
    [0.6558, 0.8679],
  ];

  // Source coordinates are in pixels of bg-tree.jpg (941 × 1672).
  // box = width of the square SVG container in those same source pixels.
  const TREE_BALLS = [
    { x: 750, y: 320, box: 112, theme: 5, memory: 5, name: "Медный шарик" },
    { x: 590, y: 385, box: 112, theme: 6, memory: 6, name: "Аметистовый шарик" },
    { x: 514, y: 590, box: 104, theme: 7, memory: 7, name: "Серебряный шарик" },
    { x: 692, y: 585, box: 110, theme: 8, memory: 8, name: "Бирюзовый шарик" },
    { x: 602, y: 676, box: 114, theme: 0, memory: 0, name: "Рубиновый шарик" },
    { x: 744, y: 680, box: 112, theme: 1, memory: 1, name: "Золотой шарик" },
    { x: 648, y: 832, box: 116, theme: 9, memory: 9, name: "Розовый шарик" },
    { x: 800, y: 860, box: 130, theme: 2, memory: 2, name: "Изумрудный шарик" },
    { x: 572, y: 884, box: 116, theme: 3, memory: 3, name: "Жемчужный шарик" },
    { x: 730, y: 925, box: 122, theme: 4, memory: 4, name: "Синий шарик" },
  ];

  const BALL_THEMES = [
    {
      hi: "#ffd9c9",
      mid: "#c92b3d",
      low: "#861224",
      deep: "#3d0610",
      dark: "#210207",
      accent: "#ffd27a",
      motif: "snowflake",
    },
    {
      hi: "#fff8df",
      mid: "#e4b049",
      low: "#a56a1f",
      deep: "#58300a",
      dark: "#2c1705",
      accent: "#fff0b8",
      motif: "star",
    },
    {
      hi: "#ccf8e2",
      mid: "#229a72",
      low: "#0b5c4d",
      deep: "#033027",
      dark: "#011712",
      accent: "#ffe0a0",
      motif: "swirl",
    },
    {
      hi: "#ffffff",
      mid: "#f5e2c5",
      low: "#c39a6d",
      deep: "#765237",
      dark: "#3f2b1c",
      accent: "#efa66f",
      motif: "swirl",
    },
    {
      hi: "#dbeaff",
      mid: "#356fc8",
      low: "#173b80",
      deep: "#081c4c",
      dark: "#030e27",
      accent: "#ffe0a0",
      motif: "star",
    },
    {
      hi: "#ffe2c4",
      mid: "#d77a42",
      low: "#934018",
      deep: "#451a08",
      dark: "#230b03",
      accent: "#ffe6a8",
      motif: "snowflake",
    },
    {
      hi: "#f2dcff",
      mid: "#9459c7",
      low: "#592987",
      deep: "#2a0c45",
      dark: "#13041f",
      accent: "#ffd99b",
      motif: "star",
    },
    {
      hi: "#f5fbff",
      mid: "#b9cee2",
      low: "#6e8aa3",
      deep: "#344b61",
      dark: "#172632",
      accent: "#ffe7b3",
      motif: "snowflake",
    },
    {
      hi: "#d4fff2",
      mid: "#2eaaa8",
      low: "#0d656d",
      deep: "#05323b",
      dark: "#02181e",
      accent: "#ffe5a4",
      motif: "swirl",
    },
    {
      hi: "#ffe3df",
      mid: "#de617c",
      low: "#9a2b4d",
      deep: "#4c1028",
      dark: "#260711",
      accent: "#ffe2a0",
      motif: "star",
    },
  ];

  const MEMORIES = [
    {
      caption: "Ты — моё самое любимое чудо",
      note: "Пусть каждый новый год начинается с твоей улыбки.",
      image: "./assets/photos/1.jpg",
    },
    {
      caption: "С тобой даже зима теплее",
      note: "Ты — мой дом, куда всегда хочется возвращаться.",
      image: "./assets/photos/2.jpg",
    },
    {
      caption: "Каждый день с тобой — подарок",
      note: "Спасибо за смех, нежность и все наши «снова вместе».",
      image: "./assets/photos/3.jpg",
    },
    {
      caption: "Люблю тебя больше Нового года",
      note: "Пусть все твои желания обязательно сбудутся.",
      image: "./assets/photos/4.jpg",
    },
    {
      caption: "Моё самое заветное желание — ты",
      note: "С Новым годом, моя любимая Лида.",
      image: "./assets/photos/5.jpg",
    },
    {
      caption: "С тобой даже вечер — праздник",
      note: "Ты наполняешь каждый день теплом и светом.",
      image: "./assets/photos/6.jpg",
    },
    {
      caption: "Я выбираю тебя снова и снова",
      note: "И в каждом новом году — только тебя.",
      image: "./assets/photos/7.jpg",
    },
    {
      caption: "Твоя улыбка теплее солнца",
      note: "Пусть она сияет как можно чаще.",
      image: "./assets/photos/8.jpg",
    },
    {
      caption: "Наше лучшее приключение впереди",
      note: "С тобой я хочу увидеть весь мир.",
      image: "./assets/photos/9.jpg",
    },
    {
      caption: "Спасибо, что ты есть",
      note: "С Новым годом, моя любимая Лида. Люблю тебя.",
      image: "./assets/photos/10.jpg",
    },
  ];

  // Twinkles along the wreath, the mantel garland and the tree lights.
  const GARLAND_SPARKLES = [
    [47, 138, 11, 1.4, 2.8],
    [80, 80, 10, 0.2, 2.4],
    [148, 46, 12, 2.2, 3.1],
    [220, 74, 10, 0.9, 2.6],
    [292, 143, 12, 1.9, 3.0],
    [305, 218, 9, 0.4, 2.5],
    [259, 286, 11, 2.6, 2.9],
    [175, 302, 10, 1.2, 2.7],
    [96, 270, 9, 0.7, 2.3],
    [38, 214, 11, 2.0, 2.8],
    [42, 428, 10, 0.6, 2.5],
    [102, 442, 9, 1.8, 2.9],
    [165, 432, 11, 0.1, 2.4],
    [228, 458, 10, 2.5, 3.0],
    [286, 476, 10, 1.1, 2.6],
    [342, 481, 11, 0.5, 2.7],
    [416, 488, 10, 2.1, 2.8],
    [476, 452, 9, 1.5, 2.5],
    [512, 478, 10, 0.3, 2.6],
    [556, 642, 10, 0.9, 2.7],
    [608, 602, 9, 2.0, 2.4],
    [665, 562, 11, 1.3, 3.0],
    [735, 540, 10, 0.4, 2.6],
    [858, 548, 11, 2.4, 2.9],
    [905, 632, 9, 1.0, 2.4],
    [915, 735, 10, 0.2, 2.7],
    [886, 812, 10, 1.7, 2.6],
    [846, 884, 12, 0.8, 3.0],
    [772, 864, 10, 2.2, 2.8],
    [700, 878, 9, 1.4, 2.5],
    [640, 838, 11, 0.5, 2.7],
    [592, 802, 10, 1.9, 2.6],
    [543, 930, 11, 0.7, 2.8],
    [660, 974, 9, 2.6, 2.4],
    [800, 974, 11, 1.2, 2.9],
    [900, 902, 10, 0.1, 2.6],
    [718, 600, 9, 1.6, 2.3],
  ];

  function setElementInert(element, inert) {
    element.inert = inert;
    if (inert) element.setAttribute("inert", "");
    else element.removeAttribute("inert");
  }

  function buildBallMotif(theme, index) {
    const clip = `clip-path="url(#ballClip${index})"`;

    if (theme.motif === "snowflake") {
      return `<g ${clip} fill="none" stroke="${theme.accent}" stroke-width="1.6" stroke-linecap="round" opacity=".62">
        <path d="M60 55V117M32 70L88 102M88 70L32 102" />
        <path d="M52 61L60 69L68 61M52 111L60 103L68 111" opacity=".8" />
        <circle cx="60" cy="86" r="6" />
      </g>`;
    }

    if (theme.motif === "star") {
      return `<g ${clip} fill="${theme.accent}" opacity=".8">
        <path d="${FOUR_STAR}" transform="translate(60 86) scale(18)" />
        <path d="${FOUR_STAR}" transform="translate(42 105) scale(5.5)" />
        <path d="${FOUR_STAR}" transform="translate(79 63) scale(4.8)" />
        <circle cx="77" cy="107" r="1.5" />
        <circle cx="45" cy="69" r="1.2" />
      </g>`;
    }

    return `<g ${clip} fill="none" stroke="${theme.accent}" stroke-width="1.7" stroke-linecap="round" opacity=".62">
      <path d="M28 103C40 77 63 62 93 72" />
      <path d="M37 81C50 63 72 56 88 65" />
      <path d="M45 109C55 92 73 83 94 91" />
      <circle cx="83" cy="104" r="1.6" fill="${theme.accent}" stroke="none" />
    </g>`;
  }

  function buildBallMarkup(ball, index) {
    const theme = BALL_THEMES[ball.theme];
    return `<svg class="ball-svg" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ballGrad${index}" cx="34%" cy="28%" r="78%">
          <stop offset="0" stop-color="${theme.hi}" />
          <stop offset=".16" stop-color="${theme.hi}" />
          <stop offset=".36" stop-color="${theme.mid}" />
          <stop offset=".64" stop-color="${theme.low}" />
          <stop offset=".86" stop-color="${theme.deep}" />
          <stop offset="1" stop-color="${theme.dark}" />
        </radialGradient>
        <radialGradient id="ballHalo${index}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="rgba(255,199,116,.46)" />
          <stop offset=".55" stop-color="rgba(255,183,90,.18)" />
          <stop offset="1" stop-color="rgba(255,183,90,0)" />
        </radialGradient>
        <linearGradient id="ballCap${index}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#8f5f26" />
          <stop offset=".28" stop-color="#ffe8af" />
          <stop offset=".54" stop-color="#d6a052" />
          <stop offset=".8" stop-color="#fff1c8" />
          <stop offset="1" stop-color="#87551f" />
        </linearGradient>
        <clipPath id="ballClip${index}"><circle cx="60" cy="86" r="35.1" /></clipPath>
      </defs>
      <line x1="60" y1="2" x2="60" y2="34" stroke="rgba(255,222,166,.72)" stroke-width="1.5" />
      <circle class="tree-ball__halo" cx="60" cy="86" r="54" fill="url(#ballHalo${index})" />
      <circle class="tree-ball__pulse" cx="60" cy="86" r="39" fill="none" stroke="rgba(255,214,146,.62)" stroke-width="1.5" />
      <rect x="50" y="31" width="20" height="13" rx="3.5" fill="url(#ballCap${index})" stroke="rgba(66,34,8,.5)" stroke-width=".8" />
      <path d="M53 44Q60 52 67 44" fill="none" stroke="#f8d58d" stroke-width="2.1" stroke-linecap="round" />
      <circle cx="60" cy="86" r="36" fill="url(#ballGrad${index})" stroke="rgba(255,230,175,.5)" stroke-width=".9" />
      ${buildBallMotif(theme, index)}
      <path d="M37 68C43 59 51 55 60 54" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.4" stroke-linecap="round" />
      <ellipse cx="76" cy="105" rx="13" ry="6" fill="rgba(255,212,150,.16)" transform="rotate(-28 76 105)" />
      <g transform="translate(98 48) scale(8.5)"><path class="tree-ball__glint" d="${FOUR_STAR}" fill="#fff5d6" /></g>
      <g transform="translate(27 109) scale(6.5)"><path class="tree-ball__glint tree-ball__glint--late" d="${FOUR_STAR}" fill="#ffe6ad" /></g>
    </svg>`;
  }

  function buildTreeBalls() {
    treeBalls.replaceChildren();

    TREE_BALLS.forEach((ball, index) => {
      const button = document.createElement("button");
      const width = ball.box;
      const height = (ball.box * 140) / 120;
      const left = ball.x - width / 2;
      const top = ball.y - (ball.box * BALL_CENTER_Y) / 120;

      button.type = "button";
      button.className = "tree-ball";
      button.dataset.memory = String(ball.memory);
      button.dataset.ball = String(index);
      button.setAttribute(
        "aria-label",
        `${ball.name}. Открыть воспоминание: ${MEMORIES[ball.memory].caption}`
      );

      button.style.left = `${((left / TREE_W) * 100).toFixed(3)}%`;
      button.style.top = `${((top / TREE_H) * 100).toFixed(3)}%`;
      button.style.width = `${((width / TREE_W) * 100).toFixed(3)}%`;
      button.style.height = `${((height / TREE_H) * 100).toFixed(3)}%`;
      button.style.setProperty("--reveal-delay", `${(0.22 + index * 0.12).toFixed(2)}s`);
      button.style.setProperty("--sway-dur", `${(4.4 + index * 0.37).toFixed(2)}s`);
      button.style.setProperty("--sway-delay", `${(-index * 0.63).toFixed(2)}s`);
      button.style.setProperty("--halo-delay", `${(-index * 0.46).toFixed(2)}s`);
      button.style.setProperty("--pulse-delay", `${(-index * 0.55).toFixed(2)}s`);
      button.style.setProperty("--glint-delay", `${(-index * 0.37).toFixed(2)}s`);
      button.innerHTML = `<span class="tree-ball__swing">${buildBallMarkup(ball, index)}</span>`;

      button.addEventListener("click", () => openMemory(ball.memory, button));
      treeBalls.appendChild(button);
    });
  }

  function buildGarlandSparkles() {
    const fragment = document.createDocumentFragment();

    GARLAND_SPARKLES.forEach(([x, y, size, delay, duration]) => {
      const holder = svgEl("g", { transform: `translate(${x} ${y}) scale(${size})` });
      const sparkle = svgEl("path", { class: "garland-sparkle", d: FOUR_STAR });
      sparkle.style.setProperty("--delay", `${(-delay).toFixed(2)}s`);
      sparkle.style.setProperty("--dur", `${duration.toFixed(2)}s`);
      holder.appendChild(sparkle);
      fragment.appendChild(holder);
    });

    treeSparkles.replaceChildren(fragment);
  }

  function buildEmbers() {
    const rng = mulberry32(424242);
    const fragment = document.createDocumentFragment();
    const count = 16;

    for (let i = 0; i < count; i += 1) {
      const ember = document.createElement("span");
      const rise = 70 + rng() * Math.max(70, Math.min(window.innerHeight, 1000) * 0.1);
      ember.className = "ember fx-anim";
      ember.style.setProperty("--x", `${(4 + rng() * 92).toFixed(1)}%`);
      ember.style.setProperty("--bottom", `${(6 + rng() * 14).toFixed(1)}%`);
      ember.style.setProperty("--size", `${(1.7 + rng() * 2.1).toFixed(2)}px`);
      ember.style.setProperty("--dur", `${(1.7 + rng() * 1.7).toFixed(2)}s`);
      ember.style.setProperty("--delay", `${(-rng() * 3.5).toFixed(2)}s`);
      ember.style.setProperty("--dx", `${((rng() - 0.5) * 46).toFixed(1)}px`);
      ember.style.setProperty("--rise", `${rise.toFixed(0)}px`);
      fragment.appendChild(ember);
    }

    fireEmbers.replaceChildren(fragment);
  }

  /* ------------------------------------------------------------------------
     Memory window and switching between the card and the Christmas room
     ------------------------------------------------------------------------ */
  function renderMemory(nextIndex, { animate = true } = {}) {
    const total = MEMORIES.length;
    currentMemory = ((nextIndex % total) + total) % total;
    const memory = MEMORIES[currentMemory];

    memoryKicker.textContent = `Воспоминание ${String(currentMemory + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    memoryCaption.textContent = memory.caption;
    memoryNote.textContent = memory.note;

    if (memory.image) {
      memoryPhoto.src = memory.image;
      memoryPhoto.alt = memory.imageAlt || "Наше совместное фото";
      memoryPhoto.hidden = false;
      memoryPhotoBox.setAttribute("aria-label", memory.imageAlt || "Наше совместное фото");
    } else {
      memoryPhoto.hidden = true;
      memoryPhoto.removeAttribute("src");
      memoryPhoto.alt = "";
      memoryPhotoBox.setAttribute("aria-label", "Наше совместное фото");
    }

    memoryDotButtons.forEach((dot, index) => {
      const active = index === currentMemory;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });

    memoryAnimations.forEach((animation) => {
      try {
        animation.cancel();
      } catch {
        // already gone
      }
    });
    memoryAnimations = [];

    if (animate) {
      memoryAnimations.push(
        memoryBody.animate(
          [
            { opacity: 0, transform: "translate3d(0, 9px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          { duration: 420, easing: "cubic-bezier(0.22, 0.76, 0.2, 1)" }
        ),
        memoryPhotoBox.animate(
          [
            { opacity: 0.35, transform: "scale(0.985)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 440, easing: "cubic-bezier(0.22, 0.76, 0.2, 1)" }
        )
      );
    }

    if (memoryOpen) {
      appLive.textContent = `${memory.caption}. ${memory.note} Воспоминание ${currentMemory + 1} из ${total}.`;
    }
  }

  function createMemoryDots() {
    memoryDots.replaceChildren();
    memoryDotButtons.length = 0;

    MEMORIES.forEach((memory, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "memory-dot";
      dot.setAttribute("aria-label", `Воспоминание ${index + 1}: ${memory.caption}`);
      dot.addEventListener("click", () => renderMemory(index));
      memoryDotButtons.push(dot);
      memoryDots.appendChild(dot);
    });
  }

  function openMemory(index, trigger) {
    if (currentView !== "tree" || memoryOpen) return;

    lastMemoryTrigger = trigger || null;
    memoryOpen = true;
    renderMemory(index, { animate: false });

    memoryWindow.scrollTop = 0;
    memoryModal.classList.add("is-open");
    memoryModal.setAttribute("aria-hidden", "false");
    setElementInert(memoryModal, false);

    treeScene.classList.add("is-modal-open");
    treeScene.setAttribute("aria-hidden", "true");
    setElementInert(treeScene, true);

    window.clearTimeout(memoryFocusTimer);
    memoryFocusTimer = window.setTimeout(() => {
      if (memoryOpen) memoryClose.focus({ preventScroll: true });
    }, 160);

    appLive.textContent = `${MEMORIES[currentMemory].caption}. ${MEMORIES[currentMemory].note} Воспоминание ${currentMemory + 1} из ${MEMORIES.length}.`;
  }

  function closeMemory({ restoreFocus = true } = {}) {
    if (!memoryOpen) return;
    memoryOpen = false;

    window.clearTimeout(memoryFocusTimer);
    memoryAnimations.forEach((animation) => {
      try {
        animation.cancel();
      } catch {
        // already gone
      }
    });
    memoryAnimations = [];

    memoryModal.classList.remove("is-open");
    memoryModal.setAttribute("aria-hidden", "true");
    setElementInert(memoryModal, true);
    treeScene.classList.remove("is-modal-open");

    if (currentView === "tree") {
      treeScene.setAttribute("aria-hidden", "false");
      setElementInert(treeScene, false);
    }

    const trigger = lastMemoryTrigger;
    lastMemoryTrigger = null;
    if (restoreFocus && trigger && currentView === "tree") {
      window.setTimeout(() => {
        if (currentView === "tree" && !memoryOpen) trigger.focus({ preventScroll: true });
      }, 240);
    }
  }

  /* ------------------------------------------------------------------------
     The gift and the kitten
     ------------------------------------------------------------------------ */
  function laterDuringGift(callback, delay) {
    const timer = window.setTimeout(() => {
      giftTimers.delete(timer);
      callback();
    }, delay);
    giftTimers.add(timer);
    return timer;
  }

  function clearGiftTimers() {
    giftTimers.forEach((timer) => window.clearTimeout(timer));
    giftTimers.clear();
  }

  function clearCatMotion() {
    if (!catMotion) return;
    try {
      catMotion.cancel();
    } catch {
      // Already finished.
    }
    catMotion = null;
  }

  function clearCatMedia() {
    clearCatMotion();
    if (catGifEl) {
      catGifEl.remove();
      catGifEl = null;
    }
    catStill.hidden = true;
    catMover.style.transform = "";
  }

  function preloadCatMedia() {
    if (catPreload) return;
    const gif = new Image();
    const still = new Image();
    gif.src = CAT_GIF_SRC;
    still.src = CAT_STILL_SRC;
    catPreload = { gif, still };
  }

  function catRoutePoint(time) {
    const t = Math.max(0, Math.min(1, time));
    const mt = 1 - t;
    const b0 = mt * mt * mt;
    const b1 = 3 * mt * mt * t;
    const b2 = 3 * mt * t * t;
    const b3 = t * t * t;
    return [
      b0 * CAT_ROUTE[0][0] + b1 * CAT_ROUTE[1][0] + b2 * CAT_ROUTE[2][0] + b3 * CAT_ROUTE[3][0],
      b0 * CAT_ROUTE[0][1] + b1 * CAT_ROUTE[1][1] + b2 * CAT_ROUTE[2][1] + b3 * CAT_ROUTE[3][1],
    ];
  }

  function buildCatRoute() {
    const rect = treeStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const catW = rect.width * CAT_WIDTH_RATIO;
    const catH = (catW * 451) / 384;
    const lastBound = CAT_FRAME_BOUNDS.length - 1;

    // Each anchor is the bottom-centre of the transparent GIF canvas. It is
    // shifted so the visible kitten (measured per sampled frame) lands on
    // the route, even as the sticker grows and changes pose.
    const anchors = CAT_FRAME_BOUNDS.map(([centreX, bottom], index) => {
      const t = index / lastBound;
      const [routeX, routeY] = catRoutePoint(t);
      return {
        x: routeX * rect.width + (0.5 - centreX / 384) * catW,
        y: routeY * rect.height + (1 - bottom / 451) * catH,
      };
    });

    const start = anchors[0];
    const frames = anchors.map((anchor, index) => ({
      offset: index / lastBound,
      transform: `translate3d(${(anchor.x - start.x).toFixed(2)}px, ${(anchor.y - start.y).toFixed(2)}px, 0)`,
    }));

    return { start, frames };
  }

  function restoreGift({ announce = false } = {}) {
    clearGiftTimers();
    clearCatMedia();
    catTravel.classList.remove("is-visible");
    setElementInert(giftLayer, false);
    giftBox.disabled = false;
    giftLayer.classList.remove("is-hidden");
    giftBusy = false;

    if (announce) {
      appLive.textContent = "Подарок снова на месте. Его можно открыть ещё раз.";
    }
  }

  function resetGiftCycle({ announce = false } = {}) {
    catCycle += 1;
    restoreGift({ announce });
  }

  function finishCatCycle(cycle) {
    if (cycle !== catCycle || currentView !== "tree") return;

    if (catGifEl) catGifEl.hidden = true;
    catStill.hidden = false;
    appLive.textContent = "Котик остановился. Ещё пять секунд он просто постоит рядом.";

    laterDuringGift(() => {
      if (cycle !== catCycle || currentView !== "tree") return;
      catTravel.classList.remove("is-visible");
      appLive.textContent = "Котик уходит, а подарок возвращается.";

      laterDuringGift(() => {
        if (cycle !== catCycle || currentView !== "tree") return;
        restoreGift({ announce: true });
      }, CAT_FADE_MS);
    }, CAT_HOLD);
  }

  function runCatCycle(cycle) {
    if (cycle !== catCycle || currentView !== "tree") return;

    const route = buildCatRoute();
    if (!route) {
      resetGiftCycle();
      return;
    }

    clearCatMedia();
    catTravel.style.left = `${route.start.x.toFixed(2)}px`;
    catTravel.style.top = `${route.start.y.toFixed(2)}px`;
    catMover.style.transform = "translate3d(0, 0, 0)";
    catStill.hidden = true;

    const gif = document.createElement("img");
    gif.className = "tree-cat__gif";
    gif.alt = "";
    gif.draggable = false;
    gif.decoding = "async";
    catGifEl = gif;
    catMover.prepend(gif);

    let started = false;

    const begin = () => {
      if (started || cycle !== catCycle || currentView !== "tree") return;
      started = true;
      catTravel.classList.add("is-visible");
      catMotion = catMover.animate(route.frames, {
        duration: CAT_DURATION,
        easing: "linear",
        fill: "forwards",
      });
      appLive.textContent = "Из-за подарка появился котик. Он идёт по ковру вправо и немного вниз.";
      laterDuringGift(() => finishCatCycle(cycle), CAT_DURATION);
    };

    const fallback = () => {
      if (started || cycle !== catCycle || currentView !== "tree") return;
      started = true;
      clearCatMotion();
      if (catGifEl) {
        catGifEl.remove();
        catGifEl = null;
      }
      catStill.hidden = false;
      catTravel.classList.add("is-visible");
      finishCatCycle(cycle);
    };

    gif.addEventListener("load", begin, { once: true });
    gif.addEventListener("error", fallback, { once: true });
    gif.src = CAT_GIF_SRC;
    if (gif.complete) window.requestAnimationFrame(begin);
  }

  function startGiftCycle() {
    if (giftBusy || currentView !== "tree" || memoryOpen) return;

    giftBusy = true;
    catCycle += 1;
    const cycle = catCycle;
    clearGiftTimers();
    clearCatMedia();
    catTravel.classList.remove("is-visible");

    giftBox.disabled = true;
    setElementInert(giftLayer, true);
    giftLayer.classList.add("is-hidden");
    appLive.textContent = "Подарок исчезает…";

    laterDuringGift(() => runCatCycle(cycle), GIFT_LEAVE_MS);
  }

  /* ------------------------------------------------------------------------
     Background music on the Christmas-room scene
     ------------------------------------------------------------------------ */
  const MUSIC_VOLUME = 0.55;

  function updateMusicUi() {
    const on = musicWanted && musicPlaying;
    musicToggle.classList.toggle("is-muted", !on);
    musicToggle.setAttribute("aria-label", on ? "Выключить музыку" : "Включить музыку");
    musicToggle.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function fadeMusic(target, duration, onDone) {
    window.clearInterval(musicFadeTimer);
    musicFadeTimer = 0;
    const start = sceneMusic.volume;
    const startedAt = performance.now();
    musicFadeTimer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / Math.max(1, duration));
      sceneMusic.volume = Math.max(0, Math.min(1, start + (target - start) * progress));
      if (progress >= 1) {
        window.clearInterval(musicFadeTimer);
        musicFadeTimer = 0;
        if (onDone) onDone();
      }
    }, 40);
  }

  function startMusic() {
    if (!sceneMusic || !musicWanted) {
      updateMusicUi();
      return;
    }

    window.clearInterval(musicFadeTimer);
    musicFadeTimer = 0;

    if (!sceneMusic.paused) {
      musicPlaying = true;
      fadeMusic(MUSIC_VOLUME, 900);
      updateMusicUi();
      return;
    }

    sceneMusic.volume = 0;
    const attempt = sceneMusic.play();

    if (attempt && typeof attempt.then === "function") {
      attempt
        .then(() => {
          if (currentView !== "tree" || !musicWanted) {
            stopMusic();
            return;
          }
          musicPlaying = true;
          sceneMusic.volume = 0;
          fadeMusic(MUSIC_VOLUME, 1400);
          updateMusicUi();
        })
        .catch(() => {
          musicPlaying = false;
          sceneMusic.volume = 0;
          updateMusicUi();
        });
    } else {
      musicPlaying = true;
      fadeMusic(MUSIC_VOLUME, 1400);
      updateMusicUi();
    }
  }

  function stopMusic() {
    window.clearInterval(musicFadeTimer);
    musicFadeTimer = 0;
    const wasAudible = !sceneMusic.paused || musicPlaying;
    musicPlaying = false;
    updateMusicUi();

    if (!wasAudible) {
      sceneMusic.pause();
      sceneMusic.volume = 0;
      return;
    }

    fadeMusic(0, 500, () => {
      if (!musicPlaying) {
        sceneMusic.pause();
        sceneMusic.volume = 0;
      }
    });
  }

  function toggleMusic() {
    if (musicPlaying && musicWanted) {
      musicWanted = false;
      stopMusic();
      appLive.textContent = "Музыка выключена.";
      return;
    }

    musicWanted = true;
    if (currentView === "tree") {
      startMusic();
      appLive.textContent = "Музыка включается.";
    } else {
      updateMusicUi();
    }
  }

  function setView(nextView) {
    if (nextView === currentView) return;
    window.clearTimeout(viewFocusTimer);
    if (memoryOpen) closeMemory({ restoreFocus: false });
    if (nextView !== "tree") resetGiftCycle();

    currentView = nextView;
    document.body.dataset.view = nextView;
    const onTree = nextView === "tree";

    page.setAttribute("aria-hidden", onTree ? "true" : "false");
    setElementInert(page, onTree);
    treeScene.setAttribute("aria-hidden", onTree ? "false" : "true");
    setElementInert(treeScene, !onTree);

    if (onTree) {
      preloadCatMedia();
      startMusic();
      appLive.textContent =
        "Комната с ёлкой. На ёлке десять сияющих шариков — выберите любой, чтобы открыть воспоминание. На ковре лежит подарок, его можно открыть. Играет Last Christmas.";
      viewFocusTimer = window.setTimeout(() => {
        if (currentView === "tree" && !memoryOpen) treeScene.focus({ preventScroll: true });
      }, 900);
    } else {
      stopMusic();
      appLive.textContent = "Вы вернулись к открытке. Можно снова перейти к ёлке.";
      viewFocusTimer = window.setTimeout(() => {
        if (currentView === "card" && stage === FINAL_STAGE) goNext.focus({ preventScroll: true });
      }, 900);
    }
  }

  function updateCtaPosition() {
    const greeting = page.querySelector(".greeting");
    if (!greeting) return;
    const gap = Math.max(12, Math.min(32, window.innerHeight * 0.028));
    const offset = Math.round((greeting.offsetHeight / 2 + gap) * 10) / 10;
    page.style.setProperty("--cta-offset", `${offset}px`);
  }

  function handleSceneKeydown(event) {
    if (memoryOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMemory();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderMemory(currentMemory - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderMemory(currentMemory + 1);
      }
      return;
    }

    if (event.key === "Escape" && currentView === "tree") {
      event.preventDefault();
      setView("card");
    }
  }

  /* ------------------------------------------------------------------------
     Responsive updates
     ------------------------------------------------------------------------ */
  let resizeTimer = 0;

  function handleResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (giftBusy) resetGiftCycle();
      buildStreamers();
      updateCtaPosition();
    }, 150);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  applyState(0, { announce: false });
  buildStreamers(true);
  buildTreeBalls();
  buildGarlandSparkles();
  buildEmbers();
  createMemoryDots();
  renderMemory(0, { animate: false });
  updateCtaPosition();
  setElementInert(treeScene, true);
  setElementInert(memoryModal, true);
  document.body.dataset.view = "card";
  sceneMusic.volume = 0;
  updateMusicUi();

  advance.addEventListener("click", advanceStage);
  goNext.addEventListener("click", (event) => {
    event.stopPropagation();
    if (stage !== FINAL_STAGE || locked || currentView !== "card") return;
    setView("tree");
  });
  backToCard.addEventListener("click", () => {
    if (currentView === "tree" && !memoryOpen) setView("card");
  });
  memoryClose.addEventListener("click", () => closeMemory());
  memoryBackdrop.addEventListener("click", () => closeMemory());
  memoryPrev.addEventListener("click", () => renderMemory(currentMemory - 1));
  memoryNext.addEventListener("click", () => renderMemory(currentMemory + 1));
  musicToggle.addEventListener("click", toggleMusic);
  giftBox.addEventListener("click", (event) => {
    event.stopPropagation();
    startGiftCycle();
  });
  document.addEventListener("keydown", handleSceneKeydown);
  window.addEventListener("resize", handleResize);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateCtaPosition).catch(() => {});
  }
})();
