import type { SceneId } from "./types";

/*
 * Region facts compiled from Bulbapedia ("Region" and "Pokémon world in
 * relation to the real world") and official announcements. Live location
 * and Pokédex data comes from PokéAPI's /region endpoint.
 */

export type RegionKind = "core" | "legends" | "area" | "side" | "upcoming";

export interface Region {
  id: string;
  name: string;
  kind: RegionKind;
  generation: string;
  basedOn: string;
  blurb: string;
  games: { title: string; year: string }[];
  professor: string;
  starters: number[];
  starterNames?: string[];
  pin: { lat: number; lon: number };
  inJapan: boolean;
  /** PokéAPI region slug, when PokéAPI has one. */
  api?: string;
  scene?: SceneId;
  accent: string;
}

export const REGIONS_DATA: Region[] = [
  {
    id: "kanto",
    name: "Kanto",
    kind: "core",
    generation: "Gen I",
    basedOn: "Kantō region of Japan, around Greater Tokyo",
    blurb: "Where the journey began: eight Gyms, the Indigo Plateau and towns named after colours.",
    games: [
      { title: "Red & Green / Blue", year: "1996" },
      { title: "Yellow", year: "1998" },
      { title: "FireRed & LeafGreen", year: "2004" },
      { title: "Let’s Go, Pikachu! & Let’s Go, Eevee!", year: "2018" },
    ],
    professor: "Professor Oak",
    starters: [1, 4, 7],
    pin: { lat: 35.7, lon: 139.7 },
    inJapan: true,
    api: "kanto",
    scene: "kanto",
    accent: "#ef806e",
  },
  {
    id: "johto",
    name: "Johto",
    kind: "core",
    generation: "Gen II",
    basedOn: "Kansai region of Japan, west of Kantō",
    blurb: "Old towns, towers and shrines next door to Kanto, which you can visit after the League.",
    games: [
      { title: "Gold & Silver", year: "1999" },
      { title: "Crystal", year: "2000" },
      { title: "HeartGold & SoulSilver", year: "2009" },
    ],
    professor: "Professor Elm",
    starters: [152, 155, 158],
    pin: { lat: 34.9, lon: 135.6 },
    inJapan: true,
    api: "johto",
    scene: "johto",
    accent: "#d99a4e",
  },
  {
    id: "hoenn",
    name: "Hoenn",
    kind: "core",
    generation: "Gen III",
    basedOn: "Kyūshū in southern Japan, turned on its side",
    blurb: "A warm region of sea routes and a central volcano, shaped by legends of land and ocean.",
    games: [
      { title: "Ruby & Sapphire", year: "2002" },
      { title: "Emerald", year: "2004" },
      { title: "Omega Ruby & Alpha Sapphire", year: "2014" },
    ],
    professor: "Professor Birch",
    starters: [252, 255, 258],
    pin: { lat: 32.8, lon: 130.9 },
    inJapan: true,
    api: "hoenn",
    scene: "hoenn",
    accent: "#6caa75",
  },
  {
    id: "sinnoh",
    name: "Sinnoh",
    kind: "core",
    generation: "Gen IV",
    basedOn: "Hokkaidō, with touches of Sakhalin and the Kuril Islands",
    blurb: "A cold northern land split by a mountain range, home to the myths of time and space.",
    games: [
      { title: "Diamond & Pearl", year: "2006" },
      { title: "Platinum", year: "2008" },
      { title: "Brilliant Diamond & Shining Pearl", year: "2021" },
    ],
    professor: "Professor Rowan",
    starters: [387, 390, 393],
    pin: { lat: 43.3, lon: 142.8 },
    inJapan: true,
    api: "sinnoh",
    scene: "sinnoh",
    accent: "#75a7dc",
  },
  {
    id: "hisui",
    name: "Hisui",
    kind: "legends",
    generation: "Gen VIII (Legends)",
    basedOn: "Sinnoh long ago, the frontier days of Hokkaidō",
    blurb: "Sinnoh’s past, before Poké Balls were mass-produced. You survey wild lands for the first Pokédex.",
    games: [{ title: "Legends: Arceus", year: "2022" }],
    professor: "Professor Laventon",
    starters: [722, 155, 501],
    pin: { lat: 44.6, lon: 141.6 },
    inJapan: true,
    api: "hisui",
    scene: "sinnoh",
    accent: "#9284b5",
  },
  {
    id: "kitakami",
    name: "Kitakami",
    kind: "area",
    generation: "Gen IX (DLC)",
    basedOn: "Rural Tōhoku in northern Honshū",
    blurb: "A countryside land visited in The Teal Mask, known for its festival and the folk tale of Ogerpon.",
    games: [{ title: "Scarlet & Violet: The Teal Mask", year: "2023" }],
    professor: "—",
    starters: [],
    pin: { lat: 39.4, lon: 140.6 },
    inJapan: true,
    accent: "#7db799",
  },
  {
    id: "unova",
    name: "Unova",
    kind: "core",
    generation: "Gen V",
    basedOn: "New York City and its surroundings, USA",
    blurb: "The first region far from Japan: skyscrapers, long bridges and a fresh set of Pokémon.",
    games: [
      { title: "Black & White", year: "2010" },
      { title: "Black 2 & White 2", year: "2012" },
    ],
    professor: "Professor Juniper",
    starters: [495, 498, 501],
    pin: { lat: 40.7, lon: -74 },
    inJapan: false,
    api: "unova",
    scene: "unova",
    accent: "#807c8c",
  },
  {
    id: "kalos",
    name: "Kalos",
    kind: "core",
    generation: "Gen VI",
    basedOn: "France, mostly its northern half",
    blurb: "An elegant region centred on Lumiose City, where Mega Evolution and the Fairy type debuted.",
    games: [
      { title: "X & Y", year: "2013" },
      { title: "Legends: Z-A (Lumiose City)", year: "2025" },
    ],
    professor: "Professor Sycamore",
    starters: [650, 653, 656],
    pin: { lat: 47, lon: 2.3 },
    inJapan: false,
    api: "kalos",
    scene: "kalos",
    accent: "#d88aa7",
  },
  {
    id: "alola",
    name: "Alola",
    kind: "core",
    generation: "Gen VII",
    basedOn: "Hawaiʻi, USA",
    blurb: "Four tropical islands where island trials replace Gyms; regional forms and Z-Moves started here.",
    games: [
      { title: "Sun & Moon", year: "2016" },
      { title: "Ultra Sun & Ultra Moon", year: "2017" },
    ],
    professor: "Professor Kukui",
    starters: [722, 725, 728],
    pin: { lat: 20.8, lon: -156.3 },
    inJapan: false,
    api: "alola",
    scene: "alola",
    accent: "#ef9667",
  },
  {
    id: "galar",
    name: "Galar",
    kind: "core",
    generation: "Gen VIII",
    basedOn: "Great Britain, United Kingdom",
    blurb: "Industrial towns, moors and stadium Gym battles; home of Dynamax and the Wild Area.",
    games: [
      { title: "Sword & Shield", year: "2019" },
      { title: "The Isle of Armor & The Crown Tundra", year: "2020" },
    ],
    professor: "Professor Magnolia",
    starters: [810, 813, 816],
    pin: { lat: 53.5, lon: -1.8 },
    inJapan: false,
    api: "galar",
    scene: "galar",
    accent: "#a879bb",
  },
  {
    id: "paldea",
    name: "Paldea",
    kind: "core",
    generation: "Gen IX",
    basedOn: "The Iberian Peninsula: Spain and Portugal",
    blurb: "The first fully open world in the main series, with Terastallization and a giant crater at its centre.",
    games: [
      { title: "Scarlet & Violet", year: "2022" },
      { title: "The Teal Mask & The Indigo Disk", year: "2023" },
    ],
    professor: "Professor Sada (Scarlet) / Professor Turo (Violet)",
    starters: [906, 909, 912],
    pin: { lat: 40.2, lon: -3.7 },
    inJapan: false,
    api: "paldea",
    scene: "paldea",
    accent: "#e47b63",
  },
  {
    id: "orre",
    name: "Orre",
    kind: "side",
    generation: "Gen III (GameCube)",
    basedOn: "The deserts of Arizona, USA",
    blurb: "A dusty desert region with few wild Pokémon, where you snag Shadow Pokémon and purify them.",
    games: [
      { title: "Pokémon Colosseum", year: "2003" },
      { title: "Pokémon XD: Gale of Darkness", year: "2005" },
    ],
    professor: "Professor Krane (XD)",
    starters: [196, 197, 133],
    starterNames: ["Espeon", "Umbreon", "Eevee"],
    pin: { lat: 34.2, lon: -111.7 },
    inJapan: false,
    accent: "#c8a275",
  },
  {
    id: "gen10",
    name: "Winds & Waves region",
    kind: "upcoming",
    generation: "Gen X (announced)",
    basedOn: "Not confirmed. Tropical, windswept islands; early reports point to Southeast Asia",
    blurb: "Announced on Pokémon Day 2026: an open world of islands and ocean, with underwater exploration.",
    games: [{ title: "Pokémon Winds & Pokémon Waves (Switch 2)", year: "2027" }],
    professor: "Not yet revealed",
    starters: [],
    starterNames: ["Browt", "Pombon", "Gecqua"],
    pin: { lat: 6, lon: 112 },
    inJapan: false,
    accent: "#75a7dc",
  },
];

