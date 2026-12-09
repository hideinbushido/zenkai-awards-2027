"use client";

import { usePathname } from "next/navigation";
import VerreHolo from "./VerreHolo";

// Le fond de tout le site : le mur des animés de 2026 qui défile derrière un verre cannelé holographique.
// La teinte du film glisse avec le défilement ; le voile nacré garde le texte lisible.
// Les pages refaites (Nacre Prisme) ont leur propre fond nacré : on n'y charge ni la vidéo ni le WebGL.
const SANS_FOND = new Set(["/", "/categories"]);

export default function FondGlobal() {
  const chemin = usePathname();
  if (SANS_FOND.has(chemin)) return null;
  return <VerreHolo video="/videos/mur-2026.mp4" className="fond-global" suitDefilement force={0.72} />;
}
