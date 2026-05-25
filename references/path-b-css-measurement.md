# Path B — CSS Pixel Measurement (Full Reference)

For slides with explicit `px` coordinates in the HTML/CSS (e.g. `left: 120px`, `top: 48px`).

---

## B1. Choose the Canvas Layout

| HTML canvas size | pptxgenjs layout | Slide dimensions |
|-----------------|-----------------|-----------------|
| 1920 × 1080 px  | `LAYOUT_WIDE`   | 13.333" × 7.5"  |
| 1280 × 720 px   | `LAYOUT_16x9`   | 10" × 5.625"    |
| Custom          | Pick closest ratio |                |

```javascript
pres.layout = "LAYOUT_WIDE";  // for 1920×1080 HTML source
```

---

## B2. Unit Conversion Formulas

```
Position & size:
  x_inch = x_px / (canvas_px_width  / slide_inch_width)
  y_inch = y_px / (canvas_px_height / slide_inch_height)

For 1920×1080 → LAYOUT_WIDE (13.333×7.5"):
  x_inch = x_px / 144      (1920 / 13.333 ≈ 144)
  y_inch = y_px / 144      (1080 / 7.5   = 144)

Font size:
  font_pt = font_px * 0.5    (1 CSS px ≈ 0.5 pt)

Letter spacing:
  charSpacing = em_value * font_pt
  (e.g. letter-spacing: 0.4em at 24pt → charSpacing: 9.6)

Line height:
  No direct mapping. Approximate with paraSpaceAfter in points.
```

### Quick Conversion Table (1920×1080 source)

| CSS value | pptxgenjs value |
|-----------|----------------|
| `left: 288px` | `x: 2.0` |
| `top: 144px` | `y: 1.0` |
| `width: 576px` | `w: 4.0` |
| `height: 288px` | `h: 2.0` |
| `font-size: 48px` | `fontSize: 24` |
| `font-size: 32px` | `fontSize: 16` |
| `letter-spacing: 0.4em` (at 24pt) | `charSpacing: 9.6` |

---

## B3. Extract Coordinates Programmatically (Optional)

For large decks, use a Playwright or Puppeteer script to dump element positions:

```javascript
// extract_coords.js — run with Node + Playwright
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("file:///path/to/your/presentation.html");

  const elements = await page.evaluate(() => {
    const results = [];
    document.querySelectorAll("[data-slide]").forEach((slide, si) => {
      slide.querySelectorAll("*").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const style = window.getComputedStyle(el);
        results.push({
          slide: si,
          tag: el.tagName,
          class: el.className,
          x: r.x, y: r.y, w: r.width, h: r.height,
          fontSize: style.fontSize,
          color: style.color,
          bg: style.backgroundColor,
        });
      });
    });
    return results;
  });

  // Apply unit conversion
  elements.forEach((el) => {
    el.x_inch = (el.x / 144).toFixed(3);
    el.y_inch = (el.y / 144).toFixed(3);
    el.w_inch = (el.w / 144).toFixed(3);
    el.h_inch = (el.h / 144).toFixed(3);
  });

  console.log(JSON.stringify(elements, null, 2));
  await browser.close();
})();
```

Feed the output JSON into your pptxgenjs build script.

---

## B4. Build Script for Path B

```javascript
const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";  // 13.333" × 7.5"
pres.title  = "Presentation Title";

// Unit conversion helper
const px = (n) => n / 144;

{ // Slide 1
  const s = pres.addSlide();
  s.background = { color: "0f172a" };

  // Element at CSS left:288px top:144px width:576px height:96px font-size:48px
  s.addText("Title Text", {
    x: px(288), y: px(144), w: px(576), h: px(96),
    fontSize: 48 * 0.5,  // = 24pt
    bold: true, color: "FFFFFF", margin: 0,
  });
}

pres.writeFile({ fileName: "output.pptx" })
  .then(() => console.log("✅  output.pptx generated"));
```
