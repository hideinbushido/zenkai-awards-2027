"use client";
import { useEffect, useState } from "react";

// Quelle version d'un opening charger en fond :
// - téléphone tenu droit : la version verticale 9:16 recadrée sur le sujet (outils/verticales.py) ;
// - téléphone en paysage, petit écran ou économie de données : la 720p ;
// - ordinateur : la 1080p.
export type FormatOpening = "vertical" | "720" | "hd";

const PORTRAIT = "(max-width: 900px) and (orientation: portrait)";

function lireFormat(): FormatOpening {
  if (matchMedia(PORTRAIT).matches) return "vertical";
  const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return innerWidth < 900 || innerHeight < 600 || eco ? "720" : "hd";
}

export function sourceOpening(video: string, f: FormatOpening) {
  if (f === "vertical") return video.replace("/openings/", "/openings/vertical/");
  if (f === "720") return video.replace("/openings/", "/openings/720/");
  return video;
}

// Le format suit la rotation du téléphone : tourner l'écran recharge la bonne version.
export function useFormatOpening(): FormatOpening | null {
  const [f, setF] = useState<FormatOpening | null>(null);
  useEffect(() => {
    const maj = () => setF(lireFormat());
    maj();
    const mq = matchMedia(PORTRAIT);
    mq.addEventListener("change", maj);
    addEventListener("resize", maj);
    return () => { mq.removeEventListener("change", maj); removeEventListener("resize", maj); };
  }, []);
  return f;
}
