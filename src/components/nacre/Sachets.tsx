"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { JETON } from "@/lib/jetons";
import s from "./Sachets.module.css";

// LES SACHETS — un booster par jour.
// Des sachets en feuille métallisée froissée (argent, rose, or), sertis en haut et en bas,
// avec un panneau nacré holo au centre, rangés en arc. Ordinateur : celui sous la souris se soulève, s'incline
// et sa feuille holo suit la main. Téléphone : on fait glisser les sachets ; celui du centre se redresse.
// Trois finitions de feuille, reprises de la référence de Rico : argent (Archive), rose (Éclat), or (Édition or).
const FINITIONS = { argent: "Archive", rose: "Éclat", or: "Édition or" } as const;
const PACKS: { id: string; nom: string; finition: keyof typeof FINITIONS }[] = [
  { id: "bleach", nom: "Bleach", finition: "argent" },
  { id: "black-clover", nom: "Black Clover", finition: "rose" },
  { id: "fire-force", nom: "Fire Force", finition: "or" },
  { id: "multi", nom: "Toutes les séries", finition: "argent" },
  { id: "hells-paradise", nom: "Hell's Paradise", finition: "rose" },
  { id: "marriagetoxin", nom: "Marriagetoxin", finition: "or" },
];

export default function Sachets() {
  const [centre, setCentre] = useState(3);
  const rail = useRef<HTMLUListElement>(null);
  const mil = (PACKS.length - 1) / 2;

  const incliner = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
    el.style.setProperty("--hx", `${(x * 500).toFixed(0)}px`);
  };
  const lacher = (e: React.PointerEvent<HTMLElement>) => {
    ["--rx", "--ry", "--hx"].forEach((v) => e.currentTarget.style.removeProperty(v));
  };

  // téléphone : le sachet le plus proche du centre du rail est mis en avant
  useEffect(() => {
    const el = rail.current;
    if (!el || getComputedStyle(el).overflowX === "visible") return;
    let raf = 0;
    const lire = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const m = el.scrollLeft + el.clientWidth / 2;
        let best = 0, d = Infinity;
        [...el.children].forEach((c, i) => {
          const h = c as HTMLElement, x = h.offsetLeft + h.offsetWidth / 2;
          if (Math.abs(x - m) < d) { d = Math.abs(x - m); best = i; }
        });
        setCentre(best);
      });
    };
    const li = el.children[3] as HTMLElement | undefined;
    if (li) el.scrollLeft = li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2;
    lire();
    el.addEventListener("scroll", lire, { passive: true });
    return () => { el.removeEventListener("scroll", lire); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className={s.section} aria-labelledby="sachets-titre">
      <div className={s.tete}>
        <p className="p-etq" data-app><i className="p-air" aria-hidden />Les boosters holo</p>
        <h2 id="sachets-titre" className="p-aff" data-app="voile">Un booster <span className="p-holo">par jour</span></h2>
      </div>
      <ul ref={rail} className={s.rail}>
        {PACKS.map((p, i) => (
          <li key={p.id} style={{ "--d": i - mil, "--i": i } as React.CSSProperties} data-centre={centre === i || undefined}>
            <Link href="/booster" className={s.sachet} data-finition={p.finition} aria-label={`Booster ${p.nom}, finition ${FINITIONS[p.finition]}`} onPointerMove={incliner} onPointerLeave={lacher}>
              <span className={s.reflet} aria-hidden />
              <span className={`${s.panneau} p-feuille`}>
                <span className={s.marque}><img src="/booster/img/embleme.png" alt="" /><b className="p-refr">Zenkai</b></span>
                <span className={s.sous}>Anime Awards 2027</span>
                <span className={s.fenetre}><img src={`/visuels/paquets/${p.id}.webp`} alt="" width={640} height={644} loading="lazy" decoding="async" draggable={false} /></span>
                <b className={`${s.nom} p-refr`}>{p.nom}</b>
                <span className={s.pastille}><span>{FINITIONS[p.finition]}</span></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={s.pied}>
        <p className="p-txt" data-app>Dix cartes par booster, d&apos;Éclat à Zenkai. Le premier de la journée est offert, les suivants s&apos;ouvrent avec des {JETON.plusieurs} gagnés en missions.</p>
        <div className={s.actions} data-app style={{ "--i": 1 } as React.CSSProperties}>
          <Link href="/booster" className="p-btn" data-plein>Ouvrir mon booster du jour</Link>
          <Link href="/missions" className="p-btn">Gagner des {JETON.plusieurs}</Link>
        </div>
      </div>
    </section>
  );
}
