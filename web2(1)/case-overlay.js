/**
 * Work 案例：点击后顶栏固定，内容区从上方滑入（下拉出现）；支持多张图纵向拼接。
 */
(() => {
  const overlay = document.querySelector("[data-case-overlay]");
  const sheet = document.querySelector("[data-case-sheet]");
  const slices = overlay ? overlay.querySelectorAll(".case-overlay__slice") : null;
  const menuBtn = overlay?.querySelector(".case-overlay__menu");
  const nav = document.getElementById("case-overlay-nav");
  const menuWrap = overlay?.querySelector(".case-overlay__menu-wrap");
  const scrollBox = overlay?.querySelector(".case-overlay__scroll");
  const openers = document.querySelectorAll("a[data-case-part1]");

  if (
    !(overlay instanceof HTMLElement) ||
    !(sheet instanceof HTMLElement) ||
    !slices ||
    slices.length < 3 ||
    !menuBtn ||
    !nav ||
    !menuWrap ||
    openers.length === 0
  )
    return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setBodyLock(on) {
    document.body.classList.toggle("has-case-overlay", on);
  }

  function closeNav() {
    nav.setAttribute("hidden", "");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  function setSliceSources(alt, p1, p2, p3) {
    const parts = [p1, p2, p3];
    for (let i = 0; i < 3; i++) {
      const el = slices[i];
      if (!(el instanceof HTMLImageElement)) continue;
      el.src = parts[i] || "";
      el.alt = i === 0 ? alt || "" : "";
    }
  }

  function openCase(p1, p2, p3, alt) {
    setSliceSources(alt, p1, p2, p3);
    overlay.removeAttribute("hidden");
    overlay.setAttribute("aria-hidden", "false");
    setBodyLock(true);
    closeNav();
    if (scrollBox instanceof HTMLElement) scrollBox.scrollTop = 0;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.add("is-open");
      });
    });
  }

  function clearSlices() {
    for (const el of slices) {
      if (el instanceof HTMLImageElement) {
        el.removeAttribute("src");
        el.alt = "";
      }
    }
  }

  function closeCase() {
    closeNav();
    overlay.classList.remove("is-open");

    const done = () => {
      overlay.setAttribute("hidden", "");
      overlay.setAttribute("aria-hidden", "true");
      setBodyLock(false);
      clearSlices();
    };

    if (reduceMotion) {
      done();
      return;
    }

    const onEnd = (e) => {
      if (e.target !== sheet || e.propertyName !== "transform") return;
      sheet.removeEventListener("transitionend", onEnd);
      if (!overlay.classList.contains("is-open")) done();
    };
    sheet.addEventListener("transitionend", onEnd);
    window.setTimeout(() => {
      if (!overlay.classList.contains("is-open") && !overlay.hasAttribute("hidden")) done();
    }, 700);
  }

  for (const a of openers) {
    if (!(a instanceof HTMLAnchorElement)) continue;
    a.addEventListener("click", (e) => {
      const p1 = a.getAttribute("data-case-part1");
      const p2 = a.getAttribute("data-case-part2");
      const p3 = a.getAttribute("data-case-part3");
      if (!p1 || !p2 || !p3) return;
      e.preventDefault();
      openCase(p1, p2, p3, a.getAttribute("data-case-alt") || "");
    });
  }

  overlay.querySelectorAll("[data-case-close]").forEach((el) => {
    el.addEventListener("click", () => {
      closeCase();
    });
  });

  overlay.querySelectorAll("[data-case-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      closeCase();
    });
  });

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const show = nav.hasAttribute("hidden");
    if (show) {
      nav.removeAttribute("hidden");
      menuBtn.setAttribute("aria-expanded", "true");
    } else {
      closeNav();
    }
  });

  document.addEventListener("click", (e) => {
    if (!overlay.classList.contains("is-open")) return;
    if (e.target instanceof Node && menuWrap.contains(e.target)) return;
    closeNav();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) {
      closeNav();
      closeCase();
    }
  });
})();
