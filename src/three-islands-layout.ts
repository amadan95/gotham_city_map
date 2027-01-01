import { circuits, nearRoad } from './city-routes.ts'
import type { Point } from './data.ts'
import { metresPerUnit } from './scale.ts'

export type DeckPoint = [x: number, y: number, elevation: number]
export type IslandId = 'midtown' | 'old-gotham' | 'arkham'
export type IslandBuilding = {
  id: string
  island: IslandId
  name: string
  center: Point
  yaw: number
  footprint: Point
  height: number
  entrance: Point
}

const islands: { id: IslandId; name: string; coast: Point[]; elevation: number }[] = [
  {
    id: 'midtown',
    name: 'Midtown',
    elevation: 0.48,
    coast: [
      [290, 540],
      [300, 497],
      [330, 461],
      [375, 440],
      [426, 434],
      [475, 440],
      [507, 464],
      [516, 500],
      [518, 535],
      [518, 569],
      [518, 587],
      [517, 601],
      [507, 605.25],
      [478, 605.25],
      [466, 603],
      [451, 600],
      [433, 600],
      [400, 600],
      [360, 597],
      [325, 585],
      [294, 570],
    ],
  },
  {
    id: 'old-gotham',
    name: 'Old Gotham and Park Row',
    elevation: 0.48,
    coast: [
      [300, 661],
      [320, 641],
      [350, 632],
      [390, 632],
      [426, 632],
      [432, 632],
      [451, 631],
      [467, 629],
      [482, 626.65],
      [515, 626.65],
      [532, 626],
      [540, 630],
      [553, 624],
      [568, 626],
      [576, 637],
      [574, 656],
      [563, 661],
      [549, 660],
      [543, 662],
      [535, 672],
      [515, 679],
      [493, 676],
      [470, 680],
      [450, 675],
      [438, 669],
      [420, 680],
      [393, 702],
      [375, 711],
      [347, 714],
      [320, 699],
      [300, 681],
    ],
  },
  {
    id: 'arkham',
    name: 'Arkham Bluffs',
    elevation: 2.35,
    coast: [
      [540, 580],
      [544, 567],
      [557, 557],
      [546, 535],
      [548, 495],
      [566, 470],
      [596, 453],
      [640, 449],
      [672, 472],
      [682, 510],
      [676, 550],
      [651, 579],
      [611, 585],
      [582, 579],
      [574, 589],
      [558, 594],
      [545, 594],
      [540, 590],
    ],
  },
]

