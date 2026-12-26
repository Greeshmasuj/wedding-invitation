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
