import { shores as greaterShores } from './gotham-map.ts'
import { islandBounds, threeIslandsLayout } from './three-islands-layout.ts'
import { onCampus } from './scale.ts'
export type Point = [number, number]
export type Source = 'invented' | 'approximate' | 'sourced'
export const bounds = [0, 0, 1000, 1200] as const
export const groups = ['City history', 'Elseworlds', 'Animation', 'Nolan films', 'Arkham games']
export const skies = ['Day', 'Golden hour', 'Blue hour', 'Night'],
  weather = ['Clear', 'Rain', 'Fog', 'Snow']
export const views = [
  ['before', 'Before Gotham', 'Before the city', 'Streams thread a forested tidal shore.', 0, 0, 0, '588461'],
  ['rotterdam', 'New Rotterdam', '1609', 'A timber landing occupies one small inlet.', 0, 1, 0, '8fa565'],
  [
    'bridges',
    'Building the bridges',
    'Late 1800s',
    'Brick mills crowd the unfinished crossing.',
    0,
    1,
    0,
    'c07b4c',
  ],
  [
    '1961',
    'The city on the water',
    'Set in 1961',
    'Limestone offices rise behind neon marquees.',
    0,
    1,
    0,
    'd4aa79',
  ],
  [
    'year-one',
    'Batman: Year One',
    'Published 1987',
    'A rusting railway cuts through tenements.',
    0,
    3,
    1,
    '984637',
  ],
  [
    'nml',
    'Cataclysm / No Man’s Land',
    'Published 1998–99',
    'Severed exits leave dark blocks and garden plots.',
    0,
    2,
    2,
    '8e8364',
  ],
  ['modern', 'Rebuilt Gotham', 'Today', 'Restored bridges connect the busy harbor.', 0, 2, 0, '549083'],
  [
    'gaslight',
    'Gotham by Gaslight',
    'Set in 1889',
    'Gas lamps mark steep rooftops in river fog.',
    1,
    3,
    2,
    'b68249',
  ],
  [
    'btas',
    'Batman: The Animated Series',
    'Premiered 1992',
    'An airship sweeps an indigo skyline.',
    2,
    3,
    0,
    '9e4251',
  ],
  ['beyond', 'Batman Beyond', 'Premiered 1999', 'Air lanes rise above the old city.', 2, 3, 0, 'a1589a'],
  ['begins', 'Batman Begins', 'Film · 2005', 'Arkham moves into the crowded Narrows.', 3, 1, 2, 'b47c42'],
  [
    'dark-knight',
    'The Dark Knight',
    'Film · 2008',
    'Twin ferry slips face a canyon of blue glass.',
    3,
    2,
    0,
    '577d9d',
  ],
  ['rises', 'The Dark Knight Rises', 'Film · 2012', 'A winter cordon closes the bridges.', 3, 0, 3, 'adc0cd'],
  [
    'asylum',
    'Batman: Arkham Asylum',
    'Game · 2009',
    'A gated island replaces the city center.',
    4,
    3,
    2,
    '4f8576',
  ],
  [
    'city',
    'Batman: Arkham City',
    'Game · 2011',
    'A wall encloses flooded streets and a mill.',
    4,
    2,
    3,
    '79778b',
  ],
  [
    'knight',
    'Batman: Arkham Knight',
    'Game · 2015',
    'Three islands stand empty in the rain.',
    4,
    3,
    1,
    '7b7662',
  ],
  ['three-islands', 'Three Islands Gotham', 'Today', 'A short walk links Park Row and Gotham Central across the harbor.', 0, 2, 0, '549083'],
  ['greater-gotham', 'Greater Gotham', 'Today', 'Explore the islands from Amusement Mile to Blackgate, with Bristol on the western bank.', 0, 2, 0, '44808a'],
] as const
export type Id = (typeof views)[number][0]
export const ids = views.map((v) => v[0])
export const view = (id: Id) => views[ids.indexOf(id)]
export const wild = (v: Id) => v === 'before' || v === 'rotterdam'
export const old = (v: Id) => v === 'bridges' || v === 'gaslight'
export const isolated = (v: Id) => v === 'nml' || v === 'rises'
export const rail = (v: Id) =>
  !wild(v) && !old(v) && !isolated(v) && !['asylum', 'city', 'knight'].includes(v)
