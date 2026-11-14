// Translate presentation only; canonical music genres and tags stay stable for recommendations.
const GENRES: Record<string, string> = {
  Alternative: "Alternativo", Electronic: "Eletrónica", Psychedelic: "Psicadélico", Latin: "Latino",
};
const TAGS: Record<string, string> = {
  "singer-songwriter": "cantautor", sad: "melancólico", "alternative rock": "rock alternativo",
  experimental: "experimental", british: "britânico", conscious: "consciente", electronic: "eletrónica",
  icelandic: "islandês", "classic rock": "rock clássico", "soft rock": "rock suave", "70s": "anos 70",
  alternative: "alternativo", french: "francês", dance: "música de dança", "baroque pop": "pop barroco",
  "dark pop": "pop sombrio", chamber: "música de câmara", producer: "produtor", psychedelic: "psicadélico",
  synth: "sintetizadores", australian: "australiano", "latin pop": "pop latino", art: "arte",
  nyc: "Nova Iorque", baltimore: "Baltimore", bristol: "Bristol",
};
export const genreLabel = (genre: string) => GENRES[genre] ?? genre;
export const tagLabel = (tag: string) => TAGS[tag] ?? tag;