export const KIND_LABEL: Record<RegionKind, string> = {
  core: "Main region",
  legends: "Legends",
  area: "DLC area",
  side: "Side game",
  upcoming: "Coming 2027",
};

/* ------------------------------------------------------------ dot map */

type Poly = [number, number][];

/** Coarse continent outlines (lon, lat). Coarse is fine: they're drawn as dots. */
const WORLD: Poly[] = [
  // North America
  [[-168, 66], [-162, 70], [-150, 71], [-140, 70], [-128, 70], [-115, 68], [-95, 72], [-82, 73], [-75, 68], [-62, 66], [-62, 58], [-56, 52], [-60, 47], [-66, 45], [-70, 42], [-74, 40.5], [-76, 38], [-76, 35], [-81, 31], [-80, 26], [-81.5, 25], [-83, 29], [-89, 30], [-94, 29.5], [-97, 27], [-97.5, 22], [-95, 18.5], [-91, 19], [-90, 21.4], [-87, 21.5], [-88, 16], [-84, 15.5], [-83.5, 11], [-81.5, 9], [-79, 9.5], [-77.4, 8], [-80, 7.5], [-85, 10], [-87, 13], [-92, 14.5], [-96, 15.8], [-105, 19.5], [-105.5, 23], [-109.5, 23], [-112, 27], [-114.5, 30], [-114.8, 31.8], [-117, 32.5], [-120.6, 34.5], [-122.5, 37.5], [-124, 40.5], [-124, 46], [-124.7, 48.4], [-127, 50.5], [-131, 54], [-135, 57.5], [-140, 59.8], [-147, 61], [-152, 59.5], [-157, 57], [-163, 55], [-158, 58.5], [-162, 60], [-165, 62.5], [-164, 64.5], [-168, 66]],
  // Greenland
  [[-73, 78], [-62, 82], [-40, 83.5], [-22, 82], [-18, 77], [-20, 72], [-22, 70], [-30, 68], [-40, 65], [-43, 60], [-48, 61], [-52, 64], [-54, 67], [-56, 71], [-62, 76]],
  // South America
  [[-80, 9], [-75.5, 11], [-71, 12.4], [-63, 10.7], [-60, 8.5], [-52, 5], [-50, 1], [-44, -2.5], [-35, -5], [-35, -9], [-39, -14], [-40, -20], [-42, -23], [-48, -26], [-48.5, -28.5], [-53, -33.8], [-57, -36.5], [-58, -38.5], [-62, -39], [-65, -41], [-63.5, -42.6], [-66, -47], [-68, -50.5], [-69, -52], [-74, -53], [-75, -48], [-73.5, -42], [-73.6, -37], [-71.5, -30], [-70.3, -18], [-75, -15], [-77, -12], [-79.5, -7.5], [-81, -5], [-80, -2], [-80, 1], [-78.5, 3], [-77.5, 7]],
  // Eurasia
  [[-9.3, 43], [-9.5, 39], [-8.9, 37], [-6, 36.2], [-2, 36.7], [0, 38.6], [0.2, 40], [3, 41.8], [3.2, 43.2], [6.5, 43.1], [8.8, 44.4], [10.5, 43.2], [12.3, 41.7], [15.6, 40], [15.7, 38], [17, 39], [18.5, 40.2], [16.9, 41.2], [14, 42.6], [12.3, 45.2], [13.6, 45.6], [15.5, 44], [19.4, 41.8], [19.4, 40.3], [21.1, 38.3], [22.8, 36.5], [24, 38], [23, 40.2], [24, 40.8], [26.3, 40.9], [26.2, 39.5], [27.3, 37], [28.4, 36.7], [30.5, 36.3], [32.8, 36.1], [36, 36.6], [35.9, 34.5], [34.9, 32.8], [34.3, 31.3], [34.9, 29.5], [36.9, 26], [39.1, 22], [41, 18.7], [43.3, 13], [45, 12.8], [48.7, 14], [52.2, 15.7], [55.5, 17.3], [57.6, 18.8], [59.8, 22.5], [58.6, 23.6], [56.4, 26.2], [55.6, 25.5], [51.6, 24.5], [50.8, 25.6], [51.1, 26.3], [48.8, 28.4], [48, 29.9], [49.8, 30.1], [51.3, 27.9], [55.2, 26.8], [57.3, 25.7], [61.6, 25.2], [66.6, 25.3], [68.4, 23.6], [70.6, 20.8], [72.8, 21.2], [73.4, 16], [74.6, 13], [76.4, 9.5], [77.5, 8], [78.3, 8.9], [79.9, 10.3], [80.3, 13.4], [80.2, 15.6], [82.3, 16.8], [86.9, 20.3], [87.7, 21.7], [89.2, 21.8], [91.8, 22.4], [92.4, 20.7], [94.3, 18.2], [94.2, 16], [97.4, 16.9], [98.2, 12.6], [98.4, 8.2], [100.4, 3.9], [101.6, 2.4], [103.5, 1.3], [104.2, 1.6], [103.4, 4.8], [102.2, 6.2], [100.3, 8.4], [100, 12.6], [101, 12.8], [102.6, 12.2], [104.6, 10.4], [105.1, 8.6], [106.7, 9.4], [109.2, 11.8], [109.2, 13.4], [108.3, 15.4], [106.5, 17.7], [105.7, 19], [107, 20.8], [108.5, 21.7], [110.4, 20.4], [110.8, 21.4], [113.2, 22.2], [114.9, 22.6], [116.7, 23.1], [118.6, 24.6], [119.7, 26], [121, 28.2], [122, 30], [121.4, 30.8], [120.8, 32.4], [119.2, 34.4], [120.3, 36], [122.5, 37], [120.7, 37.8], [118.9, 37.4], [117.9, 38.5], [118.9, 39.1], [121.1, 40.9], [121.6, 39.2], [123.2, 39.8], [125.2, 39.4], [126.4, 37.8], [126.4, 34.5], [128.8, 34.9], [129.4, 35.6], [129.4, 37], [128.4, 38.6], [127.5, 39.8], [129.7, 41], [130.7, 42.3], [132.3, 43.2], [135.5, 43.9], [138.2, 46.6], [140.4, 48.4], [140.6, 51.3], [141.4, 53.2], [139, 54.1], [137.2, 53.8], [137.4, 54.9], [135.1, 54.7], [138.2, 56.4], [141.6, 58.6], [143.5, 59.3], [148.5, 59.3], [152.3, 59], [155.2, 59.3], [156.6, 61.5], [160, 61.7], [160.2, 60.6], [162.4, 61.6], [164, 60], [163.5, 58], [162.1, 56.1], [161.9, 54.9], [160.4, 54.3], [158.2, 51.9], [156.8, 51], [155.9, 54.9], [155.5, 56.8], [157, 57.8], [163.5, 61.6], [166.3, 60.4], [170.3, 60.3], [173.7, 61.7], [177.4, 62.5], [179.2, 64.6], [180, 65], [180, 69], [176, 69.5], [170, 70], [160, 69.6], [150, 71.6], [140, 72.4], [130, 71], [128.5, 72.8], [120, 73], [113, 73.6], [108, 76.7], [104.3, 77.7], [98, 76.4], [92, 75.8], [87, 75.1], [80.5, 73.6], [80.5, 72.3], [74, 72.8], [72.5, 72.8], [72.8, 70.4], [68.5, 68.1], [66.9, 69.5], [68.5, 71.9], [66.7, 72.3], [61, 69.8], [55.4, 68.4], [53.7, 68.9], [44.2, 67.5], [43.8, 68.5], [41, 66.5], [40, 64.6], [37, 65.2], [34.8, 66.6], [41.1, 67.5], [40.4, 69], [33.8, 69.3], [29.4, 70.1], [25.7, 71.1], [20.6, 69.9], [16, 68.5], [14.5, 67], [12.4, 65.4], [10.5, 64.4], [8.4, 63.4], [5.2, 62], [5, 60], [5.6, 58.6], [7, 58], [8.4, 58.3], [10.4, 59.4], [11.1, 59], [11.5, 58.1], [12.6, 56.5], [12.9, 55.4], [14.3, 55.6], [16.2, 56.6], [16.5, 58], [18.8, 59.8], [17.3, 61.3], [17.8, 62.7], [21.5, 64.4], [21.4, 65.4], [24.6, 65.8], [25.4, 65.1], [21.4, 63], [21.6, 61.4], [23.2, 60.3], [26.3, 60.4], [28.1, 60.5], [29.1, 60], [28, 59.5], [23.8, 59.3], [23.4, 58.6], [24.6, 57.3], [21.6, 57.4], [21, 56.8], [21.1, 55.3], [19.9, 54.4], [18.6, 54.4], [16.4, 54.5], [14.2, 53.8], [11.9, 54.2], [10.9, 54], [10.9, 55.6], [10.2, 56.9], [8.6, 57.1], [8.1, 55.5], [8.7, 54.3], [8.1, 53.5], [6.9, 53.5], [5, 52.9], [4.1, 51.4], [1.6, 50.9], [-1.4, 49.4], [-4.6, 48.7], [-2.3, 47.4], [-1.2, 46.2], [-1.4, 44.1], [-1.8, 43.4], [-9.3, 43]],
  // Great Britain
  [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0.2, 53.4], [-1.6, 55.5], [-2.2, 57], [-3.3, 58.6], [-5, 58.6], [-6.2, 57.5], [-5.6, 55.4], [-4.8, 54.8], [-3.4, 54.4], [-3.1, 53.4], [-4.6, 53.2], [-4.2, 52.3], [-5.3, 51.8], [-3.4, 51.4], [-5.7, 50]],
  // Ireland
  [[-6, 52.2], [-6.1, 54], [-7.4, 55.3], [-10, 54.2], [-10.3, 51.8], [-8, 51.6]],
  // Iceland
  [[-24, 65.5], [-22, 66.4], [-15, 66.3], [-13.6, 65], [-18, 63.4], [-22.5, 63.8]],
  // Africa
  [[-17, 21], [-17.2, 14.7], [-15, 11], [-12.5, 7.5], [-7.5, 4.4], [-2, 4.8], [2, 6.2], [4.5, 6.3], [6, 4.3], [8.5, 4.5], [9.8, 2.5], [9.4, -0.5], [11.8, -4], [12.2, -6], [13.4, -11], [11.8, -17], [14.5, -22.5], [15.3, -27], [17, -29.5], [18.4, -34.2], [20, -34.8], [22.5, -34], [26, -33.8], [30, -31.2], [32.5, -28.6], [32.9, -26], [35.5, -24], [35.2, -21], [34.8, -19.8], [37, -17.5], [40.5, -15], [40.5, -10.5], [39.3, -6.8], [39.5, -5], [41.5, -1.6], [43.5, 0.5], [46.5, 3], [48.5, 5.7], [51, 10.5], [51.2, 11.8], [48.5, 11.2], [43.5, 11.6], [42.5, 15], [39, 21], [36.8, 24], [35.5, 27.2], [32.5, 29.9], [30, 31.3], [25, 31.7], [20, 30.6], [19.5, 32], [15.3, 32.3], [11, 33.3], [10.3, 37.1], [8, 36.9], [4, 36.9], [-2, 35.2], [-5.9, 35.8], [-9.8, 30.5], [-13, 27.6], [-17, 21]],
  // Madagascar
  [[44, -25], [47.1, -25], [50.4, -15.6], [49.3, -12], [44.2, -16.4], [43.3, -21.8]],
  // Australia
  [[113.6, -22], [114.2, -26], [115, -34.2], [118, -35], [124, -33.5], [129, -31.6], [132, -32], [135.5, -34.8], [138, -35.6], [140, -38], [145, -38.5], [150, -37.5], [153.6, -28.5], [153, -25], [150, -22], [146, -19], [145.4, -15], [142.5, -10.7], [141.5, -13], [141.5, -17], [140, -17.6], [137, -15.5], [136.7, -12], [132, -11.2], [129, -14.9], [126, -14], [122, -17.5], [121, -19.5], [117, -20.6]],
  // New Zealand
  [[172.7, -34.5], [175, -36.9], [178.5, -37.7], [176.9, -39.6], [175.2, -41.6], [173.8, -41], [172.6, -40.5], [174.6, -39], [173.8, -39.3]],
  [[172.6, -40.6], [174.3, -41.7], [172.8, -43.6], [171.2, -44.9], [169.5, -46.6], [166.5, -46.1], [168.4, -44], [171.3, -42]],
  // Japan
  [[141.1, 41.5], [140, 42.4], [139.9, 42.7], [140.4, 43.3], [141.4, 43.3], [141.7, 44.4], [141.9, 45.4], [142.7, 44.8], [143.8, 44.2], [144.8, 43.9], [145.5, 43.3], [145.1, 42.9], [143.3, 42], [142, 42.4], [141.2, 41.8]],
  [[141.4, 41.3], [141.6, 40.4], [142, 39.5], [141.6, 38.4], [141, 38], [140.9, 37], [140.6, 36.3], [140.8, 35.7], [140, 35], [139.7, 35.3], [139.2, 35.1], [138.8, 34.6], [138.2, 34.6], [137.3, 34.6], [136.9, 34.3], [136.4, 34.2], [135.8, 33.5], [135.1, 33.8], [135.2, 34.6], [134.4, 34.7], [133, 34.4], [132.3, 34.2], [131, 34], [130.9, 34.4], [131.6, 34.7], [132.6, 35.4], [133.4, 35.5], [134.6, 35.6], [135.4, 35.5], [136, 35.9], [136.7, 36.9], [137.2, 37.4], [137.5, 36.8], [138.5, 37.4], [139.4, 38.2], [139.9, 39], [140, 39.9], [139.9, 40.6], [140.3, 41.1]],
  [[130, 33.6], [130.9, 33.9], [131.5, 33.5], [131.9, 32.8], [131.4, 31.4], [130.7, 31], [130.2, 31.2], [130.2, 32.2], [129.8, 32.7], [129.6, 33.2]],
  [[132.6, 33], [133, 33.9], [134, 34.4], [134.7, 34.2], [134.7, 33.8], [134.2, 33.3], [133.6, 33.4], [133, 32.7]],
  // Sakhalin, Taiwan, Philippines, Sri Lanka
  [[142, 46], [143.5, 49], [143.2, 54], [142.3, 54.3], [141.8, 48.5]],
  [[120.1, 23], [121.9, 25.1], [121.5, 22], [120.7, 22]],
  [[120, 18.5], [122.2, 18.5], [124, 13], [121.7, 13.9], [120.6, 14.5]],
  [[122, 7], [125.5, 9.8], [126.6, 7], [125.3, 5.6], [122.5, 7.2]],
  [[79.8, 9.8], [81.9, 7.5], [81, 6], [79.9, 6.5]],
  // Indonesia and New Guinea
  [[95.3, 5.6], [98, 4], [104.6, -2.5], [106, -5.8], [102, -4], [100, -0.5]],
  [[105.2, -6.8], [114.5, -7.8], [114.3, -8.6], [106.5, -7.4]],
  [[109, 1.8], [111.5, 2.8], [116, 6.9], [119, 5.2], [118, 1], [116.5, -2.5], [114.5, -4], [110.5, -3], [109, -0.5]],
  [[119.4, -0.8], [120.8, 1.2], [125, 1.6], [121, -1], [123.3, -4.6], [121.6, -4.9], [120.3, -5.5], [119.4, -3.5]],
  [[131, -1], [138, -1.5], [141, -2.6], [146, -5], [150, -10.5], [144, -7.6], [138, -8.3], [137.5, -5], [132.5, -4]],
  // Caribbean
  [[-85, 21.8], [-80, 23.2], [-74.2, 20.2], [-77.7, 19.9]],
  [[-74.4, 19.8], [-68.4, 18.5], [-70, 18.2], [-74.4, 18.4]],
];

