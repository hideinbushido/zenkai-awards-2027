"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, type Famille } from "@/data/edition";
import { FAMILLES, imageBooster, nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import { useCollection } from "@/lib/collection";
import s from "./Presentoirs.module.css";

// PAGE CATÉGORIES — les présentoirs de boosters.
// Chaque famille est une boîte en carton holo, comme une boîte de boosters en boutique ; chaque catégorie y est un sachet debout.
// On ne voit que le haut des sachets. Survol (ou premier appui) : le sachet sort de la boîte et montre son contenu.
// Second appui : on entre dans la catégorie. Une catégorie déjà votée a son sachet ouvert, et la carte gardée dépasse.
const FINITION: Record<Famille, string> = { series: "argent", personnages: "rose", musique: "or", technique: "bleu", "grand-prix": "or" };

function visuel(id: string, famille: Famille) {
  const n = nominesDe(id)?.[0];
  if (!n) return imageBooster(famille);
  const c = carteNomine(id, n.id, n.img);
  return c.vraie ? c.carte : n.img;
}

function Boite({ id, nom, texte }: { id: Famille; nom: string; texte: string }) {
  const cats = CATEGORIES.filter((c) => c.famille === id);
  const collection = useCollection();
  const [actif, setActif] = useState<string | null>(null);
  const dernier = useRef("mouse");
  const votes = cats.filter((c) => collection[c.id]).length;

  // téléphone : le sachet sorti vient au centre du rail
  useEffect(() => {
    const li = actif ? document.querySelector<HTMLElement>(`#${id} li[data-actif]`) : null;
    const el = li?.parentElement;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    if (li) el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2, behavior: "smooth" });
  }, [actif, id]);

  const parRang = Math.ceil(cats.length / Math.ceil(cats.length / 6));
  const rangs = cats.length > 6 ? [cats.slice(parRang), cats.slice(0, parRang)] : [cats];  // fond, puis devant

  const sachet = (c: (typeof cats)[number], i: number) => {
    const n = nominesDe(c.id) ?? [];
    const choix = collection[c.id];
    const garde = choix ? n.find((x) => x.id === choix) : undefined;
    const on = actif === c.id;
    return (
      <li key={c.id} data-actif={on || undefined} data-vote={garde ? true : undefined}>
        {garde && <img className={s.sortie} src={carteNomine(c.id, garde.id, garde.img).carte} alt="" loading="lazy" />}
        <Link
          href={`/categories/${c.id}`}
          className={s.sachet}
          aria-label={`${c.titre}, ${n.length ? `${n.length} nominés` : "nominés à venir"}${garde ? `, ton vote : ${garde.nom}` : ""}`}
          onPointerDown={(e) => { dernier.current = e.pointerType; }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setActif(c.id); }}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActif(c.id); }}
          onClick={(e) => { if (dernier.current !== "mouse" && !on) { e.preventDefault(); setActif(c.id); } }}
        >
          <span className={`${s.panneau} p-feuille`} style={{ "--hx": `${i * 70}px` } as React.CSSProperties}>
            <span className={s.marque}><img src="/booster/img/embleme.png" alt="" />Zenkai 2027</span>
            <b className={`${s.nom} p-refr`}>{c.court}</b>
            <span className={s.fenetre}><img src={visuel(c.id, c.famille)} alt="" loading="lazy" /></span>
            <span className={s.pastille}><span>{garde ? `Voté · ${garde.nom}` : n.length ? `${n.length} nominés` : "Bientôt"}</span></span>
          </span>
        </Link>
      </li>
    );
  };

  return (
    <section id={id} className={s.boite} data-finition={FINITION[id]} data-rangs={rangs.length} aria-labelledby={`b-${id}`}>
      <div className={s.caisse} onPointerLeave={(e) => { if (e.pointerType === "mouse") setActif(null); }}>
        {rangs.map((r, k) => (
          <ul key={k} className={s.rangee} data-fond={rangs.length > 1 && k === 0 ? true : undefined}>
            {r.map((c) => sachet(c, cats.indexOf(c)))}
          </ul>
        ))}
        <div className={`${s.facade} p-feuille`}>
          <div>
            <h2 id={`b-${id}`} className={`${s.impression} p-aff p-refr`}>{nom}</h2>
            <p className={s.texte}>{texte}</p>
          </div>
          <span className={s.mention}>{cats.length} booster{cats.length > 1 ? "s" : ""} · {votes} ouvert{votes > 1 ? "s" : ""}</span>
        </div>
      </div>
    </section>
  );
}

export default function Presentoirs() {
  const collection = useCollection();
  const votes = CATEGORIES.filter((c) => collection[c.id]).length;
  return (
    <div className={s.page}>
      <header className={s.entete}>
        <p className="p-etq"><i className="p-air" aria-hidden />{CATEGORIES.length} boosters · {FAMILLES.length} boîtes</p>
        <h1 className="p-aff">Choisis ton <span className="p-holo">booster</span></h1>
        <p className="p-txt">Chaque catégorie est un booster. Sors-le de sa boîte, découvre les nominés et garde une carte : c&apos;est ton vote. Le sachet reste ouvert, avec ta carte qui dépasse.</p>
        <nav className={s.sauts} aria-label="Boîtes">
          {FAMILLES.map((f) => <a key={f.id} href={`#${f.id}`}>{f.nom}</a>)}
          <Link href="/collection" className={s.bulletin}>Mon bulletin · {votes} sur {CATEGORIES.length}</Link>
        </nav>
      </header>
      {FAMILLES.map((f) => <Boite key={f.id} id={f.id} nom={f.nom} texte={f.texte} />)}
    </div>
  );
}
