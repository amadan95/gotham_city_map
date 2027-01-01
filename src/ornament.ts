import type { Clay } from './clay.ts'
import type { IslandBuilding } from './three-islands-layout.ts'

const stone = 'b9a58d'
const light = 'd3bea0'
const shadow = '4b4540'
const bronze = '8d7053'
const iron = '3c4645'
const amber = 'dda35e'

// Small mouldings and carved figures are separate from the building masses so
// they retain their depth in the close street view.
function figure(c: Clay, x: number, y: number, z: number, size: number) {
  c.rect(x, y, z + size * 0.13, size * 0.72, size * 0.34, size * 0.26, stone)
  c.put('k', x, y, z + size * 0.66, size * 0.54, size * 0.31, size * 0.82, light)
  c.ball(x, y + size * 0.05, z + size * 1.17, size * 0.25, size * 0.22, size * 0.3, light)
  c.rect(x, y + size * 0.19, z + size * 0.67, size * 0.09, size * 0.06, size * 0.62, bronze)
  for (const side of [-1, 1])
    c.rod([x + side * size * 0.26, y + size * 0.15], [x, y + size * 0.2], z + size * 0.88, size * 0.1, light, z + size * 0.71)
}

function central(c: Clay) {
  // Paired civic figures and layered piers frame the great glazed arch.
  for (const side of [-1, 1]) {
    const x = side * 4.6
    c.rect(x, 3.49, 2.22, 0.95, 0.2, 3.66, stone)
    for (const dx of [-0.33, 0, 0.33]) {
      c.rect(x + dx, 3.61, 2.2, 0.09, 0.08, 3.42, light)
      c.rect(x + dx, 3.65, 0.48, 0.17, 0.13, 0.14, bronze)
    }
    c.rect(x, 3.58, 4.13, 1.12, 0.34, 0.2, light)
    figure(c, x, 3.54, 4.25, 0.82)
    c.rect(x, 3.52, 5.27, 0.96, 0.24, 0.12, light)
    for (const z of [0.45, 1.26, 2.07, 2.88, 3.69])
      c.rect(x, 3.59, z, 0.9, 0.05, 0.035, bronze)
  }
  // Recessed door divisions and transoms give the concourse a human scale.
  for (const x of [-1.52, -0.76, 0, 0.76, 1.52]) {
    c.rect(x, 3.47, 0.72, 0.035, 0.04, 1.2, bronze)
    c.rect(x, 3.48, 0.45, 0.47, 0.04, 0.04, bronze)
    c.ball(x + 0.12, 3.51, 0.67, 0.045, 0.035, 0.045, light)
  }
  // Deep bronze screens divide the luminous ground floor into three portals.
  // The outer arch and its inner iron tracery project beyond the existing glass.
  for (const center of [-1.4, 0, 1.4]) {
    const front = 3.83, spring = 1.93, radius = 0.54
    c.rect(center, front, 1.13, 1.12, 0.12, 1.72, shadow)
    c.rect(center, front + 0.07, 1.11, 0.91, 0.06, 1.52, 'c2864c', 0, 18)
    for (const side of [-1, 1]) {
      c.rect(center + side * .22, front + .12, .52, .39, .037, .26, '574332')
      c.rect(center + side * .08, front + .17, .73, .023, .045, .21, 'dbb879')
      c.cyl(center + side * .522, front + .228, 1.07, .074, 1.45, 'ceb388')
    }
    for (const dx of [-0.44, 0, 0.44])
      c.rect(center + dx, front + 0.12, 1.14, 0.065, 0.08, 1.64, iron)
    for (const z of [0.46, 0.85, 1.27, 1.67])
      c.rect(center, front + 0.13, z, 0.91, 0.07, 0.055, bronze)
    for (const side of [-1, 1]) {
      c.rect(center + side * 0.58, front + 0.12, 1.12, 0.15, 0.2, 1.89, light)
      c.rect(center + side * 0.58, front + 0.18, 0.21, 0.24, 0.23, 0.16, stone)
      c.rect(center + side * 0.58, front + 0.18, spring, 0.25, 0.23, 0.13, stone)
    }
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 12, b = (j + 1) * Math.PI / 12
      c.rod([center + radius * Math.cos(a), front + 0.15], [center + radius * Math.cos(b), front + 0.15],
        spring + radius * Math.sin(a), 0.15, light, spring + radius * Math.sin(b))
      c.rod([center + radius * 0.75 * Math.cos(a), front + 0.2], [center + radius * 0.75 * Math.cos(b), front + 0.2],
        spring + radius * 0.75 * Math.sin(a), 0.055, iron, spring + radius * 0.75 * Math.sin(b))
      if (j % 3 === 0)
        c.rod([center, front + 0.21], [center + radius * 0.73 * Math.cos(a), front + 0.21],
          spring, 0.04, bronze, spring + radius * 0.73 * Math.sin(a))
    }
    c.rect(center, front + 0.17, 2.58, 1.27, 0.24, 0.11, stone)
    c.ball(center, front + 0.25, 2.51, 0.16, 0.12, 0.15, light)
  }
  // Projecting corner panels and miniature busts give the pylons a stone face.
  for (const side of [-1, 1]) {
    const x = side * 4.58
    c.rect(x, 3.87, 1.43, 0.92, 0.16, 2.42, stone)
    c.rect(x, 3.98, 1.48, 0.57, 0.08, 1.68, shadow)
    for (const dx of [-0.17, 0.17]) {
      c.rect(x + dx, 4.04, 1.48, 0.055, 0.05, 1.57, bronze)
      c.rect(x + dx, 4.08, 1.48, 0.022, 0.03, 1.48, amber, 0, 1)
    }
    for (const z of [0.25, 0.53, 2.39, 2.65]) c.rect(x, 4, z, 1.05, 0.24, 0.11, light)
    c.rect(x, 4, 2.76, 0.42, 0.22, 0.14, bronze)
    c.ball(x, 4.02, 2.91, 0.23, 0.16, 0.22, light)
  }
}

