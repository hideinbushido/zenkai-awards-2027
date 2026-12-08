"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Compte from "../Compte";
import CompteurCollection from "../CompteurCollection";
import s from "./BarreMobile.module.css";

// Barre du bas, téléphone seulement : cinq places sous le pouce, une perle holo glisse sous l'onglet actif.
// « Plus » ouvre un tiroir qui monte du bas avec le reste du site.
const ONGLETS = [
  { href: "/categories", nom: "Catégories", icone: "grille" },
  { href: "/booster", nom: "Booster", icone: "booster" },
  { href: "/collection", nom: "Bulletin", icone: "embleme" },
  { href: "/cartes", nom: "Collection", icone: "cartes" },
] as const;

const PLUS = [
  { href: "/", nom: "Accueil" },
  { href: "/palmares", nom: "Palmarès 2026" },
  { href: "/a-propos", nom: "L'édition 2027" },
  { href: "/equipe", nom: "L'équipe" },
  { href: "/missions", nom: "Missions" },
  { href: "/amis", nom: "Mes amis" },
  { href: "/archives", nom: "Archives" },
  { href: "/faq", nom: "FAQ et règlement" },
];

function Icone({ nom }: { nom: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (nom === "grille") return <svg viewBox="0 0 24 24" aria-hidden><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" {...p} /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" {...p} /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" {...p} /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" {...p} /></svg>;
  if (nom === "booster") return <svg viewBox="0 0 24 24" aria-hidden><path d="M6 3.5h12l-1 3 1 3v11H6v-11l1-3z" {...p} /><path d="M6 9.5h12M9.5 14.5h5" {...p} /></svg>;
  if (nom === "cartes") return <svg viewBox="0 0 24 24" aria-hidden><rect x="8" y="3.5" width="11" height="15" rx="2" {...p} /><path d="M5.5 6.5v12.5a2 2 0 0 0 2 2h8.5" {...p} /></svg>;
  if (nom === "plus") return <svg viewBox="0 0 24 24" aria-hidden><circle cx="5.5" cy="12" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /><circle cx="18.5" cy="12" r="1.6" fill="currentColor" /></svg>;
  return <span className={s.embleme} aria-hidden />;
}

export default function BarreMobile() {
  const chemin = usePathname();
  const [tiroir, setTiroir] = useState(false);
  const actif = tiroir ? 4 : ONGLETS.findIndex((o) => chemin === o.href || chemin.startsWith(o.href + "/"));
  useEffect(() => { setTiroir(false); }, [chemin]);
  useEffect(() => {
    if (!tiroir) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setTiroir(false); };
    addEventListener("keydown", k);
    document.documentElement.toggleAttribute("data-tiroir", true);
    return () => { removeEventListener("keydown", k); document.documentElement.toggleAttribute("data-tiroir", false); };
  }, [tiroir]);
  return (
    <>
      <div className={s.voile} data-ouvert={tiroir || undefined} onClick={() => setTiroir(false)} aria-hidden />
      <div className={s.tiroir} data-ouvert={tiroir || undefined} role="dialog" aria-modal="true" aria-label="Plus" inert={!tiroir}>
        <span className={s.poignee} aria-hidden />
        <div className={s.compte}><Compte /></div>
        <nav className={s.plus} aria-label="Le reste du site">
          {PLUS.map((l, i) => <Link key={l.href} href={l.href} style={{ "--i": i } as React.CSSProperties} aria-current={chemin === l.href ? "page" : undefined}>{l.nom}</Link>)}
        </nav>
      </div>
      <nav className={s.barre} aria-label="Navigation" data-actif={actif} style={{ "--actif": actif } as React.CSSProperties}>
        <span className={s.perle} data-visible={actif >= 0 || undefined} aria-hidden />
        {ONGLETS.map((o, i) => (
          <Link key={o.href} href={o.href} className={s.onglet} data-centre={o.icone === "embleme" || undefined} aria-current={actif === i ? "page" : undefined}>
            <Icone nom={o.icone} />
            <span className={s.nom}>{o.nom}</span>
            {o.icone === "embleme" && <CompteurCollection className={s.compteur} />}
          </Link>
        ))}
        <button type="button" className={s.onglet} aria-expanded={tiroir} onClick={() => setTiroir((v) => !v)}>
          <Icone nom="plus" /><span className={s.nom}>Plus</span>
        </button>
      </nav>
    </>
  );
}
