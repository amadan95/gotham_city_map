import { marketStreets } from './market-streets.ts'
import { pave } from './city-paving.ts'
import { circuits, nearRoad } from './city-routes.ts'
import { Clay, type P, pi, dist, rng } from './clay.ts'
import { buildBlocks } from './blocks.ts'
import { waterfrontQuarters } from './waterfront-quarters.ts'
import { grandWaterfront } from './grand-waterfront.ts'
import { harborLandmark } from './harbor-architecture.ts'
import {
  blocks,
  islandBounds,
  forecourts,
  threeIslandsLayout as layout,
  island,
  type IslandBuilding,
} from './three-islands-layout.ts'
import { inside } from './data.ts'
import {
  cathedral,
  civicHall,
  gardenGlasshouse,
  iron,
  copper,
  cutStone,
  slate,
  brick,
} from './diorama.ts'
import { wayneTower, gazetteTower, gothcorpTower, staggTower, monarchTheatre, centralConcourse, centralTrainShed } from './midtown.ts'
import { lamp, Route, track, train, carPitch, tree } from './models.ts'
import { installLandmarkSigns } from './landmark-signs.ts'
import { ornament } from './ornament.ts'
import { crane, jib } from './landmarks.ts'
import { trip, trainScale, islandRun } from './transit.ts'
import type { Streets } from './neighborhood.ts'
import type { Moving } from './world.ts'

function parkRowFrontage(c: Clay, b: IslandBuilding) {
  const [w, d] = b.footprint
  const h = b.height
  const clinic = b.id === 'clinic'
  const tailor = b.id === 'row-tailor'
  const wall = clinic ? '955d4e' : tailor ? 'a87960' : '8a6152'
  const cornice = clinic ? 'b99e82' : 'c2a98c'
  const roofBase = h * (clinic ? 0.72 : 0.76)
  c.box(0, 0, 0.09, w, d, 0.18, '817367')
  c.rect(0, 0, roofBase / 2, w, d, roofBase, wall, 0, 24)
  c.box(0, 0, roofBase, w + 0.09, d + 0.09, 0.1, cornice)
  // A steep slate roof and individual dormers give the small block a skyline.
  c.put('r', 0, 0, roofBase + (h - roofBase) * 0.5, w, d, h - roofBase, slate)
  for (const x of clinic ? [-w * 0.23, w * 0.23] : [0]) {
    c.box(x, d * 0.32, roofBase + 0.18, w * 0.2, 0.32, 0.34, wall)
    c.put('r', x, d * 0.32, roofBase + 0.42, w * 0.25, 0.4, 0.2, slate)
    c.rect(x, d * 0.5 + 0.02, roofBase + 0.18, w * 0.11, 0.04, 0.2, 'd6a26a', 0, 1)
  }
  c.box(-w * 0.32, -d * 0.22, h + 0.13, 0.25, 0.25, 0.42, wall)
  c.box(-w * 0.32, -d * 0.22, h + 0.35, 0.32, 0.32, 0.07, cornice)
  for (const z of [0.95, 1.48]) for (const side of [-1, 1]) {
    c.rect(side * w * 0.27, d / 2 + 0.025, z, w * 0.22, 0.05, 0.36, iron)
    c.rect(side * w * 0.27, d / 2 + 0.055, z, w * 0.16, 0.03, 0.29, 'd8a169', 0, 1)
  }
  c.box(0, d / 2 + 0.03, 0.29, 0.42, 0.12, 0.58, iron)
  if (clinic) {
    // Projecting bay and its small hipped cap face the street beside the alley.
    c.box(w * 0.23, d / 2 + 0.13, 1.25, w * 0.42, 0.3, 0.95, copper)
    c.rect(w * 0.23, d / 2 + 0.3, 1.27, w * 0.32, 0.05, 0.7, 'd9a46a', 0, 1)
    c.put('r', w * 0.23, d / 2 + 0.13, 1.82, w * 0.5, 0.42, 0.22, copper)
  } else if (tailor) {
    c.rect(0, d / 2 + 0.08, 0.47, w * 0.78, 0.06, 0.48, 'd4a16c', 0, 1)
    c.box(0, d / 2 + 0.17, 0.76, w * 0.92, 0.38, 0.1, '8d493c')
    for (let x = -w * 0.36; x <= w * 0.36; x += w * 0.18) c.box(x, d / 2 + 0.18, 0.82, w * 0.08, 0.36, 0.025, 'dbc2a0')
  } else {
    c.rect(0, d / 2 + 0.08, 0.43, w * 0.74, 0.06, 0.48, 'd8a36a', 0, 1)
    c.box(0, d / 2 + 0.12, 0.75, w * 0.88, 0.24, 0.12, copper)
    for (const z of [1.02, 1.54]) {
      c.box(w * 0.22, d / 2 + 0.19, z, w * 0.5, 0.4, 0.06, iron)
      c.rod([0, d / 2 + 0.37], [w * 0.44, d / 2 + 0.37], z + 0.26, 0.035, iron)
    }
    c.rod([0, d / 2 + 0.35], [w * 0.4, d / 2 + 0.35], 1.02, 0.045, iron, 1.54)
  }
}

function frontage(c: Clay, b: IslandBuilding, index: number) {
  if (['clinic', 'row-tailor', 'row-news'].includes(b.id)) return parkRowFrontage(c, b)
  const [w, d] = b.footprint
  const h = b.height
  const stone = ['907264', 'aa9280', '875548', 'a19480', '745953'][index % 5]
  const tower = h > 5
  const shed = b.id === 'harbor-shed'
  const roof = shed ? h - 0.55 : h * 0.88
  c.rect(0, 0, roof / 2, w, d, roof, stone, 0, 15)
  c.box(0, 0, 0.09, w + 0.16, d + 0.16, 0.18, '847867')
  c.rect(0, 0, roof, w + 0.12, d + 0.12, 0.12, cutStone)
  if (shed) {
    for (let j = -1; j <= 1; j++) c.put('r', (j * w) / 3, 0, roof + 0.29, w / 3, d, 0.58, slate)
  } else {
    c.put(tower ? 'h' : 'r', 0, 0, (roof + h) / 2, d, w, h - roof, tower ? copper : slate, pi / 2)
  }
  const floors = Math.max(1, Math.floor(roof / 0.5))
  for (let j = 0; j < floors; j++) {
    const z = ((j + 0.52) * roof) / floors
    if (j > 0) c.rect(0, 0, (j * roof) / floors, w + 0.05, d + 0.05, 0.045, 'b79979')
    for (const side of [-1, 1]) {
      const bays = Math.floor(w / 0.49)
      for (let k = 0; k < bays; k++) {
        const x = ((k + 0.5) / bays - 0.5) * w
        if (!j && Math.abs(x) < 0.35) continue
        c.rect(x, side * (d / 2 + 0.014), z, 0.26, 0.045, 0.31, iron)
        c.rect(
          x,
          side * (d / 2 + 0.042),
          z,
          0.19,
          0.025,
          0.235,
          'c28c53',
          0,
          +((j + k + index) % 3 === 0 || !j),
        )
      }
      for (let k = 0.35; k < d; k += 0.55)
        c.rect(side * (w / 2 + 0.01), k - d / 2, z, 0.04, 0.24, 0.29, '433f40')
    }
  }
  c.box(0, d / 2, 0.26, 0.5, 0.12, 0.52, iron)
  c.box(0, d / 2 + 0.09, 0.54, w * 0.78, 0.36, 0.08, index % 2 ? '783d32' : copper)
  // Park Row's small addresses have their own profiles, readable from the walk.
  if (b.id === 'rowhouse-west') {
    c.box(0, d / 2 + 0.16, h * 0.58, w * 0.55, 0.4, h * 0.48, copper)
    for (const x of [-0.35, 0, 0.35]) c.rect(x, d / 2 + 0.38, h * 0.59, 0.22, 0.04, h * 0.34, 'c28c53', 0, 1)
    c.put('r', 0, d / 2 + 0.16, h * 0.85, w * 0.64, 0.5, 0.3, copper)
  }
  if (b.id === 'rowhouse-east') {
    for (const z of [0.9, 1.65]) {
      c.box(w * 0.22, d / 2 + 0.18, z, w * 0.56, 0.4, 0.07, iron)
      c.rod([0, d / 2 + 0.36], [w * 0.44, d / 2 + 0.36], z + 0.32, 0.035, iron)
    }
    c.rod([0, d / 2 + 0.35], [w * 0.4, d / 2 + 0.35], 0.9, 0.045, iron, 1.65)
  }
  if (b.id === 'row-news') {
    c.box(0, d / 2 + 0.1, 0.75, w * 0.9, 0.2, 0.12, copper)
    c.rect(0, d / 2 + 0.08, 0.43, w * 0.72, 0.05, 0.48, 'c28c53', 0, 1)
  }
  if (tower) for (let k = -2; k <= 2; k++) c.box(k * w * 0.219, 0, roof / 2, 0.11, d + 0.18, roof, cutStone)
}

