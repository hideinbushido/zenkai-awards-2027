"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, type Famille } from "@/data/edition";
import { FAMILLES, imageBooster, nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import { useCollection } from "@/lib/collection";
import s from "./SpectreFamilles.module.css";

// PAGE CATÉGORIES — le spectre en entier, famille par famille.
// Chaque famille est un morceau du spectre ; chaque catégorie une bande, teintée à sa place dans les 25.
// Survol (ou premier appui) : la bande s'ouvre avec la carte du premier nominé, le nombre de nominés et ton vote.
// Second appui : on entre dans la catégorie. Téléphone : chaque famille est un rail horizontal.
function visuel(id: string, famille: Famille) {
  const n = nominesDe(id)?.[0];
  if (!n) return imageBooster(famille);
  const c = carteNomine(id, n.id, n.img);
  return c.vraie ? c.carte : n.img;
}
const TOTAL = CATEGORIES.length;
const teinte = (id: string) => Math.round((CATEGORIES.findIndex((c) => c.id === id) * 330) / TOTAL);

function Famille({ id, nom, texte }: { id: Famille; nom: string; texte: string }) {
  const cats = CATEGORIES.filter((c) => c.famille === id);
  const [actif, setActif] = useState(cats[0].id);
  const collection = useCollection();
  const rail = useRef<HTMLUListElement>(null);
  const votes = cats.filter((c) => collection[c.id]).length;

  useEffect(() => {
    const el = rail.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    const li = el.querySelector<HTMLElement>("[data-actif]");
    if (!li) return;
    const f = requestAnimationFrame(() => el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    return () => cancelAnimationFrame(f);
  }, [actif]);

  return (
    <section id={id} className={s.famille} aria-labelledby={`f-${id}`} style={{ "--h0": teinte(cats[0].id) } as React.CSSProperties}>
      <header className={s.tete}>
        <h2 id={`f-${id}`} className="p-aff p-refr">{nom}</h2>
        <p className="p-txt">{texte}</p>
        <p className={s.compte}>{cats.length} catégorie{cats.length > 1 ? "s" : ""} · {votes} votée{votes > 1 ? "s" : ""}</p>
      </header>
      <ul ref={rail} className={s.bandes} data-seule={cats.length === 1 || undefined}>
        {cats.map((c) => {
          const n = nominesDe(c.id) ?? [];
          const vote = collection[c.id] ? n.find((x) => x.id === collection[c.id])?.nom : undefined;
          const on = actif === c.id;
          return (
            <li key={c.id} className={s.bande} data-actif={on || undefined} data-vote={vote ? true : undefined} style={{ "--h": teinte(c.id) } as React.CSSProperties}>
              <Link
                href={`/categories/${c.id}`}
                aria-label={`${c.titre}, ${n.length ? `${n.length} nominés` : "nominés à venir"}${vote ? `, ton vote : ${vote}` : ""}`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActif(c.id); }}
                onFocus={() => setActif(c.id)}
                onClick={(e) => { if (!on) { e.preventDefault(); setActif(c.id); } }}
              >
                <span className={s.nom}>{on ? c.titre : c.court}</span>
                {on && (
                  <span className={s.detail}>
                    <span className={s.info}>{n.length ? `${n.length} nominés` : "Nominés à venir"}</span>
                    <span className={s.vote}>{vote ? `Ton vote : ${vote}` : "Pas encore voté"}</span>
                    <span className={s.ouvrir}>Voir les nominés →</span>
                    <img className={s.carte} src={visuel(c.id, c.famille)} alt="" loading="lazy" />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function SpectreFamilles() {
  const collection = useCollection();
  const votes = CATEGORIES.filter((c) => collection[c.id]).length;
  return (
    <div className={s.page}>
      <header className={s.entete}>
        <p className="p-etq"><i className="p-air" aria-hidden />{TOTAL} catégories · {FAMILLES.length} familles</p>
        <h1 className="p-aff">Les 25 <span className="p-holo">trophées</span></h1>
        <p className="p-txt">Chaque catégorie est un booster. Tu l&apos;ouvres, tu découvres les nominés, tu gardes une carte : c&apos;est ton vote. L&apos;animé de l&apos;année se garde pour la fin.</p>
        <nav className={s.familles} aria-label="Familles">
          {FAMILLES.map((f) => {
            const n = CATEGORIES.filter((c) => c.famille === f.id).length;
            return <a key={f.id} href={`#${f.id}`} className={`${s.puce} p-feuille`} style={{ "--hx": `${teinte(CATEGORIES.find((c) => c.famille === f.id)!.id) * 2}px` } as React.CSSProperties}>{f.nom}<small>{n}</small></a>;
          })}
          <Link href="/collection" className={s.bulletin}>Mon bulletin · {votes} sur {TOTAL}</Link>
        </nav>
      </header>
      {FAMILLES.map((f) => <Famille key={f.id} id={f.id} nom={f.nom} texte={f.texte} />)}
    </div>
  );
}
