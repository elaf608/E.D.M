/* =============================================================
   Home page: typing tagline, hero video, occasion slider,
   style quiz, availability calendar, video reel
   ============================================================= */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);

  /* ---------- Typing tagline ---------- */
  const phrases = ["Where every detail matters.", "Bridal showers & henna nights.", "Candlelit dinners & birthdays.", "Your celebration, styled."];
  const typed = $("#typed");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let p = 0, c = phrases[0].length, del = true;
    (function type() {
      typed.textContent = phrases[p].slice(0, c);
      if (del) { c--; if (c < 0) { del = false; p = (p + 1) % phrases.length; c = 0; } }
      else if (++c > phrases[p].length) { del = true; setTimeout(type, 2200); return; }
      setTimeout(type, del ? 35 : 75);
    })();
  }

  /* ---------- Hero video: pause / play ---------- */
  const heroVid = $("#hero-video"), heroBtn = $("#hero-pause");
  if (matchMedia("(max-width: 700px)").matches) heroVid.poster = "media/hero-poster-mobile.jpg";
  heroBtn.addEventListener("click", () => {
    if (heroVid.paused) { heroVid.play(); heroBtn.textContent = "❚❚"; heroBtn.setAttribute("aria-label", "Pause background video"); }
    else { heroVid.pause(); heroBtn.textContent = "▶"; heroBtn.setAttribute("aria-label", "Play background video"); }
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { heroVid.pause(); heroBtn.textContent = "▶"; }

  /* ---------- Fit the name inside the oval ----------
     Each line stays on one line; if the widest line is too wide for the
     oval, the font size is reduced until it fits (re-checked when the
     script font finishes loading and when the window is resized). */
  const title = $("#hero-title");
  function fitTitle() {
    title.style.fontSize = "";
    const box = title.parentElement;
    const cs = getComputedStyle(box);
    const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const widest = Math.max(...[...title.children].map((span) => span.scrollWidth));
    if (widest > room) {
      const size = parseFloat(getComputedStyle(title).fontSize) * (room / widest) * 0.97;
      title.style.fontSize = size + "px";
    }
  }
  fitTitle();
  document.fonts?.ready.then(fitTitle);
  addEventListener("resize", fitTitle);

  /* ---------- Occasion slider (drag, arrows) ---------- */
  const strip = $("#occasion-strip");
  strip.innerHTML = Object.entries(EVENTS).map(([key, ev]) => `
    <a class="occasion" href="build-event.html?event=${key}" aria-label="Start planning: ${ev.name}">
      <div class="img-zoom">${ev.img ? `<img src="images/${ev.img}.jpg" alt="" loading="lazy">` : `<div class="no-photo">${ev.icon}</div>`}
        <span class="label">${ev.name}<small>from AED ${ev.base.toLocaleString()}</small></span></div>
    </a>`).join("");
  const step = () => strip.clientWidth * 0.8;
  $("#strip-prev").addEventListener("click", () => strip.scrollBy({ left: -step(), behavior: "smooth" }));
  $("#strip-next").addEventListener("click", () => strip.scrollBy({ left: step(), behavior: "smooth" }));
  // Mouse drag to scroll (touch already scrolls natively)
  let down = false, startX = 0, startLeft = 0, moved = false;
  strip.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; startX = e.clientX; startLeft = strip.scrollLeft; });
  addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - startX; if (Math.abs(dx) > 5) { moved = true; strip.classList.add("dragging"); } strip.scrollLeft = startLeft - dx; });
  addEventListener("pointerup", () => { down = false; strip.classList.remove("dragging"); });
  strip.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  strip.addEventListener("dragstart", (e) => e.preventDefault());

  /* ---------- Style quiz ---------- */
  const QUIZ_STYLES = {
    "romantic-pink":    { name: "Romantic Pink",    colour: "Pink",  swatch: "#f4b6c8", description: "Soft blush tones, fresh flowers and gentle draping. Sweet, dreamy and full of heart.", decor: ["backdrops-draping", "candy-station"] },
    "elegant-burgundy": { name: "Elegant Burgundy", colour: "Red",   swatch: "#70181d", description: "Deep burgundy, candlelight and rich textures for a refined, dramatic celebration.", decor: ["dining-table", "backdrops-draping"] },
    "golden-glam":      { name: "Golden Glam",      colour: "Gold",  swatch: "#d4a24c", description: "Gold accents, shimmering details and bold statement pieces that catch the light.", decor: ["backdrops-draping", "drinks-table"] },
    "fresh-garden":     { name: "Fresh Garden",     colour: "Green", swatch: "#8fae7e", description: "Greenery, natural textures and fresh florals for a relaxed, airy celebration.", decor: ["food-table", "dining-table"] },
    "timeless-white":   { name: "Timeless White",   colour: "White", swatch: "#f8f4ef", description: "Crisp white linens, clean lines and simple florals. Calm, classic and effortless.", decor: ["dining-table", "food-table"] }
  };
  const quizForm = $("#quiz-form");
  const questions = [...quizForm.querySelectorAll(".quiz-question")];
  const result = $("#quiz-result");
  let current = 0;

  const answered = () => questions.filter((q) => q.querySelector("input:checked")).length;
  function updateTrack(full) {
    const pct = full ? 100 : Math.round((answered() / questions.length) * 100);
    $("#quiz-track-fill").style.width = pct + "%";
    $("#quiz-pct").textContent = pct + "%";
  }
  function showQuestion(i) {
    current = i;
    questions.forEach((q, n) => { q.hidden = n !== i; });
    const last = i === questions.length - 1;
    $("#quiz-step").textContent = `Question ${i + 1} of ${questions.length}`;
    $("#quiz-back").hidden = i === 0;
    $("#quiz-next").hidden = last;
    $("#quiz-finish").hidden = !last;
    $("#quiz-error").textContent = "";
    updateTrack();
  }
  function focusCurrent() {
    const q = questions[current];
    (q.querySelector("input:checked") || q.querySelector("input")).focus({ preventScroll: true });
  }
  function currentAnswered() {
    if (questions[current].querySelector("input:checked")) return true;
    $("#quiz-error").textContent = "Please choose an answer to continue.";
    focusCurrent();
    return false;
  }
  function showResult() {
    const scores = Object.fromEntries(Object.keys(QUIZ_STYLES).map((k) => [k, 0]));
    quizForm.querySelectorAll("input:checked[data-scores]").forEach((input) => {
      input.dataset.scores.split(",").forEach((pair) => { const [s, pts] = pair.split(":"); scores[s.trim()] += Number(pts); });
    });
    const winner = Object.keys(scores).reduce((best, k) => (scores[k] > scores[best] ? k : best));
    const style = QUIZ_STYLES[winner];
    const highlight = quizForm.querySelector("input:checked[data-decor]");
    const decor = [...new Set([highlight?.dataset.decor, ...style.decor])].filter(Boolean);

    $("#result-swatch").style.background = style.swatch;
    $("#result-name").textContent = style.name;
    $("#result-description").textContent = style.description;
    $("#result-decor").replaceChildren(...decor.map((k) => { const li = document.createElement("li"); li.textContent = DECOR[k].name; return li; }));
    const link = new URLSearchParams({ style: winner, color: style.colour });
    decor.forEach((k) => link.append("decor", k));
    $("#result-build").href = "build-event.html?" + link.toString();

    updateTrack(true);
    quizForm.hidden = true;
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: "smooth", block: "center" });
    FD.petals(90);
  }
  // Auto-advance shortly after an answer is picked
  quizForm.addEventListener("change", (e) => {
    $("#quiz-error").textContent = "";
    updateTrack();
    if (e.target.type === "radio" && current < questions.length - 1) {
      setTimeout(() => { if (questions[current].contains(e.target)) { showQuestion(current + 1); focusCurrent(); } }, 450);
    }
  });
  $("#quiz-next").addEventListener("click", () => { if (currentAnswered()) { showQuestion(current + 1); focusCurrent(); } });
  $("#quiz-back").addEventListener("click", () => { showQuestion(current - 1); focusCurrent(); });
  quizForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentAnswered()) return;
    if (current < questions.length - 1) { showQuestion(current + 1); focusCurrent(); } else showResult();
  });
  $("#quiz-retake").addEventListener("click", () => {
    quizForm.reset(); result.hidden = true; quizForm.hidden = false; showQuestion(0); focusCurrent();
  });
  showQuestion(0);

  /* ---------- Booking calendar (see calendar.js) ---------- */
  const out = $("#availability-result");
  const esc = (t) => String(t).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  FDCal.create($("#home-cal"), {
    onPick(date, status) {
      const pretty = FDCal.pretty(date);
      if (status === "mine") {
        const b = FDCal.mine().find((x) => x.date === date);
        out.innerHTML = `<strong>Booked by you 🎀</strong>${pretty} — ${esc(b.event)} for ${esc(b.name)}.
          <br><button type="button" class="btn btn-sm btn-outline mt" data-cancel="${date}">Cancel this booking</button>`;
      } else if (status === "booked") {
        out.innerHTML = `<strong>Sorry, that day is booked 💔</strong>${pretty} is already taken. Please try another date.`;
      } else {
        out.innerHTML = `<strong>Good news — it's available! 🎉</strong>${pretty} is free.
          <br><a class="btn btn-sm mt" href="build-event.html?date=${date}">Book this date</a>`;
      }
    }
  });

  // "My bookings" list with cancel buttons
  function renderBookings() {
    const list = FDCal.mine().filter((b) => b.date >= FD.localToday());
    $("#my-bookings").innerHTML = list.length
      ? `<h3>My bookings</h3>` + list.map((b) => `
          <div class="booking-item"><div><strong>${esc(b.event)}</strong><small>${FDCal.pretty(b.date)} · ${b.guests} guests · AED ${Number(b.total).toLocaleString()}</small></div>
          <button type="button" class="btn btn-sm btn-outline" data-cancel="${b.date}">Cancel</button></div>`).join("")
      : "";
  }
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-cancel]");
    if (!btn) return;
    const ok = await FD.modal({ img: "images/bow.svg", title: "Cancel this booking?", html: `<p>${FDCal.pretty(btn.dataset.cancel)} will become available again.</p>`,
      actions: [{ label: "Yes, cancel it", value: true }, { label: "Keep it", cls: "btn-outline", value: false }] });
    if (!ok) return;
    FDCal.cancel(btn.dataset.cancel);
    out.innerHTML = `<strong>Booking cancelled</strong>That date is available again.`;
    FD.toast("Booking cancelled", "The date is free again.", "📅");
  });
  document.addEventListener("fd:bookings", renderBookings);
  renderBookings();

  /* ---------- Video reel in the phone ---------- */
  const reel = $("#reel"), play = $("#reel-play"), mute = $("#reel-mute"), bar = $("#reel-bar"), phone = $("#phone");
  play.addEventListener("click", () => (reel.paused ? reel.play() : reel.pause()));
  reel.addEventListener("click", () => (reel.paused ? reel.play() : reel.pause()));
  reel.addEventListener("play", () => { play.textContent = "❚❚"; play.setAttribute("aria-label", "Pause video"); });
  reel.addEventListener("pause", () => { play.textContent = "▶"; play.setAttribute("aria-label", "Play video"); });
  reel.addEventListener("timeupdate", () => { bar.style.width = (reel.currentTime / reel.duration) * 100 + "%"; });
  mute.addEventListener("click", () => {
    reel.muted = !reel.muted;
    mute.textContent = reel.muted ? "🔇" : "🔊";
    mute.setAttribute("aria-label", reel.muted ? "Unmute" : "Mute");
  });
  let love = FD.store.get("fdLove", 0);
  $("#reel-love").textContent = love;
  reel.addEventListener("dblclick", (e) => {
    const r = phone.getBoundingClientRect();
    const h = document.createElement("span");
    h.className = "reel-heart"; h.textContent = "❤️";
    h.style.left = e.clientX - r.left - 30 + "px"; h.style.top = e.clientY - r.top - 40 + "px";
    phone.append(h); setTimeout(() => h.remove(), 900);
    FD.store.set("fdLove", ++love);
    FD.countTo($("#reel-love"), love, { duration: 300 });
  });
});
