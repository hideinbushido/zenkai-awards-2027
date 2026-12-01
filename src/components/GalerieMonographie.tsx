"use client";

// Galerie des nominés d'après « Monograph Gallery » : le nom en très grand à gauche (mots qui montent derrière
// un masque), le nominé en grand à droite, en fond l'opening (calé sur le refrain) ou son visuel flouté,
// en bas un ruban de vignettes qui défile tout seul, se glisse avec élan et se clique.
// Seuls transform, opacity et clip-path bougent : le rendu reste fluide en plein écran.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { CATEGORIES } from "@/data/edition";
import { NOMINES_2027 } from "@/data/nomines2027";
import { garderCarte, useCollection } from "@/lib/collection";
import { sourceOpening, useFormatOpening } from "@/lib/opening";
import { carteNomine } from "@/data/cartesNomines";
import s from "./GalerieMonographie.module.css";

type Nomine = { id: string; nom: string; detail?: string; img: string; video?: string; refrain?: number };
const pad = (n: number) => String(n).padStart(2, "0");

export default function GalerieMonographie({ categorie: CAT }: { categorie: string }) {
  const LISTE = (NOMINES_2027[CAT] ?? []) as Nomine[];
  const N = LISTE.length;
  const REP = Math.max(1, Math.ceil(20 / Math.max(1, N))); // le ruban doit toujours dépasser la largeur de l’écran
  const cat = CATEGORIES.find(c => c.id === CAT)!;
  const idx = CATEGORIES.findIndex(c => c.id === CAT);
  const carteDe = (m: Nomine) => CAT === "opening" ? carteNomine(m.id, m.img) : { carte: m.img, vignette: m.img, anim: null, vraie: false };
  const suivante = CATEGORIES[(idx + 1) % CATEGORIES.length];
  const bulletin = useCollection();
  const [i, setI] = useState(0);
  const [son, setSon] = useState(false);
  const [regarde, setRegarde] = useState(false);
  const format = useFormatOpening();
  const videos = useRef<(HTMLVideoElement | null)[]>([null, null]);
  const actif = useRef(0);
  const ruban = useRef<HTMLDivElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const tire = useRef(false);

  // ---------- vidéo : la nouvelle se charge derrière, se cale sur le refrain, puis balaie l'ancienne ----------
  useEffect(() => {
    const n = LISTE[i];
    if (!n.video || !format) return;
    const src = sourceOpening(n.video, format);
    const prochaine = videos.current[1 - actif.current], ancienne = videos.current[actif.current];
    if (!prochaine || !ancienne) return;
    let annule = false;
    // en tournant le téléphone, la nouvelle version reprend là où l'ancienne en était
    const reprise = ancienne.dataset.id === n.id ? ancienne.currentTime : n.refrain ?? 0;
    prochaine.dataset.id = n.id;
    prochaine.muted = !son;
    prochaine.src = src;
    prochaine.dataset.etat = "attente";
    const pret = () => {
      if (annule) return;
      prochaine.currentTime = reprise;
      prochaine.play().catch(() => { prochaine.muted = true; setSon(false); prochaine.play().catch(() => {}); });
    };
    const joue = () => {
      if (annule) return;
      prochaine.dataset.etat = "entre";
      ancienne.dataset.etat = "dessous";
      window.setTimeout(() => { if (annule) return; ancienne.pause(); ancienne.muted = true; ancienne.dataset.etat = "repos"; prochaine.dataset.etat = "visible"; }, 1000);
      actif.current = 1 - actif.current;
    };
    prochaine.addEventListener("loadedmetadata", pret, { once: true });
    prochaine.addEventListener("playing", joue, { once: true });
    prochaine.load();
    return () => { annule = true; prochaine.removeEventListener("loadedmetadata", pret); prochaine.removeEventListener("playing", joue); };
    // le son n'est pas une dépendance : le basculer ne doit pas recharger la vidéo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, format]);

  const basculerSon = () => {
    const v = videos.current[actif.current];
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) v.play().catch(() => {});
    setSon(!v.muted);
  };

  // mode « regarder » : toucher le fond cache tout sauf l'opening (avec le son) ; toucher à nouveau ramène l'interface
  const regarder = () => {
    const v = videos.current[actif.current];
    if (v) { v.muted = false; v.play().catch(() => {}); setSon(true); }
    setRegarde(true);
  };
  useEffect(() => {
    if (!regarde) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setRegarde(false); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [regarde]);
  const toucherFond = (e: { target: EventTarget; currentTarget: EventTarget }) => {
    if (!LISTE[i].video) return;
    if (regarde) { setRegarde(false); return; }
    // tout toucher hors bouton, lien ou ruban (le fond, la carte) lance le mode
    const el = e.target as HTMLElement;
    if (!el.closest(`button, a, .${s.ruban}`)) regarder();
  };

  const aller = useCallback((d: number) => setI(x => (x + d + N) % N), [N]);

  // ---------- ruban : défilement continu, glisser avec élan, molette horizontale ----------
  useEffect(() => {
    const el = ruban.current, p = piste.current;
    if (!el || !p) return;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, vit = 0, survol = false, glisse = false, x0 = 0, depl = 0, largeur = p.scrollWidth / 3;
    const mesurer = () => { largeur = p.scrollWidth / 3; };
    const ro = new ResizeObserver(mesurer); ro.observe(p);
    const auto = reduit ? 0 : -0.45;
    const bas = (e: PointerEvent) => { glisse = true; x0 = e.clientX; depl = 0; vit = 0; el.setPointerCapture(e.pointerId); };
    const bouge = (e: PointerEvent) => { if (!glisse) return; const d = e.clientX - x0; x0 = e.clientX; depl += Math.abs(d); x += d; vit = d; tire.current = depl > 6; };
    const haut = () => { glisse = false; window.setTimeout(() => { tire.current = false; }, 0); };
    const molette = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); vit -= e.deltaX * 0.25; } };
    el.addEventListener("pointerdown", bas); el.addEventListener("pointermove", bouge);
    el.addEventListener("pointerup", haut); el.addEventListener("pointercancel", haut);
    el.addEventListener("wheel", molette, { passive: false });
    const entre = () => { survol = true; }, sort = () => { survol = false; };
    el.addEventListener("pointerenter", entre); el.addEventListener("pointerleave", sort);
    let raf = 0;
    const tic = () => {
      raf = requestAnimationFrame(tic);
      if (!glisse) { x += vit; vit *= 0.94; x += survol ? auto * 0.15 : auto; }
      if (x <= -largeur * 2) x += largeur; else if (x > -largeur * 0.5) x -= largeur;
      p.style.transform = `translate3d(${x}px,0,0)`;
    };
    x = -largeur;
    tic();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener("pointerdown", bas); el.removeEventListener("pointermove", bouge);
      el.removeEventListener("pointerup", haut); el.removeEventListener("pointercancel", haut);
      el.removeEventListener("wheel", molette); el.removeEventListener("pointerenter", entre); el.removeEventListener("pointerleave", sort);
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") aller(1); if (e.key === "ArrowLeft") aller(-1); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [aller]);

  const n = LISTE[i];
  const [artiste, oeuvre] = (n.detail ?? "").split(" · ");
  const choisi = bulletin[CAT] === n.id;
  const carte = carteDe(n);

  return (
    <section className={s.page} data-plein-ecran="" data-lenis-prevent="" data-regarde={regarde || undefined} onClick={toucherFond} aria-label={`${cat.titre} : les nominés`}>
      <header className={s.hud}>
        <Link href="/categories">← Catégories</Link>
        <p><span>{cat.titre}</span> <em>{pad(idx + 1)} / {CATEGORIES.length}</em></p>
        <Link href={`/categories/${suivante.id}`}>{suivante.court} →</Link>
      </header>

      <div className={s.texte}>
        <p className={s.compteur}><b>{pad(i + 1)}</b>/{pad(N)}</p>
        <h1 className={s.titre} key={n.id} aria-live="polite">
          {n.nom.split(" ").map((m, j) => (
            <span key={j} className={s.masque}><span style={{ "--j": j } as CSSProperties}>{m}</span></span>
          ))}
        </h1>
        <p className={s.legende} key={n.id + "l"}><b>{artiste}</b><span>{oeuvre}</span></p>
        <div className={s.actions}>
          <button type="button" className={s.principal} data-choisi={choisi || undefined} onClick={() => garderCarte(CAT, n.id)}>
            {choisi ? "Dans ton bulletin ✓" : "Voter"}
          </button>
          {n.video && <button type="button" onClick={regarder}>▶ Regarder</button>}
          {n.video && <button type="button" onClick={basculerSon} aria-pressed={son}>{son ? "Couper le son" : "Activer le son"}</button>}
          <span className={s.fleches}>
            <button type="button" onClick={() => aller(-1)} aria-label="Opening précédent">←</button>
            <button type="button" onClick={() => aller(1)} aria-label="Opening suivant">→</button>
          </span>
        </div>
      </div>

      {/* l'opening en fond de tout l'écran */}
      <div className={s.ecran} aria-hidden>
        <video ref={v => { videos.current[0] = v; }} data-etat="visible" muted playsInline loop preload="none" />
        <video ref={v => { videos.current[1] = v; }} data-etat="repos" muted playsInline loop preload="none" />
      </div>
      {!n.video && <div className={s.image} key={n.id + "f"} style={{ backgroundImage: `url(${n.img})` }} aria-hidden />}
      <div className={s.voile} aria-hidden />
      {regarde && <p className={s.indice} aria-live="polite">Touche l’écran pour revenir · tourne ton téléphone pour l’opening en entier</p>}

      {/* la carte nominée en grand, à la place de l'image de la Monograph */}
      <figure className={s.carte} key={n.id + "c"}>
        <div className={s.carteCadre}>
          <img src={carte.carte} alt={`${carte.vraie ? "Carte nominée" : "Nominé"} : ${n.nom}`} />
          {carte.anim && <video src={carte.anim} autoPlay muted loop playsInline aria-hidden onPlaying={e => e.currentTarget.classList.add(s.joue)} />}
        </div>
        <figcaption>{carte.vraie ? "Carte nominée" : "Nominé"}{oeuvre || artiste ? ` · ${oeuvre || artiste}` : ""}</figcaption>
      </figure>

      <div ref={ruban} className={s.ruban} aria-label="Tous les nominés">
        <div ref={piste} className={s.piste}>
          {[0, 1, 2].flatMap(copie => Array.from({ length: REP }, (_, r) => r).flatMap(r => LISTE.map((m, k) => (
            <button key={`${copie}-${r}-${m.id}`} type="button" className={s.vignette} data-actif={k === i || undefined}
              aria-hidden={copie !== 1 || r > 0} tabIndex={copie === 1 && r === 0 ? 0 : -1}
              onClick={() => { if (!tire.current) setI(k); }}>
              <span className={s.num}>{pad(k + 1)}</span>
              <img src={carteDe(m).vignette} alt={copie === 1 && r === 0 ? m.nom : ""} draggable={false} loading="lazy" decoding="async" />
              <span className={s.nomV}>{m.nom}</span>
            </button>
          ))))}
        </div>
      </div>
    </section>
  );
}
