"""
bake_gradient.py — Pre-render CSS gradients as PNG for use in pptxgenjs.

pptxgenjs has no native gradient fill support. Bake gradients as PNG files,
then add them as full-slide background images.

Usage:
    python bake_gradient.py
    # Produces gradient_bg.png in the current directory

Requirements:
    pip install pillow numpy
"""

from PIL import Image
import numpy as np


def make_linear_gradient(
    w: int,
    h: int,
    color1_hex: str,
    color2_hex: str,
    direction: str = "horizontal",
    output_path: str = "gradient_bg.png",
) -> None:
    """Render a two-stop linear gradient and save as PNG.

    Args:
        w, h: Output image size in pixels (match HTML canvas, e.g. 1920, 1080).
        color1_hex: Start color without '#', e.g. "1a56db".
        color2_hex: End color without '#', e.g. "06b6d4".
        direction: "horizontal" (left→right) or "vertical" (top→bottom).
        output_path: Output PNG file path.
    """
    c1 = tuple(int(color1_hex[i : i + 2], 16) for i in (0, 2, 4))
    c2 = tuple(int(color2_hex[i : i + 2], 16) for i in (0, 2, 4))

    img = np.zeros((h, w, 3), dtype=np.uint8)
    steps = w if direction == "horizontal" else h

    for i in range(steps):
        t = i / (steps - 1)
        color = tuple(int(c1[j] + (c2[j] - c1[j]) * t) for j in range(3))
        if direction == "horizontal":
            img[:, i] = color
        else:
            img[i, :] = color

    Image.fromarray(img).save(output_path)
    print(f"Saved {output_path} ({w}x{h})")


if __name__ == "__main__":
    # --- Edit these values to match your CSS gradient ---
    make_linear_gradient(
        w=1920,
        h=1080,
        color1_hex="1a56db",  # --color-primary
        color2_hex="06b6d4",  # --color-accent2
        direction="horizontal",
        output_path="gradient_bg.png",
    )
