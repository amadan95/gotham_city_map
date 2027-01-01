import { threeIslandsLayout } from './three-islands-layout.ts'
import { type Id, old, inside, park, crossings } from './data.ts'
import { type P, Clay, cos, sin, rng, dist, clamp } from './clay.ts'
import type { Place } from './places.ts'
import type { Streets, Stroke } from './neighborhood.ts'
import { Route, iron, ivory, lamp } from './models.ts'
import { palette } from './editions.ts'
import { sculpt } from './scale.ts'
import { junctions } from './streetlife.ts'
import { railHeights } from './transit.ts'
import { Fabric, type Parcel } from './fabric.ts'
import { centralShedBounds } from './midtown.ts'
import { districtPigments } from './diorama.ts'

// The polygons below meet on through streets. The plots on either side of
// these avenues follow different surveys, including the older diagonal grids.
type District = {
  name: string
  island: number
  polygon: P[]
  yaw: number
  pitch: P
  width: number
  floors: P
  palette: string[]
  style: number
  streets: string[]
  avenue: string
}
const brick = ['b56951', 'a55545', 'cc8762', '914e48', 'ae705b', 'd09b72', '965f53']
const uptown = ['bc9978', 'ba8462', 'ab6d58', 'cfb697', 'ab7a6e', '9a675b', 'cba186']
const stone = ['bbac98', 'ba9c84', 'a19b95', '987b6d', 'be8e72', '8a837a', 'bcad8e']
const glass = ['728897', '7f8d9b', '806b71', '6d778d', '7d8691', '9c948a', 'a59579']
const midtownStone = ['b3a18a', 'bf9b6e', 'a98970', 'b7aaa0', 'a6755d', 'c2a583', '9d8876']
const parkRowBrick = ['965b4b', 'a76b52', 'b08061', '7f5046', 'a36654', 'ad896e', '80554f']
const mill = ['945244', 'a86e58', '83777a', 'ad7961', '756d6d', '8e6050', '835a4d']
function district(
  name: string,
  island: number,
  polygon: P[],
  yaw: number,
  pitch: P,
  width: number,
  floors: P,
  colors: string[],
  style: number,
  avenue: string,
  streets: string,
) {
  return {
    name,
    island,
    polygon,
    yaw,
    pitch,
    width,
    floors,
    palette: colors,
    style,
    avenue,
    streets: streets.split(' '),
  }
}
const districts: District[] = [
  district(
    'North Point',
    1,
    [
      [202, 144],
      [388, 144],
      [393, 418],
      [202, 418],
    ],
    0.18,
    [13.5, 9.1],
    1.95,
    [3, 7],
    brick,
    1,
    'North Point Road',
    'Mill Grant Mason Cedar Firth Trent Vesper Dale Albany Centre',
  ),
  district(
    'Gotham Heights',
    1,
    [
      [388, 144],
      [563, 144],
      [587, 418],
      [393, 418],
    ],
    -0.07,
    [13.9, 10.2],
    2.5,
    [5, 10],
    uptown,
    2,
    'University Avenue',
    'College Vale Regis Broad Beech Newton Stowe Hillside Bryant Chapel',
  ),
  district(
    'Uptown',
    1,
    [
      [563, 144],
      [682, 144],
      [658, 418],
      [587, 418],
    ],
    0.09,
    [12.8, 9.1],
    2.3,
    [6, 15],
    stone,
    3,
    'East Heights Avenue',
    'Logan Bell Swift Edwin Union Summit Carnegie Cherry Polk Bloom',
  ),
  district(
    'Amusement Mile',
    1,
    [
      [682, 144],
      [850, 144],
      [850, 418],
      [658, 418],
    ],
    -0.21,
    [11.8, 8.8],
    1.7,
    [2, 7],
    brick,
    0,
    'Arcade Way',
    'Carousel Ocean Pearl Glass Jetty Arcade Beach Penny Ropewalk Star',
  ),
  district(
    'West End',
    2,
    [
      [199, 347],
      [403, 347],
      [390, 558],
      [199, 581],
    ],
    0.08,
    [12.8, 9],
    2.1,
    [4, 10],
    uptown,
    2,
    'Bayside Avenue',
    'Howe Elder Willow State Regency Basil West Wharf North Bridge',
  ),
  district(
    'The Bowery',
    2,
    [
      [199, 581],
      [390, 558],
      [410, 647],
      [199, 693],
    ],
    -0.19,
    [10.4, 7.8],
    1.42,
    [3, 6],
    brick,
    4,
    'Bowery Road',
    'Clove Porter York Third Mercer Hester Reed Dorset Cider Chapel',
  ),
  district(
    'Otisburg',
    2,
    [
      [199, 693],
      [410, 647],
      [511, 656],
      [501, 755],
      [199, 755],
    ],
    -0.126,
    [12.2, 8.3],
    1.86,
    [3, 8],
    mill,
    4,
    'Foundry Avenue',
    'Leith Farlow Gate Lincoln Otis Drake Larch Spool Dyer Canal',
  ),
  district(
    'Midtown',
    2,
    [
      [403, 347],
      [471, 347],
      [523, 432],
      [546, 566],
      [595, 584],
      [599, 652],
      [511, 656],
      [410, 647],
      [390, 558],
    ],
    -0.108,
    [11.7, 8.7],
    2.05,
    [6, 17],
    stone,
    3,
    'Central Parkway',
    'Elm Wicker Rose Park Spring Grove Hill Dusk Silver Station',
  ),
  district(
    'Diamond District',
    2,
    [
      [471, 347],
      [672, 347],
      [674, 475],
      [665, 583],
      [595, 584],
      [546, 566],
      [523, 432],
    ],
    0.058,
    [12.5, 8.7],
    2.8,
    [8, 24],
    glass,
    5,
    'Exchange Avenue',
    'Sapphire Franklin Pearl Stone Crown Jewel Liberty Mint Chester West',
  ),
  district(
    'East End',
    2,
    [
      [672, 347],
      [865, 347],
      [865, 635],
      [744, 636],
      [665, 583],
      [674, 475],
    ],
    -0.105,
    [11.3, 8.3],
    1.69,
    [4, 8],
    brick,
    1,
    'East End Boulevard',
    'Briar Henry Harbor Allen Kane Jackson Pike Elizabeth Birch Albert',
  ),
  district(
    'Park Row',
    2,
    [
      [501, 755],
      [511, 656],
      [599, 652],
      [595, 584],
      [665, 583],
      [744, 636],
      [865, 635],
      [865, 755],
    ],
    0,
    [10.65, 7.65],
    1.48,
    [3, 7],
    brick,
    0,
    'Theatre Avenue',
    'Orchard Park Lewis Marlow Essex Alder Alfred Market Kane Palisade',
  ),
  district(
    'Chinatown',
    3,
    [
      [174, 693],
      [349, 693],
      [363, 898],
      [289, 949],
      [174, 970],
    ],
    0.155,
    [9.65, 7.2],
    1.34,
    [3, 6],
    brick,
    0,
    'Market Street',
    'Mulberry East Water Bow Temple Red Plum Arch Clay South',
  ),
  district(
    'The Cauldron',
    3,
    [
      [349, 693],
      [446, 693],
      [426, 914],
      [462, 968],
      [363, 949],
      [289, 949],
      [363, 898],
    ],
    -0.15,
    [10.6, 8.5],
    1.57,
    [3, 8],
    mill,
    4,
    'Clock Street',
    'Baker Ware Foundry Trinity Cooper Coal Ashworth Old Mariner Sixth',
  ),
  district(
    'Old Gotham',
    3,
    [
      [446, 693],
      [595, 693],
      [592, 855],
      [538, 947],
      [426, 914],
    ],
    -0.125,
    [11.6, 8],
    2.3,
    [5, 12],
    stone,
    6,
    'Municipal Way',
    'Court Fulton Adams Hall Mercer Saint Union Rector College Tower',
  ),
  district(
    'Cathedral Hill',
    3,
    [
      [426, 914],
      [538, 947],
      [592, 855],
      [628, 922],
      [622, 1081],
      [462, 1081],
      [462, 968],
    ],
    0.205,
    [11.6, 8.9],
    1.86,
    [4, 9],
    uptown,
    6,
    'Cathedral Avenue',
    'Gates Hunt Rose Cross Cedar Kane Liberty Tenth Nassau Spruce',
  ),
  district(
    'Burnley',
    3,
    [
      [595, 693],
      [826, 693],
      [826, 862],
      [742, 840],
      [627, 870],
      [592, 855],
    ],
    0.128,
    [12.7, 9.1],
    1.92,
    [4, 10],
    brick,
    1,
    'Burnley Boulevard',
    'North High Water Dean Kane Bridge Gold Concord Fulton Pearl',
  ),
  district(
    'Industrial Waterfront',
    3,
    [
      [592, 855],
      [627, 870],
      [742, 840],
      [826, 862],
      [826, 1081],
      [622, 1081],
      [628, 922],
    ],
    -0.225,
    [16.8, 11.5],
    4.35,
    [1, 4],
    mill,
    7,
    'Tideway Road',
    'Iron Wharf Yard Van Allen River Johnson Mills Pier Burnley',
  ),
  district(
    'Tricorner',
    3,
    [
      [174, 970],
      [289, 949],
      [363, 949],
      [462, 968],
      [462, 1096],
      [174, 1096],
    ],
    -0.22,
    [15.1, 10.9],
    3.6,
    [2, 6],
    mill,
    7,
    'Shipwrights Road',
    'Pier Sail Rope Atlantic Van Dyke Quay Drydock Wharf Smith',
  ),
  district(
    'Somerset',
    0,
    [
      [-42, 276],
      [228, 200],
      [221, 449],
      [177, 540],
      [14, 497],
      [-56, 410],
    ],
    0.177,
    [14.6, 10.2],
    2.36,
    [3, 7],
    uptown,
    2,
    'Somerset Avenue',
    'Lake High Arbor Norton Drew Nassau Kerry Bryant Wallace Nelson',
  ),
  district(
    'Westbank',
    0,
    [
      [14, 497],
      [177, 540],
      [185, 756],
      [43, 720],
      [-30, 639],
    ],
    -0.158,
    [14.4, 10.4],
    3.3,
    [1, 5],
    mill,
    7,
    'Powerhouse Road',
    'Western Low Wire Steele Round Edison Beacon Waterside Ford Lewis',
  ),
  district(
    'South Ferry',
    0,
    [
      [43, 720],
      [185, 756],
      [128, 890],
      [46, 916],
      [-46, 832],
    ],
    0.26,
    [12.8, 9.9],
    2.1,
    [3, 7],
    brick,
    1,
    'Ferry Road',
    'Anchor Pierce Reef Navy Harbor Kent Swift Bend Smith Sutter',
  ),
  district(
    'Crestwood',
    0,
    [
      [228, 200],
      [224, 94],
      [343, 74],
      [421, 126],
      [423, 214],
    ],
    -0.295,
    [14, 10.5],
    2.6,
    [2, 5],
    uptown,
    2,
    'Crest Road',
    'Elm Dell Hill Scott Ash York Pine Fern Alder Ridge',
  ),
  district(
    'Bristol Landing',
    0,
    [
      [421, 126],
      [515, 60],
      [646, 75],
      [649, 168],
      [423, 214],
    ],
    0.16,
    [15.2, 10.8],
    2.4,
    [2, 5],
    stone,
    2,
    'Bristol Road',
    'Pine West Glen Juno Grace Crown Estate Trent Stone Pond',
  ),
  district(
    'Quarry Hill',
    0,
    [
      [-42, 276],
      [25, 164],
      [134, 114],
      [224, 94],
      [228, 200],
    ],
    -0.281,
    [15.45, 10.26],
    2.7,
    [2, 5],
    uptown,
    2,
    'Quarry Road',
    'Wood Quince Overlook Eliot Laurel Juniper Talbot Mews Bell Birch',
  ),
  district(
    'North Ridge',
    0,
    [
      [134, 114],
      [239, 42],
      [391, 26],
      [459, 50],
      [421, 126],
      [343, 74],
      [224, 94],
    ],
    0.095,
    [15.31, 11.26],
    2.56,
    [2, 4],
    brick,
    1,
    'Ridge Avenue',
    'Rook Rose Meadow Kite Breck Thorn Orchard Clark Heath North',
  ),
  district(
    'Halyard',
    0,
    [
      [-46, 832],
      [46, 916],
      [128, 890],
      [77, 995],
      [-45, 975],
      [-64, 883],
    ],
    -0.142,
    [13.26, 9.45],
    2.21,
    [2, 6],
    mill,
    4,
    'Port Street',
    'Docks Sail Breakwater Anchor Summer Shoal Net Light Commerce Prospect',
  ),
  district(
    'Millbrook',
    0,
    [
      [-56, 410],
      [14, 497],
      [-30, 639],
      [43, 720],
      [-46, 832],
      [-79, 722],
      [-88, 512],
    ],
    -0.055,
    [16.1, 11.7],
    2.2,
    [2, 5],
    uptown,
    1,
    'Millbrook Road',
    'Upper Perry Birch Stone Glen Flower Bell Hamlet Avenue Centre',
  ),
]
const narrows = district(
  'The Narrows',
  5,
  [
    [145, 450],
    [242, 450],
    [242, 680],
    [145, 680],
  ],
  -0.12,
  [8.42, 6.86],
  1.14,
  [4, 9],
  mill,
  4,
  'Narrows Street',
  'Union Broad Mill Dyer West Pier Brick Tenth',
)
export function districtAt(v: Id, x: number, y: number, coast?: P[][]) {
  const q: P = [x, y]
  if (v === 'three-islands') return threeIslandsLayout.islands.find(i=>inside(q,i.coast))?.name
  if (v === 'begins' && inside(q, coast?.[5] ?? narrows.polygon)) return narrows.name
  if (v !== 'city' && inside(q, park)) return v === 'knight' ? 'Botanical Grounds' : 'Robinson Park'
  const island = v === 'city' ? (y < 735 ? 2 : 3) : coast?.findIndex((p) => inside(q, p))
  return districts.find(
    (d) =>
      (island === undefined || d.island === island) &&
      inside(q, v === 'city' ? districtFor(d, v).polygon : d.polygon),
  )?.name
}
export const mainlandBounds = districts.filter((d) => d.island === 0).flatMap((d) => d.polygon)
export function inSuburb(x: number, y: number) {
  return districts.some((d) => d.island === 0 && inside([x, y], d.polygon))
}
// Half extents include a setback for clipped street ends and plaza edging.
const modernSquares: Record<string, P> = {
  landing: [5.8, 5],
  works: [8.8, 5],
  commerce: [9, 7],
  bridgeworks: [3.8, 4.2],
  'park-court': [8.3, 7.8],
  'bowery-museum': [8, 8],
  'wayne-powers': [7.5, 8],

  gazette: [6, 5.5],
  royal: [8, 6.5],
  shreck: [6.5, 5.5],
  arena: [9, 9],
  iceberg: [7, 5.5],
  gothcorp: [6, 5],
  stagg: [7, 6],
  bank: [9.6, 6],
  exchange: [7.6, 7.6],
  museum: [10.5, 7.3],
  opera: [7, 6],
  mill: [10, 7],
  panessa: [9, 6.3],
  conservatory: [7.5, 4.8],
  stadium: [12, 9.5],
  marina: [8.6, 5.2],
  mercy: [7, 5.5],
  elliot: [7, 6],
  narrows: [6.4, 5.5],
  crown: [6.5, 5],
  'wonder-spire': [4.5, 4.5],
  armory: [6.4, 5.5],
  market: [4.4, 4.4],
}
const squares: Record<string, P> = {
  uni: [18, 9],
  stadium: [15.2, 12],
  arkham: [11, 9],
  manor: [12, 9],
  airport: [13, 40],
  power: [8, 6],
  mile: [10, 6],
  wayne: [8.7, 7.6],
  commerce: [6.3, 6.5],
  hall: [7.6, 7.6],
  gcpd: [7.6, 6.8],
  station: [6, 5.2],
  court: [8.3, 7.25],
  ace: [9, 6.5],
  church: [5, 6.4],
  clock: [3.7, 3.7],
  blackgate: [9, 7],
  yards: [8, 10],
  panessa: [10, 6],
  bank: [10, 7],
  museum: [11, 9],
  mill: [12, 9],
  marina: [10, 6],
  wonder: [25, 25],
  monarch: [5, 4.6],
  works: [5, 4.6],
  clinic: [3.1, 4.2],
  stage: [4, 5],
}
// Grounds outside the grid carry their own paths and landing platforms.
const grounds: Record<string, P> = {
  arkham: [20, 15],
  manor: [21, 15],
  blackgate: [36, 26],
  lady: [10, 9],
  lighthouse: [8, 7],
  offer: [17, 8],
  swamp: [17, 14],
}
type Box = [number, number, number, number]
export function reserves(sites: Place[], v: Id, includeElevated = true) {
  const boxes: Box[] = []
  for (const p of sites) {
    if (!p.model) continue
    if (includeElevated && v === 'modern' && p.id === 'station') boxes.push(centralShedBounds)
    if (v === 'modern' && grounds[p.id]) {
      const [a, b] = grounds[p.id]
      boxes.push([p.x - a, p.y - b, p.x + a, p.y + b])
      continue
    }
    let [w, h] = (v === 'modern' ? modernSquares[p.id] : undefined) ?? squares[p.id] ?? [6, 6]
    if (v === 'modern' && p.id === 'airport') {
      boxes.push([p.x - 14.5, p.y - 41, p.x + 14.5, p.y + 41])
      continue
    }
    if (p.id === 'manor') {
      boxes.push([p.x - 24, p.y - 17, p.x + 24, p.y + 17])
      continue
    }
    if (p.id === 'arkham' && v === 'begins') {
      w = 4.8
      h = 6.4
    }
    if (p.id === 'arkham' && v !== 'begins') {
      boxes.push([p.x - 24, p.y - 18, p.x + 24, p.y + 19])
      continue
    }
    if (p.id === 'yards') {
      boxes.push([278, 981.2, 313, 991.07], [302.5, 991.05, 313, 1002.3])
      continue
    }
    if (p.id === 'mile') {
      boxes.push([704, 325, 761, 337])
      continue
    }
    if (p.id === 'uni') {
      boxes.push([p.x - 19, p.y - 9, p.x + 10, p.y + 9])
      continue
    }
    if (p.id === 'monarch' || (p.id === 'works' && v !== 'modern')) {
      boxes.push([685, 671.6, 706.6, 679.5])
      if (p.id === 'monarch') boxes.push([684.5, 681.48, 701.7, 685.81])
      continue
    }
    boxes.push([p.x - w, p.y - h, p.x + w, p.y + h])
  }
  if (v === 'begins') boxes.push([606.9, 526.7, 612.92, 543.25])
  if (v === 'dark-knight')
    boxes.push([329, 561, 337, 569], [629, 694, 663, 698], [640, 697, 652, 711], [550, 859, 562, 865])
  if (v === '1961') boxes.push([634, 671, 642, 677])
  if (v === 'city') boxes.push([427, 517, 452, 556])
  return boxes
}
const cross = (x: number, y: number, u: number, v: number) => x * v - y * u
// Exact interval clipping keeps every side street on its own piece of land,
// even on a concave inlet or a road crossing the reservoir more than once.
function cut(a: P, b: P, regions: P[][], keep: (q: P) => boolean): [P, P][] {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    cuts = [0, 1]
  for (const poly of regions)
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const p = poly[j],
        q = poly[i],
        u = q[0] - p[0],
        v = q[1] - p[1],
        det = cross(dx, dy, u, v)
      if (Math.abs(det) < 1e-7) continue
      const k = cross(p[0] - a[0], p[1] - a[1], u, v) / det
      if (k <= 0 || k >= 1) continue
      const s = cross(p[0] - a[0], p[1] - a[1], dx, dy) / det
      if (s >= 0 && s <= 1) cuts.push(k)
    }
  const point = (f: number): P => [a[0] + dx * f, a[1] + dy * f]
  cuts.sort((l, r) => l - r)
  const out: [P, P][] = []
  for (let k = 1; k < cuts.length; k++)
    if (cuts[k] - cuts[k - 1] > 1e-6 && keep(point((cuts[k] + cuts[k - 1]) / 2)))
      out.push([point(cuts[k - 1]), point(cuts[k])])
  return out
}
function within(x: number, y: number, w: number, h: number, boxes: Box[]) {
  return boxes.some((b) => x + w > b[0] && y + h > b[1] && x - w < b[2] && y - h < b[3])
}
// Narrow phase of the road test in the lot's own axes. This also keeps
// little corner shops out of the swept path of trains on a curve.
export function touches(
  x: number,
  y: number,
  cs: number,
  sn: number,
  rx: number,
  ry: number,
  [a, b, width]: Stroke,
) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    u = dx * cs + dy * sn,
    v = dy * cs - dx * sn
  const du = ((b[0] + a[0]) / 2 - x) * cs + ((b[1] + a[1]) / 2 - y) * sn
  const dv = ((b[1] + a[1]) / 2 - y) * cs - ((b[0] + a[0]) / 2 - x) * sn
  const w = rx + width * 0.5,
    h = ry + width * 0.5
  return (
    Math.abs(du) <= w + Math.abs(u) * 0.5 &&
    Math.abs(dv) <= h + Math.abs(v) * 0.5 &&
    Math.abs(du * v - dv * u) <= w * Math.abs(v) + h * Math.abs(u)
  )
}
class Index {
  buckets = new Map<number, Stroke[]>()
  put(line: Stroke) {
    const [a, b, w] = line
    const count = Math.max(1, Math.ceil(dist(a, b) / 10))
    let last = NaN
    for (let k = 0; k <= count; k++) {
      const t = k / count,
        x = Math.floor((a[0] + (b[0] - a[0]) * t) / 20),
        y = Math.floor((a[1] + (b[1] - a[1]) * t) / 20)
      const key = x + 1000 * y
      if (key === last) continue
      last = key
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const id = key + i + 1000 * j
          let list = this.buckets.get(id)
          if (!list) this.buckets.set(id, (list = []))
          if (list.at(-1) !== line) list.push(line)
        }
    }
  }
  get(x: number, y: number) {
    return this.buckets.get(Math.floor(x / 20) + 1000 * Math.floor(y / 20)) ?? []
  }
}
function districtFor(d: District, v: Id) {
  const out = { ...d }
  let {
    yaw,
    pitch: [dx, dy],
    island,
  } = d
  if (v === 'dark-knight') {
    yaw = island === 3 ? -0.26 : 0
    dx *= 1.08
    dy *= 1.05
  }
  if (v === 'begins') {
    yaw += island === 3 ? 0.21 : -0.13
    dx *= 0.92
  }
  if (v === 'rises') {
    yaw = island === 2 ? 0.21 : -0.06
    dy *= 1.08
  }
  if (v === 'knight') {
    yaw += island === 1 ? 0.29 : island === 2 ? -0.16 : 0.37
    dy *= island === 1 ? 1.16 : 0.94
  }
  if (v === 'city') {
    yaw += d.style === 5 ? 0.39 : -0.17
    dx *= 0.94
    // The central and southern grids share one continuous embankment here.
    out.polygon = d.polygon.map(([x, y]) => [
      x,
      (island === 2 && y === 755) || (island === 3 && y === 693) ? 735 : y,
    ])
  }
  if (d.name === 'Park Row') yaw = 0
  if (old(v)) {
    dy *= 1.12
    dx *= 1.08
  }
  out.pitch = [dx, dy]
  out.yaw = yaw
  return out
}
// Distance to the surveyed edge, including the inlets between bridge landings.
function shoreDistance(x: number, y: number, coast: P[]) {
  let closest = Infinity
  for (let i = 0; i < coast.length; i++) {
    const [a, b] = coast[i],
      [u, v] = coast[(i + 1) % coast.length]
    const dx = u - a,
      dy = v - b
    const t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))
    closest = Math.min(closest, (x - a - t * dx) ** 2 + (y - b - t * dy) ** 2)
  }
  return Math.sqrt(closest)
}

