const BASE_PRICES = {
  "bridal-shower": 1500,
  "themed-party": 1200,
  "birthday": 1000,
  "engagement": 2000,
  "henna-night": 1800,
  "baby-shower": 1300,
  "classy-event": 2500,
  "ramadan-gathering": 1600,
  "winter-outdoor": 2200
};

const PRICE_PER_GUEST = 25;

const EXTRAS_PRICES = {
  "Cake": 300,
  "Photography": 500,
  "Extra-decorations": 400
};

// Names for styles that come from the style quiz on the home page
const STYLE_NAMES = {
  "romantic-pink": "Romantic Pink",
  "elegant-burgundy": "Elegant Burgundy",
  "golden-glam": "Golden Glam",
  "fresh-garden": "Fresh Garden",
  "timeless-white": "Timeless White"
};


const form = document.querySelector("#build-form");
const nameInput = document.querySelector("#name");
const typeSelect = document.querySelector("#type");
const guestsInput = document.querySelector("#number");
const dateInput = document.querySelector("#date");
const colorSelect = document.querySelector("#color");
const requestsInput = document.querySelector("#requests");
const resultBox = document.querySelector("#estimate-result");
const feedback = document.querySelector("#form-feedback");
const params = new URLSearchParams(window.location.search);


// Today's date in the visitor's own time zone (toISOString() alone is UTC).
function localToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().split("T")[0];
}

dateInput.min = localToday();


// ---------- Pre-fill from the home page, décor page and style quiz ----------

function preselect(select, value) {
  const match = [...select.options].find((option) => option.value === value);
  if (!value || !match) {
    return;
  }
  select.value = value;
  for (const option of select.options) {
    option.defaultSelected = option === match; // keeps it after Reset
  }
}

preselect(typeSelect, params.get("event"));
preselect(colorSelect, params.get("color"));

const dateFromHome = params.get("date");
if (dateFromHome && dateFromHome >= dateInput.min) {
  dateInput.value = dateFromHome;
  dateInput.defaultValue = dateFromHome;
}

const styleName = STYLE_NAMES[params.get("style")] || "";
if (styleName) {
  document.querySelector("#style-note").textContent =
    `Your style: ${styleName}. We've filled in your colour and suggested décor.`;
}


// ---------- Estimate ----------

function calculateEstimate() {
  const guests = Number(guestsInput.value);
  const base = BASE_PRICES[typeSelect.value] || 0;
  const guestsCost = guests * PRICE_PER_GUEST;

  let extrasCost = 0;
  const chosenExtras = [];

  Object.keys(EXTRAS_PRICES).forEach((id) => {
    const checkbox = document.getElementById(id);
    if (checkbox && checkbox.checked) {
      extrasCost += EXTRAS_PRICES[id];
      chosenExtras.push(id.replace("-", " "));
    }
  });

  return {
    base,
    guests,
    guestsCost,
    extrasCost,
    chosenExtras,
    total: base + guestsCost + extrasCost
  };
}

function showEstimate() {
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const e = calculateEstimate();
  const typeName = typeSelect.options[typeSelect.selectedIndex].text;

  resultBox.innerHTML = `
    <h3>Your Estimate</h3>
    <ul>
      <li>${typeName} (base): AED ${e.base}</li>
      <li>${e.guests} guests × AED ${PRICE_PER_GUEST}: AED ${e.guestsCost}</li>
      <li>Extras (${e.chosenExtras.length ? e.chosenExtras.join(", ") : "none"}): AED ${e.extrasCost}</li>
    </ul>
    <p class="total">Estimated total: AED ${e.total}</p>
    <p class="note">This is an estimate only. We will confirm your final quotation.</p>
  `;
  resultBox.classList.add("visible");
}

document.querySelector("#estimate-button").addEventListener("click", showEstimate);


// ---------- Progress bar ----------

const progressBox = document.querySelector("#plan-progress");
const progressText = document.querySelector("#progress-text");
const progressPercent = document.querySelector("#progress-percent");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");

const STEPS = [
  { key: "decor",  done: () => form.querySelector('input[name="decor"]:checked') !== null },
  { key: "name",   done: () => nameInput.value.trim() !== "" },
  { key: "type",   done: () => typeSelect.value !== "" },
  { key: "date",   done: () => dateInput.value !== "" && dateInput.validity.valid },
  { key: "guests", done: () => guestsInput.value !== "" && guestsInput.validity.valid },
  { key: "colour", done: () => colorSelect.value !== "" }
];

