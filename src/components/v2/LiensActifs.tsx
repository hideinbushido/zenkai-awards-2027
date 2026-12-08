"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Liens de navigation qui savent sur quelle rubrique on se trouve (aria-current)
export default function LiensActifs({ liens, classe }: { liens: { href: string; nom: string }[]; classe: string }) {
  const chemin = usePathname();
  return <>{liens.map((l) => {
    const actif = chemin === l.href || chemin.startsWith(l.href + "/");
    return <Link key={l.href} href={l.href} className={classe} aria-current={actif ? "page" : undefined}>{l.nom}</Link>;
  })}</>;
}
