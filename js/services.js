/* Services page: flip cards built from EVENTS, live search, price sorting */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("svc-grid");
  const search = document.getElementById("svc-search");
  const count = document.getElementById("svc-count");
  let sort = "default";

  function render() {
    const q = search.value.trim().toLowerCase();
    let list = Object.entries(EVENTS).filter(([, ev]) =>
      !q || (ev.name + " " + ev.blurb + " " + ev.includes.join(" ")).toLowerCase().includes(q));
    if (sort === "low") list.sort((a, b) => a[1].base - b[1].base);
    if (sort === "high") list.sort((a, b) => b[1].base - a[1].base);

    count.textContent = `${list.length} of ${Object.keys(EVENTS).length} services`;
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state"><p style="font-size:2.4rem">🔍</p><p>No services match “${search.value.replace(/[<>&"]/g, "")}”.</p><button type="button" class="btn btn-outline" id="clear-search">Clear search</button></div>`;
      document.getElementById("clear-search").addEventListener("click", () => { search.value = ""; render(); search.focus(); });
      return;
    }
    grid.innerHTML = list.map(([key, ev], i) => `
      <article class="flip-card" tabindex="0" role="button" aria-pressed="false" aria-label="${ev.name}: flip to see what's included" style="animation:fadeUp .6s ${i * 0.06}s both">
        <div class="flip-inner">
          <div class="flip-face">
            <div class="img-zoom">${ev.img ? `<img src="images/${ev.img}.jpg" alt="${ev.name} decoration" loading="lazy">` : `<div class="no-photo-art">${ev.icon}<small>Photos coming soon</small></div>`}</div>
            <div class="card-body" style="display:flex;flex-direction:column;flex:1">
              <h2 style="font-size:1.7rem">${ev.name}</h2>
              <p class="muted">${ev.blurb}</p>
              <span class="flip-hint">↻ Tap to see what's included · from <strong>AED ${ev.base.toLocaleString()}</strong></span>
            </div>
          </div>
          <div class="flip-face flip-back">
            <span style="font-size:2.4rem">${ev.icon}</span>
            <h3>${ev.name}</h3>
            <ul>${ev.includes.map((x) => `<li>${x}</li>`).join("")}</ul>
            <p class="price">From AED ${ev.base.toLocaleString()} <small style="font-size:.9rem;opacity:.8">+ AED ${PRICE_PER_GUEST}/guest</small></p>
            <div class="hero-cta" style="justify-content:flex-start;animation:none">
              <a class="btn btn-light btn-sm" href="build-event.html?event=${key}">Request a Quote</a>
              <a class="btn btn-ghost-light btn-sm" href="decor-options.html?event=${key}">Décor Options</a>
            </div>
          </div>
        </div>
      </article>`).join("");
  }

  // Flip on click / Enter / Space (but let the links inside work normally)
  grid.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const card = e.target.closest(".flip-card");
    if (!card) return;
    const on = card.classList.toggle("flipped");
    card.setAttribute("aria-pressed", String(on));
  });
  grid.addEventListener("keydown", (e) => {
    const card = e.target.closest(".flip-card");
    if (card && e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); card.click(); }
  });

  search.addEventListener("input", render);
  document.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-sort]").forEach((x) => x.classList.toggle("active", x === b));
    sort = b.dataset.sort; render();
  }));
  render();
});