function site(
  island: IslandId,
  id: string,
  name: string,
  center: Point,
  footprint: Point,
  height: number,
  yaw = 0,
  entrance?: Point,
): IslandBuilding {
  const distance = footprint[1] / 2
  const offset: Point = island === 'old-gotham' ? [0, 16] : island === 'arkham' ? [16, 0] : [0, 0]
  const translatedCenter: Point = [center[0] + offset[0], center[1] + offset[1]]
  const originalEntrance: Point = entrance ?? [center[0] - Math.sin(yaw) * distance, center[1] + Math.cos(yaw) * distance]
  return {
    id,
    island,
    name,
    center: translatedCenter,
    footprint,
    height,
    yaw,
    entrance: [originalEntrance[0] + offset[0], originalEntrance[1] + offset[1]],
  }
}
const m = site.bind(null, 'midtown')
const o = site.bind(null, 'old-gotham')
const a = site.bind(null, 'arkham')
const buildings = [
  m('wayne', 'Wayne Tower', [485, 578], [8.8, 8], 26.08),
  m('gazette', 'Gotham Gazette', [471, 565], [5, 5], 18),
  m('gothcorp', 'GothCorp', [502, 563], [6, 6], 15),
  m('stagg', 'Stagg Enterprises', [456, 575], [5, 5], 13),
  m('station', 'Gotham Central', [495, 591.5], [11, 8.1], 6.8, 0, [495, 595.55]),
  m('transit-office', 'Transit Offices', [502, 579], [4.1, 4], 8.3),
  m('diamond-hotel', 'Diamond Hotel', [474, 579], [5, 4.2], 6.8),
  m('station-books', 'Station Books', [489, 598.44], [2.7, 2.2], 1.8),
  m('quay-cafe', 'Quay Café', [500, 600], [2.8, 2.3], 1.5),
  m('midtown-market', 'Midtown Market', [468, 587], [4.3, 3.4], 2.7, Math.PI),
  m('parcel-office', 'Rail Parcel Office', [512.4, 589], [2.5, 3.3], 1.45, -Math.PI / 2),
  m('station-florist', 'Station Florist', [486, 598.44], [2.4, 2.2], 1.45),
  m('tower-annex', 'Wayne Annex', [492, 578], [3.5, 3.2], 3.25),
  m('midtown-library', 'Midtown Library', [474, 594], [5.2, 4], 2.9),
  m('manor', 'Wayne Manor', [375, 480], [14, 10], 9),
  m('stadium', 'Gotham Stadium', [420, 480], [18, 14], 5),
  m('arena', 'Gotham Square Garden', [460, 480], [15, 12], 7),
  m('clock', 'Clock Tower', [390, 520], [7, 7], 15),
  m('museum', 'Gotham Museum of Antiquities', [420, 520], [12, 9], 7),
  m('bank', 'Gotham National Bank', [450, 520], [9, 7], 8),
  m('iceberg', 'Iceberg Lounge', [345, 550], [10, 8], 6),
  m('opera', 'Gotham Opera House', [380, 560], [10, 8], 7),
  m('uni', 'Gotham University', [405, 570], [13, 10], 8),
  m('royal', 'Gotham Royal Hotel', [330, 530], [8, 7], 10),
  m('shreck', 'Shreck’s Department Store', [350, 510], [8, 7], 9),
  m('exchange', 'Stock Exchange', [400, 500], [8, 7], 10),
  m('panessa', 'Panessa Studios', [480, 500], [10, 8], 7),
  m('mercy', 'Mercy Hospital', [365, 575], [9, 7], 9),
  m('elliot', 'Elliot Memorial Hospital', [420, 550], [9, 7], 10),
  m('wonder-spire', 'Wonder Tower', [440, 490], [7, 7], 20),
  o('monarch', 'Monarch Theatre', [499, 625], [5.5, 4.75], 6.67, Math.PI, [499, 622.15]),
  o('clinic', 'Leslie Thompkins Clinic', [504.5, 625], [2.6, 3], 2.65, Math.PI),
  o('row-tailor', 'Park Row Tailor', [502.26, 619.95], [2, 1.8], 2.2, Math.PI),
  o('row-news', 'Park Row News', [504.46, 619.95], [2, 1.8], 1.95, Math.PI),
  o('rowhouse-west', 'Robinson House', [513, 615], [2.5, 3.25], 2.75),
  o('rowhouse-east', 'Finger House', [516, 615], [2.5, 3.25], 2.65),
  o('church', 'Gotham Cathedral', [484, 628.5], [4.2, 6.4], 6.64),
  o('hall', 'City Hall', [491.5, 628.5], [5.5, 4.6], 4.75),
  o('civic-annex', 'Civic Records', [490, 637.5], [3.7, 2.8], 2.6, Math.PI),
  o('gcpd', 'GCPD Headquarters', [512.5, 626.5], [6, 4.6], 3.25),
  o('harbor-shed', 'Harbor Works Shed', [532, 620], [5.5, 3.5], 2.45, Math.PI),
  o('park-cafe', 'Robinson Park Café', [482, 620], [2.3, 2], 1.4),
  o('ace', 'ACE Chemicals', [360, 645], [14, 9], 9),
  o('blackgate', 'Blackgate Prison', [365, 670], [14, 9], 8),
  o('mill', 'Sionis Steel Mill', [400, 640], [12, 8], 8),
  o('armory', 'Gotham Armory', [390, 660], [9, 7], 7),
  o('court', 'County Courthouse', [420, 635], [9, 7], 8),
  o('power', 'Somerset Power', [340, 650], [10, 8], 9),
  o('park-court', 'Park Row Courthouse', [418, 648], [7, 6], 7),
  o('commerce', 'Merchants’ Exchange', [394, 669], [8, 6], 7),
  a('arkham', 'Arkham Asylum', [534, 578], [13.5, 7], 8.92),
  a('glass', 'Arkham Botanical Gardens', [541.5, 584], [8.9, 3.6], 3.85),
  a('groundskeeper', 'Groundskeeper’s Cottage', [528.6, 586], [2.25, 1.85], 1.65, -Math.PI / 2),
  a('gate', 'Island Gatehouse', [535.8, 591], [2.65, 1.8], 1.8),
]
// Each run is one designed street wall. Heights follow the block silhouette,
// with narrow lots in the old city and wider setbacks in the financial district.
export type BlockStyle = 'deco' | 'brick' | 'works' | 'ward'
export type District = 'civic' | 'commercial' | 'residential' | 'industrial' | 'ward' | 'core'
export type Lot = IslandBuilding & { district: District; style: BlockStyle; street: string; order: number; plan: 'attached' | 'corner' | 'courtyard' | 'recessed'; roof: 'parapet' | 'mansard' | 'gable' | 'pitched' | 'mechanical'; rhythm: number; setback: number }
export const blocks: Lot[] = []
const plans = ['attached', 'corner', 'courtyard', 'recessed'] as const
const roofs = ['parapet', 'mansard', 'gable', 'pitched', 'mechanical'] as const
function lot(building: IslandBuilding, style: BlockStyle, street: string, order: number, setback: number): Lot {
  // Selections depend on the address, so inserting a lot elsewhere leaves it unchanged.
  const key = [...building.id].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)
  const [x, y] = building.center
  const district: District = style === 'ward' ? 'ward' : style === 'works' ? 'industrial' :
    building.island === 'old-gotham' ? (x < 425 ? 'industrial' : 'core') :
    x < 385 ? 'residential' : x < 445 && y < 550 ? 'civic' : x < 465 ? 'commercial' : 'core'
  return { ...building, district, style, street, order, plan: plans[(key + order) % plans.length], roof: roofs[(key + order) % roofs.length], rhythm: 2 + key % 4, setback }
}
function row(
  style: BlockStyle,
  x: number,
  end: number,
  y: number,
  depth: number,
  heights: number[],
  north = false,
) {
  const region = style === 'ward' ? a : y < 606 ? m : o
  const street = `${style}-${x}-${y}`
  const weights = heights.map((_, i) => [0.84, 1.12, 0.96, 1.08, 1][i % 5])
  const unit = (end - x) / weights.reduce((sum, weight) => sum + weight, 0)
  let edge = x
  heights.forEach((h, i) => {
    const width = unit * weights[i]
    const setback = [0, 0.08, 0.16, 0.04][i % 4]
    const building = region(`lot-${street}-${i}`, style, [edge + width / 2, y + (north ? -setback : setback)], [width - 0.03, depth - setback * 2], h, north ? Math.PI : 0)
    blocks.push(lot(building, style, street, i, setback))
    edge += width
  })
}
row('deco', 469, 484, 550, 5, [5, 8, 6])
row('deco', 487, 500, 550, 5, [7, 10, 5])
row('brick', 449, 463, 559, 4, [4, 5, 4, 6])
row('deco', 466, 484, 558, 5, [9, 6, 12, 8])
row('deco', 487, 498, 558, 5, [11, 7])
row('deco', 501, 512, 557, 4, [6, 9])
row('deco', 435, 449, 566, 5, [4, 7, 5])
row('deco', 452, 466, 566, 5, [8, 10, 6])
row('deco', 475, 484, 566, 5, [8, 14])
row('deco', 487, 498, 566, 5, [12, 17])
row('deco', 507, 514, 566, 5, [7, 5])
row('brick', 429, 449, 575, 5, [3, 4, 4.5, 3, 5, 4])
row('deco', 465, 470, 582, 3, [5])
row('deco', 478, 480, 579, 4, [8])
row('deco', 495, 499, 579, 5, [10])
row('deco', 512, 516, 577, 4, [6])
row('brick', 426, 436, 583, 5, [3, 4, 3])
row('deco', 439, 449, 583, 5, [6, 9, 5])
row('deco', 452, 460, 583, 5, [7, 5])
row('brick', 427, 436, 591, 5, [4, 3, 4])
row('brick', 439, 449, 591, 5, [5, 4, 3])
row('brick', 452, 460, 591, 5, [4, 5, 3])
row('brick', 463, 469, 595, 4, [3, 4])
row('brick', 472, 478, 600, 3, [3, 2.5])
row('deco', 477, 483, 587, 3, [6, 5])
row('brick', 479, 483, 593.35, 3.3, [4])
row('brick', 487, 489, 594, 3, [3])
row('brick', 502, 504, 593, 3, [3])
row('deco', 507, 515, 595, 5, [5, 4])
row('brick', 507, 513, 600, 3, [3, 2])
// The Narrows and the cathedral precinct.
for (const [y, heights] of [
  [621, [3, 4, 3, 5, 4]],
  [629, [4, 3, 4, 5, 3]],
  [637, [3, 5, 4, 3, 4]],
  [645, [4, 3, 4, 4, 3]],
] as const) {
  const x = y === 645 ? 440 : 436
  row('brick', x, 450, y, 5, heights.slice(0, y === 645 ? 3 : 5), y === 629)
  if (y === 629) row('brick', 453, 464, y, 4.8, [5, 7], true)
  else if (y === 645) row('brick', 453, 464, y, 4.3, [3, 3.5, 4, 6, 3])
  else row('brick', 453, 464, y, 5, [4, 3, 5, 4], y === 637)
  row('brick', 467, 476, y, y === 637 ? 3.6 : 5, y === 621 ? [6, 3] : y === 637 ? [4, 3, 6, 3] : [3, 4, 3])
}
row('brick', 453, 464, 652, 4, [3, 3.5, 4])
row('brick', 467, 476, 652, 4, [4, 3, 3])
row('brick', 479, 485, 639, 4, [3, 4])
row('brick', 479, 494, 646, 5, [4, 3, 4, 3, 3])
row('brick', 497, 505, 630, 3, [2.5, 3, 2])
row('brick', 496, 505, 639, 5, [3, 4, 3], true)
row('brick', 497, 505, 647, 5, [3, 4, 3])
row('brick', 509, 520, 638, 5, [3, 5, 4, 3], true)
row('brick', 509, 520, 646, 5, [4, 3, 4, 4])
row('brick', 523, 534, 637, 5, [4, 3, 4, 3])
row('brick', 523, 534, 645, 5, [3, 4, 3])
row('brick', 501, 505, 614, 4, [3, 2])
row('brick', 509, 511, 615, 4, [3])
row('brick', 509, 519, 619.6, 2.5, [2, 2.5, 3, 2])
row('brick', 519, 525, 614, 3, [3, 4])
row('brick', 517, 521, 626.5, 4, [3, 3.5])
// Eastern shipyards and the asylum's separate uphill wards.
row('works', 537, 548, 620, 5, [3, 4])
row('works', 551, 567, 616, 5, [3, 4, 3])
row('works', 535, 548, 629, 6, [4, 3])
row('works', 551, 571, 625, 6, [4, 5, 3])
row('works', 537, 546, 638, 5, [3, 3])
row('works', 551, 569, 635, 6, [3, 4, 3])
row('ward', 537, 546, 567, 5, [4, 5])
row('ward', 550, 559, 573, 5, [4, 3])
row('ward', 548, 555, 582, 4, [3])

