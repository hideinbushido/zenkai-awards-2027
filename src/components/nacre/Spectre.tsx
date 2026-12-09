"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, type Famille } from "@/data/edition";
import { FAMILLES, imageBooster, nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import s from "./Spectre.module.css";

// LE SPECTRE — les 25 trophées.
// Chaque catégorie est une bande de couleur du spectre. Celle qu'on survole (ou qu'on touche) s'élargit
// et montre son nom, sa famille, ses nominés et la carte du premier nominé. Un second appui ouvre la catégorie.
// Téléphone : le spectre glisse à l'horizontale, la page continue de défiler en vertical.
function visuel(id: string, famille: Famille) {
  const n = nominesDe(id)?.[0];
  if (!n) return imageBooster(famille);
  const c = carteNomine(id, n.id, n.img);
  return c.vraie ? c.carte : n.img;
}
const NOM_FAMILLE = Object.fromEntries(FAMILLES.map((f) => [f.id, f.nom]));

export default function Spectre() {
  const [actif, setActif] = useState("opening");
  const total = CATEGORIES.length;
  const rail = useRef<HTMLUListElement>(null);

  // téléphone : la bande active vient au centre du rail
  useEffect(() => {
    const el = rail.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    const li = el.querySelector<HTMLElement>("[data-actif]");
    if (!li) return;
    const f = requestAnimationFrame(() => el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    return () => cancelAnimationFrame(f);
  }, [actif]);

  return (
    <section className={s.section} aria-labelledby="spectre-titre">
      <header className={s.tete}>
        <p className="p-etq" data-app><i className="p-air" aria-hidden />Le spectre · {total} catégories</p>
        <h2 id="spectre-titre" className="p-aff" data-app="voile">25 trophées, <span className="p-holo">un spectre</span></h2>
        <p className={`p-txt ${s.intro}`} data-app>Chaque catégorie est un booster. Tu l&apos;ouvres, tu découvres les nominés, tu gardes une carte : c&apos;est ton vote.</p>
      </header>

      <ul ref={rail} className={s.bandes} onPointerLeave={(e) => { if (e.pointerType === "mouse") setActif("opening"); }}>
        {CATEGORIES.map((c, i) => {
          const n = nominesDe(c.id)?.length ?? 0;
          const on = actif === c.id;
          return (
            <li key={c.id} className={s.bande} data-actif={on || undefined} style={{ "--h": Math.round((i * 330) / total) } as React.CSSProperties}>
              <Link
                href={`/categories/${c.id}`}
                aria-label={`${c.titre}, ${n ? `${n} nominés` : "nominés à venir"}`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActif(c.id); }}
                onFocus={() => setActif(c.id)}
                onClick={(e) => { if (!on) { e.preventDefault(); setActif(c.id); } }}
              >
                <span className={s.nom}>{c.court}</span>
                {on && (
                  <span className={s.detail}>
                    <span className={s.famille}>{NOM_FAMILLE[c.famille]} · {n ? `${n} nominés` : "nominés à venir"}</span>
                    <span className={s.ouvrir}>Ouvrir le booster →</span>
                    <img className={s.carte} src={visuel(c.id, c.famille)} alt="" loading="lazy" />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href="/categories" className="v2-lien" data-app>Toutes les catégories</Link>
    </section>
  );
}
