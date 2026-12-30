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

function placeMapName(place) {
  var heading = place.querySelector(".place-name");
  return heading ? heading.textContent.trim() : place.id;
}

function placeMapOverlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function placeMapOverlapArea(a, b) {
  var overlapWidth = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  var overlapHeight = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return overlapWidth > 0 && overlapHeight > 0 ? overlapWidth * overlapHeight : 0;
}

function placeMapLabelCandidates(marker, width, height) {
  var gap = 10;
  var step = height + 8;
  var candidates = [];
  for (var i = 0; i < 16; i++) {
    var offsets = i === 0 ? [0] : [-i, i];
    for (var j = 0; j < offsets.length; j++) {
      var top = marker.y - height / 2 + offsets[j] * step;
      candidates.push({ left: marker.x + gap, top: top });
      candidates.push({ left: marker.x - gap - width, top: top });
    }
  }
  candidates.push({ left: marker.x - width / 2, top: marker.y + gap });
  candidates.push({ left: marker.x - width / 2, top: marker.y - gap - height });
  for (var k = 1; k <= 8; k++) {
    var dx = k * 16;
    candidates.push({ left: marker.x - width / 2 + dx, top: marker.y + gap });
    candidates.push({ left: marker.x - width / 2 - dx, top: marker.y + gap });
    candidates.push({ left: marker.x - width / 2 + dx, top: marker.y - gap - height });
    candidates.push({ left: marker.x - width / 2 - dx, top: marker.y - gap - height });
  }
  return candidates;
}

function placeMapLabelPosition(marker, width, height, mapWidth, mapHeight, placed, dots) {
  var candidates = placeMapLabelCandidates(marker, width, height);
  for (var i = 0; i < candidates.length; i++) {
    var candidate = candidates[i];
    var rect = {
      left: candidate.left,
      top: candidate.top,
      right: candidate.left + width,
      bottom: candidate.top + height
    };
    if (rect.left < 2 || rect.top < 2 || rect.right > mapWidth - 2 || rect.bottom > mapHeight - 2) {
      continue;
    }
    var collides = false;
    for (var j = 0; j < placed.length; j++) {
      if (placeMapOverlaps(rect, placed[j])) {
        collides = true;
        break;
      }
    }
    if (!collides) {
      for (var k = 0; k < dots.length; k++) {
        if (placeMapOverlaps(rect, dots[k])) {
          collides = true;
          break;
        }
      }
    }
    if (!collides) {
      return candidate;
    }
  }
  var maxLeft = Math.max(2, mapWidth - width - 2);
  var maxTop = Math.max(2, mapHeight - height - 2);
  var best = null;
  var bestScore = Infinity;
  for (var m = 0; m < candidates.length; m++) {
    var fallback = candidates[m];
    var left = Math.max(2, Math.min(maxLeft, fallback.left));
    var top = Math.max(2, Math.min(maxTop, fallback.top));
    var fallbackRect = {
      left: left,
      top: top,
      right: left + width,
      bottom: top + height
    };
    var rawRight = fallback.left + width;
    var rawBottom = fallback.top + height;
    var overflow =
      Math.max(0, 2 - fallback.left) +
      Math.max(0, 2 - fallback.top) +
      Math.max(0, rawRight - (mapWidth - 2)) +
      Math.max(0, rawBottom - (mapHeight - 2));
    var score = overflow * 20 + m * 0.01;
    for (var n = 0; n < placed.length; n++) {
      score += placeMapOverlapArea(fallbackRect, placed[n]) * 3;
    }
    for (var p = 0; p < dots.length; p++) {
      score += placeMapOverlapArea(fallbackRect, dots[p]) * 5;
    }
    if (score < bestScore) {
      bestScore = score;
      best = { left: left, top: top };
    }
  }
  return best || { left: Math.max(2, Math.min(maxLeft, candidates[0].left)), top: Math.max(2, Math.min(maxTop, candidates[0].top)) };
}

function placeMapClosestPoint(x, y, rect) {
  return {
    x: Math.max(rect.left, Math.min(x, rect.right)),
    y: Math.max(rect.top, Math.min(y, rect.bottom))
  };
}

