"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { NOMINES_2027 } from "@/data/nomines2027";
import CompteurCollection from "../CompteurCollection";
import s from "./Cadre.module.css";

// LE CADRE — le mouvement signature du site.
// L'opening joue plein écran, encadré par d'énormes lettres sur les quatre bords.
// Le bord du bas, à l'envers, affiche le titre en lecture : on zappe et ses lettres basculent comme un panneau à palettes.
const OPENINGS = NOMINES_2027.opening;

function Palettes({ texte, className }: { texte: string; className?: string }) {
  // chaque lettre bascule à son tour quand le texte change
  return (
    <span className={className} key={texte} aria-hidden>
      {[...texte].map((c, i) => (
        <span key={i} className={s.palette} style={{ "--i": i } as React.CSSProperties}>{c === " " ? " " : c}</span>
      ))}
    </span>
  );
}

export default function Cadre() {
  const [i, setI] = useState(0);
  const [son, setSon] = useState(false);
  const [tel, setTel] = useState(false);
  const [zap, setZap] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const toucher = useRef<{ x: number; y: number } | null>(null);
  const o = OPENINGS[i];
  const [titre, artiste] = [o.nom, (o.detail ?? "").split(" · ")[0]];
  const anime = (o.detail ?? "").split(" · ")[1] ?? "";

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

  // tant que le cadre occupe l'écran, la barre d'onglets du téléphone s'efface
  const racine = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute("data-sur-cadre", e.intersectionRatio > 0.55), { threshold: [0, 0.55, 1] });
    io.observe(el);
    return () => { io.disconnect(); document.documentElement.removeAttribute("data-sur-cadre"); };
  }, []);

  const zapper = useCallback((pas: number) => {
    setZap((z) => z + 1);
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

  const src = o.video ? (tel ? o.video.replace("/openings/", "/openings/vertical/") : o.video.replace("/openings/", "/openings/720/")) : undefined;

  return (
    <section
      ref={racine}
      className={s.cadre} data-cadre data-plein-ecran aria-label="Zenkai Anime Awards 2027, l'opening en lecture"
      onKeyDown={(e) => { if (e.key === "ArrowRight") zapper(1); if (e.key === "ArrowLeft") zapper(-1); }}
      onPointerDown={(e) => { if (e.pointerType !== "mouse") toucher.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const t = toucher.current; toucher.current = null;
        if (!t) return;
        const dx = e.clientX - t.x, dy = e.clientY - t.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) zapper(dx < 0 ? 1 : -1);
      }}
    >
      <div className={s.ecran}>
        <video key={src} ref={video} className={s.video} src={src} poster={tel ? o.img : undefined} muted={!son} playsInline preload="metadata" onEnded={() => zapper(1)} />
        <span className={s.neige} key={zap} data-actif={zap > 0 || undefined} aria-hidden />
      </div>

      <div className={`${s.bord} ${s.haut}`} aria-hidden><span>Zenkai</span><span>Anime</span><span>Awards</span></div>
      <div className={`${s.bord} ${s.droite}`} aria-hidden><span>Édition 2027</span></div>
      <div className={`${s.bord} ${s.gauche}`} aria-hidden><span>Live · mai 2027</span></div>
      <div className={`${s.bord} ${s.bas}`} aria-hidden>
        {titre.split(" ").length > 1
          ? titre.split(" ").slice(0, 3).map((m, k) => <Palettes key={m + k + i} texte={m} />)
          : <Palettes texte={titre} />}
      </div>

      <Link href="/" className={s.embleme} aria-label="Zenkai Anime Awards, accueil"><img src="/booster/img/embleme.png" alt="" /></Link>
      <Link href="/collection" className={s.bulletin} aria-label="Mon bulletin"><CompteurCollection /></Link>

      <h1 className={s.titreCache}>Zenkai Anime Awards 2027</h1>
      <div className={s.bandeau}>
        <p className={s.enLecture}><i className="p-air" aria-hidden />En lecture</p>
        <p className={s.info} aria-live="polite"><b className="p-aff">{titre}</b><span>{artiste}{anime && ` · ${anime}`}</span></p>
        <div className={s.boutons}>
          <button type="button" className="p-btn" onClick={() => setSon((v) => !v)} aria-pressed={son}>{son ? "Couper le son" : "Activer le son"}</button>
          <div className={s.zap} role="group" aria-label="Zapper">
            <button type="button" className="p-btn" onClick={() => zapper(-1)} aria-label="Opening précédent">←</button>
            <button type="button" className="p-btn" onClick={() => zapper(1)} aria-label="Opening suivant">→</button>
          </div>
          <Link href="/categories/opening" className="p-btn" data-plein>Voir les {OPENINGS.length} nominés</Link>
        </div>
      </div>
    </section>
  );
}