// A continuous theater frontage frames the bend but leaves the civic dome visible.
row('brick', 487, 496.2, 624.65, 2.75, [3.6, 2.9, 3.2, 4.4, 3.8], true)
const authoredBlockCount = blocks.length

// Outer neighborhoods grow in irregular groups around the inherited core.
// Vary the lot widths, setbacks, footprints and skyline within each street band.
function district(style: BlockStyle, left: number, right: number, top: number, bottom: number, seed: number) {
  const random = (n: number) => {
    const value = Math.sin(n * 91.73 + seed * 17.19) * 43758.5453
    return value - Math.floor(value)
  }
  let index = 0
  for (let y = top; y < bottom; y += 10.5) {
    let x = left + random(index++) * 2
    while (x < right) {
      const n = index++
      const width = 4.4 + random(n + 1) * 4.2
      const depth = 4.3 + random(n + 2) * 3.8
      const cx = x + width / 2
      // Each neighborhood has its own street grain: radial avenues around the
      // museum, diagonal commercial blocks, and meandering older streets.
      const civic = style === 'deco' && cx >= 385 && cx < 445 && y < 550
      const residential = style === 'deco' && cx < 385
      const oldCity = style === 'brick'
      const dx = cx - 420, dy = y - 520
      const bend = civic ? 0.12 * dx + 4 * Math.sin(dx / 18) :
        oldCity ? 7 * Math.sin((cx - left) / 17 + seed * 0.3) :
        residential ? 5 * Math.sin((cx - left) / 15 + seed) : 0.23 * (cx - left)
      const cy = y + bend + (random(n + 3) - 0.5) * 1.5
      // Keep the museum's radial approaches legible through the skyline.
      const sightline = civic && Math.abs(dx) > 11 && Math.abs(dy - dx * 0.45) < 2.2
      if (sightline) { x += width + 2; continue }
      const cluster = 0.5 + 0.5 * Math.cos(cx / 15 + y / 19 + seed)
      const height = style === 'ward' ? 3 + random(n + 4) * 3 :
        oldCity ? 2.6 + random(n + 4) * 3.5 + cluster * 2 :
        residential ? 2.8 + random(n + 4) * 3.5 + cluster * 3 :
        civic ? 3.5 + random(n + 4) * 4 + cluster * 3 :
        5 + random(n + 4) * 5 + cluster * 13
      const region = style === 'ward' ? a : style === 'brick' ? o : m
      const street = `${style}-${left}-${y}`
      const yaw = style === 'ward' ? 0 : civic ? Math.atan2(dy, dx) + Math.PI / 2 :
        oldCity ? Math.atan(7 / 17 * Math.cos((cx - left) / 17 + seed * 0.3)) :
        residential ? Math.atan(5 / 15 * Math.cos((cx - left) / 15 + seed)) : 0.23
      const building = region(`lot-${street}-${n}`, style, [cx, cy], [width, depth], height, yaw)
      blocks.push(lot(building, style, street, n, Math.abs(cy - y)))
      x += width + 0.7 + random(n + 6) * 2.4
    }
  }
}
district('deco', 310, 512, 466, 542, 4)
district('deco', 310, 423, 548, 594, 9)
district('brick', 317, 425, 626, 685, 14)
// Arkham's outlying wards sit in a landscape rather than a continuous grid.
district('ward', 555, 573, 487, 508, 20)
district('ward', 600, 619, 518, 539, 23)
district('ward', 572, 590, 548, 560, 27)

