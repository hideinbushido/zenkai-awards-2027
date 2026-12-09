import Link from "next/link";
import { EDITION } from "@/data/edition";
import s from "./RendezVous.module.css";

// Le rendez-vous : le calendrier réel de l'édition, puis une seule action.
const PROGRAMME = [
  { quand: "Maintenant", quoi: "Ouvre tes boosters, découvre les nominés et prépare ton bulletin.", maintenant: true },
  { quand: EDITION.votes, quoi: "Les votes ouvrent. Une carte gardée par catégorie, c'est ton vote." },
  { quand: EDITION.live, quoi: "Le live. Les vingt-cinq gagnants révélés sur TikTok, @ricokouame." },
];

export default function RendezVous() {
  return (
    <section className={s.section} aria-labelledby="rdv-titre">
            <p className="p-etq" data-app><i className="p-air" aria-hidden />Le calendrier</p>
      <ol className={s.programme}>
        {PROGRAMME.map((p, i) => (
          <li key={p.quand} data-app style={{ "--i": i } as React.CSSProperties} data-maintenant={p.maintenant || undefined}>
            <span className={s.quand}>{p.maintenant && <i className="p-air" aria-hidden />}{p.quand}</span>
            <span className={s.quoi}>{p.quoi}</span>
          </li>
        ))}
      </ol>
      <h2 id="rdv-titre" className={`p-aff p-refr ${s.titre}`} data-app="voile">Rendez-vous en mai</h2>
      <div className={s.actions} data-app>
        <Link href="/collection" className="p-btn" data-plein>Préparer mon bulletin</Link>
        <a href={EDITION.tiktok} className="p-btn" data-clair target="_blank" rel="noopener">Suivre @ricokouame sur TikTok</a>
      </div>
    </section>
  );
}
