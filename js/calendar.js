/* =============================================================
   Shared booking calendar (used on Home and Build Your Event)
   - Shows our booked dates (BOOKED_DATES in data.js)
   - Shows the visitor's own bookings (saved in the browser)
   - Lets the visitor pick a date, book it and cancel it
   ============================================================= */
"use strict";

const FDCal = (() => {
  const KEY = "fdBookings";

  /* ---------- The visitor's bookings ---------- */
  const mine = () => FD.store.get(KEY, []);
  const isMine = (d) => mine().some((b) => b.date === d);
  const isBooked = (d) => BOOKED_DATES.includes(d) || isMine(d);
  function book(booking) {
    FD.store.set(KEY, [...mine().filter((b) => b.date !== booking.date), booking].sort((a, b) => a.date.localeCompare(b.date)));
    document.dispatchEvent(new CustomEvent("fd:bookings"));
  }
  function cancel(date) {
    FD.store.set(KEY, mine().filter((b) => b.date !== date));
    document.dispatchEvent(new CustomEvent("fd:bookings"));
  }
  const pretty = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  /* ---------- Calendar widget ---------- */
  function create(root, { onPick = () => {}, selected = null } = {}) {
    const today = FD.localToday();
    const view = new Date((selected || today) + "T00:00:00"); view.setDate(1);
    root.innerHTML = `
      <div class="cal-head">
        <button type="button" class="icon-btn cal-prev" aria-label="Previous month">‹</button>
        <h3 class="cal-title" aria-live="polite"></h3>
        <button type="button" class="icon-btn cal-next" aria-label="Next month">›</button>
      </div>
      <div class="cal-grid" role="group"></div>
      <div class="cal-legend"><span><i></i>Available</span><span><i class="b"></i>Booked</span><span><i class="m"></i>Booked by you</span><span><i class="s"></i>Your pick</span></div>`;
    const grid = root.querySelector(".cal-grid");
    const iso = (d) => d.toLocaleDateString("en-CA");

    function render() {
      root.querySelector(".cal-title").textContent = view.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      const startDay = (view.getDay() + 6) % 7; // weeks start on Monday
      const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      let html = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span class="dow">${d}</span>`).join("");
      html += "<span></span>".repeat(startDay);
      for (let d = 1; d <= days; d++) {
        const date = iso(new Date(view.getFullYear(), view.getMonth(), d));
        const past = date < today, own = isMine(date), taken = BOOKED_DATES.includes(date);
        const cls = ["cal-day", taken ? "booked" : "", own ? "mine" : "", date === today ? "today" : "", date === selected ? "selected" : ""].join(" ");
        const label = pretty(date) + (own ? ", booked by you" : taken ? ", booked" : past ? "" : ", available");
        html += `<button type="button" class="${cls}" data-date="${date}" ${past ? "disabled" : ""} aria-label="${label}" aria-pressed="${date === selected}">${d}</button>`;
      }
      grid.innerHTML = html;
      const now = new Date(today + "T00:00:00");
      root.querySelector(".cal-prev").disabled = view.getFullYear() === now.getFullYear() && view.getMonth() === now.getMonth();
    }

    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".cal-day");
      if (!b || b.disabled) return;
      const date = b.dataset.date;
      const status = isMine(date) ? "mine" : BOOKED_DATES.includes(date) ? "booked" : "free";
      if (status === "free") { selected = date; FD.burst(e.clientX, e.clientY, 10); }
      render();
      onPick(date, status);
    });
    root.querySelector(".cal-prev").addEventListener("click", () => { view.setMonth(view.getMonth() - 1); render(); });
    root.querySelector(".cal-next").addEventListener("click", () => { view.setMonth(view.getMonth() + 1); render(); });
    document.addEventListener("fd:bookings", render);
    render();

    return {
      render,
      setSelected(d) { selected = d || null; if (d) { view.setTime(new Date(d + "T00:00:00").getTime()); view.setDate(1); } render(); },
      focusFirst() { grid.querySelector(".cal-day:not(:disabled)")?.focus(); }
    };
  }

  return { mine, isMine, isBooked, book, cancel, pretty, create };
})();