export const metadata = views.map(([id, title, date, note, group, sky, air], i) => ({
  id,
  title,
  date,
  note,
  group,
  sky,
  air,
  parent: group || id==='three-islands' || id==='greater-gotham' ? 'modern' : (ids[i - 1] ?? null),
  storyDate: (
    { rotterdam: '1609', bridges: 'late 1800s', '1961': '1961', gaslight: '1889' } as Record<string, string>
  )[id],
  released: [null, null, null, 2022, 1987, 1998, null, 1989, 1992, 1999, 2005, 2008, 2012, 2009, 2011, 2015, null, null][
    i
  ],
  relative: id === 'rises' ? 'Eight years after The Dark Knight' : id === 'beyond' ? 'Decades later' : null,
  geography: 'invented' as Source,
}))
export const opening = (v: Id, mobile = false): [number, number, number] =>
  v === 'greater-gotham' ? [345,515,mobile ? 11.62 : 12.13] :
  v === 'three-islands'
    ? [(islandBounds[0] + islandBounds[2]) / 2 - 1, (islandBounds[1] + islandBounds[3]) / 2 - 3.5, mobile ? 14.48 : 16.5]
    : v === 'modern'
    ? mobile ? [642, 627, 14.26] : [617, 616, 15.15]
    : v === 'asylum'
    ? [501.25, 601, mobile ? 14.15 : 15.2]
    : v === 'city'
      ? [511, 620, mobile ? 12.16 : 12.85]
      : v === 'knight'
        ? [534, 596, mobile ? 11.98 : 12.46]
        : v === 'begins'
          ? [438, 539, mobile ? 12.33 : 13.36]
          : v === 'dark-knight'
            ? [585, 589, mobile ? 12.67 : 13.42]
            : v === 'rises'
              ? [530, 516, mobile ? 12.16 : 12.89]
              : mobile
                ? [607, 649, 12.74]
                : [529, 680, 13]
