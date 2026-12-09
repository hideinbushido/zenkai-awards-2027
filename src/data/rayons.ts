// Les rayons de l'accueil : un nominé par rayon.
// `video` : extrait propre à chaque nominé (Rico les fournira). En attendant, on montre l'opening de l'animé.
// `depart` : seconde où l'extrait commence.
export interface Rayon { nomine: string; video: string; depart: number }

export const RAYONS_ACTION: Rayon[] = [
  { nomine: "jujutsu-kaisen-season-3-the-culling-game", video: "/openings/720/jjk-aizo.mp4", depart: 28 },
  { nomine: "one-piece-elbaf", video: "/openings/720/one-piece.mp4", depart: 40 },
  { nomine: "bleach-thousand-year-blood-war-the-calam", video: "/openings/720/bleach-ibull.mp4", depart: 35 },
  { nomine: "steel-ball-run-jojo-s-bizarre-adventure-", video: "/openings/720/sbr-spin.mp4", depart: 30 },
  { nomine: "daemons-of-the-shadow-realm", video: "/openings/720/daemons.mp4", depart: 38 },
  { nomine: "dragon-ball-super-beerus", video: "/openings/720/dbs-beerus.mp4", depart: 30 },
  { nomine: "re-zero-starting-life-in-another-world-s", video: "/openings/720/rezero.mp4", depart: 40 },
];