district('deco', 429, 486, 543, 553, 6)
district('deco', 435, 465, 553, 561, 7)
district('brick', 425, 442, 562, 574, 15)
// Smaller bands complete the western approaches and the edge of the civic core.
district('deco', 335, 425, 518, 548, 31)
district('deco', 350, 425, 594, 599, 32)
district('deco', 425, 465, 530, 542, 33)
district('brick', 330, 425, 610, 626, 34)
district('brick', 340, 425, 652, 679, 35)
// New outer waterfront neighborhoods leave the widened harbor open.
district('deco', 300, 500, 450, 466, 41)
district('brick', 330, 540, 678, 703, 42)
district('ward', 620, 658, 480, 550, 43)
// Narrow plots fill the gaps between the larger street bands. Keep the
// station approaches, rail loop and pedestrian spine free of new buildings.
function infill(style: 'deco' | 'brick', left: number, right: number, top: number, bottom: number) {
  const region = style === 'deco' ? m : o
  for (let y = top; y < bottom; y += 4.2) {
    for (let x = left; x < right; x += 4.2) {
      const n = Math.round(x * 13 + y * 17)
      const civic = style === 'deco' && x >= 385 && x < 445 && y < 550
      const residential = style === 'deco' && x < 385
      const angle = civic ? Math.atan2(y - 520, x - 420) + Math.PI / 2 :
        style === 'brick' ? 0.24 * Math.sin(x / 13) : residential ? 0.2 * Math.sin(x / 15) : 0.23
      const cx = x + Math.sin(n) * 0.45
      const cy = y + Math.cos(n) * 0.45 + (style === 'brick' ? 2 * Math.sin(x / 13) : residential ? 1.5 * Math.sin(x / 15) : 0)
      if (civic && Math.abs(x - 420) > 11 && Math.abs((y - 520) - (x - 420) * 0.45) < 2.2) continue
      if (cx > 513 && Math.abs(cy - 566) < 3) continue
      if (Math.abs(cx - 458) < 4 && cy > 596 || Math.abs(cx - 430) < 4 && cy > 613 && cy < 622) continue
      // Reserve the rail and crossings, including room for their approaches.
      if (cx > 459 && cx < 514 && cy > 568 && cy < 604) continue
      if (cx > 465 && cx < 501 && cy > 600 && cy < 624) continue
      const size = 2.6 + (Math.sin(n * 1.3) + 1) * 0.35
      const cluster = (Math.cos(x / 15 + y / 19) + 1) / 2
      const height = style === 'brick' ? 2.5 + (Math.sin(n * 0.8) + 1) * 1.4 + cluster :
        residential || civic ? 3 + (Math.sin(n * 0.8) + 1) * 1.6 + cluster * 2 :
        4 + (Math.sin(n * 0.8) + 1) * 2 + cluster * 6
      const depth = size * (0.8 + (Math.cos(n * 0.6) + 1) * 0.2)
      const yaw = angle + Math.sin(n * 0.3) * 0.04
      const building = region(`infill-${style}-${Math.round(y)}-${Math.round(x)}`, style, [cx, cy], [size, depth], height, yaw)
      if (building.island === 'old-gotham' && building.center[0] > 532 && building.center[0] < 552 && building.center[1] < 632) {
        building.height = Math.min(1.69, building.height)
      }
      blocks.push(lot(building, style, `infill-${style}-${Math.round(y)}`, n, Math.abs(cy - y)))
    }
  }
}
infill('deco', 310, 516, 465, 600)
infill('brick', 317, 570, 616, 688)
// Discard peripheral lots clipped by the irregular coast.
for (let i = blocks.length - 1; i >= authoredBlockCount; i--) {
  const b = blocks[i]
  const coast = islands.find((region) => region.id === b.island)!.coast
  const contains = ([x, y]: Point) => {
    let contained = false
    for (let j = 0, k = coast.length - 1; j < coast.length; k = j++) {
      const [a, b] = coast[j], [u, v] = coast[k]
      if ((b > y) !== (v > y) && x < ((u - a) * (y - b)) / (v - b) + a) contained = !contained
    }
    return contained
  }
  const collision = buildings.some(other => footprintsOverlap(b, other)) ||
    blocks.some((other, j) => j < i && footprintsOverlap(b, other))
  if (!footprintCorners(b).every(contains) || collision) blocks.splice(i, 1)
}
// Keep the public side of each address open for the approach, doorway and
// pavement. The surrounding block may stay tight along the other three sides.
export const forecourts = buildings.map(b => {
  const size = Math.min(6.7, b.footprint[0] * .77)
  const depth = Math.min(6, Math.max(2.2, size * .88))
  const center: Point = [
    b.entrance[0] - Math.sin(b.yaw) * depth / 2,
    b.entrance[1] + Math.cos(b.yaw) * depth / 2
  ]
  const footprint: Point = [size, depth]
  return { ...b, center, footprint }
})
for (let i = blocks.length - 1; i >= 0; i--) {
  if (forecourts.some(f => footprintsOverlap(blocks[i], f)) || circuits.some(r => nearRoad(blocks[i], r, .87))) blocks.splice(i, 1)
}
export const islandBuilding = (id: string) => buildings.find((building) => building.id === id)!
export const island = (id: IslandId) => islands.find((entry) => entry.id === id)!
const ground = 0.48
const walk: DeckPoint[] = [
  [...islandBuilding('monarch').entrance, ground],
  [497.7, 638.15, ground],
  [496.1, 637.6, ground],
  [495.65, 636.35, ground],
  [495, 634.4, ground],
  [495, 632.9, 0.65],
  [495, 631.2, 0.65],
  [495.15, 629.4, ground],
  [495.15, 626.65, ground],
  [495.15, 605.25, ground],
  [495.15, 602.4, ground],
  [493.65, 600.4, ground],
  [493.65, 598.15, ground],
  [...islandBuilding('station').entrance, ground],
]
const railPoints: Point[] = [
  [495, 590],
  [500, 590],
  [504, 590],
  [508, 588.6],
  [509.7, 585.2],
  [508.9, 581.6],
  [506.9, 578.2],
  [503.4, 574.6],
  [498, 573],
  [490, 572.2],
  [480, 572.2],
  [473, 573.4],
  [465.5, 577.2],
  [462.8, 582],
  [463.6, 587.5],
  [468, 590],
  [475.5, 590],
  [483, 590],
  [490, 590],
  [495, 590],
]
export type WaterfrontSite = IslandBuilding & {
  floor: number
  fascia: [width: number, height: number, level: number, offset: number]
  note: string
  berth: boolean
}
function shoreSite(id: string, name: string, island: IslandId, center: Point, footprint: Point, height: number,
  yaw: number, fascia: WaterfrontSite['fascia'], note: string, berth = false, floor = .48): WaterfrontSite {
  return {
    id, name, island, center, footprint, height, yaw, fascia, note, berth, floor,
    entrance: [center[0] - Math.sin(yaw) * fascia[3], center[1] + Math.cos(yaw) * fascia[3]]
  }
}

