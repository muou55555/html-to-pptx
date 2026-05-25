# Critical Pitfalls — pptxgenjs

Eight issues that silently corrupt `.pptx` files or cause visible rendering bugs.

---

## 1. Shadow objects are mutated in-place — always use a factory

pptxgenjs converts `offset`, `blur`, `angle` to EMU integers **directly on the passed object**.
Any second call with the same object uses already-converted (huge) values and corrupts the shape.

```javascript
// ❌ Shared object — second shape is broken
const sh = { type: "outer", blur: 8, offset: 2, color: "000000", opacity: 0.08 };
s.addShape(..., { shadow: sh });
s.addShape(..., { shadow: sh });  // already-mutated values → corrupted

// ✅ Factory function — fresh object every time
const shadow = () => ({ type: "outer", blur: 8, offset: 2, angle: 135,
                         color: "000000", opacity: 0.08 });
s.addShape(..., { shadow: shadow() });
s.addShape(..., { shadow: shadow() });
```

---

## 2. Never use `#` prefix in hex colors

```javascript
color: "#1a56db"   // ❌ corrupts file
color: "1a56db"    // ✅
```

Applies to every color property: `fill.color`, `line.color`, `color`, `shadow.color`.

---

## 3. Never encode opacity in 8-character hex

```javascript
shadow: { color: "00000020" }                    // ❌ corrupts file
shadow: { color: "000000", opacity: 0.12 }       // ✅

fill: { color: "1a56db33" }                      // ❌
fill: { color: "1a56db", transparency: 80 }      // ✅ (transparency is 0-100)
```

---

## 4. ROUNDED_RECTANGLE + accent overlay bar = exposed corners

Rectangular bars don't cover rounded corners. Use `RECTANGLE` for the card base whenever you need an accent border strip alongside it.

```javascript
// ❌ Left accent bar exposes rounded corners
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:1, y:1, w:4, h:1.5, ... });
s.addShape(pres.shapes.RECTANGLE,         { x:1, y:1, w:0.07, h:1.5, ... }); // corner exposed

// ✅ Use RECTANGLE for the card; ROUNDED_RECTANGLE only for standalone badges
s.addShape(pres.shapes.RECTANGLE, { x:1, y:1, w:4, h:1.5, ... });
s.addShape(pres.shapes.RECTANGLE, { x:1, y:1, w:0.07, h:1.5, ... });
```

`ROUNDED_RECTANGLE` is only safe for standalone badges with no overlapping elements.

---

## 5. Table column widths must sum exactly to `w`

Off-by-even-a-tiny-amount causes visible column overflow.

```javascript
// colW values must add up to the table's w parameter
s.addTable(rows, { x: 0.5, w: 9,
  colW: [1.5, 1.0, 0.95, 0.95, 3.5, 1.1] });
//      1.5+1.0+0.95+0.95+3.5+1.1 = 9.0 ✅

// Check: colW.reduce((a, b) => a + b, 0) must === w
```

---

## 6. Text box internal margin causes misalignment with shapes

Text boxes have a default internal padding (~0.05"). When aligning text visually with a shape edge, set `margin: 0`.

```javascript
// Without margin:0, text appears offset right/down from the shape edge
s.addText("Label", { x: 1.0, y: 1.0, w: 3, h: 0.3, margin: 0 });
```

---

## 7. Shadow offset must be non-negative

Negative `offset` corrupts the file. To cast a shadow in a specific direction, use `angle` instead.

```javascript
shadow: { offset: -2, angle: 135 }   // ❌ corrupts file
shadow: { offset: 2,  angle: 270 }   // ✅ upward shadow (angle controls direction)
shadow: { offset: 2,  angle: 45  }   // ✅ lower-right shadow
shadow: { offset: 2,  angle: 135 }   // ✅ lower-left shadow (default)
```

---

## 8. Curly/smart quotes break JS syntax

When pasting text content with typographic quotes (`"…"` `'…'`), they become invalid JS string delimiters — the syntax error message often points to a different line and is confusing.

```javascript
s.addText(""曲线"拐点", ...)    // ❌ SyntaxError: unexpected token
s.addText('"曲线"拐点', ...)    // ✅ single-quoted outer string
s.addText(`"曲线"拐点`, ...)    // ✅ template literal
```

Search for curly quotes before running: `grep -n '[""'']' build-script.js`
