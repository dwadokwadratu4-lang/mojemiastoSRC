export type StreetTier = 'purple' | 'burgundy' | 'secondary' | 'auxiliary';

export type NodeKind = 'roundabout' | 'junction' | 'square' | 'transit' | 'boundary';

export type PastelTone = 'ochre' | 'beige' | 'coral' | 'sage' | 'lavender';

export type SelectionTarget =
  | { kind: 'node'; nodeId: string }
  | { kind: 'building'; buildingId: string }
  | { kind: 'park'; parkId: string }
  | { kind: 'river' };

export interface IntersectionNode {
  id: string;
  name: string;
  shortLabel?: string;
  kind: NodeKind;
  x: number;
  y: number;
  /** Przesunięcie białej kapsułki etykiety względem środka węzła */
  labelDx?: number;
  labelDy?: number;
  labelAlign?: 'start' | 'middle' | 'end';
  /** Czy wyświetlać białą kapsułkę etykiety domyślnie na schemacie */
  showCapsule?: boolean;
  subtitle: string;
  addressHint?: string;
  wikiTitle?: string;
  /** Okrągły węzeł tranzytowy o większym promieniu (np. rondo / dworzec) */
  radius?: number;
  /** Czy węzeł leży na skraju kadru (tylko kotwica do prowadzenia linii) */
  isBoundary?: boolean;
}

export interface StreetEdge {
  id: string;
  name: string;
  from: string;
  to: string;
  tier: StreetTier;
  /** Punkty pośrednie łuków gładkich w przestrzeni 1800x1260 */
  waypoints?: [number, number][];
  /** Pozycja etykiety nazwy ulicy */
  labelPos?: [number, number];
  labelAngle?: number;
  showLabel?: boolean;
  /** Przeprawa przez rzekę Odrę */
  isBridge?: boolean;
  /** Szacowana długość w metrach */
  lengthM?: number;
}

export interface GreenParkZone {
  id: string;
  name: string;
  subtitle: string;
  points: [number, number][];
  cornerRadius: number;
  labelPos: [number, number];
  labelLines?: string[];
  wikiTitle?: string;
}

export interface BuildingModule {
  id: string;
  name: string;
  shortLabel?: string;
  addressNumber?: string;
  street?: string;
  category: string;
  tone: PastelTone;
  /** Typ geometrii: prostokąt o dużym zaokrągleniu, kapsułka lub miękki wielobok */
  shape: 'pill' | 'rounded' | 'poly';
  /** Dla shape: 'pill' | 'rounded' */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rx?: number;
  angle?: number;
  /** Dla shape: 'poly' (wszystkie narożniki wygładzone dużym promieniem) */
  points?: [number, number][];
  polyRadius?: number;
  /** Punkt zakotwiczenia etykiety wewnątrz lub obok modułu */
  labelPos?: [number, number];
  isLandmark?: boolean;
  wikiTitle?: string;
  description?: string;
}

export const MAP_WIDTH = 1800;
export const MAP_HEIGHT = 1260;

export const PASTEL_FILLS: Record<PastelTone, { fill: string; stroke: string; text: string }> = {
  ochre: { fill: '#E9C48C', stroke: '#D8AE70', text: '#4A3415' },
  beige: { fill: '#EADFD0', stroke: '#D6C7B2', text: '#463B2D' },
  coral: { fill: '#E4A69E', stroke: '#D18B82', text: '#4E1F1A' },
  sage: { fill: '#B8D1BE', stroke: '#9CBCA4', text: '#1D3B26' },
  lavender: { fill: '#CFC8E3', stroke: '#B6ADD0', text: '#2E254B' },
};

/**
 * Rzeka Odra (#4FA3D1) — dokładny przebieg ze zrzutów Google Maps:
 * od płn.-zach. (Ostróg / Bulwary Nadodrzańskie), pod Mostem Zamkowym,
 * łukiem na płd.-wsch. pod Mostem kolejowym nad Odrą, w dół wzdłuż ul. Lekarskiej.
 */
export const ODRA_RIVER_POINTS: [number, number][] = [
  [485, -20],
  [615, 130],
  [765, 228],
  [955, 262],
  [1140, 262],
  [1330, 282],
  [1495, 348],
  [1602, 430],
  [1678, 575],
  [1718, 770],
  [1738, 1020],
  [1748, 1280],
];

/**
 * Główna linia kolejowa (PKP Racibórz -> Most kolejowy nad Odrą)
 */
export const RAILWAY_MAIN_POINTS: [number, number][] = [
  [1185, 1280],
  [1295, 1040],
  [1395, 815],
  [1485, 625],
  [1585, 445],
  [1710, 275],
  [1820, 175],
];

export const RAILWAY_SIDING_POINTS: [number, number][][] = [
  [
    [1220, 1280],
    [1325, 1050],
    [1425, 825],
    [1515, 635],
    [1575, 515],
  ],
  [
    [1355, 920],
    [1455, 725],
    [1535, 560],
  ],
  [
    [1415, 835],
    [1495, 765],
    [1570, 745],
  ],
];

/**
 * Tereny zielone w miękkim miętowym odcieniu (#CBE8DF), zawsze z dużym zaokrągleniem narożników
 */
export const GREEN_PARKS: GreenParkZone[] = [
  {
    id: 'park_zamkowy',
    name: 'Park Zamkowy i Wzgórze Zamkowe',
    subtitle: 'Ostróg · Bulwary Nadodrzańskie Prawobrzeżne',
    cornerRadius: 28,
    points: [
      [530, 0],
      [880, 0],
      [965, 110],
      [1095, 145],
      [1110, 222],
      [950, 228],
      [770, 195],
      [630, 105],
    ],
    labelPos: [765, 145],
    labelLines: ['Bulwary Nadodrzańskie', '(Ostróg)'],
    wikiTitle: 'Zamek Piastowski w Raciborzu',
  },
  {
    id: 'park_bulwary_lewe',
    name: 'Bulwary Nadodrzańskie Lewobrzeżne',
    subtitle: 'Skwer przy Pomniku Matki Polki',
    cornerRadius: 24,
    points: [
      [715, 255],
      [965, 290],
      [1112, 292],
      [1105, 362],
      [940, 355],
      [760, 295],
    ],
    labelPos: [925, 325],
    labelLines: ['Bulwary Nadodrzańskie'],
    wikiTitle: 'Odra',
  },
  {
    id: 'park_polmos',
    name: 'Teren po byłym Polmosie',
    subtitle: 'Zieleń nadrzeczna przy ul. Nowomiejskiej',
    cornerRadius: 28,
    points: [
      [1185, 300],
      [1350, 315],
      [1485, 385],
      [1425, 445],
      [1245, 415],
      [1185, 375],
    ],
    labelPos: [1325, 375],
    labelLines: ['Teren po byłym Polmosie'],
  },
  {
    id: 'park_ogerman',
    name: 'Skwer Clausa Ogermana',
    subtitle: 'Zieleń między ul. Karola Miarki a Placem Wolności',
    cornerRadius: 20,
    points: [
      [332, 472],
      [448, 438],
      [462, 512],
      [370, 540],
    ],
    labelPos: [400, 495],
    labelLines: ['Skwer Clausa', 'Ogermana'],
  },
  {
    id: 'park_sybirakow',
    name: 'Skwer Sybiraków i Skwer A. Bernerta',
    subtitle: 'Pas zieleni przy ul. Podwale i ul. Młyńskiej',
    cornerRadius: 18,
    points: [
      [1020, 620],
      [1082, 625],
      [1112, 745],
      [1045, 740],
    ],
    labelPos: [1062, 682],
    labelLines: ['Skwer', 'Sybiraków'],
  },
  {
    id: 'park_moniuszki',
    name: 'Skwer im. Stanisława Moniuszki',
    subtitle: 'Pomnik Stanisława Moniuszki · ul. Basztowa / Drzymały',
    cornerRadius: 20,
    points: [
      [898, 915],
      [1015, 922],
      [995, 982],
      [888, 978],
    ],
    labelPos: [950, 952],
    labelLines: ['Skwer im.', 'S. Moniuszki'],
  },
  {
    id: 'park_stala',
    name: 'Park Kapitana Franciszka Stala',
    subtitle: 'Park miejski między ul. Drzymały a ul. Kolejową',
    cornerRadius: 26,
    points: [
      [1145, 895],
      [1265, 955],
      [1190, 1105],
      [1065, 1020],
    ],
    labelPos: [1165, 1002],
    labelLines: ['Park Kpt.', 'F. Stala'],
  },
  {
    id: 'park_matejki',
    name: 'Rodzinny Ogród Działkowy im. J. Matejki',
    subtitle: 'Zieleń przy ul. Ogrodowej i ul. Lwowskiej',
    cornerRadius: 26,
    points: [
      [15, 1035],
      [180, 990],
      [355, 1185],
      [215, 1255],
      [20, 1190],
    ],
    labelPos: [165, 1135],
    labelLines: ['ROD im. J. Matejki'],
  },
  {
    id: 'park_boisko_sp4',
    name: 'Zieleń szkolna przy SP nr 4 i ZSO nr 1',
    subtitle: 'Tereny rekreacyjne śródmieścia',
    cornerRadius: 16,
    points: [
      [255, 650],
      [330, 625],
      [365, 685],
      [295, 712],
    ],
    labelPos: [310, 668],
    labelLines: ['Teren ZSO 1'],
  },
];

/**
 * Węzły sieci komunikacyjnej (ronda, skrzyżowania, place, dworce i kotwice krawędziowe)
 */
