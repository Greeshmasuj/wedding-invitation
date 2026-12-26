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

/* ==============================================================
   Interactive touches (phone, tablet and desktop).
   Set any flag to false to turn that touch off.
   ============================================================== */
(function interactive() {
  const TOUCH = {
    tapBurst: true,     // gold sparkles burst from wherever the visitor taps
    countdownSpin: true,// tap a countdown number to flip it
    heartBurst: true,   // tap the wedding date or the footer names for a burst of hearts
    tilt: true,         // photos tilt toward the pointer (mouse only)
    magnetic: true,     // buttons lean toward the pointer (mouse only)
    trail: true,        // a sparkle trail follows the mouse (mouse only)
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Sparks that burst outward from a point on the screen
  function burst(x, y, { n = 8, char = "", cls = "" } = {}) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "burst-dot " + cls + (char ? " burst-char" : "");
      if (char) s.textContent = char;
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const d = 40 + Math.random() * 55;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }
  const centreOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // 1. Tap anywhere: gold sparkles burst out
  if (TOUCH.tapBurst) {
    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input, textarea, select, .opening, .lightbox, .tree-overlay, .music, .music-prompt, #wish-form-wrap")) return;
      firework(e.clientX, e.clientY);
    });
  }

  // 2. Countdown: tap a number to flip it
  if (TOUCH.countdownSpin) {
    document.querySelectorAll(".countdown > div").forEach((box) => {
      box.addEventListener("click", () => {
        const num = box.querySelector("strong");
        num.classList.remove("spin");
        void num.offsetWidth;
        num.classList.add("spin");
        const [x, y] = centreOf(num);
        burst(x, y, { n: 6 });
      });
    });
  }

  // 3. Wedding date and footer names: tap for hearts
  if (TOUCH.heartBurst) {
    document.querySelectorAll(".muh-date, .footer h2").forEach((el) => {
      el.addEventListener("click", () => {
        const [x, y] = centreOf(el);
        burst(x, y, { n: 10, char: "♥", cls: "heart" });
      });
    });
  }

  if (fine) {
    // 4. Photos tilt toward the mouse
    if (TOUCH.tilt) {
      document.querySelectorAll(".couple-photo img, .story-oval img, .vb-media img, .moment-strip img").forEach((img) => {
        img.addEventListener("pointermove", (e) => {
          const r = img.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          img.style.transform = `perspective(800px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) scale(1.03)`;
        });
        img.addEventListener("pointerleave", () => { img.style.transform = ""; });
      });
    }

    // 5. Buttons lean toward the mouse
    if (TOUCH.magnetic) {
      document.querySelectorAll(".btn, .couple-btn, .vb-btn").forEach((b) => {
        b.addEventListener("pointermove", (e) => {
          const r = b.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
          b.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
        b.addEventListener("pointerleave", () => { b.style.transform = ""; });
      });
    }

    // 6. A sparkle trail follows the mouse
    if (TOUCH.trail) {
      let last = 0;
      document.addEventListener("pointermove", (e) => {
        const now = performance.now();
        if (now - last < 45) return;
        last = now;
        const s = document.createElement("span");
        s.className = "trail-dot";
        s.style.left = e.clientX + "px";
        s.style.top = e.clientY + "px";
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 700);
      });
    }
  }
})();


/* ==============================================================
   Fireworks, transitions, the timeline and the continue buttons.
   ============================================================== */
const COLOURS = ["#f7d98b", "#e8c46a", "#fff3c4", "#e88a9a", "#c9a24a", "#f5efe2"];
function firework(x, y, n = 18) {
  const core = document.createElement("span");
  core.className = "fw-core";
  core.style.left = x + "px";
  core.style.top = y + "px";
  document.body.appendChild(core);
  setTimeout(() => core.remove(), 500);
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.className = "fw-p";
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.3;
    const d = 60 + Math.random() * 70;
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.setProperty("--c", COLOURS[i % COLOURS.length]);
    p.style.setProperty("--dx", Math.cos(a) * d + "px");
    p.style.setProperty("--dy", Math.sin(a) * d + "px");
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }
}