// The asylum is composed as one continuous hilltop institution, with a
// central bell tower and lower wards stepping down toward the gardens.
function arkhamCastle(c: Clay) {
  const stone = '827568', trim = 'b4a18a', roof = '39474b', glow = 'd9a162'
  for (const [x, w, h] of [[-5.1, 3.1, 4.8], [-2.7, 2.6, 5.8], [0, 2.7, 7.3], [2.7, 2.6, 5.8], [5.1, 3.1, 4.8]]) {
    c.rect(x, 0, h / 2, w, 4.5, h, stone, 0, 24)
    c.box(x, 0, h, w + 0.16, 4.66, 0.14, trim)
    c.put('r', x, 0, h + 0.55, w + 0.16, 4.7, 1.1, roof)
    for (let bx = -w / 2 + 0.38; bx < w / 2 - 0.2; bx += 0.62) {
      for (const z of [1.05, 2.05, 3.05, 4.05]) {
        c.rect(x + bx, 2.27, z, 0.28, 0.06, 0.65, '383c3a')
        c.rect(x + bx, 2.31, z, 0.19, 0.035, 0.52, glow, 0, 1)
        c.put('h', x + bx, 2.31, z + 0.34, 0.3, 0.09, 0.24, trim)
      }
    }
    for (const side of [-1, 1]) {
      c.box(x + side * (w / 2 - 0.14), 2.32, h / 2, 0.22, 0.28, h, trim)
      c.put('h', x + side * (w / 2 - 0.14), 2.32, h + 0.38, 0.43, 0.43, 0.76, roof)
    }
  }
  // Copper oriels, masonry rails and paired lancets on the outer wards.
  for (const side of [-1, 1]) {
    const x = side * 5.3
    c.cyl(x, 2.12, 2.58, 1.14, 5.16, '796757', 24)
    for (const z of [0.28, 2.37, 4.83, 5.17])
      c.cyl(x, 2.12, z, 1.29, 0.13, trim)
    c.put('k', x, 2.12, 6.06, 1.42, 1.42, 1.84, '34474e')
    c.cyl(x, 2.12, 7.16, 0.06, 0.56, trim)
    for (const z of [1.4, 3.48, 4.28])
      for (const dx of [-0.15, 0.15]) c.rect(x + dx, 2.68, z, 0.13, 0.04, 0.52, glow, 0, 1)
    for (const z of [2.37, 4.7]) c.rect(side * 3.1, 2.34, z, 3.55, 0.19, 0.11, trim)
  }
  // Paired pointed lancets and stone tracery distinguish the harbor elevation.
  for (const x of [-4.4, -3.2, -1.9, 1.9, 3.2, 4.4]) {
    c.rect(x, 2.39, 2.55, 0.54, 0.09, 1.38, '343a38')
    for (const dx of [-0.12, 0.12]) {
      c.rect(x + dx, 2.45, 2.54, 0.14, 0.035, 1.12, glow, 0, 1)
      c.rod([x + dx - 0.07, 2.48], [x + dx, 2.48], 3.1, 0.045, trim, 3.32)
      c.rod([x + dx, 2.48], [x + dx + 0.07, 2.48], 3.32, 0.045, trim, 3.1)
    }
    c.box(x, 2.47, 1.84, 0.65, 0.14, 0.12, trim)
  }
  // Open-looking traceried belfry and crenellations anchor the skyline.
  c.box(0, 0, 7.55, 2.35, 2.8, 2.1, stone)
  for (const x of [-0.68, 0, 0.68]) {
    c.rect(x, 1.43, 7.65, 0.42, 0.06, 1.3, '343a3a')
    c.rect(x, 1.47, 7.65, 0.27, 0.035, 1.05, glow, 0, 1)
    c.put('h', x, 1.48, 8.26, 0.46, 0.1, 0.35, trim)
  }
  c.box(0, 0, 8.66, 2.55, 3, 0.17, trim)
  for (const x of [-1.03, -0.52, 0, 0.52, 1.03])
    for (const y of [-1.3, 1.3]) c.box(x, y, 8.86, 0.29, 0.3, 0.36, stone)
  c.box(0, 2.36, 0.72, 1.15, 0.2, 1.44, '343a3a')
  c.put('h', 0, 2.4, 1.55, 1.25, 0.25, 0.55, trim)
  // Steep spires and linked buttresses make a continuous hilltop silhouette.
  for (const [x, z, size] of [[-5.1, 5.3, 1.6], [-2.7, 6.3, 1.8], [0, 8.9, 2.3], [2.7, 6.3, 1.8], [5.1, 5.3, 1.6]]) {
    c.put('h', x, 0, z + size, 1.35, 1.35, size * 2, roof)
    c.cyl(x, 0, z + size * 2.1, 0.07, 0.8, trim)
  }
  for (const side of [-1, 1]) {
    c.box(side * 3.9, 2.35, 4.3, 2.4, 0.3, 0.22, trim)
    c.put('h', side * 3.9, 2.35, 4.85, 1.2, 0.32, 0.95, roof)
  }
}

