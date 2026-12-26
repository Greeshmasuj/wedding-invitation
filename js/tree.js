/* ==============================================================
   tree.js: draws the family page (family-tree.html).
   Each generation (Parents, Siblings, Niece) is one row, top to bottom,
   joined by connecting lines. Each person is a card with photo, relation and name.
   Data comes from the "family" section of js/config.js.
   Opened as family-tree.html?side=bride or family-tree.html?side=groom
   To add a photo for a person, add  photo: "assets/family/name.jpg"
   to that person in js/config.js.
   ============================================================== */
(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // "side" picks the bride's or groom's family; anything else shows the bride's
  const side = new URLSearchParams(window.location.search).get("side") === "groom" ? "groom" : "bride";
  const family = CFG.family[side];

  document.title = `${family.title} · Family`;
  document.getElementById("tree-kicker").textContent = side === "groom" ? "The groom's side" : "The bride's side";
  document.getElementById("tree-title").textContent = family.title;
  document.getElementById("tree-parents").textContent = family.parents;
  document.getElementById("tree-address").textContent = family.address || "";

  // One row per generation, without the couple themselves
  const gens = family.tree
    .map((gen) => ({ label: gen.label, people: gen.people.filter((p) => !p.you) }))
    .filter((gen) => gen.people.length);

  const card = (p, i) => `
    <article class="ftr-card" style="--i:${i}">
      <div class="ftr-photo">
        ${p.photo
          ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">`
          : `<span class="ft-initial" aria-hidden="true">${esc(p.name.charAt(0))}</span>`}
      </div>
      <h3 class="ftr-role">${esc(p.relation)}</h3>
      <p class="ftr-name">${esc(p.name)}</p>
    </article>`;

  document.getElementById("tree").innerHTML = gens.map((gen, g) => `
    <section class="ftr-gen" style="--g:${g}" aria-label="${esc(gen.label)}">
      ${gen.label ? `<p class="ftr-gen-label">${esc(gen.label)}</p>` : ""}
      <div class="ftr-row">${gen.people.map(card).join("")}</div>
    </section>`).join("");

  /* Small twinkling stars behind the page (decorative only, hidden from screen readers) */
  (function addStars() {
    const layer = document.createElement("div");
    layer.className = "tree-stars";
    layer.setAttribute("aria-hidden", "true");
    // Three soft light shades that drift slowly behind the page
    for (let k = 0; k < 3; k++) {
      const glow = document.createElement("span");
      glow.className = "tree-glow tree-glow-" + k;
      layer.appendChild(glow);
    }
    const count = 0; // no stars on this page
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "tree-star";
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.width = s.style.height = (9 + Math.random() * 8).toFixed(1) + "px";
      s.style.animationDuration = (2.5 + Math.random() * 3.5).toFixed(2) + "s";
      s.style.animationDelay = (Math.random() * 5).toFixed(2) + "s";
      layer.appendChild(s);
    }
    document.body.prepend(layer);
  })();

  /* Family photos open full size when clicked (or Enter is pressed on them) */
  (function setupPhotoZoom() {
    const SEL = ".ftr-photo img";
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.innerHTML = '<button class="lb-close" type="button" aria-label="Close photo">×</button><img alt="">';
    document.body.appendChild(lb);
    const close = () => { lb.hidden = true; };
    const show = (img) => {
      lb.querySelector("img").src = img.src;
      lb.querySelector("img").alt = img.alt || "";
      lb.hidden = false;
      lb.querySelector(".lb-close").focus();
    };
    lb.addEventListener("click", (e) => { if (e.target !== lb.querySelector("img")) close(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !lb.hidden) close();
      const img = e.target.closest && e.target.closest(SEL);
      if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(img); }
    });
    document.addEventListener("click", (e) => {
      const img = e.target.closest(SEL);
      if (img) show(img);
    });
  })();
})();
