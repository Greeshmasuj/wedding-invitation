/* ==============================================================
   js/extras.js — extra interactive motion (phone, tablet and desktop).
   Turn a feature off by setting its flag to false.
   ============================================================== */
(function () {
  "use strict";
  const EXTRA = {
    clickRipple: true,    // a ripple spreads from each button you press
    spotlight: true,      // a soft light follows the pointer over the couple cards (mouse only)
  };
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (REDUCED) return;

  // Ripple on press for buttons
  if (EXTRA.clickRipple) {
    document.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".btn, .couple-btn, .vb-btn, .scroll-btn, .op-btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height);
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = d + "px";
      s.style.left = e.clientX - r.left - d / 2 + "px";
      s.style.top = e.clientY - r.top - d / 2 + "px";
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    });
  }

  // Spotlight that follows the mouse over each couple card
  if (EXTRA.spotlight && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".couple-row").forEach((row) => {
      row.addEventListener("pointermove", (e) => {
        const r = row.getBoundingClientRect();
        row.style.setProperty("--mx", e.clientX - r.left + "px");
        row.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }
})();

/* Gold sparkles drifting up over the home photo. They appear after the opening has lifted. */
(function sparkles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = document.querySelector(".hero");
  if (!hero) return;
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = 40 + Math.random() * 60 + "%";
    s.style.setProperty("--dur", (5 + Math.random() * 5).toFixed(1) + "s");
    s.style.setProperty("--d", (1.6 + Math.random() * 3).toFixed(1) + "s");
    s.style.setProperty("--size", (2 + Math.random() * 3).toFixed(1) + "px");
    hero.appendChild(s);
  }
})();

/* Home names: split into letters so each one can animate in turn */
(function nameLetters() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0;
  document.querySelectorAll(".hero .names > span").forEach((span) => {
    const text = span.textContent;
    span.textContent = "";
    [...text].forEach((ch) => {
      const l = document.createElement("span");
      l.className = "ch";
      l.setAttribute("aria-hidden", "true");
      l.style.setProperty("--i", i++);
      l.textContent = ch;
      span.appendChild(l);
    });
  });
})();
