# Cartes « NOMINÉ · MEILLEUR ANIMÉ D'ACTION » (ZENKAI 2027). Ces cartes ne s'obtiennent pas :
# elles representent chaque anime dans sa categorie sur le site.
# Usage : ZENKAI_ACTION=<dossier des images> python nomines_action.py [id ...]
# Sortie : public/nominations/action/<id>.webp (1200x1676), <id>-v.webp (300x419), <id>.mp4 (boucle 4 s)
import os, sys, subprocess
import numpy as np, cv2
from PIL import Image

SRC = os.environ.get("ZENKAI_ACTION", r"B:\OPENING 2026\ACTION")
TRAVAIL = os.environ.get("ZENKAI_ACTION_TMP", os.path.join(os.path.dirname(os.path.abspath(__file__)), "lot_action"))
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "nominations", "action")

# (id, image, anime affiche en bas, credit, nettoyage)
# nettoyage : ("coupe", (x0, y0, x1, y1)) garde seulement cette zone ; ("efface", [...]) reconstruit de petites zones (OpenCV) ;
# ("lama", [...]) reconstruit des zones sur un dessin charge (LaMa)
NOMINES = [
    ("jjk", "JJK ACTION.jpg", "Jujutsu Kaisen", "© Gege Akutami / Shueisha, MAPPA", ("efface", [(322, 1134, 438, 1158)])),
    ("hells-paradise", "HELL ACTION.jpg", "Hell's Paradise", "© Yūji Kaku / Shueisha, Twin Engine, MAPPA", ("efface", [(562, 1864, 640, 1911)])),
    ("fate-strange-fake", "FATE ACTION.jpg", "Fate/strange Fake", "© Ryōgo Narita, TYPE-MOON / KADOKAWA / FSFPC", ("coupe", (90, 0, None, None))),
    ("fire-force", "FIRE FORCE SOURCE", "Fire Force", "© Atsushi Ōkubo / Kōdansha, David Production", None),
    ("sentenced-hero", "SENTENCED ACTION.jpg", "Sentenced to Be a Hero", "© Rocket Shokai / KADOKAWA / Project Sentenced to Be a Hero", None),
    ("wistoria", "WISTORIA ACTION.jpg", "Wistoria", "© Fujino Ōmori, Toshi Aoi / Kōdansha, Actas", None),
    ("mha-vigilantes", "VIGILANTE.jpg", "MHA Vigilantes", "© Kōhei Horikoshi, Hideyuki Furuhashi, Betten Court / Shueisha, Bones Film", None),
    ("daemons", "YOMI.jpg", "Yomi no Tsugai", "© Hiromu Arakawa / Square Enix, Bones Film", None),
    ("rezero", "rezero ACTION.jpg", "Re:Zero", "© Tappei Nagatsuki, KADOKAWA / Re:ZERO4 PARTNERS", None),
    ("bleach", "BLEACH ACTION.jpg", "Bleach", "© Tite Kubo / Shueisha, TV Tokyo, dentsu, Pierrot", None),
    ("black-clover", "BLACKCLOVER.webp", "Black Clover", "© Yūki Tabata / Shueisha, TV Tokyo, Pierrot", None),
    ("sbr", "JOJO ACTION.jpg", "Steel Ball Run", "© Hirohiko Araki & LUCKY LAND COMMUNICATIONS / Shueisha, David Production", None),
    ("one-piece", "ONE_PIECE.jpg", "One Piece", "© Eiichirō Oda / Shueisha, Toei Animation", ("lama", [(296, 406, 556, 472), (1078, 1664, 1200, 1697)])),
    ("dbs", "DBSBEERUS.jpg", "Dragon Ball Super", "© Bird Studio / Shueisha, Toei Animation", ("efface", [(803, 1153, 848, 1200)])),
]
FIRE_FORCE_SOURCE = os.environ.get("ZENKAI_FF_SOURCE", os.path.join(r"B:\OPENING 2026", "FIREforce", "ZENKAI", "59866cdf0f61f95219167467c3c354d1.jpg"))


def nettoyer(chemin, op, sortie):
    im = Image.open(chemin).convert("RGB")
    if op and op[0] == "coupe":
        x0, y0, x1, y1 = op[1]
        im = im.crop((x0 or 0, y0 or 0, x1 or im.width, y1 or im.height))
    if op and op[0] == "efface":
        a = np.asarray(im).copy()
        m = np.zeros(a.shape[:2], np.uint8)
        for x0, y0, x1, y1 in op[1]:
            m[y0:y1, x0:x1] = 255
        m = cv2.dilate(m, np.ones((5, 5), np.uint8))
        a = cv2.inpaint(a, m, 9, cv2.INPAINT_TELEA)
        im = Image.fromarray(a)
    if op and op[0] == "lama":          # filigrane sur un dessin charge : reconstruction par LaMa (pip install simple-lama-inpainting)
        from simple_lama_inpainting import SimpleLama
        m = np.zeros((im.height, im.width), np.uint8)
        for x0, y0, x1, y1 in op[1]:
            m[y0:y1, x0:x1] = 255
        im = SimpleLama()(im, Image.fromarray(m)).crop((0, 0, im.width, im.height))
    im.save(sortie)
    return sortie


def main(ids):
    import lot
    os.makedirs(TRAVAIL, exist_ok=True); os.makedirs(SITE, exist_ok=True)
    liste = [n for n in NOMINES if not ids or n[0] in ids]
    total = len(NOMINES)
    for rang, (i, fichier, anime, credit, op) in enumerate(NOMINES, 1):
        if ids and i not in ids:
            continue
        src = FIRE_FORCE_SOURCE if fichier == "FIRE FORCE SOURCE" else os.path.join(SRC, fichier)
        propre = nettoyer(src, op, os.path.join(TRAVAIL, f"{i}_propre.png"))
        e = dict(nom="Meilleur animé d'action", anime=anime, type="NOMINÉ", num=rang, total=total, credit=credit,
                 rarete="zenkai", nomine="action", special=None)
        art = lot.preparer(propre)
        img = lot.rendre(e, art)
        a = lot.C.coins()[..., None]
        rgb = np.clip(img, 0, 1) * a + lot.FOND * (1 - a)
        carte = os.path.join(TRAVAIL, f"{i}.jpg")
        Image.fromarray((rgb * 255).round().astype(np.uint8)).save(carte, quality=93, subsampling=0)
        big = Image.open(carte)
        big.resize((1200, 1676), Image.LANCZOS).save(os.path.join(SITE, f"{i}.webp"), quality=86, method=6)
        big.resize((300, 419), Image.LANCZOS).save(os.path.join(SITE, f"{i}-v.webp"), quality=82, method=6)
        print("carte", i, flush=True)
    # animations ZENKAI (reflet de l'embleme), comme les cartes nominees openings
    import anim_raretes  # noqa: F401  (enregistre l'effet zenkai)
    import anim_speciales as A
    for i, *_ in liste:
        carte = os.path.join(TRAVAIL, f"{i}.jpg"); brut = os.path.join(TRAVAIL, f"{i}_anim.mp4")
        A.animer(carte, "zenkai", brut)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-vf", "scale=900:1256:flags=lanczos,fps=24",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                        "-an", os.path.join(SITE, f"{i}.mp4")], check=True)
        print("anim", i, flush=True)


if __name__ == "__main__":
    main(set(sys.argv[1:]))
