# html-to-pptx

Convert custom-designed HTML slide decks into fully editable PowerPoint files using [pptxgenjs](https://github.com/gitbrent/PptxGenJS) — no rasterized screenshots, no broken layouts.

## Why Not Use a Converter?

No existing tool (LibreOffice, Pandoc, online converters) reliably handles custom HTML decks. They either rasterize slides into uneditable images or break the layout entirely.

**The correct approach: programmatic reconstruction.** Extract the design system from HTML/CSS and rebuild each slide as native OOXML shapes. Output is fully editable in PowerPoint/Keynote and renders perfectly at any resolution.

---

## Quick Start

```bash
# Install dependency
npm install -g pptxgenjs

# Copy the build script template
cp examples/build-script.js my-presentation.js

# Edit colors and slide content, then run
node my-presentation.js
# → output.pptx
```

---

## Choose Your Conversion Path

| Situation | Path |
|-----------|------|
| HTML uses CSS variables, Tailwind, or component classes | **Path A** — Design System Extraction |
| HTML uses explicit pixel coordinates (`left: 120px`) | **Path B** — CSS Pixel Measurement |
| Slides have gradient backgrounds or photo overlays | Add **Gradient/Image Handling** to either path |

---

## Path A — Design System Extraction

Best for slides built with a consistent design system (CSS variables, Tailwind, etc.).

**Step 1 — Extract the color palette**

```javascript
const C = {
  dark:    "0f172a",   // ← from CSS: --color-dark
  primary: "1a56db",   // ← from CSS: --color-primary
  accent1: "0ea5e9",
  // ... no '#' prefix — it corrupts the PPTX file
};
```

**Step 2 — Extract recurring layout patterns as helper functions**

```javascript
function addAccentBar(slide) { /* top gradient strip */ }
function addSectionTag(slide, text) { /* section badge pill */ }
function addSlideTitle(slide, text) { /* 24pt bold title */ }
function addSourceText(slide, text) { /* bottom footnote */ }
```

**Step 3 — Reconstruct each slide in a `{}` block**

```javascript
{ // Slide 1: Cover
  const s = pres.addSlide();
  s.background = { color: C.dark };
  addAccentBar(s);
  s.addText("Title", { x: 0.8, y: 1.8, w: 8.4, h: 1.0,
    fontSize: 36, bold: true, color: "FFFFFF", margin: 0 });
}
```

→ Full reference: [`references/path-a-design-system.md`](references/path-a-design-system.md)

---

## Path B — CSS Pixel Measurement

Best for slides with explicit `px` coordinates.

**Unit conversion formulas (1920×1080 source → LAYOUT_WIDE):**

```
x_inch = x_px / 144
y_inch = y_px / 144
font_pt = font_px * 0.5
```

```javascript
pres.layout = "LAYOUT_WIDE";  // 13.333" × 7.5" for 1920×1080

const px = (n) => n / 144;

s.addText("Title", {
  x: px(288), y: px(144), w: px(576), h: px(96),
  fontSize: 48 * 0.5,  // = 24pt
  bold: true, color: "FFFFFF", margin: 0,
});
```

→ Full reference: [`references/path-b-css-measurement.md`](references/path-b-css-measurement.md)

---

## Gradient & Image Handling

pptxgenjs has no native gradient support. Pre-render gradients as PNG files using the bundled scripts.

```bash
# Requires: pip install pillow numpy

python scripts/bake_gradient.py   # → gradient_bg.png
python scripts/make_scrim.py      # → scrim.png, footer_scrim.png
```

```javascript
slide.addImage({ path: "gradient_bg.png", x: 0, y: 0, w: 13.333, h: 7.5 });
```

→ Full reference: [`references/gradient-image-handling.md`](references/gradient-image-handling.md)

---

## Critical Pitfalls

Eight issues that silently corrupt `.pptx` files:

| # | Rule | Wrong | Right |
|---|------|-------|-------|
| 1 | Shadow factory | `shadow: sharedObj` | `shadow: shadow()` (function) |
| 2 | No `#` in colors | `color: "#1a56db"` | `color: "1a56db"` |
| 3 | No 8-char hex | `color: "00000020"` | `color: "000000", opacity: 0.12` |
| 4 | Card + accent bar | `ROUNDED_RECTANGLE` base | `RECTANGLE` base |
| 5 | Table column widths | colW sums ≠ w | colW must sum exactly to w |
| 6 | Text margin | default padding | `margin: 0` |
| 7 | Shadow offset | `offset: -2` | `offset: 2, angle: 270` |
| 8 | Curly quotes | `"…"` in string | straight quotes or template literal |

→ Full code examples: [`references/pitfalls.md`](references/pitfalls.md)

---

## QA Workflow

```bash
# Verify slide count and content
uv tool run "markitdown[pptx]" output.pptx
uv tool run "markitdown[pptx]" output.pptx | grep -c "Slide number:"

# Visual inspection via PDF render (requires LibreOffice)
soffice --headless --convert-to pdf output.pptx
pdftoppm -jpeg -r 150 output.pdf slide
# → slide-01.jpg, slide-02.jpg, ...
```

---

## Coordinate Reference (LAYOUT_16x9)

`LAYOUT_16x9` = **10" × 5.625"**

```
y = 0        Top accent bar         h = 0.055"
y = 0.16     Section badge          h = 0.22"
y = 0.42     Slide title            h = 0.5"
─────────────────────────────────────────────
y = 1.0      Content area starts
             Two-column: left  x=0.5  w=4.4
                         right x=5.1  w=4.4
             Single-col: x=0.5  w=9.0
─────────────────────────────────────────────
y = 5.2      Source separator       h = 0.04"
y = 5.26     Source footnote        h = 0.28"
y = 5.625    Bottom edge
```

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `pptxgenjs` (npm) | Core PPTX generation |
| `pillow`, `numpy` (pip) | Gradient/scrim PNG baking |
| `markitdown[pptx]` (uv) | Content QA |
| LibreOffice (optional) | Visual QA via PDF render |

---

## Repository Layout

```
html-to-pptx/
├── examples/
│   └── build-script.js          # Complete pptxgenjs template — copy and fill in
├── scripts/
│   ├── bake_gradient.py         # Pre-render linear gradients as PNG
│   └── make_scrim.py            # Generate photo-fade and footer scrim PNGs
└── references/
    ├── path-a-design-system.md  # Full Path A: palette, helpers, coordinate diagram
    ├── path-b-css-measurement.md# Full Path B: formulas, quick table, Playwright script
    ├── pitfalls.md              # All 8 pitfalls with before/after code
    └── gradient-image-handling.md # Gradient baking, photo-fade, scrims, icons
```

---

## License

MIT