export const INTERSECTION_NODES: Record<string, IntersectionNode> = {
  // === KOTWICE KRAWĘDZIOWE (niewidoczne etykiety, prowadzą osie na obrzeża kadru) ===
  b_rozyckiego_nw: {
    id: 'b_rozyckiego_nw',
    name: 'Wylot ul. Wiktora Różyckiego',
    kind: 'boundary',
    x: 0,
    y: 120,
    isBoundary: true,
    subtitle: 'Kierunek północno-zachodni',
  },
  b_dabrowskiego_nw: {
    id: 'b_dabrowskiego_nw',
    name: 'Wylot ul. Gen. J. Dąbrowskiego',
    kind: 'boundary',
    x: 75,
    y: 0,
    isBoundary: true,
    subtitle: 'Kierunek północno-zachodni',
  },
  b_londzina_nw: {
    id: 'b_londzina_nw',
    name: 'ul. Londzina (kier. Opole / Brzezie)',
    kind: 'boundary',
    x: 195,
    y: 0,
    isBoundary: true,
    subtitle: 'Kierunek północno-zachodni',
  },
  b_reymonta_nw: {
    id: 'b_reymonta_nw',
    name: 'ul. Władysława Reymonta (płn.-zach.)',
    kind: 'boundary',
    x: 375,
    y: 0,
    isBoundary: true,
    subtitle: 'Trasa w kierunku Ostroga / DK45',
  },
  b_zamkowa_n: {
    id: 'b_zamkowa_n',
    name: 'ul. Zamkowa (północ)',
    kind: 'boundary',
    x: 1055,
    y: 0,
    isBoundary: true,
    subtitle: 'Dzielnica Ostróg',
  },
  b_bosacka_n: {
    id: 'b_bosacka_n',
    name: 'Wylot północny (Ostróg / DK45)',
    kind: 'boundary',
    x: 1190,
    y: 0,
    isBoundary: true,
    subtitle: 'Kierunek Opole / Kędzierzyn-Koźle',
  },
  b_bosacka_e: {
    id: 'b_bosacka_e',
    name: 'ul. Bosacka (wschód)',
    kind: 'boundary',
    x: 1800,
    y: 258,
    isBoundary: true,
    subtitle: 'Kierunek Rybnik / Płonia',
  },
  b_stalmacha_w: {
    id: 'b_stalmacha_w',
    name: 'ul. Pawła Stalmacha (zachód)',
    kind: 'boundary',
    x: 0,
    y: 590,
    isBoundary: true,
    subtitle: 'Zachodnie śródmieście',
  },
  b_miarki_w: {
    id: 'b_miarki_w',
    name: 'ul. Karola Miarki (zachód)',
    kind: 'boundary',
    x: 0,
    y: 805,
    isBoundary: true,
    subtitle: 'Kierunek Ocice',
  },
  b_pracy_sw: {
    id: 'b_pracy_sw',
    name: 'ul. Pracy (południowy zachód)',
    kind: 'boundary',
    x: 20,
    y: 945,
    isBoundary: true,
    subtitle: 'Strefa sportowo-usługowa',
  },
  b_lwowska_se: {
    id: 'b_lwowska_se',
    name: 'ul. Lwowska',
    kind: 'boundary',
    x: 295,
    y: 1260,
    isBoundary: true,
    subtitle: 'Południowy zachód',
  },
  b_ogrodowa_s: {
    id: 'b_ogrodowa_s',
    name: 'ul. Ogrodowa (południe)',
    kind: 'boundary',
    x: 530,
    y: 1260,
    isBoundary: true,
    subtitle: 'Południowe śródmieście',
  },
  b_opawska_sw: {
    id: 'b_opawska_sw',
    name: 'ul. Opawska (wylot na Opawę)',
    kind: 'boundary',
    x: 545,
    y: 1260,
    isBoundary: true,
    subtitle: 'Główna arteria w kierunku Czech / Chałupek',
  },
  b_kolejowa_sw: {
    id: 'b_kolejowa_sw',
    name: 'ul. Kolejowa (południe)',
    kind: 'boundary',
    x: 1140,
    y: 1260,
    isBoundary: true,
    subtitle: 'Wzdłuż linii kolejowej w kierunku Chałupek',
  },
  b_1maja_s: {
    id: 'b_1maja_s',
    name: 'ul. 1 Maja (południe)',
    kind: 'boundary',
    x: 1515,
    y: 1260,
    isBoundary: true,
    subtitle: 'Kierunek Studzienna',
  },
  b_piaskowa_e: {
    id: 'b_piaskowa_e',
    name: 'ul. Piaskowa (most na Odrze / wschód)',
    kind: 'boundary',
    x: 1800,
    y: 1010,
    isBoundary: true,
    subtitle: 'Kierunek Płonia / Wodzisław Śląski',
  },

  // === GŁÓWNE WĘZŁY, RONDA I PLACE ŚRÓDMIEŚCIA ===
  n_londzina_stalmacha: {
    id: 'n_londzina_stalmacha',
    name: 'Londzina / Stalmacha',
    kind: 'junction',
    x: 340,
    y: 180,
    labelDx: -14,
    labelDy: -22,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Węzeł północno-zachodni przy przystanku Londzina 01',
    addressHint: 'ul. Księdza Józefa Londzina / ul. Pawła Stalmacha',
  },
  n_stalmacha_dabrowskiego: {
    id: 'n_stalmacha_dabrowskiego',
    name: 'Stalmacha / Dąbrowskiego',
    kind: 'junction',
    x: 185,
    y: 350,
    showCapsule: false,
    subtitle: 'Skrzyżowanie w zachodniej części centrum',
  },
  n_reymonta_drewniana: {
    id: 'n_reymonta_drewniana',
    name: 'Reymonta / Drewniana',
    kind: 'junction',
    x: 590,
    y: 235,
    labelDx: 18,
    labelDy: -22,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Zjazd z ul. Reymonta w stronę Placu Wolności',
    addressHint: 'ul. Władysława Reymonta / ul. Drewniana',
  },
  n_reymonta_kowalska: {
    id: 'n_reymonta_kowalska',
    name: 'Reymonta / Kowalska',
    kind: 'junction',
    x: 775,
    y: 340,
    showCapsule: false,
    subtitle: 'Skrzyżowanie przy Przedszkolu nr 15',
  },
  n_reymonta_odrzanska: {
    id: 'n_reymonta_odrzanska',
    name: 'Reymonta / Odrzańska',
    kind: 'junction',
    x: 925,
    y: 392,
    showCapsule: false,
    subtitle: 'Wlot do Ronda Zamkowego',
  },
  n_plac_wolnosci: {
    id: 'n_plac_wolnosci',
    name: 'Plac Wolności',
    kind: 'roundabout',
    radius: 14,
    x: 472,
    y: 345,
    labelDx: -22,
    labelDy: -8,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Główny węzeł komunikacyjny zachodniego śródmieścia',
    addressHint: 'Plac Wolności',
    wikiTitle: 'Racibórz',
  },
  n_plac_wolnosci_pd: {
    id: 'n_plac_wolnosci_pd',
    name: 'Plac Wolności / Długa',
    kind: 'junction',
    x: 465,
    y: 432,
    showCapsule: false,
    subtitle: 'Rozwidlenie ulic Długiej, Wojska Polskiego i Karola Miarki',
  },
  n_stalmacha_miarki: {
    id: 'n_stalmacha_miarki',
    name: 'Stalmacha / Karola Miarki',
    kind: 'junction',
    x: 315,
    y: 495,
    showCapsule: false,
    subtitle: 'Przy Specjalnym Ośrodku Szkolno-Wychowawczym',
  },
  n_miarki_kasprowicza: {
    id: 'n_miarki_kasprowicza',
    name: 'Karola Miarki / Kasprowicza',
    kind: 'junction',
    x: 205,
    y: 605,
    labelDx: -16,
    labelDy: -18,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Skrzyżowanie przy Zespole Szkół Ogólnokształcących nr 1',
    addressHint: 'ul. Karola Miarki / ul. Jana Kasprowicza',
  },
  n_ogrodowa_bonczyka: {
    id: 'n_ogrodowa_bonczyka',
    name: 'Ogrodowa / Karola Miarki',
    kind: 'junction',
    x: 118,
    y: 690,
    showCapsule: false,
    subtitle: 'Przystanek Ogrodowa / Bończyka',
  },
  n_ogrodowa_pracy: {
    id: 'n_ogrodowa_pracy',
    name: 'Ogrodowa / Pracy',
    kind: 'junction',
    x: 192,
    y: 785,
    labelDx: -18,
    labelDy: 10,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Przystanek Ogrodowa Pracy 03 w pobliżu Biblioteki Publicznej',
    addressHint: 'ul. Ogrodowa / ul. Pracy',
  },
  n_ogrodowa_klasztorna: {
    id: 'n_ogrodowa_klasztorna',
    name: 'Ogrodowa / Klasztorna',
    kind: 'junction',
    x: 302,
    y: 930,
    labelDx: -18,
    labelDy: 12,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Wlot w ul. Klasztorną przy Przychodni Śródmieście',
    addressHint: 'ul. Ogrodowa / ul. Klasztorna',
  },
  n_ogrodowa_odpoczynkowa: {
    id: 'n_ogrodowa_odpoczynkowa',
    name: 'Ogrodowa / Odpoczynkowa',
    kind: 'junction',
    x: 412,
    y: 1085,
    showCapsule: false,
    subtitle: 'Południowy odcinek ul. Ogrodowej',
  },
  n_kasprowicza_klasztorna: {
    id: 'n_kasprowicza_klasztorna',
    name: 'Kasprowicza / Klasztorna',
    kind: 'junction',
    x: 425,
    y: 882,
    showCapsule: false,
    subtitle: 'Skrzyżowanie przy Powiatowym Centrum Pomocy Rodzinie',
  },
  n_wojska_klasztorna: {
    id: 'n_wojska_klasztorna',
    name: 'Wojska Polskiego / Klasztorna',
    kind: 'junction',
    x: 560,
    y: 825,
    labelDx: -14,
    labelDy: -18,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Węzeł przy Towarzystwie Gimnastycznym „Sokół”',
    addressHint: 'ul. Wojska Polskiego / ul. Klasztorna',
  },
  n_wojska_ludwika: {
    id: 'n_wojska_ludwika',
    name: 'Wojska Polskiego / Ludwika',
    kind: 'junction',
    x: 615,
    y: 930,
    showCapsule: false,
    subtitle: 'Zjazd w ul. Ludwika i ul. Wileńską',
  },
  n_opawska_drzymaly: {
    id: 'n_opawska_drzymaly',
    name: 'Opawska / Wojska Polskiego',
    kind: 'junction',
    x: 695,
    y: 985,
    labelDx: 0,
    labelDy: 28,
    labelAlign: 'middle',
    showCapsule: true,
    subtitle: 'Główne skrzyżowanie południowe ul. Opawskiej, Browarnej i Drzymały',
    addressHint: 'ul. Opawska / ul. Wojska Polskiego / ul. Michała Drzymały',
  },
  n_chopina_kowalska: {
    id: 'n_chopina_kowalska',
    name: 'Chopina / Kowalska',
    kind: 'junction',
    x: 720,
    y: 488,
    showCapsule: false,
    subtitle: 'Przy Muzeum w Raciborzu',
  },
  n_chopina_browarna: {
    id: 'n_chopina_browarna',
    name: 'Chopina / Browarna',
    kind: 'junction',
    x: 830,
    y: 545,
    showCapsule: false,
    subtitle: 'Północne wejście w ul. Browarną',
  },
  n_chopina_odrzanska: {
    id: 'n_chopina_odrzanska',
    name: 'Odrzańska / Chopina',
    kind: 'junction',
    x: 922,
    y: 582,
    showCapsule: false,
    subtitle: 'Przy Przedszkolu nr 15 i wlocie na Plac Targowy',
  },
  n_dluga_rzeznicza: {
    id: 'n_dluga_rzeznicza',
    name: 'Długa / Rzeźnicza',
    kind: 'junction',
    x: 660,
    y: 555,
    labelDx: -10,
    labelDy: 24,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Deptak śródmiejski w okolicy Muzeum i Warsztatów Terapii Zajęciowej',
    addressHint: 'ul. Długa / ul. Rzeźnicza',
  },
  n_browarna_rzeznicza: {
    id: 'n_browarna_rzeznicza',
    name: 'Browarna / Rzeźnicza',
    kind: 'junction',
    x: 812,
    y: 600,
    showCapsule: false,
    subtitle: 'Przecięcie deptaka ul. Rzeźniczej z ul. Browarną',
  },
  n_browarna_dluga: {
    id: 'n_browarna_dluga',
    name: 'Browarna / Długa (Rynek)',
    kind: 'junction',
    x: 795,
    y: 645,
    showCapsule: false,
    subtitle: 'Zachodnia pierzeja raciborskiego Rynku',
  },
  n_rynek: {
    id: 'n_rynek',
    name: 'Rynek / Kolumna Matki Boskiej',
    shortLabel: 'Rynek',
    kind: 'square',
    radius: 13,
    x: 895,
    y: 678,
    labelDx: -14,
    labelDy: 24,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Historyczny Rynek Główny z Kolumną Matki Boskiej i Kościołem św. Jakuba',
    addressHint: 'Rynek',
    wikiTitle: 'Rynek w Raciborzu',
  },
  n_odrzanska_rzeznicza: {
    id: 'n_odrzanska_rzeznicza',
    name: 'Odrzańska / Rzeźnicza',
    kind: 'junction',
    x: 908,
    y: 625,
    labelDx: 22,
    labelDy: -28,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Narożnik Rynku i Hali Targowej',
    addressHint: 'ul. Odrzańska / ul. Rzeźnicza',
  },
  n_browarna_solna: {
    id: 'n_browarna_solna',
    name: 'Browarna / Solna',
    kind: 'junction',
    x: 760,
    y: 760,
    showCapsule: false,
    subtitle: 'Skrzyżowanie w kierunku ul. Nowej i Opawskiej',
  },
  n_nowa_solna: {
    id: 'n_nowa_solna',
    name: 'Nowa / Solna',
    kind: 'junction',
    x: 878,
    y: 778,
    showCapsule: false,
    subtitle: 'Południowo-wschodni narożnik starego miasta',
  },
  n_nowa_dlugosza: {
    id: 'n_nowa_dlugosza',
    name: 'Plac Jana Długosza',
    kind: 'square',
    x: 866,
    y: 842,
    labelDx: -14,
    labelDy: -12,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Dawny plac miejski przy Kościele WNMP (Farze)',
    addressHint: 'Plac Jana Długosza',
  },
  n_nowa_basztowa: {
    id: 'n_nowa_basztowa',
    name: 'Nowa / Basztowa',
    kind: 'junction',
    x: 852,
    y: 922,
    showCapsule: false,
    subtitle: 'Przy Skwerze im. Stanisława Moniuszki',
  },
  n_nowa_drzymaly: {
    id: 'n_nowa_drzymaly',
    name: 'Nowa / Opawska / Drzymały',
    kind: 'junction',
    x: 838,
    y: 992,
    showCapsule: false,
    subtitle: 'Węzeł przy Urzędzie Skarbowym',
  },
  n_mickiewicza_szewska: {
    id: 'n_mickiewicza_szewska',
    name: 'Mickiewicza / Szewska',
    kind: 'junction',
    x: 985,
    y: 735,
    labelDx: 10,
    labelDy: 24,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Skrzyżowanie przy Kościele Wniebowzięcia NMP',
    addressHint: 'ul. Adama Mickiewicza / ul. Szewska',
  },
  n_mickiewicza_mlynska: {
    id: 'n_mickiewicza_mlynska',
    name: 'Mickiewicza / Młyńska',
    kind: 'junction',
    x: 1052,
    y: 754,
    showCapsule: false,
    subtitle: 'Skrzyżowanie przy PKO BP i Skwerze A. Bernerta',
  },
  n_drzymaly_basztowa: {
    id: 'n_drzymaly_basztowa',
    name: 'Drzymały / Basztowa',
    kind: 'junction',
    x: 1002,
    y: 968,
    labelDx: 14,
    labelDy: 22,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Skrzyżowanie przy Skwerze Moniuszki i Parku F. Stala',
    addressHint: 'ul. Michała Drzymały / ul. Basztowa',
  },
  n_drzymaly_sejmowa: {
    id: 'n_drzymaly_sejmowa',
    name: 'Drzymały / Sejmowa',
    kind: 'junction',
    x: 1085,
    y: 878,
    showCapsule: false,
    subtitle: 'Przy Parku Kapitana Franciszka Stala',
  },
  n_podwale_drzymaly: {
    id: 'n_podwale_drzymaly',
    name: 'Podwale / Mickiewicza',
    kind: 'junction',
    x: 1122,
    y: 785,
    labelDx: -14,
    labelDy: -16,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Południowy węzeł ul. Podwale przy Kauflandzie',
    addressHint: 'ul. Podwale / ul. Adama Mickiewicza / ul. Michała Drzymały',
  },
  n_podwale_urzad: {
    id: 'n_podwale_urzad',
    name: 'Podwale / Urząd Miasta',
    kind: 'junction',
    x: 1080,
    y: 625,
    labelDx: 16,
    labelDy: -14,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Węzeł przy Urzędzie Miasta Racibórz i wjeździe na dworzec PKS',
    addressHint: 'ul. Króla Stefana Batorego / ul. Podwale',
  },
  n_rondo_zamkowe: {
    id: 'n_rondo_zamkowe',
    name: 'Rondo Zamkowe / Reymonta',
    kind: 'roundabout',
    radius: 16,
    x: 1045,
    y: 412,
    labelDx: -26,
    labelDy: -52,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Główne owalne rondo śródmieścia łączące Reymonta, Most Zamkowy, Nowomiejską i Podwale',
    addressHint: 'ul. Władysława Reymonta / ul. Nowomiejska / ul. Podwale',
  },
  n_most_zamkowy: {
    id: 'n_most_zamkowy',
    name: 'Most Zamkowy na Odrze',
    kind: 'transit',
    radius: 11,
    x: 1142,
    y: 262,
    labelDx: -16,
    labelDy: -12,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Główna przeprawa drogowa przez Odrę łącząca śródmieście z Ostrogiem',
    addressHint: 'Most Zamkowy · Rzeka Odra',
    wikiTitle: 'Odra',
  },
  n_rondo_bosacka: {
    id: 'n_rondo_bosacka',
    name: 'Rondo przy Zamku / Bosacka',
    kind: 'roundabout',
    radius: 15,
    x: 1168,
    y: 128,
    labelDx: 22,
    labelDy: -18,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Rondo na prawym brzegu Odry w dzielnicy Ostróg',
    addressHint: 'ul. Bosacka / ul. Zamkowa',
  },
  n_zamkowa_zamek: {
    id: 'n_zamkowa_zamek',
    name: 'Zamkowa / Zamek Piastowski',
    kind: 'junction',
    x: 1055,
    y: 128,
    showCapsule: false,
    subtitle: 'Dojazd do Zamku Piastowskiego i Browaru Zamkowego',
  },
  n_bosacka_cygarowa: {
    id: 'n_bosacka_cygarowa',
    name: 'Bosacka / Cygarowa',
    kind: 'junction',
    x: 1625,
    y: 215,
    labelDx: -10,
    labelDy: -20,
    labelAlign: 'middle',
    showCapsule: true,
    subtitle: 'Węzeł handlowy na Ostrogu w rejonie Lidla i KiDe Ceramika',
    addressHint: 'ul. Bosacka / ul. Cygarowa',
  },
  n_nowomiejska_srodkowa: {
    id: 'n_nowomiejska_srodkowa',
    name: 'Nowomiejska / Środkowa',
    kind: 'junction',
    x: 1295,
    y: 465,
    showCapsule: false,
    subtitle: 'Skrzyżowanie w rejonie Aldi i ul. Środkowej',
  },
  n_nowomiejska_pocztowa: {
    id: 'n_nowomiejska_pocztowa',
    name: 'Nowomiejska / Pocztowa',
    kind: 'junction',
    x: 1445,
    y: 495,
    labelDx: 18,
    labelDy: -12,
    labelAlign: 'start',
    showCapsule: true,
    subtitle: 'Łuk arterii Nowomiejskiej przechodzący w ul. Pocztową',
    addressHint: 'ul. Nowomiejska / ul. Pocztowa',
  },
  n_pocztowa_pks: {
    id: 'n_pocztowa_pks',
    name: 'Pocztowa / PKS Racibórz',
    kind: 'junction',
    x: 1435,
    y: 635,
    showCapsule: false,
    subtitle: 'Wjazd na stanowiska autobusowe PKS Racibórz',
  },
  n_dworzec_pkp: {
    id: 'n_dworzec_pkp',
    name: 'Dworzec PKP / Pocztowa',
    kind: 'transit',
    radius: 15,
    x: 1372,
    y: 785,
    labelDx: -20,
    labelDy: 26,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Główny węzeł kolejowy i przesiadkowy miasta Racibórz',
    addressHint: 'Plac Dworcowy / ul. Pocztowa 1',
    wikiTitle: 'Racibórz (stacja kolejowa)',
  },
  n_kolejowa_piaskowa: {
    id: 'n_kolejowa_piaskowa',
    name: 'Kolejowa / Piaskowa',
    kind: 'junction',
    x: 1318,
    y: 902,
    labelDx: -18,
    labelDy: -14,
    labelAlign: 'end',
    showCapsule: true,
    subtitle: 'Skrzyżowanie przy przejeździe kolejowym i Urban Labie',
    addressHint: 'ul. Kolejowa / ul. Piaskowa',
  },
  n_piaskowa_1maja: {
    id: 'n_piaskowa_1maja',
    name: 'Piaskowa / 1 Maja',
    kind: 'junction',
    x: 1575,
    y: 960,
    labelDx: 0,
    labelDy: -22,
    labelAlign: 'middle',
    showCapsule: true,
    subtitle: 'Węzeł komunikacyjny we wschodniej części śródmieścia',
    addressHint: 'ul. Piaskowa / ul. 1 Maja',
  },
  n_piaskowa_lekarska: {
    id: 'n_piaskowa_lekarska',
    name: 'Piaskowa / Lekarska',
    kind: 'junction',
    x: 1685,
    y: 985,
    showCapsule: false,
    subtitle: 'Skrzyżowanie nad Odrą przed mostem na ul. Piaskowej',
  },
  n_srodkowa_pks: {
    id: 'n_srodkowa_pks',
    name: 'Środkowa / PKS',
    kind: 'junction',
    x: 1275,
    y: 625,
    showCapsule: false,
    subtitle: 'Dojazd do Urzędu Miasta i dworca PKS',
  },
};

