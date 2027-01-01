# AGENTS.md

## Project

MkDocs Material site for the illustrated guide **Thai and Lanna Temple Figures**.

- Live URL: <https://profound-labs.github.io/thai-and-lanna-temple-figures/>
- `main.typ` (the original Typst source) has been removed. `docs/index.md` is now the single source of truth.
- `sources.md` is research/reference notes, not site content.
- Do not recreate the Typst source or rely on it.

## Layout

- `docs/index.md` — the entire guide, converted from Typst to Markdown/HTML.
- `docs/images/` — all photographs used by `docs/index.md` (275 JPEG files at the top level: 80 `-960px.jpg` display images, 77 `-orig.jpg` originals, 99 `-thumb.jpg` gallery thumbnails, plus other Wikimedia-sourced photos).
- `docs/images/svg/Thailand_location_map.svg` — Wikimedia Commons location map used by the interactive Places map and the Timeline map.
- `docs/stylesheets/extra.css` — cover image, numbered figure frames, note/button styling, gallery masonry, Timeline map, interactive Places map, place figure lists, per-place mini maps, dark-mode overrides.
- `docs/javascripts/extra.js` — note `more...` / `less...` toggles, gallery masonry/toggle, Timeline map toggle/carousel, place figure lists, per-place mini maps, and interactive Places map (zoom, pan, labels, clickable markers).
- `mkdocs.yml` — Material theme, custom CSS/JS (`extra.js?v=27` cache-buster), `attr_list` and `md_in_html`.
- `Makefile` — production build goes to `../thai-and-lanna-temple-figures_gh-pages/`.
- `incoming/` — local-only staging for unprocessed photos; gitignored and should be emptied after processing. Never commit it.

## Build and verify

Prefer the project virtualenv:

```bash
.venv/bin/mkdocs build --strict -d /data/data/com.termux/files/usr/tmp/opencode/site
```

or production build:

```bash
make
```

For local preview, use `poetry run mkdocs serve` (or `.venv/bin/mkdocs serve`). The Makefile `serve` target watches the sibling GH-Pages directory, which is not the normal authoring loop.

Always run `mkdocs build --strict` after changes and confirm:

- 99 numbered figure frames (`.figure`) and captions remain.
- 209 notes (`class="note"`) and 209 toggles remain.
- 275 JPEG files at the top of `docs/images/`: 80 `-960px.jpg` display images, 77 `-orig.jpg` originals, and 99 `-thumb.jpg` gallery thumbnails; `docs/images/svg/Thailand_location_map.svg` is copied into the built site.
- 36 `.place` blocks and 90 `.place-link` links; every `#place-…` target resolves.
- All `src` / `href` image paths exist in `docs/images/` (the map SVG uses `images/svg/Thailand_location_map.svg`, never `/images/...`).
- The map remains at the top of `## Places`; it has 4 controls (`zoom-in`, `zoom-out`, `labels`, `reset`), and all 36 `.place` blocks carry `data-province`, `data-lat`, and `data-lon`.
- Built HTML references the current `javascripts/extra.js?v=…` cache-buster from `mkdocs.yml`.
- No literal `{: .note-text }`, raw Typst syntax, or token placeholders leaked into built HTML.

Do not run verification checks in parallel with `mkdocs build`; wait for the build to finish first or you can read stale output while MkDocs is cleaning/rebuilding the site directory.

A quick post-build check for the interactive map and page counts:

```bash
python3 - <<'PY'
from pathlib import Path
import re
h = Path("/data/data/com.termux/files/usr/tmp/opencode/site/index.html").read_text()
print("figures", len(re.findall(r'class="figure"', h)))
print("notes", len(re.findall(r'class="note"', h)))
print("places", len(re.findall(r'class="place"', h)))
print("map", h.count('class="places-map"'))
print("map controls", re.findall(r'data-map-action="([^"]+)"', h))
print("coords", len(re.findall(r'data-lat="[0-9.]+" data-lon="[0-9.]+"', h)))
print("script", re.findall(r'javascripts/extra\.js\?v=\d+', h))
print("svg copied", Path("/data/data/com.termux/files/usr/tmp/opencode/site/images/svg/Thailand_location_map.svg").exists())
PY
```

## Image paths

- Use relative image paths: `images/file.jpg`.
- Do **not** use `/images/file.jpg`. `site_url` includes the `/thai-and-lanna-temple-figures/` project subpath; root-absolute paths break on GitHub Pages.
- New/processed photographs use paired names: `<thing>-at-<place>-960px.jpg` is displayed, and the figure link opens `<thing>-at-<place>-orig.jpg`. Add both files to `docs/images/`; originals copied from `incoming/` keep their original bytes. See “Adding and processing photographs” below for resizing and EXIF details.
- The same file can be reused: `Ministry_of_Defense_Thailand_5__2019_.jpg` is both the cover image and Figure 48.

## Adding and processing photographs

