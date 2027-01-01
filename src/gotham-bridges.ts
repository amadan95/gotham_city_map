import type { Clay } from './clay.ts'
import { bridges, floorOf, type Crossing } from './gotham-map.ts'

const stone = 'a99a84', pale = 'cbbba1', shadow = '6e6b63'
const iron = '354b4d', road = '696a66', glow = 'f1b86b'

// The smooth ramp is shared with traffic and pedestrians.
export function crossingHeight(span: Crossing, t: number): number {
  const u = Math.max(0, Math.min(1, t))
  const end = floorOf(span.from) * (1 - u) + floorOf(span.to) * u + .12
  return end + Math.max(0, 3.65 - end) * Math.sin(Math.PI * u) ** 2
}

function bridge(c: Clay, span: Crossing) {
  const dx = span.b[0] - span.a[0], dy = span.b[1] - span.a[1]
  const length = Math.hypot(dx, dy)
  const height = (y: number) => crossingHeight(span, y / length)
  c.at(span.a[0], span.a[1], Math.atan2(-dx, dy))
  const n = Math.ceil(length / 1.3), step = length / n
  for (let i = 0; i < n; i++) {
    const y = (i + .5) * step, h = height(y)
    c.rect(0, y, h - .22, 5.25, step + .035, .44, span.type === 'stone' ? stone : shadow)
    c.rect(0, y, h - .025, 3.3, step + .035, .05, road)
    for (const side of [-1, 1]) {
      c.rect(side * 2.16, y, h + .04, .82, step + .035, .08, pale)
      c.rod([side * 2.6, i * step], [side * 2.6, (i + 1) * step], height(i * step) + .72, .1, iron, height((i + 1) * step) + .72)
      if (i % 2 === 0) c.rod([side * 2.6, y], [side * 2.6, y], h + .1, .065, iron, h + .72)
    }
    if (i % 3 === 1) c.rect(0, y, h + .012, .06, step * .75, .025, pale)
  }
  if (span.type === 'stone') {
    // Open masonry arches: only their springing piers touch the water.
    const bays = Math.max(2, Math.round(length / 20)), bay = length / bays
    for (let j = 1; j < bays; j++) {
      const y = j * bay
      if (Math.abs(y - length / 2) < 4) continue
      c.rect(0, y, height(y) / 2 - .15, 5.55, 1.25, height(y) - .3, stone)
      c.rect(0, y, .3, 5.85, 1.65, .6, shadow)
      c.rect(0, y, height(y) - .65, 5.8, 1.5, .18, pale)
    }
    for (let j = 0; j < bays; j++) for (const side of [-1, 1]) {
      const start = j * bay, pieces = 12
      for (let k = 0; k < pieces; k++) {
        const y1 = start + bay * k / pieces, y2 = start + bay * (k + 1) / pieces
        const arch = (y: number) => .65 + Math.max(.3, height(y) - 1.05) * Math.sin(Math.PI * (y - start) / bay)
        c.rod([side * 2.67, y1], [side * 2.67, y2], arch(y1), .24, pale, arch(y2))
        if (k % 3 === 1) c.put('g', side * 2.73, y1, arch(y1), .19, .19, .19, glow, 0, 1)
      }
    }
  } else if (span.type === 'truss') {
    const bays = Math.ceil(length / 4), bay = length / bays
    for (const side of [-1, 1]) for (let j = 0; j < bays; j++) {
      const a = j * bay, b = (j + 1) * bay, h1 = height(a), h2 = height(b)
      c.rod([side * 2.6, a], [side * 2.6, b], h1 + 3, .18, iron, h2 + 3)
      c.rod([side * 2.6, a], [side * 2.6, b], h1 + .3, .12, iron, h2 + 3)
      c.rod([side * 2.6, a], [side * 2.6, b], h1 + 3, .12, iron, h2 + .3)
      c.rod([side * 2.6, a], [side * 2.6, a], h1, .16, iron, h1 + 3)
    }
  } else {
    const towers = [length * .23, length * .77]
    const top = Math.max(height(towers[0]), height(towers[1])) + (span.name === 'Trigate Bridge' ? 13 : 9)
    for (const y of towers) {
      const h = height(y)
      for (const side of [-1, 1]) {
        c.rect(side * 2.9, y, top / 2, 1.05, 1.65, top, stone)
        c.rect(side * 2.9, y, .35, 1.65, 2.3, .7, shadow)
        c.rect(side * 2.9, y, top - .25, 1.35, 1.9, .35, pale)
        c.put('g', side * 2.9, y, top + .25, .38, .38, .5, glow, 0, 1)
        for (let z = h + 1; z < top - 1; z += 1.2) c.rect(side * 3.44, y, z, .04, 1.7, .07, pale)
      }
      c.rect(0, y, top - 1.2, 6.5, 1.7, .55, stone)
      c.rect(0, y, top - .75, 6.7, 1.85, .14, pale)
      // The portal's lit arch frames a clear roadway.
      for (const face of [-1, 1]) for (let j = 0; j < 12; j++) {
        const a = Math.PI * j / 12, b = Math.PI * (j + 1) / 12
        c.rod([2.3 * Math.cos(a), y + face * .88], [2.3 * Math.cos(b), y + face * .88], top - 3.1 + 1.45 * Math.sin(a), .13, glow, top - 3.1 + 1.45 * Math.sin(b), 1)
      }
    }
    const cable = (y: number) => {
      if (y < towers[0]) return height(0) + 1 + (top - height(0) - 1) * y / towers[0]
      if (y > towers[1]) return height(length) + 1 + (top - height(length) - 1) * (length - y) / (length - towers[1])
      const u = (y - length / 2) / (towers[1] - length / 2)
      return height(y) + 2.1 + (top - height(y) - 2.1) * u * u
    }
    const segments = Math.ceil(length / 1.7), d = length / segments
    for (const side of [-1, 1]) for (let j = 0; j < segments; j++) {
      const a = j * d, b = (j + 1) * d
      c.rod([side * 2.85, a], [side * 2.85, b], cable(a), .14, iron, cable(b))
      if (j % 2 === 0) {
        c.rod([side * 2.85, a], [side * 2.85, a], height(a) + .3, .055, iron, cable(a))
        c.put('g', side * 2.85, a, cable(a) + .12, .22, .22, .22, glow, 0, 1)
      }
    }
  }
  for (const side of [-1, 1]) for (let y = 4; y < length - 2; y += 9) {
    const h = height(y)
    c.rod([side * 2.48, y], [side * 2.48, y], h + .1, .08, iron, h + 1.55)
    c.put('g', side * 2.48, y, h + 1.65, .3, .3, .32, glow, 0, 1)
  }
}

export function buildCrossings(c: Clay) {
  c.baseHeight = 0
  for (const span of bridges) bridge(c, span)
  c.at()
  c.baseHeight = 0
}
