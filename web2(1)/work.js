/**
 * Work: full-width list; 16:9 preview appears near hover position.
 */
(() => {
  const section = document.querySelector(".work");
  const media = section ? section.querySelector(".work__media") : null;
  const img = section ? section.querySelector(".work__media-img") : null;
  const items = section ? section.querySelectorAll(".work__item") : null;
  if (!(section instanceof HTMLElement) || !(media instanceof HTMLElement) || !(img instanceof HTMLImageElement) || !items || items.length === 0)
    return;

  let hideTimer = 0;
  let lastX = 0;
  let lastY = 0;

  function clearHide() {
    window.clearTimeout(hideTimer);
  }

  function scheduleHide() {
    clearHide();
    hideTimer = window.setTimeout(() => {
      media.classList.remove("is-visible");
      for (const el of items) {
        el.classList.remove("is-active");
      }
    }, 80);
  }

  function showFor(li) {
    clearHide();
    for (const el of items) {
      el.classList.toggle("is-active", el === li);
    }
    const src = li.getAttribute("data-work-img");
    if (src && img.getAttribute("src") !== src) {
      img.style.opacity = "0";
      const next = new Image();
      next.onload = () => {
        img.src = src;
        requestAnimationFrame(() => {
          img.style.opacity = "1";
        });
      };
      next.onerror = () => {
        img.style.opacity = "1";
      };
      next.src = src;
    }
    media.classList.add("is-visible");
  }

  function placeAt(clientX, clientY) {
    lastX = clientX;
    lastY = clientY;

    // Use current rendered size for accurate clamping.
    const rect = media.getBoundingClientRect();
    const w = rect.width || 552;
    const h = rect.height || (w * 9) / 16;
    const pad = 12;

    const desiredX = clientX + 24;
    const desiredY = clientY - h * 0.5;

    const x = Math.max(pad, Math.min(window.innerWidth - w - pad, desiredX));
    const y = Math.max(pad, Math.min(window.innerHeight - h - pad, desiredY));

    media.style.setProperty("--mx", `${x}px`);
    media.style.setProperty("--my", `${y}px`);
  }

  section.addEventListener("mouseenter", clearHide);
  section.addEventListener("mouseleave", scheduleHide);
  section.addEventListener(
    "mousemove",
    (e) => {
      // Only move the preview when visible.
      if (!media.classList.contains("is-visible")) return;
      placeAt(e.clientX, e.clientY);
    },
    { passive: true }
  );

  section.addEventListener("focusin", (e) => {
    const li = e.target instanceof Element ? e.target.closest(".work__item") : null;
    if (li instanceof HTMLElement) {
      clearHide();
      showFor(li);
      // Anchor preview near the focused row (center-right of the row)
      const r = li.getBoundingClientRect();
      placeAt(r.right, r.top + r.height / 2);
    }
  });

  section.addEventListener("focusout", (e) => {
    const next = e.relatedTarget;
    if (next instanceof Node && section.contains(next)) return;
    scheduleHide();
  });

  for (const li of items) {
    if (!(li instanceof HTMLElement)) continue;
    li.addEventListener("mouseenter", (e) => {
      showFor(li);
      if (e instanceof MouseEvent) placeAt(e.clientX, e.clientY);
    });
  }
})();
