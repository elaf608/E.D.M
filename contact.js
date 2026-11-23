const contactForm = document.querySelector("#contact-form");
const submitButton = contactForm.querySelector('button[type="submit"]');
const feedback = document.querySelector("#form-feedback");
const messageField = document.querySelector("#message");
const messageCount = document.querySelector("#message-count");

function updateMessageCount() {
  const count = messageField.value.length;
  messageCount.textContent = `${count} ${count === 1 ? "character" : "characters"}`;
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const fullName = document.querySelector("#full-name").value.trim();
  const message = messageField.value.trim();

  if (!fullName || !message) {
    feedback.textContent = "Please enter your name and a message.";
    return;
  }

  contactForm.reset();
  updateMessageCount(); // reset() doesn't fire "input", so refresh the counter
  feedback.textContent = "Your enquiry passed validation. This is a demo form.";
});

contactForm.addEventListener("input", () => {
  feedback.textContent = "";
});

messageField.addEventListener("input", updateMessageCount);

submitButton.disabled = false;
updateMessageCount();