- Stage new files in `incoming/` (gitignored). Copy the untouched original byte-for-byte into `docs/images/<thing>-at-<place>-orig.jpg` with `cp`; do not resize, re-encode, or strip EXIF from the original.
- Create the display copy as `docs/images/<thing>-at-<place>-960px.jpg`. Use lowercase, hyphenated `<thing>-at-<place>` names and the full official place name matching the `## Places` id.
- In this environment `imgp` requires both dimensions, e.g. `imgp -x 960x960 -e -q 80`; `imgp -x 960` failed. Confirm the display copy's long edge is at most 960 px.
- `imgp` did not auto-rotate EXIF orientation. For portrait or tilted inputs, normalize orientation with Pillow `ImageOps.exif_transpose` before resizing (the peacock gable needed this), and verify the resulting orientation.
- Point the figure's `<img src>` at `-960px.jpg` and its link `href` at `-orig.jpg`. If one source photo legitimately serves two figures, both may link to one `-orig.jpg` (as `jivaka-figure-...` uses `jivaka-shrine-...-orig.jpg`), but each figure still has its own display name.
- If inserting a new figure mid-sequence (the peacock gable was inserted as Figure 67), renumber every later figure and search the whole file for old `Figure N` references and captions; numbering is referenced throughout the prose.
- Empty `incoming/` after processing and never force-add it.

## Figure frames

Every photo uses this HTML structure (no blank lines inside the frame):

```html
<div class="figure">
  <div class="figure-body">
    <a href="images/file-orig.jpg" target="_blank">
      <img alt="Plain caption text without figure number" loading="lazy" decoding="async" width="960" height="720" src="images/file-960px.jpg">
    </a>
  </div>
  <div class="figure-caption">
    Figure N. Caption with <a href="...">links as raw HTML</a>.
  </div>
</div>
```

- Every `<img>` in the gallery and figure frames must carry `loading="lazy"`, `decoding="async"`, and the image's natural `width`/`height` (after EXIF orientation normalization) to avoid loading all photos at once and to reserve layout space. The one exception is the first visible gallery image, which uses `loading="eager" fetchpriority="high"` as the likely LCP image.
- Gallery images use dedicated `-thumb.jpg` files (long edge at most 320 px) derived from the figure display image; figure frames keep the full `-960px.jpg` (or original display) image. When replacing a figure photo, regenerate its gallery thumbnail as well and update the gallery `<img>` `src` and natural `width`/`height`.
- Captions include the full `Figure N.` text; `alt` omits the figure number.
- Links inside `.figure-caption` must be raw `<a href="...">` HTML. The `.figure` markup does **not** use `markdown="1"`, so Markdown link syntax there will not render.
- Figure numbering is sequential 1–99 and is referenced throughout the prose (`Figure 20`, `Figures 63–64`, etc.). Do not renumber without auditing all cross-references.
- Figure 1 is the annotated shrine illustration; Figures 2–6 are the example shrines; Figures 7–99 belong to entries across the shrine, Dhammacakka, and Khmer art sections.

## Entry structure

Each of the 30 shrine entries must keep this order:

1. `### Title`
2. `**Thai name**`
3. `romanisation • category / subtitle`
4. All figure frames
5. Four explanation notes in order: `Cultural origin.`, `Meaning and symbolism.`, `Role.`, `Visual identification.`

All four notes are inline on the web. The Typst layout-dependent “moved to appendix” mechanism no longer applies; only the two dedicated appendix sections remain.

## Explanation notes

Markup for each note:

```md
<div class="note" markdown="1">
**Cultural origin.** Note text with [Markdown links](https://example.com).
{: .note-text }

<button class="note-toggle" type="button" aria-expanded="false">more...</button>
</div>
```

- Keep `markdown="1"` on the `<div>` and `{: .note-text }` after the paragraph. Without `md_in_html` + `attr_list`, Markdown links/bold inside notes will not parse or the one-line clamp will not apply.
- CSS clamps `.note-text` to one line (`-webkit-line-clamp: 1`).
- `docs/javascripts/extra.js` toggles `.is-open` on `.note`, updates `aria-expanded`, and switches the button label between `more...` and `less...`.
- `navigation.instant` is enabled, so JS must re-bind through Material's `document$` observable (already handled; preserve this pattern).
- Do not remove the button or the `markdown="1"` wrapper.

## JavaScript, caching, and browser checks

- `docs/javascripts/extra.js` handles note toggles, gallery masonry/toggle, place figure lists, the Timeline map toggle/carousel, and the interactive Places map (markers, labels, zoom, pan, and controls). Place links and map marker/label links are native HTML anchor jumps; do not add click interception or modal/overlay behavior without an explicit request and real-browser testing.
- `mkdocs.yml` loads `javascripts/extra.js?v=27` as a cache-buster. If `extra.js` is edited, bump the `?v=` value and confirm the built HTML references the new URL. The query string is only a cache-buster; MkDocs still serves the real `docs/javascripts/extra.js` file.
- `mkdocs build --strict` and `node --check` do not prove interactive behavior. This environment had no browser or jsdom; do not report click/drag/pinch/scroll behavior as verified without testing in a real browser. If a user reports stale behavior, inspect the built `<script src>` and browser cache/console before changing logic.
- After JS changes, also run `node --check docs/javascripts/extra.js`; after CSS/JS changes, re-run the strict build and check that the built HTML has the current `?v=` URL.

## Special content decisions

