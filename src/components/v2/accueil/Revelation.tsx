"use client";
import Link from "next/link";
import { useRef } from "react";
import { nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import { gsap, useGSAP } from "@/lib/gsap";
import s from "./Revelation.module.css";

// Le pic de la page : la scène se fige et les nominés « Meilleur animé d'action » tombent un par un.
// Chaque carte arrive de dos, se retourne dans un éclair blanc et l'emblème ZENKAI éclate derrière elle ;
// son nom s'écrit en géant derrière la carte, puis elle rejoint la pile des cartes déjà révélées.
const ORDRE = [
  "jujutsu-kaisen-season-3-the-culling-game", "one-piece-elbaf", "bleach-thousand-year-blood-war-the-calam",
  "steel-ball-run-jojo-s-bizarre-adventure-", "re-zero-starting-life-in-another-world-s", "daemons-of-the-shadow-realm", "dragon-ball-super-beerus",
];

export default function Revelation() {
  const ref = useRef<HTMLElement>(null);
  const tous = nominesDe("action") ?? [];
  const cartes = ORDRE.map((id) => tous.find((n) => n.id === id)!).filter(Boolean).map((n) => ({ ...n, ...carteNomine("action", n.id, n.img) }));

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ ordi: "(min-width: 901px)", tel: "(max-width: 900px)", calme: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      const { ordi, calme } = ctx.conditions as { ordi: boolean; calme: boolean };
      if (calme) return;
      const q = gsap.utils.selector(ref);
      const els = q(`.${s.carte}`), noms = q(`.${s.nom}`), details = q(`.${s.detail}`);
      const n = els.length;
      const pile = (i: number) => ordi
        ? { x: () => -innerWidth * 0.33 + i * innerWidth * 0.012, y: () => innerHeight * 0.06 + i * 4, rotate: -10 + i * 3, scale: 0.46 }
        : { x: () => (i - (n - 1) / 2) * innerWidth * 0.11, y: () => -innerHeight * 0.31, rotate: (i - (n - 1) / 2) * 4, scale: 0.27 };

      gsap.set(els, { yPercent: 70, y: () => innerHeight * 0.5, rotateY: 180, opacity: 0 });
      gsap.set([noms, details], { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true },
      });
      tl.to(q(`.${s.ouverture}`), { autoAlpha: 0, y: -40, duration: 0.4 }, 0.3);
      els.forEach((el, i) => {
        const t = 0.5 + i * 1.2;
        // arrivée de dos
        tl.to(el, { opacity: 1, yPercent: 0, y: 0, duration: 0.3, ease: "power2.out" }, t);
        // retournement + éclair + emblème
        tl.to(el, { rotateY: 0, duration: 0.25, ease: "power3.inOut" }, t + 0.3);
        tl.fromTo(q(`.${s.eclair}`), { opacity: 0 }, { opacity: ordi ? 0.9 : 0.7, duration: 0.05, yoyo: true, repeat: 1 }, t + 0.4);
        tl.fromTo(q(`.${s.embleme}`), { scale: 0.3, opacity: 0.95 }, { scale: 2.2, opacity: 0, duration: 0.35, ease: "power2.out" }, t + 0.42);
        tl.fromTo(noms[i], { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "power2.out" }, t + 0.45);
        tl.fromTo(details[i], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.15 }, t + 0.5);
        if (i < n - 1) {
          tl.to([noms[i], details[i]], { autoAlpha: 0, duration: 0.15 }, t + 1.0);
          tl.to(el, { ...pile(i), duration: 0.3, ease: "power2.inOut" }, t + 0.95);
        }
      });
      tl.to(ordi ? details[n - 1] : [details[n - 1], noms[n - 1]], { autoAlpha: 0, duration: 0.15 }, 0.5 + (n - 1) * 1.2 + 0.7);
      tl.fromTo(q(`.${s.fin}`), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.5 + (n - 1) * 1.2 + 0.75);
      tl.to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, { scope: ref });

  return (
    <section ref={ref} className={s.section} data-segment="Révélation" aria-labelledby="rev-titre" style={{ "--n": cartes.length } as React.CSSProperties}>
      <div className={s.scene}>
        <div className={s.ouverture}>
          <p className="v2-etiquette">Aperçu · Meilleur animé d&apos;action</p>
          <h2 id="rev-titre" className="v2-affiche">Les nominés<br /><span className="v2-holo">tombent</span></h2>
          <p className={s.consigne}>Les nominés tombent un par un, comme pendant le live.</p>
        </div>
        <span className={s.embleme} aria-hidden />
        <div className={s.noms} aria-hidden>
          {cartes.map((c) => <p key={c.id} className={`v2-affiche ${s.nom}`}>{c.nom}</p>)}
        </div>
        <ol className={s.cartes}>
          {cartes.map((c, i) => (
            <li key={c.id} className={s.carte} style={{ zIndex: 10 + i }}>
              <img className={s.face} src={c.carte} alt={`Carte Zenkai · ${c.nom}`} loading="lazy" />
              <img className={s.dos} src="/booster/img/dos.webp" alt="" loading="lazy" />
              <span className={s.legende}>{c.nom}</span>
            </li>
          ))}
        </ol>
        <div className={s.details} aria-hidden>
          {cartes.map((c) => <p key={c.id} className={s.detail}><span className="v2-etiquette">Studio</span>{c.detail}</p>)}
        </div>
        <span className={s.eclair} aria-hidden />
        <div className={s.fin}>
          <p>Et {tous.length - cartes.length} autres nominés dans la catégorie.</p>
          <Link href="/categories/action" className="v2-bouton">Voir les {tous.length} nominés</Link>
        </div>
      </div>
    </section>
  );
}
