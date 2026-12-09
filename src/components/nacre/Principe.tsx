"use client";
import { useRef } from "react";
import { EDITION } from "@/data/edition";
import { gsap, reduit, useGSAP } from "@/lib/gsap";
import s from "./Principe.module.css";

// Le principe : la phrase s'allume mot après mot sous la main du lecteur (lié au défilement),
// les mots forts sont réfractés, puis la fiche de l'édition se pose en bas, en plaques blanches.
const PHRASE = "Pas de jury. Pas d'algorithme. Vingt-cinq boosters, une carte par fan, et un seul live pour tout révéler.";
const FORTS = new Set(["jury.", "d'algorithme.", "Vingt-cinq", "boosters,", "live"]);

const FICHE = [
  { t: "25", l: "catégories, de l'action à l'animé de l'année" },
  { t: "2026", l: "les animés diffusés de janvier à décembre" },
  { t: EDITION.votes, l: "les votes, booster après booster" },
  { t: EDITION.live, l: "le live sur TikTok, @ricokouame" },
];

export default function Principe() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduit()) return;
    const mots = gsap.utils.toArray<HTMLElement>(`.${s.mot}`, ref.current);
    gsap.fromTo(mots, { opacity: 0.12 }, {
      opacity: 1, ease: "none", stagger: 0.08,
      scrollTrigger: { trigger: `.${s.phrase}`, start: "top 78%", end: "bottom 42%", scrub: 0.4 },
    });
  }, { scope: ref });
  return (
    <section ref={ref} className={s.section} aria-labelledby="principe-titre">
      <p className="p-etq" data-app><i className="p-air" aria-hidden />Le principe · deuxième édition</p>
      <h2 id="principe-titre" className={`p-aff ${s.phrase}`}>
        {PHRASE.split(" ").map((m, i) => (
          <span key={i} className={`${s.mot}${FORTS.has(m) ? " p-refr" : ""}`}>{m} </span>
        ))}
      </h2>
      <ul className={s.fiche}>
        {FICHE.map((f, i) => (
          <li key={f.l} data-app style={{ "--i": i } as React.CSSProperties}>
            <strong>{f.t}</strong><span>{f.l}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