const waterfront = [
  shoreSite('grand-pier', 'Grand Harbor Pier', 'midtown', [483.5, 605.2], [18.8, 2], 2.4, 0, [3.86, .53, 1.34, .9],
    'Under the copper canopy, porters move luggage between the ticket hall and a three-funnel liner.', true, .43),
  shoreSite('bristol-house', 'Bristol Landing', 'midtown', [300.5, 540], [14, 6], 6.2, Math.PI / 2, [4.64, .47, 2.03, 3.39],
    'The western ferry house opens onto two long piers and the small craft basin. Its glazed clock faces the river.'),
  shoreSite('north-baths', 'North Point Baths', 'midtown', [465, 450.6], [16, 8], 5.75, Math.PI, [5.08, .54, 2.26, 4.35],
    'A glass-roofed pool, flanked by twin copper pavilions, overlooks the north shoreline.'),
  shoreSite('quay-market', 'West End Fish Market', 'old-gotham', [307.7, 670], [11.6, 5.6], 3.6, Math.PI / 2, [4.46, .54, 1.39, 2.89],
    'Striped stalls line a covered market. Small boats unload baskets below the open bays.'),
  shoreSite('tricorner-dock', 'Tricorner Yards', 'old-gotham', [348.5, 708], [12, 4.2], 4.75, .08, [3.23, .49, 1.82, 2.41],
    'The south slipways run past a row of sawtooth workshops and a riveted travelling gantry.'),
  shoreSite('ironworks', 'Gotham Ironworks', 'old-gotham', [559, 627.28], [14.4, 3.23], 8.5, Math.PI + .052, [3.64, .46, 2.1, 1.78],
    'Traveling cranes serve the glowing foundry shop across the sound from the boathouse.'),
  shoreSite('sound-light', 'Crown Point Light', 'arkham', [533, 598], [4.7, 4.7], 7.55, -.28, [2.19, .32, 1.18, 1.15],
    'A rotating lantern marks the bend from the harbor into the narrower sound.', true, .28),
  shoreSite('ward-boathouse', 'Arkham Boathouse', 'arkham', [568, 590.4], [3.45, 2.2], 3.84, -.3, [2.58, .36, 1.94, 1.16],
    'A timber landing and three boat bays occupy the rocks east of the main ferry stair.', true, .29)
]

