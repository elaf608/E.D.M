/* Décor page: selectable décor cards, sticky tray, carried choices, table designer game */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);
  const form = $("#decor-form");
  const params = new URLSearchParams(location.search);

  /* ---------- Décor cards ---------- */
  $("#decor-grid").innerHTML = Object.entries(DECOR).map(([key, d], i) => `
    <label class="card decor-card reveal ${i % 3 ? "d" + (i % 3) : ""}" for="${key}">
      <input type="checkbox" id="${key}" name="decor" value="${key}">
      <span class="tick" aria-hidden="true"></span>
      <span class="price-tag">${d.tag}</span>
      <div class="img-zoom"><img src="images/${d.img}.jpg" alt="${d.name} by The Final Detail" loading="lazy"></div>
      <div class="card-body"><h2 style="font-size:1.7rem">${d.name}</h2><p class="muted" style="margin:0">${d.desc}</p></div>
    </label>`).join("");
  document.querySelectorAll("#decor-grid .reveal").forEach((el) => el.classList.add("in"));

  const boxes = [...form.querySelectorAll('input[name="decor"]')];
  const previous = params.getAll("decor");
  boxes.forEach((b) => { b.checked = previous.includes(b.value); });

  // Carry event / date / colour / style through to Build Your Event
  ["event", "date", "style"].forEach((name) => {
    const v = params.get(name);
    if (v) { const h = document.createElement("input"); h.type = "hidden"; h.name = name; h.value = v; form.append(h); }
  });
  const carryColor = $("#carry-color");
  if (params.get("color")) { carryColor.value = params.get("color"); carryColor.disabled = false; }

  function update(changed) {
    const chosen = boxes.filter((b) => b.checked);
    const n = chosen.length;
    $("#decor-count").textContent = `${n} ${n === 1 ? "option" : "options"} selected`;
    $("#decor-track").style.width = (n / boxes.length) * 100 + "%";
    $("#selected-decor-list").innerHTML = chosen.map((b) => `<span class="chip active">${DECOR[b.value].name}</span>`).join("") ||
      `<span class="muted">Nothing yet — tap a card above.</span>`;
    if (n) $("#decor-error").textContent = "";
    if (changed?.checked) {
      FD.sparkleAt(changed.closest(".decor-card").querySelector(".tick"));
      if (n === boxes.length) FD.toast("The full experience!", "You've picked every décor setup.", "🎀");
    }
  }
  boxes.forEach((b) => b.addEventListener("change", () => update(b)));
  form.addEventListener("submit", (e) => {
    if (!boxes.some((b) => b.checked)) {
      e.preventDefault();
      $("#decor-error").textContent = "Please select at least one décor option.";
      boxes[0].focus();
      boxes[0].closest(".decor-card").scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
  update();

  /* ---------- Table designer ---------- */
  const CLOTHS = { Pink: "#f6c9d3", Red: "#7a1a22", White: "#f6f1ea", Gold: "#d9b46a", Green: "#a9bf9a", Purple: "#b9a3d6", Blue: "#a9c4e0" };
  const FLOWERS = { blush: ["#f7c6d2", "#f19cb3", "#fff"], burgundy: ["#9b1b2a", "#c2304a", "#f3dce2"], ivory: ["#fffaf2", "#efe6d8", "#d9cbb5"], garden: ["#8fae7e", "#f7c6d2", "#fff"], sunset: ["#f6a04d", "#f19cb3", "#ffd56b"] };
  const GOOD_PAIRS = ["Pink:burgundy", "Pink:ivory", "Red:ivory", "Red:blush", "White:blush", "White:burgundy", "White:garden", "Gold:ivory", "Gold:burgundy", "Green:ivory", "Green:blush", "Purple:blush", "Purple:ivory", "Blue:ivory", "Blue:blush"];
  const state = { cloth: "Pink", flowers: "burgundy", candles: 3, cards: true, bows: false, glasses: true };
  let perfectShown = false;

  function swatches(el, obj, key) {
    el.innerHTML = Object.entries(obj).map(([name, c]) => {
      const col = Array.isArray(c) ? `linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)` : c;
      return `<button type="button" class="swatch-btn" style="background:${col}" data-v="${name}" aria-label="${name}" title="${name}" aria-pressed="${state[key] === name}"></button>`;
    }).join("");
    el.addEventListener("click", (e) => {
      const b = e.target.closest(".swatch-btn"); if (!b) return;
      state[key] = b.dataset.v;
      el.querySelectorAll(".swatch-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    });
  }
  swatches($("#cloth-swatches"), CLOTHS, "cloth");
  swatches($("#flower-swatches"), FLOWERS, "flowers");

  $("#candles").addEventListener("input", (e) => { state.candles = +e.target.value; $("#candles-out").textContent = state.candles; draw(); });
  document.querySelectorAll("[data-detail]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.detail; state[k] = !state[k]; b.setAttribute("aria-pressed", String(state[k])); draw();
  }));

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, v + amt));
    return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function draw() {
    const cloth = CLOTHS[state.cloth], fl = FLOWERS[state.flowers];
    let s = `<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d0910"/><stop offset="1" stop-color="#6b1621"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="380" fill="url(#wall)"/>`;
    for (let x = 0; x < 600; x += 30) s += `<rect x="${x}" y="0" width="14" height="230" fill="#000" opacity=".12"/>`; // curtain folds
    // Candle glow behind
    if (state.candles) s += `<ellipse class="glow" cx="300" cy="150" rx="${120 + state.candles * 30}" ry="110" fill="url(#glow)"/>`;
    // Table + draped cloth
    s += `<path d="M40 222 H560 V330 Q520 352 480 334 Q440 356 400 336 Q360 356 320 336 Q280 356 240 336 Q200 356 160 336 Q120 356 80 334 Q60 344 40 332 Z" fill="${cloth}"/>
      <path d="M40 222 H560 V236 H40 Z" fill="${shade(cloth, 25)}"/>`;
    for (let x = 80; x < 560; x += 80) s += `<path d="M${x} 238 Q${x - 6} 290 ${x} 334" stroke="${shade(cloth, -30)}" stroke-width="3" fill="none" opacity=".5"/>`;
    // Candles (spread along the table, skipping the centre)
    const n = state.candles;
    const xs = Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1); const x = 90 + t * 420; return Math.abs(x - 300) < 45 ? x + (x < 300 ? -45 : 45) : x; });
    xs.forEach((x) => {
      s += `<rect x="${x - 10}" y="214" width="20" height="8" rx="2" fill="#c9ccd1"/><rect x="${x - 3}" y="182" width="6" height="34" fill="#c9ccd1"/>
            <rect x="${x - 5}" y="120" width="10" height="64" rx="2" fill="#fff8ee"/>
            <ellipse class="flame" cx="${x}" cy="110" rx="5" ry="11" fill="#ffcf6b"/><ellipse class="flame" cx="${x}" cy="113" rx="2.4" ry="6" fill="#fff4c2"/>`;
    });
    // Centrepiece flowers
    const blooms = [[255, 200, 22], [300, 190, 28], [345, 200, 22], [228, 212, 16], [372, 212, 16], [278, 176, 18], [322, 176, 18], [300, 212, 18]];
    s += `<ellipse cx="300" cy="220" rx="95" ry="10" fill="#2f5a2a" opacity=".8"/>`;
    blooms.forEach(([x, y, r], i) => {
      const c = fl[i % 3];
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${shade(c, -25)}" opacity=".55"/>`;
    });
    s += `<circle cx="210" cy="196" r="9" fill="#4f8a3a"/><circle cx="392" cy="194" r="9" fill="#4f8a3a"/>`;
    // Place settings at the front edge
    [130, 470].forEach((x) => {
      s += `<ellipse cx="${x}" cy="252" rx="52" ry="12" fill="#fafafa"/><ellipse cx="${x}" cy="252" rx="38" ry="8" fill="#eceae6"/>`;
      if (state.cards) s += `<path d="M${x - 26} 236 L${x + 24} 232 L${x + 28} 250 L${x - 22} 254 Z" fill="#fffaf5" stroke="#d9b8bf"/><ellipse cx="${x + 2}" cy="243" rx="12" ry="5" fill="none" stroke="#9b1b2a" stroke-width="1"/>`;
      if (state.bows) s += `<g transform="translate(${x - 24} 236)"><path d="M0 0 C-10 -10 -16 6 0 2 C16 6 10 -10 0 0" fill="#9b1b2a"/><circle r="2.5" fill="#c2304a"/></g>`;
      if (state.glasses) s += `<path d="M${x + 44} 200 q6 18 0 24 v18 h-6 h12 h-6 v-18 q-6 -6 0 -24 z" fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.8)"/>`;
    });
    $("#table-svg").innerHTML = `<title id="table-desc">A ${state.cloth.toLowerCase()} tablecloth with ${state.flowers} flowers and ${n} candles</title>` + s;
    score();
  }

  function score() {
    let pts = 30;
    if (GOOD_PAIRS.includes(`${state.cloth}:${state.flowers}`)) pts += 25;
    pts += Math.min(state.candles, 3) * 5;           // up to 15
    if (state.candles > 5) pts -= 5;                   // too many!
    if (state.cards) pts += 10;
    if (state.bows) pts += 10;
    if (state.glasses) pts += 10;
    pts = Math.max(0, Math.min(100, pts));
    FD.countTo($("#score"), pts, { duration: 500 });
    const tiers = [[100, "🏆", "Perfection — every detail matters!"], [80, "🌹", "Gorgeous. Add a final touch for 100."], [60, "🙂", "Lovely start — try a matching flower colour."], [0, "🤔", "Hmm, add candles and details."]];
    const [, ico, msg] = tiers.find(([min]) => pts >= min);
    $("#score-ico").textContent = ico; $("#score-msg").textContent = msg;
    if (pts === 100 && !perfectShown) { perfectShown = true; FD.petals(120); FD.toast("Perfect table!", "You scored 100 — a true stylist.", "🏆"); }
  }

  $("#surprise").addEventListener("click", () => {
    const pick = (o) => { const k = Object.keys(o); return k[(Math.random() * k.length) | 0]; };
    state.cloth = pick(CLOTHS); state.flowers = pick(FLOWERS); state.candles = (Math.random() * 7) | 0;
    $("#candles").value = state.candles; $("#candles-out").textContent = state.candles;
    document.querySelectorAll("#cloth-swatches .swatch-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === state.cloth)));
    document.querySelectorAll("#flower-swatches .swatch-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === state.flowers)));
    draw();
  });

  $("#use-colours").addEventListener("click", (e) => {
    carryColor.value = state.cloth; carryColor.disabled = false;
    FD.sparkleAt(e.currentTarget);
    FD.toast(`${state.cloth} theme saved`, "It'll be filled in when you build your event.", "🎨");
    $("#tray").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  draw();
});
