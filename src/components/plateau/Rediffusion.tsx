import Link from "next/link";
import { ANIME_DE_L_ANNEE } from "@/data/palmares2026";
import s from "./Rediffusion.module.css";

// Rediffusion : le tenant du titre, comme un extrait d'archive repassé à l'antenne.
export default function Rediffusion() {
  const { winner, presenter } = ANIME_DE_L_ANNEE;
  return (
    <section className={s.section} data-segment="Rediffusion" aria-labelledby="rediff-titre">
      <figure className={s.archive} data-app>
        <img src={winner.img} alt={winner.name} loading="lazy" />
        <span className={s.rec}><i className="p-air" aria-hidden />Rediff · mai 2026</span>
        <span className={s.lignes} aria-hidden />
      </figure>
      <div className={s.texte}>
        <p className="p-etq" data-app>Tenant du titre · grand prix 2026</p>
        <h2 id="rediff-titre" className={`p-aff ${s.nom}`} data-app="voile">{winner.name}</h2>
        <p className="p-txt" data-app>{winner.sub}, élu animé de l&apos;année par la communauté. {winner.credit}, annoncé en direct par {presenter.name}.</p>
        <p className={`p-aff ${s.question}`} data-app>Qui lui succède en mai ?</p>
        <div className={s.actions} data-app>
          <Link href="/palmares" className="p-btn">Revoir le palmarès 2026</Link>
        </div>
      </div>
    </section>
  );
}