function wayne(c: Clay) {
  // Deco relief stays above the entrance canopy and below the first setback.
  for (const side of [-1, 1]) {
    const x = side * 2.7
    c.rect(x, 3.14, 2.04, 0.45, 0.22, 2.15, stone)
    c.rect(x, 3.27, 2.04, 0.23, 0.06, 1.85, bronze)
    for (const dx of [-0.12, 0, 0.12]) c.rect(x + dx, 3.32, 2.05, 0.035, 0.04, 1.64, light)
    c.rect(x, 3.22, 3.2, 0.62, 0.26, 0.16, light)
    figure(c, x, 3.24, 3.27, 0.49)
  }
  for (const x of [-1.65, -1.1, -0.55, 0, 0.55, 1.1, 1.65]) {
    c.rect(x, 3.18, 0.88, 0.035, 0.08, 1.25, bronze)
    c.rect(x, 3.2, 1.36, 0.44, 0.07, 0.04, light)
  }
  for (const z of [3.15, 7.75, 15.25, 19.05]) {
    const w = z < 4 ? 6.4 : z < 8 ? 6.1 : z < 16 ? 4.8 : 3.7
    const y = z < 4 ? 3.1 : z < 8 ? 2.64 : z < 16 ? 2.12 : 1.65
    c.rect(0, y, z, w, 0.16, 0.12, bronze)
    for (let x = -w / 2 + 0.25; x < w / 2; x += 0.5)
      c.rect(x, y + 0.1, z + 0.12, 0.12, 0.08, 0.12, light)
  }
}

function monarch(c: Clay) {
  // Stone reveals, brass strips and framed poster cases enrich the Art Deco front.
  for (const side of [-1, 1]) {
    for (const [x, top] of [[0.85, 4.7], [1.34, 4.25], [1.8, 3.75], [2.3, 3.55]]) {
      c.rect(side * x, 2.58, (top + 1.9) / 2, 0.15, 0.14, top - 1.9, light)
      c.rect(side * (x - 0.12), 2.67, (top + 2.1) / 2, 0.04, 0.05, top - 2.1, bronze)
    }
    c.rect(side * 2.35, 2.62, 0.67, 0.44, 0.1, 0.9, bronze)
    c.rect(side * 2.35, 2.69, 0.67, 0.34, 0.05, 0.76, shadow)
    c.rect(side * 2.35, 2.72, 0.73, 0.23, 0.03, 0.44, 'b48058')
    c.ball(side * 2.35, 2.75, 1.21, 0.09, 0.08, 0.09, amber, 1)
  }
  for (let x = -1.9; x <= 1.9; x += 0.24)
    c.ball(x, 4.02, 1.34, 0.065, 0.06, 0.065, amber, 1)
  for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) {
    c.rect(x, 3.22, 0.61, 0.035, 0.05, 0.92, bronze)
    c.rect(x, 3.23, 0.82, 0.29, 0.05, 0.035, light)
  }
}

function gcpd(c: Clay, b: IslandBuilding) {
  const [w, d] = b.footprint
  const y = d / 2 + 0.11
  for (const side of [-1, 1]) {
    for (const x of [0.85, 1.75, 2.65]) {
      c.rect(side * x, y, 1.7, 0.16, 0.18, 2.75, stone)
      c.rect(side * x, y + 0.08, 2.98, 0.27, 0.23, 0.12, light)
      c.rect(side * x, y + 0.08, 0.32, 0.26, 0.23, 0.15, light)
    }
    c.rect(side * 2.1, y + 0.08, 1.14, 0.55, 0.09, 0.05, bronze)
    c.rect(side * 2.1, y + 0.08, 2.12, 0.55, 0.09, 0.05, bronze)
  }
  c.rect(0, y, 3.08, w, 0.2, 0.15, light)
  for (let x = -w / 2 + 0.18; x < w / 2; x += 0.38)
    c.rect(x, y + 0.12, 3.19, 0.12, 0.1, 0.12, stone)
  c.rect(0, y + 0.16, 0.37, 0.06, 0.06, 0.65, bronze)
}

