/**
 * build-script.js — Universal pptxgenjs build script template.
 *
 * Copy this file, fill in your colors and slide content, then run:
 *   node build-script.js
 *
 * Dependencies:
 *   npm install -g pptxgenjs
 */

const pptxgen = require("pptxgenjs");

// ── Presentation setup ────────────────────────────────────────────────────────
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10" × 5.625" — for 1280×720 HTML source
// pres.layout = "LAYOUT_WIDE"; // 13.333" × 7.5" — for 1920×1080 HTML source
pres.title = "Presentation Title";

// ── Color palette ─────────────────────────────────────────────────────────────
// Map from your CSS :root variables or repeated inline colors.
// NEVER use '#' prefix — it corrupts the PPTX file.
const C = {
  // Backgrounds
  dark:      "0f172a",  // dark slide background
  light:     "f8fafc",  // content slide background
  white:     "FFFFFF",

  // Brand accents (replace with your CSS --color-* values)
  primary:   "1a56db",
  accent1:   "0ea5e9",
  accent2:   "06b6d4",

  // Text hierarchy
  textH:     "1e293b",  // headings
  textB:     "374151",  // body
  textSub:   "64748b",  // secondary
  textFaint: "9ca3af",  // captions / footnotes

  // Structural
  border:    "e2e8f0",
};

// ── Shadow factory ────────────────────────────────────────────────────────────
// MUST be a function — pptxgenjs mutates the object in-place to EMU units.
// A shared object corrupts on the second call.
const shadow = () => ({
  type: "outer", blur: 8, offset: 2, angle: 135, color: "000000", opacity: 0.08
});

// ── Helper functions ──────────────────────────────────────────────────────────

// Top accent bar: 3-color strip at y=0, h=0.055"
function addAccentBar(slide) {
  const bar = (x, w, color) =>
    slide.addShape(pres.shapes.RECTANGLE, { x, y: 0, w, h: 0.055,
      fill: { color }, line: { color, width: 1 } });
  bar(0,   3.5, C.primary);
  bar(3.5, 3.5, C.accent1);
  bar(7.0, 3.0, C.accent2);
}

// Section badge: small pill label, top-left
function addSectionTag(slide, text) {
  const w = Math.max(1.0, text.length * 0.09 + 0.3);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 0.16, w, h: 0.22,
    fill: { color: "eff6ff" }, line: { color: "bfdbfe", width: 0.5 }, rectRadius: 0.11 });
  slide.addText(text, { x: 0.5, y: 0.17, w, h: 0.2,
    fontSize: 8.5, color: C.primary, bold: true, align: "center", margin: 0 });
}

// Slide title: 24pt bold at y=0.42"
function addSlideTitle(slide, text) {
  slide.addText(text, { x: 0.5, y: 0.42, w: 9, h: 0.5,
    fontSize: 24, bold: true, color: C.textH, margin: 0 });
}

// Source footnote: separator line + 7.5pt text at bottom
function addSourceText(slide, text) {
  if (!text) return;
  slide.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 5.2, w: 9, h: 0.04,
    fill: { color: C.border }, line: { color: C.border, width: 1 } });
  slide.addText(text, { x: 0.5, y: 5.26, w: 9, h: 0.28,
    fontSize: 7.5, color: C.textFaint, margin: 0 });
}

// Dark chapter slide: full dark background + title + subtitle
function makeChapterSlide(num, title, subtitle) {
  const s = pres.addSlide();
  s.background = { color: C.dark };
  addAccentBar(s);
  // Vertical accent bar on left
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0.055, w: 0.06, h: 5.57,
    fill: { color: C.primary }, line: { color: C.primary, width: 1 } });
  // Chapter number
  s.addText(`${String(num).padStart(2, "0")}`, { x: 0.5, y: 1.5, w: 2, h: 0.7,
    fontSize: 48, bold: true, color: C.primary, margin: 0 });
  // Title
  s.addText(title, { x: 0.5, y: 2.3, w: 9, h: 0.8,
    fontSize: 32, bold: true, color: "FFFFFF", margin: 0 });
  // Subtitle
  if (subtitle) {
    s.addText(subtitle, { x: 0.5, y: 3.2, w: 8, h: 0.5,
      fontSize: 16, color: C.textSub, margin: 0 });
  }
  return s;
}

// ── Slides ────────────────────────────────────────────────────────────────────
// Each slide in its own {} block to scope local variables.

{ // S1: Cover slide
  const s = pres.addSlide();
  s.background = { color: C.dark };
  addAccentBar(s);
  s.addText("Presentation Title", { x: 0.8, y: 1.8, w: 8.4, h: 1.0,
    fontSize: 36, bold: true, color: "FFFFFF", margin: 0 });
  s.addText("Subtitle or date", { x: 0.8, y: 2.9, w: 6, h: 0.5,
    fontSize: 18, color: C.textSub, margin: 0 });
}

{ // S2: Content slide example
  const s = pres.addSlide();
  s.background = { color: C.white };
  addAccentBar(s);
  addSectionTag(s, "Section Name");
  addSlideTitle(s, "Slide Title");

  // Two-column layout: left x=0.5 w=4.4 / right x=5.1 w=4.4
  // Replace with your content shapes here...

  addSourceText(s, "Source: ...");
}

// Add more slides following the same pattern...

// ── Export ────────────────────────────────────────────────────────────────────
pres.writeFile({ fileName: "output.pptx" })
  .then(() => console.log("✅  output.pptx generated"))
  .catch((err) => { console.error("❌  Error:", err); process.exit(1); });
