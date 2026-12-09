import Link from "next/link";
import { ANIME_DE_L_ANNEE } from "@/data/palmares2026";
import s from "./Scelle.module.css";

// SOUS SCELLÉ — le tenant du titre, sa carte rangée dans un boîtier de collectionneur avec son étiquette holo.
// Les Zenkai 2026 ont récompensé les animés de 2025 : My Hero Academia est l'animé de l'année 2025.
export default function Scelle() {
  const { winner, presenter } = ANIME_DE_L_ANNEE;
  return (
    <section className={s.section} aria-labelledby="scelle-titre">
      <figure className={s.boitier} data-app>
        <figcaption className={`${s.etiquette} p-feuille`}>
          <b>{winner.name}</b>
          <span>Animé de l&apos;année 2025<br />Zenkai Awards 2026</span>
        </figcaption>
        <img src={winner.img} alt={`${winner.name}, ${winner.sub}`} loading="lazy" width={640} height={1138} />
        <span className={s.reflet} aria-hidden />
      </figure>
      <div className={s.texte}>
        <p className="p-etq" data-app><i className="p-air" aria-hidden />Tenant du titre · sous scellé</p>
        <h2 id="scelle-titre" className="p-aff" data-app="voile">Qui lui succède <span className="p-holo">en 2027&nbsp;?</span></h2>
        <p className="p-txt" data-app>{winner.name}{winner.sub && `, ${winner.sub.toLowerCase()}`}, élu animé de l&apos;année 2025 par la communauté lors des Zenkai Anime Awards 2026. {winner.credit}, annoncé en live par {presenter.name}. Sa carte reste scellée jusqu&apos;à la prochaine remise.</p>
        <div className={s.actions} data-app>
          <Link href="/palmares" className="p-btn">Revoir le palmarès 2026</Link>
        </div>
      </div>
    </section>
  );
}