function styleOf(
  d: District,
  v: Id,
  x: number,
  y: number,
  seed: number,
  q: number,
): [number, number, string] {
  const colors = d.palette
  let type = d.style
  let n = Math.floor(d.floors[0] + q * (d.floors[1] + 1 - d.floors[0]))
  let color = colors[seed % colors.length]
  const distance = Math.hypot(x - 620, y - 535)
  if (v === 'modern' && (d.style === 5 || d.name === 'Midtown')) {
    // Two linked crests, with a view corridor at the foot of Wayne Tower.
    const peak = Math.max(
      0,
      1 - Math.hypot((x - 609) / 101, (y - 509) / 89),
      0.81 - Math.hypot((x - 562) / 85, (y - 602) / 67),
    )
    const ridge = peak * peak * (3 - 2 * peak)
    n = Math.round(4 + 5 * q + ridge * (5 + 14 * q + (seed % 7 === 1 ? 30 : 0)))
    if (distance < 21 || (Math.abs(x - 620) < 15 && y > 534 && y < 589)) n = Math.min(n, 6 + (seed % 6))
    type = seed % 11 < (d.style === 5 ? 3 : 2) ? 5 : 3
    color = (type === 5 ? glass : midtownStone)[Math.floor(seed / 11) % 7]
  } else if (d.style === 5 || d.name === 'Midtown') {
    const t = clamp(1 - distance / 113)
    // Concentrate height on the central ridge. The space immediately south
    // of Wayne Tower descends in terraces toward the terminal.
    if (seed % 5 === 1) n += Math.floor((10 + 26 * t) * q)
    if (seed % 6 === 0) type = 3
    if (d.style === 5 && seed % 11 === 0) n += Math.floor(15 * t)
    if (distance < 22 || (Math.abs(x - 620) < 15 && y > 534 && y < 589)) n = Math.min(n, 6 + (seed % 7))
    if (seed % 7 === 2) color = stone[seed % stone.length]
  }
  if (d.style === 6) {
    if (seed % 5 === 0) n += 7
    if (seed % 6 === 1 || seed % 6 === 3) type = 3
    if (seed % 10 === 0) type = 1
  }
  if (d.style === 0 && seed % 5 === 0) type = 4
  if (d.name === 'Chinatown' && seed % 6 === 0) type = 1
  if (d.name === 'East End' && seed % 8 === 3) type = 4
  if (d.style === 1 && seed % 5 < 2) type = 0
  if (d.style === 4 && seed % 3 === 0) type = 7
  if (d.style === 2 && seed % 3 === 0) type = 1
  if (v === 'modern') {
    const pigments = districtPigments[d.name]
    if (pigments) color = pigments[(seed >>> 7) % pigments.length]
    if (d.name === 'The Bowery' || d.name === 'Park Row' || d.name === 'East End') {
      type = seed % 4 ? 4 : 0
      if (seed % 7 === 0) n += 2
      if (d.name === 'Park Row') color = parkRowBrick[(seed >>> 7) % parkRowBrick.length]
    }
    if (d.name === 'Burnley' && seed % 4 !== 0) {
      type = 7
      n = 2 + (seed % 4)
      color = mill[seed % mill.length]
    }
    if ((d.name === 'Burnley' || d.name === 'Old Gotham') && y < 799 && seed % 5 === 0) {
      type = 5
      n = 8 + (seed % 9)
      color = glass[seed % glass.length]
    }
  }
  if (v === '1961') {
    n = Math.max(2, Math.round(n * 0.77))
    color = seed % 2 ? 'c3ad91' : '9d735e'
    type = n > 6 ? 5 : 2
  }
  if (v === 'year-one') {
    color = seed % 2 ? '874d40' : '735654'
    type = n > 8 ? 3 : 4
  }
  if (v === 'nml' && seed % 4 === 0) {
    n = 1 + (seed % 3)
    color = '655857'
    type = 4
  }
  if (v === 'btas') {
    type = n > 8 ? 3 : 6
    color = ['403555', '382d4e', '573448', '21243d'][seed % 4]
    n *= 1.19
  }
  if (v === 'beyond') {
    type = 8
    n *= d.island === 2 ? 1.67 : 1.34
    color = ['663658', '3b405b', '4e3b62', '453266'][seed % 4]
  }
  if (v === 'begins') {
    color = ['865239', '735248', 'ab7751', '83634d'][seed % 4]
    type = n > 9 ? 6 : 4
  }
  if (v === 'dark-knight') {
    type = n > 6 ? 5 : 3
    n *= 1.31
    color = ['647f98', '425771', '899aab', '51657b'][seed % 4]
  }
  if (v === 'rises') {
    type = seed % 2 ? 5 : 3
    color = ['826f5f', '61636c', '7c7e84', '9d9786'][seed % 4]
  }
  if (v === 'city') {
    type = seed % 2 ? 4 : 6
    n = Math.min(n, 10)
    color = ['805548', '565360', '75554d', '685053'][seed % 4]
  }
  if (v === 'knight') {
    if (d.island === 3) {
      n *= 1.76
      type = seed % 3 ? 5 : 8
      color = ['486079', '5d7385', '40566c', '754948'][seed % 4]
    } else if (d.island === 1) {
      n *= 0.73
      type = 4
      color = ['705153', '566474', '564754', '804841'][seed % 4]
    } else {
      color = ['815848', '695269', '6a6262', '584953'][seed % 4]
      type = n > 9 ? 6 : 1
    }
  }
  if (old(v)) {
    n = 2 + (seed % 4)
    type = v === 'gaslight' || seed % 3 ? 1 : 7
    color = brick[seed % brick.length]
  }
  if (d.island === 0 && Math.hypot(x - 97, y - 412) > 110) n = Math.min(n, 5)
  if (Math.abs(x - 695) < 14 && y > 670 && y < 697) n = Math.min(n, 5)
  if (type === 7) n = Math.min(n, 5)
  return [type, Math.min(v === 'beyond' ? 84 : 55, Math.max(1, Math.round(n))), color]
}