export const events = [
  {
    id: 'monarch',
    name: 'Midnight screening',
    day: 'Fri',
    time: '11:55 pm',
    word: 'FILM',
    color: '#ee443f',
    h: 14,
  },
  {
    id: 'stage',
    name: 'Concert in the park',
    day: 'Sat',
    time: '7:30 pm',
    word: 'LIVE',
    color: '#f6a631',
    h: 8,
  },
  {
    id: 'yards',
    name: 'Tall ship arrival',
    day: 'Sun',
    time: '3:15 pm',
    word: 'SAIL',
    color: '#34a9be',
    h: 20,
  },
]
export const shores: Point[][] = [
  [
    [-2200, -2000],
    [3000, -2000],
    [3000, 73],
    [930, 102],
    [829, 146],
    [781, 145],
    [719, 121],
    [642, 130],
    [547, 166],
    [481, 156],
    [409, 178],
    [342, 151],
    [288, 198],
    [239, 246],
    [194, 316],
    [166, 420],
    [178, 495],
    [153, 543],
    [159, 652],
    [119, 739],
    [124, 790],
    [78, 895],
    [-40, 948],
    [-2200, 930],
  ],
  [
    [322, 236],
    [382, 204],
    [467, 194],
    [533, 206],
    [575, 192],
    [662, 174],
    [719, 201],
    [745, 244],
    [736, 279],
    [752, 316],
    [712, 349],
    [725, 385],
    [659, 396],
    [581, 391],
    [521, 374],
    [467, 387],
    [424, 410],
    [350, 394],
    [299, 356],
    [279, 312],
    [302, 287],
  ],
  [
    [280, 435],
    [349, 425],
    [403, 448],
    [472, 426],
    [509, 410],
    [583, 429],
    [674, 436],
    [724, 418],
    [757, 451],
    [742, 483],
    [784, 529],
    [798, 608],
    [772, 648],
    [780, 697],
    [751, 724],
    [667, 728],
    [618, 711],
    [576, 713],
    [535, 730],
    [470, 744],
    [417, 723],
    [363, 739],
    [281, 714],
    [252, 682],
    [265, 627],
    [231, 583],
    [241, 505],
  ],
  [
    [248, 799],
    [307, 765],
    [348, 778],
    [410, 764],
    [468, 793],
    [544, 769],
    [592, 759],
    [650, 778],
    [732, 773],
    [775, 816],
    [749, 866],
    [773, 907],
    [731, 954],
    [640, 975],
    [574, 951],
    [544, 983],
    [475, 1018],
    [405, 993],
    [348, 1071],
    [273, 1063],
    [225, 1011],
    [251, 956],
    [209, 896],
    [228, 854],
  ],
  [
    [625, 1074],
    [674, 1030],
    [712, 1032],
    [742, 1071],
    [721, 1122],
    [657, 1131],
    [619, 1107],
  ],
]
export const campus: Point[] = [
  [247, 544],
  [313, 391],
  [440, 358],
  [543, 306],
  [674, 373],
  [720, 491],
  [803, 579],
  [760, 728],
  [683, 822],
  [577, 853],
  [537, 899],
  [430, 862],
  [351, 777],
  [258, 718],
  [295, 640],
]
// These districts borrow place identities, while their enclosing shorelines are independent.
const wallIsland: Point[] = [
  [232, 558],
  [283, 456],
  [357, 402],
  [441, 417],
  [535, 356],
  [622, 369],
  [674, 428],
  [699, 485],
  [750, 458],
  [743, 551],
  [791, 626],
  [760, 699],
  [780, 769],
  [737, 821],
  [732, 926],
  [665, 975],
  [591, 948],
  [494, 992],
  [441, 956],
  [316, 966],
  [262, 900],
  [247, 757],
  [219, 681],
]
const bleake: Point[] = [
  [272, 310],
  [296, 252],
  [348, 249],
  [368, 193],
  [460, 160],
  [521, 177],
  [572, 157],
  [655, 175],
  [683, 227],
  [773, 235],
  [741, 311],
  [755, 358],
  [693, 383],
  [656, 371],
  [563, 389],
  [476, 365],
  [414, 402],
  [365, 393],
  [303, 366],
]
const miagani: Point[] = [
  [229, 576],
  [252, 489],
  [318, 433],
  [366, 447],
  [409, 465],
  [467, 431],
  [513, 404],
  [597, 421],
  [673, 413],
  [725, 450],
  [712, 497],
  [785, 531],
  [770, 594],
  [798, 650],
  [747, 713],
  [641, 729],
  [583, 709],
  [506, 735],
  [442, 700],
  [332, 719],
  [289, 688],
]
const founders: Point[] = [
  [201, 813],
  [280, 754],
  [350, 762],
  [437, 753],
  [476, 788],
  [577, 756],
  [675, 783],
  [716, 761],
  [758, 817],
  [726, 872],
  [741, 926],
  [701, 978],
  [619, 964],
  [564, 1039],
  [458, 994],
  [407, 1032],
  [331, 1080],
  [245, 1017],
  [272, 956],
  [217, 920],
]
export const narrows: Point[] = [
  [180, 554],
  [198, 482],
  [221, 469],
  [221, 538],
  [233, 595],
  [208, 653],
  [178, 628],
]
export const aceIsland: Point[] = [
  [816, 816],
  [872, 790],
  [914, 842],
  [907, 910],
  [831, 923],
  [796, 872],
]
// The edges of the park are curved where the paths turn toward the reservoir.
function roundCorners(p: Point[], amount: number) {
  return p.flatMap(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length]
    return [
      [x + (u - x) * amount, y + (v - y) * amount],
      [u + (x - u) * amount, v + (y - v) * amount],
    ] as Point[]
  })
}
export const park: Point[] = roundCorners(
  [
    [402, 465],
    [488, 443],
    [509, 485],
    [500, 564],
    [475, 631],
    [420, 647],
    [389, 592],
    [409, 531],
  ],
  0.075,
)
export const pond: Point[] = roundCorners(
  roundCorners(
    [
      [421, 519],
      [452, 481],
      [482, 490],
      [469, 530],
      [479, 551],
      [445, 584],
      [423, 568],
      [433, 547],
    ],
    0.2,
  ),
  0.22,
)
export const channels: Point[] = [
  [822, 758],
  [730, 750],
  [654, 750],
  [599, 745],
  [520, 757],
  [458, 765],
  [404, 745],
  [345, 753],
  [289, 741],
  [185, 733],
]
export const landing: Point = [566, 694]
export type Crossing = [Point, Point, 'arch' | 'suspension' | 'lift' | 'iron']
export const crossings: Crossing[] = [
  [[105, 489], [290, 526], 'suspension'],
  [[360, 360], [371, 482], 'arch'],
  [[648, 356], [638, 478], 'iron'],
  [[607, 672], [595, 821], 'suspension'],
  [[336, 688], [329, 815], 'lift'],
  [[476, 99], [442, 260], 'arch'],
  [[95, 773], [285, 846], 'iron'],
]
export const railStops = { copper: ['yards', 'hall', 'station', 'uni'], jade: ['bowery', 'monarch', 'mile'] }
export const inside = ([x, y]: Point, poly: Point[]) => {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    let [a, b] = poly[i],
      [c, d] = poly[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
// A dredged cut gives every industrial era a working dry dock beside
// Tricorner's crane. The marks on the two banks survive reclamation.
function shipCanal(p: Point[]) {
  const q = p.slice(),
    i = q.findIndex(([x, y]) => y > 996 && x < 250)
  if (i < 0) return q
  const x = q[i][0] + 18
  q.splice(
    i + 1,
    0,
    [x, 1008],
    [273, 1008],
    [273, 1001.8],
    [302.5, 1001.8],
    [302.5, 991.06],
    [273, 991.06],
    [273, 985.31],
    [x + 9, 985.31],
  )
  return q
}
export function outline(id: Id): Point[][] {
  if (id === 'greater-gotham') return greaterShores
  if (id === 'three-islands') return threeIslandsLayout.islands.map(({ coast }) => coast)
  if (id === 'asylum') return [campus.map((p) => onCampus(...p))]
  if (id === 'city') return [[], [], wallIsland, []]
  if (id === 'knight') return [[], bleake, miagani, shipCanal(founders), shores[4], aceIsland]
  let amount = wild(id) ? 19 : old(id) ? 8 : id === 'dark-knight' ? 10 : 0
  let out = shores.map((p, i) =>
    p.map(([x, y], j): Point =>
      i === 0
        ? [x - amount, y - amount]
        : [
            x + amount * (Math.sign(500 - x) + 0.54 * Math.sin(j * 5)),
            y + amount * (Math.sign([0, 302, 562, 889, 1080][i] - y) + 0.54 * Math.cos(j * 4)),
          ],
    ),
  )
  if (wild(id)) {
    // The Dutch jetty projects beyond the short shingle beach. The small
    // coves on either side are lost under the later reclaimed shoreline.
    const edge = out[2].findIndex((p) => p[0] > 585 && p[0] < 590 && p[1] > 690)
    if (edge >= 0)
      out[2].splice(
        edge + 1,
        0,
        [585, 695],
        [582, 694.8],
        [580, 695.6],
        [578, 697.3],
        [576, 698.85],
        [573, 698.67],
        [569, 697.23],
        [567, 697.61],
        [564, 697.45],
        [560, 697.13],
        [557, 698.22],
      )
  }
  if (!wild(id)) out[3] = shipCanal(out[3])
  if (id === 'begins') out.push(narrows)

  return out
}
