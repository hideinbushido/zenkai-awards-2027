import Image from "next/image";
import Link from "next/link";
import Compte from "../Compte";
import CompteurCollection from "../CompteurCollection";
import NavAuto from "../NavAuto";
import LiensActifs from "./LiensActifs";
import s from "./Barre.module.css";

// Barre du haut. Ordinateur : marque, rubriques, compte et bulletin.
// Téléphone : marque et compte seulement ; la navigation vit dans la barre du bas (BarreMobile).
export const RUBRIQUES = [
  { href: "/categories", nom: "Catégories" },
  { href: "/booster", nom: "Booster" },
  { href: "/cartes", nom: "Collection" },
  { href: "/palmares", nom: "Palmarès" },
  { href: "/a-propos", nom: "L'édition" },
  { href: "/faq", nom: "FAQ" },
];

export default function Barre() {
  return (
    <header className={s.barre} data-nav>
      <NavAuto />
      <Link href="/" className={s.marque} aria-label="Zenkai Anime Awards, accueil">
        <Image src="/visuels/logo-zenkai-complet.png" alt="" width={568} height={139} className={s.logo} priority />
      </Link>
      <nav aria-label="Navigation principale" className={s.rubriques}>
        <LiensActifs liens={RUBRIQUES} classe={s.rubrique} />
      </nav>
      <div className={s.droite}>
        <div className={s.compte}><Compte /></div>
        <Link href="/collection" className={s.bulletin}>
          <span className={s.libelle}>Mon bulletin</span>
          <CompteurCollection className={s.compteur} />
        </Link>
      </div>
    </header>
  );
}
