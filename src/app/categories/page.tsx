import type { Metadata } from "next";
import Presentoirs from "@/components/nacre/Presentoirs";

export const metadata: Metadata = { title: "Catégories · Zenkai Anime Awards 2027" };

// Page Catégories « Nacre Prisme » : cinq boîtes de boosters (une par famille), un sachet par catégorie.
// Les pages de chaque catégorie (carrousels de nominés) restent telles quelles.
export default function Categories() {
  return (
    <div data-v2>
      <Presentoirs />
    </div>
  );
}
