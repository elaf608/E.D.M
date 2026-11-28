/* About & Contact: one-open-at-a-time FAQ, validated enquiry form, sealed-envelope thank-you */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s) => document.querySelector(s);

  // FAQ: opening one question closes the others
  document.querySelectorAll("#faq details").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) document.querySelectorAll("#faq details").forEach((o) => { if (o !== d) o.open = false; });
  }));

  const form = $("#contact-form"), msg = $("#message"), counter = $("#message-count");
  const rules = {
    "full-name": (v) => (!v.trim() ? "Please enter your name." : !/^[A-Za-z؀-ۿ][A-Za-z؀-ۿ '.-]+$/.test(v.trim()) ? "Please use letters only." : ""),
    email: (v) => (!v.trim() ? "Please enter your email." : !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? "That email doesn't look right." : ""),
    subject: () => (form.querySelector('input[name="subject"]:checked') ? "" : "Please choose a subject."),
    message: (v) => (v.trim().length < 10 ? "Please write at least 10 characters." : "")
  };
  function check(name, show = true) {
    const el = name === "subject" ? form.querySelector('input[name="subject"]') : document.getElementById(name);
    const error = rules[name](el.value || "");
    const field = el.closest(".field");
    if (show) {
      field.querySelector(".field-error").textContent = error;
      field.classList.toggle("invalid", !!error);
      field.classList.toggle("valid", !error && name !== "subject");
    }
    return !error;
  }
  function updateCount() {
    const n = msg.value.length;
    counter.textContent = `${n} / 500 characters`;
    counter.classList.toggle("warn", n > 450);
  }

  ["full-name", "email", "message"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => { if (el.value) check(id); });
    el.addEventListener("input", () => { if (el.closest(".field").matches(".invalid, .valid")) check(id); $("#form-feedback").textContent = ""; });
  });
  form.querySelectorAll('input[name="subject"]').forEach((r) => r.addEventListener("change", () => check("subject")));
  msg.addEventListener("input", updateCount);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = Object.keys(rules).map((k) => check(k));
    if (ok.includes(false)) {
      $("#form-feedback").textContent = "Please fix the highlighted fields.";
      form.querySelector(".invalid input, .invalid textarea")?.focus();
      return;
    }
    $("#sent-name").textContent = $("#full-name").value.trim().split(" ")[0];
    form.hidden = true;
    $("#sent").hidden = false;
    $("#sent").focus();
    FD.petals(100);
  });
  $("#send-another").addEventListener("click", () => {
    form.reset(); updateCount();
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("valid", "invalid"));
    $("#sent").hidden = true; form.hidden = false; $("#full-name").focus();
  });
  updateCount();
});
