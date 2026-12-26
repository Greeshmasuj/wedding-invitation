/* ==============================================================
   app.js — site behaviour. Normally you only edit js/config.js.
   Sections: helpers · intro · rendering · reveal · countdown ·
   music · guestbook (Firestore or demo) · calendar · share
   ============================================================== */
(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;

  /* ---------- Animation settings: change these to turn effects on or off ---------- */
  const ANIM = {
    parallax: true,        // slight movement of the hero photo as you scroll
    parallaxMax: 16,       // maximum movement in pixels (keep under 20)
    countdownTick: true,   // small pulse on the seconds digit each second
    musicRing: true,       // pulsing ring around the music button while it plays
    wishHighlight: true,   // a new blessing glows briefly after it is sent
  };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Demo mode unless real Supabase keys are pasted into config.js
  const DB_READY = !!CFG.supabase && !String(CFG.supabase.anonKey).startsWith("PASTE");


  /* ---------- Helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const clean = (v) => String(v ?? "").trim();
  const pad = (n) => String(n).padStart(2, "0");
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };

  // Photo frame; shows a placeholder if the file is missing
  const ph = (src, alt) =>
    `<div class="ph"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.parentNode.classList.add('missing')"></div>`;

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 3000);
  }

  /* ---------- Opening envelope (once per browser session) ---------- */
  /* ---------- Opening screen: one tap reveals the home page and starts the music ---------- */
  function setupOpening() {
    const op = document.createElement("div");
    op.className = "opening";
    op.setAttribute("role", "dialog");
    op.setAttribute("aria-modal", "true");
    op.setAttribute("aria-label", "Open the invitation");
    op.innerHTML = `
      <div class="op-bg" aria-hidden="true"></div>
      <div class="op-center">
        <div class="op-logo" role="img" aria-label="${esc(CFG.couple.groom.first)} and ${esc(CFG.couple.bride.first)}">
          <span class="op-letter">S</span><span class="op-amp">&amp;</span><span class="op-letter">G</span>
        </div>
        <button class="op-btn" type="button">Click to open</button>
      </div>`;
    // Hold the home page animations until the opening lifts away
    document.body.classList.add("intro-pending");
    document.body.appendChild(op);
    document.body.classList.add("noscroll");
    const btn = op.querySelector(".op-btn");
    btn.focus();
    btn.addEventListener("click", () => {
      op.classList.add("split");
      // Home details start rising as the opening lifts
      setTimeout(() => document.body.classList.remove("intro-pending"), 700);
      document.body.classList.remove("noscroll");
      // A tap allows sound, so the music starts here and keeps playing on every page
      const song = document.getElementById("song");
      if (song) song.play().catch(() => {});
      setTimeout(() => op.remove(), 2100);
    });
  }

  /* ---------- Bind config text into the page ---------- */
  function bindText() {
    $$("[data-bind]").forEach((el) => {
      const v = el.dataset.bind.split(".").reduce((o, k) => o?.[k], CFG);
      if (v != null) el.textContent = v;
    });
    document.title = CFG.site.title;
  }

  /* ---------- Family tree: opens as a pop-up on this page, so the music keeps playing ---------- */
  let treeOverlay = null;
  function openFamilyTree(url) {
    if (!treeOverlay) {
      treeOverlay = document.createElement("div");
      treeOverlay.className = "tree-overlay";
      treeOverlay.hidden = true;
      treeOverlay.innerHTML = `
        <iframe title="Family tree"></iframe>`;
      document.body.appendChild(treeOverlay);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !treeOverlay.hidden) closeFamilyTree(); });
      window.addEventListener("message", (e) => { if (e.data === "close-family-tree") closeFamilyTree(); });
    }
    treeOverlay.querySelector("iframe").src = url + (url.includes("?") ? "&" : "?") + "embed=1";
    treeOverlay.hidden = false;
    document.body.classList.add("noscroll");
  }
  function closeFamilyTree() {
    treeOverlay.hidden = true;
    treeOverlay.querySelector("iframe").src = "about:blank";
    document.body.classList.remove("noscroll");
  }
  function setupFamilyLinks() {
    $("#couple-cards").addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="family-tree.html"]');
      if (!link) return;
      e.preventDefault();
      openFamilyTree(link.getAttribute("href"));
    });
  }

  /* ---------- Rendering ---------- */
  function renderCouple() {
    // Bride first (photo right), then groom (photo left): a zig-zag layout
    $("#couple-cards").innerHTML = ["bride", "groom"].map((k) => {
      const p = CFG.couple[k];
      const flip = k === "groom" ? " flip" : "";
      return `
        <article class="couple-row${flip}">
          <div class="couple-photo"><img src="${esc(p.photo)}" alt="${esc(p.full)}" loading="lazy"></div>
          <div class="couple-text">
            <h3 class="couple-name">${esc(p.full)}</h3>
            <p class="couple-job">${esc(p.job)}</p>
            <p class="couple-intro">${esc(p.intro)}</p>
            <a class="couple-btn" href="family-tree.html?side=${k}">View family tree</a>
          </div>
        </article>`;
    }).join("");
  }


  function renderMoments() {
    $("#moments-list").innerHTML = CFG.moments.map((m) => `
      <li class="moment reveal">
        ${ph(m.photo, m.caption)}
        ${m.date ? `<time>${esc(m.date)}</time>` : ""}
        <p>${esc(m.caption)}</p>
      </li>`).join("");

    // Click (or press Enter) on a photo to open it full size
    $$("#moments-list .ph img").forEach((img) => {
      const frame = img.parentNode;
      frame.setAttribute("tabindex", "0");
      frame.setAttribute("role", "button");
      frame.setAttribute("aria-label", "Open photo: " + (img.alt || "photo"));
      const open = () => openLightbox(img.src, img.alt);
      frame.addEventListener("click", open);
      frame.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  /* ---------- Lightbox: a full-size photo in a pop-up ---------- */
  let lightbox = null;
  function openLightbox(src, alt) {
    if (!lightbox) {
      lightbox = document.createElement("div");
      lightbox.className = "lightbox";
      lightbox.hidden = true;
      lightbox.innerHTML = `
        <button class="lb-close" type="button" aria-label="Close photo">×</button>
        <img alt="">`;
      document.body.appendChild(lightbox);
      // Close on the × button, a click on the dark background, or Escape
      lightbox.addEventListener("click", (e) => { if (e.target !== lightbox.querySelector("img")) closeLightbox(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });
    }
    const img = lightbox.querySelector("img");
    img.src = src;
    img.alt = alt || "";
    lightbox.hidden = false;
    document.body.classList.add("noscroll");
    lightbox.querySelector(".lb-close").focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("noscroll");
  }

  // Couple, Our Story and Cherished Moments photos open full size on click
  function setupPhotoZoom() {
    const SEL = ".couple-photo img, .story-oval img, .moment .ph img";
    document.addEventListener("click", (e) => {
      const img = e.target.closest(SEL);
      if (img) openLightbox(img.src, img.alt);
    });
    document.addEventListener("keydown", (e) => {
      const img = e.target.closest && e.target.closest(SEL);
      if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openLightbox(img.src, img.alt); }
    });
  }

  function renderMaps() {
    // The venue details band's "Open in Maps" button
    $("#venue-band-maps").href = CFG.venue.mapUrl;
  }

  /* ---------- Scroll reveal ---------- */
  const io = REDUCED ? null : new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });

  function observeReveal(root = document) {
    $$(".reveal:not(.in), .fade-in:not(.in)", root).forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  }

  /* ---------- Motion: parallax, music ring, topbar shadow, countdown pulse ---------- */
  function setupAnimations() {
    if (REDUCED) return;

    if (ANIM.parallax) {
      let ticking = false;
      window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 1200);
          const move = Math.max(-ANIM.parallaxMax, -y * 0.03);
          document.documentElement.style.setProperty("--parallax", `${move.toFixed(1)}px`);
          ticking = false;
        });
      }, { passive: true });
    }

    const topbar = $(".topbar");
    window.addEventListener("scroll", () => topbar.classList.toggle("scrolled", window.scrollY > 40), { passive: true });

  }

  /* Small pulse on a countdown number when it changes */
  function pulseDigit(el) {
    if (!ANIM.countdownTick || REDUCED) return;
    el.classList.remove("tick");
    void el.offsetWidth;   // restart the animation
    el.classList.add("tick");
  }

  /* ---------- Countdown to the Muhurtham ---------- */
  function startCountdown() {
    const target = new Date(CFG.wedding.date).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        $("#countdown").innerHTML = `<p class="done">Today is the day. See you there!</p>`;
        return false;
      }
      const s = Math.floor(diff / 1000);
      $("#cd-days").textContent = pad(Math.floor(s / 86400));
      $("#cd-hours").textContent = pad(Math.floor((s % 86400) / 3600));
      $("#cd-mins").textContent = pad(Math.floor((s % 3600) / 60));
      const secEl = $("#cd-secs");
      secEl.textContent = pad(s % 60);
      pulseDigit(secEl);
      return true;
    };
    if (tick()) {
      const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000);
    }
  }

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    $("#menu").classList.toggle("open", open);
    $(".menu-btn").setAttribute("aria-expanded", String(open));
  }
  function setupMenu() {
    $(".menu-btn").addEventListener("click", () => setMenu(!$("#menu").classList.contains("open")));
    $$(".menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }

  function setupHeroWatch() {
    new IntersectionObserver(([en]) => {
      // Menu text turns light while it sits over the dark hero photo
      $(".topbar").classList.toggle("on-dark", en.isIntersecting);
    }, { threshold: 0.2 }).observe($("#home"));
  }

  /* ---------- Supabase (used only when keys are pasted in config.js) ---------- */
  let sbClient = null;
  function supabaseClient() {
    if (!DB_READY) return null;
    if (!sbClient) sbClient = window.supabase.createClient(CFG.supabase.url, CFG.supabase.anonKey);
    return sbClient;
  }

  // Blessings, newest first
  async function listWishes() {
    const sb = supabaseClient();
    if (!sb) {
      return [...read("demo-wishes"), ...CFG.demoWishes]
        .map((w) => ({ ...w, createdAt: new Date(w.createdAt) }))
        .sort((a, b) => b.createdAt - a.createdAt);
    }
    const { data, error } = await sb.from("wishes")
      .select("id, name, relation, location, presence, message, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return data.map((x) => ({
      id: x.id, name: x.name, relation: x.relation, location: x.location,
      presence: x.presence, message: x.message, photoUrl: null, createdAt: new Date(x.created_at),
    }));
  }

  async function saveWish(wish) {
    const sb = supabaseClient();
    if (!sb) {
      const rows = read("demo-wishes");
      rows.unshift({ ...wish, createdAt: new Date().toISOString() });
      localStorage.setItem("demo-wishes", JSON.stringify(rows.slice(0, 200)));
      return;
    }
    const { error } = await sb.from("wishes").insert({
      name: wish.name, relation: wish.relation || null, location: wish.location || null,
      presence: wish.presence, message: wish.message,
    });
    if (error) throw error;
  }

  /* ---------- Guestbook ---------- */
  function wishHtml(w) {
    const when = new Date(w.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    return `
      <article class="card wish reveal">
        <header>
          <h3>${esc(w.name)}</h3>
          ${w.relation ? `<span class="wish-rel">${esc(w.relation)}</span>` : ""}
        </header>
        ${w.location ? `<p class="wish-place">${esc(w.location)}</p>` : ""}
        <blockquote>“${esc(w.message)}”</blockquote>
        ${w.photoUrl ? ph(w.photoUrl, `Photo shared by ${w.name}`) : ""}
        <footer><span>${esc(w.presence)}</span><time>${esc(when)}</time></footer>
      </article>`;
  }

  async function loadWishes() {
    const list = $("#wishes");
    list.innerHTML = `<p class="loading">Gathering blessings…</p>`;
    try {
      const wishes = await listWishes();
      $("#wish-count").textContent = `${wishes.length} ${wishes.length === 1 ? "blessing" : "blessings"}`;
      list.innerHTML = wishes.length
        ? wishes.map(wishHtml).join("")
        : `<p class="empty">No blessings yet. Be the first to send one.</p>`;
      observeReveal(list);
    } catch (err) {
      console.error(err);
      $("#wish-count").textContent = "—";
      list.innerHTML = `<p class="error">Could not load blessings. Please refresh the page.</p>`;
    }
  }

  function validateWish(w) {
    if (w.name.length < 2 || w.name.length > 60) return "Please enter your name (2–60 characters).";
    if (w.relation && (w.relation.length < 2 || w.relation.length > 60)) return "Relationship must be 2–60 characters, or left blank.";
    if (w.location.length > 60) return "Location is too long (60 characters max).";
    if (w.message.length < 5) return "Your blessing needs at least 5 characters.";
    if (w.message.length > CFG.limits.message) return `Please keep your message under ${CFG.limits.message} characters.`;
    return "";
  }

  function setBusy(form, on) {
    const b = form.querySelector('button[type="submit"]');
    if (!b.dataset.label) b.dataset.label = b.textContent;
    b.disabled = on;
    b.textContent = on ? "Sending…" : b.dataset.label;
  }

  const COOLDOWN_MS = 30000; // one message per 30 seconds per browser

  async function onWishSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    if (fd.get("website")) { form.reset(); toast("Thank you 🙏"); return; }

    const last = Number(localStorage.getItem("last-wish-at") || 0);
    if (Date.now() - last < COOLDOWN_MS) { toast("Please wait a moment before sending another blessing."); return; }

    const wish = {
      name: clean(fd.get("name")),
      relation: clean(fd.get("relation")),
      location: clean(fd.get("location")),
      presence: clean(fd.get("presence")),
      message: clean(fd.get("message")),
      photoUrl: null,
    };
    const problem = validateWish(wish);
    if (problem) {
      toast(problem);
      form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");  // gentle shake on error
      return;
    }

    setBusy(form, true);
    try {
      await saveWish(wish);
      localStorage.setItem("last-wish-at", String(Date.now()));
      form.reset();
      toast("Your wishes have been received 🙏");
      setWishOpen(false);                       // close the pop-up and go back to the blessings
      await loadWishes();
      if (ANIM.wishHighlight) $("#wishes .wish")?.classList.add("wish-new");  // highlight the new blessing
      $("#wishes").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      console.error(err);
      toast("Something went wrong. Please try again.");
    } finally {
      setBusy(form, false);
    }
  }

  function setupForms() {
    $("#wish-form").addEventListener("submit", onWishSubmit);
    // "Click here to give blessings & wishes" opens the form as a pop-up
    const wrap = $("#wish-form-wrap");
    $("#show-wish").addEventListener("click", () => setWishOpen(true));
    $("#wish-close").addEventListener("click", () => setWishOpen(false));
    wrap.addEventListener("click", (e) => { if (e.target === wrap) setWishOpen(false); }); // click outside the box
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !wrap.hidden) setWishOpen(false); });
  }

  /* Opens or closes the blessings pop-up */
  function setWishOpen(open) {
    const wrap = $("#wish-form-wrap");
    const btn = $("#show-wish");
    wrap.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("noscroll", open);
    if (open) wrap.querySelector("input[name='name']").focus({ preventScroll: true });
    else btn.focus({ preventScroll: true });
  }

  /* ---------- Add to calendar (.ics) ---------- */
  function downloadIcs() {
    const start = new Date(CFG.wedding.date);
    const end = new Date(CFG.wedding.end);
    const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const text = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c);
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Site//EN",
      "BEGIN:VEVENT",
      `UID:wedding-${stamp(start)}@wedding-site`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${text("Wedding: Sujeesh & Greeshma")}`,
      `LOCATION:${text(`${CFG.venue.name}, ${CFG.venue.address}`)}`,
      `DESCRIPTION:${text(CFG.wedding.timeText)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- Init ---------- */
  function init() {
    bindText();
    renderCouple();
    setupOpening();
    setupFamilyLinks();
    setupPhotoZoom();
    renderMoments();
    renderMaps();
    // Slide-ins: venue and couple photos come from opposite sides
    $$(".vb-media").forEach((el) => el.classList.add("reveal", "from-left"));
    $$(".vb-text").forEach((el) => el.classList.add("reveal", "from-right"));
    $$(".couple-row:not(.flip) .couple-photo").forEach((el) => el.classList.add("reveal", "from-left"));
    $$(".couple-row.flip .couple-photo").forEach((el) => el.classList.add("reveal", "from-right"));
    // Animate every page: sections fade in, and their cards and headings rise in as you scroll
    $$(".scroll-section, .count-band, .venue-band").forEach((s) => s.classList.add("fade-in"));
    $$(".card, .kicker, .display, .sub, .countdown, .story-oval, .couple-row, .vb-card, .section-intro, .story-text-block")
      .forEach((el) => { if (!el.closest("#wish-form-wrap")) el.classList.add("reveal"); });
    // More motion: moments, the Muhurtham heading and the footer rise in as you scroll, one after another
    $$(".moment, .muh-heading, .muh-date, .muh-time, .muh-note, .footer .names, .footer .together").forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 4) * 0.12 + "s";
    });
    observeReveal();
    startCountdown();
    setupAnimations();
    setupHeroWatch();
    setupForms();
    setupMenu();
    $("#demo-note").hidden = DB_READY;
    loadWishes();
  }

  init();
})();
