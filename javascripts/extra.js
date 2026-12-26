function setupNotes(root) {
  (root || document).querySelectorAll(".note-toggle").forEach(function (button) {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", function () {
      var note = button.closest(".note");
      if (!note) return;
      var open = note.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "less..." : "more...";
    });
  });
}

if (typeof document$ !== "undefined") {
  document$.subscribe(function () {
    setupNotes(document);
  });
} else {
  document.addEventListener("DOMContentLoaded", function () {
    setupNotes(document);
  });
  setupNotes(document);
}
