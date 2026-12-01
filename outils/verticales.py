# -*- coding: utf-8 -*-
"""Recadre un opening 16:9 en version verticale 9:16 qui suit le sujet.

Pour chaque plan (detecte par les changements brusques d'image), on cherche la bande
verticale la plus riche (mouvement + contours, avec un leger biais vers le centre)
et on la garde fixe pendant tout le plan, comme un recadrage automatique de Shorts.

Usage : python verticales.py source.mp4 sortie.mp4
"""
import subprocess
import sys
import tempfile

import cv2
import numpy as np

LW, LH = 320, 180          # analyse en basse definition
BANDE = round(LH * 9 / 16)  # largeur de la bande 9:16 a cette echelle


def analyser(src):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=10,scale={LW}:{LH}",
                          "-pix_fmt", "gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    prec, profils, coupes = None, [], []
    centre = np.exp(-((np.arange(LW) - LW / 2) / (LW * 0.45)) ** 2)  # biais doux vers le centre
    i = 0
    while True:
        brut = p.stdout.read(LW * LH)
        if len(brut) < LW * LH:
            break
        f = np.frombuffer(brut, np.uint8).astype(np.float32)
        f = f.reshape(LH, LW)
        bords = np.abs(cv2.Sobel(f, cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(f, cv2.CV_32F, 0, 1))
        if prec is None:
            mouv = np.zeros_like(f)
            ecart = 0
        else:
            mouv = np.abs(f - prec)
            ecart = float(mouv.mean())
        # changement de plan : grosse difference moyenne entre deux images
        if prec is None or ecart > 28:
            coupes.append(i)
        col = (bords.mean(0) * 0.4 + mouv.mean(0) * 1.6) * centre
        profils.append(col)
        prec, i = f, i + 1
    p.wait()
    return np.array(profils), coupes


def positions(profils, coupes):
    """Une position (bord gauche de la bande, en fraction de la largeur libre) par plan."""
    n = len(profils)
    bornes = coupes + [n]
    plans = []
    noyau = np.ones(BANDE)
    for a, b in zip(bornes[:-1], bornes[1:]):
        if b - a < 3 and plans:  # plan trop court : on garde la position precedente
            plans[-1] = (plans[-1][0], b, plans[-1][2])
            continue
        somme = profils[a:b].mean(0)
        fen = np.convolve(somme, noyau, "valid")  # energie de chaque bande possible
        x = int(np.argmax(fen))
        plans.append((a, b, x / (LW - BANDE)))
    return plans


def rendre(src, dst, plans):
    info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                           "stream=width,height", "-of", "csv=p=0", src],
                          capture_output=True, text=True).stdout.strip().split(",")
    W, H = int(info[0]), int(info[1])
    cw = (round(H * 9 / 16) // 2) * 2
    libre = W - cw
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as cmd:
        for a, _, fx in plans:
            cmd.write(f"{a / 10:.2f} crop x {int(fx * libre)};\n")
        chemin = cmd.name
    x0 = int(plans[0][2] * libre) if plans else libre // 2
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src,
                    "-vf", f"sendcmd=f={chemin},crop={cw}:{H}:{x0}:0",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "27",
                    "-maxrate", "1100k", "-bufsize", "2200k", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", dst], check=True)


if __name__ == "__main__":
    s, d = sys.argv[1], sys.argv[2]
    prof, cps = analyser(s)
    pl = positions(prof, cps)
    print(f"{s} : {len(pl)} plans")
    rendre(s, d, pl)