function church(c: Clay) {
  const y = 2.72
  // Carved pointed portal and rose tracery reinforce the existing twin spires.
  for (const side of [-1, 1]) {
    for (const x of [0.4, 0.52, 0.64]) {
      c.rect(side * x, y, 0.55, 0.065, 0.1, 0.95, light)
      c.rod([side * x, y], [0, y], 1.01, 0.065, light, 1.48 - (x - 0.4) * 0.4)
    }
    c.rect(side * 0.25, y + 0.1, 0.48, 0.04, 0.05, 0.8, bronze)
    c.rect(side * 1.45, y - 0.08, 2.24, 0.13, 0.14, 1.45, light)
    c.put('h', side * 1.45, y - 0.08, 3.06, 0.32, 0.24, 0.38, stone)
  }
  c.ball(0, y + 0.02, 1.84, 0.68, 0.08, 0.68, bronze)
  c.ball(0, y + 0.08, 1.84, 0.53, 0.05, 0.53, shadow)
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI / 4
    c.rod([0, y + 0.12], [0.25 * Math.cos(a), y + 0.12], 1.84, 0.035, light, 1.84 + 0.25 * Math.sin(a))
  }
}

function row(c: Clay, b: IslandBuilding) {
  const [w, d] = b.footprint
  const y = d / 2 + 0.09
  const roof = b.height * 0.75
  for (const side of [-1, 1]) {
    c.rect(side * (w / 2 - 0.09), y, roof * 0.55, 0.12, 0.14, roof * 0.85, stone)
    c.rect(side * (w / 2 - 0.09), y + 0.08, roof * 0.96, 0.22, 0.16, 0.1, light)
    for (const z of [1.19, 1.68])
      if (z < roof - 0.12) c.rect(side * w * 0.27, y + 0.04, z, w * 0.27, 0.08, 0.055, light)
  }
  c.rect(0, y, roof, w, 0.17, 0.1, light)
  for (let x = -w / 2 + 0.15; x < w / 2; x += 0.24)
    c.rect(x, y + 0.1, roof - 0.1, 0.08, 0.08, 0.11, stone)
  // Door jambs and a threshold leave the name board over the doorway unobstructed.
  for (const x of [-0.3, 0.3]) c.rect(x, y + 0.1, 0.3, 0.07, 0.12, 0.6, bronze)
  c.rect(0, y + 0.15, 0.08, 0.72, 0.29, 0.1, light)
}

function shop(c: Clay, b: IslandBuilding) {
  const [w, d] = b.footprint
  const y = d / 2 + 0.18
  // A timber stall frame, panes and low kickboards sit below the sign fascia.
  for (const side of [-1, 1]) {
    const x = side * w * 0.29
    c.rect(x, y, 0.38, w * 0.3, 0.09, 0.53, iron)
    c.rect(x, y + 0.06, 0.4, w * 0.25, 0.04, 0.42, 'b78b5e')
    c.rect(x, y + 0.09, 0.4, 0.035, 0.04, 0.42, bronze)
    c.rect(x, y + 0.09, 0.23, w * 0.25, 0.04, 0.035, bronze)
    c.rect(side * (w / 2 - 0.08), y, 0.38, 0.13, 0.16, 0.76, stone)
  }
  c.rect(0, y + 0.07, 0.31, 0.42, 0.1, 0.62, shadow)
  c.rect(0, y + 0.13, 0.43, 0.32, 0.04, 0.3, 'a78762')
  c.rect(0, y + 0.15, 0.31, 0.035, 0.04, 0.6, bronze)
  c.rect(0, y + 0.15, 0.05, 0.57, 0.2, 0.1, light)
}

export function ornament(c: Clay, b: IslandBuilding) {
  switch (b.id) {
    case 'station': return central(c)
    case 'wayne': return wayne(c)
    case 'monarch': return monarch(c)
    case 'gcpd': return gcpd(c, b)
    case 'church': return church(c)
    case 'clinic':
    case 'row-tailor':
    case 'row-news':
    case 'rowhouse-west':
    case 'rowhouse-east':
    case 'park-cafe': return row(c, b)
    case 'station-books':
    case 'station-florist':
    case 'quay-cafe':
    case 'midtown-market':
    case 'tower-annex':
    case 'groundskeeper': return shop(c, b)
  }
}