- Feature 5 in **General features of a Buddha shrine** has been corrected to **Standing chatra (ceremonial parasol) · ฉัตร**; it is a type of *chatra*, not a miniature chedi. Keep the link to <https://en.wikipedia.org/wiki/Chatra_(umbrella)> and its corrected sources.
- The original Typst cover image is preserved at the top as `.cover-image`; it is unnumbered deliberately.
- Material generates the table of contents from headings; there is no manual `[TOC]` block.
- Pagination-specific wording was intentionally adapted for web, e.g. “One page per figure” became “Each entry is self-contained”; do not restore print-only language.
- The appendix anchors are raw HTML `<a id="app-funerary"></a>` and `<a id="app-alms"></a>` before their `###` headings; internal links point to `#app-funerary` and `#app-alms`.

## Place links and the Places section

- Figure captions link place names with raw HTML `<a class="place-link" href="#place-…">Place</a>`. The `## Places` section at the end starts with the interactive map, then contains matching raw HTML `<div class="place" id="place-…">` blocks with `.place-name`, `.place-thai` (`lang="th"`), `.place-province`, and `.place-maps` (Google Maps link with `target="_blank" rel="noopener"`).
- Place blocks are sorted by province (currently Bangkok → Chiang Mai → Chiang Rai → Lamphun → Nakhon Ratchasima → Phetchabun → Sukhothai → Tak), alphabetically by place name within each province. Each `.place` carries `data-province`, `data-lat`, and `data-lon`; keep the visible `.place-province` text in sync with `data-province`.
- Use the full official place name when linking and naming files; expand short place names in prose when linking (Dhammasanti → Wat Pa Dhammasanti; Haripunchai → Wat Phra That Haripunchai Woramahawihan; Phrathat → Wat Phrathat Duang Diao; Pha Lad → Wat Pha Lad).
- Keep ids, link targets, and place spelling consistent. `Wat Pha Lat` was corrected to `Wat Pha Lad` in captions, alt text, and place blocks; check all occurrences when a place name changes.
- Place links use a normal anchor jump to the matching `.place` div. Keep the ids and classes in sync; every `#place-…` link must resolve, and every `.place` block should be linked where relevant. `.place[id]` has `scroll-margin-top` for the sticky header.
- Figures photographed at a listed place carry `data-place="<place-id-without-place-prefix>"` and a short `data-name="<thing>"` on the `.figure` div (e.g. `data-place="wat-pha-lad" data-name="Thep Phanom"` matches `id="place-wat-pha-lad"`). `setupPlaceFigures` in `extra.js` reads these attributes and appends a `.place-figures` paragraph to each matching `.place` block with compact native `#figure-N` links labelled as `N. <short name>` (e.g. `2. Buddha shrine`, `28. Thep Phanom`); keep the values aligned with the place ids, figure numbers, and captions.
- Do **not** reintroduce the abandoned modal approach. A JS modal/overlay was tried and removed after clicks still failed/jumped for the user; native anchor links are the intended simple behavior. Styling for `.place-link` lives in `extra.css` only.

## Interactive Places map

### Geographic data and coordinates

- The map is `docs/images/svg/Thailand_location_map.svg`, taken from <https://commons.wikimedia.org/wiki/File:Thailand_location_map.svg>. Its Commons description gives the geographic limits and projection: equirectangular, N/S stretching 103 %, N 20.6°, S 5.4°, W 97.1° E, E 106.0° E.
- Bounds are stored on the map wrapper, not hardcoded in JS:

```html
<div class="places-map" role="group" aria-label="Interactive location map"
     data-map-north="20.6" data-map-south="5.4" data-map-west="97.1" data-map-east="106.0">
```

- JS projects each place using `x = (lon - west) / (east - west) * width` and `y = (north - lat) / (north - south) * height`; keep those bounds in sync with the SVG if the map is ever replaced.
- Coordinates live on each `.place` as decimal degrees, e.g. `data-lat="18.7888" data-lon="98.9860" data-province="Chiang Mai"`.
- To resolve a place's coordinates from its Google Maps short link, follow the redirect with `curl -sIL <short-link>` and read the `!3d<lat>!4d<lon>` values in the final URL; some links omit these, so cross-check with Google search, Wikidata, or official place pages. Always confirm the province and use the full official place name for the id/data.
- Verify coordinates fall inside the map bounds (5.4–20.6° N, 97.1–106.0° E) and that the dots land in the correct province visually where possible. Current places are all in upper/northern Thailand.

### Markup and fallback structure

- The map must stay at the beginning of `## Places`, before the `.place` divs. Keep raw HTML for the map wrapper, image, overlay, and controls; do not add blank lines inside the wrapper block.

```html
<div class="places-map" role="group" aria-label="Interactive location map" data-map-north="20.6" data-map-south="5.4" data-map-west="97.1" data-map-east="106.0">
  <img class="places-map-image" src="images/svg/Thailand_location_map.svg" alt="Location map of Thailand with the guide’s places marked" draggable="false">
  <div class="places-map-overlay"></div>
  <div class="places-map-controls" role="group" aria-label="Map controls">
    <button class="places-map-control" type="button" data-map-action="zoom-in" aria-label="Zoom in" title="Zoom in">+</button>
    <button class="places-map-control" type="button" data-map-action="zoom-out" aria-label="Zoom out" title="Zoom out">−</button>
    <button class="places-map-control places-map-control-labels" type="button" data-map-action="labels" aria-label="Hide place labels" aria-pressed="true" title="Hide place labels">Labels</button>
    <button class="places-map-control places-map-control-reset" type="button" data-map-action="reset" aria-label="Reset map view" title="Reset map view">Reset</button>
  </div>
</div>
<p class="places-map-credit">Map: <a href="https://commons.wikimedia.org/wiki/File:Thailand_location_map.svg">Thailand location map</a> by NordNordWest, CC BY 3.0, via Wikimedia Commons.</p>
```

