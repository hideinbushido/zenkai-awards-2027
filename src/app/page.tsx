import Coutures from "@/components/Coutures";
import Conducteur from "@/components/v2/Conducteur";
import Cadre from "@/components/plateau/Cadre";
import Regie from "@/components/plateau/Regie";
import Rediffusion from "@/components/plateau/Rediffusion";
import Principe from "@/components/v2/accueil/Principe";
import Categories from "@/components/v2/accueil/Categories";
import Boosters from "@/components/v2/accueil/Boosters";
import Antenne from "@/components/v2/accueil/Antenne";

// Accueil « Plateau » : le site est le plateau de la cérémonie en direct.
// Le cadre (l'opening encadré de lettres géantes), le prompteur, le programme des 25 catégories,
// la régie (le moment fort), la loge des boosters, la rediffusion du tenant du titre, puis l'antenne.
// Le conducteur de régie suit la lecture en bas de l'écran (pastille « EN DIRECT » sur téléphone).
export default function Accueil() {
  return (
    <div data-accueil data-v2>
      <span data-segment="Le cadre" style={{ display: "block", height: 0 }} aria-hidden />
      <Cadre />
      <Principe />
      <Categories />
      <Regie />
      <Boosters />
      <Rediffusion />
      <Antenne />
      <Coutures />
      <Conducteur />
    </div>
  );
}
