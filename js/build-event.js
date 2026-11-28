/* =============================================================
   Build Your Event: décor chips, event-type tiles, guest slider,
   colour swatches, live animated estimate, progress tracker,
   validation, discount code and the invitation-style plan card
   ============================================================= */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);
  const form = $("#build-form");
  const params = new URLSearchParams(location.search);
  const STYLE_NAMES = { "romantic-pink": "Romantic Pink", "elegant-burgundy": "Elegant Burgundy", "golden-glam": "Golden Glam", "fresh-garden": "Fresh Garden", "timeless-white": "Timeless White" };
  const COLOURS = { Pink: "#f4b6c8", Blue: "#a9c4e0", Red: "#70181d", Green: "#8fae7e", Purple: "#b9a3d6", White: "#f8f4ef", Gold: "#d4a24c", Custom: "conic-gradient(#f4b6c8, #d4a24c, #8fae7e, #a9c4e0, #b9a3d6, #f4b6c8)" };
  const PROMO = "DETAIL10";
  let promoOn = FD.hasDiscount() || FD.store.get("fdPromo", false);

  /* ---------- Build the choice controls ---------- */
  $("#decor-chips").innerHTML = Object.entries(DECOR).map(([k, d]) =>
    `<label class="tile-opt" style="flex:0 0 auto"><input type="checkbox" name="decor" value="${k}"><span style="flex-direction:row;padding:10px 16px">${d.name}</span></label>`).join("");
  $("#type-tiles").innerHTML = Object.entries(EVENTS).map(([k, ev]) =>
    `<label class="tile-opt"><input type="radio" name="type" value="${k}" required><span><b>${ev.icon}</b>${ev.name}<small>from AED ${ev.base.toLocaleString()}</small></span></label>`).join("");
  $("#color-row").innerHTML = Object.entries(COLOURS).map(([name, c]) =>
    `<label class="color-opt"><input type="radio" name="color" value="${name}" required><i style="background:${c}"></i>${name}</label>`).join("");

  const nameInput = $("#name"), dateInput = $("#date"), guests = $("#number"), range = $("#guest-range"), requests = $("#requests");
  const decorBoxes = [...form.querySelectorAll('input[name="decor"]')];
  const checked = (n) => form.querySelector(`input[name="${n}"]:checked`);
  dateInput.min = FD.localToday();

  /* ---------- Pre-fill from the home page, décor page, quiz and gallery ---------- */
  params.getAll("decor").forEach((v) => { const b = decorBoxes.find((x) => x.value === v); if (b) b.checked = b.defaultChecked = true; });
  const setRadio = (n, v) => { const r = form.querySelector(`input[name="${n}"][value="${CSS.escape(v || "")}"]`); if (r) r.checked = r.defaultChecked = true; };
  setRadio("type", params.get("event"));
  setRadio("color", params.get("color"));
  const d0 = params.get("date");
  const startDate = d0 && d0 >= dateInput.min && !FDCal.isBooked(d0) ? d0 : "";
  dateInput.value = startDate;

  /* ---------- Booking calendar (replaces the plain date box) ---------- */
  const datePicked = $("#date-picked");
  function showPicked() {
    datePicked.textContent = dateInput.value ? `📅 ${FDCal.pretty(dateInput.value)} — available ✓` : "📅 No date picked yet — tap a day above.";
  }
  const cal = FDCal.create($("#build-cal"), {
    selected: startDate || null,
    onPick(date, status) {
      if (status === "free") {
        dateInput.value = date;
        showPicked();
      } else {
        dateInput.value = "";
        datePicked.textContent = status === "mine" ? `🎀 You've already booked ${FDCal.pretty(date)}.` : `💔 ${FDCal.pretty(date)} is already booked — please pick another day.`;
      }
      if (status === "free") showError("date");  // booked days explain themselves in the line below the calendar
      refresh();
    }
  });
  showPicked();
  if (params.get("requests")) requests.value = requests.defaultValue = params.get("requests").slice(0, 400);
  const styleName = STYLE_NAMES[params.get("style")] || "";
  if (styleName) $("#style-note").textContent = `✨ Your style: ${styleName}. We've filled in your colour and suggested décor.`;

  // Keep choices when hopping to the décor page and back
  $("#choose-decor-link").addEventListener("click", (e) => {
    const carry = new URLSearchParams();
    decorBoxes.filter((b) => b.checked).forEach((b) => carry.append("decor", b.value));
    if (checked("type")) carry.set("event", checked("type").value);
    if (dateInput.value) carry.set("date", dateInput.value);
    if (checked("color")) carry.set("color", checked("color").value);
    if (params.get("style")) carry.set("style", params.get("style"));
    e.currentTarget.href = "decor-options.html?" + carry.toString();
  });

  /* ---------- Guests: slider + number kept in sync, with a little crowd ---------- */
  function drawGuests() {
    const n = Math.max(0, Math.min(500, +guests.value || 0));
    const people = Math.min(40, Math.ceil(n / 5));
    $("#guest-icons").textContent = "👤".repeat(people) + (n > 200 ? "  🎉" : "");
  }
  range.addEventListener("input", () => { guests.value = range.value; guests.dispatchEvent(new Event("input", { bubbles: true })); });
  guests.addEventListener("input", () => { if (+guests.value >= 1 && +guests.value <= 500) range.value = guests.value; drawGuests(); });
  drawGuests();

  /* ---------- Requests counter ---------- */
  const reqCount = () => { const n = requests.value.length; $("#req-count").textContent = `${n} / 400`; $("#req-count").classList.toggle("warn", n > 360); };
  requests.addEventListener("input", reqCount); reqCount();

  /* ---------- Validation ---------- */
  const rules = {
    decor: () => (decorBoxes.some((b) => b.checked) ? "" : "Please select at least one décor option."),
    name: () => { const v = nameInput.value.trim(); return !v ? "Please enter your name." : !/^[A-Za-z؀-ۿ][A-Za-z؀-ۿ '.-]{1,49}$/.test(v) ? "Use letters only (at least 2)." : ""; },
    type: () => (checked("type") ? "" : "Please choose an event type."),
    date: () => {
      const v = dateInput.value;
      if (!v) return "Please pick a date on the calendar.";
      if (v < dateInput.min) return "Please choose a date from today onwards.";
      if (FDCal.isMine(v)) return "You've already booked this date.";
      if (BOOKED_DATES.includes(v)) return "Sorry, we're already booked on this date — please pick another.";
      return "";
    },
    guests: () => { const n = Number(guests.value); return !guests.value ? "How many guests?" : !Number.isInteger(n) || n < 1 || n > 500 ? "Guests must be a whole number from 1 to 500." : ""; },
    colour: () => (checked("color") ? "" : "Please choose a colour theme.")
  };
  const fieldOf = { decor: $("#decor-error"), name: nameInput, type: $("#type-tiles"), date: dateInput, guests: guests, colour: $("#color-row") };
  function showError(key, show = true) {
    const msg = rules[key]();
    const el = fieldOf[key];
    const box = key === "decor" ? null : el.closest(".field");
    const out = key === "decor" ? $("#decor-error") : box.querySelector(".field-error");
    if (show) {
      out.textContent = msg;
      box?.classList.toggle("invalid", !!msg);
      box?.classList.toggle("valid", !msg && ["name", "guests"].includes(key));
    }
    return !msg;
  }

  /* ---------- Estimate ---------- */
  function calc() {
    const type = checked("type")?.value;
    const base = type ? EVENTS[type].base : 0;
    const n = rules.guests() ? 0 : Number(guests.value);
    const guestsCost = n * PRICE_PER_GUEST;
    const chosenExtras = Object.keys(EXTRAS_PRICES).filter((id) => document.getElementById(id).checked);
    const extrasCost = chosenExtras.reduce((s, id) => s + EXTRAS_PRICES[id], 0);
    const sub = base + guestsCost + extrasCost;
    const discount = promoOn ? Math.round(sub * 0.1) : 0;
    return { type, base, guests: n, guestsCost, chosenExtras: chosenExtras.map((x) => x.replace("-", " ")), extrasCost, discount, total: sub - discount };
  }
  function renderEstimate() {
    const e = calc();
    FD.countTo($("#est-total"), e.total, { duration: 600 });
    const max = Math.max(e.base, e.guestsCost, e.extrasCost, 1);
    const row = (label, v, cls = "") => `<li class="${cls}"><span>${label}</span><b>${cls ? "−" : ""}AED ${v.toLocaleString()}</b><span class="bar"><span style="width:${(v / max) * 100}%"></span></span></li>`;
    $("#est-rows").innerHTML =
      row(e.type ? `${EVENTS[e.type].name} (base)` : "Event type (base)", e.base) +
      row(`${e.guests} guests × AED ${PRICE_PER_GUEST}`, e.guestsCost) +
      row(`Extras (${e.chosenExtras.length ? e.chosenExtras.join(", ") : "none"})`, e.extrasCost) +
      (e.discount ? row("DETAIL10 bow reward (10%)", e.discount, "discount") : "");
  }

  /* ---------- Progress tracker ---------- */
  const STEP_KEYS = ["decor", "name", "type", "date", "guests", "colour"];
  let wasComplete = false;
  function renderProgress() {
    let done = 0;
    STEP_KEYS.forEach((k) => {
      const ok = !rules[k]();
      if (ok) done++;
      document.querySelector(`[data-step="${k}"]`).classList.toggle("done", ok);
    });
    const pct = Math.round((done / STEP_KEYS.length) * 100);
    $("#progress-fill").style.width = pct + "%";
    $("#progress-percent").textContent = pct + "%";
    $("#progress-track").setAttribute("aria-valuenow", done);
    const all = done === STEP_KEYS.length;
    $("#progress-text").textContent = all ? "All steps done! Send your request ✨" : `${done} of ${STEP_KEYS.length} steps completed`;
    if (all && !wasComplete) FD.toast("Your plan is complete!", "Press “Request a Quotation” to see it.", "🎀");
    wasComplete = all;
    // Number badges in each section
    $("#fs-decor").classList.toggle("done", !rules.decor());
    $("#fs-details").classList.toggle("done", ["name", "type", "date", "guests"].every((k) => !rules[k]()));
    $("#fs-style").classList.toggle("done", !rules.colour());
  }

  function refresh() { renderEstimate(); renderProgress(); }

  form.addEventListener("input", (e) => {
    $("#form-feedback").textContent = "";
    const key = e.target.name === "decor" ? "decor" : e.target.name === "type" ? "type" : e.target.name === "color" ? "colour" : e.target.id === "number" ? "guests" : e.target.id;
    if (rules[key]) {
      const box = key === "decor" ? null : fieldOf[key].closest(".field");
      if (key === "decor" || ["type", "colour"].includes(key) || box?.classList.contains("invalid") || box?.classList.contains("valid")) showError(key);
    }
    refresh();
  });
  form.addEventListener("change", refresh);
  ["name", "number"].forEach((id) => document.getElementById(id).addEventListener("blur", () => showError(id === "number" ? "guests" : id)));

  /* ---------- Discount code ---------- */
  function promoState() {
    $("#promo").value = promoOn ? PROMO : $("#promo").value;
    $("#promo-msg").textContent = promoOn ? "🎀 DETAIL10 applied — 10% off!" : "";
    $("#promo-msg").style.color = promoOn ? "#2f7a49" : "";
  }
  $("#apply-promo").addEventListener("click", (e) => {
    if ($("#promo").value.trim().toUpperCase() === PROMO) {
      promoOn = true; FD.store.set("fdPromo", true); FD.sparkleAt(e.currentTarget);
      promoState(); refresh();
    } else {
      $("#promo-msg").style.color = ""; $("#promo-msg").textContent = "That code isn't valid. Hint: find all 6 hidden bows 🎀";
    }
  });
  promoState();

  /* ---------- Submit → invitation plan card ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = STEP_KEYS.map((k) => showError(k));
    if (results.includes(false)) {
      const first = STEP_KEYS[results.indexOf(false)];
      const target = first === "decor" ? decorBoxes[0] : first === "type" ? form.querySelector('input[name="type"]') : first === "colour" ? form.querySelector('input[name="color"]') : fieldOf[first];
      if (first === "date") cal.focusFirst(); else target.focus({ preventScroll: true });
      target.closest(".field, fieldset").scrollIntoView({ behavior: "smooth", block: "center" });
      $("#form-feedback").textContent = "Almost there — please check the highlighted fields.";
      return;
    }
    showPlan();
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      form.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid", "valid"));
      form.querySelectorAll(".field-error").forEach((f) => { if (f.id !== "promo-msg") f.textContent = ""; });
      dateInput.value = startDate; cal.setSelected(startDate); showPicked();
      range.value = guests.value; drawGuests(); reqCount(); promoState(); refresh();
    });
  });

  const formatDate = (v) => new Date(v + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const daysUntil = (v) => Math.round((new Date(v + "T00:00:00") - new Date(FD.localToday() + "T00:00:00")) / 86400000);

  function showPlan() {
    const e = calc();
    // "Engagement Parties" -> "Engagement Party", "Birthdays" -> "Birthday"
    const eventName = EVENTS[e.type].name.replace(/ies$/, "y").replace(/s$/, "");
    const rows = [
      ["Name", nameInput.value.trim()],
      ...(styleName ? [["Style", styleName]] : []),
      ["Event", eventName],
      ["Date", formatDate(dateInput.value)],
      ["Guests", String(e.guests)],
      ["Décor", decorBoxes.filter((b) => b.checked).map((b) => DECOR[b.value].name).join(", ")],
      ["Colour theme", checked("color").value],
      ["Extras", e.chosenExtras.length ? e.chosenExtras.join(", ") : "None"],
      ...(e.discount ? [["Discount", `DETAIL10 (−AED ${e.discount.toLocaleString()})`]] : []),
      ...(requests.value.trim() ? [["Requests", requests.value.trim()]] : [])
    ];
    // Built with textContent so anything typed is shown as plain text
    $("#plan-summary").replaceChildren(...rows.map(([k, v]) => {
      const div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = k; dd.textContent = v; div.append(dt, dd); return div;
    }));
    $("#plan-name").textContent = nameInput.value.trim();
    $("#plan-total").textContent = e.total.toLocaleString();

    // Save the booking so the date shows as "Booked by you" on both calendars
    bookedDate = dateInput.value;
    FDCal.book({ date: bookedDate, name: nameInput.value.trim(), event: eventName, guests: e.guests, total: e.total });
    $("#booked-badge").textContent = `✓ ${FDCal.pretty(bookedDate)} is booked for you`;

    const days = daysUntil(dateInput.value), cd = $("#plan-countdown");
    if (days <= 0) cd.textContent = `Your ${eventName} is today! ✨`;
    else {
      cd.innerHTML = `<b id="cd-num">0</b><span></span>`;
      cd.querySelector("span").textContent = `${days === 1 ? "day" : "days"} to go until your ${eventName} ✨`;
      FD.countTo($("#cd-num"), days, { duration: 1200 });
    }

    $("#builder").hidden = true;
    $("#plan-ready").hidden = false;
    $("#plan-ready").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#plan-ready").focus({ preventScroll: true });
    FD.petals(160);
  }
  let bookedDate = null;
  function backToForm() {
    $("#plan-ready").hidden = true; $("#builder").hidden = false;
    $("#builder").scrollIntoView({ behavior: "smooth" }); nameInput.focus({ preventScroll: true });
  }
  // Editing releases the date while you change things; sending again re-books it
  $("#plan-edit").addEventListener("click", () => {
    if (bookedDate) { FDCal.cancel(bookedDate); dateInput.value = bookedDate; cal.setSelected(bookedDate); showPicked(); refresh(); }
    FD.toast("Editing your plan", "Your date is held here — send the form again to re-book it.", "✏️");
    backToForm();
  });
  $("#plan-cancel").addEventListener("click", async () => {
    const ok = await FD.modal({ img: "images/bow.svg", title: "Cancel your booking?", html: `<p>${FDCal.pretty(bookedDate)} will become available again.</p>`,
      actions: [{ label: "Yes, cancel it", value: true }, { label: "Keep it", cls: "btn-outline", value: false }] });
    if (!ok) return;
    FDCal.cancel(bookedDate); bookedDate = null;
    dateInput.value = ""; cal.setSelected(null); showPicked(); refresh();
    FD.toast("Booking cancelled", "That date is available again.", "📅");
    backToForm();
  });
  $("#plan-print").addEventListener("click", () => window.print());

  refresh();
});
