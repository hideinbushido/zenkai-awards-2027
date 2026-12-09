import Link from "next/link";
import { EDITION } from "@/data/edition";
import s from "./Fin.module.css";

// Le générique de fin : fixé sous la page, découvert quand elle remonte.
const COLONNES = [
  { titre: "Le site", liens: [["/categories", "Catégories"], ["/booster", "Booster"], ["/cartes", "Collection"], ["/collection", "Mon bulletin"]] },
  { titre: "L'édition", liens: [["/palmares", "Palmarès 2026"], ["/equipe", "L'équipe"], ["/archives", "Archives"], ["/a-propos", "L'édition 2027"]] },
  { titre: "Aide", liens: [["/faq", "FAQ et règlement"], ["/missions", "Missions"], ["/amis", "Mes amis"], ["/connexion", "Mon compte"]] },
];

export default function Fin() {
  return (
    <footer className={s.fin}>
      <div className={s.haut}>
        <p className={s.rdv}>À très vite</p>
        <nav className={s.colonnes} aria-label="Pied de page">
          {COLONNES.map((c) => (
            <div key={c.titre}>
              <p className={s.titre}>{c.titre}</p>
              {c.liens.map(([href, nom]) => <Link key={href} href={href}>{nom}</Link>)}
            </div>
          ))}
          <div>
            <p className={s.titre}>Le live</p>
            <a href={EDITION.tiktok} target="_blank" rel="noopener">TikTok @ricokouame</a>
            <span>{EDITION.votes} · votes</span>
            <span>{EDITION.live} · live</span>
          </div>
        </nav>
      </div>
      <p className={`${s.geant} p-holo`} aria-hidden="true">Zenkai</p>
    </footer>
  );
}
