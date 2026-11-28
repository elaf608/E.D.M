/* Gallery: filters with counts, masonry grid, favourites, full-screen viewer with slideshow & swipe */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);
  const grid = $("#masonry"), filtersEl = $("#filters"), count = $("#gal-count");
  let favs = FD.store.get("fdFavs", []);
  let filter = (location.hash || "#all").slice(1);
  if (!(filter in GALLERY_CATS) && filter !== "favs") filter = "all";
  let visible = [];

  /* ---------- Filters ---------- */
  function renderFilters() {
    const btn = (key, label, n) => `<button type="button" class="chip ${filter === key ? "active" : ""}" data-f="${key}" aria-pressed="${filter === key}">${label} <span class="count">${n}</span></button>`;
    filtersEl.innerHTML = btn("all", "All Events", PHOTOS.length) +
      Object.entries(GALLERY_CATS).map(([k, label]) => btn(k, label, PHOTOS.filter((p) => p[1] === k).length)).join("") +
      btn("favs", "♥ My favourites", favs.length);
  }
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    filter = b.dataset.f;
    history.replaceState(null, "", filter === "all" ? location.pathname : "#" + filter);
    renderFilters(); renderGrid();
  });

  /* ---------- Masonry grid ---------- */
  function renderGrid() {
    visible = PHOTOS.filter((p) => filter === "all" || (filter === "favs" ? favs.includes(p[0]) : p[1] === filter));
    count.textContent = `Showing ${visible.length} photo${visible.length === 1 ? "" : "s"}`;
    $("#fav-cta").hidden = !(filter === "favs" && favs.length);
    if (!visible.length) {
      grid.innerHTML = `<p class="center" style="column-span:all;padding:40px">No favourites yet — tap the ♡ on any photo to save it here.</p>`;
      return;
    }
    grid.innerHTML = visible.map(([file, cat, caption], i) => `
      <figure class="tile" style="animation-delay:${Math.min(i, 12) * 0.05}s">
        <button type="button" class="fav" data-fav="${file}" aria-pressed="${favs.includes(file)}" aria-label="${favs.includes(file) ? "Remove from" : "Add to"} favourites">${favs.includes(file) ? "❤️" : "♡"}</button>
        <img src="images/${file}.jpg" alt="${caption}" loading="lazy" tabindex="0" data-i="${i}">
        <figcaption><small>${GALLERY_CATS[cat]}</small>${caption}</figcaption>
      </figure>`).join("");
  }
  grid.addEventListener("click", (e) => {
    const fav = e.target.closest(".fav");
    if (fav) { toggleFav(fav.dataset.fav, e); return; }
    const img = e.target.closest("img[data-i]");
    if (img) open(+img.dataset.i);
  });
  grid.addEventListener("keydown", (e) => {
    const img = e.target.closest("img[data-i]");
    if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(+img.dataset.i); }
  });

  function toggleFav(file, e) {
    const on = !favs.includes(file);
    favs = on ? [...favs, file] : favs.filter((f) => f !== file);
    FD.store.set("fdFavs", favs);
    if (on && e) FD.burst(e.clientX, e.clientY, 10);
    if (on && favs.length === 5) FD.toast("Five favourites!", "Open “My favourites” to plan an event inspired by them.", "❤️");
    renderFilters();
    if (filter === "favs") renderGrid();
    else grid.querySelectorAll(`[data-fav="${file}"]`).forEach((b) => { b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "❤️" : "♡"; b.setAttribute("aria-label", (on ? "Remove from" : "Add to") + " favourites"); });
    updateFavPlan();
  }
  function updateFavPlan() {
    const names = PHOTOS.filter((p) => favs.includes(p[0])).map((p) => p[2]).slice(0, 6);
    $("#fav-plan").href = "build-event.html?requests=" + encodeURIComponent("Inspired by: " + names.join("; "));
  }

  /* ---------- Lightbox viewer ---------- */
  const lb = $("#lightbox"), lbImg = $("#lb-img"), thumbs = $("#lb-thumbs"), prog = $("#lb-progress");
  let idx = 0, timer = null, opener = null;

  function open(i) {
    opener = document.activeElement;
    lb.hidden = false; document.body.style.overflow = "hidden";
    thumbs.innerHTML = visible.map(([f, , c], n) => `<button type="button" data-n="${n}" aria-label="Photo ${n + 1}: ${c}"><img src="images/${f}.jpg" alt="" loading="lazy"></button>`).join("");
    show(i);
    $("#lb-close").focus();
  }
  function show(i) {
    idx = (i + visible.length) % visible.length;
    const [file, cat, caption] = visible[idx];
    lbImg.src = `images/${file}.jpg`; lbImg.alt = caption;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    $("#lb-caption").textContent = caption;
    $("#lb-count").textContent = `${GALLERY_CATS[cat]} · ${idx + 1} of ${visible.length}`;
    const on = favs.includes(file);
    $("#lb-fav").textContent = on ? "❤️" : "♡"; $("#lb-fav").setAttribute("aria-label", on ? "Remove from favourites" : "Add to favourites");
    thumbs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.n === idx)));
    thumbs.querySelector(`[data-n="${idx}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function close() {
    stopShow(); lb.hidden = true; document.body.style.overflow = "";
    opener?.focus?.();
  }
  function startShow() {
    $("#lb-play").textContent = "❚❚"; $("#lb-play").setAttribute("aria-label", "Pause slideshow");
    const tick = () => {
      prog.style.transition = "none"; prog.style.width = "0";
      requestAnimationFrame(() => { prog.style.transition = "width 3s linear"; prog.style.width = "100%"; });
    };
    tick();
    timer = setInterval(() => { show(idx + 1); tick(); }, 3000);
  }
  function stopShow() {
    clearInterval(timer); timer = null; prog.style.transition = "none"; prog.style.width = "0";
    $("#lb-play").textContent = "▶"; $("#lb-play").setAttribute("aria-label", "Start slideshow");
  }

  $("#lb-prev").addEventListener("click", () => show(idx - 1));
  $("#lb-next").addEventListener("click", () => show(idx + 1));
  $("#lb-close").addEventListener("click", close);
  $("#lb-play").addEventListener("click", () => (timer ? stopShow() : startShow()));
  $("#lb-fav").addEventListener("click", (e) => { toggleFav(visible[idx][0], e); show(idx); });
  thumbs.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) show(+b.dataset.n); });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.id === "lb-stage") close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === " " && e.target === document.body) { e.preventDefault(); timer ? stopShow() : startShow(); }
  });
  // Swipe on touch screens
  let sx = null;
  $("#lb-stage").addEventListener("pointerdown", (e) => { sx = e.clientX; });
  $("#lb-stage").addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
  // Double-tap the big photo to favourite it
  lbImg.addEventListener("dblclick", (e) => { if (!favs.includes(visible[idx][0])) { toggleFav(visible[idx][0], e); show(idx); } });

  renderFilters(); renderGrid(); updateFavPlan();
});
