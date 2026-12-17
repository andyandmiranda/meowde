#!/usr/bin/env python3
"""Generate the iOS app icon and launch image from the approved Meowde artwork.

Same design as the approved maskable PWA icon (tools/generate-approved-pwa-icons.py):
mint square, cream circle, approved cat head. iOS rounds the corners itself, so the
icon is a full square without transparency.
"""
import base64
import io
import re
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "ios/App/App/Assets.xcassets"
approved = (ROOT / "assets/meowde-approved-base.svg").read_text()
match = re.search(r'data:image/webp;base64,([^"]+)', approved)
if not match:
    raise SystemExit("Approved character art not found")
original = Image.open(io.BytesIO(base64.b64decode(match.group(1)))).convert("RGBA")
assert original.size == (124, 174), original.size
head = original.crop((0, 0, 124, 112))


def icon(size):
    scale = size / 512
    im = Image.new("RGBA", (size, size), "#53C7A0")
    draw = ImageDraw.Draw(im)
    draw.ellipse(tuple(round(x * scale) for x in (54, 54, 458, 458)), fill="#FFF9EF")
    width = round(252 * scale)
    im.alpha_composite(head.resize((width, width), Image.Resampling.LANCZOS), (round(130 * scale), round(131 * scale)))
    return im.convert("RGB")


def splash(size=2732):
    im = Image.new("RGBA", (size, size), "#FFF8FB")
    width = 360
    im.alpha_composite(head.resize((width, width), Image.Resampling.LANCZOS), ((size - width) // 2, (size - width) // 2))
    return im.convert("RGB")


icon_dir = ASSETS / "AppIcon.appiconset"
for old in icon_dir.glob("*.png"):
    old.unlink()
icon(1024).save(icon_dir / "AppIcon-1024.png", optimize=True)
(icon_dir / "Contents.json").write_text(
    '{\n  "images" : [\n    {\n      "filename" : "AppIcon-1024.png",\n      "idiom" : "universal",\n'
    '      "platform" : "ios",\n      "size" : "1024x1024"\n    }\n  ],\n  "info" : {\n'
    '    "author" : "xcode",\n    "version" : 1\n  }\n}\n'
)
splash_dir = ASSETS / "Splash.imageset"
image = splash()
for name in ("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"):
    image.save(splash_dir / name, optimize=True)

for path in [icon_dir / "AppIcon-1024.png", *sorted(splash_dir.glob("*.png"))]:
    with Image.open(path) as im:
        assert im.mode == "RGB", (path, im.mode)
print("iOS icon and launch images written")