// A monumental screen faces the harbor while the operational shed remains behind it.
function stationFacade(c: Clay) {
  const stone = 'b9a68c', light = 'd6c1a1', dark = '414b4a', glass = '513e34'
  const front = 2.25
  c.box(0, front - 0.15, 0.24, 10.8, 1.1, 0.48, stone)
  for (const side of [-1, 1]) {
    const x = side * 4.6
    c.box(x, front, 2.55, 1.35, 1.15, 5.1, stone)
    c.box(x, front, 5.12, 1.65, 1.35, 0.22, light)
    c.box(x, front, 5.65, 1.15, 0.98, 0.95, stone)
    c.put('h', x, front, 6.38, 1.35, 1.2, 0.65, dark)
    c.cyl(x, front + 0.69, 2.45, 0.22, 4.4, light)
    c.box(x, front + 0.69, 4.7, 0.55, 0.52, 0.22, light)
    c.ball(x, front + 0.7, 5.65, 0.52, 0.46, 0.8, light)
  }
  for (let k = -37; k <= 37; k++) {
    const height = 3.1 * Math.sqrt(1 - (k / 38) ** 2)
    c.rect(k / 10, front + 0.2, 3.5 + height / 2, 0.104, 0.08, height, k % 5 ? 'd99446' : 'b77b39', 0, 18)
  }
  // Stone arch and an inner rim of copper against the darker iron glazing.
  for (let j = 0; j < 47; j++) {
    const a = (j + .03) * pi / 47, b = (j + .97) * pi / 47
    for (const [radius, depth, border] of [[3.88, .39, .22], [3.66, .43, .073], [3.51, .4, .029]]) {
      const stone = radius > 3.8 ? j % 3 ? 'cdb69b' : 'a5947d' : radius < 3.6 ? 'dfac56' : '49605d'
      c.rod([radius * Math.cos(a), front + depth], [radius * Math.cos(b), front + depth],
        3.5 + .82 * radius * Math.sin(a), border, stone, 3.5 + .82 * radius * Math.sin(b), +(radius < 3.6))
    }
    if (j % 2 === 1) c.ball(3.79 * Math.cos(a), front + .51, 3.5 + 3.11 * Math.sin(a), .105, .085, .102, 'e3bd73', 1)
  }
  for (let j = 0; j < 48; j++) {
    const a = j * pi / 24
    c.rod([3.44 * Math.cos(a * .5), front + .31], [1.1 * Math.cos(a * .5), front + .31],
      3.5 + 2.81 * Math.sin(a * .5), .024, '463a32', 3.5 + .91 * Math.sin(a * .5))
    c.rod([.69 * Math.cos(a), front + .79 + .02 * Math.sin(a)], [.72 * Math.cos(a), front + .79],
      4.1 + .69 * Math.sin(a), .067, 'bb915e', 4.1 + .72 * Math.sin(a))
  }
  // Concentric barrel ribs sit just ahead of the glass, behind the clock.
  for (const scale of [0.43, 0.72, 0.96]) {
    for (let j = 0; j < 32; j++) {
      const a = j * pi / 32, b = (j + 1) * pi / 32
      c.rod([3.8 * scale * Math.cos(a), front + 0.33],
        [3.8 * scale * Math.cos(b), front + 0.33],
        3.5 + scale * 3.1 * Math.sin(a), 0.085, dark, 3.5 + scale * 3.1 * Math.sin(b))
    }
  }
  for (const side of [-1, 1]) {
    for (const dx of [-0.38, 0, 0.38]) {
      c.rect(side * 4.6 + dx, front + 0.6, 2.48, 0.105, 0.09, 4.48, 'e6c699')
      c.rect(side * 4.6 + dx, front + 0.67, 1.93, 0.04, 0.05, 3.65, 'f5a454', 0, 1)
    }
    c.rect(side * 4.6, front + 0.55, 5.64, 0.73, 0.15, 0.73, dark)
    for (const dx of [-0.2, 0, 0.2]) c.rect(side * 4.6 + dx, front + 0.65, 5.64, 0.1, 0.08, 0.6, 'f8c57e', 0, 1)
  }
  // Dark backing and a radial fan produce a readable arched window at distance.
  c.box(0, front + 0.02, 2.4, 7.8, 0.3, 3.9, dark)
  for (let i = 0; i < 24; i++) {
    const a = i * pi / 24, b = (i + 1) * pi / 24
    const x = 3.8 * Math.cos(a), z = 3.5 + 3.1 * Math.sin(a)
    c.rod([x, front + 0.28], [3.8 * Math.cos(b), front + 0.28], z, 0.18, light, 3.5 + 3.1 * Math.sin(b))
    c.rod([0, front + 0.3], [x, front + 0.3], 3.5, 0.085, glass, z)
  }
  for (const x of [-3, -2, -1, 1, 2, 3]) {
    c.box(x, front + 0.35, 1.35, 0.74, 0.12, 2.25, '3e4745')
    c.box(x, front + 0.43, 1.35, 0.5, 0.08, 1.95, 'b68a5b', 0, 18)
    c.cyl(x + 0.46, front + 0.52, 1.4, 0.12, 2.6, light)
  }
  c.box(0, front + 0.45, 3.45, 8.1, 0.45, 0.33, light)
  c.ball(0, front + 0.55, 4.1, 1.72, 0.3, 1.72, dark)
  c.ball(0, front + 0.73, 4.1, 1.35, 0.13, 1.35, 'c29654', 1)
  for (let j = 0; j < 12; j++) {
    const a = j * pi / 6
    c.ball(Math.sin(a) * 0.56, front + 0.81, 4.1 + Math.cos(a) * 0.56, 0.062, 0.045, 0.062, iron)
  }
  c.rod([0, front + 0.82], [0.3, front + 0.82], 4.1, 0.06, dark, 4.42)
  c.rod([0, front + 0.82], [0, front + 0.82], 4.1, 0.05, dark, 4.6)
  for (let i = 0; i < 4; i++) c.box(0, front + 0.9 + i * 0.35, 0.14 - i * 0.035, 8.8 + i * 0.45, 0.38, 0.18, light)
}

export function model(c: Clay, b: IslandBuilding, index: number) {
  c.baseHeight = island(b.island).elevation
  const local = (scale: number) => c.at(...b.center, b.yaw, scale)
  if (harborLandmark(local(1), b)) return
  switch (b.id) {
    case 'wayne':
      wayneTower(local(b.height / 163), false)
      local(1)
      // The flutes catch warm light on both visible faces of each setback.
      // Lit flutes align across the four stepped shoulders. A darker edge
      // separates the ribs from each level of the crown at harbor distance.
      for (const [base, top, width, depth] of [[3, 7.8, 6.1, 5.12], [7.9, 15.3, 4.8, 4.06], [15.4, 19.1, 3.7, 3.14], [19.3, 21.5, 2.8, 2.46]]) {
        for (const side of [-1, 1]) {
          for (const fraction of [0.12, 0.29, 0.45]) {
            const x = side * width * fraction, y = side * depth * fraction
            c.rect(x, depth / 2 + .09, (top + base) / 2, .21, .13, top - base, 'be8c55', 0, 19)
            c.rect(width / 2 + .09, y, (top + base) / 2, .13, .21, top - base, 'be8c55', 0, 19)
            c.put('h', x, depth / 2 + .08, top + .2, .22, .21, .56, 'c0a270')
            c.put('h', width / 2 + .08, y, top + .2, .21, .22, .56, 'c0a270')
            c.rect(side * width * fraction, depth / 2 + 0.13, (top + base) / 2, 0.065, 0.07, top - base, 'f5b055', 0, 1)
            c.rect(side * (width / 2 + 0.12), depth * fraction, (top + base) / 2, 0.07, 0.065, top - base, 'eaa959', 0, 1)
          }
        }
      }
      for (const side of [-1, 1]) {
        for (const [x, z] of [[1.13, 22.3], [.85, 23.25], [.56, 24.2], [.28, 24.95]]) {
          const height = z - 21.42
          c.rect(x * side, x, z - height / 2, .105, .1, height, '97c7a5', 0, 1)
          c.rect(x, x * side, z - height / 2, .1, .105, height, '97c7a5', 0, 1)
        }
      }
      c.ball(0, 0, 25.94, .28, .28, .34, 'ffdda1', 1)
      return
    case 'gazette':
      return gazetteTower(local(1))
    case 'gothcorp':
      return gothcorpTower(local(1))
    case 'stagg':
      return staggTower(local(1))
    case 'monarch':
      monarchTheatre(local(0.25), false)
      local(1)
      // A brass sunburst rises from the marquee in front of the fly tower.
      for (let j = -8; j <= 8; j++) {
        const a = j * pi / 19
        const reach = 1.28 - Math.abs(j) * 0.036
        const tip: P = [reach * Math.sin(a), 3.91]
        const top = 1.86 + reach * Math.cos(a)
        c.rod([0, 3.91], tip, 1.86, 0.14, '8a4628', top)
        c.rod([0, 3.99], [tip[0], 3.99], 1.86, 0.055, 'ffac42', top, 1)
        c.ball(tip[0], 3.99, top, 0.075, 0.075, 0.075, lamp, 1)
      }
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const x = side * (0.65 + j * 0.45)
          c.rect(x, 2.72, 2.94, 0.28, 0.06, 1.62 - j * 0.16, '69462d')
          c.rect(x, 2.76, 2.94, 0.13, 0.05, 1.47 - j * 0.16, 'e99c49', 0, 1)
        }
      }
      return
    case 'station':
      centralConcourse(c.at(layout.rail.stop[0], layout.rail.stop[1] + 2.24, 0, 0.104), false)
      local(1)
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.76
        c.rect(x, 3.08, 1.32, 0.75, 0.5, 2.64, '735840')
        c.rect(x, 3.36, 1.34, 0.56, 0.06, 2.13, 'dc9950', 0, 18)
        c.rect(x, 3.42, 1.34, 0.046, 0.06, 2.13, iron)
        c.rect(x, 3.42, 1.79, 0.6, 0.06, 0.06, iron)
        c.cyl(x + 0.36, 3.43, 1.38, 0.12, 2.68, cutStone)
      }
      c.rect(0, 3.31, 2.68, 4.3, 0.94, 0.22, '46605d')
      c.rect(0, 3.79, 2.67, 4.25, 0.06, 0.065, lamp, 0, 1)
      return stationFacade(c.at(layout.rail.stop[0], layout.rail.stop[1] + 1.30))
    case 'church':
      return cathedral(local(0.121))
    case 'hall':
      return civicHall(local(0.12))
    case 'arkham':
      return arkhamCastle(local(1))
    case 'glass': {
      gardenGlasshouse(local(0.12), true)
      local(1)
      // Backlit palm-house glazing with iron ribs over three stepped bays.
      for (const x of [-2.88, 0, 2.88]) {
        const h = x ? 1.44 : 2.04
        const r = x ? 1.42 : 1.63
        for (let j = 0; j < 18; j++) {
          const angle = (j + 0.5) * pi / 18
          const y = r * Math.cos(angle), z = h + r * Math.sin(angle)
          c.rect(x, y, z, x ? 2.74 : 3.04, 0.3, 0.29, '80b78e', 0, 18)
          for (let k = -3; k <= 3; k++) c.rect(x + k * 0.44, y, z, 0.055, 0.35, 0.35, '305548')
        }
      }
      // Slender pointed ribs and warm glazing frame the entrance without covering its sign.
      for (const x of [-3.5, -2.4, 2.4, 3.5]) {
        c.rect(x, 1.74, 1.08, 0.72, 0.07, 1.48, 'b9c884', 0, 18)
        c.rod([x - 0.34, 1.8], [x, 1.8], 1.75, 0.055, '305548', 2.25)
        c.rod([x, 1.8], [x + 0.34, 1.8], 2.25, 0.055, '305548', 1.75)
        c.rod([x, 1.8], [x, 1.8], 0.35, 0.045, '305548', 2.25)
      }
      return
    }
    default:
      frontage(local(1), b, index)
  }
}

