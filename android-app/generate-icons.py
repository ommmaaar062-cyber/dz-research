"""Generate legacy launcher PNGs (all densities) matching the web logo:
navy rounded square, white D, gold magnifier. Run: python3 generate-icons.py
Requires Pillow. Adaptive icons (API 26+) live in mipmap-anydpi-v26/."""
import os
from PIL import Image, ImageDraw

NAVY = (11, 61, 92, 255); WHITE = (255, 255, 255, 255); GOLD = (201, 162, 39, 255)
DENSITIES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                    "app", "src", "main", "res")

def draw(size):
    S = 4  # supersample
    img = Image.new("RGBA", (size * S, size * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    u = size * S / 64.0
    d.rounded_rectangle([2*u, 2*u, 62*u, 62*u], radius=14*u, fill=NAVY)
    # White D: vertical bar + arc
    d.line([20*u, 16*u, 20*u, 40*u], fill=WHITE, width=int(5*u))
    d.arc([20*u, 16*u, 44*u, 40*u], start=-90, end=90, fill=WHITE, width=int(5*u))
    # Gold magnifier
    d.ellipse([24*u, 20*u, 44*u, 40*u], outline=GOLD, width=int(4*u))
    d.line([41*u, 37*u, 52*u, 48*u], fill=GOLD, width=int(6*u))
    return img.resize((size, size), Image.LANCZOS)

for name, px in DENSITIES.items():
    folder = os.path.join(BASE, "mipmap-" + name)
    os.makedirs(folder, exist_ok=True)
    icon = draw(px)
    icon.save(os.path.join(folder, "ic_launcher.png"))
    icon.save(os.path.join(folder, "ic_launcher_round.png"))
    print(name, px)
