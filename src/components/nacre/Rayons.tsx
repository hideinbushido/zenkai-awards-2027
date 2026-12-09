"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import { NOMINES_2027 } from "@/data/nomines2027";
import { RAYONS_ACTION } from "@/data/rayons";
import s from "./Rayons.module.css";

// LES RAYONS — le moment fort de l'accueil.
// Les nominés « Meilleur animé d'action » sont des rayons éteints, en noir et blanc, teintés de leur couleur du spectre.
// On touche un rayon : il s'allume, s'élargit et son extrait démarre. Tant que personne n'a touché, les rayons s'allument à tour de rôle.
export default function Rayons() {
  const video = useRef<HTMLVideoElement>(null);
  const racine = useRef<HTMLElement>(null);
  const [k, setK] = useState(0);
  const [tel, setTel] = useState(false);
  const [visible, setVisible] = useState(false);
  const [touche, setTouche] = useState(false);
  const tous = nominesDe("action") ?? [];
  const rayons = RAYONS_ACTION.map((r) => {
    const n = tous.find((x) => x.id === r.nomine)!;
    return { ...n, carte: carteNomine("action", n.id, n.img).carte, ...r };
  });
  const c = rayons[k];

  useEffect(() => { const f = requestAnimationFrame(() => setTel(innerWidth < 760)); return () => cancelAnimationFrame(f); }, []);
  useEffect(() => {
    const el = racine.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);

  const allumer = (i: number, parUtilisateur = true) => {
    if (parUtilisateur) setTouche(true);
    setK((i + rayons.length) % rayons.length);
  };

  useEffect(() => {
    if (!visible || touche || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => allumer(k + 1, false), 9000);
    return () => clearTimeout(t);
  }, [visible, touche, k]); // eslint-disable-line react-hooks/exhaustive-deps

  // l'extrait ne joue que quand les rayons sont à l'écran
  useEffect(() => {
    const v = video.current; if (!v) return;
    if (!visible) { v.pause(); return; }
    const go = () => { try { if (Math.abs(v.currentTime - c.depart) > 20) v.currentTime = c.depart; } catch {} v.play().catch(() => {}); };
    if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
    return () => v.removeEventListener("loadedmetadata", go);
  }, [k, visible, c.depart]);

  const src = tel ? c.video.replace("/openings/720/", "/openings/vertical/") : c.video;
  const titreOp = NOMINES_2027.opening.find((o) => c.video.includes(o.id))?.nom;

  return (
    <section ref={racine} className={s.section} aria-labelledby="rayons-titre">
      <header className={s.tete}>
        <div>
          <p className="p-etq"><i className="p-air" aria-hidden />Meilleur animé d&apos;action · les nominés</p>
          <h2 id="rayons-titre" className={`p-aff ${s.titre}`}>Allume un <span className="p-holo">rayon</span></h2>
        </div>
        <p className={`p-txt ${s.consigne}`}>Touche un rayon : il s&apos;allume et l&apos;extrait du nominé démarre.</p>
      </header>

      <ol className={s.rayons} aria-label="Les nominés">
        {rayons.map((x, i) => {
          const on = i === k;
          return (
            <li key={x.id} className={s.rayon} data-actif={on || undefined} style={{ "--h": [340, 30, 55, 150, 200, 255, 290][i % 7] } as React.CSSProperties}>
              <button type="button" onClick={() => allumer(i)} aria-pressed={on} aria-label={`${x.nom}, ${x.detail}`}>
                <img src={x.carte} alt="" loading="lazy" />
                {on && <video ref={video} key={src} className={s.flux} src={src} poster={x.img} muted playsInline loop preload="metadata" aria-hidden />}
                <span className={s.nom}>{x.nom}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={s.pied}>
        <p className={s.info} aria-live="polite">
          <b>{c.nom}</b>
          <span>{c.detail}{titreOp && ` · extrait : opening ${titreOp}`}</span>
        </p>
        <Link href="/categories/action" className="p-btn" data-plein>Voir les {tous.length} nominés</Link>
      </div>
    </section>
  );
}
