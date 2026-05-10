/**
 * Hero: one image per "stop" — move to a new spot → previous fades out slowly, new fades in.
 * Set IMAGE_POOL to your assets.
 */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

  const hero = document.getElementById("hero");
  const spray = document.querySelector(".spray");
  if (!(hero instanceof HTMLElement)) return;
  if (!(spray instanceof HTMLElement)) return;

  const IMAGE_POOL = [
    "https://picsum.photos/seed/trail-01/800/500",
    "https://picsum.photos/seed/trail-02/800/500",
    "https://picsum.photos/seed/trail-03/800/500",
    "https://picsum.photos/seed/trail-04/800/500",
    "https://picsum.photos/seed/trail-05/800/500",
    "https://picsum.photos/seed/trail-06/800/500",
    "https://picsum.photos/seed/trail-07/800/500",
    "https://picsum.photos/seed/trail-08/800/500",
  ];

  /** Pixels moved before a new card appears */
  const MIN_MOVE = 52;
  /** Minimum ms between spawns (prevents flood on tiny jitter) */
  const MIN_INTERVAL_MS = 120;
  /** How long old cards take to disappear */
  const FADE_OUT_MS = 3600;

  let imgIndex = 0;
  /** 上一张已放置的中心 X，用来叠出「水平一条带」的错开重叠 */
  let prevPlacedCX = null;
  let spawnN = 0;
  let lastSpawnX = -1e9;
  let lastSpawnY = -1e9;
  let lastSpawnTime = 0;

  function nextUrl() {
    const u = IMAGE_POOL[imgIndex % IMAGE_POOL.length];
    imgIndex += 1;
    return u;
  }

  function retireAll() {
    const imgs = spray.querySelectorAll(".spray__img.is-active:not(.is-out)");
    for (const node of imgs) {
      if (!(node instanceof HTMLElement)) continue;
      node.classList.add("is-out");
      window.setTimeout(() => node.remove(), FADE_OUT_MS + 80);
    }
  }

  function spawnAt(clientX, clientY) {
    const w = Math.min(138, Math.max(72, window.innerWidth * 0.108));
    const h = (w * 10) / 16;

    spawnN += 1;

    // 垂直：轻微波浪错开（参考图里上下错落）
    const dy =
      Math.sin(spawnN * 0.78) * 16 + ((spawnN % 3) - 1) * 7 + (spawnN % 2 === 0 ? 4 : -4);

    // 水平：在指针附近小幅散开 + 与上一张叠压（水平错开、互相盖住一部分）
    let cx = clientX + ((spawnN % 5) - 2) * 10;
    if (prevPlacedCX !== null) {
      const dir = Math.sign(clientX - prevPlacedCX) || Math.sign(lastSpawnX - prevPlacedCX) || 1;
      const overlapStep = w * 0.82;
      const chainX = prevPlacedCX + dir * overlapStep;
      // 叠在「链条」和当前指针之间，避免一下子飘太远
      cx = chainX * 0.62 + clientX * 0.38 + ((spawnN % 4) - 1.5) * 6;
    }
    prevPlacedCX = cx;

    const cy = clientY + dy;

    let x = cx - w / 2;
    let y = cy - h / 2;
    x = Math.max(8, Math.min(window.innerWidth - w - 8, x));
    y = Math.max(8, Math.min(window.innerHeight - h - 8, y));

    const im = document.createElement("img");
    im.className = "spray__img";
    im.alt = "";
    im.decoding = "async";
    im.loading = "eager";
    im.src = nextUrl();
    im.style.setProperty("--x", `${x}px`);
    im.style.setProperty("--y", `${y}px`);
    im.style.setProperty("--w", `${w}px`);
    im.style.zIndex = String(10 + spawnN);

    const rot = (Math.random() - 0.5) * 3.5;
    im.style.setProperty("--r", `${rot.toFixed(2)}deg`);

    spray.appendChild(im);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => im.classList.add("is-active"));
    });
  }

  function trySpawn(e) {
    const now = performance.now();
    if (now - lastSpawnTime < MIN_INTERVAL_MS) return;

    const dx = e.clientX - lastSpawnX;
    const dy = e.clientY - lastSpawnY;
    if (dx * dx + dy * dy < MIN_MOVE * MIN_MOVE) return;

    lastSpawnX = e.clientX;
    lastSpawnY = e.clientY;
    lastSpawnTime = now;

    retireAll();
    spawnAt(e.clientX, e.clientY);
  }

  hero.addEventListener("pointermove", trySpawn, { passive: true });

  hero.addEventListener("pointerenter", (e) => {
    lastSpawnX = e.clientX;
    lastSpawnY = e.clientY;
    lastSpawnTime = 0;
    prevPlacedCX = null;
  });

  hero.addEventListener("pointerleave", () => {
    retireAll();
    lastSpawnX = -1e9;
    lastSpawnY = -1e9;
    prevPlacedCX = null;
  });
})();