function shore(c: Clay) {
  const random = rng(812)
  for (const { coast, elevation, id } of layout.islands) {
    const bluff = id === 'arkham'
    c.at().land(coast, elevation, bluff ? '455746' : '807766', '958777', 0.17)
    for (const [i, p] of coast.entries()) {
      const q = coast[(i + 1) % coast.length]
      const length = dist(p, q)
      c.at(...p, Math.atan2(q[1] - p[1], q[0] - p[0]))
      if (!bluff) c.rect(length / 2, 0.5, elevation + 0.012, length, 0.83, 0.036, '9d8d78')
      c.rect(length / 2, 0, elevation - 0.19, length, 0.32, 0.36, '81796e')
      for (let j = 0.38; j < length; j += 0.74) {
        const shoreX = p[0] + j * (q[0] - p[0]) / length
        const shoreY = p[1] + j * (q[1] - p[1]) / length
        // Leave an unobstructed apron and sightline in front of the boathouse.
        if (bluff && Math.hypot(shoreX - 568, shoreY - 590.4) < 4.14) {
          for (let k = 0; k < 4; k++) {
            const width = .66 + (k % 2) * .28
            c.rect(j + (k % 2) * .15, -.09, .035 + k * .64, width, .45, .62, k % 3 ? '73695d' : '565253')
          }
          if (Math.abs(shoreX - 568) > 2) {
            c.put('rock', j, -.38, .51, 1.35, 1.95, 2.4, '656059', 1.38 * j)
            c.put('rock', j, -.26, 1.6, 1.11, .94, 2.22, '817061', 1.08 * j)
          }
          continue
        }
        const h = (bluff ? 2.5 : 0.78) * (0.7 + random() * 0.4)
        c.box(
          j,
          -0.12,
          h / 2 - 0.57,
          0.85,
          0.36 + random() * 0.61,
          h,
          random() > 0.5 ? '706961' : '665f5c',
          random() * 0.4,
        )
        const gap =
          [...layout.crossings[0].points, ...layout.ferry.landings, ...layout.suspensionBridge.landfalls, [517.5, 566], [545.65, 566], [551.7, 594], [555.5, 594], [557.5, 594]].some(([x, y]) =>
            Math.hypot(p[0] + j * (q[0] - p[0]) / length - x, p[1] + j * (q[1] - p[1]) / length - y) < 1.5)
        if (bluff && !gap) {
          const size = 0.8 + random() * 1.5
          // Irregular overlapping shelves break the shoreline into strata and coves.
          const rise = 1.8 + random() * 1.3
          const shelf = Math.sin(j * 1.5 + i) * .82 - .9
          c.put('rock', j, shelf, .07, size * 1.85, size * 1.91, rise * 1.38, '5c584f', size * 3)
          c.put('rock', j + size * .23, shelf * .55, 1.01, size * 1.52, size * 1.37, rise * 1.31, '857467', j * 1.43)
          c.put('rock', j - size * .22, .07, 1.88, size * 1.45, size * 1.15, 1.23, '746756', i + size * .73)
          if (rise > 2.58) c.put('rock', j + .28, shelf - .75, -.28, size * 1.32, size * 1.8, 1.4, '6a6862', j)
          if (j % 2 < 1.18 && Math.hypot(shoreX - 553.6, shoreY - 596.5) > 5) {
            const rim = shelf - size * .75
            for (let k = 0; k < 2; k++) c.put('rock', j + k * .38, rim - .25 * k, -.46,
              .39 + size * .5, .42, .22 + .22 * k, k ? '506467' : '797875', j * 2)
            for (let k = 0; k < 4; k++) c.rect(j + k * .19, rim - .36 - Math.sin(j + k) * .15,
              -.427, .29, .117, .023, k === 2 ? '93aba6' : '67898c', j + k * .15, 8)
          }
          if (random() > 0.32) {
            c.ball(j, 0.13, 2.16, size * 1.3, size * 0.9, size * 0.44, '53654a', 8)
            c.ball(j + size * 0.18, 0.65, 2.48, size * 0.85, size * 0.8, size * 0.76, random() > 0.5 ? '3e5740' : '596c48', 8)
          }
        }
        if (!gap) {
          c.box(j, 0, elevation, 0.71, 0.29, 0.09, cutStone)
          c.cyl(j, 0, elevation + 0.13, 0.049, 0.24, iron)
          c.rod([j - 0.38, 0], [j + 0.38, 0], elevation + 0.24, 0.032, iron)
        }
      }
    }
  }
}

