document.querySelectorAll(".om-outlet").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".om-outlet").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    document.getElementById("om-title").textContent = button.dataset.title;
    document.getElementById("om-text").textContent = button.dataset.text;
    document.getElementById("om-link").href = button.dataset.href;
  });
});