// The passenger runs, workboats and ferry occupy separate channels.
const boats: { id: string; name: string; radius: number; speed: number; offset: number; bearing: number; pitch: number; points: Point[] }[] = [
  { id: 'harbor-tug', name: 'Harbor tug', radius: 1.65, speed: 0.7, offset: 0, bearing: -.12, pitch: 22, points: [
    [477, 618], [481, 616.8], [487, 617], [490, 619], [486, 621], [480, 621], [477, 618],
  ] },
  { id: 'basin-launch', name: 'Basin launch', radius: 1.2, speed: 0.85, offset: 7, bearing: -1.46, pitch: 22, points: [
    [388, 608], [394, 604], [412, 605], [425, 608], [416, 612], [398, 614], [388, 608],
  ] },
  { id: 'sound-barge', name: 'Sound cargo barge', radius: 1.8, speed: 0.52, offset: 13, bearing: Math.PI - .14, pitch: 22, points: [
    [551, 611], [557, 605], [568, 605], [574, 612], [570, 618], [559, 618], [551, 611],
  ] },
  { id: 'channel-launch', name: 'Channel launch', radius: 1.2, speed: 0.8, offset: 19, bearing: .31, pitch: 22, points: [
    [500, 617], [504, 611], [515, 610], [523, 617], [516, 621], [504, 622], [500, 617],
  ] },
  { id: 'bridge-pilot', name: 'Harbor pilot', radius: 1.2, speed: 0.87, offset: 4, bearing: .08, pitch: 17, points: [
    [449, 621], [455, 614], [462, 609], [465, 614], [462, 622], [453, 625], [449, 621],
  ] },
  { id: 'bluff-launch', name: 'Bluff packet', radius: 1.2, speed: 0.72, offset: 9, bearing: -1.51, pitch: 2.5, points: [
    [524, 578], [531, 572], [537, 574], [533, 584], [526, 591], [524, 578],
  ] },
]

