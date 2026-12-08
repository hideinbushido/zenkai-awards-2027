"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORIES, type Famille } from "@/data/edition";
import { FAMILLES, imageBooster, nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import s from "./Categories.module.css";

// Les 25 catégories.
// Ordinateur : un sommaire d'affiche, famille par famille ; au survol, l'image de la catégorie suit le curseur.
// Téléphone : on choisit une famille, puis on fait glisser un jeu de cartes à l'horizontale (la page, elle, défile en vertical).
function visuel(id: string, famille: Famille) {
  const n = nominesDe(id)?.[0];
  if (!n) return { src: imageBooster(famille), carte: false };
  const c = carteNomine(id, n.id, n.img);
  return { src: c.vraie ? c.carte : n.img, carte: c.vraie };
}

export default function Categories() {
  const [famille, setFamille] = useState<Famille>("series");
  const [survol, setSurvol] = useState<string | null>(null);
  const apercu = useRef<HTMLDivElement>(null);
  const bouger = (e: React.PointerEvent) => {
    const el = apercu.current;
    if (el) el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  };
  const courant = survol ? CATEGORIES.find((c) => c.id === survol) : null;
  const v = courant ? visuel(courant.id, courant.famille) : null;

  return (
    <section className={s.section} data-segment="Les catégories" aria-labelledby="cat-titre">
      <header className={s.tete}>
        <p className="v2-etiquette" data-app>Le bulletin 2027</p>
        <h2 id="cat-titre" className="v2-affiche" data-app="voile">Vingt-cinq<br /><span className="v2-voix">façons de</span> trancher</h2>
        <p className={s.intro} data-app>Chaque catégorie est un booster. Tu l&apos;ouvres, tu découvres les nominés, tu gardes une carte : c&apos;est ton vote.</p>
      </header>

      {/* Ordinateur */}
      <div className={s.sommaire} onPointerMove={bouger} onPointerLeave={() => setSurvol(null)}>
        {FAMILLES.map((f) => (
          <div key={f.id} className={s.famille}>
            <p className={s.nomFamille}><span className="v2-etiquette">{f.nom}</span><span className={s.texteFamille}>{f.texte}</span></p>
            <ul>
              {CATEGORIES.filter((c) => c.famille === f.id).map((c) => {
                const n = nominesDe(c.id)?.length ?? 0;
                return (
                  <li key={c.id}>
                    <Link href={`/categories/${c.id}`} className={s.ligne} onPointerEnter={() => setSurvol(c.id)} onFocus={() => setSurvol(c.id)} onBlur={() => setSurvol(null)} data-actif={survol === c.id || undefined} aria-label={`${c.titre}, ${n ? `${n} nominés` : "nominés à venir"}`}>
                      <span className={s.titre}>{c.court}</span>
                      <sup className={s.meta}>{n || "bientôt"}</sup>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div ref={apercu} className={s.apercu} data-visible={!!v || undefined} aria-hidden>
          {v && <img key={courant!.id} src={v.src} alt="" data-carte={v.carte || undefined} />}
        </div>
      </div>

      {/* Téléphone */}
      <div className={s.mobile}>
        <div className={s.puces} role="tablist" aria-label="Familles de catégories">
          {FAMILLES.map((f) => (
            <button key={f.id} role="tab" aria-selected={famille === f.id} onClick={() => setFamille(f.id)}>{f.nom}</button>
          ))}
        </div>
        <ul className={s.jeu} key={famille}>
          {CATEGORIES.filter((c) => c.famille === famille).map((c, i) => {
            const vv = visuel(c.id, c.famille);
            const n = nominesDe(c.id)?.length ?? 0;
            return (
              <li key={c.id} style={{ "--i": i } as React.CSSProperties}>
                <Link href={`/categories/${c.id}`} className={s.tuile}>
                  <img src={vv.src} alt="" loading="lazy" data-carte={vv.carte || undefined} />
                  <span className={s.tuileTexte}><strong>{c.court}</strong><small>{n ? `${n} nominés` : "Nominés à venir"}</small></span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/categories" className="v2-lien">Toutes les catégories</Link>
      </div>
    </section>
  );
}