/**
 * Siatka ulic i osi komunikacyjnych (4 poziomy hierarchii)
 */
export const STREET_EDGES: StreetEdge[] = [
  // === TIER 1A: GŁÓWNE OSIE W GŁĘBOKIM FIOLECIE (#4A2E8C) ===
  {
    id: 'st_reymonta_1',
    name: 'ul. Władysława Reymonta',
    from: 'b_reymonta_nw',
    to: 'n_reymonta_drewniana',
    tier: 'purple',
    waypoints: [[480, 125]],
    labelPos: [472, 100],
    labelAngle: 44,
    showLabel: true,
    lengthM: 310,
  },
  {
    id: 'st_reymonta_2',
    name: 'ul. Władysława Reymonta',
    from: 'n_reymonta_drewniana',
    to: 'n_reymonta_kowalska',
    tier: 'purple',
    waypoints: [[675, 300]],
    labelPos: [688, 286],
    labelAngle: 29,
    showLabel: true,
    lengthM: 215,
  },
  {
    id: 'st_reymonta_3',
    name: 'ul. Władysława Reymonta',
    from: 'n_reymonta_kowalska',
    to: 'n_reymonta_odrzanska',
    tier: 'purple',
    lengthM: 160,
  },
  {
    id: 'st_reymonta_4',
    name: 'ul. Władysława Reymonta',
    from: 'n_reymonta_odrzanska',
    to: 'n_rondo_zamkowe',
    tier: 'purple',
    lengthM: 120,
  },
  {
    id: 'st_londzina_1',
    name: 'ul. Ks. Józefa Londzina',
    from: 'b_londzina_nw',
    to: 'n_londzina_stalmacha',
    tier: 'purple',
    lengthM: 230,
  },
  {
    id: 'st_londzina_2',
    name: 'ul. Ks. Józefa Londzina',
    from: 'n_londzina_stalmacha',
    to: 'n_plac_wolnosci',
    tier: 'purple',
    labelPos: [388, 272],
    labelAngle: 51,
    showLabel: true,
    lengthM: 215,
  },
  {
    id: 'st_wolnosci_stem',
    name: 'Plac Wolności',
    from: 'n_plac_wolnosci',
    to: 'n_plac_wolnosci_pd',
    tier: 'purple',
    lengthM: 90,
  },
  {
    id: 'st_wojska_1',
    name: 'ul. Wojska Polskiego',
    from: 'n_plac_wolnosci_pd',
    to: 'n_wojska_klasztorna',
    tier: 'purple',
    waypoints: [[518, 635]],
    labelPos: [504, 650],
    labelAngle: 76,
    showLabel: true,
    lengthM: 405,
  },
  {
    id: 'st_wojska_2',
    name: 'ul. Wojska Polskiego',
    from: 'n_wojska_klasztorna',
    to: 'n_wojska_ludwika',
    tier: 'purple',
    lengthM: 120,
  },
  {
    id: 'st_wojska_3',
    name: 'ul. Wojska Polskiego',
    from: 'n_wojska_ludwika',
    to: 'n_opawska_drzymaly',
    tier: 'purple',
    lengthM: 100,
  },
  {
    id: 'st_opawska_sw',
    name: 'ul. Opawska',
    from: 'b_opawska_sw',
    to: 'n_opawska_drzymaly',
    tier: 'purple',
    waypoints: [[625, 1110]],
    labelPos: [604, 1106],
    labelAngle: -56,
    showLabel: true,
    lengthM: 315,
  },
  {
    id: 'st_drzymaly_1',
    name: 'ul. Michała Drzymały',
    from: 'n_opawska_drzymaly',
    to: 'n_nowa_drzymaly',
    tier: 'purple',
    lengthM: 145,
  },
  {
    id: 'st_drzymaly_2',
    name: 'ul. Michała Drzymały',
    from: 'n_nowa_drzymaly',
    to: 'n_drzymaly_basztowa',
    tier: 'purple',
    labelPos: [926, 995],
    labelAngle: -8,
    showLabel: true,
    lengthM: 165,
  },
  {
    id: 'st_drzymaly_3',
    name: 'ul. Michała Drzymały',
    from: 'n_drzymaly_basztowa',
    to: 'n_drzymaly_sejmowa',
    tier: 'purple',
    lengthM: 125,
  },
  {
    id: 'st_drzymaly_4',
    name: 'ul. Michała Drzymały',
    from: 'n_drzymaly_sejmowa',
    to: 'n_podwale_drzymaly',
    tier: 'purple',
    labelPos: [1118, 845],
    labelAngle: -68,
    showLabel: true,
    lengthM: 105,
  },
  {
    id: 'st_podwale_1',
    name: 'ul. Podwale',
    from: 'n_rondo_zamkowe',
    to: 'n_podwale_urzad',
    tier: 'purple',
    lengthM: 215,
  },
  {
    id: 'st_podwale_2',
    name: 'ul. Podwale',
    from: 'n_podwale_urzad',
    to: 'n_podwale_drzymaly',
    tier: 'purple',
    labelPos: [1082, 706],
    labelAngle: 76,
    showLabel: true,
    lengthM: 165,
  },
  {
    id: 'st_chopina_1',
    name: 'ul. Fryderyka Chopina',
    from: 'n_plac_wolnosci',
    to: 'n_chopina_kowalska',
    tier: 'purple',
    labelPos: [615, 412],
    labelAngle: 30,
    showLabel: true,
    lengthM: 285,
  },
  {
    id: 'st_chopina_2',
    name: 'ul. Fryderyka Chopina',
    from: 'n_chopina_kowalska',
    to: 'n_chopina_browarna',
    tier: 'purple',
    lengthM: 125,
  },
  {
    id: 'st_chopina_3',
    name: 'ul. Fryderyka Chopina',
    from: 'n_chopina_browarna',
    to: 'n_chopina_odrzanska',
    tier: 'purple',
    lengthM: 100,
  },
  {
    id: 'st_bosacka_1',
    name: 'ul. Bosacka',
    from: 'n_rondo_bosacka',
    to: 'n_bosacka_cygarowa',
    tier: 'purple',
    waypoints: [[1405, 165]],
    labelPos: [1400, 148],
    labelAngle: 11,
    showLabel: true,
    lengthM: 465,
  },
  {
    id: 'st_bosacka_2',
    name: 'ul. Bosacka',
    from: 'n_bosacka_cygarowa',
    to: 'b_bosacka_e',
    tier: 'purple',
    lengthM: 180,
  },

  // === TIER 1B: GŁÓWNE OSIE W BORDO (#9E2A5B) ===
  {
    id: 'st_most_zamkowy_n',
    name: 'Most Zamkowy',
    from: 'n_rondo_bosacka',
    to: 'n_most_zamkowy',
    tier: 'burgundy',
    lengthM: 135,
  },
  {
    id: 'st_most_zamkowy_s',
    name: 'Most Zamkowy',
    from: 'n_most_zamkowy',
    to: 'n_rondo_zamkowe',
    tier: 'burgundy',
    isBridge: true,
    waypoints: [[1132, 345]],
    lengthM: 165,
  },
  {
    id: 'st_nowomiejska_1',
    name: 'ul. Nowomiejska',
    from: 'n_rondo_zamkowe',
    to: 'n_nowomiejska_srodkowa',
    tier: 'burgundy',
    waypoints: [[1185, 455]],
    labelPos: [1205, 444],
    labelAngle: 8,
    showLabel: true,
    lengthM: 255,
  },
  {
    id: 'st_nowomiejska_2',
    name: 'ul. Nowomiejska',
    from: 'n_nowomiejska_srodkowa',
    to: 'n_nowomiejska_pocztowa',
    tier: 'burgundy',
    waypoints: [[1385, 462]],
    lengthM: 155,
  },
  {
    id: 'st_pocztowa_1',
    name: 'ul. Pocztowa',
    from: 'n_nowomiejska_pocztowa',
    to: 'n_pocztowa_pks',
    tier: 'burgundy',
    waypoints: [[1462, 558]],
    labelPos: [1474, 560],
    labelAngle: -78,
    showLabel: true,
    lengthM: 145,
  },
  {
    id: 'st_pocztowa_2',
    name: 'ul. Pocztowa',
    from: 'n_pocztowa_pks',
    to: 'n_dworzec_pkp',
    tier: 'burgundy',
    lengthM: 165,
  },
  {
    id: 'st_kolejowa_1',
    name: 'ul. Kolejowa',
    from: 'n_dworzec_pkp',
    to: 'n_kolejowa_piaskowa',
    tier: 'burgundy',
    lengthM: 130,
  },
  {
    id: 'st_kolejowa_2',
    name: 'ul. Kolejowa',
    from: 'n_kolejowa_piaskowa',
    to: 'b_kolejowa_sw',
    tier: 'burgundy',
    labelPos: [1215, 1110],
    labelAngle: -64,
    showLabel: true,
    lengthM: 400,
  },
  {
    id: 'st_piaskowa_1',
    name: 'ul. Piaskowa',
    from: 'n_kolejowa_piaskowa',
    to: 'n_piaskowa_1maja',
    tier: 'burgundy',
    labelPos: [1455, 918],
    labelAngle: 13,
    showLabel: true,
    lengthM: 265,
  },
  {
    id: 'st_piaskowa_2',
    name: 'ul. Piaskowa',
    from: 'n_piaskowa_1maja',
    to: 'n_piaskowa_lekarska',
    tier: 'burgundy',
    lengthM: 115,
  },
  {
    id: 'st_piaskowa_3',
    name: 'ul. Piaskowa (most)',
    from: 'n_piaskowa_lekarska',
    to: 'b_piaskowa_e',
    tier: 'burgundy',
    isBridge: true,
    lengthM: 120,
  },
  {
    id: 'st_dluga_1',
    name: 'ul. Długa',
    from: 'n_plac_wolnosci_pd',
    to: 'n_dluga_rzeznicza',
    tier: 'burgundy',
    labelPos: [565, 508],
    labelAngle: 32,
    showLabel: true,
    lengthM: 230,
  },
  {
    id: 'st_dluga_2',
    name: 'ul. Długa',
    from: 'n_dluga_rzeznicza',
    to: 'n_browarna_dluga',
    tier: 'burgundy',
    lengthM: 165,
  },
  {
    id: 'st_rynek_dluga',
    name: 'Rynek',
    from: 'n_browarna_dluga',
    to: 'n_rynek',
    tier: 'burgundy',
    lengthM: 105,
  },
  {
    id: 'st_mickiewicza_1',
    name: 'ul. Adama Mickiewicza',
    from: 'n_rynek',
    to: 'n_mickiewicza_szewska',
    tier: 'burgundy',
    lengthM: 110,
  },
  {
    id: 'st_mickiewicza_2',
    name: 'ul. Adama Mickiewicza',
    from: 'n_mickiewicza_szewska',
    to: 'n_mickiewicza_mlynska',
    tier: 'burgundy',
    labelPos: [1022, 728],
    labelAngle: 16,
    showLabel: true,
    lengthM: 70,
  },
  {
    id: 'st_mickiewicza_3',
    name: 'ul. Adama Mickiewicza',
    from: 'n_mickiewicza_mlynska',
    to: 'n_podwale_drzymaly',
    tier: 'burgundy',
    lengthM: 78,
  },
  {
    id: 'st_odrzanska_1',
    name: 'ul. Odrzańska',
    from: 'n_reymonta_odrzanska',
    to: 'n_chopina_odrzanska',
    tier: 'burgundy',
    labelPos: [954, 495],
    labelAngle: -88,
    showLabel: true,
    lengthM: 192,
  },
  {
    id: 'st_odrzanska_2',
    name: 'ul. Odrzańska',
    from: 'n_chopina_odrzanska',
    to: 'n_odrzanska_rzeznicza',
    tier: 'burgundy',
    lengthM: 45,
  },
  {
    id: 'st_odrzanska_3',
    name: 'ul. Odrzańska / Rynek',
    from: 'n_odrzanska_rzeznicza',
    to: 'n_rynek',
    tier: 'burgundy',
    lengthM: 55,
  },
  {
    id: 'st_bosacka_n_exit',
    name: 'Aleja / Ostróg',
    from: 'n_rondo_bosacka',
    to: 'b_bosacka_n',
    tier: 'burgundy',
    lengthM: 130,
  },

  // === TIER 2: DROGI DRUGORZĘDNE / LOKALNE (#4B79A8) ===
  {
    id: 'st_stalmacha_1',
    name: 'ul. Pawła Stalmacha',
    from: 'b_stalmacha_w',
    to: 'n_stalmacha_dabrowskiego',
    tier: 'secondary',
    waypoints: [[95, 470]],
    labelPos: [108, 435],
    labelAngle: -52,
    showLabel: true,
    lengthM: 300,
  },
  {
    id: 'st_stalmacha_2',
    name: 'ul. Pawła Stalmacha',
    from: 'n_stalmacha_dabrowskiego',
    to: 'n_londzina_stalmacha',
    tier: 'secondary',
    lengthM: 230,
  },
  {
    id: 'st_stalmacha_connect',
    name: 'ul. Stalmacha',
    from: 'n_stalmacha_dabrowskiego',
    to: 'n_stalmacha_miarki',
    tier: 'secondary',
    lengthM: 195,
  },
  {
    id: 'st_miarki_1',
    name: 'ul. Karola Miarki',
    from: 'n_plac_wolnosci_pd',
    to: 'n_stalmacha_miarki',
    tier: 'secondary',
    lengthM: 165,
  },
  {
    id: 'st_miarki_2',
    name: 'ul. Karola Miarki',
    from: 'n_stalmacha_miarki',
    to: 'n_miarki_kasprowicza',
    tier: 'secondary',
    labelPos: [255, 535],
    labelAngle: -45,
    showLabel: true,
    lengthM: 155,
  },
  {
    id: 'st_miarki_3',
    name: 'ul. Karola Miarki',
    from: 'n_miarki_kasprowicza',
    to: 'n_ogrodowa_bonczyka',
    tier: 'secondary',
    lengthM: 120,
  },
  {
    id: 'st_miarki_4',
    name: 'ul. Karola Miarki',
    from: 'n_ogrodowa_bonczyka',
    to: 'b_miarki_w',
    tier: 'secondary',
    lengthM: 165,
  },
  {
    id: 'st_ogrodowa_1',
    name: 'ul. Ogrodowa',
    from: 'n_ogrodowa_bonczyka',
    to: 'n_ogrodowa_pracy',
    tier: 'secondary',
    lengthM: 120,
  },
  {
    id: 'st_ogrodowa_2',
    name: 'ul. Ogrodowa',
    from: 'n_ogrodowa_pracy',
    to: 'n_ogrodowa_klasztorna',
    tier: 'secondary',
    labelPos: [262, 852],
    labelAngle: 52,
    showLabel: true,
    lengthM: 185,
  },
  {
    id: 'st_ogrodowa_3',
    name: 'ul. Ogrodowa',
    from: 'n_ogrodowa_klasztorna',
    to: 'n_ogrodowa_odpoczynkowa',
    tier: 'secondary',
    lengthM: 190,
  },
  {
    id: 'st_ogrodowa_4',
    name: 'ul. Ogrodowa',
    from: 'n_ogrodowa_odpoczynkowa',
    to: 'b_ogrodowa_s',
    tier: 'secondary',
    lengthM: 210,
  },
  {
    id: 'st_klasztorna_1',
    name: 'ul. Klasztorna',
    from: 'n_ogrodowa_klasztorna',
    to: 'n_kasprowicza_klasztorna',
    tier: 'secondary',
    lengthM: 132,
  },
  {
    id: 'st_klasztorna_2',
    name: 'ul. Klasztorna',
    from: 'n_kasprowicza_klasztorna',
    to: 'n_wojska_klasztorna',
    tier: 'secondary',
    labelPos: [495, 840],
    labelAngle: -23,
    showLabel: true,
    lengthM: 148,
  },
  {
    id: 'st_browarna_1',
    name: 'ul. Browarna',
    from: 'n_chopina_browarna',
    to: 'n_browarna_rzeznicza',
    tier: 'secondary',
    lengthM: 58,
  },
  {
    id: 'st_browarna_2',
    name: 'ul. Browarna',
    from: 'n_browarna_rzeznicza',
    to: 'n_browarna_dluga',
    tier: 'secondary',
    lengthM: 48,
  },
  {
    id: 'st_browarna_3',
    name: 'ul. Browarna',
    from: 'n_browarna_dluga',
    to: 'n_browarna_solna',
    tier: 'secondary',
    labelPos: [762, 706],
    labelAngle: -73,
    showLabel: true,
    lengthM: 120,
  },
  {
    id: 'st_browarna_4',
    name: 'ul. Browarna',
    from: 'n_browarna_solna',
    to: 'n_opawska_drzymaly',
    tier: 'secondary',
    waypoints: [[730, 865]],
    lengthM: 235,
  },
  {
    id: 'st_solna_1',
    name: 'ul. Solna',
    from: 'n_wojska_klasztorna',
    to: 'n_browarna_solna',
    tier: 'secondary',
    waypoints: [[645, 745]],
    lengthM: 215,
  },
  {
    id: 'st_solna_2',
    name: 'ul. Solna',
    from: 'n_browarna_solna',
    to: 'n_nowa_solna',
    tier: 'secondary',
    labelPos: [822, 756],
    labelAngle: 8,
    showLabel: true,
    lengthM: 120,
  },
  {
    id: 'st_nowa_1',
    name: 'ul. Nowa',
    from: 'n_rynek',
    to: 'n_nowa_solna',
    tier: 'secondary',
    lengthM: 102,
  },
  {
    id: 'st_nowa_2',
    name: 'ul. Nowa',
    from: 'n_nowa_solna',
    to: 'n_nowa_dlugosza',
    tier: 'secondary',
    lengthM: 66,
  },
  {
    id: 'st_nowa_3',
    name: 'ul. Nowa',
    from: 'n_nowa_dlugosza',
    to: 'n_nowa_basztowa',
    tier: 'secondary',
    lengthM: 82,
  },
  {
    id: 'st_nowa_4',
    name: 'ul. Nowa',
    from: 'n_nowa_basztowa',
    to: 'n_nowa_drzymaly',
    tier: 'secondary',
    lengthM: 72,
  },
  {
    id: 'st_basztowa_1',
    name: 'ul. Basztowa',
    from: 'n_nowa_basztowa',
    to: 'n_drzymaly_basztowa',
    tier: 'secondary',
    waypoints: [[955, 918]],
    labelPos: [942, 906],
    labelAngle: 12,
    showLabel: true,
    lengthM: 162,
  },
  {
    id: 'st_zamkowa_1',
    name: 'ul. Zamkowa',
    from: 'n_rondo_bosacka',
    to: 'n_zamkowa_zamek',
    tier: 'secondary',
    labelPos: [1108, 114],
    labelAngle: 0,
    showLabel: true,
    lengthM: 115,
  },
  {
    id: 'st_zamkowa_2',
    name: 'ul. Zamkowa',
    from: 'n_zamkowa_zamek',
    to: 'b_zamkowa_n',
    tier: 'secondary',
    lengthM: 130,
  },
  {
    id: 'st_drewniana',
    name: 'ul. Drewniana',
    from: 'n_plac_wolnosci',
    to: 'n_reymonta_drewniana',
    tier: 'secondary',
    labelPos: [535, 304],
    labelAngle: -43,
    showLabel: true,
    lengthM: 165,
  },
  {
    id: 'st_1maja',
    name: 'ul. 1 Maja',
    from: 'n_piaskowa_1maja',
    to: 'b_1maja_s',
    tier: 'secondary',
    labelPos: [1525, 1120],
    labelAngle: -78,
    showLabel: true,
    lengthM: 305,
  },

  // === TIER 3: CIENKIE SZARE DROGI POMOCNICZE (#B5B0A8) ===
  {
    id: 'st_rozyckiego',
    name: 'ul. Wiktora Różyckiego',
    from: 'b_rozyckiego_nw',
    to: 'n_londzina_stalmacha',
    tier: 'auxiliary',
    waypoints: [[145, 72], [235, 95]],
    labelPos: [108, 86],
    labelAngle: -32,
    showLabel: true,
    lengthM: 360,
  },
  {
    id: 'st_dabrowskiego',
    name: 'ul. Gen. J. Dąbrowskiego',
    from: 'b_dabrowskiego_nw',
    to: 'n_stalmacha_dabrowskiego',
    tier: 'auxiliary',
    labelPos: [120, 175],
    labelAngle: 72,
    showLabel: true,
    lengthM: 365,
  },
  {
    id: 'st_kasprowicza_1',
    name: 'ul. Jana Kasprowicza',
    from: 'n_miarki_kasprowicza',
    to: 'n_kasprowicza_klasztorna',
    tier: 'auxiliary',
    labelPos: [318, 764],
    labelAngle: 52,
    showLabel: true,
    lengthM: 355,
  },
  {
    id: 'st_pracy',
    name: 'ul. Pracy',
    from: 'b_pracy_sw',
    to: 'n_ogrodowa_pracy',
    tier: 'auxiliary',
    labelPos: [102, 855],
    labelAngle: -43,
    showLabel: true,
    lengthM: 235,
  },
  {
    id: 'st_lwowska',
    name: 'ul. Lwowska',
    from: 'n_ogrodowa_odpoczynkowa',
    to: 'b_lwowska_se',
    tier: 'auxiliary',
    waypoints: [[205, 1140]],
    labelPos: [185, 1082],
    labelAngle: 44,
    showLabel: true,
    lengthM: 340,
  },
  {
    id: 'st_ludwika',
    name: 'ul. Ludwika',
    from: 'n_kasprowicza_klasztorna',
    to: 'n_wojska_ludwika',
    tier: 'auxiliary',
    waypoints: [[470, 1030]],
    lengthM: 280,
  },
  {
    id: 'st_rzeznicza_1',
    name: 'ul. Rzeźnicza',
    from: 'n_dluga_rzeznicza',
    to: 'n_browarna_rzeznicza',
    tier: 'auxiliary',
    lengthM: 158,
  },
  {
    id: 'st_rzeznicza_2',
    name: 'ul. Rzeźnicza',
    from: 'n_browarna_rzeznicza',
    to: 'n_odrzanska_rzeznicza',
    tier: 'auxiliary',
    lengthM: 100,
  },
  {
    id: 'st_kowalska',
    name: 'ul. Kowalska',
    from: 'n_reymonta_kowalska',
    to: 'n_chopina_kowalska',
    tier: 'auxiliary',
    labelPos: [760, 422],
    labelAngle: -72,
    showLabel: true,
    lengthM: 158,
  },
  {
    id: 'st_dlugosza_loop',
    name: 'Plac Jana Długosza (pierzeja płd.)',
    from: 'n_nowa_dlugosza',
    to: 'n_mickiewicza_szewska',
    tier: 'auxiliary',
    waypoints: [[975, 858]],
    lengthM: 170,
  },
  {
    id: 'st_szewska',
    name: 'ul. Szewska',
    from: 'n_mickiewicza_szewska',
    to: 'n_drzymaly_basztowa',
    tier: 'auxiliary',
    waypoints: [[958, 905]],
    lengthM: 240,
  },
  {
    id: 'st_mlynska',
    name: 'ul. Młyńska',
    from: 'n_podwale_urzad',
    to: 'n_mickiewicza_mlynska',
    tier: 'auxiliary',
    waypoints: [[1022, 660], [1038, 705]],
    lengthM: 150,
  },
  {
    id: 'st_sejmowa',
    name: 'ul. Sejmowa',
    from: 'n_drzymaly_sejmowa',
    to: 'n_kolejowa_piaskowa',
    tier: 'auxiliary',
    labelPos: [1205, 875],
    labelAngle: 8,
    showLabel: true,
    lengthM: 235,
  },
  {
    id: 'st_srodkowa',
    name: 'ul. Środkowa',
    from: 'n_nowomiejska_srodkowa',
    to: 'n_srodkowa_pks',
    tier: 'auxiliary',
    labelPos: [1268, 545],
    labelAngle: -83,
    showLabel: true,
    lengthM: 162,
  },
  {
    id: 'st_pks_urzad',
    name: 'Dojazd PKS / ul. Batorego',
    from: 'n_podwale_urzad',
    to: 'n_srodkowa_pks',
    tier: 'auxiliary',
    lengthM: 195,
  },
  {
    id: 'st_pks_pocztowa',
    name: 'Węzeł PKS Racibórz',
    from: 'n_srodkowa_pks',
    to: 'n_pocztowa_pks',
    tier: 'auxiliary',
    lengthM: 160,
  },
  {
    id: 'st_lekarska',
    name: 'ul. Lekarska',
    from: 'n_piaskowa_lekarska',
    to: 'n_nowomiejska_pocztowa',
    tier: 'auxiliary',
    waypoints: [[1640, 745], [1565, 550]],
    labelPos: [1642, 770],
    labelAngle: 82,
    showLabel: true,
    lengthM: 540,
  },
];