var PLACES_MAP_MAX_SCALE = 10;
var PLACES_MAP_ZOOM_STEP = 1.5;
var PLACES_MAP_IMAGE_ASPECT = 1051.164 / 1849.133;
var PLACE_MAP_ASPECT = 4 / 3;
var PLACE_MAP_CROP_WIDTH = 0.5708;
var PLACE_MAP_CROP_HEIGHT = PLACE_MAP_CROP_WIDTH * PLACES_MAP_IMAGE_ASPECT / PLACE_MAP_ASPECT;

function measurePlacesMapMarkers(state) {
  if (!state || !state.markers) return;
  var rootSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  state.dotHalf = 0.55 * rootSize / 2 + 2;
  state.markers.forEach(function (marker) {
    if (marker.label.style.display === "none") return;
    marker.labelWidth = marker.label.offsetWidth;
    marker.labelHeight = marker.label.offsetHeight;
  });
}

function ensurePlacesMapMarkers(map, state) {
  if (state.markers) return true;
  var overlay = map.querySelector(".places-map-overlay");
  if (!overlay) return false;
  var places = Array.prototype.slice.call(document.querySelectorAll(".place[data-lat][data-lon]"));
  if (!places.length) return false;
  var north = parseFloat(map.dataset.mapNorth);
  var south = parseFloat(map.dataset.mapSouth);
  var west = parseFloat(map.dataset.mapWest);
  var east = parseFloat(map.dataset.mapEast);
  if (!isFinite(north) || !isFinite(south) || !isFinite(west) || !isFinite(east)) return false;
  overlay.textContent = "";
  var svgNS = "http://www.w3.org/2000/svg";
  var lines = document.createElementNS(svgNS, "svg");
  lines.setAttribute("class", "places-map-lines");
  lines.setAttribute("aria-hidden", "true");
  lines.setAttribute("focusable", "false");
  overlay.appendChild(lines);
  state.lines = lines;
  state.bounds = { north: north, south: south, west: west, east: east };
  state.markers = places.map(function (place) {
    var lat = parseFloat(place.dataset.lat);
    var lon = parseFloat(place.dataset.lon);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    var name = placeMapName(place);
    var dot = document.createElement("a");
    dot.className = "places-map-dot";
    dot.setAttribute("href", "#" + place.id);
    dot.setAttribute("tabindex", "-1");
    dot.setAttribute("aria-hidden", "true");
    dot.title = name;
    dot.style.display = "none";
    overlay.appendChild(dot);
    var label = document.createElement("a");
    label.className = "places-map-label";
    label.setAttribute("href", "#" + place.id);
    label.title = name;
    var labelText = document.createElement("span");
    labelText.className = "places-map-label-text";
    labelText.textContent = name;
    label.appendChild(labelText);
    label.style.left = "0px";
    label.style.top = "0px";
    label.style.visibility = "hidden";
    overlay.appendChild(label);
    var line = document.createElementNS(svgNS, "line");
    line.setAttribute("class", "places-map-leader");
    line.style.display = "none";
    lines.appendChild(line);
    return {
      place: place,
      name: name,
      lat: lat,
      lon: lon,
      dot: dot,
      label: label,
      line: line,
      labelWidth: 0,
      labelHeight: 0
    };
  }).filter(function (marker) {
    return marker;
  });
  measurePlacesMapMarkers(state);
  return state.markers.length > 0;
}

function clampPlacesMapState(state, width, height) {
  if (!isFinite(state.scale)) state.scale = 1;
  state.scale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, state.scale));
  if (!isFinite(state.tx)) state.tx = 0;
  if (!isFinite(state.ty)) state.ty = 0;
  var minX = Math.min(0, width - width * state.scale);
  var minY = Math.min(0, height - height * state.scale);
  state.tx = Math.max(minX, Math.min(0, state.tx));
  state.ty = Math.max(minY, Math.min(0, state.ty));
}

