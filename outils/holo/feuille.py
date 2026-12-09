"""Texture « feuille holographique » de Zenkai 2027 : relief froissé + interférence en couche mince + ombrage.
Pas un dégradé arc-en-ciel : une matière métallique dont la couleur dépend de l'angle."""
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import zoom, gaussian_filter
rng = np.random.default_rng(2027)
N = 1600

def bruit(echelle):
    n = N // echelle + 3
    g = rng.standard_normal((n, n))
    z = zoom(g, N / (n - 3), order=3)[:N, :N]
    return (z - z.mean()) / z.std()

# relief froissé : plis vifs (valeur absolue) sur plusieurs échelles
h = sum((0.8 - np.abs(np.tanh(bruit(e)))) * a for e, a in [(420, 1.0), (200, 0.5), (90, 0.22), (40, 0.1)])
h = gaussian_filter(h, 1.2)
h = (h - h.min()) / np.ptp(h)
gy, gx = np.gradient(h * 38)
nz = 1 / np.sqrt(gx**2 + gy**2 + 1)
nx, ny = -gx * nz, -gy * nz
yy, xx = np.mgrid[0:N, 0:N] / N
vue = nx * 0.75 + ny * 0.55 + (xx * 0.7 + yy * 0.45)
ep = 0.95 * vue + 0.3 * h
t = ep[..., None] + np.array([0.0, 0.31, 0.64])
spectre = 0.5 + 0.5 * np.cos(2 * np.pi * t)
# ombrage du relief : la feuille a des plis sombres et des arêtes brillantes
lum = np.clip(0.35 + 0.65 * (nx * -0.5 + ny * -0.6 + nz * 0.62), 0, 1.2)
couleur = (0.18 + 0.82 * spectre) * lum[..., None]
gris = couleur.mean(-1, keepdims=True)
couleur = 0.55 * couleur + 0.25 * gris + 0.2 * lum[..., None]
spec = np.clip(nz, 0, 1) ** 40
couleur += spec[..., None] * 0.25
p = (rng.random((N, N)) > 0.9988).astype(np.float32)
couleur += gaussian_filter(p, 0.8)[..., None] * 2.2
couleur = np.clip(couleur * 1.08, 0, 1)
img = Image.fromarray((couleur * 255).astype(np.uint8))
img.save("public/visuels/holo/feuille.webp", quality=86)
img.resize((800, 800), Image.LANCZOS).save("public/visuels/holo/feuille-800.webp", quality=84)
print("ok")
