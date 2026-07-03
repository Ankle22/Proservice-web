#!/usr/bin/env python3
"""Retire le fond blanc/clair des PNG d'outils auth."""

from pathlib import Path

from PIL import Image

TOOLS_DIR = Path(__file__).resolve().parent.parent / "public" / "images" / "auth-tools"
EDGE_THRESHOLD = 250
PIXEL_THRESHOLD = 238


def is_background(r, g, b, a, threshold):
    if a < 10:
        return True
    return r >= threshold and g >= threshold and b >= threshold


def flood_transparent(img, threshold):
    width, height = img.size
    pixels = img.load()
    stack = []

    for x in range(width):
        stack.append((x, 0))
        stack.append((x, height - 1))
    for y in range(height):
        stack.append((0, y))
        stack.append((width - 1, y))

    visited = set()
    while stack:
        x, y = stack.pop()
        if (x, y) in visited or x < 0 or y < 0 or x >= width or y >= height:
            continue
        visited.add((x, y))
        r, g, b, a = pixels[x, y]
        if not is_background(r, g, b, a, threshold):
            continue
        pixels[x, y] = (r, g, b, 0)
        stack.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])

    return img


def remove_light_pixels(img, threshold):
    pixels = img.load()
    width, height = img.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            lum = (r + g + b) / 3
            if lum >= threshold:
                pixels[x, y] = (r, g, b, 0)
            elif lum >= threshold - 18:
                fade = int((threshold - lum) * 14)
                pixels[x, y] = (r, g, b, min(a, max(0, fade)))


def process(path: Path):
    img = Image.open(path).convert("RGBA")
    img = flood_transparent(img, EDGE_THRESHOLD)
    remove_light_pixels(img, PIXEL_THRESHOLD)
    img.save(path, optimize=True)
    print(f"OK {path.name}")


def main():
    for png in sorted(TOOLS_DIR.glob("auth-tool-*.png")):
        process(png)


if __name__ == "__main__":
    main()
