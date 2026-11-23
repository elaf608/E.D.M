const decorForm = document.querySelector("#decor-form");
const decorCheckboxes = document.querySelectorAll('input[name="decor"]');
const selectedList = document.querySelector("#selected-decor-list");
const decorCount = document.querySelector("#decor-count");
const decorError = document.querySelector("#decor-error");
const params = new URLSearchParams(window.location.search);

// Coming back from Build Your Event: tick what was already chosen.
const previousDecor = params.getAll("decor");
decorCheckboxes.forEach((checkbox) => {
  if (previousDecor.includes(checkbox.value)) {
    checkbox.checked = true;
  }
});

// Carry the event type and date through to Build Your Event,
// so they are not lost on the way.
["event", "date", "color", "style"].forEach((name) => {
  const value = params.get(name);
  if (value) {
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.name = name;
    hidden.value = value;
    decorForm.append(hidden);
  }
});

function updateSelectedDecor() {
  const selectedDecor = [];

  decorCheckboxes.forEach((checkbox) => {
    if (checkbox.checked) {
      const card = checkbox.closest(".decor-card");
      selectedDecor.push(card.querySelector("h2").textContent);
    }
  });

  selectedList.replaceChildren();

  selectedDecor.forEach((decorName) => {
    const item = document.createElement("li");
    item.textContent = decorName;
    selectedList.append(item);
  });

  const n = selectedDecor.length;
  decorCount.textContent = `${n} ${n === 1 ? "option" : "options"} selected`;

  if (n > 0) {
    decorError.textContent = "";
  }
}

decorCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", updateSelectedDecor);
});

decorForm.addEventListener("submit", (event) => {
  const anyChecked = [...decorCheckboxes].some((checkbox) => checkbox.checked);
  if (!anyChecked) {
    event.preventDefault();
    decorError.textContent = "Please select at least one décor option.";
    decorCheckboxes[0].focus();
  }
});

updateSelectedDecor();