(function continueFlow() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Transition effects for each continue button
  function runFx(type, done) {
    const wrap = document.createElement("div");
    wrap.className = "fx fx-" + type;
    document.body.appendChild(wrap);
    const finish = (ms) => setTimeout(() => { wrap.remove(); done(); }, ms);

    if (type === "fireworks") {
      let k = 0;
      const t = setInterval(() => {
        firework(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.12 + Math.random() * 0.45), 22);
        if (++k >= 6) clearInterval(t);
      }, 260);
      return finish(2000);
    }
    if (type === "timetravel") {
      const years = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
      const num = document.createElement("div");
      num.className = "fx-year";
      const note = document.createElement("p");
      note.className = "fx-note";
      note.textContent = "Where our story began";
      wrap.append(num, note);
      years.forEach((y, i) => setTimeout(() => {
        num.textContent = y;
        num.classList.remove("pulse"); void num.offsetWidth; num.classList.add("pulse");
      }, i * 170));
      setTimeout(() => note.classList.add("show"), years.length * 170 + 150);
      return finish(years.length * 170 + 1500);
    }
    if (type === "hearts") {
      for (let i = 0; i < 18; i++) {
        const h = document.createElement("span");
        h.className = "fx-heart";
        h.textContent = "♥";
        h.style.left = Math.random() * 100 + "%";
        h.style.fontSize = (14 + Math.random() * 16) + "px";
        h.style.animationDelay = (Math.random() * 0.8).toFixed(2) + "s";
        h.style.animationDuration = (1.6 + Math.random() * 1).toFixed(2) + "s";
        wrap.appendChild(h);
      }
      return finish(2600);
    }
    if (type === "ring") { wrap.appendChild(Object.assign(document.createElement("div"), { className: "fx-ring" })); return finish(1300); }
    if (type === "flash") { wrap.appendChild(Object.assign(document.createElement("div"), { className: "fx-flash" })); return finish(950); }
    if (type === "ribbon") {
      for (let i = 0; i < 3; i++) wrap.appendChild(Object.assign(document.createElement("div"), { className: "fx-line" }));
      return finish(1500);
    }
    return finish(0);
  }

  /* ---------- Our story film: plays once, after the time travel ---------- */
  const SCENES = [
    { y: "2019", t: "First meet", s: "", b: 0 },
    { y: "2020", t: "Family friends", s: "", b: 1 },
    { y: "2021", t: "Talking it through", s: "Clearing every doubt, and questions about studies and career", b: 2 },
    { y: "2022", t: "Opened up", s: "", b: 3 },
    { y: "2023", t: "Family accepted", s: "", b: 0 },
    { y: "2024", t: "The long-distance journey begins", s: "", b: 1 },
    { y: "2025", t: "Working for our future", s: "Far apart, held together by calls and chats", b: 2 },
    { y: "2026", t: "The marriage is fixed", s: "", b: 3 },
    { y: "2027", t: "Finally together", s: "From family friends to forever", b: 4 },
  ];
  const SCENE_MS = 2800;
  const screen = document.getElementById("sf-screen");
  const goWrap = document.querySelector(".sf-go");
  let sceneTimer = null, current = -1;

  function showScene(i) {
    clearTimeout(sceneTimer);
    if (i >= SCENES.length) { goWrap && goWrap.classList.add("show"); return; }
    current = i;
    const s = SCENES[i];
    screen.innerHTML = `
      <div class="sf-scene sf-b${s.b}">
        <div class="sf-year">${s.y}</div>
        <div class="sf-title">${s.t}</div>
        ${s.s ? `<p class="sf-text">${s.s}</p>` : ""}
        <span class="sf-bar" style="animation-duration:${SCENE_MS}ms"></span>
      </div>`;
    requestAnimationFrame(() => screen.querySelector(".sf-scene").classList.add("on"));
    sceneTimer = setTimeout(() => showScene(i + 1), SCENE_MS);
  }
  function playFilm() {
    if (reduced) { screen.innerHTML = `<div class="sf-scene sf-b4 on"><div class="sf-year">2027</div><div class="sf-title">Finally together</div><p class="sf-text">From family friends to forever</p></div>`; goWrap && goWrap.classList.add("show"); return; }
    showScene(0);
  }
  // Tap the film to skip to the next scene
  screen && screen.addEventListener("click", () => { if (current >= 0 && current < SCENES.length) showScene(current + 1); });

  // When the visitor reaches Our Story: travel back to 2019, then the film plays
  const storySec = document.getElementById("story");
  if (storySec && screen) {
    let played = false;
    const start = () => { if (played) return; played = true; runFx("timetravel", playFilm); };
    if (reduced) start();
    else if ("IntersectionObserver" in window) {
      const io3 = new IntersectionObserver((en) => { if (en[0].isIntersecting) { start(); io3.disconnect(); } }, { threshold: 0.35 });
      io3.observe(storySec);
    }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-next]");
    if (!b || b.dataset.busy) return;
    e.preventDefault();
    const target = document.querySelector(b.dataset.next);
    const go = () => { if (target) target.scrollIntoView({ behavior: "smooth", block: "start" }); delete b.dataset.busy; };
    b.dataset.busy = "1";
    if (reduced) return go();
    runFx(b.dataset.fx || "ring", go);
  });
})();
