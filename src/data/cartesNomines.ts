// Cartes nominées par catégorie (rendus 4K ramenés à 1200 px, vignette 300 px, animation 900 px).
// Fichiers dans public/nominations/<catégorie>/<fichier>. Ces cartes ne s'obtiennent pas : elles représentent
// l'animé dans sa catégorie. Un nominé sans carte retombe sur son visuel.
const OPENING = [
  "ignis", "jjk-aizo", "witch-hat", "sbr-spin", "hells-paradise", "one-piece", "bleach-ibull", "nippon-sangoku",
  "daemons", "cote", "wistoria", "black-clover", "dbs-beerus", "tokyo-revengers", "marriage-toxin",
];

// id du nominé -> nom du fichier de la carte
const CARTES: Record<string, Record<string, string>> = {
  opening: Object.fromEntries(OPENING.map((id) => [id, id])),
  action: {
    "jujutsu-kaisen-season-3-the-culling-game": "jjk",
    "hell-s-paradise-season-2": "hells-paradise",
    "fate-strange-fake": "fate-strange-fake",
    "fire-force-season-3-part-2": "fire-force",
    "sentenced-to-be-a-hero": "sentenced-hero",
    "wistoria-season-2": "wistoria",
    "my-hero-academia-vigilantes": "mha-vigilantes",
    "daemons-of-the-shadow-realm": "daemons",
    "re-zero-starting-life-in-another-world-s": "rezero",
    "bleach-thousand-year-blood-war-the-calam": "bleach",
    "black-clover-season-2": "black-clover",
    "steel-ball-run-jojo-s-bizarre-adventure-": "sbr",
    // One Piece : l'image source porte un filigrane d'artiste, la carte attend une image propre.
    "dragon-ball-super-beerus": "dbs",
  },
};

export function carteNomine(categorie: string, id: string, repli: string) {
  const f = CARTES[categorie]?.[id];
  if (!f) return { carte: repli, vignette: repli, anim: null as string | null, vraie: false };
  const b = `/nominations/${categorie}/${f}`;
  return { carte: `${b}.webp`, vignette: `${b}-v.webp`, anim: `${b}.mp4`, vraie: true };
}