/** Small islands that are too small for the grid but matter for pins. */
const EXTRA_DOTS: [number, number][] = [
  [-155.5, 19.6], [-156.4, 20.8], [-157.9, 21.4], [-159.5, 22], // Hawaiʻi
  [-64.8, 32.3], [57.5, -20.2], [55.5, -21.1], // Bermuda, Mauritius, Réunion
];

function inside(lon: number, lat: number, poly: Poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export interface MapBounds {
  west: number;
  east: number;
  south: number;
  north: number;
}

export const WORLD_BOUNDS: MapBounds = { west: -170, east: 180, south: -56, north: 80 };
export const JAPAN_BOUNDS: MapBounds = { west: 127.5, east: 147, south: 29.5, north: 46.5 };

/** Dots on a regular lon/lat grid wherever the grid point falls on land. */
export function landDots(bounds: MapBounds, step: number): [number, number][] {
  const dots: [number, number][] = [];
  for (let lat = bounds.north - step / 2; lat > bounds.south; lat -= step) {
    for (let lon = bounds.west + step / 2; lon < bounds.east; lon += step) {
      if (WORLD.some((poly) => inside(lon, lat, poly))) dots.push([lon, lat]);
    }
  }
  for (const [lon, lat] of EXTRA_DOTS) {
    if (lon >= bounds.west && lon <= bounds.east && lat >= bounds.south && lat <= bounds.north) dots.push([lon, lat]);
  }
  return dots;
}