export const threeIslandsLayout = {
  waterfront,
  boats,
  islands,
  buildings,
  walk: {
    id: 'park-row-spine',
    name: 'Park Row Spine',
    points: walk,
    beats: [
      { name: 'Monarch Theatre and Crime Alley', start: 0, end: 3, camera: 0 },
      { name: 'Robinson Park', start: 3, end: 8, camera: 5 },
      { name: 'Pedestrian Crossing', start: 8, end: 9, camera: 8 },
      { name: 'Gotham Central', start: 9, end: 13, camera: 13 },
    ],
  },
  suspensionBridge: { landfalls: [[470, 603.75], [470, 628.53]] as Point[], piers: [[470, 610], [470, 622]] as Point[], height: 5.8, width: 3 },
  crossings: [{ id: 'park-row-crossing', from: 'old-gotham', to: 'midtown', points: walk.slice(8, 10) }],
  rail: { points: railPoints, elevation: 0.98, stop: railPoints[0], yaw: 0, clearLength: 9.65, width: 3.85 },
  bluff: {
    ground: 2.35,
    terraces: [[551, 590.8, 9.4, 1.0, 2.48], [550.8, 589.5, 10.4, 1.2, 2.68], [550.5, 588.1, 11.2, 1.3, 2.88]] as [number, number, number, number, number][],
  },
  ferry: {
    points: [
      [532.15, 623.85],
      [539.2, 613.8],
      [548.7, 602.65],
      [553.6, 596.5],
    ] as Point[],
    landings: [
      [532.15, 626.7],
      [553.6, 593.99],
    ] as Point[],
    paths: [
      [[532, 627], [532.15, 626.7]],
      [[549, 583], [549, 587], [553.6, 589], [553.6, 593.99]],
    ] as Point[][],
    vesselScale: 0.075,
  },
  anchors: {
    alley: [502.1, 638.9] as Point,
    park: [490.6, 632.2] as Point,
    cemetery: [557, 590.6] as Point,
    signal: [513.85, 642.2] as Point,
  },
}
export const walkDistance = (points: DeckPoint[] = walk) =>
  points
    .slice(1)
    .reduce(
      (length, p, i) =>
        length + Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]) * metresPerUnit,
      0,
    )