function paths(c: Clay, streets: Streets) {
  c.at()
  function street(points: P[], width: number, name = '', color = 'ab977c', height = 0.46) {
    c.path(points, height, width, color)
    streets.add(points, width, name)
  }
  // Keep the outer avenues in the gaps between the authored street walls.
  const avenue = (points: P[], name = '') => {
    c.path(points, 0.425, 2.1, 'af9980', 0)
    street(points, 1.24, name, '665e59', 0.465)
  }
  avenue([
    [456, 554],
    [512, 554],
  ])
  avenue([
    [442, 562],
    [467, 562],
    [467, 570],
  ])
  avenue(
    [
      [432, 570],
      [514, 570],
    ],
    'Diamond Avenue',
  )
  avenue([
    [450.5, 557],
    [450.5, 595],
  ])
  avenue([
    [485.5, 548],
    [485.5, 570],
  ])
  avenue([
    [429, 579],
    [461, 579],
    [465, 585],
  ])
  avenue([
    [428, 587],
    [461, 587],
  ])
  avenue([
    [437.5, 579],
    [437.5, 597],
  ])
  avenue([
    [433, 596],
    [462, 596],
    [469, 594],
  ])
  for (const y of [641, 649, 657, 665])
    avenue([
      [y === 665 ? 440 : 433, y],
      [478, y],
    ])
  avenue([
    [451.5, 633],
    [451.5, 665],
  ])
  avenue([
    [465.5, 632],
    [465.5, 670],
  ])
  avenue(
    [
      [478, 632],
      [478, 669],
    ],
    'Cathedral Avenue',
  )
  avenue([
    [478, 658.5],
    [534, 658.5],
  ])
  avenue([
    [495, 650],
    [495, 667],
  ])
  avenue([
    [507, 649],
    [507, 670],
  ])
  avenue([
    [521.5, 647],
    [521.5, 666],
  ])
  avenue(
    [
      [532, 640],
      [549.5, 640],
      [549.5, 636.5],
      [571, 636.5],
    ],
    'Shipyard Road',
  )
  avenue([
    [549.5, 629],
    [549.5, 658],
  ])
  avenue([
    [534, 649.5],
    [549.5, 649.5],
    [552, 646.5],
    [571, 646.5],
  ])
  street(
    [
      [549, 583],
      [559, 582],
      [559, 571],
      [563, 571],
      [563, 578],
      [575, 578],
    ],
    0.58,
    'Bluff Road',
    'aa987a',
    2.32,
  )
  street(
    [
      [465, 585],
      [474, 585],
      [485, 584],
      [496, 584],
      [504, 585],
      [505, 595],
      [501, 597],
      [478, 597],
      [469, 594],
      [465, 585],
    ],
    1.75,
    'Midtown Avenue',
    '796e64',
  )
  street(
    [
      [474, 581],
      [474, 585],
      [474, 591],
      [480, 597],
      [480, 602],
    ],
    1,
  )
  street(
    [
      [485, 580],
      [485, 584],
      [485, 597],
      [485, 603],
    ],
    1.2,
  )
  street(
    [
      [495, 584],
      [495, 588],
    ],
    1.1,
  )
  street(
    [
      [469, 590],
      [471, 585],
    ],
    0.8,
  )
  street(
    [
      [502, 581],
      [502, 585],
    ],
    1,
  )
  street(
    [
      [482, 600],
      [490, 600],
      [494, 600],
      [500, 602],
      [506, 601],
    ],
    0.92,
    'Central Quay',
  )
  // Keep the park green while the central streets meet paved building fronts.
  c.rect(490, 633, 0.464, 19.5, 10.4, 0.065, '62724c')
  c.rect(495, 599, 0.48, 7.4, 9.6, 0.1, 'a38e77')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = 495 + side * (1.4 + j * 0.96)
      c.rect(x, 603.8, 0.58, 0.93, 0.53, 0.24, 'b59d7e')
      c.cyl(x, 603.8, 0.98, 0.045, 0.72, iron)
      c.ball(x, 603.8, 1.39, 0.21, 0.21, 0.29, lamp, 1)
    }
    for (const z of [0.3, 1.3, 2.35]) {
      c.rect(495 + side * 3.6, 593.1, z + 0.48, 2.7, 1.6, 0.97, '977956')
      for (const dx of [-0.8, 0, 0.8])
        c.rect(495 + side * 3.6 + dx, 593.92, z + 0.48, 0.49, 0.06, 0.69, 'e7ae59', 0, 1)
    }
  }
  c.rect(487, 649, 0.47, 15, 6, 0.12, 'b19b81')
  // Continuous paving joins the theatre, alley and neighboring shopfronts.
  c.rect(502, 639.2, 0.47, 10.5, 8.5, 0.06, 'a39380')
  street(
    [
      [478, 641],
      [486, 639],
      [495, 638],
      [506, 638],
      [516, 638],
      [525, 640],
      [532, 640],
    ],
    1.3,
    'Park Row',
    '847568',
  )
  street(
    [
      [502.1, 638],
      [502.1, 643],
    ],
    0.56,
    'Crime Alley',
    '574d49',
  )
  street(
    [
      [478, 640],
      [478, 649],
      [487, 650],
      [501, 650],
      [513, 647],
      [525, 646],
      [532, 640],
      [532, 638],
    ],
    1.5,
    'Civic Square',
    '928372',
  )
  street(
    [
      [507, 628],
      [507, 638],
      [507, 649],
    ],
    1,
  )
  street(
    [
      [513, 633],
      [518, 633],
      [523, 636],
      [523, 646],
    ],
    0.85,
  )
  street(
    [
      [512.5, 645],
      [513, 647],
    ],
    1,
  )
  street(
    [
      [523, 636],
      [528, 631],
      [532, 631],
      [532, 627],
    ],
    0.8,
  )
  street(
    [
      [495, 637],
      [487, 636],
      [485, 633],
      [489, 629],
      [495, 628],
      [500, 631],
      [499, 634],
      [495, 637],
    ],
    0.55,
  )
  street(
    [
      [485, 633],
      [482, 638],
      [480, 641],
    ],
    0.55,
  )
  c.ball(492.6, 632.1, 0.526, 9.25, 4.5, 0.105, '376771', 8)
  const points = layout.walk.points
  for (let i = 1; i < points.length; i++) {
    const [x, y, z] = points[i - 1],
      [u, v, h] = points[i]
    const bridge = points[i][0] === layout.crossings[0].points[1][0] && points[i][1] === layout.crossings[0].points[1][1],
      pond = i >= 5 && i <= 7
    const length = Math.hypot(x - u, y - v)
    const width = bridge ? 0.94 : pond ? 0.51 : 0.68
    streets.add(
      [
        [x, y],
        [u, v],
      ],
      width,
    )
    c.at(x, y, Math.atan2(v - y, u - x))
    const count = Math.ceil(length / 0.11)
    for (let j = 0; j < count; j++) {
      const fraction = (j + 0.5) / count
      c.rect(
        length * fraction,
        0,
        z + (h - z) * fraction + 0.036,
        length / count + 0.014,
        width,
        0.13,
        pond ? '977354' : 'cfb896',
      )
    }
    if (!bridge && !pond) continue
    for (const s of [-1, 1]) {
      const edge = s * width * 0.49
      c.rod([0, edge], [length, edge], z + 0.235, 0.036, iron, h + 0.235)
      for (let j = 0; j < length; j += 0.23)
        c.cyl(j, edge, z + 0.16 + ((h - z) * j) / length, 0.029, 0.18, iron)
      if (bridge)
        for (let j = 0; j < 20; j++) {
          const arch = (k: number) => -0.37 + 0.81 * Math.sin((pi * (k % 4)) / 4)
          c.rod(
            [(j * length) / 20, edge],
            [((j + 1) * length) / 20, edge],
            arch(j),
            0.14,
            cutStone,
            arch(j + 1),
          )
          c.rod([(j * length) / 20, edge], [(j * length) / 20, edge], arch(j), 0.045, iron, 0.49)
        }
    }
  }
  c.at()
  for (const [center, y] of layout.crossings[0].points)
    for (const x of [center - 0.51, center + 0.51]) {
      c.box(x, y, 0.2, 0.29, 0.4, 1.25, cutStone)
      c.ball(x, y, 0.91, 0.14, 0.14, 0.19, lamp, 1)
    }
  for (const x of [494, 496])
    for (let i = 0; i < 6; i++) c.box(x, 596 - i * 0.1, 0.535 + i * 0.014, 1.1, 0.115, 0.055, cutStone)
  c.cyl(487, 650, 0.61, 1.8, 0.22, cutStone)
  c.cyl(487, 650, 0.74, 1.52, 0.05, '507e7d')
  c.cyl(487, 650, 1, 0.26, 0.6, '776c5c')
  c.ball(487, 650, 1.36, 0.68, 0.68, 0.15, copper)
}