/**
 * Dodatkowe krótkie linie pomocnicze wyłącznie dla rysunku siatki dróg (ślepe uliczki, parkingi, pętle autobusowe, bulwary)
 */
export const AUXILIARY_DECORATIVE_PATHS: { points: [number, number][]; dashed?: boolean; label?: string; labelPos?: [number, number]; labelAngle?: number }[] = [
  // Bulwary Nadodrzańskie lewobrzeżne i prawobrzeżne (ścieżki pieszo-rowerowe)
  {
    points: [
      [540, 35],
      [660, 155],
      [810, 232],
      [1110, 240],
      [1330, 258],
      [1525, 338],
    ],
    dashed: true,
  },
  {
    points: [
      [755, 265],
      [940, 286],
      [1115, 286],
    ],
    dashed: true,
  },
  // ul. Winna
  {
    points: [
      [105, 480],
      [182, 575],
    ],
    label: 'ul. Winna',
    labelPos: [148, 520],
    labelAngle: 51,
  },
  // ul. Norberta Bończyka
  {
    points: [
      [25, 575],
      [118, 690],
    ],
    label: 'ul. N. Bończyka',
    labelPos: [62, 622],
    labelAngle: 51,
  },
  // ul. Jana Kilińskiego i ul. Wileńska
  {
    points: [
      [485, 855],
      [560, 950],
      [608, 912],
    ],
    label: 'ul. J. Kilińskiego',
    labelPos: [518, 914],
    labelAngle: 52,
  },
  // ul. Różana
  {
    points: [
      [838, 662],
      [822, 766],
    ],
  },
  // ul. Lecznicza
  {
    points: [
      [818, 766],
      [805, 865],
      [862, 875],
    ],
  },
  // ul. Węglowa i ul. Zborowa
  {
    points: [
      [968, 795],
      [1048, 815],
      [1002, 968],
    ],
  },
  // ul. Cygarowa i ul. Katarzyny
  {
    points: [
      [1625, 215],
      [1665, 55],
    ],
    label: 'ul. Cygarowa',
    labelPos: [1655, 115],
    labelAngle: -75,
  },
  {
    points: [
      [1648, 152],
      [1785, 178],
    ],
  },
  // Zatoki autobusowe PKS Racibórz
  {
    points: [
      [1295, 608],
      [1415, 608],
      [1415, 642],
      [1295, 642],
    ],
  },
];

