"use client";
import { useEffect, useRef, useState } from "react";
import s from "./Conducteur.module.css";

// Le conducteur de régie : l'accueil se lit comme une émission en direct.
// Les sections marquées data-segment="Nom" deviennent les segments du conducteur ; le défilement est la tête de lecture.
// Un segment dépassé reste tamponné. Ordinateur : rail en bas de l'écran, cliquable. Téléphone : pastille « EN DIRECT » en haut.
const DUREE_EMISSION = 2 * 3600; // timecode affiché de 00:00:00 à 02:00:00 (le live dure une soirée)

type Seg = { nom: string; el: HTMLElement; debut: number; fin: number };

const tc = (sec: number) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = Math.floor(sec % 60);
  return [h, m, x].map((n) => String(n).padStart(2, "0")).join(":");
};

export default function Conducteur() {
  const [segs, setSegs] = useState<{ nom: string; debut: number; fin: number }[]>([]);
  const [p, setP] = useState(0);
  const [visible, setVisible] = useState(false);
  const liste = useRef<Seg[]>([]);
  const vu = useRef<Set<number>>(new Set());
  const [, forcer] = useState(0);

  useEffect(() => {
    const mesurer = () => {
      const els = [...document.querySelectorAll<HTMLElement>("[data-segment]")];
      const total = document.documentElement.scrollHeight - innerHeight;
      liste.current = els.map((el, i) => {
        const debut = Math.max(0, el.getBoundingClientRect().top + scrollY);
        const suivant = els[i + 1];
        const fin = suivant ? suivant.getBoundingClientRect().top + scrollY : total + innerHeight;
        return { nom: el.dataset.segment || "", el, debut: debut / Math.max(1, total), fin: Math.min(1, fin / Math.max(1, total)) };
      });
      setSegs(liste.current.map(({ nom, debut, fin }) => ({ nom, debut, fin })));
    };
    let raf = 0;
    const tick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const total = document.documentElement.scrollHeight - innerHeight;
        const q = Math.min(1, Math.max(0, scrollY / Math.max(1, total)));
        setP(q);
        const premier = liste.current[1];
        setVisible(!!premier && scrollY + innerHeight * 0.6 > premier.debut * total);
        let change = false;
        liste.current.forEach((sg, i) => { if (q >= sg.fin - 0.002 && !vu.current.has(i)) { vu.current.add(i); change = true; } });
        if (change) forcer((n) => n + 1);
      });
    };
    mesurer(); tick();
    const ro = new ResizeObserver(() => { mesurer(); tick(); });
    ro.observe(document.body);
    addEventListener("scroll", tick, { passive: true });
    return () => { ro.disconnect(); removeEventListener("scroll", tick); cancelAnimationFrame(raf); };
  }, []);

  const courant = segs.findIndex((sg) => p >= sg.debut && p < sg.fin);
  const aller = (i: number) => {
    const el = liste.current[i]?.el;
    if (!el) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };
  if (!segs.length) return null;
  return (
    <>
      <nav className={s.rail} data-visible={visible || undefined} aria-label="Conducteur de l'émission">
        <span className={s.direct}><i aria-hidden />EN DIRECT</span>
        <span className={s.tc} aria-hidden>{tc(p * DUREE_EMISSION)}</span>
        <ol className={s.piste}>
          {segs.map((sg, i) => {
            const local = Math.min(1, Math.max(0, (p - sg.debut) / Math.max(0.0001, sg.fin - sg.debut)));
            return (
              <li key={sg.nom}>
                <button type="button" onClick={() => aller(i)} aria-current={i === courant ? "step" : undefined} data-passe={vu.current.has(i) || undefined}>
                  <span className={s.repere} aria-hidden />{sg.nom}
                </button>
                <span className={s.jauge} aria-hidden><span style={{ transform: `scaleX(${local})` }} /></span>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className={s.pastille} data-visible={visible || undefined} aria-hidden>
        <span className={s.direct}><i />EN DIRECT</span>
        <span className={s.seg}>{segs[courant]?.nom}</span>
        <span className={s.ligne} style={{ transform: `scaleX(${p})` }} />
      </div>
    </>
  );
}
