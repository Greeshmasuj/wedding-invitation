/* =====================================================================
   Background music, shared by every page.
   - Starts automatically on every new visit. Browsers may block sound
     until the visitor first taps or scrolls; then it starts there.
   - Keeps playing when moving between pages (e.g. to the family tree):
     the position is saved when a page closes and resumed on the next one.
   Settings: the track is assets/audio1.mp3 (the <audio id="song"> element).
   ===================================================================== */
(() => {
  // Inside the family tree pop-up, the home page already plays the music: remove this copy
  if (window.top !== window.self) {
    document.querySelectorAll(".music, .music-prompt, #song").forEach((el) => el.remove());
    return;
  }
  const audio = document.getElementById("song");
  if (!audio) return;

  const $ = (id) => document.getElementById(id);
  const btn = $("music-btn");
  const vol = $("vol");
  const mute = $("mute");
  const prompt = $("music-prompt");
  const promptBtn = $("music-prompt-btn");
  const home = $("home");
  const KEY = "wedding-music";          // sessionStorage: { time, playing } saved when a page closes
  const GESTURES = ["pointerdown", "keydown", "touchstart", "wheel"];

  let heroInView = true;
  let missing = false;

  audio.loop = true;
  const savedVol = sessionStorage.getItem("music-volume");
  audio.volume = savedVol !== null ? Number(savedVol) : 0.4;   // default 40%
  if (vol) vol.value = Math.round(audio.volume * 100);

  const play = () => audio.play().then(() => true).catch(() => false);

  /* ---- Display ---- */
  const updatePrompt = () => {
    if (prompt) prompt.hidden = missing || !heroInView || !audio.paused;
  };
  const paint = () => {
    const on = !audio.paused;
    document.body.classList.toggle("music-on", on);
    if (btn) {
      btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
      btn.setAttribute("aria-pressed", String(on));
      // SVG icons have no "hidden" property in JavaScript, so set the attribute directly
      const setHidden = (el, hide) => (hide ? el.setAttribute("hidden", "") : el.removeAttribute("hidden"));
      setHidden(btn.querySelector(".ico-play"), on);
      setHidden(btn.querySelector(".ico-pause"), !on);
    }
    if (mute) mute.setAttribute("aria-pressed", String(audio.muted));
    updatePrompt();
  };
  audio.addEventListener("play", paint);
  audio.addEventListener("pause", paint);

  audio.addEventListener("error", () => {
    missing = true;
    if (btn) { btn.disabled = true; btn.title = "Add assets/audio1.mp3 to enable music"; }
    updatePrompt();
  });

  /* ---- Controls ---- */
  if (btn) btn.addEventListener("click", () => (audio.paused ? play() : audio.pause()));
  if (promptBtn) promptBtn.addEventListener("click", play);
  if (vol) vol.addEventListener("input", () => {
    audio.volume = vol.value / 100;
    sessionStorage.setItem("music-volume", String(audio.volume));
  });
  if (mute) mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    mute.textContent = audio.muted ? "Unmute" : "Mute";
    mute.setAttribute("aria-pressed", String(audio.muted));
  });

  /* ---- Hero: show the "Tap to play" prompt only while the home screen is visible ---- */
  if (home) {
    new IntersectionObserver(([en]) => {
      heroInView = en.isIntersecting;
      updatePrompt();
    }, { threshold: 0.2 }).observe(home);
  }

  /* ---- Start, or resume where the last page left off ---- */
  const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
  const restorePosition = () => {
    if (saved && saved.time) audio.currentTime = saved.time;
  };
  if (audio.readyState >= 1) restorePosition();
  else audio.addEventListener("loadedmetadata", restorePosition, { once: true });

  // A new visit always starts the music. If the visitor paused it before leaving this page, it stays paused.
  if (!saved || saved.playing) {
    play().then((ok) => { if (!ok) waitForGesture(); });
  }

  // Browsers block sound until the visitor interacts with the page. Start on their first gesture.
  // Taps on the music button itself are ignored, so they only toggle it.
  function waitForGesture() {
    const go = (e) => {
      if (e && e.target && e.target.closest && e.target.closest(".music")) return;
      if (!audio.paused) return;
      play().then((ok) => {
        if (ok) GESTURES.forEach((t) => window.removeEventListener(t, go));
      });
    };
    GESTURES.forEach((t) => window.addEventListener(t, go, { passive: true }));
  }

  /* ---- Save the position when this page closes, so the next page can carry on ---- */
  window.addEventListener("pagehide", () => {
    sessionStorage.setItem(KEY, JSON.stringify({ time: audio.currentTime, playing: !audio.paused }));
  });

  paint();
})();