function grounds(c: Clay, streets: Streets) {
  const random = rng(165)
  const sites = [...layout.buildings, ...blocks, ...forecourts, ...layout.waterfront]
  // Authored planting follows the same clearance as scattered trees, including
  // the walking route and every named building after the district moves.
  const plant = (x: number, y: number, size: number, seed: number) => {
    if (!layout.islands.some((region) => inside([x, y], region.coast))) return
    if (layout.waterfront.some(s => Math.hypot(s.center[0] - x, s.center[1] - y) < Math.max(...s.footprint) * .64 + size * .7)) return
    if (circuits.some(r => nearRoad({ center: [x,y], footprint: [size*.55,size*.55], yaw: 0 }, r, .85))) return
    if (sites.some((b) => Math.abs(b.center[0] - x) < b.footprint[0] / 2 + size * 0.5 &&
      Math.abs(b.center[1] - y) < b.footprint[1] / 2 + size * 0.5)) return
    if (streets.strokes.some(([[a, b], [u, v], width]) => {
      const dx = u - a, dy = v - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(x - a - t * dx, y - b - t * dy) < width / 2 + size * 0.5
    })) return
    if (size > 1.4 && (x > 535 && y < 595 || seed % 8 === 3)) {
      const n = seed % 6
      const color = ['27483f', '3a5e4f', '486651', '535f3d', '325449', '58704b'][n]
      c.cyl(x, y, size * .25, size * .074, size * .56, '594434')
      if (n === 2 || n === 4) {
        for (let i = 0; i < 3; i++) c.put('k', x, y, size * (.55 + i * .16), size * (.6 - i * .112), size * (.59 - i * .11), size * .58, color)
      } else {
        for (let k = 0; k < 3; k++) {
          const a = seed * .38 + k * 2.09
          c.put('g', x + .135 * size * Math.cos(a), y + .17 * size * Math.sin(a), size * (.54 + k * .091),
            size * .55, size * .59, size * (.57 + n * .029), k === 0 ? '324c3d' : color, a, 7)
        }
      }
    } else tree(c, x, y, size, seed)
  }
  const [west, north, east, south] = islandBounds
  for (const region of layout.islands) {
    c.baseHeight = region.elevation
    c.at()
    for (let i = 0; i < (region.id === 'arkham' ? 10000 : 2600); i++) {
      const x = west + random() * (east - west),
        y = north + random() * (south - north)
      if (!inside([x, y], region.coast)) continue
      if (
        streets.strokes.some(([[a, b], [u, v], width]) => {
          const dx = u - a,
            dy = v - b
          const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)))
          return Math.hypot(x - a - t * dx, y - b - t * dy) < width / 2 + 0.38
        })
      )
        continue
      if (
        sites.some(
          (b) =>
            Math.abs(b.center[0] - x) < b.footprint[0] / 2 + 0.85 &&
            Math.abs(b.center[1] - y) < b.footprint[1] / 2 + 0.86,
        )
      )
        continue
      if (
        (x > 479 && x < 505 && y > 605 && y < 654) ||
        (region.id === 'arkham' && x < 563 && y > 583) ||
        (y < 590 && x < 511 && y > 571)
      )
        continue
      plant(x, y, region.id === 'arkham' ? 1.3 + random() * 2.8 : 0.47 + random() * 1.21, i)
    }
  }
  // Rocky outcrops punctuate the wooded bluff between satellite wards.
  c.baseHeight = island('arkham').elevation
  for (const [x, y, size] of [[564, 477, 3], [594, 472, 4], [638, 486, 3], [651, 507, 3], [626, 552, 3], [598, 529, 2.5]]) {
    c.at(x, y, random() * pi)
    c.ball(0, 0, size * 0.13, size, size * 0.7, size * 0.5, '77766b', 8)
  }
  c.baseHeight = 0.48
  c.at()
  for (const [x, y] of [
    [482, 639],
    [485, 637],
    [488, 635],
    [489, 635],
    [491, 629],
    [493, 628],
    [497, 629],
    [498, 632],
    [497, 635],
    [492, 640],
    [479, 646],
    [481, 652],
    [494, 652],
    [496, 646],
    [506, 646],
    [489, 602],
    [501, 597],
    [486, 595],
    [484, 596],
    [476, 585],
    [482, 582],
    [488, 582],
    [491, 583],
    [499, 583],
    [503, 583],
  ]) {
    for (let j = 0; j < 5; j++) plant(x + random() - 0.5, y + random() - 0.5, 0.54 + random() * 0.95, j)
  }
  for (const [x, y] of [
    [495.72, 627],
    [494.6, 604],
    [493, 599],
    [496.8, 636.9],
    [501.28, 638.25],
    [488, 648],
    [491, 648],
    [498, 597],
    [495.6, 630],
    [496, 603],
    [492, 597],
  ]) {
    c.cyl(x, y, 0.29, 0.038, 0.58, iron)
    c.ball(x, y, 0.6, 0.117, 0.117, 0.17, lamp, 1)
  }
  c.at()
  // Set lamps and a low stone curb along the civic and station forecourts.
  for (const [x, y, w] of [
    [487, 651.8, 14],
    [495, 603.65, 7],
    [485, 581.3, 7],
    [513, 645.9, 6],
  ]) {
    for (const side of [-1, 1]) {
      c.at(x + side * w * 0.36, y)
      c.box(0, 0, 0.11, w * 0.24, 0.38, 0.21, 'a79984')
      for (let j = -2; j <= 2; j++) c.ball(j * w * 0.04, 0, 0.32, w * 0.056, 0.43, 0.42, '475f42')
      c.cyl(0, 0, 0.53, 0.057, 1.04, iron)
      c.ball(0, 0, 1.07, 0.18, 0.18, 0.23, lamp, 1)
    }
  }
  c.at()
  for (const [x, y] of [
    [480, 651],
    [496, 650],
    [504, 648],
    [517, 647],
    [522, 642],
    [466, 592],
    [471, 598],
    [492, 582],
    [475, 583],
    [491, 603],
    [499, 603],
    [500, 634],
    [485, 631],
  ]) {
    for (let j = 0; j < 4; j++) plant(x + random() * 1.45, y + random() * 0.71, 1.25 + random() * 0.96, j)
  }
  for (const [x, y] of [
    [496, 597],
    [490, 601],
    [503, 637.6],
    [480, 647],
    [505, 638.4],
    [488, 649],
    [492, 629],
    [495.8, 627],
  ]) {
    c.at(x, y, 0, 1, 16)
    c.box(0, 0, 0.075, 0.48, 0.17, 0.053, '845434')
    c.box(0, -0.078, 0.156, 0.48, 0.035, 0.16, '845434')
    for (const side of [-1, 1]) c.box(0.19 * side, 0, 0.044, 0.027, 0.14, 0.087, iron)
  }
  // The landing paths meet the street and the service entrance.
  c.baseHeight = 0
  c.at().path(layout.ferry.paths[0], 0.49, 0.84, '9d8b74')
  c.baseHeight = 0.48
  // Cargo piers run out from the southern edge of the foundries.
  for (const [x, length] of [
    [550, 8],
    [556, 11],
    [562, 7],
  ]) {
    c.at(x, 658)
    for (let i = 0; i < length * 4; i++) c.rect(0, i / 4, 0.03, 2.6, 0.244, 0.17, i % 3 ? '946849' : 'a77a53')
    for (let i = 1; i < length; i += 1.5) {
      for (const side of [-1, 1]) c.cyl(side * 1.26, i, -0.31, 0.11, 1.25, iron)
      c.box(-0.63, i, 0.44, 0.78, 1.24, 0.65, i % 2 ? 'a35536' : '487474')
    }
    c.at(x + 1, 658, Math.PI, 0.095)
    crane(c)
    jib(c, 0)
  }
  // Foundry rails and chimneys frame separate slips along the working quay.
  c.at()
  for (const [x, length] of [[550, 8], [556, 11], [562, 7]]) {
    for (const s of [-1, 1]) c.box(x + s * 1.27, 658 + (length - 0.25) / 2, 0.13, 0.11, length, 0.12, iron)
  }
  for (const [x, y, h] of [[550, 654, 4.3], [557, 653, 5.5], [564, 654, 4.7]]) {
    c.cyl(x, y, h / 2, 0.38, h, '74564b')
    c.cyl(x, y, h, 0.48, 0.18, 'a4866e')
  }
  // The open slip between two piers is a repair basin, with a cradle and
  // overhead gantry rather than a solid platform across the water.
  for (const x of [558.1, 559.9]) {
    c.box(x, 664, -0.29, 0.18, 5.4, 0.16, iron)
    for (const y of [661.5, 666.5]) c.box(x, y, 1.0, 0.18, 0.18, 2.0, iron)
  }
  for (const y of [661.5, 666.5]) c.box(559, y, 2.02, 2.1, 0.18, 0.18, iron)
  c.box(559, 664, -0.13, 1.15, 3.1, 0.38, '835740')
  c.box(559, 664, 0.12, 0.8, 1.4, 0.22, 'b29c80')
  // A beacon at the outer end of the yard marks the open sound.
  c.cyl(568, 657, 0.85, 0.7, 1.7, 'ded0b3')
  c.cyl(568, 657, 1.82, 0.43, 0.38, 'e6ac59')
  c.put('h', 568, 657, 2.18, 1.05, 1.05, 0.46, slate)
  c.at(535, 630, 0, 0.077)
  crane(c)
  jib(c, 0)
  c.at().box(534, 626, -0.23, 2.1, 4, 0.37, '89725d')
  c.baseHeight = 0
  c.at()
  // Layered masonry shelves and planted ledges frame the ferry approach.
  for (const [x, y, w, d, top] of layout.bluff.terraces) {
    const left = x - w / 2, right = x + w / 2
    for (const [start, end] of [[left, 553.0], [554.2, right]]) {
      if (end <= start) continue
      c.box((start + end) / 2, y, top / 2, end - start, d, top, '746e63')
      c.box((start + end) / 2, y, top + 0.04, end - start, d + 0.1, 0.12, cutStone)
    }
    for (let px = x - w / 2 + 0.4; px < x + w / 2; px += 1.15) {
      if (Math.abs(px - 553.6) < 0.8) continue
      c.cyl(px, y + d / 2, top + 0.22, 0.075, 0.4, iron)
      c.rod([px - 0.5, y + d / 2], [px + 0.5, y + d / 2], top + 0.39, 0.035, iron)
      c.rod([px - 0.5, y + d / 2], [px + 0.5, y + d / 2], top + 0.18, 0.025, iron)
      c.ball(px, y - d * 0.25, top + 0.18, 0.7, 0.5, 0.34, '4d6545', 8)
    }
  }
  for (let j = 0; j < 12; j++) {
    const y = 593.4 - j * 0.48
    const z = layout.bluff.ground + 0.04 + j * 0.05
    c.box(553.6, y, z / 2, 1.05, 0.5, z, cutStone)
    if (j % 3 === 0) for (const side of [-1, 1]) {
      c.cyl(553.6 + side * 0.68, y, z + 0.18, 0.055, 0.36, iron)
      c.ball(553.6 + side * 0.68, y, z + 0.39, 0.16, 0.16, 0.2, lamp, 1)
    }
  }
  // Broad pilasters and arches support the switchback path down to the boat.
  for (const x of [550.74, 551.83, 555.28, 556.37, 557.46]) {
    c.rect(x, 594.13, .91, 1.18, .55, 2.72, '716962')
    c.rect(x, 594.46, .92, .69, .14, 1.62, '3c3b38')
    c.rect(x, 594.55, 1.02, .51, .07, 1.04, 'bc7c43', 0, 18)
    for (const side of [-1, 1]) c.rect(x + side * .48, 594.47, .93, .183, .32, 2.74, cutStone)
    c.rect(x, 594.22, 2.28, 1.18, .89, .2, cutStone)
    c.cyl(x, 594.47, 2.54, .071, .43, iron)
    c.ball(x, 594.47, 2.79, .137, .137, .194, lamp, 1)
  }
  // The little working shore sits east of the ferry approach, clear of its landing.
  islandBoathouse(c)
  c.path(layout.ferry.paths[1], layout.bluff.ground + 0.02, 0.6, '9d8b74')
  for (let j = 0; j < 18; j++)
    c.box(556 + (j % 6) * 0.62, 588 + Math.floor(j / 6) * 0.74, 2.56, 0.25, 0.112, 0.42, 'a29787')
  for (const [i, [x, y]] of layout.ferry.landings.entries()) {
    const direction = i ? 1 : -1
    const height = island(i ? 'arkham' : 'old-gotham').elevation
    const steps = i ? 20 : 7
    const run = i ? 1.63 : 1.55
    for (let j = 0; j < steps; j++) {
      const z = height * (1 - j / steps)
      c.rect(x, y + (direction * j * run) / steps, z / 2 - 0.2, 0.95, run / steps + 0.02, z + 0.4, cutStone)
    }
    c.box(x, y + direction * run, -0.087, 1.75, 0.58, 0.22, '976e4c')
    for (const side of [-1, 1])
      c.rod([x + side * 0.5, y], [x + side * 0.5, y + direction * run], height + 0.2, 0.045, iron, 0.2)
  }
}

