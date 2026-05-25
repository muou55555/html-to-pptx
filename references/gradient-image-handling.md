# Gradient & Image Handling

pptxgenjs has **no native gradient fill support**. Use PNG-baking techniques instead.

---

## Bake Gradients as PNG

Use `scripts/bake_gradient.py` to pre-render CSS gradients as PNG files,
then add them as full-slide background images.

```bash
# Generate gradient PNG
python scripts/bake_gradient.py
# → gradient_bg.png
```

Add the gradient PNG as a full-slide background:

```javascript
// LAYOUT_WIDE (13.333" × 7.5")
slide.addImage({ path: "gradient_bg.png", x: 0, y: 0, w: 13.333, h: 7.5 });

// LAYOUT_16x9 (10" × 5.625")
slide.addImage({ path: "gradient_bg.png", x: 0, y: 0, w: 10, h: 5.625 });
```

Customize the script's `__main__` block to match your CSS gradient colors and direction.

---

## Photo-Fade Panels

For photo slides with a fading overlay, use `scripts/make_scrim.py` to generate
a **single gradient PNG** (not multiple stacked semi-transparent rectangles,
which produce visible banding in PPTX renderers).

```bash
python scripts/make_scrim.py
# → scrim.png (full-slide fade overlay)
# → footer_scrim.png (footer band)
```

### Full-Slide Photo Fade

```javascript
// 1. Photo background
slide.addImage({ path: "photo.jpg", x: 0, y: 0, w: 13.333, h: 7.5 });

// 2. Single gradient scrim — opaque left, transparent right
slide.addImage({ path: "scrim.png", x: 0, y: 0, w: 13.333, h: 7.5 });

// 3. Text on the opaque side
slide.addText("Headline", { x: 0.5, y: 2.0, w: 6, h: 1.0,
  fontSize: 36, bold: true, color: "FFFFFF", margin: 0 });
```

### Footer Scrim on Photo Slides

```javascript
// Pre-baked footer band PNG, not a transparent rectangle
slide.addImage({ path: "footer_scrim.png", x: 0, y: 6.5, w: 13.333, h: 1.0 });
slide.addText("Footer text", { x: 0.5, y: 6.6, w: 12, h: 0.7,
  color: "FFFFFF", fontSize: 16, margin: 0 });
```

---

## Using Solid Color Overlays (No Gradient)

For a simple semi-transparent color overlay (not a gradient), use `transparency`:

```javascript
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 13.333, h: 7.5,
  fill: { color: "1e3a5f", transparency: 40 },  // transparency: 0-100
  line: { color: "1e3a5f", width: 1 },
});
```

Do NOT use 8-char hex for transparency — see `pitfalls.md §3`.

---

## Embedding Raster Images

```javascript
// From file path
slide.addImage({ path: "logo.png", x: 0.5, y: 0.3, w: 1.5, h: 0.5 });

// From base64 data (for embedding without external files)
slide.addImage({ data: "data:image/png;base64,iVBORw0...", x: 0.5, y: 0.3, w: 1.5, h: 0.5 });
```

Supported formats: PNG, JPG, GIF, SVG (rasterized), BMP.

---

## Icon / SVG Rendering

pptxgenjs renders SVG to raster. For crisp icons:

1. Export SVG icons as PNG at 2× or 3× the display size
2. Embed as image with the display dimensions

```javascript
// Icon circle: colored background + icon image
slide.addShape(pres.shapes.ELLIPSE, { x: 0.5, y: 1.0, w: 0.4, h: 0.4,
  fill: { color: C.primary }, line: { color: C.primary, width: 1 } });
slide.addImage({ path: "icon-check@2x.png", x: 0.57, y: 1.07, w: 0.26, h: 0.26 });
```
