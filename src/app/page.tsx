import Coutures from "@/components/Coutures";
import Plaque from "@/components/nacre/Plaque";
import Principe from "@/components/nacre/Principe";
import Spectre from "@/components/nacre/Spectre";
import Rayons from "@/components/nacre/Rayons";
import Planche from "@/components/nacre/Planche";
import Sachets from "@/components/nacre/Sachets";
import Scelle from "@/components/nacre/Scelle";
import RendezVous from "@/components/nacre/RendezVous";

// Accueil « Nacre Prisme » : fond nacré, matière en feuille holo, grandes lettres réfractées.
// La plaque (l'opening encadré de lettres géantes), le principe, le spectre des 25 trophées,
// les rayons des nominés (le moment fort), la planche du bulletin, les sachets, le tenant sous scellé, le rendez-vous.
export default function Accueil() {
  return (
    <div data-accueil data-v2>
      <Plaque />
      <Principe />
      <Spectre />
      <Rayons />
      <Planche />
      <Sachets />
      <Scelle />
      <RendezVous />
      <Coutures />
    </div>
  );
}