function suspensionBridge(c: Clay) {
  const bridge = layout.suspensionBridge
  const [[x, start], [, end]] = bridge.landfalls
  c.baseHeight = 0
  c.at(x, start)
  const length = end - start
  c.box(0, length / 2, 1.05, bridge.width, length, 0.55, '8b8175')
  const [north, south] = bridge.piers.map(([, y]) => y - start)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 36; j++) {
      const y = (side < 0 ? 0 : length) + side * (j + 0.5) * 0.092
      const top = 1.325 - 0.845 * (j + 0.5) / 36
      c.rect(0, y, top / 2, bridge.width, 0.098, top, '8b8175')
    }
  }
  for (const y of [north, south]) {
    for (const side of [-1, 1]) {
      c.box(side * 1.65, y, 2.8, 0.48, 0.8, 5.6, cutStone, 0, -3)
      c.box(side * 1.65, y, 5.6, 0.68, 1, 0.25, cutStone)
      c.box(side * 1.65, y, 0, 1.2, 2, 2, '706961')
    }
    c.box(0, y, 4.7, 3.4, 0.6, 0.42, cutStone, 0, -3)
    for (const side of [-1, 1]) {
      c.box(side * 1.65, y, 5.83, 0.45, 0.65, 0.39, iron)
      c.ball(side * 1.65, y, 6.1, 0.28, 0.28, 0.32, lamp, 1)
      for (let j = 0; j < 6; j++)
        c.box(side * 1.65, y, 1.55 + j * 0.56, 0.58, 0.89, 0.065, 'bdaa8e')
    }
    for (let j = -8; j <= 8; j++) {
      const h = 0.2 + 0.78 * (j / 8) ** 2
      c.rect(j * 0.16, y, 4.6 - h / 2, 0.17, 0.65, h, cutStone)
    }
  }
  const cable = (y: number) => {
    if (y < north) return 2 + 3.6 * y / north
    if (y > south) return 2 + 3.6 * (length - y) / (length - south)
    const t = (y - north) / (south - north)
    return 2.7 + 2.9 * (2 * t - 1) ** 2
  }
  for (const side of [-1, 1]) {
    for (let y = 0; y < length; y += 0.5) {
      c.rod([side * 1.65, y], [side * 1.65, y + 0.5], cable(y), 0.12, iron, cable(y + 0.5))
      c.ball(side * 1.65, y, cable(y) + 0.08, 0.14, 0.14, 0.14, lamp, 1)
      if (y % 1 === 0) c.rod([side * 1.65, y], [side * 1.65, y], 1.4, 0.045, iron, cable(y))
    }
    c.rod([side * 1.5, 0], [side * 1.5, length], 1.7, 0.08, iron)
    for (let y = 1; y < length; y += 2) {
      c.cyl(side * 1.5, y, 1.85, 0.045, 0.65, iron)
      c.ball(side * 1.5, y, 2.19, 0.18, 0.18, 0.22, lamp, 1)
    }
  }
  c.at()
}

