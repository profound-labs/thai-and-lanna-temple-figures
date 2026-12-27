# AGENTS.md

## Project

MkDocs Material site for the illustrated guide **Thai and Lanna Temple Figures**.

- Live URL: <https://profound-labs.github.io/thai-and-lanna-temple-figures/>
- `main.typ` (the original Typst source) has been removed. `docs/index.md` is now the single source of truth.
- `sources.md` is research/reference notes, not site content.
- Do not recreate the Typst source or rely on it.

## Layout

- `docs/index.md` — the entire guide, converted from Typst to Markdown/HTML.
- `docs/images/` — all photographs used by `docs/index.md` (83 files).
- `docs/stylesheets/extra.css` — cover image, numbered figure frames, note/button styling, place list, dark-mode overrides.
- `docs/javascripts/extra.js` — toggles the `more...` / `less...` buttons on notes.
- `mkdocs.yml` — Material theme, custom CSS/JS (`extra.js?v=3` cache-buster), `attr_list` and `md_in_html`.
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

- 69 numbered figure frames (`.figure`) and captions remain.
- 125 notes (`class="note"`) and 125 toggles remain.
- 83 files in `docs/images/`: 17 `-960px.jpg` display images and 16 `-orig.jpg` originals.
- 8 `.place` blocks and 17 `.place-link` links; every `#place-…` target resolves.
- All `src` / `href` image paths exist in `docs/images/`.
- No literal `{: .note-text }`, raw Typst syntax, or token placeholders leaked into built HTML.

## Image paths

- Use relative image paths: `images/file.jpg`.
- Do **not** use `/images/file.jpg`. `site_url` includes the `/thai-and-lanna-temple-figures/` project subpath; root-absolute paths break on GitHub Pages.
- New/processed photographs use paired names: `<thing>-at-<place>-960px.jpg` is displayed, and the figure link opens `<thing>-at-<place>-orig.jpg`. Add both files to `docs/images/`; originals copied from `incoming/` keep their original bytes. See “Adding and processing photographs” below for resizing and EXIF details.
- The same file can be reused: `Ministry_of_Defense_Thailand_5__2019_.jpg` is both the cover image and Figure 34; `User_4584.jpg` is used for Figures 21 and 66.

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
      <img alt="Plain caption text without figure number" src="images/file-960px.jpg">
    </a>
  </div>
  <div class="figure-caption">
    Figure N. Caption with <a href="...">links as raw HTML</a>.
  </div>
</div>
```

- Captions include the full `Figure N.` text; `alt` omits the figure number.
- Links inside `.figure-caption` must be raw `<a href="...">` HTML. The `.figure` markup does **not** use `markdown="1"`, so Markdown link syntax there will not render.
- Figure numbering is sequential 1–69 and is referenced throughout the prose (`Figure 20`, `Figures 63–64`, etc.). Do not renumber without auditing all cross-references.
- Figure 1 is the annotated shrine illustration; Figures 2–6 are the example shrines; Figures 7–69 belong to entries.

## Entry structure

Each of the 29 shrine entries must keep this order:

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

- `docs/javascripts/extra.js` should only toggle note text. Place links are native HTML anchor jumps; do not add click interception or modal/overlay behavior without an explicit request and real-browser testing.
- `mkdocs.yml` loads `javascripts/extra.js?v=3` as a cache-buster. If `extra.js` is edited, bump the `?v=` value and confirm the built HTML references the new URL. The query string is only a cache-buster; MkDocs still serves the real `docs/javascripts/extra.js` file.
- `mkdocs build --strict` and `node --check` do not prove interactive behavior. This environment had no browser or jsdom; do not report click/scroll behavior as verified without testing in a real browser. If a user reports stale behavior, inspect the built `<script src>` and browser cache/console before changing logic.

## Special content decisions

- Feature 5 in **General features of a Buddha shrine** has been corrected to **Standing chatra (ceremonial parasol) · ฉัตร**; it is a type of *chatra*, not a miniature chedi. Keep the link to <https://en.wikipedia.org/wiki/Chatra_(umbrella)> and its corrected sources.
- The original Typst cover image is preserved at the top as `.cover-image`; it is unnumbered deliberately.
- Material generates the table of contents from headings; there is no manual `[TOC]` block.
- Pagination-specific wording was intentionally adapted for web, e.g. “One page per figure” became “Each entry is self-contained”; do not restore print-only language.
- The appendix anchors are raw HTML `<a id="app-funerary"></a>` and `<a id="app-alms"></a>` before their `###` headings; internal links point to `#app-funerary` and `#app-alms`.

## Place links and the Places section

- Figure captions link place names with raw HTML `<a class="place-link" href="#place-…">Place</a>`. The `## Places` section at the end contains matching raw HTML `<div class="place" id="place-…">` blocks with `.place-name`, `.place-thai` (`lang="th"`), and `.place-maps` (Google Maps link with `target="_blank" rel="noopener"`).
- Use the full official place name when linking and naming files; expand short place names in prose when linking (Dhammasati → Wat Pa Dhammasati; Haripunchai → Wat Phra That Haripunchai Woramahawihan; Phrathat → Wat Phrathat Duang Diao; Pha Lad → Wat Pha Lad).
- Keep ids, link targets, and place spelling consistent. `Wat Pha Lat` was corrected to `Wat Pha Lad` in captions, alt text, and place blocks; check all occurrences when a place name changes.
- Place links use a normal anchor jump to the matching `.place` div. Keep the ids and classes in sync; every `#place-…` link must resolve, and every `.place` block should be linked where relevant.
- Do **not** reintroduce the abandoned modal approach. A JS modal/overlay was tried and removed after clicks still failed/jumped for the user; native anchor links are the intended simple behavior. Styling for `.place-link` lives in `extra.css` only.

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
- Editing `extra.js` without bumping the `?v=` cache-buster in `mkdocs.yml`, or claiming a browser fix from `mkdocs build --strict`/`node --check` alone.
- Staging or force-adding `incoming/` files, or committing generated `site/` output.