- Keep the map credit: the Commons map is CC BY 3.0 and requires attribution.
- Controls are positioned at the **top-right** of the map. Keep the `data-map-action` values (`zoom-in`, `zoom-out`, `labels`, `reset`) because JS binds by those attributes.
- The `Labels` button carries `aria-pressed="true"` initially; clicking it toggles `state.showLabels`, updates `aria-label`/`title` (“Hide place labels”/“Show place labels”), and hides/shows labels and leader lines while leaving red dots visible. Do not remove the pressed state or the dots.
- Markers, names, and leader lines are generated by JS from the `.place[data-lat][data-lon]` blocks; they are not duplicated in the Markdown. Adding/removing a place only requires updating `.place` data and the map image; no manual marker HTML is needed.

### JS/CSS architecture and interaction rules

- `docs/javascripts/extra.js` keeps per-map state on the element as `map._placesMapState` (scale, tx, ty, showLabels, pointers, gesture, marker DOM references, bounds). Marker elements are created once by `ensurePlacesMapMarkers`; cached label sizes are refreshed by `measurePlacesMapMarkers` on initial setup, resize, and `document.fonts.ready`, and `renderPlacesMap` updates transforms, positions, visibility, and leader lines without recreating DOM on every pan/zoom frame. Preserve this reuse for smooth mobile interaction; pan/pinch frames are coalesced with `requestAnimationFrame` via `schedulePlacesMapRender`.
- Labels use collision-aware placement (`placeMapLabelPosition`) that avoids other labels, all dot rectangles, and the top-right controls rectangle, with leader lines (`placeMapClosestPoint`); hidden/offscreen markers are skipped and clipped by the map viewport. Labels have no background/border, use a small text-shadow halo, truncate with ellipsis via `.places-map-label-text`, and have a transparent expanded hit area (`::before`) plus padding. Fallback placement picks the least-overlapping candidate rather than blindly overlapping. Dots are drawn on a higher layer (`z-index: 5`) than labels (`z-index: 3`) so a label can never obscure a dot; controls are above both (`z-index: 6`). Dots are decorative duplicates of the accessible label links (`tabindex="-1"`, `aria-hidden="true"`).
- Zoom/pan state is clamped so the map cannot be dragged off the viewport (`clampPlacesMapState`) and scale stays between 1 and 10 (`PLACES_MAP_MAX_SCALE`). Zooming around buttons keeps the viewport center fixed; wheel/pointer zoom keeps the focal point fixed.
- Desktop/mouse/pen uses Pointer Events for drag pan and `wheel` for zoom. Drag pan is ignored at scale 1; the cursor is `default` at scale 1 and `grab`/`grabbing` when zoomed. At scale 1, plain wheel events scroll the page; wheel zoom at scale 1 requires Ctrl/Meta (trackpad pinch), while at higher scales wheel zooms normally. `preventDefault` is called when zoom changes (and for modifier-key wheel at a clamp). Touch uses Touch Events for pinch zoom and pan; Pointer handlers ignore `pointerType === "touch"` to avoid double-handling. At scale 1 the map has `touch-action: pan-y` so single-finger vertical page scrolling works; when zoomed (`is-zoomed`) it switches to `touch-action: none` for custom pan/pinch. Do not set `touch-action: none` unconditionally — it blocks mobile page scrolling over the map. Do not bind both touch and pointer handlers to touch input.
- Pointer drags are ignored when starting on `.places-map-controls`, `.places-map-label`, or `.places-map-dot`, so controls and native anchor links still work. Touch pinch (two fingers) may start over overlay elements; one-finger touch tap/pan still respects those guards. Controls call `stopPropagation` on click. Panning uses pointer capture and rebases the gesture when a finger lifts from a pinch.
- `extra.css` sizes the map with `width: min(100%, max(18rem, calc(78vh * 0.56846)))`; `0.56846` is the SVG aspect ratio (1051.164 / 1849.133). The image is `width: 100%; height: auto; transform-origin: 0 0;`, and the overlay is `position: absolute; inset: 0;`. Do **not** replace this with `width: fit-content` plus a `max-height` image: the wrapper can end up wider than the rendered image and marker coordinates drift. If the SVG ratio changes, update this width calculation.
- Each `.place` also gets a `.place-map` thumbnail from `setupPlaceMaps`: a 4:3 crop of the same SVG centred on the place, with a red `.place-map-dot` positioned from `data-lat`/`data-lon` and the same map bounds. `PLACE_MAP_CROP_WIDTH`/`PLACE_MAP_CROP_HEIGHT` in `extra.js` control the crop and must stay tied to the SVG aspect; `has-map` switches `.place` to the two-column layout with the map in the right column.
- The map wrapper has `overflow: hidden`, `user-select: none`, and `cursor: default` at scale 1 with `grab`/`grabbing` when zoomed; the image has `pointer-events: none` so gestures and wheel events land on the wrapper. Overlay and leader lines use `pointer-events: none`; dots/labels/controls re-enable pointer events. Keep those rules when editing CSS.
- `setupPlacesMap` attaches listeners once per map via `map.dataset.mapBound`; `document$.subscribe` re-runs setup after Material instant navigation, `image.load` triggers initial render, and the shared resize handler re-renders maps after viewport changes. Preserve the `document$` pattern.
- After any `extra.js` edit, bump `javascripts/extra.js?v=N` in `mkdocs.yml` and verify the built HTML points at the new version. `extra.css` is not cache-busted by a query string; hard-refresh/re-test in a browser when checking CSS changes.