function renderPlacesMap(map) {
  var state = map._placesMapState;
  var image = map.querySelector(".places-map-image");
  if (!state || !image || !image.complete || !image.naturalWidth) return;
  var width = map.clientWidth;
  var height = map.clientHeight;
  if (!width || !height) return;
  if (!ensurePlacesMapMarkers(map, state)) return;
  if (state.markers.some(function (marker) { return !marker.labelWidth || !marker.labelHeight; })) {
    measurePlacesMapMarkers(state);
  }
  clampPlacesMapState(state, width, height);
  map.classList.toggle("is-zoomed", state.scale > 1.0001);
  image.style.transform =
    "translate(" + state.tx.toFixed(2) + "px, " + state.ty.toFixed(2) + "px) scale(" + state.scale.toFixed(4) + ")";
  state.lines.setAttribute("viewBox", "0 0 " + width + " " + height);
  var controlRect = null;
  var controls = map.querySelector(".places-map-controls");
  if (controls) {
    var mapRect = map.getBoundingClientRect();
    var controlsBox = controls.getBoundingClientRect();
    if (controlsBox.width && controlsBox.height) {
      controlRect = {
        left: controlsBox.left - mapRect.left - map.clientLeft - 4,
        top: controlsBox.top - mapRect.top - map.clientTop - 4,
        right: controlsBox.right - mapRect.left - map.clientLeft + 4,
        bottom: controlsBox.bottom - mapRect.top - map.clientTop + 4
      };
    }
  }
  var bounds = state.bounds;
  var visible = [];
  state.markers.forEach(function (marker) {
    var baseX = (marker.lon - bounds.west) / (bounds.east - bounds.west) * width;
    var baseY = (bounds.north - marker.lat) / (bounds.north - bounds.south) * height;
    var x = state.tx + baseX * state.scale;
    var y = state.ty + baseY * state.scale;
    marker.x = x;
    marker.y = y;
    if (x < -8 || x > width + 8 || y < -8 || y > height + 8) {
      marker.dot.style.display = "none";
      marker.label.style.display = "none";
      marker.label.style.visibility = "";
      marker.line.style.display = "none";
      return;
    }
    marker.dot.style.display = "";
    marker.dot.style.left = x.toFixed(2) + "px";
    marker.dot.style.top = y.toFixed(2) + "px";
    if (!state.showLabels) {
      marker.label.style.display = "none";
      marker.label.style.visibility = "";
      marker.line.style.display = "none";
      return;
    }
    marker.label.style.display = "";
    visible.push(marker);
  });
  visible.sort(function (a, b) {
    return a.y - b.y || a.x - b.x;
  });
  var dotHalf = state.dotHalf || 6.5;
  var dotRects = visible.map(function (marker) {
    return {
      left: marker.x - dotHalf,
      top: marker.y - dotHalf,
      right: marker.x + dotHalf,
      bottom: marker.y + dotHalf
    };
  });
  var placedRects = controlRect ? [controlRect] : [];
  visible.forEach(function (marker) {
    var position = placeMapLabelPosition(
      marker,
      marker.labelWidth,
      marker.labelHeight,
      width,
      height,
      placedRects,
      dotRects
    );
    var rect = {
      left: position.left,
      top: position.top,
      right: position.left + marker.labelWidth,
      bottom: position.top + marker.labelHeight
    };
    marker.label.style.left = position.left.toFixed(2) + "px";
    marker.label.style.top = position.top.toFixed(2) + "px";
    marker.label.style.visibility = "";
    placedRects.push(rect);
    var endpoint = placeMapClosestPoint(marker.x, marker.y, rect);
    if (Math.abs(endpoint.x - marker.x) + Math.abs(endpoint.y - marker.y) > 2) {
      marker.line.style.display = "";
      marker.line.setAttribute("x1", marker.x.toFixed(2));
      marker.line.setAttribute("y1", marker.y.toFixed(2));
      marker.line.setAttribute("x2", endpoint.x.toFixed(2));
      marker.line.setAttribute("y2", endpoint.y.toFixed(2));
    } else {
      marker.line.style.display = "none";
    }
  });
}

function schedulePlacesMapRender(map) {
  if (map._placesMapRenderFrame) return;
  var raf = window.requestAnimationFrame || function (callback) {
    return window.setTimeout(callback, 16);
  };
  map._placesMapRenderFrame = raf(function () {
    map._placesMapRenderFrame = 0;
    renderPlacesMap(map);
  });
}

function zoomPlacesMap(map, focalX, focalY, nextScale) {
  var state = map._placesMapState;
  if (!state) return;
  var width = map.clientWidth;
  var height = map.clientHeight;
  if (!width || !height) return;
  nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
  if (Math.abs(nextScale - state.scale) < 0.0005) return;
  var baseX = (focalX - state.tx) / state.scale;
  var baseY = (focalY - state.ty) / state.scale;
  state.scale = nextScale;
  state.tx = focalX - baseX * nextScale;
  state.ty = focalY - baseY * nextScale;
  clampPlacesMapState(state, width, height);
  schedulePlacesMapRender(map);
}

