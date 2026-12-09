"""Fenêtres d'art des nouveaux boosters : recadrées dans les cartes opening (sans le cadre ni le titre)."""
from PIL import Image, ImageOps, ImageEnhance
src = {
  "bleach": "BLEACH", "black-clover": "BLACKCLOVER", "fire-force": "FIREforce",
  "hells-paradise": "HELLSParadise", "marriagetoxin": "MARRIAGETOXIC",
}
for k, v in src.items():
    im = Image.open(f"public/nominations/{v}-opening.webp").convert("RGB")
    w, h = im.size
    c = im.crop((int(w*.07), int(h*.095), int(w*.93), int(h*.715)))
    c = c.resize((640, int(640 * c.height / c.width)), Image.LANCZOS)
    c.save(f"public/visuels/paquets/{k}.webp", quality=84)
    print(k, c.size)
# « Toutes les séries » : le mur de manga en noir et blanc
m = Image.open("public/booster/img/mur_manga.webp").convert("L")
m = ImageOps.autocontrast(m, cutoff=1)
w, h = m.size
t = int(h * 640 / 640)
c = m.crop(((w - h) // 2, 0, (w - h) // 2 + h, h)).resize((640, 640), Image.LANCZOS)
c = ImageEnhance.Brightness(c.convert("RGB")).enhance(0.85)
c.save("public/visuels/paquets/multi.webp", quality=82)
print("multi ok")
