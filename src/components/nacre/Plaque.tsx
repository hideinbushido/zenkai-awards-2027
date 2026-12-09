"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { NOMINES_2027 } from "@/data/nomines2027";
import CompteurCollection from "../CompteurCollection";
import s from "./Plaque.module.css";

// LA PLAQUE — le mouvement signature de l'accueil.
// L'opening joue dans une plaque en feuille holo, encadré par d'énormes lettres réfractées sur les quatre bords.
// Le bord du bas affiche le titre en lecture : on change d'opening et ses lettres basculent une à une.
// Ordinateur : la lumière de la feuille suit la souris.
const OPENINGS = NOMINES_2027.opening;

function Palettes({ texte }: { texte: string }) {
  return (
    <span key={texte} aria-hidden>
      {[...texte].map((c, i) => (
        <span key={i} className={s.palette} style={{ "--i": i } as React.CSSProperties}>{c === " " ? " " : c}</span>
      ))}
    </span>
  );
}

export default function Plaque() {
  const [i, setI] = useState(0);
  const [son, setSon] = useState(false);
  const [tel, setTel] = useState(false);
  const [flash, setFlash] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const feuille = useRef<HTMLDivElement>(null);
  const toucher = useRef<{ x: number; y: number } | null>(null);
  const o = OPENINGS[i];
  const titre = o.nom;
  const [artiste, anime] = (o.detail ?? "").split(" · ");

  useEffect(() => {
    const f = requestAnimationFrame(() => {
      setTel(innerWidth < 760);
      // départ sur un opening au hasard, différent de la dernière visite
      let avant = "";
      try { avant = sessionStorage.getItem("zenkai-cadre") || ""; } catch {}
      const choix = OPENINGS.map((_, k) => k).filter((k) => OPENINGS[k].id !== avant);
      const k = choix[Math.floor(Math.random() * choix.length)] ?? 0;
      setI(k);
      try { sessionStorage.setItem("zenkai-cadre", OPENINGS[k].id); } catch {}
    });
    return () => cancelAnimationFrame(f);
  }, []);

  // tant que la plaque occupe l'écran, la barre d'onglets du téléphone s'efface
  const racine = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute("data-sur-cadre", e.intersectionRatio > 0.55), { threshold: [0, 0.55, 1] });
    io.observe(el);
    return () => { io.disconnect(); document.documentElement.removeAttribute("data-sur-cadre"); };
  }, []);

  const changer = useCallback((pas: number) => {
    setFlash((z) => z + 1);
    setI((k) => (k + pas + OPENINGS.length) % OPENINGS.length);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const depart = () => { try { v.currentTime = Math.max(0, (o.refrain ?? 0) - 1.5); } catch {} if (!calme) v.play().catch(() => {}); };
    if (v.readyState >= 1) depart(); else v.addEventListener("loadedmetadata", depart, { once: true });
    return () => v.removeEventListener("loadedmetadata", depart);
  }, [i, tel, o.refrain]);

  // la lumière de la feuille suit la souris (variable posée sur la plaque seule)
  const lumiere = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !feuille.current) return;
    const r = feuille.current.getBoundingClientRect();
    feuille.current.style.setProperty("--hx", `${(((e.clientX - r.left) / r.width) * 600 - 300).toFixed(0)}px`);
  };

  const src = o.video ? (tel ? o.video.replace("/openings/", "/openings/vertical/") : o.video.replace("/openings/", "/openings/720/")) : undefined;
  const mots = titre.split(" ");

  return (
    <section
      ref={racine}
      className={s.section} data-cadre data-plein-ecran aria-label="Zenkai Anime Awards 2027, l'opening en lecture"
      onKeyDown={(e) => { if (e.key === "ArrowRight") changer(1); if (e.key === "ArrowLeft") changer(-1); }}
      onPointerMove={lumiere}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") toucher.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const t = toucher.current; toucher.current = null;
        if (!t) return;
        const dx = e.clientX - t.x, dy = e.clientY - t.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) changer(dx < 0 ? 1 : -1);
      }}
    >
      <div ref={feuille} className={`${s.feuille} p-feuille`}>
        <div className={s.ecran}>
          <video key={src} ref={video} className={s.video} src={src} poster={tel ? o.img : undefined} muted={!son} playsInline preload="metadata" onEnded={() => changer(1)} />
          <span className={s.prisme} key={flash} data-actif={flash > 0 || undefined} aria-hidden />
          <p className={s.lecture} aria-live="polite"><i className="p-air" aria-hidden /><span>En lecture</span><b>{artiste}{anime && ` · ${anime}`}</b></p>
          <div className={s.boutons}>
            <Link href="/categories/opening" className="p-btn" data-plein>Voir les {OPENINGS.length} nominés</Link>
            <button type="button" className="p-btn" onClick={() => setSon((v) => !v)} aria-pressed={son}>{son ? "Couper le son" : "Activer le son"}</button>
            <div className={s.fleches} role="group" aria-label="Changer d'opening">
              <button type="button" className="p-btn" data-clair onClick={() => changer(-1)} aria-label="Opening précédent">←</button>
              <button type="button" className="p-btn" data-clair onClick={() => changer(1)} aria-label="Opening suivant">→</button>
            </div>
          </div>
        </div>

        <div className={`${s.bord} ${s.haut}`} aria-hidden>
          <span className="p-refr">Zenkai</span>
          <span className="p-refr-trait"><span className={s.long}>Anime Awards </span>2027</span>
        </div>
        <div className={`${s.bord} ${s.gauche}`} aria-hidden><span className="p-refr-trait">Live · mai 2027</span></div>
        <div className={`${s.bord} ${s.droite}`} aria-hidden><span className="p-refr-trait">Le vote des fans</span></div>
        <div className={`${s.bord} ${s.bas} p-refr`} aria-hidden>
          {mots.length > 1 ? mots.slice(0, 3).map((m, k) => <Palettes key={m + k + i} texte={m} />) : <Palettes texte={titre} />}
        </div>

        <Link href="/" className={s.embleme} aria-label="Zenkai Anime Awards, accueil"><img src="/booster/img/embleme.png" alt="" /></Link>
        <Link href="/collection" className={s.bulletin} aria-label="Mon bulletin"><CompteurCollection /></Link>
      </div>
      <h1 className={s.titreCache}>Zenkai Anime Awards 2027</h1>
    </section>
  );
}
