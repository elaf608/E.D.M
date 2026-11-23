// STYLE QUIZ (home page)
// Each answer adds points to one or more styles; the style with the most
// points wins. The last question picks a "highlight" décor option.

const QUIZ_STYLES = {
  "romantic-pink": {
    name: "Romantic Pink",
    colour: "Pink",
    swatch: "#f4b6c8",
    description: "Soft blush tones, fresh flowers and gentle draping. Sweet, dreamy and full of heart.",
    decor: ["backdrops-draping", "candy-station"]
  },
  "elegant-burgundy": {
    name: "Elegant Burgundy",
    colour: "Red",
    swatch: "#70181d",
    description: "Deep burgundy, candlelight and rich textures for a refined, dramatic celebration.",
    decor: ["dining-table", "backdrops-draping"]
  },
  "golden-glam": {
    name: "Golden Glam",
    colour: "Gold",
    swatch: "#d4a24c",
    description: "Gold accents, shimmering details and bold statement pieces that catch the light.",
    decor: ["backdrops-draping", "drinks-table"]
  },
  "fresh-garden": {
    name: "Fresh Garden",
    colour: "Green",
    swatch: "#8fae7e",
    description: "Greenery, natural textures and fresh florals for a relaxed, airy celebration.",
    decor: ["food-table", "dining-table"]
  },
  "timeless-white": {
    name: "Timeless White",
    colour: "White",
    swatch: "#f8f4ef",
    description: "Crisp white linens, clean lines and simple florals. Calm, classic and effortless.",
    decor: ["dining-table", "food-table"]
  }
};

const DECOR_NAMES = {
  "backdrops-draping": "Backdrops & Draping",
  "dining-table": "Dining Table Styling",
  "candy-station": "Candy Station",
  "food-table": "Food Table",
  "drinks-table": "Drinks Table"
};

const quizForm = document.querySelector("#quiz-form");

if (quizForm) {
  const questions = [...quizForm.querySelectorAll(".quiz-question")];
  const stepText = document.querySelector("#quiz-step");
  const trackFill = document.querySelector("#quiz-track-fill");
  const quizError = document.querySelector("#quiz-error");
  const backButton = document.querySelector("#quiz-back");
  const nextButton = document.querySelector("#quiz-next");
  const finishButton = document.querySelector("#quiz-finish");

  const result = document.querySelector("#quiz-result");
  const resultSwatch = document.querySelector("#result-swatch");
  const resultName = document.querySelector("#result-name");
  const resultDescription = document.querySelector("#result-description");
  const resultDecor = document.querySelector("#result-decor");
  const resultBuild = document.querySelector("#result-build");
  const retakeButton = document.querySelector("#quiz-retake");

  let current = 0;

  function answeredCount() {
    return questions.filter((q) => q.querySelector("input:checked")).length;
  }

  function updateTrack() {
    trackFill.style.width = `${(answeredCount() / questions.length) * 100}%`;
  }

  function showQuestion(index) {
    current = index;
    questions.forEach((question, n) => {
      question.hidden = n !== index;
    });

    const isLast = index === questions.length - 1;
    stepText.textContent = `Question ${index + 1} of ${questions.length}`;
    backButton.hidden = index === 0;
    nextButton.hidden = isLast;
    finishButton.hidden = !isLast;
    quizError.textContent = "";
    updateTrack();
  }

  function focusCurrent() {
    const question = questions[current];
    (question.querySelector("input:checked") || question.querySelector("input")).focus();
  }

  function currentIsAnswered() {
    if (questions[current].querySelector("input:checked")) {
      return true;
    }
    quizError.textContent = "Please choose an answer to continue.";
    focusCurrent();
    return false;
  }

  function showResult() {
    // Add up the points for each style
    const scores = {};
    Object.keys(QUIZ_STYLES).forEach((key) => { scores[key] = 0; });

    quizForm.querySelectorAll("input:checked[data-scores]").forEach((input) => {
      input.dataset.scores.split(",").forEach((pair) => {
        const [style, points] = pair.split(":");
        scores[style.trim()] += Number(points);
      });
    });

    const winnerKey = Object.keys(scores).reduce((best, key) =>
      scores[key] > scores[best] ? key : best
    );
    const style = QUIZ_STYLES[winnerKey];

    // The last question's answer becomes the highlight décor
    const highlight = quizForm.querySelector("input:checked[data-decor]");
    const decor = [...new Set([highlight ? highlight.dataset.decor : null, ...style.decor])]
      .filter(Boolean);

    resultSwatch.style.background = style.swatch;
    resultName.textContent = style.name;
    resultDescription.textContent = style.description;

    resultDecor.replaceChildren(...decor.map((key) => {
      const item = document.createElement("li");
      item.textContent = DECOR_NAMES[key];
      return item;
    }));

    const link = new URLSearchParams();
    link.set("style", winnerKey);
    link.set("color", style.colour);
    decor.forEach((key) => link.append("decor", key));
    resultBuild.href = "build-event.html?" + link.toString();

    trackFill.style.width = "100%";
    quizForm.hidden = true;
    result.hidden = false;
    result.focus();
  }

  quizForm.addEventListener("change", () => {
    quizError.textContent = "";
    updateTrack();
  });

  nextButton.addEventListener("click", () => {
    if (currentIsAnswered()) {
      showQuestion(current + 1);
      focusCurrent();
    }
  });

  backButton.addEventListener("click", () => {
    showQuestion(current - 1);
    focusCurrent();
  });

  // Enter key and the "See My Style" button both submit the form
  quizForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!currentIsAnswered()) {
      return;
    }
    if (current < questions.length - 1) {
      showQuestion(current + 1);
      focusCurrent();
    } else {
      showResult();
    }
  });

  retakeButton.addEventListener("click", () => {
    quizForm.reset();
    result.hidden = true;
    quizForm.hidden = false;
    showQuestion(0);
    focusCurrent();
  });

  showQuestion(0);
}