function beginPlacesMapGesture(map) {
  var state = map._placesMapState;
  if (!state) return;
  var pointers = [];
  state.pointers.forEach(function (pointer) {
    pointers.push(pointer);
  });
  if (pointers.length === 1) {
    state.gesture = {
      mode: "pan",
      id: pointers[0].id,
      startX: pointers[0].x,
      startY: pointers[0].y,
      startTx: state.tx,
      startTy: state.ty
    };
  } else if (pointers.length >= 2) {
    var a = pointers[0];
    var b = pointers[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.x + b.x) / 2 - rect.left;
    var midY = (a.y + b.y) / 2 - rect.top;
    var distance = Math.hypot(a.x - b.x, a.y - b.y);
    state.gesture = {
      mode: "pinch",
      startDistance: Math.max(distance, 1),
      startScale: state.scale,
      baseX: (midX - state.tx) / state.scale,
      baseY: (midY - state.ty) / state.scale
    };
  } else {
    state.gesture = null;
  }
}

function placesMapPointerDown(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.pointerType === "touch") return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (event.target.closest && event.target.closest(".places-map-controls, .places-map-label, .places-map-dot")) {
    return;
  }
  if (state.scale <= 1.0001) return;
  state.pointers.set(event.pointerId, {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY
  });
  map.classList.add("is-panning");
  if (map.setPointerCapture) {
    try {
      map.setPointerCapture(event.pointerId);
    } catch (error) {}
  }
  beginPlacesMapGesture(map);
}

function placesMapPointerMove(map, event) {
  var state = map._placesMapState;
  if (!state || event.pointerType === "touch" || !state.pointers.has(event.pointerId)) return;
  state.pointers.set(event.pointerId, {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY
  });
  var gesture = state.gesture;
  if (!gesture) return;
  if (gesture.mode === "pan") {
    if (event.pointerId !== gesture.id) return;
    var pointer = state.pointers.get(event.pointerId);
    state.tx = gesture.startTx + pointer.x - gesture.startX;
    state.ty = gesture.startTy + pointer.y - gesture.startY;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  } else if (gesture.mode === "pinch") {
    var pointers = [];
    state.pointers.forEach(function (activePointer) {
      pointers.push(activePointer);
    });
    if (pointers.length < 2) return;
    var a = pointers[0];
    var b = pointers[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.x + b.x) / 2 - rect.left;
    var midY = (a.y + b.y) / 2 - rect.top;
    var distance = Math.hypot(a.x - b.x, a.y - b.y);
    var nextScale = gesture.startScale * distance / gesture.startDistance;
    nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
    state.scale = nextScale;
    state.tx = midX - gesture.baseX * nextScale;
    state.ty = midY - gesture.baseY * nextScale;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  }
}

function placesMapPointerEnd(map, event) {
  var state = map._placesMapState;
  if (!state || !state.pointers.has(event.pointerId)) return;
  state.pointers.delete(event.pointerId);
  if (map.hasPointerCapture && map.hasPointerCapture(event.pointerId)) {
    try {
      map.releasePointerCapture(event.pointerId);
    } catch (error) {}
  }
  if (!state.pointers.size) {
    state.gesture = null;
    map.classList.remove("is-panning");
  } else {
    beginPlacesMapGesture(map);
  }
}

function findPlacesMapTouch(touches, id) {
  for (var i = 0; i < touches.length; i++) {
    if (touches[i].identifier === id) return touches[i];
  }
  return null;
}

function beginPlacesMapTouchGesture(map, touches) {
  var state = map._placesMapState;
  if (!state) return;
  if (touches.length >= 2) {
    var a = touches[0];
    var b = touches[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.clientX + b.clientX) / 2 - rect.left;
    var midY = (a.clientY + b.clientY) / 2 - rect.top;
    var distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    state.gesture = {
      mode: "touch-pinch",
      ids: [a.identifier, b.identifier],
      startDistance: Math.max(distance, 1),
      startScale: state.scale,
      baseX: (midX - state.tx) / state.scale,
      baseY: (midY - state.ty) / state.scale
    };
    return;
  }
  if (touches.length === 1 && state.scale > 1.0001) {
    var touch = touches[0];
    state.gesture = {
      mode: "touch-pan",
      id: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
      startTx: state.tx,
      startTy: state.ty
    };
    return;
  }
  state.gesture = null;
  map.classList.remove("is-panning");
}

