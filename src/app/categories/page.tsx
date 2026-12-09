import type { Metadata } from "next";
import SpectreFamilles from "@/components/nacre/SpectreFamilles";

export const metadata: Metadata = { title: "Catégories · Zenkai Anime Awards 2027" };

// Page Catégories « Nacre Prisme » : le spectre des 25 trophées, famille par famille.
// Les pages de chaque catégorie (carrousels de nominés) restent telles quelles.
export default function Categories() {
  return (
    <div data-v2>
      <SpectreFamilles />
    </div>
  );
}
