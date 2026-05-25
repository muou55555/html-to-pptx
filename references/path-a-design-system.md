# Path A — Design System Extraction (Full Reference)

For slides built with CSS variables, utility classes (Tailwind, etc.), or a consistent component system.

---

## A1. Extract the Color Palette

Read the HTML. Find CSS `:root` variables or repeated inline colors. Map to a JavaScript constant object — this becomes the single source of truth:

```javascript
const C = {
  // Backgrounds
  dark:     "0f172a",  // dark slide bg
  light:    "f8fafc",  // content slide bg
  white:    "FFFFFF",

  // Brand accents (match your CSS --color-* vars)
  primary:  "1a56db",
  accent1:  "0ea5e9",
  accent2:  "06b6d4",

  // Text hierarchy
  textH:    "1e293b",  // headings
  textB:    "374151",  // body
  textSub:  "64748b",  // secondary
  textFaint:"9ca3af",  // captions / footnotes

  // Borders
  border:   "e2e8f0",
};
```

> ⚠️ **Never use `#` prefix.** `"#FF0000"` corrupts the PPTX file. Always `"FF0000"`.

---

## A2. Identify Recurring Layout Patterns → Helper Functions

Scan the HTML for elements that appear on every slide. Each becomes a reusable function. Typical set:

```javascript
// Top accent bar (e.g. 3-color gradient strip at y=0)
function addAccentBar(slide) {
  slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 3.5, h: 0.055,
    fill: { color: C.primary }, line: { color: C.primary, width: 1 } });
  slide.addShape(pres.shapes.RECTANGLE, { x: 3.5, y: 0, w: 3.5, h: 0.055,
    fill: { color: C.accent1 }, line: { color: C.accent1, width: 1 } });
  slide.addShape(pres.shapes.RECTANGLE, { x: 7, y: 0, w: 3, h: 0.055,
    fill: { color: C.accent2 }, line: { color: C.accent2, width: 1 } });
}

// Section badge / chapter tag (top-left pill)
function addSectionTag(slide, text) {
  const w = Math.max(1.0, text.length * 0.09 + 0.3);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 0.16, w, h: 0.22,
    fill: { color: "eff6ff" }, line: { color: "bfdbfe", width: 0.5 }, rectRadius: 0.11 });
  slide.addText(text, { x: 0.5, y: 0.17, w, h: 0.2, fontSize: 8.5,
    color: C.primary, bold: true, align: "center", margin: 0 });
}

// Slide title
function addSlideTitle(slide, text) {
  slide.addText(text, { x: 0.5, y: 0.42, w: 9, h: 0.5, fontSize: 24,
    bold: true, color: C.textH, margin: 0 });
}

// Source / footnote line at bottom
function addSourceText(slide, text) {
  if (!text) return;
  slide.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 5.2, w: 9, h: 0.04,
    fill: { color: C.border }, line: { color: C.border, width: 1 } });
  slide.addText(text, { x: 0.5, y: 5.26, w: 9, h: 0.28,
    fontSize: 7.5, color: C.textFaint, margin: 0 });
}

// Shadow factory — MUST be a function, never a shared object (see pitfalls.md §1)
const shadow = () => ({
  type: "outer", blur: 8, offset: 2, angle: 135, color: "000000", opacity: 0.08
});
```

---

## A3. Coordinate Reference (LAYOUT_16x9)

`LAYOUT_16x9` = **10" wide × 5.625" tall**

```
y = 0        Top accent bar       h = 0.055
y = 0.16     Section badge        h = 0.22
y = 0.42     Slide title          h = 0.5
─────────────────────────────────────────────
y = 1.0      Content area starts
             Two-column:  left  x=0.5  w=4.4
                          right x=5.1  w=4.4
             Single-col:  x=0.5  w=9.0
─────────────────────────────────────────────
y = 5.2      Source separator     h = 0.04
y = 5.26     Source text          h = 0.28
y = 5.625    Bottom edge
```

Standard card heights: `1.4"` (short), `1.7"` (medium), `2.2"` (tall).  
Card gap: `0.2"`. Minimum margin from slide edge: `0.5"`.

---

## A4. Reconstruct Each Slide

Wrap each slide in a `{ }` block to scope variables:

```javascript
{ // Slide N: [description]
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addAccentBar(s);
  addSectionTag(s, "Section Name");
  addSlideTitle(s, "Slide Title");

  // Two-column layout
  // Left column: x=0.5, w=4.4
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.0, w: 4.4, h: 1.7,
    fill: { color: C.light }, line: { color: C.border, width: 0.5 }, shadow: shadow() });

  // Right column: x=5.1, w=4.4
  s.addShape(pres.shapes.RECTANGLE, { x: 5.1, y: 1.0, w: 4.4, h: 1.7,
    fill: { color: C.light }, line: { color: C.border, width: 0.5 }, shadow: shadow() });

  addSourceText(s, "Source: ...");
}
```

### Dark Chapter Slide Pattern

```javascript
function makeChapterSlide(num, title, subtitle) {
  const s = pres.addSlide();
  s.background = { color: C.dark };
  addAccentBar(s);
  // Vertical accent bar
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0.055, w: 0.06, h: 5.57,
    fill: { color: C.primary }, line: { color: C.primary, width: 1 } });
  s.addText(`${String(num).padStart(2, "0")}`, { x: 0.5, y: 1.5, w: 2, h: 0.7,
    fontSize: 48, bold: true, color: C.primary, margin: 0 });
  s.addText(title, { x: 0.5, y: 2.3, w: 9, h: 0.8,
    fontSize: 32, bold: true, color: "FFFFFF", margin: 0 });
  if (subtitle) {
    s.addText(subtitle, { x: 0.5, y: 3.2, w: 8, h: 0.5,
      fontSize: 16, color: C.textSub, margin: 0 });
  }
}
```

### Table Pattern

```javascript
// colW must sum exactly to w parameter
const rows = [
  [{ text: "Header A", options: { bold: true } }, { text: "Header B", options: { bold: true } }],
  [{ text: "Cell 1" }, { text: "Cell 2" }],
];
s.addTable(rows, {
  x: 0.5, y: 1.1, w: 9,
  colW: [4.5, 4.5],  // must sum to 9.0
  border: { pt: 0.5, color: C.border },
  fontSize: 11,
});
```