/**
 * Zabudowa śródmieścia jako miękkie moduły, kapsułki i zaokrąglone wieloboki (ZERO ostrych kątów i 3D)
 */
export const BUILDING_MODULES: BuildingModule[] = [
  // === OSTRÓG / ZAMEK PIASTOWSKI (PÓŁNOC OD ODRY) ===
  {
    id: 'bld_zamek',
    name: 'Zamek Piastowski w Raciborzu',
    shortLabel: 'Zamek Piastowski',
    addressNumber: '2',
    street: 'ul. Zamkowa',
    category: 'Zabytek i kultura',
    tone: 'ochre',
    shape: 'rounded',
    x: 928,
    y: 42,
    w: 96,
    h: 72,
    rx: 22,
    isLandmark: true,
    wikiTitle: 'Zamek Piastowski w Raciborzu',
    description: 'Średniowieczna warownia Piastów raciborskich z kaplicą św. Tomasza Becketa, Domem Książęcym i Browarem Zamkowym.',
  },
  {
    id: 'bld_browar_zamkowy',
    name: 'Browar Zamkowy i Słodownia',
    shortLabel: 'Browar',
    street: 'ul. Zamkowa',
    category: 'Zabytek przemysłowy',
    tone: 'coral',
    shape: 'pill',
    x: 842,
    y: 35,
    w: 74,
    h: 34,
    rx: 17,
    isLandmark: true,
    description: 'Historyczny zespół browarniczy sąsiadujący z Domem Książęcym na Ostrogu.',
  },
  {
    id: 'bld_lodowisko',
    name: 'Lodowisko Piastor',
    shortLabel: 'Lodowisko Piastor',
    street: 'ul. Zamkowa',
    category: 'Sport i rekreacja',
    tone: 'sage',
    shape: 'pill',
    x: 685,
    y: 26,
    w: 112,
    h: 44,
    rx: 22,
    angle: -16,
    isLandmark: true,
    description: 'Sezonowe lodowisko miejskie zlokalizowane w parku na Ostrogu.',
  },
  {
    id: 'bld_mechanik',
    name: 'CKZiU nr 2 „Mechanik”',
    shortLabel: 'Mechanik',
    addressNumber: '1',
    street: 'ul. Zamkowa',
    category: 'Edukacja',
    tone: 'beige',
    shape: 'rounded',
    x: 1080,
    y: 30,
    w: 92,
    h: 64,
    rx: 20,
    isLandmark: true,
    description: 'Centrum Kształcenia Zawodowego i Ustawicznego nr 2 przy ul. Zamkowej.',
  },
  {
    id: 'bld_bosacka_3_7',
    name: 'Zabudowa mieszkaniowa ul. Bosacka 3–7',
    addressNumber: '3–7',
    street: 'ul. Bosacka',
    category: 'Zabudowa mieszkaniowa',
    tone: 'beige',
    shape: 'pill',
    x: 1228,
    y: 162,
    w: 106,
    h: 30,
    rx: 15,
    angle: 8,
  },
  {
    id: 'bld_bosacka_23_29',
    name: 'Kamienice ul. Bosacka 23–29',
    addressNumber: '23–29',
    street: 'ul. Bosacka',
    category: 'Zabudowa mieszkaniowa',
    tone: 'ochre',
    shape: 'pill',
    x: 1352,
    y: 184,
    w: 94,
    h: 30,
    rx: 15,
    angle: 9,
  },
  {
    id: 'bld_bosacka_39_45',
    name: 'Zabudowa ul. Bosacka 39–45',
    addressNumber: '39–45',
    street: 'ul. Bosacka',
    category: 'Zabudowa mieszkaniowa',
    tone: 'beige',
    shape: 'pill',
    x: 1465,
    y: 205,
    w: 92,
    h: 32,
    rx: 16,
    angle: 11,
  },
  {
    id: 'bld_kide',
    name: 'KiDe Ceramika',
    shortLabel: 'KiDe',
    addressNumber: '52',
    street: 'ul. Bosacka',
    category: 'Handel i usługi',
    tone: 'lavender',
    shape: 'rounded',
    x: 1525,
    y: 118,
    w: 88,
    h: 60,
    rx: 20,
    angle: 11,
    isLandmark: true,
    description: 'Centrum handlowo-usługowe przy ul. Bosackiej 52.',
  },
  {
    id: 'bld_lidl',
    name: 'Lidl Ostróg',
    shortLabel: 'Lidl',
    street: 'ul. Bosacka',
    category: 'Handel',
    tone: 'coral',
    shape: 'rounded',
    x: 1562,
    y: 238,
    w: 76,
    h: 48,
    rx: 18,
    angle: 12,
    isLandmark: true,
    description: 'Sklep wielkopowierzchniowy przy ul. Bosackiej.',
  },
  {
    id: 'bld_abc_bosacka',
    name: 'Abc Bosacka',
    shortLabel: 'Abc',
    addressNumber: '71',
    street: 'ul. Bosacka',
    category: 'Handel',
    tone: 'ochre',
    shape: 'rounded',
    x: 1648,
    y: 254,
    w: 64,
    h: 44,
    rx: 16,
    angle: 12,
    isLandmark: true,
  },

  // === KWARTAŁ PÓŁNOCNO-ZACHODNI (LONDZINA / STALMACHA / REYMONTA) ===
  {
    id: 'bld_bp',
    name: 'Stacja paliw BP i pasaż handlowy',
    shortLabel: 'BP',
    street: 'ul. Londzina',
    category: 'Usługi',
    tone: 'sage',
    shape: 'pill',
    x: 288,
    y: 30,
    w: 84,
    h: 38,
    rx: 19,
    isLandmark: true,
  },
  {
    id: 'bld_elfik',
    name: 'Żłobek Elfik',
    shortLabel: 'Żłobek Elfik',
    addressNumber: '12',
    street: 'ul. Ks. J. Londzina',
    category: 'Edukacja i opieka',
    tone: 'lavender',
    shape: 'pill',
    x: 256,
    y: 165,
    w: 82,
    h: 36,
    rx: 18,
    angle: -40,
    isLandmark: true,
    description: 'Żłobek miejski przy zbiegu ulic Londzina i Stalmacha.',
  },
  {
    id: 'bld_amnezja',
    name: 'Klub Amnezja',
    shortLabel: 'Amnezja',
    addressNumber: '15a',
    street: 'ul. Ks. J. Londzina',
    category: 'Kultura i rozrywka',
    tone: 'coral',
    shape: 'pill',
    x: 416,
    y: 158,
    w: 76,
    h: 34,
    rx: 17,
    isLandmark: true,
  },
  {
    id: 'bld_kino_baltyk',
    name: 'Kino Bałtyk',
    shortLabel: 'Kino Bałtyk',
    addressNumber: '11',
    street: 'ul. Ks. J. Londzina',
    category: 'Kultura',
    tone: 'ochre',
    shape: 'rounded',
    x: 372,
    y: 235,
    w: 74,
    h: 48,
    rx: 18,
    angle: 48,
    isLandmark: true,
    wikiTitle: 'Racibórz',
    description: 'Kultowe kino śródmiejskie przy ul. Księdza Józefa Londzina 11.',
  },
  {
    id: 'bld_londzina_9_1',
    name: 'Kamienice ul. Londzina 1–9',
    addressNumber: '1–9',
    street: 'ul. Ks. J. Londzina',
    category: 'Zabudowa mieszkaniowa',
    tone: 'beige',
    shape: 'pill',
    x: 418,
    y: 295,
    w: 82,
    h: 28,
    rx: 14,
    angle: 50,
  },
  {
    id: 'bld_mdk',
    name: 'Młodzieżowy Dom Kultury',
    shortLabel: 'MDK',
    addressNumber: '3',
    street: 'ul. Stalmacha',
    category: 'Kultura i edukacja',
    tone: 'ochre',
    shape: 'rounded',
    x: 266,
    y: 356,
    w: 82,
    h: 54,
    rx: 20,
    isLandmark: true,
    description: 'Młodzieżowy Dom Kultury w Raciborzu w rejonie ul. Stalmacha.',
  },
  {
    id: 'bld_mol',
    name: 'Stacja MOL i zabudowa przy Drewnianej',
    shortLabel: 'MOL',
    addressNumber: '9–11',
    street: 'ul. Drewniana',
    category: 'Usługi',
    tone: 'coral',
    shape: 'rounded',
    x: 562,
    y: 302,
    w: 74,
    h: 46,
    rx: 18,
    isLandmark: true,
  },
  {
    id: 'bld_reymonta_10_12',
    name: 'Zabudowa ul. Reymonta 10–12',
    addressNumber: '10–12',
    street: 'ul. Władysława Reymonta',
    category: 'Zabudowa mieszkaniowa',
    tone: 'beige',
    shape: 'pill',
    x: 682,
    y: 352,
    w: 94,
    h: 32,
    rx: 16,
    angle: 28,
  },

  // === KWARTAŁ ZACHODNI (KAROLA MIARKI / OGRODOWA / KASPROWICZA / KLASZTORNA) ===
  {
    id: 'bld_sosw',
    name: 'Specjalny Ośrodek Szkolno-Wychowawczy',
    shortLabel: 'SOSW',
    street: 'ul. Karola Miarki',
    category: 'Edukacja',
    tone: 'beige',
    shape: 'rounded',
    x: 258,
    y: 565,
    w: 78,
    h: 52,
    rx: 18,
    angle: -44,
    isLandmark: true,
  },
  {
    id: 'bld_zso1',
    name: 'Zespół Szkół Ogólnokształcących nr 1',
    shortLabel: 'ZSO nr 1',
    street: 'ul. Jana Kasprowicza',
    category: 'Edukacja',
    tone: 'lavender',
    shape: 'rounded',
    x: 312,
    y: 702,
    w: 84,
    h: 52,
    rx: 20,
    angle: -40,
    isLandmark: true,
    description: 'I Liceum Ogólnokształcące im. Jana Kasprowicza.',
  },
  {
    id: 'bld_przedszkole10',
    name: 'Przedszkole nr 10',
    shortLabel: 'Przedszkole 10',
    addressNumber: '54',
    street: 'ul. Ogrodowa',
    category: 'Edukacja',
    tone: 'ochre',
    shape: 'pill',
    x: 112,
    y: 742,
    w: 74,
    h: 34,
    rx: 17,
    angle: 50,
    isLandmark: true,
  },
  {
    id: 'bld_biblioteka',
    name: 'Miejska i Powiatowa Biblioteka Publiczna',
    shortLabel: 'Biblioteka',
    addressNumber: '23',
    street: 'ul. Jana Kasprowicza',
    category: 'Kultura',
    tone: 'sage',
    shape: 'rounded',
    x: 215,
    y: 710,
    w: 76,
    h: 46,
    rx: 18,
    angle: 50,
    isLandmark: true,
    description: 'Miejska i Powiatowa Biblioteka Publiczna im. Ryszarda Kincla.',
  },
  {
    id: 'bld_biedronka_pracy',
    name: 'Pasaż handlowy i Biedronka',
    shortLabel: 'Biedronka',
    addressNumber: '16–18',
    street: 'ul. Pracy',
    category: 'Handel',
    tone: 'coral',
    shape: 'rounded',
    x: 102,
    y: 928,
    w: 74,
    h: 46,
    rx: 18,
    angle: -42,
    isLandmark: true,
  },
  {
    id: 'bld_ogrodowa_32',
    name: 'Kamienice ul. Ogrodowa 30–34',
    addressNumber: '30–34',
    street: 'ul. Ogrodowa',
    category: 'Zabudowa mieszkaniowa',
    tone: 'beige',
    shape: 'pill',
    x: 212,
    y: 862,
    w: 88,
    h: 28,
    rx: 14,
    angle: 52,
  },
  {
    id: 'bld_przychodnia',
    name: 'NZOZ Przychodnia „Śródmieście”',
    shortLabel: 'Przychodnia',
    addressNumber: '8–10',
    street: 'ul. Klasztorna',
    category: 'Opieka zdrowotna',
    tone: 'coral',
    shape: 'rounded',
    x: 372,
    y: 965,
    w: 94,
    h: 56,
    rx: 22,
    angle: -24,
    isLandmark: true,
    description: 'Przychodnia specjalistyczna przy ul. Klasztornej 8–10.',
  },
  {
    id: 'bld_pcpr',
    name: 'Powiatowe Centrum Pomocy Rodzinie',
    shortLabel: 'PCPR',
    addressNumber: '13',
    street: 'ul. Klasztorna',
    category: 'Instytucja publiczna',
    tone: 'ochre',
    shape: 'pill',
    x: 455,
    y: 918,
    w: 68,
    h: 34,
    rx: 17,
    isLandmark: true,
  },
  {
    id: 'bld_zsz',
    name: 'Zespół Szkół Zawodowych',
    shortLabel: 'ZSZ',
    addressNumber: '15',
    street: 'ul. Wileńska',
    category: 'Edukacja',
    tone: 'lavender',
    shape: 'rounded',
    x: 455,
    y: 1035,
    w: 82,
    h: 52,
    rx: 20,
    angle: -40,
    isLandmark: true,
  },
  {
    id: 'bld_galeria_srebrna',
    name: 'Galeria Srebrna',
    shortLabel: 'Galeria Srebrna',
    street: 'ul. Opawska',
    category: 'Handel i usługi',
    tone: 'coral',
    shape: 'pill',
    x: 598,
    y: 1068,
    w: 92,
    h: 34,
    rx: 17,
    angle: -54,
    isLandmark: true,
  },

  // === STARE MIASTO (PLAC WOLNOŚCI / DŁUGA / CHOPINA / RYNEK / BROWARNA / NOWA) ===
  {
    id: 'bld_kamienica_1890',
    name: 'Kamienica z 1890 r. i Apteka',
    shortLabel: 'Kamienica 1890',
    addressNumber: '11–12',
    street: 'Plac Wolności',
    category: 'Zabytek architektury',
    tone: 'ochre',
    shape: 'rounded',
    x: 495,
    y: 492,
    w: 64,
    h: 48,
    rx: 18,
    isLandmark: true,
  },
  {
    id: 'bld_muzeum',
    name: 'Muzeum w Raciborzu',
    shortLabel: 'Muzeum',
    addressNumber: '16–18',
    street: 'ul. Gimnazjalna / Chopina',
    category: 'Kultura i muzeum',
    tone: 'ochre',
    shape: 'rounded',
    x: 728,
    y: 538,
    w: 86,
    h: 46,
    rx: 18,
    angle: 28,
    isLandmark: true,
    wikiTitle: 'Muzeum w Raciborzu',
    description: 'Muzeum w Raciborzu mieszczące się w dawnym zespole kościelno-klasztornym sióstr dominikanek.',
  },
  {
    id: 'bld_przedszkole15',
    name: 'Przedszkole nr 15',
    shortLabel: 'Przedszkole 15',
    addressNumber: '8A–8B',
    street: 'ul. Fryderyka Chopina',
    category: 'Edukacja',
    tone: 'sage',
    shape: 'rounded',
    x: 845,
    y: 472,
    w: 82,
    h: 46,
    rx: 18,
    angle: 14,
    isLandmark: true,
  },
  {
    id: 'bld_sp4',
    name: 'Szkoła Podstawowa nr 4',
    shortLabel: 'SP nr 4',
    addressNumber: '33',
    street: 'ul. Wojska Polskiego',
    category: 'Edukacja',
    tone: 'lavender',
    shape: 'rounded',
    x: 632,
    y: 668,
    w: 82,
    h: 50,
    rx: 18,
    angle: -20,
    isLandmark: true,
    description: 'Szkoła Podstawowa nr 4 im. ks. Stefana Pieczki.',
  },
  {
    id: 'bld_sokol',
    name: 'Towarzystwo Gimnastyczne „Sokół”',
    shortLabel: 'TG Sokół',
    addressNumber: '5',
    street: 'ul. Wojska Polskiego',
    category: 'Sport i historia',
    tone: 'beige',
    shape: 'pill',
    x: 545,
    y: 725,
    w: 74,
    h: 34,
    rx: 17,
    angle: 76,
    isLandmark: true,
  },
  {
    id: 'bld_wtz',
    name: 'Warsztaty Terapii Zajęciowej',
    shortLabel: 'WTZ',
    addressNumber: '17–20',
    street: 'ul. Długa',
    category: 'Usługi społeczne',
    tone: 'ochre',
    shape: 'pill',
    x: 722,
    y: 625,
    w: 86,
    h: 32,
    rx: 16,
    angle: 29,
    isLandmark: true,
  },
  {
    id: 'bld_hala_targowa',
    name: 'Hala Targowa i Plac Targowy',
    shortLabel: 'Hala Targowa',
    addressNumber: '3–7',
    street: 'ul. Odrzańska / Podwale',
    category: 'Handel miejski',
    tone: 'coral',
    shape: 'rounded',
    x: 978,
    y: 520,
    w: 86,
    h: 60,
    rx: 22,
    isLandmark: true,
    description: 'Miejska Hala Targowa i Plac Targowy w sąsiedztwie Kościoła św. Jakuba.',
  },
  {
    id: 'bld_jakub',
    name: 'Kościół pw. św. Jakuba',
    shortLabel: 'Kościół św. Jakuba',
    street: 'Rynek / ul. Młyńska',
    category: 'Obiekt sakralny',
    tone: 'coral',
    shape: 'rounded',
    x: 982,
    y: 656,
    w: 78,
    h: 48,
    rx: 20,
    isLandmark: true,
    wikiTitle: 'Kościół św. Jakuba w Raciborzu',
    description: 'Gotycki kościół klasztorny z XIII wieku przy północno-wschodnim narożniku Rynku.',
  },
  {
    id: 'bld_fara',
    name: 'Kościół Wniebowzięcia NMP (Fara)',
    shortLabel: 'Fara WNMP',
    addressNumber: '1',
    street: 'ul. Adama Mickiewicza',
    category: 'Obiekt sakralny',
    tone: 'ochre',
    shape: 'rounded',
    x: 938,
    y: 782,
    w: 82,
    h: 50,
    rx: 20,
    angle: 12,
    isLandmark: true,
    wikiTitle: 'Kościół Wniebowzięcia Najświętszej Maryi Panny w Raciborzu',
    description: 'Zabytkowy kościół parafialny z XIV wieku z charakterystyczną gotycką bryłą przy ul. Mickiewicza.',
  },
  {
    id: 'bld_pko_bp',
    name: 'PKO BP',
    shortLabel: 'PKO BP',
    addressNumber: '2',
    street: 'ul. Młyńska / Zborowa',
    category: 'Finanse i usługi',
    tone: 'beige',
    shape: 'pill',
    x: 1052,
    y: 798,
    w: 62,
    h: 32,
    rx: 16,
    isLandmark: true,
  },
  {
    id: 'bld_urzad_skarbowy',
    name: 'Urząd Skarbowy',
    shortLabel: 'Urząd Skarbowy',
    addressNumber: '34–38',
    street: 'ul. Michała Drzymały',
    category: 'Administracja publiczna',
    tone: 'lavender',
    shape: 'rounded',
    x: 928,
    y: 1048,
    w: 104,
    h: 48,
    rx: 18,
    isLandmark: true,
    description: 'Urząd Skarbowy w Raciborzu przy ul. Michała Drzymały.',
  },

  // === KWARTAŁ WSCHODNI (PODWALE / NOWOMIEJSKA / POCZTOWA / DWORZEC PKP / PIASKOWA) ===
  {
    id: 'bld_circle_k',
    name: 'Stacja Circle K',
    shortLabel: 'Circle K',
    street: 'ul. Podwale / Most Zamkowy',
    category: 'Usługi',
    tone: 'coral',
    shape: 'pill',
    x: 1175,
    y: 358,
    w: 62,
    h: 34,
    rx: 17,
    isLandmark: true,
  },
  {
    id: 'bld_aldi',
    name: 'Aldi',
    shortLabel: 'Aldi',
    addressNumber: '12a–12b',
    street: 'ul. Nowomiejska',
    category: 'Handel',
    tone: 'ochre',
    shape: 'rounded',
    x: 1212,
    y: 416,
    w: 76,
    h: 44,
    rx: 16,
    angle: 12,
    isLandmark: true,
  },
  {
    id: 'bld_urzad_miasta',
    name: 'Urząd Miasta Racibórz',
    shortLabel: 'Urząd Miasta',
    addressNumber: '4',
    street: 'ul. Króla Stefana Batorego',
    category: 'Administracja samorządowa',
    tone: 'ochre',
    shape: 'rounded',
    x: 1168,
    y: 562,
    w: 96,
    h: 54,
    rx: 20,
    isLandmark: true,
    wikiTitle: 'Racibórz',
    description: 'Siedziba władz miejskich Raciborza przy ul. Króla Stefana Batorego 4–6.',
  },
  {
    id: 'bld_batory',
    name: 'Biurowiec Batory',
    shortLabel: 'Batory',
    addressNumber: '7',
    street: 'ul. Króla Stefana Batorego',
    category: 'Biura i usługi',
    tone: 'beige',
    shape: 'rounded',
    x: 1228,
    y: 662,
    w: 76,
    h: 44,
    rx: 18,
    isLandmark: true,
  },
  {
    id: 'bld_pks',
    name: 'Dworzec autobusowy PKS Racibórz',
    shortLabel: 'PKS Racibórz',
    street: 'ul. Pocztowa / Batorego',
    category: 'Komunikacja zbiorowa',
    tone: 'sage',
    shape: 'rounded',
    x: 1358,
    y: 625,
    w: 108,
    h: 52,
    rx: 20,
    isLandmark: true,
    description: 'Regionalny dworzec autobusowy między ul. Podwale a ul. Pocztową.',
  },
  {
    id: 'bld_kaufland',
    name: 'Kaufland',
    shortLabel: 'Kaufland',
    addressNumber: '18–22',
    street: 'ul. Podwale / Pocztowa',
    category: 'Handel wielkopowierzchniowy',
    tone: 'coral',
    shape: 'rounded',
    x: 1245,
    y: 745,
    w: 110,
    h: 64,
    rx: 22,
    angle: 14,
    isLandmark: true,
    description: 'Centrum handlowe Kaufland między ul. Podwale, Mickiewicza i Pocztową.',
  },
  {
    id: 'bld_dworzec_pkp',
    name: 'Dworzec Kolejowy Racibórz PKP',
    shortLabel: 'Dworzec PKP',
    addressNumber: '1',
    street: 'Plac Dworcowy / Kolejowa',
    category: 'Transport kolejowy',
    tone: 'lavender',
    shape: 'rounded',
    x: 1448,
    y: 785,
    w: 94,
    h: 54,
    rx: 20,
    angle: -65,
    isLandmark: true,
    wikiTitle: 'Racibórz (stacja kolejowa)',
    description: 'Zabytkowy budynek dworca kolejowego obsługującego połączenia regionalne i dalekobieżne.',
  },
  {
    id: 'bld_urban_lab',
    name: 'Urban Lab Racibórz',
    shortLabel: 'Urban Lab',
    addressNumber: '1',
    street: 'Plac Dworcowy',
    category: 'Innowacje miejskie',
    tone: 'sage',
    shape: 'pill',
    x: 1388,
    y: 865,
    w: 72,
    h: 32,
    rx: 16,
    angle: -65,
    isLandmark: true,
  },
  {
    id: 'bld_piaskowa_4_6',
    name: 'Zabudowa usługowa ul. Piaskowa 4–7',
    addressNumber: '4–7',
    street: 'ul. Piaskowa',
    category: 'Usługi i przemysł',
    tone: 'beige',
    shape: 'rounded',
    x: 1485,
    y: 985,
    w: 102,
    h: 44,
    rx: 18,
    angle: 14,
  },
  {
    id: 'bld_orlen',
    name: 'Stacja Orlen',
    shortLabel: 'Orlen',
    street: 'ul. 1 Maja / Piaskowa',
    category: 'Usługi',
    tone: 'ochre',
    shape: 'pill',
    x: 1625,
    y: 1055,
    w: 72,
    h: 36,
    rx: 18,
    isLandmark: true,
  },
];