function placesMapTouchStart(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.touches.length >= 2) {
    event.preventDefault();
    map.classList.add("is-panning");
    beginPlacesMapTouchGesture(map, event.touches);
    return;
  }
  if (event.target.closest && event.target.closest(".places-map-controls, .places-map-label, .places-map-dot")) {
    return;
  }
  if (event.touches.length === 1 && state.scale > 1.0001) {
    event.preventDefault();
    map.classList.add("is-panning");
    beginPlacesMapTouchGesture(map, event.touches);
  }
}

function placesMapTouchMove(map, event) {
  var state = map._placesMapState;
  if (!state || !state.gesture) return;
  var gesture = state.gesture;
  if (gesture.mode === "touch-pinch") {
    if (event.touches.length < 2) return;
    var a = findPlacesMapTouch(event.touches, gesture.ids[0]);
    var b = findPlacesMapTouch(event.touches, gesture.ids[1]);
    if (!a || !b) {
      beginPlacesMapTouchGesture(map, event.touches);
      return;
    }
    event.preventDefault();
    var rect = map.getBoundingClientRect();
    var midX = (a.clientX + b.clientX) / 2 - rect.left;
    var midY = (a.clientY + b.clientY) / 2 - rect.top;
    var distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    var nextScale = gesture.startScale * distance / gesture.startDistance;
    nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
    state.scale = nextScale;
    state.tx = midX - gesture.baseX * nextScale;
    state.ty = midY - gesture.baseY * nextScale;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  } else if (gesture.mode === "touch-pan") {
    if (state.scale <= 1.0001) {
      state.gesture = null;
      map.classList.remove("is-panning");
      return;
    }
    var touch = findPlacesMapTouch(event.touches, gesture.id);
    if (!touch) return;
    event.preventDefault();
    state.tx = gesture.startTx + touch.clientX - gesture.startX;
    state.ty = gesture.startTy + touch.clientY - gesture.startY;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  }
}

function placesMapTouchEnd(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.touches.length === 0) {
    state.gesture = null;
    map.classList.remove("is-panning");
    return;
  }
  beginPlacesMapTouchGesture(map, event.touches);
}

function placesMapWheel(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  var delta = event.deltaY;
  if (event.deltaMode === 1) {
    delta *= 16;
  } else if (event.deltaMode === 2) {
    delta *= map.clientHeight;
  }
  var factor = Math.exp(-delta * 0.0015);
  var nextScale = state.scale * factor;
  nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
  var modifier = event.ctrlKey || event.metaKey;
  if (Math.abs(nextScale - state.scale) < 0.0005) {
    if (modifier) event.preventDefault();
    return;
  }
  if (state.scale <= 1.0001 && nextScale > state.scale && !modifier) return;
  event.preventDefault();
  var rect = map.getBoundingClientRect();
  zoomPlacesMap(map, event.clientX - rect.left, event.clientY - rect.top, nextScale);
}

