"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Fait apparaître les éléments [data-app] des pages refaites quand ils entrent à l'écran (une seule fois).
// Un élément « voile » est entièrement découpé (clip-path) au départ : l'observateur ne le verrait jamais,
// on observe donc son parent à sa place.
export default function Apparition() {
  const chemin = usePathname();
  useEffect(() => {
    const cibles = new Map<Element, HTMLElement[]>();
    document.querySelectorAll<HTMLElement>("[data-v2] [data-app]:not([data-vu])").forEach((el) => {
      const c = el.dataset.app === "voile" && el.parentElement ? el.parentElement : el;
      cibles.set(c, [...(cibles.get(c) ?? []), el]);
    });
    const io = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (!e.isIntersecting) return;
        cibles.get(e.target)?.forEach((el) => el.setAttribute("data-vu", ""));
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    cibles.forEach((_, c) => io.observe(c));
    return () => io.disconnect();
  }, [chemin]);
  return null;
}