function updateProgress() {
  let completed = 0;

  STEPS.forEach((step) => {
    const done = step.done();
    if (done) completed++;
    progressBox.querySelector(`[data-step="${step.key}"]`).classList.toggle("done", done);
  });

  const total = STEPS.length;
  const percent = Math.round((completed / total) * 100);
  const allDone = completed === total;

  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", completed);
  progressTrack.setAttribute("aria-valuetext", `${completed} of ${total} steps completed`);
  progressBox.classList.toggle("complete", allDone);
  progressText.textContent = allDone
    ? "All steps done! Send your request to unlock your event plan."
    : `${completed} of ${total} steps completed`;
}


// ---------- Completion reward ----------

const planReady = document.querySelector("#plan-ready");
const planName = document.querySelector("#plan-name");
const planSummary = document.querySelector("#plan-summary");
const planTotal = document.querySelector("#plan-total");

function formatDate(value) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

function selectedDecorNames() {
  return [...form.querySelectorAll('input[name="decor"]:checked')]
    .map((input) => input.dataset.label);
}

// Whole days from today (visitor's time zone) until the event date
function daysUntil(value) {
  const today = new Date(localToday() + "T00:00:00");
  const eventDay = new Date(value + "T00:00:00");
  return Math.round((eventDay - today) / 86400000);
}

function showCountdown() {
  // Create the countdown spot if the page doesn't have one yet
  let box = document.querySelector("#plan-countdown");
  if (!box) {
    box = document.createElement("p");
    box.id = "plan-countdown";
    box.className = "plan-countdown";
    document.querySelector("#plan-ready-title").after(box);
  }
  const eventName = typeSelect.options[typeSelect.selectedIndex].text;
  const days = daysUntil(dateInput.value);

  if (days <= 0) {
    box.textContent = `Your ${eventName} is today! ✨`;
    return;
  }

  const number = document.createElement("span");
  number.className = "countdown-number";
  const words = document.createElement("span");
  words.textContent = `${days === 1 ? "day" : "days"} to go until your ${eventName} ✨`;
  box.replaceChildren(number, " ", words);

  // Count up to the number for a little flourish (skipped for reduced motion)
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || days < 2) {
    number.textContent = days;
    return;
  }

  const duration = 900;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    number.textContent = Math.round(eased * days);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const colours = ["#70181d", "#ff8fab", "#f3dce2", "#d4a24c", "#ffffff"];
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("span");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.width = `${6 + Math.random() * 6}px`;
    piece.style.height = `${10 + Math.random() * 8}px`;
    piece.style.background = colours[i % colours.length];
    piece.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 200}px`);
    piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 1440}deg`);
    layer.append(piece);
  }

  document.body.append(layer);
  setTimeout(() => layer.remove(), 4500);
}

function showPlan() {
  const e = calculateEstimate();
  const name = nameInput.value.trim();
  const requests = requestsInput.value.trim();

  const rows = [
    ["Name", name],
    ["Event", typeSelect.options[typeSelect.selectedIndex].text],
    ["Date", formatDate(dateInput.value)],
    ["Guests", String(e.guests)],
    ["Décor", selectedDecorNames().join(", ")],
    ["Colour theme", colorSelect.options[colorSelect.selectedIndex].text],
    ["Extras", e.chosenExtras.length ? e.chosenExtras.join(", ") : "None"]
  ];
  if (styleName) rows.splice(1, 0, ["Style", styleName]);
  if (requests) rows.push(["Requests", requests]);

  // Built with textContent so anything the visitor typed is shown as plain text
  planSummary.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    return row;
  }));

  planName.textContent = name;
  planTotal.textContent = e.total;
  try {
    showCountdown();
  } catch (error) {
    console.error("Countdown could not be shown:", error);
  }

  form.hidden = true;
  planReady.hidden = false;
  planReady.scrollIntoView({ behavior: "smooth", block: "start" });
  planReady.focus({ preventScroll: true });
  launchConfetti();
}

document.querySelector("#plan-edit").addEventListener("click", () => {
  planReady.hidden = true;
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  nameInput.focus({ preventScroll: true });
});


// ---------- Form events ----------

form.addEventListener("input", () => {
  feedback.textContent = "";
  updateProgress();
  // Keep an open estimate up to date, but only while the form is valid,
  // so the browser doesn't pop up a validation bubble on every keystroke.
  if (resultBox.classList.contains("visible") && form.checkValidity()) {
    showEstimate();
  }
});

form.addEventListener("change", updateProgress);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  showPlan();
});

form.addEventListener("reset", () => {
  resultBox.innerHTML = "";
  resultBox.classList.remove("visible");
  feedback.textContent = "";
  setTimeout(updateProgress); // the fields are reset just after this event
});

updateProgress();
