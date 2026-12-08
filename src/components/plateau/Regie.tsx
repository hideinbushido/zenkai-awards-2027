"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nominesDe } from "@/data/boosters";
import { carteNomine } from "@/data/cartesNomines";
import { NOMINES_2027 } from "@/data/nomines2027";
import { ScrollTrigger, reduit, useGSAP } from "@/lib/gsap";
import s from "./Regie.module.css";

// LA RÉGIE — le moment fort de l'accueil.
// L'écran se fige sur un mur de caméras : les nominés « Meilleur animé d'action ».
// Le défilement fait le réalisateur : il coupe d'une caméra à l'autre, et chaque nominé passe « à l'antenne »
// avec son opening en direct dans le grand moniteur et son bandeau, comme pendant le live.
const PLAN: [string, string][] = [
  ["jujutsu-kaisen-season-3-the-culling-game", "jjk-aizo"],
  ["one-piece-elbaf", "one-piece"],
  ["bleach-thousand-year-blood-war-the-calam", "bleach-ibull"],
  ["steel-ball-run-jojo-s-bizarre-adventure-", "sbr-spin"],
  ["daemons-of-the-shadow-realm", "daemons"],
  ["dragon-ball-super-beerus", "dbs-beerus"],
  ["re-zero-starting-life-in-another-world-s", "rezero"],
];

export default function Regie() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [k, setK] = useState(0);
  const [fini, setFini] = useState(false);
  const [tel, setTel] = useState(false);
  const tous = nominesDe("action") ?? [];
  const cams = PLAN.map(([id, op]) => {
    const n = tous.find((x) => x.id === id)!;
    const o = NOMINES_2027.opening.find((x) => x.id === op);
    return { ...n, carte: carteNomine("action", id, n.img).carte, video: o?.video, refrain: o?.refrain ?? 30 };
  });
  const c = cams[k];

  useEffect(() => { const f = requestAnimationFrame(() => setTel(innerWidth < 760)); return () => cancelAnimationFrame(f); }, []);

  useGSAP(() => {
    if (reduit()) return;
    const st = ScrollTrigger.create({
      trigger: ref.current, start: "top top", end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        setK(Math.min(cams.length - 1, Math.floor(p * cams.length * 1.06)));
        setFini(p > 0.93);
      },
    });
    return () => st.kill();
  }, { scope: ref });

  // à chaque coupe, le grand moniteur repart sur le refrain du nouvel opening
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const go = () => { try { v.currentTime = c.refrain; } catch {} if (!reduit()) v.play().catch(() => {}); };
    if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
    return () => v.removeEventListener("loadedmetadata", go);
  }, [k, c.refrain]);

  const src = c.video ? c.video.replace("/openings/", tel ? "/openings/vertical/" : "/openings/720/") : undefined;

  return (
    <section ref={ref} className={s.section} data-segment="Régie" aria-labelledby="regie-titre" style={{ "--n": cams.length } as React.CSSProperties}>
      <div className={s.scene}>
        <header className={s.tete}>
          <p className="p-etq"><i className="p-air" aria-hidden />Régie · Meilleur animé d&apos;action</p>
          <h2 id="regie-titre" className={`p-aff ${s.titre}`}>À l&apos;antenne</h2>
        </header>
        <div className={s.plateau}>
          <figure className={s.antenne}>
            <video ref={video} key={src} className={s.flux} src={src} poster={c.img} muted playsInline loop preload="metadata" aria-hidden />
            <span className={s.coupe} key={k} aria-hidden />
            <span className={s.tally}>À l&apos;antenne</span>
            <figcaption className={s.bandeau} key={"b" + k}>
              <b className="p-aff">{c.nom}</b>
              <span>{c.detail} · nominé Meilleur animé d&apos;action</span>
            </figcaption>
          </figure>
          <ol className={s.mur} aria-label="Les caméras">
            {cams.map((x, i) => (
              <li key={x.id} data-actif={i === k || undefined} data-passe={i < k || undefined}>
                <img src={x.carte} alt={`Carte Zenkai · ${x.nom}`} loading="lazy" />
                <span className={s.cam}>Cam {i + 1}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.fin} data-visible={fini || undefined}>
          <p>Et {tous.length - cams.length} autres nominés dans la catégorie.</p>
          <Link href="/categories/action" className="p-btn" data-plein>Voir les {tous.length} nominés</Link>
        </div>
        {!tel && <p className={s.aide} aria-hidden>Défile : la régie coupe d&apos;une caméra à l&apos;autre</p>}
      </div>
    </section>
  );
}