export function wallPath(coast: P[]) {
  const perimeter: P[] = coast.map(([x, y]) => [x + 0.026 * (510 - x), y + 0.026 * (642 - y)])
  perimeter.push(perimeter[0])
  return perimeter
}
export function buildDistricts(
  c: Clay,
  v: Id,
  coast: P[][],
  sites: Place[],
  streets: Streets,
  rails: Route[],
  roads: Route[],
  lamps: P[],
) {
  const town = new Fabric(v)
  const past = old(v),
    city = v === 'city',
    kn = v === 'knight',
    boxes = reserves(sites, v, false)
  const plotBoxes = v === 'modern' && sites.some((p) => p.id === 'station') ? [...boxes, centralShedBounds] : boxes
  const made = new Set<string>()
  const parcels = town.parcels
  const barriers: P[][] = boxes.map(([a, b, x, y]) => [
    [a, b],
    [x, b],
    [x, y],
    [a, y],
  ])
  const banned = new Index()
  const terrain = v === 'modern' ? ['746f70', '756e6d', 'a18270'] : palette[v]
  const local =
    terrain?.[1] ?? (past ? 'c4a67e' : v === 'btas' ? '795466' : v === 'beyond' ? '675171' : '927868')
  const belt =
    terrain?.[2] ?? (v === 'btas' ? 'a67162' : v === 'beyond' ? '935571' : past ? 'd2ac78' : 'cc9669')
  const curb = past
    ? 'a88768'
    : v === 'btas'
      ? '493945'
      : v === 'beyond'
        ? '52506a'
        : (terrain?.[0] ?? '877b77')
  const plots: (() => void)[] = []
  const mkBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    angle: number,
    color: string,
    mode: number,
    z: number,
  ) => {
    c.at(x, y, 0, 1, -1)
    c.rect(0, 0, z, w, h, 0.022, color, angle, mode)
  }
  const drawStreet = (a: P, b: P, width: number, major: boolean, name: string, traffic = false) => {
    const len = dist(a, b)
    if (len < 1.4) return
    const key = [a, b]
      .map((p) => p.map((n) => Math.round(n * 10)).join(','))
      .sort()
      .join('-')
    if (made.has(key)) return
    made.add(key)
    const x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2,
      yaw = Math.atan2(b[1] - a[1], b[0] - a[0])
    streets.add([a, b], width, name, major)
    const lane = v === 'modern' && !major && inside([x, y], coast[0])
    mkBox(x, y, len + width * 0.65, width + 0.39, yaw, lane ? '64725e' : curb, 3, 0.022)
    mkBox(
      x,
      y,
      len + width * 0.5,
      width,
      yaw,
      major ? belt : lane ? '837e68' : local,
      major ? 13 : 3,
      major ? 0.057 : 0.048,
    )
    if (traffic && len > 16 && v !== 'nml') roads.push(new Route([a, b], true))
    if (major && len > 12) {
      c.at(x, y, yaw, 1, 0.1)
      if (!past) c.rect(0, 0, 0.077, len, 0.055, 0.012, v === 'beyond' ? '74dfe4' : 'e4bb85', 0, 3)
      const spacing = past ? 6.6 : 5.7
      for (let m = 1.6; m < len - 1; m += spacing) {
        const s = (Math.round(m / spacing) % 2 ? 1 : -1) * (width / 2 + 0.08)
        const lx = a[0] + cos(yaw) * m - sin(yaw) * s,
          ly = a[1] + sin(yaw) * m + cos(yaw) * s
        c.at(lx, ly, 0, 1, 0.1)
        c.rect(0, 0, 0.34, 0.047, 0.047, 0.59, iron)
        if (v === 'gaslight') lamps.push([lx, ly])
        else if (v !== 'nml' || m < 12) c.rect(0, 0, 0.685, 0.21, 0.21, 0.16, lamp, 0, 1)
      }
    }
  }
  const routes: [P[], string, number][] = [
    [
      [
        [295, 547],
        [349, 504],
        [415, 455],
        [526, 438],
        [577, 455],
        [672, 430],
        [733, 470],
      ],
      'Reservoir Drive',
      2.45,
    ],
    [
      [
        [258, 595],
        [293, 603],
        [344, 612],
        [399, 642],
        [505, 653],
        [570, 637],
        [751, 647],
        [780, 644],
      ],
      'Kane Boulevard',
      2.65,
    ],
    [
      [
        [380, 787],
        [421, 810],
        [490, 865],
        [529, 857],
        [604, 823],
        [705, 832],
        [763, 810],
      ],
      'Civic Avenue',
      2.6,
    ],
    [
      [
        [243, 965],
        [268, 958],
        [370, 944],
        [455, 929],
        [560, 910],
        [671, 929],
        [740, 951],
      ],
      'Ship Canal Road',
      2.35,
    ],
    [
      [
        [250, 625],
        [288, 644],
        [352, 676],
        [428, 703],
        [527, 715],
        [593, 691],
        [648, 680.25],
        [775, 680.25],
      ],
      'Monarch Street',
      2.12,
    ],
    [
      [
        [591, 428],
        [581, 451],
        [586, 540],
        [593, 634],
        [606, 720],
      ],
      'Gates Avenue',
      2.4,
    ],
    [
      [
        [676, 434],
        [672, 457],
        [665, 523],
        [665, 716],
      ],
      'East Parkway',
      2.12,
    ],
    [
      [
        [318, 765],
        [313, 889],
        [306, 954],
        [280, 1002],
        [282, 1058],
      ],
      'Tricorner Avenue',
      2.4,
    ],
    [
      [
        [299, 351],
        [348, 327],
        [443, 325],
        [489, 308],
        [597, 302],
        [656, 317],
        [727, 329],
      ],
      'Collegiate Way',
      2.42,
    ],
    [
      [
        [305, 280],
        [375, 273],
        [454, 258],
        [565, 252],
        [686, 253],
        [745, 268],
      ],
      'Heights Parkway',
      2.3,
    ],
    [
      [
        [60, 219],
        [93, 325],
        [92, 436],
        [103, 510],
        [114, 624],
        [95, 773],
        [66, 887],
      ],
      'Shore Parkway',
      2.65,
    ],
  ]
  const source = v === 'begins' ? [...districts, narrows] : districts
  const coastFor = (island: number) => coast[city ? 2 : island] ?? []
  for (const [i, sourceDistrict] of source.entries()) {
    const d = districtFor(sourceDistrict, v)
    const {
      island,
      polygon,
      yaw,
      pitch: [dx, dy],
    } = d
    if ((city && island < 2) || (kn && island === 0)) continue
    const land = coastFor(island)
    if (!land.length) continue
    const onLand = (q: P) => inside(q, land) && (city || !inside(q, park))
    const safe = (p: P) => onLand(p) && !within(p[0], p[1], 0, 0, boxes)
    const bounds = [land, ...(city ? [] : [park]), ...barriers]
    const street = (
      a: P,
      b: P,
      width: number,
      major: boolean,
      name: string,
      insideDistrict = true,
      traffic = false,
    ) => {
      for (const [u, v] of cut(
        a,
        b,
        insideDistrict ? [polygon, ...bounds] : bounds,
        (q) => safe(q) && (!insideDistrict || inside(q, polygon)),
      ))
        drawStreet(u, v, width, major, name, traffic)
    }
    for (let k = 0; k < polygon.length; k++) {
      const a = polygon[k],
        b = polygon[(k + 1) % polygon.length]
      if (a[0] === b[0] && (a[0] < 0 || a[0] > 817)) continue
      street(a, b, past ? 1.48 : 2.05, true, d.avenue, false, true)
    }
    const xs = polygon.map((p) => p[0]),
      ys = polygon.map((p) => p[1])
    let cx = (Math.min(...xs) + Math.max(...xs)) / 2,
      cy = (Math.min(...ys) + Math.max(...ys)) / 2
    if (d.name === 'Park Row') {
      cx = 695 - dx / 2
      cy = 680.25
    }
    const cs = cos(yaw),
      sn = sin(yaw)
    const pt = (u: number, v: number): P => [cx + u * cs - v * sn, cy + u * sn + v * cs]
    const spanX =
      Math.ceil(
        (Math.max(...xs) - Math.min(...xs) + Math.abs(sn) * (Math.max(...ys) - Math.min(...ys))) / 2 / dx,
      ) + 2
    const spanY =
      Math.ceil(
        (Math.max(...ys) - Math.min(...ys) + Math.abs(sn) * (Math.max(...xs) - Math.min(...xs))) / 2 / dy,
      ) + 2
    const major = (k: number, axis: number) => (k + i + axis) % 5 === 0
    const narrow = (k: number, axis: number) =>
      d.name === 'Park Row' && axis === 0 && k === 0
        ? 2.12
        : (major(k, axis) ? 1.85 : axis === 1 ? 1.05 : 0.9) * (past ? 0.72 : 1)
    const streetName = (k: number, axis: number) => {
      const n = k + (axis ? spanX : spanY)
      if (n % 4 === 0 && axis === 1) {
        const i = n + 1
        return (
          i + (i % 100 >= 11 && i % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][i % 10] ?? 'th')) + ' Avenue'
        )
      }
      return (
        d.streets[n % d.streets.length] + (axis ? ' Avenue' : n < d.streets.length ? ' Street' : ' Place')
      )
    }
    for (let j = -spanY; j <= spanY; j++) {
      if (d.name === 'Park Row' && j === 0) continue
      street(
        pt(-spanX * dx, j * dy),
        pt(spanX * dx, j * dy),
        narrow(j, 0),
        major(j, 0),
        streetName(j, 0),
        true,
        major(j, 0),
      )
    }
    for (let k = -spanX; k <= spanX; k++)
      street(
        pt(k * dx, -spanY * dy),
        pt(k * dx, spanY * dy),
        narrow(k, 1),
        major(k, 1),
        streetName(k, 1),
        true,
        major(k, 1),
      )
    plots.push(() => {
      const odd = v === 'nml',
        outer = d.island === 0,
        ridge = v === 'modern' && outer && (d.style === 2 || d.name === 'North Ridge'),
        mills =
          v === 'modern' &&
          (d.name === 'Burnley' || d.name === 'Tricorner' || d.name === 'Industrial Waterfront')
      for (let k = -spanX; k < spanX; k++)
        for (let j = -spanY; j < spanY; j++) {
          const q = pt((k + 0.5) * dx, (j + 0.5) * dy)
          if (!inside(q, polygon) || !onLand(q)) continue
          const blockSeed = Math.imul(73856093, k) ^ Math.imul(19349663, j) ^ Math.imul(83492791, i + 42)
          const r = rng(blockSeed)
          const plotId = i + ':' + k + ':' + j
          const w0 = narrow(k, 1) / 2 + 0.27,
            w1 = narrow(k + 1, 1) / 2 + 0.27
          const h0 = narrow(j, 0) / 2 + 0.28,
            h1 = narrow(j + 1, 0) / 2 + 0.28
          const span = dx - w0 - w1,
            deep = dy - h0 - h1
          const corner = r() < 0.13
          const sparse =
            outer &&
            (q[0] < 45 ||
              q[1] < 190 ||
              d.name === 'Crestwood' ||
              d.name === 'Bristol Landing' ||
              d.name === 'Quarry Hill')
          const garden = r() < (sparse ? 0.24 : d.style === 7 ? 0.055 : d.style === 2 ? 0.076 : 0.039)
          if (past && r() > (v === 'gaslight' ? 0.76 : 0.46) * (outer ? 0.58 : 1)) continue
          // Preserve the survey's random sequence. A shared block score groups
          // villas on through roads and leaves connected stands of woodland.
          const grove = ridge ? rng(blockSeed ^ 0x6d2b79f5)() : 0
          const yard = r() * (d.style === 2 ? 0.9 : 0.59) + 0.23
          const thickness = (deep - yard) * 0.5
          let built = 0
          for (let side = 0; side < 2; side++) {
            const count = Math.max(1, Math.round(span / (d.width * (0.82 + r() * 0.35))))
            const widths = Array.from({ length: count }, () => 0.74 + r() * 0.52)
            const unit = span / widths.reduce((a, b) => a + b, 0)
            let cursor = k * dx + w0
            for (let m = 0; m < count; m++) {
              const mass = widths[m] * unit,
                px = cursor + mass / 2
              cursor += mass
              const seed = (blockSeed ^ Math.imul(2017 + m * 367 + side * 99, 1103515245)) >>> 0
              const roll = rng(seed)
              const gap = (sparse ? 0.36 : d.style === 2 ? 0.18 : 0.075) + roll() * 0.113
              const w = mass - gap,
                depth = thickness * (0.81 + roll() * 0.18)
              const py = j * dy + (side === 0 ? h0 + depth / 2 : dy - h1 - depth / 2)
              const [x, y] = pt(px, py)
              if ((past && roll() < 0.24) || (odd && roll() < 0.11)) continue
              const rx = w / 2,
                ry = depth / 2
              if (
                within(
                  x,
                  y,
                  Math.abs(cs) * rx + Math.abs(sn) * ry + 0.13,
                  Math.abs(sn) * rx + Math.abs(cs) * ry + 0.13,
                  plotBoxes,
                )
              )
                continue
              if (!inside([x, y], polygon) || !onLand([x, y])) continue
              if (banned.get(x, y).some((line) => touches(x, y, cs, sn, rx + 0.05, ry + 0.05, line))) continue
              if (
                ![
                  [-rx, -ry],
                  [-rx, ry],
                  [rx, -ry],
                  [rx, ry],
                ].every(([u, v]) => {
                  const p: P = [x + cs * u - sn * v, y + sn * u + cs * v]
                  return inside(p, polygon) && onLand(p)
                })
              )
                continue
              if (v === 'modern' && outer) {
                const shore = shoreDistance(x, y, land)
                const frontage =
                  major(j + side, 0) || (m === 0 && major(k, 1)) || (m === count - 1 && major(k + 1, 1))
                const chance = ridge
                  ? (frontage ? 0.84 : 0.44) + (grove - 0.5) * 1.1 - (d.name === 'Somerset' ? 0.11 : 0)
                  : 0.94
                if (garden || shore < (ridge ? 10 : 6) || seed % 101 >= 100 * chance) {
                  town.woodlot(c, x, y, w, depth, yaw, seed, shore < 10)
                  continue
                }
              }
              if (mills && (garden || seed % 9 === 0)) {
                town.yard(c, x, y, w, depth, yaw + (side === 0 ? Math.PI : 0), seed)
                continue
              }
              if (garden) {
                if (v === 'modern' && (d.name === 'Diamond District' || d.name === 'Midtown'))
                  town.plaza(c, x, y, w, depth, yaw, seed)
                else town.garden(c, x, y, w, depth, yaw, seed)
                continue
              }
              let [style, n, color] = styleOf(d, v, x, y, seed, roll())
              if (sparse || ridge) n = Math.min(n, 3 + (seed % 2))
              if (ridge) style = 1
              const h = n * (style === 7 ? 0.42 : style === 5 ? 0.32 : 0.28) + 0.06
              const parcel: Parcel = {
                x,
                y,
                w: ridge ? w * 0.83 : w,
                d: ridge ? depth * 0.66 : depth,
                h,
                angle: yaw + (side === 0 ? Math.PI : 0),
                color,
                style,
                seed,
                district: d.name,
                block: plotId,
                corner: corner || m === 0 || m === count - 1,
              }
              town.add(c, parcel)
              built++
            }
          }
          if (built > 0) town.blocks++
        }
    })
  }
  for (const [pts, name, width] of routes) {
    if ((city && pts[0][1] < 340) || ((kn || city) && name === 'Shore Parkway')) continue
    for (let j = 1; j < pts.length; j++) {
      for (const [index, land] of coast.entries()) {
        if (!land.length || index > 3) continue
        for (const [a, b] of cut(
          pts[j - 1],
          pts[j],
          [land, ...(city ? [] : [park]), ...barriers],
          (q) => inside(q, land) && (city || !inside(q, park)) && !within(...q, 0, 0, boxes),
        )) {
          drawStreet(a, b, width * (past ? 0.76 : 1), true, name, true)
        }
      }
    }
  }
  for (const [i, poly] of coast.entries()) {
    if (!poly.length || i > 3 || i === 0) continue
    const center: P = city ? [505, 665] : i === 1 ? [510, 296] : i === 2 ? [511, 568] : [501, 868]
    const walk = poly.map(([x, y]): P => [
      x + (center[0] - x) * (city ? 0.058 : 0.022),
      y + (center[1] - y) * (city ? 0.058 : 0.032),
    ])
    for (let j = 0; j < walk.length; j++) {
      const a = walk[j],
        b = walk[(j + 1) % walk.length]
      for (const [p, q] of cut(
        a,
        b,
        [poly, ...barriers],
        (q) => inside(q, poly) && !within(...q, 0, 0, boxes),
      ))
        drawStreet(p, q, past ? 1.14 : 1.65, true, 'Quayside')
    }
  }
  // Tie the last few metres of each bridge into a real street on that
  // bank. Reserve the same ramps when subdividing the blocks below.
  const bridgeEnds =
    v === 'begins'
      ? [
          ...crossings,
          [
            [196, 535],
            [254, 539],
          ] as [P, P],
        ]
      : crossings
  for (const [i, [a, b]] of bridgeEnds.entries()) {
    if (city || (kn && [0, 5, 6].includes(i))) continue
    for (const end of [a, b]) {
      const land = coast.find((poly) => inside(end, poly))
      if (!land) continue
      let best = Infinity,
        target: P | undefined
      for (const { a: u, b: w } of streets.names) {
        const dx = w[0] - u[0],
          dy = w[1] - u[1]
        const t = clamp(((end[0] - u[0]) * dx + (end[1] - u[1]) * dy) / (dx * dx + dy * dy))
        const pt: P = [u[0] + t * dx, u[1] + t * dy]
        const d = dist(pt, end)
        if (d < best && inside(pt, land)) {
          best = d
          target = pt
        }
      }
      if (target && best > 0.035) {
        streets.add([end, target], 2.35)
        c.at(0, 0, 0, 1, -1)
        c.path([end, target], -0.015, 2.35, belt)
      }
    }
  }
  for (const s of streets.strokes) banned.put(s)
  for (const [a, b] of crossings) if (!city) banned.put([a, b, 4.1])
  if (kn) banned.put([[714, 852], [814, 852], 4.2])
  if (v === 'begins') {
    banned.put([[196, 535], [254, 539], 4.25])
    for (let x of [202, 210]) banned.put([[x, 537], [x, 573], 1])
  }
  if (city) {
    const wall = wallPath(coast[2])
    for (let i = 1; i < wall.length; i++) banned.put([wall[i - 1], wall[i], 2.75])
    for (const p of wall) banned.put([p, p, 4.6])
    banned.put([[677, 451], [725, 352], 4.52])
  }
  for (const [i, r] of rails.entries()) {
    for (let j = 1; j < r.pts.length; j++) {
      const a = r.pts[j - 1],
        b = r.pts[j]
      banned.put([a, b, 2.8])
      if (v !== 'modern') continue
      const x = (a[0] + b[0]) / 2,
        y = (a[1] + b[1]) / 2
      const area = districtAt(v, x, y, coast)
      if (area !== 'The Bowery' && area !== 'East End' && area !== 'Park Row') continue
      // Weather the existing viaduct fascia below the colored route stripe.
      c.at(x, y, Math.atan2(b[1] - a[1], b[0] - a[0]), 1, 0)
      for (const sign of [-1, 1])
        c.rect(
          0,
          sign * 0.408,
          railHeights[i] - 0.19,
          dist(a, b) + 0.03,
          0.054,
          0.24,
          j % 3 ? '97543c' : '7f493d',
        )
    }
  }
  if (kn || v === 'dark-knight' || v === 'beyond')
    for (const y of kn ? [869, 908] : v === 'dark-knight' ? [444, 604] : [521, 604])
      banned.put([[496, y], [750, y], 3.4])
  if (kn)
    for (const [x, y, a] of [
      [345, 920, -0.15],
      [483, 840, 0.18],
      [581, 959, -0.13],
      [648, 912, 0.6],
    ])
      banned.put([[x - 19 * cos(a), y - 19 * sin(a)], [x + 19 * cos(a), y + 19 * sin(a)], 3.7])
  for (const plot of plots) plot()
  // Small forecourts connect the scaled landmarks to the surrounding street network.
  for (const [x0, y0, x1, y1] of boxes) {
    if (v === 'modern' && sites.some((p) => grounds[p.id] && p.x === (x0 + x1) / 2 && p.y === (y0 + y1) / 2))
      continue
    const plaza =
      v === 'modern' &&
      sites.find((p) => modernSquares[p.id] && p.x === (x0 + x1) / 2 && p.y === (y0 + y1) / 2)
    if (plaza) {
      const w = x1 - x0 - 1.55,
        d = y1 - y0 - 1.55
      c.at(plaza.x, plaza.y, 0, 1, 0.1)
      c.rect(0, 0, 0.047, w, d, 0.105, '988779', 0, 2)
      c.rect(0, 0, 0.106, w - 0.32, d - 0.32, 0.033, 'b7a58b', 0, 2)
      c.rect(0, -0.14, 0.125, w * 0.88, d * 0.79, 0.037, '61595a', 0, 5)
      for (const side of [-1, 1]) {
        c.rect(side * (w / 2 - 0.38), d / 2 - 0.42, 0.51, 0.083, 0.083, 0.81, iron)
        c.ball(side * (w / 2 - 0.38), d / 2 - 0.42, 0.96, 0.23, 0.23, 0.29, lamp, 1)
      }
      continue
    }
    if (
      y1 - y0 > 52 ||
      y0 < 145 ||
      y1 > 1075 ||
      x0 > 810 ||
      (x0 < 422 && y0 > 556 && y1 < 625) ||
      x1 - x0 > 40
    )
      continue
    const x = (x0 + x1) / 2,
      y = (y0 + y1) / 2,
      w = x1 - x0,
      h = y1 - y0
    if (!coast.some((poly) => inside([x, y], poly))) continue
    c.at(x, y, 0, 1, -1)
    c.rect(0, 0, 0.013, w, h, 0.026, past ? 'b09575' : '8d8583', 0, 2)
    c.rect(0, h / 2 - 0.27, 0.038, w, 0.54, 0.032, 'b49979', 0, 3)
    for (const s of [-1, 1])
      for (let j = -1; j <= 1; j++) {
        c.at(x + s * (w / 2 - 0.36), y + ((h - 1) * j) / 2, 0, sculpt, 12.2)
        c.cyl(0, 0, 1.28, 0.25, 2.5, iron)
        c.ball(0, 0, 2.76, 0.84, 0.84, 0.84, lamp, 1)
      }
  }
  if (!past) junctions(streets, (p) => town.registerJunction(p))
  return town
}