export const islandBounds = islands
  .flatMap(({ coast }) => coast)
  .reduce(
    ([left, top, right, bottom], [x, y]) => [
      Math.min(left, x),
      Math.min(top, y),
      Math.max(right, x),
      Math.max(bottom, y),
    ],
    [Infinity, Infinity, -Infinity, -Infinity],
  )
export function footprintCorners({ center, footprint: [w, d], yaw }: IslandBuilding): Point[] {
  return [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ].map(([x, y]) => [
    center[0] + x * Math.cos(yaw) - y * Math.sin(yaw),
    center[1] + x * Math.sin(yaw) + y * Math.cos(yaw),
  ])
}

// Separating axes work for any rotation and treat touching edges as non-overlapping.
export function footprintsOverlap(a: IslandBuilding, b: IslandBuilding): boolean {
  // Reject distant lots before allocating corner arrays for the separating-axis test.
  const reach = (a.footprint[0] + a.footprint[1] + b.footprint[0] + b.footprint[1]) / 2
  if (Math.abs(a.center[0] - b.center[0]) > reach || Math.abs(a.center[1] - b.center[1]) > reach) return false
  const first = footprintCorners(a), second = footprintCorners(b)
  for (const polygon of [first, second]) {
    for (let i = 0; i < polygon.length; i++) {
      const p = polygon[i], q = polygon[(i + 1) % polygon.length]
      const axis: Point = [q[1] - p[1], p[0] - q[0]]
      const project = (points: Point[]) => points.map(([x, y]) => x * axis[0] + y * axis[1])
      const u = project(first), v = project(second)
      if (Math.max(...u) <= Math.min(...v) + 1e-9 || Math.max(...v) <= Math.min(...u) + 1e-9) return false
    }
  }
  return true
}