## Session notes (2027-01-01, Paccayakara inscription)

- Processed 2 `incoming/` photographs of the Paccayakara circular inscription and its site plaque at Si Thep Historical Park into paired `-orig.jpg`/`-960px.jpg` files with `-thumb.jpg` gallery thumbnails; both inputs needed EXIF orientation normalization (orientations 3 and 6), and the originals were kept byte-for-byte. Emptied `incoming/`.
- Added a new entry “Paccayakara circular inscription (Dhammacakka with paṭiccasamuppāda)” after “Dhammacakka wheel” in `## Dhammacakka, pillars and sacred markers`, using `paccayakara-circular-inscription-at-si-thep-historical-park` (Figure 90) and `paccayakara-circular-inscription-plaque-at-si-thep-historical-park` (Figure 91), both at `#place-si-thep-historical-park`. Notes record the Pallava-script Pali inscription, its 6th–7th century CE (11th–12th Buddhist century) context, the plaque’s uncertain function, and both fragment texts and translations: Side 1 `....mam yamam paticcasamuppadam anulomapatilomam(ma)...` and Side 2 `....(v)anti evam etassa kevalassa dukkhakkhandhas(sa)....`.
- Renumbered old Figures 90–97 to 92–99 across captions, ids, gallery items/descriptions, prose cross-references, appendix links, and Timeline `extra.js` links; added plaque and general sources. Totals: 99 figures, 209 notes/toggles, 36 places, 90 `.place-link` links, 99 gallery items, 275 top-level JPEGs (80 `-960px`, 77 `-orig`, 99 `-thumb`). `extra.js` cache-buster bumped to `?v=27`; `node --check docs/javascripts/extra.js` and `mkdocs build --strict` pass. Interactive browser behavior was not re-tested here.

## Session notes (2027-01-01)

- Processed 4 `incoming/` photographs into paired `-orig.jpg`/`-960px.jpg` files with `-thumb.jpg` gallery thumbnails; all four inputs required EXIF orientation normalization (orientations 3 and 6), and the originals were kept byte-for-byte. Emptied `incoming/`.
- Added `buddha-above-erawan-at-wat-phra-that-doi-wisutthaya` (Figure 9, new entry “Buddha seated above Erawan” after the Nāga-protected Buddha entries) and `four-buddha-footprints-at-wat-loet-sawat-khao-chan-ngam` (Figure 86, new entry “Four overlapping Buddha footprints” at the start of `## Dhammacakka, pillars and sacred markers`).
- Added a new `## Deities and celestial beings` entry “Viṣṇu riding Garuḍa above Nāga staircase guardians” as Figures 39–40 using `naga-staircase-at-wat-phra-that-doi-wisutthaya` and `vishnu-on-garuda-at-wat-phra-that-doi-wisutthaya`. New appendix anchors are `#app-hindu-figures` (Erawan, Viṣṇu, Garuḍa and construction customs, with sources) and `#app-footprints` (Wat Loet Sawat footprints); sources were added to the main list.
- Renumbered all later figures: old 9–37 → 10–38, old 38–82 → 41–85, old 83–93 → 87–97, and fixed every caption, gallery item, id, `#figure-N` link, prose reference, and Timeline `extra.js` figure link (several long-standing stale Timeline references were corrected against the current captions). Total 97 figures, 205 notes/toggles, 36 places, 88 `.place-link` links, 97 gallery items, 269 top-level JPEGs (78 `-960px`, 75 `-orig`, 97 `-thumb`). `extra.js` cache-buster bumped to `?v=26`; `node --check docs/javascripts/extra.js` and `mkdocs build --strict` pass. Interactive browser behavior was not re-tested here.

## Session notes (2026-12-31, Phra Malai update)

- Used `incoming/ksitigarbha_phra_malai_research.md` to expand the Kṣitigarbha and Guanyin notes and add the Phra Malai entry, with the appendix section “Phra Malai and Kṣitigarbha: shared themes, distinct figures” (`#app-malai`).
- Added `phra-malai-figure-at-honolulu-museum-of-art` (`-orig.jpg`, `-960px.jpg`, `-thumb.jpg`) from the CC0 Wikimedia Commons photograph of the Bangkok-style gilt-bronze figure (Figure 11); its lost fan is noted as probable, with identification resting on the museum record.
- Added `phra-malai-figure-at-asian-art-museum` (Figure 12) and `phra-malai-alms-bowl-at-asian-art-museum` (Figure 13), front and back views of Asian Art Museum object 2006.27.37 showing the fan and shoulder-slung alms bowl; source object 15081 links added to the entry and source list. Emptied `incoming/`.
- Renumbered old Figures 12–89 to 14–91, including gallery ids/descriptions, captions, prose cross-references and appendix references; total 91 figures, 193 notes/toggles, 36 places, 84 `.place-link` links, 91 gallery items, 251 top-level JPEGs (72 `-960px`, 69 `-orig`, 91 `-thumb`). `mkdocs build --strict` passes; JS unchanged.
- Added `ksitigarbha-monk-form` as Figure 10 (contributor-supplied photograph, no collection source recorded) and `phra-malai-manuscript-leaves` from Galerie Zacke lot 383 as Figure 15; old Figures 10–13 became 11–14 and old Figures 14–91 became 16–93. Total 93 figures, 193 notes/toggles, 36 places, 84 `.place-link` links, 93 gallery items, 257 top-level JPEGs (74 `-960px`, 71 `-orig`, 93 `-thumb`). `mkdocs build --strict` passes; JS unchanged.

