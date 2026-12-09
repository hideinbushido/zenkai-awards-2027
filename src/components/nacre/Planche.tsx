"use client";
import Link from "next/link";
import { CATEGORIES } from "@/data/edition";
import { nominesDe } from "@/data/boosters";
import { useCollection } from "@/lib/collection";
import s from "./Planche.module.css";

// LA PLANCHE — le bulletin du visiteur, en stickers.
// Chaque catégorie a son emplacement en pointillés. Quand on garde une carte (le vote), son sticker holo se colle,
// avec le nom du nominé choisi. Les données viennent de la collection réelle du visiteur (rien d'inventé).
const PENTES = [-3, 2, -1, 3, -2, 1, -4, 2];

export default function Planche() {
  const collection = useCollection();
  const colles = CATEGORIES.filter((c) => collection[c.id]).length;

  return (
    <section className={s.section} aria-labelledby="planche-titre">
      <div className={s.texte}>
        <p className="p-etq" data-app><i className="p-air" aria-hidden />Ton bulletin</p>
        <h2 id="planche-titre" className="p-aff" data-app="voile">Chaque vote, <span className="p-holo">un sticker</span></h2>
        <p className="p-txt" data-app>Ton bulletin est une planche. Quand tu gardes une carte dans une catégorie, son sticker holo se colle. Les emplacements en pointillés attendent ton choix.</p>
        <div className={s.actions} data-app>
          <Link href="/collection" className="p-btn" data-plein>Ouvrir mon bulletin</Link>
          <span className={s.compte}>{colles} sur {CATEGORIES.length} collés</span>
        </div>
      </div>
      <ul className={s.planche} aria-label={`Bulletin : ${colles} catégories votées sur ${CATEGORIES.length}`}>
        {CATEGORIES.map((c, i) => {
          const choix = collection[c.id];
          const nom = choix ? nominesDe(c.id)?.find((n) => n.id === choix)?.nom : undefined;
          return (
            <li key={c.id}>
              <Link href={`/categories/${c.id}`} className={choix ? `${s.sticker} p-feuille` : s.vide}
                style={{ "--r": `${choix ? PENTES[i % PENTES.length] : 0}deg`, "--hx": `${(i * 47) % 300}px` } as React.CSSProperties}>
                {c.court}{nom && <small>{nom}</small>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
