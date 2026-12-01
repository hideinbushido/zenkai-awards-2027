import IndexCategories from "@/components/IndexCategories";
import OpeningStage from "@/components/OpeningStage";
import PacksAnime from "@/components/PacksAnime";
import Tenant from "@/components/Tenant";
import VitrineNomines from "@/components/VitrineNomines";
import Coutures from "@/components/Coutures";

// Accueil plein écran : l'opening en héros, les 25 catégories en index, les boosters,
// des nominés d'autres catégories avec leur carte, puis le tenant du titre.
// Les voix du live ne sont pas affichées : les présentateurs de la prochaine édition ne sont pas encore connus.
export default function Accueil() {
  return (
    <div data-accueil>
      <OpeningStage />
      <IndexCategories />
      <PacksAnime />
      <VitrineNomines />
      <Tenant />
      <Coutures />
    </div>
  );
}