## Session notes (2026-12-31)

- Integrated the handoff `incoming/thai-religious-culture-maps.html` widget as `## Timeline` immediately after the gallery and before `## General features of a Buddha shrine`; removed the handoff file and emptied `incoming/`.
- Timeline markup lives in `docs/index.md` using the existing `images/svg/Thailand_location_map.svg` background (not the handoff base64 copy); styles were ported into `docs/stylesheets/extra.css` under `.md-typeset .trw`, and the carousel/data/controls into `setupTimelineMap` in `docs/javascripts/extra.js` (re-bound through `document$`).
- The Timeline map is collapsed initially like the gallery: `.timeline-map-toggle` sits above `.timeline-map-viewport`, which clips the whole `.trw` widget to 22.5vh with a bottom fade and toggles `.is-open` on `.timeline-map` ("open map"/"close map"). Internal widget headings were demoted to h3; source URLs were canonicalised and the Commons attribution corrected to NordNordWest, CC BY 3.0.
- Timeline autoplay is paused while collapsed: opening starts it (unless `prefers-reduced-motion`), closing stops it.
- Counts unchanged (88 figures, 189 notes/toggles, 36 places, 84 `.place-link` links, 242 JPEGs). `extra.js` cache-buster bumped to `?v=19`; `mkdocs build --strict` passes, but interactive Timeline behavior was not browser-tested here.

## Session notes (2026-12-30)

- Processed 13 `incoming/` photographs: 11 became paired `-orig.jpg`/`-960px.jpg` files with `-thumb.jpg` gallery thumbnails; 2 plaque-reference photographs supplied text only and were not published. Emptied `incoming/`.
- Added Figure 7, Nāga-protected Buddha (Bayon style, Phimai Historical Park), at the top of `## Buddhas, bodhisattvas and sages`; renumbered old Figures 7–76 to 8–77 and old Figure 77 (calendar rats) to 88, including all captions, ids, anchors, gallery items, and prose cross-references.
- Added `## Dhammacakka, pillars and sacred markers` (Figures 78–81) and `## Khmer temple art and architecture` (Figures 82–87) before `## Calendar animals`: reclining Buddha and Dhammacakka at Wat Thammachak Semaram; Dvaravati stone Dhammacakka and Buddha above a Vanaspati at Phimai; Prang Prathan; Five Buddhas lintel; Standing Buddha/Buddha above Kala lintels; Krishna lintels; Shiva Nataraja lintel.
- Added places Phimai Historical Park and Wat Thammachak Semaram (Nakhon Ratchasima); total 88 figures, 189 notes/toggles, 36 places, 84 `.place-link` links, 242 top-level JPEGs (69 `-960px`, 66 `-orig`, 88 `-thumb`). Gallery items were inserted/renumbered individually rather than regenerated from captions, preserving intentional existing gallery descriptions. `extra.js` unchanged (`extra.js?v=17`).
- The `143217` plaque title for the upper Dvaravati carved stone is ambiguously worded; the article describes it as a Dhammacakka/Wheel of the Law, following the plaque text and its appearance. The Shiva Nataraja identification is stated as probable because no explanatory plaque was photographed.
- Audited the new entries against the source photographs/plaques and moved extended detail and source lists into four appendix subsections linked from the short notes (`app-thammachak`, `app-phimai`, `app-phimai-dvaravati`, `app-phimai-lintels`). Corrected the reclining Buddha/Dhammacakka dating distinction, the upper/lower order of the Krishna lintels (upper = subduing the Naga Galiya; lower = fighting a lion), the Figure 7 source (removed the unrelated Chaiya bronze from the Phimai note), and added the naga corner ornaments on the Prang Prathan. Counts unchanged.

## Session notes (2026-12-28, later additions)

