"""Tuile de paillettes en niveaux de gris pour la couche holo (se répète sans couture)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
rng = np.random.default_rng(27)
N = 512
a = np.zeros((N, N), np.float32)
for taille, nb, force in [(0.6, 2600, 1.0), (1.1, 420, 1.0), (1.8, 60, 1.0)]:
    pts = np.zeros((N, N), np.float32)
    ys, xs = rng.integers(0, N, nb), rng.integers(0, N, nb)
    pts[ys, xs] = rng.uniform(0.4, 1.0, nb) * force
    a += gaussian_filter(pts, taille, mode="wrap") * (taille * 6)
grain = gaussian_filter(rng.random((N, N)).astype(np.float32), 0.6, mode="wrap")
a = np.clip(a / np.percentile(a, 99.7), 0, 1) * 0.9 + (grain - 0.5) * 0.18 + 0.12
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), "L").save("public/visuels/holo/paillettes.webp", quality=80)
print("ok")