function setupPlacesMap(root) {
  (root || document).querySelectorAll(".places-map").forEach(function (map) {
    var image = map.querySelector(".places-map-image");
    if (!image) return;
    if (!map._placesMapState) {
      map._placesMapState = {
        scale: 1,
        tx: 0,
        ty: 0,
        showLabels: true,
        pointers: new Map(),
        gesture: null,
        markers: null,
        lines: null,
        bounds: null
      };
    }
    var state = map._placesMapState;
    if (!map.dataset.mapBound) {
      map.dataset.mapBound = "true";
      image.addEventListener("load", function () {
        renderPlacesMap(map);
      });
      map.addEventListener("dragstart", function (event) {
        event.preventDefault();
      });
      map.addEventListener("pointerdown", function (event) {
        placesMapPointerDown(map, event);
      });
      map.addEventListener("pointermove", function (event) {
        placesMapPointerMove(map, event);
      });
      map.addEventListener("pointerup", function (event) {
        placesMapPointerEnd(map, event);
      });
      map.addEventListener("pointercancel", function (event) {
        placesMapPointerEnd(map, event);
      });
      map.addEventListener("touchstart", function (event) {
        placesMapTouchStart(map, event);
      }, { passive: false });
      map.addEventListener("touchmove", function (event) {
        placesMapTouchMove(map, event);
      }, { passive: false });
      map.addEventListener("touchend", function (event) {
        placesMapTouchEnd(map, event);
      });
      map.addEventListener("touchcancel", function (event) {
        placesMapTouchEnd(map, event);
      });
      map.addEventListener("wheel", function (event) {
        placesMapWheel(map, event);
      }, { passive: false });
      map.querySelectorAll(".places-map-control").forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          var width = map.clientWidth;
          var height = map.clientHeight;
          if (!width || !height) return;
          var action = button.dataset.mapAction;
          if (action === "zoom-in") {
            zoomPlacesMap(map, width / 2, height / 2, state.scale * PLACES_MAP_ZOOM_STEP);
          } else if (action === "zoom-out") {
            zoomPlacesMap(map, width / 2, height / 2, state.scale / PLACES_MAP_ZOOM_STEP);
          } else if (action === "labels") {
            state.showLabels = !state.showLabels;
            button.setAttribute("aria-pressed", String(state.showLabels));
            var labelText = state.showLabels ? "Hide place labels" : "Show place labels";
            button.setAttribute("aria-label", labelText);
            button.title = labelText;
            if (state.showLabels && state.markers) {
              state.markers.forEach(function (marker) {
                marker.label.style.display = "";
              });
              measurePlacesMapMarkers(state);
            }
            renderPlacesMap(map);
          } else if (action === "reset") {
            state.scale = 1;
            state.tx = 0;
            state.ty = 0;
            renderPlacesMap(map);
          }
        });
      });
    }
    if (image.complete && image.naturalWidth) {
      renderPlacesMap(map);
    }
  });
}

function placeFigureName(figure) {
  if (figure.dataset.name) return figure.dataset.name;
  var image = figure.querySelector("img");
  var source = image ? image.getAttribute("src") || "" : "";
  var file = source.split("/").pop().replace(/\.[^.]+$/, "").replace(/-960px$/, "");
  var thing = file.split(/-at-/)[0];
  if (!thing) return figure.id.replace(/^figure-/, "");
  return thing.split("-").map(function (part) {
    return part.charAt(0).toUpperCase() + part.slice(1);
  }).join(" ");
}

function setupPlaceFigures(root) {
  var scope = root || document;
  var figures = Array.prototype.slice.call(scope.querySelectorAll(".figure[data-place]"));
  if (!figures.length) return;
  var byPlace = {};
  figures.forEach(function (figure) {
    if (!figure.id) return;
    figure.dataset.place.split(/\s+/).forEach(function (slug) {
      if (!slug) return;
      if (!byPlace[slug]) byPlace[slug] = [];
      byPlace[slug].push(figure);
    });
  });
  scope.querySelectorAll(".place").forEach(function (place) {
    var existing = place.querySelector(".place-figures");
    if (existing) existing.remove();
    var slug = place.id.replace(/^place-/, "");
    var matches = byPlace[slug];
    if (!matches || !matches.length) return;
    var list = document.createElement("p");
    list.className = "place-figures";
    var label = document.createElement("span");
    label.className = "place-figures-label";
    label.textContent = "Figures:";
    list.appendChild(label);
    matches.forEach(function (figure) {
      var number = figure.id.replace(/^figure-/, "");
      var name = placeFigureName(figure);
      var link = document.createElement("a");
      link.href = "#" + figure.id;
      link.setAttribute("aria-label", "Figure " + number + ": " + name);
      var numberSpan = document.createElement("span");
      numberSpan.className = "place-figure-number";
      numberSpan.textContent = number + ".";
      link.appendChild(numberSpan);
      link.appendChild(document.createTextNode(" " + name));
      list.appendChild(link);
    });
    place.appendChild(list);
  });
}