- Processed 8 incoming photographs into paired `-orig.jpg`/`-960px.jpg` files with `-thumb.jpg` gallery thumbnails and emptied `incoming/`.
- Added 6 entries: Nāga-protected Buddha in royal attire (Figure 7, Wat Tham Pakpiang), Kṣitigarbha Bodhisattva (Figure 8, Wat Umong Suan Putthatham), Guanyin (Figure 9, Wat Phra That Doi Wisutthaya), Phra Ruesi Ta Fai (Figure 10, Wat Phra That Doi Wisutthaya), Nang Kwak (Figure 31, Wat Tham Pakpiang), and Rooster memorial imagery (Figure 75, Wat Tham Pakpiang); added Upagupta at Wat Pa Dara Phirom (Figure 15) and the elephant-and-guardian figure at Wat Phra Phutthabat Tak Pha (Figure 74).
- Added a new top-level `## Buddhas, bodhisattvas and sages` section before `## Venerable monks and disciples`; renumbered all figures 1–77, gallery items, and prose cross-references, including fixing multi-figure cross-references such as `Figures 33 and 34` and `Figures 36 and 41`.
- Added 3 places: Wat Phra Phutthabat Tak Pha (Lamphun), Wat Tham Pakpiang (Chiang Mai), and Wat Umong Suan Putthatham (Chiang Mai); total 34 places, 73 `.place-link` links.
- Added source references for the new subjects and updated AGENTS counts to 77 figures, 153 notes/toggles, 34 places, and 209 top-level JPEGs.

## Session notes (2026-12-28)

- Added `loading="lazy"`, `decoding="async"`, and natural `width`/`height` to all 139 `<img>` tags in `docs/index.md`; the first gallery image is `loading="eager" fetchpriority="high"` for LCP. Per-place mini-map images are lazy/async in `extra.js`; cache-buster is `extra.js?v=14`.
- Added 69 `-thumb.jpg` gallery thumbnails (max 320 px long edge, made with `imgp -x 320x320 -M 1x1 -e -q 80 -P`), and pointed the gallery `<img>` tags at them with matching natural dimensions; full figure frames still use `-960px.jpg`/originals. Updated gallery image counts in AGENTS.md to 185 top-level JPEGs.
- Replaced Figures 52, 55, 58, 60 and 65 with paired originals and `-960px.jpg` displays: Figure 52 (`naga-balustrades-at-wat-chedi-luang`), 55 (`naga-column-at-wat-phra-yuen`), 58 (`garuda-at-wat-ban-pang-khruba-si-wichai`), 60 (`chofa-at-wat-pa-phawanaram`), and 65 (`peacock-ornament-at-wat-pa-dara-phirom-phra-aram-luang`); removed the replaced `User_4630.jpg`, `User_20261221_153525.jpg`, `User_4845.jpg`, `User_20261218_144344.jpg` and `peacock-finial-at-wat-phra-yuen-960px.jpg`, and emptied `incoming/`.
- Linked Figures 51 and 57 to places and added 4 places: Wat Suthat Thepwararam (Bangkok), Wat Kan Thom Kumkam Phirom (Wat Chang Kham) (Chiang Mai), Wat Ban Pang - Khruba Si Wichai (Lamphun) and Wat Pa Phawanaram (Tak); added Wat Chedi Luang, Wat Phra Yuen and Wat Pa Dara Phirom links to replaced figures. Figures 51, 52, 55, 57, 58, 60 and 65 now carry `data-place`/`data-name` and place-linked captions; total 31 places, 65 `.place-link` links, 116 top-level image files (50 `-960px`, 47 `-orig`). Updated the Peacock notes for the new Figure 65 ornament.
- Replaced the remaining `User_*` images for Figures 44–50 with paired originals and `-960px.jpg` displays: Figures 44 (`kala-at-ramkhamhaeng-national-museum`), 45 (`kala-arch-at-wat-lok-moli`), 46–47 (`kala-window-frame-at-wat-phantao`, `kala-window-frame-detail-at-wat-phantao`), 48 (`lion-face-door-knocker-at-wat-chedi-luang`), 49–50 (`stucco-bearers-at-si-thep-historical-park`; Figure 50 uses the shared original and `stucco-bearers-detail-at-si-thep-historical-park-960px.jpg`).
- Added 2 places: Wat Phantao (Chiang Mai) and Si Thep Historical Park (Phetchabun). Figures 44–50 now carry `data-place`/`data-name` and place-linked captions; total 27 places, 59 `.place-link` links, 111 top-level image files.
- Added Wat Chet Yod (Chiang Mai), Khruba Si Wichai Museum (Lamphun) and Wat Phra That Doi Wisutthaya (Chiang Mai), linking Figures 41, 62, 42 and 43; added paired photographs for Figures 42 (`naga-makara-at-khruba-si-wichai-museum`) and 43 (`naga-makara-at-wat-phra-that-doi-wisutthaya`), replacing `User_4856.jpg` and `User_20261220_131452.jpg`.
- Processed 13 new photographs into paired `-orig.jpg`/`-960px.jpg` files (two source photos each serve two figures: `hongsa-at-wat-phra-phutthabat-pha-nam-orig.jpg` and `thao-wessuwan-at-wat-phra-yuen-orig.jpg`).
- Added the Sacred tree (Hopea ferrea) entry as Figure 68 at Wat Loet Sawat (Khao Chan Ngam), Nakhon Ratchasima; total figures remain 69, notes 129.
- Added 11 places: Wat Yan Nawa (Bangkok); Wat Chedi Luang, Wat Lok Moli, Wat Pa Dara Phirom Phra Aram Luang, Wat Phra That Doi Kham, Wat Phra That Si Chom Thong Worawihan, Wat Saen Mueang Ma Luang (Wat Hua Khuang), Wat Umong Mahathera Chan (Chiang Mai); Wat Phra Phutthabat Pha Nam, Wat Phra Yuen (Lamphun); Wat Loet Sawat (Khao Chan Ngam) (Nakhon Ratchasima).
- Replaced old `User_*` images for Figures 8, 10, 13, 15, 18, 19, 20, 24, 25, 26, 27, 28, 61, 65 and 69; the gallery was regenerated from figure blocks.
- Processed 5 more incoming photographs into paired files and replaced old `User_*` images: Figure 34 (`kochasi-at-wat-umong-mahathera-chan`), Figure 37 (`mom-pair-at-wat-lok-moli`), Figure 38 (`mom-at-mahamakut-buddhist-university-lanna-campus`), Figure 39 (`mom-pair-at-wat-phra-that-si-chom-thong-worawihan`) and Figure 40 (`mom-pair-at-wat-umong-mahathera-chan`).
- Added 3 places: Ministry of Defence (Bangkok); Mahamakut Buddhist University, Lanna Campus (Chiang Mai); Wat Phra Kaew (Chiang Rai). Figures 33 and 36–39 now carry `data-place` and place-linked captions; Figure 36's Wikimedia source link was corrected.

