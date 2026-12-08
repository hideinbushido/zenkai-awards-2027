import OpeningStage from "@/components/OpeningStage";
import Tenant from "@/components/Tenant";
import Coutures from "@/components/Coutures";
import Conducteur from "@/components/v2/Conducteur";
import Principe from "@/components/v2/accueil/Principe";
import Categories from "@/components/v2/accueil/Categories";
import Revelation from "@/components/v2/accueil/Revelation";
import Boosters from "@/components/v2/accueil/Boosters";
import Antenne from "@/components/v2/accueil/Antenne";

// Accueil « la cérémonie » : la page se lit comme une émission en direct, segment après segment,
// avec le conducteur de régie en bas de l'écran (pastille « EN DIRECT » sur téléphone).
// Le héros (l'opening et sa carte) ne change pas.
// Les voix du live ne sont pas affichées : les présentateurs de la prochaine édition ne sont pas encore connus.
export default function Accueil() {
  return (
    <div data-accueil data-v2>
      <span data-segment="Ouverture" style={{ display: "block", height: 0 }} aria-hidden />
      <OpeningStage />
      <Principe />
      <Categories />
      <Revelation />
      <Boosters />
      <div data-segment="Tenant du titre" className="v2-tenant"><Tenant /></div>
      <Antenne />
      <Coutures />
      <Conducteur />
    </div>
  );
}
