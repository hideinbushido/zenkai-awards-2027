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
      <p className="v2-etiquette" data-app>Le programme</p>
      <ol className={s.programme}>
        {PROGRAMME.map((p, i) => (
          <li key={p.quand} data-app style={{ "--i": i } as React.CSSProperties} data-direct={p.direct || undefined}>
            <span className={s.quand}>{p.direct && <i aria-hidden />}{p.quand}</span>
            <span className={s.quoi}>{p.quoi}</span>
          </li>
        ))}
      </ol>
      <h2 id="antenne-titre" className={`v2-affiche ${s.titre}`} data-app="voile">Rendez-vous<br /><span className="v2-holo">en mai</span></h2>
      <div className={s.actions} data-app>
        <Link href="/collection" className="v2-bouton">Préparer mon bulletin</Link>
        <a href={EDITION.tiktok} className="v2-lien" target="_blank" rel="noopener">Suivre @ricokouame sur TikTok</a>
      </div>
    </section>
  );
}