## Session notes (2026-12-27)

- Place-linked figures carry `data-place` and `data-name`; `setupPlaceFigures` generates compact `N. Short name` links inside each `.place` block. Keep the short names aligned with captions and the place id slugs.
- `setupPlaceMaps` generates the per-place 4:3 mini map and red dot from the existing Thailand SVG, map bounds, and each `.place`'s `data-lat`/`data-lon`; `has-map` adds the two-column place layout. These elements are JS-generated, so they do not appear in static built HTML.
- The place name is **Wat Pa Dhammasanti** (not Dhammasati), including image filenames, `data-place`, and `#place-wat-pa-dhammasanti`.
- Current JS cache-buster is `extra.js?v=17`. Visual/interactive checks for generated lists and maps still require a real browser.

## Git and staging hygiene

- `incoming/`, `site/`, and `tmp/` are local/generated and gitignored. Never stage or force-add raw files from `incoming/`; leave it empty after processing.
- Before committing, inspect `git status --short` and confirm only intended files are staged (docs/images, `docs/index.md`, CSS/JS/config, AGENTS). Renamed `-960px.jpg` files and new `-orig.jpg` originals should appear as expected, with no old filenames left behind.
- The production build writes to the sibling GH-Pages directory; do not commit generated site files.

## Sources and links

- Inline links use Markdown `[label](url)`.
- Plain URLs in the **Sources and further reading** list use angle-bracket autolinks `<https://...>` so they are clickable without an extra extension.
- URLs containing parentheses (e.g. Wikipedia `Chatra_(umbrella)`, `Katyayana_(Buddhist)`) work with `markdown_extensions: attr_list, md_in_html`; verify with a strict build.
- Do not replace raw HTML caption anchors with Markdown links.

## Common conversion mistakes to avoid

- Omitting the closing `>` in `<div class="figure-body">` (the original `docs/index.md` example had this typo).
- Leaving Typst syntax `#link("...")[...]`, `#linebreak()`, `#entry(...)`, `#block(...)`, or `_italic_` / `*bold*` in the Markdown.
- Wrapping Markdown notes in raw HTML without `markdown="1"` — the Markdown will render as literal text.
- Forgetting that figure frames are raw HTML blocks: Markdown inside `.figure-caption` is not processed.
- Losing the cover image, appendix anchors, note toggle buttons, or the separator `•` in the pronunciation/subtitle line.
- Using root-absolute image paths `/images/...`.
- Changing note order or moving notes back before the figures.
- Re-encoding or rotating the `-orig.jpg` original instead of leaving it byte-for-byte untouched; using `imgp -x 960` here (it fails; use `-x 960x960`); or trusting `imgp` to fix EXIF orientation.
- Adding a figure mid-sequence without renumbering later figures and auditing `Figure N` prose references, or forgetting to add both `-960px.jpg` and `-orig.jpg`.
- Reintroducing modal/click-interception behavior for `.place-link`; place links are plain anchors. Also do not misspell or mismatch `#place-…` ids and their `.place` blocks.
- Forgetting to add the map SVG at `docs/images/svg/Thailand_location_map.svg`, using `/images/...`, or using wrong map bounds/projection so markers land outside Thailand.
- Adding `.place` blocks without `data-province`/`data-lat`/`data-lon`, breaking province sort order, or forgetting to update `.place-province` when the province changes.
- Using `width: fit-content` + `max-height` on the map/image (overlay drift), unconditionally setting `touch-action: none` (blocks mobile scrolling at scale 1), or binding both touch and pointer handlers to touch input (double handling/jumps).
- Recreating map marker DOM on every pan/zoom frame (jank and lost focus), putting labels above dots, hiding dots when toggling labels off, or forgetting to hide leader lines with labels.
- Starting a pan/zoom when the user clicks a control or marker/label link, or removing `stopPropagation`/`aria-pressed` from controls.
- Editing `extra.js` without bumping the `?v=` cache-buster in `mkdocs.yml`, or claiming a browser fix from `mkdocs build --strict`/`node --check` alone.
- Running post-build checks in parallel with `mkdocs build` and reading stale `site/` output; writing temporary logs to `/tmp` (not writable here); use `/data/data/com.termux/files/usr/tmp/opencode/` instead.
- Staging or force-adding `incoming/` files, or committing generated `site/` output.