export function islandBoathouse(c: Clay) {
  c.at(568, 590.4, -0.3)
  c.box(0, 0, 1.48, 3.3, 2.0, 2.96, '75675a')
  c.box(0, 0, 3.04, 3.42, 2.1, 0.14, cutStone)
  c.put('r', 0, 0, 3.46, 3.55, 2.2, 0.76, slate)
  for (const x of [-1.05, 0, 1.05]) {
    c.rect(x, 1.03, 1.05, 0.75, 0.06, 1.5, '3d4440')
    c.rect(x, 1.07, 1.31, 0.52, 0.04, 0.65, 'd2a16b', 0, 1)
    c.rod([x, 1.1], [x, 1.1], 0.92, 0.04, iron, 1.67)
  }
  for (const side of [-1, 1]) {
    for (const ix of [.52, 1.55]) {
      const x = ix * side
      c.rect(x, 1.05, 1.53, .134, .19, 2.86, '4c3931')
      for (const z of [.51, 1.84, 2.8]) c.rect(x, 1.11, z, .17, .19, .091, cutStone)
      c.rod([x, 1.118], [x - side * .43, 1.118], 2.46, .087, iron, 2.78)
    }
    c.rod([side * 1.48, 1.1], [side * 1.48, 1.48], 2.41, .075, iron, 2.41)
    c.cyl(side * 1.48, 1.44, 2.29, .18, .22, lamp, 1)
    c.put('k', side * 1.48, 1.44, 2.45, .3, .3, .17, slate)
    c.cyl(side * 1.21, 1.86, .61, .19, .55, '613d2e')
    for (const z of [.39, .79]) c.cyl(side * 1.21, 1.86, z, .2, .055, iron)
  }
  for (let j = 0; j < 12; j++) c.rect(0, 1.014, .43 + j * .216, 3.19, .043, .031, '4f372d')
  for (const z of [1.87, 2.59]) c.rect(0, 1.06, z, 3.4, .23, .118, '5c422d')
  c.box(0, 2.55, 0.18, 2.7, 3.2, 0.22, '987657')
  for (let y = 1.1; y < 4.1; y += 0.45) {
    c.box(0, y, 0.31, 2.7, 0.035, 0.035, 'b99971')
    for (const side of [-1, 1]) c.cyl(side * 1.24, y, -0.18, 0.11, 0.94, iron)
  }
  c.cyl(1.18, 3.85, 0.61, 0.13, 0.85, iron)
  c.ball(1.18, 3.85, 1.08, 0.24, 0.24, 0.27, lamp, 1)
  c.at()
}

export function stationShed(c: Clay) {
  centralTrainShed(c, layout.rail)
  // The illuminated clerestory runs above the tracks, behind the concourse.
  c.at(...layout.rail.stop)
  for (let i = 0; i < 24; i++) {
    const a = (i + 0.5) * Math.PI / 24
    const y = 1.91 * Math.cos(a)
    const z = 2.54 + 1.91 * Math.sin(a)
    c.rect(0, y, z, 9.6, 0.26, 0.26, i % 4 ? 'dcab69' : iron, 0, +(i % 4 !== 0))
    for (let j = -5; j <= 5; j++) c.rect(j * 0.96, y, z, 0.075, 0.31, 0.31, iron)
  }
}

export function buildIslands(c: Clay, streets: Streets) {
  shore(c)
  paths(c, streets)
  suspensionBridge(c)
  grandWaterfront(c)
  waterfrontQuarters(c)
  // Seven masonry spans carry the service crossing across the widened sound.
  c.baseHeight = 0
  c.at(517.5, 566, 0)
  for (let j = 0; j < 16; j++) {
    // Stepped landings descend to different ground heights on the two banks.
    const left = 3.6 - (3.6 - 0.48) * j / 16
    const right = 3.6 - (3.6 - 2.35) * j / 16
    c.rect(-0.1 - j * 0.2, 0, left / 2, 0.21, 1.67, left, cutStone)
    c.rect(28.15 + j * 0.2, 0, right / 2, 0.21, 1.67, right, cutStone)
  }
  for (let i = 0; i < 7; i++) {
    const span = 28.15 / 7
    const x = i * span
    c.box(x, 0, 1.54, 0.74, 2.05, 3.92, '645953')
    c.box(x, 0, 0.27, 1.16, 2.45, 0.84, '806f61')
    c.box(x, 0, 3.86, 1.02, 2.22, 0.36, cutStone)
    for (let k = 0; k < 20; k++) {
      const u = (k + 0.5) / 20
      const depth = 2.38 - 1.86 * Math.sqrt(1 - (u * 2 - 1) ** 2)
      c.rect(x + u * span, 0, 3.6 - depth / 2, 0.211, 1.68, depth, '807569')
      c.rect(x + u * span, 0, 3.6 - depth, 0.21, 1.8, 0.22, cutStone)
    }
    for (const side of [-1, 1]) {
      c.rect(x + span / 2, side * 0.84, 3.74, span + 0.01, 0.16, 0.36, cutStone)
      c.cyl(x, side * 0.84, 4.19, 0.07, 0.74, iron)
      c.ball(x, side * 0.84, 4.6, 0.23, 0.23, 0.32, lamp, 1)
      // Radiating voussoirs and pilaster caps articulate each masonry arch.
      for (let k = 0; k < 12; k++) {
        const a = (k + 0.5) * pi / 12
        const px = x + span / 2 - Math.cos(a) * span * 0.48
        const z = 1.74 + 1.86 * Math.sin(a)
        c.ball(px, side * 0.96, z, 0.32, 0.22, 0.28, k % 2 ? 'b5a28a' : '988878', 8)
      }
      c.box(x, side * 1.1, 2.03, 0.42, 0.24, 2.55, '9b8b79')
      c.box(x, side * 1.1, 3.38, 0.66, 0.33, 0.18, cutStone)
      c.ball(x + span / 2, side * 0.98, 3.58, 0.42, 0.22, 0.45, 'c4af91', 8)
    }
  }
  c.box(28.15, 0, 1.54, 0.74, 2.05, 3.92, '645953')
  c.box(28.15, 0, 0.27, 1.16, 2.45, 0.84, '806f61')
  c.box(28.15, 0, 3.86, 1.02, 2.22, 0.36, cutStone)
  c.at()
  grounds(c, streets)
  buildBlocks(c)
  layout.buildings.forEach((b, index) => {
    model(c, b, index)
    c.baseHeight = island(b.island).elevation
    ornament(c.at(...b.center, b.yaw), b)
  })
  pave(c)
  marketStreets(c)
  installLandmarkSigns(c)
  c.baseHeight = 0
  const rail = new Route(layout.rail.points)
  track(c, rail, 'b17c58', layout.rail.elevation)
  stationShed(c)
  return { rail, ferry: new Route(layout.ferry.points) }
}

export function islandTransit(
  c: Clay,
  rail: Route,
  ferry: Route,
  t: number,
  transit: boolean,
  moving: Moving[],
  ship: (
    c: Clay,
    p: [number, number, number],
    scale: number,
    past: boolean,
    tall: boolean,
    speed: number,
  ) => void,
) {
  if (transit) {
    const run = islandRun(rail, t)
    const [x, y] = rail.get(run.d)
    train(c, rail, run.d + 1.5 * carPitch * trainScale, 'df8744', trainScale, layout.rail.elevation, run.door)
    moving.push({ id: 'copper', name: 'Copper Line', x, y, h: layout.rail.elevation + 0.35 })
  }
  const duration = ferry.length / 1.04, wait = 3
  const run = trip(t, [
    { from: 0, to: ferry.length, duration, wait },
    { from: ferry.length, to: 0, duration, wait },
  ])
  const p = ferry.get(Math.min(run.d, ferry.length - 0.00001))
  const leg = duration + wait
  const phase = ((t % (2 * leg)) + 2 * leg) % (2 * leg)
  const turn = Math.max(0, (phase % leg - duration) / wait)
  p[2] += (phase >= leg ? pi : 0) + pi * turn * turn * (3 - 2 * turn)
  c.baseHeight = -.265
  ship(c, p, layout.ferry.vesselScale, false, false, run.speed)
  c.baseHeight = 0
  moving.push({ id: 'ferry', name: 'Arkham Ferry', x: p[0], y: p[1], h: 0.31 })
  const [x, y] = layout.anchors.signal
  c.at(x, y, t * 0.39)
  c.box(0, 0, 3.86, 0.6, 0.52, 0.51, slate)
  c.ball(0.29, 0, 3.88, 0.18, 0.44, 0.44, lamp, 1)
}
