"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { JETON } from "@/lib/jetons";
import s from "./Boosters.module.css";

// Les boosters, en éventail sur le comptoir.
// Ordinateur : le paquet sous le curseur sort de l'éventail et suit la main (inclinaison 3D, reflet qui glisse).
// Téléphone : on fait glisser les paquets ; celui du centre se redresse et s'allume.
const PACKS = [
  { id: "bleach", nom: "Bleach" },
  { id: "black-clover", nom: "Black Clover" },
  { id: "fire-force", nom: "Fire Force" },
  { id: "multi", nom: "Toutes les séries" },
  { id: "hells-paradise", nom: "Hell's Paradise" },
  { id: "marriagetoxin", nom: "Marriagetoxin" },
];

export default function Boosters() {
  const [actif, setActif] = useState<number | null>(null);
  const [centre, setCentre] = useState(3);
  const rail = useRef<HTMLUListElement>(null);
  const mil = (PACKS.length - 1) / 2;

  const incliner = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 16).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 20).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
  };
  const lacher = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--rx"); e.currentTarget.style.removeProperty("--ry");
    setActif(null);
  };

  // Téléphone : le paquet le plus proche du centre du rail est mis en avant
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const lire = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0, d = Infinity;
        [...el.children].forEach((c, i) => {
          const h = c as HTMLElement, m = h.offsetLeft + h.offsetWidth / 2;
          if (Math.abs(m - mid) < d) { d = Math.abs(m - mid); best = i; }
        });
        setCentre(best);
      });
    };
    // départ sur le paquet du milieu
    const li = el.children[3] as HTMLElement | undefined;
    if (li && getComputedStyle(el).overflowX !== "visible") el.scrollLeft = li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2;
    lire();
    el.addEventListener("scroll", lire, { passive: true });
    return () => { el.removeEventListener("scroll", lire); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className={s.section} data-segment="Les boosters" aria-labelledby="boosters-titre">
      <video className={s.fond} src="/booster/bg/zenkai_1.mp4" poster="/booster/bg/zenkai_1.jpg" autoPlay muted loop playsInline preload="none" aria-hidden />
      <div className={s.tete}>
        <p className="v2-etiquette" data-app>Holo boosters · édition 2027</p>
        <h2 id="boosters-titre" className="v2-affiche" data-app="voile">Un booster<br /><span className="v2-holo">par jour</span></h2>
      </div>
      <ul ref={rail} className={s.eventail} data-survol={actif !== null || undefined}>
        {PACKS.map((p, i) => (
          <li key={p.id} style={{ "--d": i - mil, "--i": i } as React.CSSProperties} data-actif={actif === i || undefined} data-centre={centre === i || undefined}>
            <Link href="/booster" className={s.paquet} aria-label={`Booster ${p.nom}`}
              onPointerEnter={() => setActif(i)} onPointerMove={incliner} onPointerLeave={lacher} onFocus={() => setActif(i)} onBlur={() => setActif(null)}>
              <img src={`/visuels/packs/${p.id}.webp`} alt="" width={692} height={1200} loading="lazy" decoding="async" draggable={false} />
              <span className={s.reflet} aria-hidden />
            </Link>
            <span className={s.legende}>{p.nom}</span>
          </li>
        ))}
      </ul>
      <div className={s.pied}>
        <p data-app>Dix cartes par booster, d&apos;Éclat à Zenkai. Le premier de la journée est offert, les suivants s&apos;ouvrent avec des {JETON.plusieurs} gagnés en missions.</p>
        <div className={s.actions} data-app style={{ "--i": 1 } as React.CSSProperties}>
          <Link href="/booster" className="v2-bouton">Ouvrir mon booster du jour</Link>
          <Link href="/missions" className="v2-lien">Gagner des {JETON.plusieurs}</Link>
        </div>
      </div>
    </section>
  );
}
