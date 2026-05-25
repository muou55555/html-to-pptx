"""
make_scrim.py — Generate semi-transparent gradient PNG scrims for photo slides.

Use a single gradient PNG overlay (not stacked semi-transparent rectangles,
which produce visible banding in PPTX).

Usage:
    python make_scrim.py
    # Produces scrim.png and footer_scrim.png in the current directory

Requirements:
    pip install pillow numpy
"""

from PIL import Image
import numpy as np


def make_scrim(
    w: int,
    h: int,
    hex_color: str,
    opacity_start: float = 0.7,
    opacity_end: float = 0.0,
    direction: str = "horizontal",
    output_path: str = "scrim.png",
) -> None:
    """Render a gradient scrim (RGBA PNG) for overlaying on photo panels.

    Args:
        w, h: Output image size in pixels.
        hex_color: Scrim color without '#', e.g. "000000" for black.
        opacity_start: Alpha at the opaque end (0.0–1.0).
        opacity_end: Alpha at the transparent end (0.0–1.0).
        direction: "horizontal" (left→right fade) or "vertical" (top→bottom).
        output_path: Output PNG file path.
    """
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)

    img = np.zeros((h, w, 4), dtype=np.uint8)
    steps = w if direction == "horizontal" else h

    for i in range(steps):
        t = i / (steps - 1)
        alpha = int(255 * (opacity_start + (opacity_end - opacity_start) * t))
        if direction == "horizontal":
            img[:, i] = [r, g, b, alpha]
        else:
            img[i, :] = [r, g, b, alpha]

    Image.fromarray(img, "RGBA").save(output_path)
    print(f"Saved {output_path} ({w}x{h})")


if __name__ == "__main__":
    # Full-slide photo fade scrim (left opaque → right transparent)
    make_scrim(
        w=1920,
        h=1080,
        hex_color="000000",
        opacity_start=0.7,
        opacity_end=0.0,
        direction="horizontal",
        output_path="scrim.png",
    )

    # Footer band scrim (uniform semi-transparent strip)
    make_scrim(
        w=1920,
        h=150,
        hex_color="000000",
        opacity_start=0.6,
        opacity_end=0.6,
        direction="horizontal",
        output_path="footer_scrim.png",
    )