/**
 * Konwertuje tablicę punktów [x, y] na gładki zamknięty wielobok o dużym promieniu narożników (ZERO ostrych kątów)
 */
export function pointsToRoundedPolygonPath(pts: [number, number][], radius = 20): string {
  if (pts.length < 3) return '';
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 === 0 || len2 === 0) continue;

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
    const p1x = curr[0] + (v1x / len1) * r;
    const p1y = curr[1] + (v1y / len1) * r;
    const p2x = curr[0] + (v2x / len2) * r;
    const p2y = curr[1] + (v2y / len2) * r;

    if (i === 0) {
      d += `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} `;
    } else {
      d += `L ${p1x.toFixed(1)} ${p1y.toFixed(1)} `;
    }
    d += `Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} `;
  }
  return d + 'Z';
}

/**
 * Konwertuje otwartą ścieżkę [x, y][] na gładko zaokrągloną krzywą bez ostrych załamań
 */
export function pointsToSmoothPath(pts: [number, number][], maxRadius = 46): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} L ${pts[1][0].toFixed(1)} ${pts[1][1].toFixed(1)}`;
  }

  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 === 0 || len2 === 0) continue;

    const r = Math.min(len1 * 0.42, len2 * 0.42, maxRadius);
    const p1x = curr[0] + (v1x / len1) * r;
    const p1y = curr[1] + (v1y / len1) * r;
    const p2x = curr[0] + (v2x / len2) * r;
    const p2y = curr[1] + (v2y / len2) * r;

    d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

export function getStreetEdgePoints(edge: StreetEdge): [number, number][] {
  const from = INTERSECTION_NODES[edge.from];
  const to = INTERSECTION_NODES[edge.to];
  if (!from || !to) return [];
  return [[from.x, from.y], ...(edge.waypoints || []), [to.x, to.y]];
}

export interface RouteStep {
  edgeId: string;
  streetName: string;
  fromName: string;
  toName: string;
  meters: number;
  tier: StreetTier;
  isBridge?: boolean;
}

export interface DowntownShortestPath {
  found: boolean;
  nodeIds: string[];
  edgeIds: string[];
  totalMeters: number;
  walkMinutes: number;
  steps: RouteStep[];
}

export const ROUTABLE_NODES: IntersectionNode[] = Object.values(INTERSECTION_NODES)
  .filter((n) => !n.isBoundary)
  .sort((a, b) => a.name.localeCompare(b.name, 'pl'));

export const LANDMARK_BUILDINGS: BuildingModule[] = BUILDING_MODULES
  .filter((b) => b.isLandmark)
  .sort((a, b) => a.name.localeCompare(b.name, 'pl'));

/**
 * Wyszukiwanie najkrótszej trasy w sieci ulic śródmieścia Raciborza (algorytm Dijkstry)
 */
export function findDowntownRoute(startId: string, endId: string): DowntownShortestPath {
  if (!startId || !endId || startId === endId) {
    return {
      found: false,
      nodeIds: [],
      edgeIds: [],
      totalMeters: 0,
      walkMinutes: 0,
      steps: [],
    };
  }

  const adj: Record<string, { neighbor: string; edge: StreetEdge; weight: number }[]> = {};
  for (const id of Object.keys(INTERSECTION_NODES)) {
    adj[id] = [];
  }

  for (const edge of STREET_EDGES) {
    const pts = getStreetEdgePoints(edge);
    let geometricLen = 0;
    for (let i = 1; i < pts.length; i++) {
      geometricLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    const weight = edge.lengthM ?? Math.round(geometricLen * 0.9);
    adj[edge.from]?.push({ neighbor: edge.to, edge, weight });
    adj[edge.to]?.push({ neighbor: edge.from, edge, weight });
  }

  const dist: Record<string, number> = {};
  const prevNode: Record<string, string | null> = {};
  const prevEdge: Record<string, StreetEdge | null> = {};
  const visited = new Set<string>();

  for (const id of Object.keys(INTERSECTION_NODES)) {
    dist[id] = Infinity;
    prevNode[id] = null;
    prevEdge[id] = null;
  }
  dist[startId] = 0;

  while (true) {
    let u: string | null = null;
    let best = Infinity;
    for (const id of Object.keys(INTERSECTION_NODES)) {
      if (!visited.has(id) && dist[id] < best) {
        best = dist[id];
        u = id;
      }
    }
    if (u === null || u === endId) break;
    visited.add(u);

    for (const { neighbor, edge, weight } of adj[u] || []) {
      if (visited.has(neighbor)) continue;
      const alt = dist[u] + weight;
      if (alt < dist[neighbor]) {
        dist[neighbor] = alt;
        prevNode[neighbor] = u;
        prevEdge[neighbor] = edge;
      }
    }
  }

  if (!isFinite(dist[endId])) {
    return {
      found: false,
      nodeIds: [],
      edgeIds: [],
      totalMeters: 0,
      walkMinutes: 0,
      steps: [],
    };
  }

  const nodeIds: string[] = [];
  const edges: StreetEdge[] = [];
  let curr: string | null = endId;
  while (curr !== null) {
    nodeIds.unshift(curr);
    const e = prevEdge[curr];
    if (e) edges.unshift(e);
    curr = prevNode[curr];
  }

  const steps: RouteStep[] = edges.map((edge, idx) => {
    const fId = nodeIds[idx];
    const tId = nodeIds[idx + 1];
    return {
      edgeId: edge.id,
      streetName: edge.name,
      fromName: INTERSECTION_NODES[fId]?.name || fId,
      toName: INTERSECTION_NODES[tId]?.name || tId,
      meters: edge.lengthM ?? 120,
      tier: edge.tier,
      isBridge: edge.isBridge,
    };
  });

  const totalMeters = Math.round(dist[endId]);
  const walkMinutes = Math.max(1, Math.round(totalMeters / 75));

  return {
    found: true,
    nodeIds,
    edgeIds: edges.map((e) => e.id),
    totalMeters,
    walkMinutes,
    steps,
  };
}
