import Link from "next/link";
import { EDITION } from "@/data/edition";
import s from "./Antenne.module.css";

// La fin de l'émission : le programme réel de l'édition, puis une seule action.
const PROGRAMME = [
  { quand: "Maintenant", quoi: "Ouvre tes boosters, découvre les nominés et prépare ton bulletin.", direct: true },
  { quand: EDITION.votes, quoi: "Les votes ouvrent. Une carte gardée par catégorie, c'est ton vote." },
  { quand: EDITION.live, quoi: "Le live. Les vingt-cinq gagnants révélés en direct sur TikTok, @ricokouame." },
];

export default function Antenne() {
  return (
    <section className={s.section} data-segment="Antenne" aria-labelledby="antenne-titre">
      <span className={s.halo} aria-hidden />
      <p className="p-etq" data-app><i className="p-air" aria-hidden />Le programme</p>
      <ol className={s.programme}>
        {PROGRAMME.map((p, i) => (
          <li key={p.quand} data-app style={{ "--i": i } as React.CSSProperties} data-direct={p.direct || undefined}>
            <span className={s.quand}>{p.direct && <i className="p-air" aria-hidden />}{p.quand}</span>
            <span className={s.quoi}>{p.quoi}</span>
          </li>
        ))}
      </ol>
      <h2 id="antenne-titre" className={`p-aff ${s.titre}`} data-app="voile">Rendez-vous en mai</h2>
      <div className={s.actions} data-app>
        <Link href="/collection" className="p-btn" data-plein>Préparer mon bulletin</Link>
        <a href={EDITION.tiktok} className="p-btn" target="_blank" rel="noopener">Suivre @ricokouame sur TikTok</a>
      </div>
    </section>
  );
}
