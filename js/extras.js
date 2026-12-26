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

  /* ---------- Our story film: a video in a full-screen screen ---------- */
  const FILM_SRC = "assets/story-film.mp4";

  function openFilm() {
    const scr = document.createElement("div");
    scr.className = "film-screen";
    scr.setAttribute("role", "dialog");
    scr.setAttribute("aria-label", "Our story film");
    scr.innerHTML = `
      <video class="film-video" src="${FILM_SRC}" playsinline muted preload="auto"></video>
      <button class="film-close" type="button" aria-label="Close film">&times;</button>
      <button class="film-skip" type="button">Skip</button>
      <div class="film-end">
        <p class="film-end-line">Finally together</p>
        <button class="go-btn" type="button" data-next="#couple" data-fx="hearts">Meet the couple</button>
      </div>`;
    document.body.appendChild(scr);
    document.body.style.overflow = "hidden";
    const video = scr.querySelector(".film-video");
    const endBox = scr.querySelector(".film-end");
    const skipBtn = scr.querySelector(".film-skip");
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const close = () => {
      video.pause();
      scr.classList.remove("on");
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      setTimeout(() => scr.remove(), 500);
    };
    const finish = () => { skipBtn.hidden = true; endBox.classList.add("show"); };
    document.addEventListener("keydown", onKey);
    scr.querySelector(".film-close").addEventListener("click", close);
    // Tap the film to pause or play it
    video.addEventListener("click", () => { if (video.paused) video.play(); else video.pause(); });
    skipBtn.addEventListener("click", (e) => { e.stopPropagation(); video.pause(); finish(); });
    video.addEventListener("ended", finish);
    video.addEventListener("error", finish);
    // The Meet button closes the film; the shared handler below scrolls to the couple
    endBox.querySelector(".go-btn").addEventListener("click", close);
    requestAnimationFrame(() => scr.classList.add("on"));
    // The film is muted, so it can start without a fresh tap
    const p = video.play();
    if (p && p.catch) p.catch(finish);
  }

  // "Click here to see where it began": time travel to 2019, then the film
  const seeBegan = document.getElementById("see-began");
  if (seeBegan) {
    seeBegan.addEventListener("click", () => {
      if (seeBegan.dataset.busy) return;
      seeBegan.dataset.busy = "1";
      const go = () => { delete seeBegan.dataset.busy; openFilm(); };
      if (reduced) go(); else runFx("timetravel", go);
    });
  }

  /* ---------- Venue: pop-up that opens the memories page ---------- */
  const STORY_TEXT = "We met in a way we still find hard to believe, and from that first conversation, we knew something special was beginning. Now, after years of shared laughter, adventures, and everyday moments, we're excited to celebrate our next chapter with the people who matter most to us.";

  function openMemories() {
    const page = document.createElement("div");
    page.className = "memories";
    page.setAttribute("role", "dialog");
    page.setAttribute("aria-label", "Our cherished moments");
    page.innerHTML = `
      <button class="memories-close" type="button" aria-label="Close">&times;</button>
      <div class="memories-inner">
        <p class="kicker">Memories</p>
        <h2 class="memories-title">Cherished Moments</h2>
        <img class="memories-photo" src="assets/moments/m_7.jpg" alt="Cherished moments of the couple" width="1200" height="800">
        <p class="memories-text" id="memories-text"></p>
      </div>`;
    document.body.appendChild(page);
    document.body.style.overflow = "hidden";
    let typeTimer = null;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const close = () => {
      clearTimeout(typeTimer);
      page.classList.remove("on");
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      setTimeout(() => page.remove(), 500);
    };
    document.addEventListener("keydown", onKey);
    page.querySelector(".memories-close").addEventListener("click", close);
    requestAnimationFrame(() => page.classList.add("on"));

    // Typewriter: the Our Story description, one letter at a time
    const out = page.querySelector("#memories-text");
    if (reduced) { out.textContent = STORY_TEXT; return; }
    out.classList.add("typing");
    let i = 0;
    const step = () => {
      out.textContent = STORY_TEXT.slice(0, ++i);
      if (i < STORY_TEXT.length) typeTimer = setTimeout(step, 32);
      else out.classList.remove("typing");
    };
    typeTimer = setTimeout(step, 600);
  }

  function showVenuePop() {
    const pop = document.createElement("div");
    pop.className = "venue-pop";
    pop.innerHTML = `
      <div class="venue-pop-card" role="dialog" aria-label="See our cherished moments">
        <p class="kicker">Memories</p>
        <h3 class="venue-pop-title">Our cherished moments</h3>
        <p class="venue-pop-text">Take a look at the moments we have shared.</p>
        <button class="go-btn venue-pop-go" type="button">See our cherished moments</button>
        <button class="venue-pop-later" type="button">Maybe later</button>
      </div>`;
    document.body.appendChild(pop);
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const close = () => {
      pop.classList.remove("on");
      document.removeEventListener("keydown", onKey);
      setTimeout(() => pop.remove(), 400);
    };
    document.addEventListener("keydown", onKey);
    pop.querySelector(".venue-pop-later").addEventListener("click", close);
    pop.querySelector(".venue-pop-go").addEventListener("click", () => { close(); setTimeout(openMemories, 250); });
    pop.addEventListener("click", (e) => { if (e.target === pop) close(); });
    requestAnimationFrame(() => pop.classList.add("on"));
  }

  // Show the pop-up once, when the visitor scrolls to the venue
  const venueSec = document.getElementById("venue-details");
  if (venueSec && "IntersectionObserver" in window) {
    const ioV = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { ioV.disconnect(); setTimeout(showVenuePop, 700); }
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" });
    ioV.observe(venueSec);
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
