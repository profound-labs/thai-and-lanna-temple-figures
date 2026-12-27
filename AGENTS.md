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
- `mkdocs.yml` — Material theme, custom CSS/JS, `attr_list` and `md_in_html`.
- `Makefile` — production build goes to `../thai-and-lanna-temple-figures_gh-pages/`.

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
- All `src` / `href` image paths exist in `docs/images/`.
- No literal `{: .note-text }`, raw Typst syntax, or token placeholders leaked into built HTML.

## Image paths

- Use relative image paths: `images/file.jpg`.
- Do **not** use `/images/file.jpg`. `site_url` includes the `/thai-and-lanna-temple-figures/` project subpath; root-absolute paths break on GitHub Pages.
- New/processed photographs use paired names: `<thing>-at-<place>-960px.jpg` is displayed, and the figure link opens `<thing>-at-<place>-orig.jpg`. Add both files to `docs/images/`; originals copied from `incoming/` keep their original bytes. Resize new display copies with `imgp` (account for EXIF orientation if needed; existing display copies are max 960 px on the long edge).
- The same file can be reused: `Ministry_of_Defense_Thailand_5__2019_.jpg` is both the cover image and Figure 34; `User_4584.jpg` is used for Figures 21 and 66.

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

## Special content decisions

- Feature 5 in **General features of a Buddha shrine** has been corrected to **Standing chatra (ceremonial parasol) · ฉัตร**; it is a type of *chatra*, not a miniature chedi. Keep the link to <https://en.wikipedia.org/wiki/Chatra_(umbrella)> and its corrected sources.
- The original Typst cover image is preserved at the top as `.cover-image`; it is unnumbered deliberately.
- Material generates the table of contents from headings; there is no manual `[TOC]` block.
- Pagination-specific wording was intentionally adapted for web, e.g. “One page per figure” became “Each entry is self-contained”; do not restore print-only language.
- The appendix anchors are raw HTML `<a id="app-funerary"></a>` and `<a id="app-alms"></a>` before their `###` headings; internal links point to `#app-funerary` and `#app-alms`.
- Figure captions link place names with `<a class="place-link" href="#place-…">Place</a>`. The `## Places` section at the end contains matching raw HTML `<div class="place" id="place-…">` blocks with English name, Thai name and Google Maps link. Place links use a normal anchor jump to the matching place div; keep the ids and classes in sync.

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
