import type { Clay } from './clay.ts'
import { island, islandBuilding } from './three-islands-layout.ts'

// The displays hug the facade, leaving the entrance and pavement clear.
function planter(c: Clay, x: number, y: number) {
  c.cyl(x, y, .14, .20, .28, '75503b')
  for (const z of [.055, .22]) c.cyl(x, y, z, .215, .024, 'b29369')
  c.ball(x, y, .32, .25, .24, .24, '3c6248')
  c.ball(x - .065, y, .41, .11, .11, .12, '788760')
  c.ball(x + .06, y, .40, .10, .10, .11, 'bd8b71')
}

function sconce(c: Clay, x: number, y: number, z: number) {
  c.rect(x, y - .035, z, .055, .08, .26, '443b34')
  c.ball(x, y + .025, z, .10, .10, .15, 'ffd17c', 6)
  c.rect(x, y + .02, z + .09, .14, .12, .025, '5a4936')
}

function shop(c: Clay, id: string, stripe: string, display: 'books' | 'flowers' | 'news' | 'tailor') {
  const b = islandBuilding(id), [w, d] = b.footprint, face = d / 2
  c.baseHeight = island(b.island).elevation
  c.at(...b.center, b.yaw, 1, 16.7)
  // Small side displays frame the central door, below the name fascia.
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - .28)
    c.rect(x, face + .06, .18, .42, .16, .30, '493b32')
    c.rect(x, face + .15, .35, .43, .12, .045, 'c19a6b')
    if (display === 'flowers') {
      for (let n = -1; n <= 1; n++) {
        c.cyl(x + n * .12, face + .16, .40, .08, .10, '735440')
        c.ball(x + n * .12, face + .16, .47, .09, .08, .10, n === 0 ? 'dfa289' : '8f9b70')
      }
    } else {
      for (let n = -1; n <= 1; n++) {
        c.rect(x + n * .115, face + .16, .43, .09, .035, .15, n === 0 ? 'd6bc8b' : stripe)
      }
    }
    sconce(c, side * (w / 2 - .08), face + .04, .72)
  }
  // Narrow striped valance above the fascia, with enough depth to read in profile.
  const z = Math.min(b.height - .12, 1.22)
  const span = w * .82, segments = 10
  for (let i = 0; i < segments; i++) {
    const x = -span / 2 + (i + .5) * span / segments
    c.rect(x, face + .13, z, span / segments + .005, .25, .07, i % 2 ? 'dfc9a5' : stripe)
    c.ball(x, face + .25, z - .025, span / segments * .95, .035, .055, i % 2 ? 'dfc9a5' : stripe)
  }
  c.rect(0, face + .025, b.height - .035, w * .94, .09, .07, 'c5a884')
}

export function marketStreets(c: Clay) {
  shop(c, 'station-books', '385c58', 'books')
  shop(c, 'station-florist', '9a5148', 'flowers')
  shop(c, 'row-news', '385c58', 'news')
  shop(c, 'row-tailor', '8d4b42', 'tailor')

  const station = islandBuilding('station')
  c.baseHeight = island(station.island).elevation
  c.at(...station.center, station.yaw, 1, 16.7)
  // The outer bays and their plinths sit clear of the three entry arches.
  for (const side of [-1, 1]) {
    const x = side * 4.95
    c.rect(x, 4.11, .13, .52, .20, .26, '8e8373')
    c.rect(x, 4.12, .33, .38, .14, .10, 'c5af8b')
    sconce(c, side * 4.52, 4.12, 1.05)
    planter(c, side * 5.15, 4.18)
    // Bronze divisions lend depth to the flanking glazed bays.
    for (const dz of [.68, 1.03, 1.38]) c.rect(side * 3.35, 4.09, dz, .38, .045, .025, '675642')
    c.rect(side * 3.35, 4.09, 1.03, .025, .045, 1.08, '675642')
  }

  const theatre = islandBuilding('monarch')
  c.baseHeight = island(theatre.island).elevation
  c.at(...theatre.center, theatre.yaw, 1, 16.7)
  for (const side of [-1, 1]) {
    planter(c, side * 2.5, 2.55)
    c.rect(side * 2.47, 2.41, .22, .38, .09, .44, '8d7965')
    c.rect(side * 2.47, 2.45, .46, .43, .13, .05, 'c4ac84')
    sconce(c, side * 2.28, 2.44, .91)
  }
  c.baseHeight = 0
  c.at()
}
