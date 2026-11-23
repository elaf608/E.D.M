const BOOKED_DATES = [
  "2026-11-20",
  "2026-11-27",
  "2026-12-04",
  "2026-12-18",
  "2026-12-25"
];

const checkDate = document.querySelector("#check-date");
const checkButton = document.querySelector("#check-button");
const result = document.querySelector("#availability-result");


// Today's date in the visitor's own time zone (toISOString() alone is UTC).
function localToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().split("T")[0];
}

checkDate.min = localToday();

function checkAvailability() {
  const chosen = checkDate.value;

  if (!chosen) {
    result.textContent = "Please choose a date first.";
    return;
  }

  if (chosen < checkDate.min) {
    result.textContent = "Please choose a date from today onwards.";
    return;
  }

  if (BOOKED_DATES.includes(chosen)) {
    result.textContent = "Sorry, this date is already booked. Please try another date.";
    return;
  }

  const link = document.createElement("a");
  link.href = "build-event.html?date=" + encodeURIComponent(chosen);
  link.textContent = "Request a Quotation";

  result.replaceChildren("Good news, this date is available! ", link);
}

checkButton.addEventListener("click", checkAvailability);

checkDate.addEventListener("input", () => {
  result.textContent = "";
});
