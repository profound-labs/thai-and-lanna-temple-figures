function galleryColumnCount(grid) {
  if (window.matchMedia("(orientation: landscape) and (max-width: 59.9375em)").matches) {
    return 3;
  }
  if (window.matchMedia("(max-width: 44.9375em)").matches) {
    return 2;
  }
  var rootSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  var columnWidth = 9.5 * rootSize;
  var gap = 0.65 * rootSize;
  var available = grid.clientWidth || window.innerWidth;
  return Math.max(1, Math.floor((available + gap) / (columnWidth + gap)));
}

function layoutGalleryGrid(grid) {
  if (!grid) return;
  var items = grid._galleryItems;
  if (!items) {
    items = Array.prototype.slice.call(grid.querySelectorAll(".gallery-item"));
    grid._galleryItems = items;
  }
  if (!items.length) return;
  var count = galleryColumnCount(grid);
  grid.classList.add("is-masonry");
  if (grid.dataset.galleryColumns === String(count) && grid.querySelector(".gallery-column")) {
    return;
  }
  var columns = [];
  var fragment = document.createDocumentFragment();
  for (var i = 0; i < count; i++) {
    var column = document.createElement("div");
    column.className = "gallery-column";
    columns.push(column);
    fragment.appendChild(column);
  }
  grid.textContent = "";
  grid.appendChild(fragment);
  items.forEach(function (item, index) {
    columns[index % count].appendChild(item);
  });
  grid.dataset.galleryColumns = String(count);
}

function setupGallery(root) {
  (root || document).querySelectorAll(".gallery-grid").forEach(function (grid) {
    layoutGalleryGrid(grid);
  });
  (root || document).querySelectorAll(".gallery-toggle").forEach(function (button) {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", function () {
      var gallery = button.closest(".gallery");
      if (!gallery) return;
      var open = gallery.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "close gallery" : "open gallery";
    });
  });
}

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
    setupGallery(document);
  });
} else {
  document.addEventListener("DOMContentLoaded", function () {
    setupNotes(document);
    setupGallery(document);
  });
  setupNotes(document);
  setupGallery(document);
}

var galleryResizeTimer;
window.addEventListener("resize", function () {
  window.clearTimeout(galleryResizeTimer);
  galleryResizeTimer = window.setTimeout(function () {
    document.querySelectorAll(".gallery-grid").forEach(function (grid) {
      layoutGalleryGrid(grid);
    });
  }, 100);
});