function setupPlaceMaps(root) {
  var scope = root || document;
  var mapSource = scope.querySelector(".places-map");
  var sourceImage = mapSource ? mapSource.querySelector(".places-map-image") : null;
  if (!mapSource || !sourceImage) return;
  var north = parseFloat(mapSource.dataset.mapNorth);
  var south = parseFloat(mapSource.dataset.mapSouth);
  var west = parseFloat(mapSource.dataset.mapWest);
  var east = parseFloat(mapSource.dataset.mapEast);
  if (!isFinite(north) || !isFinite(south) || !isFinite(west) || !isFinite(east)) return;
  var src = sourceImage.getAttribute("src");
  if (!src) return;
  scope.querySelectorAll(".place[data-lat][data-lon]").forEach(function (place) {
    if (place.querySelector(".place-map")) return;
    var lat = parseFloat(place.dataset.lat);
    var lon = parseFloat(place.dataset.lon);
    if (!isFinite(lat) || !isFinite(lon)) return;
    var x = (lon - west) / (east - west);
    var y = (north - lat) / (north - south);
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    var cropX = Math.max(0, Math.min(1 - PLACE_MAP_CROP_WIDTH, x - PLACE_MAP_CROP_WIDTH / 2));
    var cropY = Math.max(0, Math.min(1 - PLACE_MAP_CROP_HEIGHT, y - PLACE_MAP_CROP_HEIGHT / 2));
    var thumb = document.createElement("div");
    thumb.className = "place-map";
    thumb.setAttribute("role", "img");
    thumb.setAttribute("aria-label", "Location of " + placeMapName(place));
    var image = document.createElement("img");
    image.className = "place-map-image";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = src;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.draggable = false;
    image.style.width = (100 / PLACE_MAP_CROP_WIDTH).toFixed(2) + "%";
    image.style.transform =
      "translate(" + (-cropX * 100).toFixed(2) + "%, " + (-cropY * 100).toFixed(2) + "%)";
    var dot = document.createElement("span");
    dot.className = "place-map-dot";
    dot.style.left = ((x - cropX) / PLACE_MAP_CROP_WIDTH * 100).toFixed(2) + "%";
    dot.style.top = ((y - cropY) / PLACE_MAP_CROP_HEIGHT * 100).toFixed(2) + "%";
    thumb.appendChild(image);
    thumb.appendChild(dot);
    place.classList.add("has-map");
    place.insertBefore(thumb, place.firstChild);
  });
}

function setupMediaPlaceholders(root) {
  (root || document).querySelectorAll(".figure-body img, .gallery-item img").forEach(function (img) {
    if (img.dataset.placeholderBound) return;
    var width = parseInt(img.getAttribute("width"), 10);
    var height = parseInt(img.getAttribute("height"), 10);
    if (!width || !height) return;
    img.dataset.placeholderBound = "true";
    img.style.setProperty("--media-width", String(width));
    img.style.setProperty("--media-height", String(height));
    img.style.setProperty("--media-ratio", (width / height).toFixed(6));
    img.style.aspectRatio = width + " / " + height;
    function markReady() {
      img.classList.remove("is-loading");
    }
    if (img.complete) {
      markReady();
      return;
    }
    img.classList.add("is-loading");
    img.addEventListener("load", markReady, { once: true });
    img.addEventListener("error", markReady, { once: true });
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
    setupMediaPlaceholders(document);
    setupGallery(document);
    setupPlaceFigures(document);
    setupPlaceMaps(document);
    setupPlacesMap(document);
  });
} else {
  document.addEventListener("DOMContentLoaded", function () {
    setupNotes(document);
    setupMediaPlaceholders(document);
    setupGallery(document);
    setupPlaceFigures(document);
    setupPlaceMaps(document);
    setupPlacesMap(document);
  });
  setupNotes(document);
  setupMediaPlaceholders(document);
  setupGallery(document);
  setupPlaceFigures(document);
  setupPlaceMaps(document);
  setupPlacesMap(document);
}

var galleryResizeTimer;
window.addEventListener("resize", function () {
  window.clearTimeout(galleryResizeTimer);
  galleryResizeTimer = window.setTimeout(function () {
    document.querySelectorAll(".gallery-grid").forEach(function (grid) {
      layoutGalleryGrid(grid);
    });
    document.querySelectorAll(".places-map").forEach(function (map) {
      var state = map._placesMapState;
      if (state && state.markers) measurePlacesMapMarkers(state);
      renderPlacesMap(map);
    });
  }, 100);
});

if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
  document.fonts.ready.then(function () {
    document.querySelectorAll(".places-map").forEach(function (map) {
      var state = map._placesMapState;
      if (!state || !state.markers) return;
      measurePlacesMapMarkers(state);
      renderPlacesMap(map);
    });
  });
}
