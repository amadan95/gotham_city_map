import { estateHouse, gardenGlasshouse } from './diorama.ts'
import { campusBlock, sign } from './editions.ts'
import { type Id, inside, old, wild, park, pond, crossings } from './data.ts'
import { type Clay, type P, sin, cos, tau, rng, dist, clamp } from './clay.ts'
import { gold, mint, iron, lamp, ivory, slate, wine, brick } from './models.ts'
import type { Place } from './places.ts'
import type { Streets, Stroke } from './neighborhood.ts'
import { inSuburb } from './districts.ts'
import { ferryLevel } from './scale.ts'

// In regional coordinates a 15 m tree is 1.25 units tall.
const verdure = ['4f7853', '758f56', '406f57', '8e9c53', '386856', '678545', '418268', '94a967']
const pines = ['3c674f', '3b6457', '3c6658', '446d52', '588056', '44785d', '507e5d', '537d5e']
function crown(c: Clay, x: number, y: number, h: number, j: number, forest = false, base = 0) {
  const f = j % 7,
    broad = forest ? 0.67 : 0.81
  const color = (forest ? pines : verdure)[j % 8]
  c.at(x, y, 0, 1, 0.1)
  if (!forest || f === 2) c.rect(0, 0, base + h * 0.29, h * 0.066, h * 0.58 * 0.12, h * 0.58, '664b3c')
  if (forest && f === 5) c.put('k', 0, 0, base + h * 0.52, h * 0.66, h * 0.66, h, color, j % 5, 7)
  else {
    c.put(
      forest ? 't' : 'g',
      0,
      0,
      base + h * (forest ? 0.46 : 0.614),
      h * broad,
      h * (broad - 0.047),
      h * (forest ? 1.01 : 0.85),
      color,
      0.69 * j,
      7,
    )
    if (!forest && f < 3)
      c.put('t', h * 0.224, h * 0.012, base + h * 0.545, h * 0.55, h * 0.48, h * 0.58, color, j, 7)
  }
}
function loop(x: number, y: number, w: number, d: number, k = 28) {
  return Array.from({ length: k + 1 }, (_, j): P => [x + w * cos((j * tau) / k), y + d * sin((j * tau) / k)])
}
function curve(points: P[], n = 2) {
  let p = points
  for (let k = 0; k < n; k++) {
    const q = [p[0]]
    for (let i = 1; i < p.length; i++) {
      const [x, y] = p[i - 1],
        [u, v] = p[i]
      q.push([x * 0.76 + u * 0.24, y * 0.76 + v * 0.24], [x * 0.24 + u * 0.76, y * 0.24 + v * 0.76])
    }
    p = [...q, p.at(-1)!]
  }
  return p
}
function near(x: number, y: number, [a, b, w]: Stroke, pad: number) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    r = pad + w / 2
  if (
    Math.abs(x - (a[0] + dx * 0.5)) > Math.abs(dx) * 0.5 + r ||
    Math.abs(y - (a[1] + dy * 0.5)) > Math.abs(dy) * 0.5 + r
  )
    return false
  const s = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))
  return (x - a[0] - dx * s) ** 2 + (y - a[1] - dy * s) ** 2 < r * r
}
function pondBridge(c: Clay, y: number, paths: Stroke[]) {
  const q: number[] = []
  for (let i = 0; i < pond.length; i++) {
    const [x0, y0] = pond[i],
      [x1, y1] = pond[(i + 1) % pond.length]
    if (y0 > y !== y1 > y) q.push(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0))
  }
  const a = Math.min(...q) - 1,
    b = Math.max(...q) + 1,
    n = Math.ceil((b - a) / 2.45),
    len = (b - a) / n
  paths.push([[a, y], [b, y], 1.07])
  for (let i = 0; i < n; i++) {
    const z = (j: number) => 0.127 + 0.72 * sin((j / n) * Math.PI)
    const x = a + (i + 0.5) * len,
      h = (z(i) + z(i + 1)) * 0.5
    c.at(x, y, 0, 1, 0.1)
    c.box(0, 0, h - 0.081, len + 0.079, 0.83, 0.19, 'dfc8a4')
    if (i % 2 || i === 0) c.box(-len * 0.49, 0, h * 0.45, 0.36, 0.95, h + 0.076, 'bda789')
    for (const s of [-1, 1]) {
      c.rod([-len / 2, 0.38 * s], [len / 2, 0.38 * s], z(i) + 0.14, 0.087, ivory, z(i + 1) + 0.14)
      c.box(len / 2, 0.38 * s, z(i + 1) + 0.064, 0.107, 0.112, 0.23, 'bea180')
      if (i % 3 === 1) {
        c.cyl(0, 0.39 * s, h + 0.199, 0.055, 0.46, iron)
        c.ball(0, 0.39 * s, h + 0.453, 0.145, 0.145, 0.17, lamp, 1)
      }
    }
  }
  return [a, b]
}
function ballDiamond(c: Clay, x: number, y: number, a: number) {
  c.at(x, y, a, 1, 0.1)
  c.cyl(0, 0, 0.069, 10.5, 0.052, '7f9d52', 2)
  c.cyl(0, 1, 0.103, 6, 0.039, 'c79a62', 2)
  c.rect(0, 1, 0.137, 2.35, 2.35, 0.022, '789956', Math.PI * 0.25, 2)
  for (let k = 0; k < 4; k++) {
    const f = k * Math.PI * 0.5
    c.rect(sin(f) * 1.67, 1 + cos(f) * 1.67, 0.162, 0.124, 0.124, 0.051, ivory, f)
  }
  for (const s of [-1, 1]) {
    c.rod([0, 2.67], [s * 4.35, -1.68], 0.157, 0.046, ivory)
    for (let i = 0; i < 3; i++)
      c.box(s * (2.5 + i * 0.21), 2.85 + i * 0.16, 0.165 + i * 0.12, 1.85, 0.19, 0.17, 'aa7961', -s * 0.726)
  }
  c.cyl(0, 1, 0.16, 0.54, 0.053, 'cc9b66')
  for (let k = 0; k < 11; k++) {
    const x = (i: number) => 4.94 * sin(i * 0.222 - 1.22),
      y = (i: number) => -4.94 * cos(i * 0.222 - 1.22)
    c.rod([x(k), y(k)], [x(k + 1), y(k + 1)], 0.34, 0.065, '48615b')
    c.rect(x(k), y(k), 0.195, 0.065, 0.065, 0.32, '48615b')
  }
}
function gardenCourt(c: Clay, x: number, y: number) {
  c.at(x, y, 0, 1, 0.1)
  c.cyl(0, 0, 0.081, 10.42, 0.051, 'ceb995', 2)
  c.cyl(0, 0, 0.112, 8.82, 0.041, '648449', 2)
  for (let j = 0; j < 12; j++) {
    let a = (j * tau) / 12
    c.put('o', 3.16 * cos(a), 3.16 * sin(a), 0.148, 1.37, 1.25, 0.26, j % 2 ? 'cb8153' : 'ddad58')
    c.rod([0, 0], [4.88 * cos(a + 0.262), 4.88 * sin(a + 0.262)], 0.13, 0.31, 'cead84')
  }
  c.cyl(0, 0, 0.195, 4.46, 0.18, ivory)
  c.cyl(0, 0, 0.287, 4.04, 0.078, '4a8b98')
  c.cyl(0, 0, 0.5, 0.44, 0.54, iron)
  c.cyl(0, 0, 0.79, 1.45, 0.13, mint)
  c.cyl(0, 0, 1.02, 0.18, 0.49, iron)
  c.ball(0, 0, 1.25, 0.25, 0.25, 0.31, gold)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    c.rod([0.58 * cos(a), 0.58 * sin(a)], [0.94 * cos(a), 0.94 * sin(a)], 0.8, 0.043, 'adcfd2', 0.33)
  }
}
function tennis(c: Clay, x: number, y: number) {
  // 23.77 by 10.97 metres between the outside chalk lines.
  c.at(x, y, 0, 1, 0.1)
  c.rect(0, 0, 0.098, 1.59, 2.98, 0.06, '4c8b77', 0, 2)
  c.rect(0, 0, 0.138, 0.914, 1.981, 0.028, '467e8a', 0, 2)
  for (const i of [-1, 0, 1]) {
    c.rect(0, i * 0.99, 0.156, 0.927, 0.024, 0.015, ivory)
    c.rect(i * 0.457, 0, 0.156, 0.021, 1.992, 0.015, ivory)
    if (i) {
      c.rect(i * 0.348, 0, 0.159, 0.019, 1.98, 0.015, ivory)
      c.rect(0, i * 0.534, 0.159, 0.724, 0.019, 0.015, ivory)
      c.rect(0.53 * i, 0, 0.2, 0.031, 0.031, 0.12, slate)
    }
  }
  c.rect(0, 0, 0.223, 1.056, 0.029, 0.067, iron)
  c.rect(0, 0, 0.258, 1.077, 0.03, 0.019, ivory)
}
export function robinsonPark(c: Clay, v: Id, streets: Streets) {
  const r = rng(5284),
    paths: Stroke[] = []
  const path = (p: P[], w = 0.47, color = 'ddbd8d', smooth = true) => {
    const route = smooth ? curve(p) : p
    c.at(0, 0, 0, 1, -1)
    c.path(route, 0.011, w, color)
    streets.add(route, w)
    for (let i = 1; i < route.length; i++) paths.push([route[i - 1], route[i], w])
  }
  path([...park, park[0]], 1.32, 'c79e70', false)
  path(
    [
      [404, 468],
      [418, 484],
      [414, 509],
      [415, 540],
      [404, 571],
      [404, 592],
      [417, 602],
      [436, 619],
      [469, 617],
      [481, 585],
      [493, 551],
      [490, 519],
      [501, 484],
      [484, 458],
      [462, 459],
      [429, 470],
      [418, 484],
    ],
    0.79,
  )
  const [a, b] = pondBridge(c, 504, paths),
    [u, w] = pondBridge(c, 558, paths)
  path(
    [
      [406, 504],
      [a, 504],
    ],
    0.74,
  )
  path(
    [
      [b, 504],
      [506, 504],
    ],
    0.74,
  )
  path(
    [
      [401, 558],
      [u, 558],
    ],
    0.74,
  )
  path(
    [
      [w, 558],
      [500, 558],
    ],
    0.74,
  )
  path([
    [390, 591],
    [409, 585],
    [423, 575],
    [444, 593],
    [460, 581],
    [484, 569],
    [493, 545],
    [484, 525],
    [493, 489],
    [461, 474],
    [441, 478],
    [419, 507],
    [417, 535],
    [427, 548],
    [417, 564],
    [423, 575],
  ])
  path([
    [429, 459],
    [457, 469],
    [464, 452],
  ])
  path([
    [450, 637],
    [458, 614],
    [444, 593],
    [415, 591],
    [404, 571],
  ])
  path([
    [417, 602],
    [413, 624],
    [421, 645],
  ])
  path([
    [417, 603],
    [432, 599],
    [444, 594],
    [461, 594],
    [473, 599],
    [479, 618],
  ])
  path([
    [490, 515],
    [483, 535],
    [488, 552],
    [503, 539],
  ])
  path([
    [486, 455],
    [487, 475],
    [493, 489],
    [501, 484],
  ])
  path([
    [411, 505],
    [416, 486],
    [440, 478],
  ])
  path([
    [419, 535],
    [409, 531],
  ])
  path([
    [435, 619],
    [427, 634],
    [411, 629],
  ])
  path([
    [404, 591],
    [417, 602],
    [404, 611],
  ])
  path([
    [404, 469],
    [415, 486],
    [417, 503],
    [413, 531],
  ])
  path(loop(454, 607, 17.7, 11), 0.48, 'd7b789', false)
  if (v === 'nml') {
    c.at(454, 607, 0.11, 1, 0.1)
    for (let j = -7; j <= 7; j++) c.box(j * 1.78, 0, 0.173, 1.34, 13, 0.28, j % 2 ? 'a2c85c' : '679639', 0, 2)
  } else if (!old(v)) {
    ballDiamond(c, 445, 607, -0.5)
    ballDiamond(c, 461, 606, 0.6)
    for (let j = -2; j <= 2; j++) for (const k of [-1, 1]) tennis(c, 476 + j * 1.8, 471 + 1.73 * k)
  }
  for (const [x, y] of [
    [435, 478],
    [417, 535],
    [430, 594],
    [484, 526],
  ])
    gardenCourt(c, x, y)
  // Promenade and boathouse sit on the steep western bank.
  c.at(427, 528, -0.4, 1, 0.1)
  c.box(0, 0, 0.224, 4.68, 2.18, 0.31, 'aa784a')
  c.box(-1.37, 0, 0.48, 1.85, 1.89, 0.76, 'b08565')
  c.put('h', -1.37, 0, 1.12, 2.22, 2.17, 0.65, mint)
  for (let i = -2; i <= 2; i++) {
    c.box(0.34 + i * 0.77, 1.9, 0.214, 0.18, 2, 0.21, '82573e')
    c.ball(0.08 + i * 0.77, 1.95, 0.223, 0.358, 1.18, 0.215, [wine, ivory, mint, gold, slate][i + 2])
    c.ball(0.08 + i * 0.77, 1.95, 0.27, 0.231, 0.873, 0.153, '75492e')
  }
  for (const [x, y, a] of [
    [438, 528, -0.24],
    [466, 516, 0.55],
    [452, 562, 1],
    [443, 552, -1.1],
    [453, 497, 1.9],
    [461, 544, 1.27],
  ]) {
    c.at(x, y, a, 1, 0.1)
    c.ball(0, 0, 0.16, 0.702, 0.236, 0.146, ivory)
    c.ball(0, 0, 0.236, 0.533, 0.175, 0.083, brick)
    c.rect(0, 0, 0.288, 0.32, 0.062, 0.063, 'af916d')
    c.rod([0.042, -0.28], [-0.082, 0.28], 0.255, 0.022, 'd9c9ac')
  }
  for (let k = 0; k < 320; k++) {
    let x = 394 + 108 * r(),
      y = 450 + 193 * r()
    if (!inside([x, y], park) || inside([x, y], pond)) continue
    const n = 8 + Math.floor(r() * 26)
    for (let j = 0; j < n; j++) {
      const a = tau * r(),
        l = 1 + r() * 7.5,
        u = x + l * cos(a),
        w = y + l * sin(a)
      if (!inside([u, w], park) || inside([u, w], pond) || paths.some((p) => near(u, w, p, 0.67))) continue
      if (
        (v === 'modern' && Math.abs(u - 468) < 8.3 && Math.abs(w - 588) < 5.6) ||
        (u - 454) ** 2 / 342 + (w - 607) ** 2 / 135 < 1 ||
        (Math.abs(u - 476) < 6 && Math.abs(w - 471) < 4.4) ||
        (Math.abs(u - 417) < 6 && w > 598 && w < 618)
      )
        continue
      if (
        [
          [435, 478],
          [417, 535],
          [430, 594],
          [484, 526],
          [427, 528],
        ].some(([x, y]) => (x - u) ** 2 + (y - w) ** 2 < 28)
      )
        continue
      crown(c, u, w, 1.03 + 1.53 * r(), k + (j % 5), false, 0.05)
    }
  }
  for (const [i, [p, q, b]] of paths.entries()) {
    if (b < 0.65 || b > 1.1) continue
    const l = dist(p, q)
    for (let d = 1; d < l; d += 3.6) {
      const a = Math.atan2(q[1] - p[1], q[0] - p[0])
      const x = p[0] + cos(a) * d - sin(a) * 0.68,
        y = p[1] + sin(a) * d + cos(a) * 0.68
      if (inside([x, y], pond)) continue
      c.at(x, y, a, 1, 14.53)
      c.cyl(0, 0, 0.36, 0.047, 0.65, iron)
      c.ball(0, 0, 0.717, 0.14, 0.14, 0.17, lamp, 1)
      c.box(0.64, 0, 0.144, 0.4, 0.12, 0.095, '9a6040')
      c.box(0.64, 0.073, 0.209, 0.4, 0.037, 0.185, 'a56b4c')
    }
  }
}

export function woodlands(c: Clay, v: Id, coast: P[][], streets: Streets, places: Place[]) {
  if (!coast[0]?.length) return
  const r = rng(772),
    early = wild(v),
    main = coast[0]
  const paths = early
    ? streets.strokes
    : streets.strokes.filter(([a, b]) => Math.min(a[0], b[0]) < 260 || Math.min(a[1], b[1]) < 220)
  if (!early) for (const [a, b] of crossings) paths.push([a, b, 3.2])
  const sites = places.filter((p) => p.model)
  function safe(q: P) {
    const [x, y] = q
    if (!early) {
      if ((x > 190 && y > 247) || (x > 228 && y > 216) || inSuburb(x, y) || !inside(q, main)) return false
      if (
        sites.some(
          (p) =>
            Math.abs(p.x - x) <
              (p.id === 'swamp'
                ? 17
                : p.id === 'manor' || p.id === 'arkham'
                  ? 23
                  : p.id === 'airport'
                    ? 14
                    : 10) &&
            Math.abs(p.y - y) < (p.id === 'airport' ? 42 : p.id === 'swamp' ? 14 : p.id === 'manor' ? 16 : 9),
        )
      )
        return false
    } else {
      if (!coast.some((p) => inside(q, p)) || inside(q, pond)) return false
      if (Math.abs(x - 566) < 5.6 && Math.abs(y - 694) < 4.5) return false
    }
    return true
  }
  // Wide drifts of woodland, with individual oaks on the outer edge of
  // each grove. Density tapers off before the tidal paths and estate roads.
  const total = early ? 4350 : 1250
  for (let i = 0; i < total; i++) {
    const x = -312 + r() * 1540,
      y = -284 + r() * (early ? 1440 : 1256)
    const q: P = [x, y]
    if (!safe(q)) continue
    const span = 7 + 19 * r(),
      n = Math.ceil(9 + span * 1.55),
      rise = r()
    if (!paths.some((p) => near(x, y, p, span * 0.66)) && (!early || !inside(q, park))) {
      const radius = span * (0.85 + r() * 0.3)
      if (
        [
          [x - radius, y],
          [x + radius, y],
          [x, y - radius],
          [x, y + radius],
        ].every(([u, v]) => safe([u, v]))
      ) {
        c.at(x, y, 0, 1, 0.01)
        c.put(
          'g',
          0,
          0,
          -0.15,
          1.9 * radius,
          radius * 1.16,
          0.77 + rise * 0.66,
          i % 2 ? '4c7555' : '688852',
          r() * tau,
          2,
        )
      }
    }
    for (let k = 0; k < n; k++) {
      const a = tau * r(),
        l = r() ** 0.69 * span
      const u = x + l * cos(a),
        w = y + l * sin(a) * 0.83
      if (!safe([u, w]) || paths.some((p) => near(u, w, p, 0.48))) continue
      const h = 1.28 + 1.57 * r()
      crown(c, u, w, h, i + (k % 4), true)
    }
  }
  if (early) {
    // More detail at the second rewind's headland, always respecting
    // the banks, footpaths and sight line to the landing.
    for (let j = 0; j < 1990; j++) {
      const x = 517 + 115 * r(),
        y = 645 + 59 * r()
      if (!safe([x, y]) || paths.some((p) => near(x, y, p, 0.67))) continue
      if (j % 11 === 0) c.at(x, y, 0, 1, 0.1).put('t', 0, 0, 0.057, 1.14, 0.74, 0.66, '917e68', j)
      else crown(c, x, y, 0.51 + 1.88 * r(), j, j % 3 !== 0)
    }
    return
  }
  for (let i = 0; i < 2400; i++) {
    const x = 650 + 176 * r(),
      y = 39 + 92 * r()
    if (!safe([x, y]) || paths.some((p) => near(x, y, p, 0.77))) continue
    crown(c, x, y, 1.35 + r() * 1.18, i, i % 5 !== 0)
  }
}
export function blackgateIsland(c: Clay, poly: P[], streets: Streets) {
  if (!poly?.length) return
  const r = rng(708)
  const ring = poly.map(([x, y]): P => [682 + (x - 682) * 0.792, 1082 + (y - 1082) * 0.764])
  ring.push(ring[0])
  c.at(0, 0, 0, 1, -1)
  c.path(ring, -0.023, 1.17, 'b19b80')
  const approach: P[] = [
    [633, 1082],
    [670, 1082],
    [675, 1082],
  ]
  c.path(approach, -0.005, 1.83, 'a3957d')
  streets.add(ring, 1.17)
  streets.add(approach, 1.83)
  const line = (a: P, b: P) => {
    c.at(...a, Math.atan2(b[1] - a[1], b[0] - a[0]), 1, 0.1)
    c.box(dist(a, b) / 2, 0, 0.46, dist(a, b) + 0.2, 0.39, 0.97, '655955')
    c.rect(dist(a, b) / 2, 0, 0.946, dist(a, b) + 0.19, 0.51, 0.13, '878682')
    for (let k = 0; k < dist(a, b); k += 2.21) c.rect(k, 0, 0.56, 0.24, 0.68, 1.13, '766e68')
  }
  for (let i = 0; i < ring.length - 1; i++) {
    const [x, y] = ring[i]
    c.at(x, y, 0, 1, 0.01)
    c.cyl(0, 0, 1.32, 1.69, 2.64, slate)
    c.cyl(0, 0, 2.57, 2.21, 0.48, ivory)
    c.cyl(0, 0, 2.77, 1.89, 0.37, iron)
    c.ball(0, 0, 3.01, 0.33, 0.33, 0.33, lamp, 1)
  }
  for (const s of [-1, 1]) {
    line([659, 1082 + s * 1.21], [659, 1082 + s * 20])
    line([659, 1082 + s * 20], [708, 1082 + s * 20])
    line([708, 1082 + s * 20], [708, 1082])
    for (let j = -2; j <= 2; j++) {
      c.at(684 + j * 9, 1082 + s * 14, 0, 1, 0.01)
      const h = 1.03 + 0.37 * r()
      c.rect(0, 0, h * 0.5, 6.8, 3.63, h, j % 2 ? '816354' : '8c847c', 0, 27)
      c.put('h', 0, 0, h + 0.28, 7.03, 3.77, 0.59, j % 2 ? iron : slate)
      c.rect(0, 1.84, 0.157, 0.49, 0.056, 0.31, iron)
    }
    c.at(658.9, 1082 + s * 1.82, 0, 1, 0.1)
    c.box(0, 0, 0.92, 2, 1.64, 1.87, slate)
    c.rect(0, 0, 1.92, 1.69, 1.59, 0.32, lamp, 0, 1)
    c.box(0, 0, 2.14, 2.43, 1.95, 0.21, iron)
  }
  for (let i = 0; i < 3; i++) {
    c.at(698 + 2.49 * i, 1082, 0, 1, 0.1)
    c.box(0, 0, 0.095, 2.25, 13, 0.193, '8a7764')
    c.rect(0, 0, 0.2, 2, 11.6, 0.045, '978878')
  }
  for (let j = 0; j < 1450; j++) {
    const x = 614 + 132 * r(),
      y = 1029 + 103 * r()
    if (
      !inside([x, y], poly) ||
      (Math.abs(x - 682) < 28 && Math.abs(y - 1082) < 22) ||
      Math.abs(y - 1082) < 2.52 ||
      streets.strokes.slice(-9).some((p) => near(x, y, p, 0.52))
    )
      continue
    crown(c, x, y, 1.02 + 1.36 * r(), j, true)
  }
  c.at(624.2, 1082, 0, 1, 0.01)
  c.box(0, 0, -0.13, 21, 2.3, 0.52, '9d6c4f')
  for (const s of [-1, 1])
    for (let i = -9; i <= 10; i += 2) {
      c.cyl(i, 1.16 * s, -0.11, 0.23, 1.66, '735140')
      c.cyl(i, 1.16 * s, 0.738, 0.25, 0.14, ivory)
      if (i < 9) c.rod([i, 1.16 * s], [i + 2, 1.16 * s], 0.64, 0.043, 'bea68b')
    }
  c.box(-9, 0, 0.037, 2.27, 5, 0.3, '96634b')
  c.at(612, 1082, -0.066, 1, 0.01)
  c.ball(0, 0, ferryLevel + 0.18, 1.33, 4.86, 0.7, '643a38')
  c.box(0, 0, 0.108, 1.11, 4, 0.32, ivory)
  c.box(0, -0.58, 0.46, 0.96, 1.19, 0.59, slate)
  c.box(0, -0.58, 0.67, 0.991, 1.22, 0.22, lamp, 0, 1)
  c.box(0, -0.58, 0.86, 1.06, 1.32, 0.18, iron)
}
export function harborWorks(c: Clay, v: Id, coast: P[][], streets: Streets) {
  const r = rng(6818)
  // Pier roots follow the actual bank of each edition. Leave the main
  // shipping lanes and the bascule approach unobstructed.
  const docks = [
    [2, 282, 711, 3],
    [2, 710, 722, 5],
    [2, 763, 574, 4],
    [2, 327, 439, 4],
    [3, 754, 815, 4],
    [3, 263, 955, 5],
    [3, 736, 906, 5],
    [3, 639, 959, 4],
    [3, 404, 994, 4],
    [3, 532, 982, 3],
    [3, 302, 1047, 6],
    [3, 226, 888, 2],
    [1, 707, 268, 4],
    [1, 305, 330, 3],
    [3, 667, 961, 3],
    [3, 291, 801, 3],
  ]
  for (const [i, x, y, count] of docks) {
    const ring = coast[i]
    if (!ring?.length) continue
    const p: P = [x, y]
    let best = Infinity,
      angle = 0,
      u = 0,
      w = 0
    for (const [j, a] of ring.entries()) {
      const b = ring[(j + 1) % ring.length],
        l = dist(a, b)
      if (l < count * 3.33) continue
      const dx = (b[0] - a[0]) / l,
        dy = (b[1] - a[1]) / l
      const f = clamp((x - a[0]) * dx + (y - a[1]) * dy, count * 1.59, l - count * 1.59)
      const xx = a[0] + f * dx,
        yy = a[1] + f * dy,
        d = dist(p, [xx, yy])
      if (d >= best) continue
      best = d
      u = xx
      w = yy
      angle = Math.atan2(dy, dx)
      if (inside([u - dy, w + dx], ring)) angle += Math.PI
    }
    if (best > 54) continue
    c.at(u, w, angle, 1, 0.1)
    c.box(0, 0.43, 0.016, count * 3.36, 1.57, 0.42, 'b1906f')
    if (v === 'modern') {
      c.box(0, 0.08, -0.43, count * 3.38, 1.83, 0.95, '75716b')
      c.rect(0, 0.89, -0.08, count * 3.4, .11, .24, 'a59a86')
      for (let k = 0; k < count * 3; k++) {
        const x = k * 1.1 - (count * 3 - 1) * .55
        c.rect(x, .994, -.49, .065, .07, .63, '534d48')
      }
      for (const side of [-1, 1]) {
        const x = side * (count * 1.68 - .44)
        c.cyl(x, .54, .56, .16, 1.15, iron)
        c.ball(x, .54, 1.16, .29, .29, .32, lamp, 1)
      }
    }
    for (let j = 0; j < count; j++) {
      const pos = (j - (count - 1) * 0.5) * 3.28,
        len = (i === 2 && y > 638 ? 4 : 5.7) + r() * 4.67
      c.box(pos, 0.97 + len * 0.5, 0.018, 1.63, len, 0.39, '996848')
      if (j % 3 === 0) {
        c.rect(pos, len * 0.38, 0.56, 1.38, len * 0.56, 0.99, '996856', 0, 27)
        c.put('h', pos, len * 0.38, 1.26, 1.58, len * 0.58, 0.46, j % 2 ? '516f71' : iron)
      }
      for (const a of [-1, 1]) {
        c.cyl(pos + a * 0.679, len + 0.57, -0.035, 0.225, 1.43, '724835')
        c.cyl(pos + a * 0.679, len + 0.57, 0.676, 0.249, 0.151, ivory)
        c.rod([pos + a * 0.679, len + 0.57], [pos + a * 0.635, len - 1.55], 0.6, 0.043, ivory, 0.254)
      }
      if (j === 0 || j === count - 1) {
        c.cyl(pos, len + 0.76, 0.62, 0.085, 0.88, iron)
        c.ball(pos, len + 0.76, 1.076, 0.22, 0.22, 0.26, j ? mint : lamp, 1)
      }
      if (j % 2 === 1 && !old(v)) {
        for (let k = 0; k < 3; k++)
          c.box(
            pos + (k % 2) * 0.42 - 0.24,
            2.13 + k * 1.068,
            0.41,
            0.415,
            0.982,
            0.438,
            [wine, slate, 'c8a472'][k],
          )
      }
    }
  }
}

// Low garden walls, a carriage loop and the two gated yards make the two
// northern institutions legible long before the individual windows resolve.
export function estates(c: Clay, v: Id, streets: Streets) {
  for (const manor of [true, false]) {
    if (!manor && v === 'begins') continue
    const x = manor ? 735 : 348,
      y = manor ? 80 : 99,
      r = rng(manor ? 604 : 357)
    const lawn = manor ? '4c7150' : '607657',
      stone = manor ? '916f59' : '646060'
    const path = (q: P[], w: number) => {
      c.at(x, y, 0, 1, -1)
      c.path(q, 0.044, w, manor ? 'bda889' : '999080')
      streets.add(
        q.map(([a, b]): P => [x + a, y + b]),
        w,
      )
    }
    c.at(x, y, 0, 1, 0.1)
    c.rect(0, 0, 0.023, 44.92, 30.05, 0.054, lawn, 0, 2)
    for (const s of [-1, 1]) {
      c.box(s * 22.4, 0, 0.229, 0.38, 30.19, 0.495, stone)
      c.box(s * 11.86, 15, 0.253, 21.16, 0.38, 0.538, stone)
      c.box(s * 1.25, 15, 0.548, 0.536, 0.637, 1.13, stone)
      c.box(s * 1.25, 15, 1.1, 0.627, 0.677, 0.136, ivory)
      c.ball(s * 1.25, 15, 1.31, 0.274, 0.274, 0.313, lamp, 1)
    }
    c.box(0, -15, 0.23, 45.02, 0.38, 0.482, stone)
    path(
      [
        [0, 15],
        [0, 11.4],
      ],
      1.58,
    )
    path(loop(0, 8.9, 5.92, 2.71, 28), 1.26)
    path(
      [
        [0, 6.2],
        [0, 4.68],
      ],
      1.27,
    )
    path(
      [
        [-16.93, 9],
        [-5.77, 9],
      ],
      0.72,
    )
    path(
      [
        [5.77, 9],
        [17.31, 9],
      ],
      0.72,
    )
    path(
      [
        [-11.42, 9],
        [-11.42, -7],
        [10.42, -7],
        [10.42, 9],
      ],
      0.66,
    )
    c.at(x, y, 0, 1, 0.1)
    c.cyl(0, 8.95, 0.123, 2.99, 0.165, ivory)
    c.cyl(0, 8.95, 0.225, 2.7, 0.118, '49818e')
    c.cyl(0, 8.95, 0.463, 0.436, 0.591, stone)
    c.ball(0, 8.95, 0.81, 1.62, 1.62, 0.33, ivory)
    c.cyl(0, 8.95, 1.039, 0.299, 0.42, 'b69259')
    c.ball(0, 8.95, 1.27, 0.464, 0.464, 0.62, '77a79c')
    for (const s of [-1, 1]) {
      for (let j = -3; j <= 3; j++) {
        c.box(14.61 * s, j * 3, 0.4, 0.41, 3.04, 0.86, manor ? '405d3c' : stone)
        if (!manor) c.box(14.61 * s, j * 3, 0.95, 0.56, 0.68, 1.94, slate)
      }
      c.box(17.22 * s, 10.4, 0.45, 5.43, 0.49, 0.9, manor ? '406242' : slate)
      c.box(17.22 * s, -10.4, 0.45, 5.43, 0.49, 0.9, manor ? '406242' : slate)
      for (let j = 0; j < 4; j++) {
        const px = s * 17.37,
          py = -7.61 + j * 4.84
        if (manor) {
          c.rect(px, py, 0.091, 4.19, 4.03, 0.099, 'b4996e')
          for (const i of [-1, 1]) {
            c.box(px + i * 0.94, py, 0.224, 1.51, 3.43, 0.347, '3c5e40')
            for (let k = 0; k < 4; k++)
              c.ball(px + i * 0.94, py - 1.22 + 0.87 * k, 0.46, 0.77, 0.76, 0.49, k % 2 ? 'c06955' : 'c49072')
          }
        } else {
          c.rect(px, py, 0.054, 4.29, 4.1, 0.071, '8f8478')
          for (let k = 0; k < 6; k++) c.rect(px - 1.74 + k * 0.72, py - 2.03, 0.374, 0.051, 0.04, 0.62, iron)
          c.rod([px - 2, py - 2.03], [px + 2, py - 2.03], 0.68, 0.066, slate)
          if (j === 1 || j === 2) {
            c.rect(px, py, 1.362, 3.61, 3.37, 2.71, s === 1 ? '75645c' : '715355', 0, 24)
            c.put('h', px, py, 3.25, 3.85, 3.53, 1.19, '3c5a5f')
            c.cyl(px - 1, py, 3.44, 0.44, 1.23, brick)
          }
        }
      }
      c.box(4.1 * s, 13.43, 0.952, 3.37, 2.19, 1.91, stone)
      c.put('r', 4.1 * s, 13.43, 2.41, 3.66, 2.49, 1.17, manor ? '4c5e67' : '49746e')
      for (let j = -1; j <= 1; j++)
        c.box(4.1 * s + j * 0.84, 14.55, 1.03, 0.462, 0.113, 0.76, j ? lamp : iron, 0, j ? 1 : 0)
      if (!manor)
        for (let j = 0; j < 7; j++) c.rect(s * (0.231 + j * 0.145), 15, 0.43, 0.056, 0.095, 0.87, iron)
    }
    for (let j = 0; j < 250; j++) {
      const px = -21.57 + r() * 43.14,
        py = -14.33 + r() * 28.07
      if (py > -8.3 && Math.abs(px) < 19.9 && !(Math.abs(px) > 8 && py > 11)) continue
      if (Math.abs(px) > 13.7 && Math.abs(px) < 19.9 && py > -10.9 && py < 11) continue
      crown(c, x + px, y + py, 1.21 + 2.05 * r(), j, true)
    }
    for (const s of [-1, 1]) {
      for (let j = -3; j <= 3; j++) crown(c, x + 12.73 * s, y + j * 2.31, 1.43 + (j % 3) * 0.16, 8 + j, true)
      for (let j = 0; j < 3; j++) crown(c, x + (7.97 + j * 1.13) * s, y + 10.16, 1.27, j + (s === 1 ? 8 : 6))
    }
  }
}

// A local height datum lets an entire campus share the existing instancing,
// shadow and transition passes. Coordinates passed to put() are pre-scale.
function above(c: Clay, level: number): Clay {
  const deck: Clay = Object.create(c)
  deck.put = (...args: Parameters<Clay['put']>) => {
    args[3] += level / deck.scale
    c.put.call(deck, ...args)
  }
  return deck
}
const cliff = '505765',
  limestone = 'b3a18a'
export const terraces = { arkham: 4.2, manor: 4.4, blackgate: 5.2, lady: 3, lighthouse: 2.3 }
// Fractured slate faces follow the exact lip of each terrace. The highest
// stones stay below the grass line, with smaller fallen blocks at the tide.
function escarpment(c: Clay, rim: P[], h: number, seed: number, gap: (x: number, y: number) => boolean) {
  const r = rng(seed)
  for (let i = 1; i < rim.length; i++) {
    const [x, y] = rim[i - 1],
      [a, b] = rim[i]
    const length = dist(rim[i - 1], rim[i]),
      count = Math.ceil(length / (h * 0.46))
    const angle = Math.atan2(b - y, a - x)
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count,
        u = x + (a - x) * t,
        v = y + (b - y) * t
      if (gap(u, v)) continue
      const w = (length / count) * (1.21 + 0.44 * r()),
        d = h * (0.35 + 0.56 * r())
      const z = h * (0.54 + 0.42 * r())
      const paint = ['48505a', '636366', '595c64', '67665e', '4b5359'][Math.floor(5 * r())]
      c.box(u, v, z * 0.43 - 0.27, w, d, z * 1.08 + 0.56, paint, angle + 0.35 * r() - 0.18)
      c.put('t', u, v, z * 0.84 - 0.18, w * 1.36, d * 1.17, z * 0.42, paint, angle)
      for (const side of [-1, 1]) {
        const offset = side * d * (0.41 + 0.45 * r())
        c.put(
          't',
          u - sin(angle) * offset,
          v + cos(angle) * offset,
          -0.12,
          w * 1.65,
          d * 1.39,
          h * (0.24 + 0.82 * r()),
          r() > 0.5 ? '73716d' : cliff,
          angle + r(),
        )
      }
    }
  }
}
function grate(c: Clay, x: number, y: number, w: number) {
  c.box(x, y, 0.57, w, 0.58, 2.29, '292f39')
  c.box(x, y, 1.74, w + 0.41, 0.81, 0.33, '89847a')
  for (let j = -4; j <= 4; j++) c.rect(x + j * w * 0.108, y + 0.34, 0.62, 0.091, 0.13, 1.98, '737a7c')
  c.rect(x, y + 0.38, 0.86, w, 0.12, 0.13, slate)
}
export function harborEdges(c: Clay, coast: P[][]) {
  const r = rng(9261)
  for (const outline of coast.slice(1, 4)) {
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length]
      const span = dist(a, b)
      if (span < 1.8) continue
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
      const axis: P = [-sin(angle), cos(angle)]
      const halfway: P = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5]
      const inland = inside([halfway[0] + axis[0], halfway[1] + axis[1]], outline) ? 1 : -1
      const count = Math.ceil(span / 3)
      for (let k = 0; k < count; k++) {
        const f = (k + 0.42 + r() * 0.16) / count
        const setback = inland * (0.08 + r() * 0.25)
        c.at(a[0] + (b[0] - a[0]) * f + axis[0] * setback, a[1] + (b[1] - a[1]) * f + axis[1] * setback, angle)
        c.put('t', 0, 0, -0.33, span / count * (0.92 + r() * 0.38), 0.8 + r() * 0.88,
          0.79 + r() * 0.63, ['77736f', '64676d', '8f8274', '575d65'][Math.floor(r() * 4)], 0.12)
      }
    }
  }
}

export function oldBluffs(c: Clay) {
  // Below the north-bank promenade, clear of the elevated rail crossing.
  c.at(0, 0)
  for (const [u, v] of [
    [470, 498],
    [526, 544],
  ]) {
    const y = (x: number) => 793 - ((x - 468) * 24) / 76
    const ledge: P[] = [
      [u, y(u)],
      [u + 2, y(u) - 3],
      [v - 1, y(v) - 2],
      [v, y(v)],
    ]
    c.land(ledge, 0.94, '65615d', '927d66', 0.18)
    escarpment(c, ledge, 1.17, u, () => false)
    c.at(0, 0)
  }
}
function platform(c: Clay, x: number, y: number, w: number, d: number, h: number, tint: string) {
  const outline: P[] = [
    [-w * 0.8, -d],
    [w * 0.74, -d],
    [w, -d * 0.68],
    [w, d * 0.68],
    [w * 0.79, d],
    [-w * 0.8, d],
    [-w, d * 0.64],
    [-w, -d * 0.71],
  ]
  c.at(x, y, 0, 1, 0.1)
  c.land(outline, h - 0.24, cliff, '696864', 0.27)
  c.land(
    outline.map(([u, v]) => [u * 0.98, v * 0.98]),
    h,
    tint,
    '8a806c',
    0.14,
  )
  const prison = h === terraces.blackgate,
    asylum = h === terraces.arkham,
    estate = h === terraces.manor
  escarpment(
    c,
    [...outline, outline[0]],
    h,
    x,
    (u, v) =>
      (prison && u < 0 && Math.abs(v) < 2.3) ||
      (asylum && v > 0 && Math.abs(u) < 1.8) ||
      (estate && ((u < 0 && Math.abs(v - 3) < 2.1) || (v > 10 && Math.abs(u - 7.7) < 2.25))) ||
      ((prison || asylum) && v > 0 && Math.abs(u + w * 0.45) < 2.1),
  )
  if (prison || asylum) grate(c, -w * 0.45, d + 0.23, 3.49)
  return above(c, h).at(x, y, 0, 1, 0.1)
}
function watchtower(c: Clay, x: number, y: number, h: number) {
  c.box(x, y, h / 2, 1.56, 1.56, h, '646a71')
  c.box(x, y, h - 0.65, 2.34, 2.34, 0.31, iron)
  c.box(x, y, h, 2.03, 2.03, 1.04, 'eaa855', 0, 1)
  for (const u of [-1, 1])
    for (const v of [-1, 1]) c.rect(x + u * 0.97, y + v * 0.97, h, 0.15, 0.15, 1.2, iron)
  c.box(x, y, h + 0.64, 2.44, 2.44, 0.26, slate)
  c.put('h', x, y, h + 1.07, 2.46, 2.46, 0.68, iron)
  c.ball(x, y, h + 1.5, 0.3, 0.3, 0.31, 'ff4c37', 1)
}
function cemetery(c: Clay, x: number, y: number, mausoleum: boolean) {
  c.box(x, y, 0.11, 6.8, 5.2, 0.26, '56634b')
  for (const s of [-1, 1]) {
    c.box(x + s * 3.4, y, 0.39, 0.21, 5.4, 0.78, cliff)
    c.box(x + 2 * s, y + 2.6, 0.38, 2.85, 0.23, 0.76, cliff)
    c.cyl(x + s * 0.66, y + 2.6, 0.64, 0.24, 1.3, iron)
  }
  c.box(x, y - 2.6, 0.37, 7, 0.23, 0.74, cliff)
  for (let j = -2; j <= 2; j++) c.rect(x + j * 0.21, y + 2.6, 0.5, 0.063, 0.07, 1, iron)
  c.rect(x, y + 2.6, 0.85, 1.35, 0.09, 0.08, iron)
  for (let i = -2; i <= 2; i++)
    for (let j = -1; j <= 1; j++) {
      if (!i || (mausoleum && Math.abs(i) < 2 && j <= 0)) continue
      const u = x + 1.25 * i,
        v = y + j * 1.35
      c.box(u, v, 0.54, 0.49, 0.23, 0.66, 'a09d92', j * 0.17)
      c.ball(u, v, 0.85, 0.49, 0.23, 0.39, 'a09d92')
    }
  if (mausoleum) {
    c.box(x, y - 1, 1.38, 3.4, 2.46, 2.41, limestone)
    c.put('r', x, y - 1, 3.11, 3.73, 2.89, 1.24, slate)
    c.box(x, y + 0.24, 1.19, 1.19, 0.18, 1.96, iron)
    for (const s of [-1, 1]) c.cyl(x + s * 1.31, y + 0.35, 1.35, 0.25, 2.35, ivory)
  }
}
function landing(c: Clay, x: number, y: number, h: number, a: number, length: number) {
  c.at(x, y, a, 1, 0.1)
  for (let j = 0; j < 24; j++) {
    const z = h * (1 - (j + 0.5) / 24)
    c.rect(0, ((j + 0.5) * length) / 24, z / 2 - 0.31, 2.21, length / 24 + 0.04, z + 0.89, '86786b')
  }
  c.box(0, length + 1.4, -0.12, 6.1, 3, 0.58, 'a07552')
  for (const s of [-1, 1]) {
    c.rod([s, 0], [s, length], h + 0.67, 0.12, ivory, 0.7)
    for (let j = 0; j <= 6; j++) c.cyl(s, (j * length) / 6, h * (1 - j / 6) + 0.35, 0.11, 0.77, iron)
    c.cyl(2.55 * s, length + 2.47, 0.26, 0.24, 1.98, iron)
    c.ball(2.55 * s, length + 2.47, 1.31, 0.43, 0.43, 0.46, lamp, 1)
  }
  c.ball(0, length + 4.47, -0.24, 4.38, 1.93, 0.91, wine)
  c.box(0, length + 4.47, 0.19, 3.55, 1.51, 0.35, ivory)
  c.box(0.32, length + 4.47, 0.57, 1.6, 1.26, 0.62, slate)
  c.box(0.32, length + 4.47, 0.76, 1.68, 1.33, 0.26, lamp, 0, 1)
  c.box(0.32, length + 4.47, 0.94, 1.82, 1.46, 0.18, iron)
}
function arkham(c: Clay, x: number, y: number) {
  const deck = platform(c, x, y, 18, 12, terraces.arkham, '59694f')
  deck.rect(0, 0, 0.033, 30, 18, 0.07, '807568')
  deck.path(
    [
      [0, -10],
      [0, 12],
    ],
    0.055,
    2.3,
    'b49e81',
  )
  deck.path(
    [
      [-16, 0],
      [16, 0],
    ],
    0.063,
    1.45,
    'ad9575',
  )
  for (const s of [-1, 1]) {
    deck.box(s * 16.45, 0, 0.87, 0.48, 17, 1.78, cliff)
    deck.box(s * 9, 10, 0.84, 13.17, 0.39, 1.68, cliff)
    deck.box(s * 15.92, 9.11, 0.84, 0.44, 2.46, 1.68, cliff, -s * 0.49)
    if (s === 1) deck.box(0, -9.8, 0.74, 30.9, 0.41, 1.49, cliff)
    for (const t of [-1, 1]) watchtower(deck, s * 15.7, t * 8.8, 4.05)
  }
  estateHouse(deck.at(x, y - 0.6, 0, 0.159), true)
  campusBlock(deck.at(x, y - 7.1, 0, 0.103), 'intensive')
  campusBlock(deck.at(x - 11, y - 2.7, 0, 0.122), 'medical')
  campusBlock(deck.at(x + 11, y - 4.6, 0, 0.119), 'prison')
  gardenGlasshouse(deck.at(x + 10.6, y + 5.32, 0, 0.123))
  campusBlock(deck.at(x, y + 10, 0, 0.157), 'gate')
  deck.at(x, y)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      deck.box(5.6 * s, 4 + j, 0.21, 0.66, 0.96, 0.46, '526944')
      deck.put('k', 5.6 * s, 4 + j, 0.97, 0.81, 0.81, 1.65, '366451')
    }
  }
  deck.rect(-11, 0.7, 0.1, 5.7, 1.45, 0.2, 'aea08a')
  deck.rect(-11, 0.55, 0.51, 1.8, 0.77, 0.91, ivory)
  deck.box(-11, 0.55, 1, 0.41, 0.47, 0.23, 'ff5343', 0, 1)
  for (const s of [-1, 1]) {
    deck.box(11 + s * 3.9, -0.1, 0.66, 0.22, 3.55, 1.32, slate)
    deck.cyl(11 + s * 3.9, 1.6, 1.5, 0.13, 3, iron)
    deck.box(11 + s * 3.9, 1.6, 3.1, 0.63, 0.33, 0.36, lamp, 0, 1)
    deck.box(s * 2.6, -9.2, 1.4, 1.2, 1.1, 2.8, cliff)
    deck.cyl(s * 2.6, -9.2, 3.07, 0.7, 0.72, slate)
  }
  deck.box(11, 1.6, 0.62, 8, 0.26, 1.24, cliff)
  cemetery(deck, -10.4, 5.87, false)
  deck.cyl(0, 6, 0.23, 3.74, 0.48, limestone)
  deck.cyl(0, 6, 0.5, 3.35, 0.15, '57a7aa')
  deck.cyl(0, 6, 0.87, 0.87, 0.74, ivory)
  deck.put('k', 0, 6, 1.77, 0.79, 0.79, 1.21, mint)
  deck.ball(0, 6, 2.36, 0.47, 0.47, 0.55, mint)
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8
    deck.rod([0, 6], [1.28 * cos(a), 6 + 1.28 * sin(a)], 1.29, 0.062, '99d4d5', 0.56)
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 5; j++) crown(deck, x + s * 3.8, y + 3.9 + j * 1.18, 1.6 + (j % 3) * 0.51, j, true)
  landing(c, x, y + 11.75, terraces.arkham, 0, 5.8)
}
function prison(c: Clay, x: number, y: number) {
  const deck = platform(c, x, y, 33, 24, terraces.blackgate, '7b7870')
  deck.rect(0, 0, 0.06, 53, 36, 0.13, '968b76')
  deck.path(
    [
      [-33, 0],
      [17, 0],
    ],
    0.115,
    3.5,
    '665f5b',
  )
  for (const s of [-1, 1]) {
    deck.box(0, 18 * s, 1.81, 53, 0.86, 3.62, '827e76')
    deck.box(0, 18 * s, 3.69, 53, 1.06, 0.21, iron)
    deck.box(0, 18.03 * s, .72, 53.5, 1.21, 1.44, '67605a')
    deck.box(0, 18.01 * s, 2.8, 53.5, 1.1, .29, '9a8e7d')
    for (let j = -12; j <= 12; j++) {
      deck.box(j * 2, 18 * s, 3.88, 1.27, 1.06, .67, '8b8375')
      if (j % 3 === 0) {
        deck.box(j * 2, 18.54 * s, 1.59, .61, .38, 3.17, '746d61')
        deck.ball(j * 2, 18.8 * s, 2.82, .3, .25, .32, 'daa463', 1)
      }
    }
    deck.box(-26, 10 * s, 1.81, 0.86, 16, 3.62, '827e76')
    for (const t of [-1, 1]) watchtower(deck, 26 * s, 18 * t, 6.7)
    for (let j = 0; j < 3; j++) {
      const u = -19 + j * 9
      deck.rect(u, 9.4 * s, 3.5, 6.65, 12, 7, '878987', 0, 23)
      for (let f = 0; f < 3; f++) {
        deck.box(u, 9.4 * s, 2.34 + f * 2.36, 6.95, 12.33, 0.28, 'bfb7a9')
        for (let k = -3; k <= 3; k++)
          deck.rect(u + k * 0.79, 9.4 * s + 6, 1.42 + f * 2.36, 0.45, 0.15, 1.21, iron)
      }
      deck.box(u, 9.4 * s, 7.67, 3.4, 8, 1.27, slate)
      for (let k = -2; k <= 2; k++) deck.rect(u, 9.4 * s + k * 1.36, 8.34, 3.65, 0.36, 0.21, iron)
      if (j < 2) deck.rect(u + 4.5, 9 * s, 4.71, 3, 2.45, 1.84, slate, 0, 23)
    }
    deck.box(-26, 3.27 * s, 2.64, 3.43, 3.41, 5.3, slate)
    deck.box(-26, 3.27 * s, 5.31, 3.76, 3.84, 0.42, iron)
    deck.box(-26, 3.27 * s, 4.29, 3.55, 3.61, 0.62, lamp, 0, 1)
    deck.rect(-26, 1.7 * s, 1.5, 1.37, 0.39, 3, iron)
  }
  deck.box(26, 0, 1.8, 0.84, 36, 3.6, '827e76')
  deck.box(-26, 0, 4.6, 3.13, 6.4, 1.4, iron)
  for (let i = -4; i <= 4; i++) deck.cyl(-26, 0.38 * i, 2, 0.13, 4, iron)
  deck.rect(-10, 0, 4.64, 2.2, 7.3, 1.82, slate, 0, 23)
  deck.rect(6, 0, 5.2, 6.8, 6.8, 10.4, '706e67', 0, 23)
  deck.box(6, 0, 10.11, 7.45, 7.45, 1.1, iron)
  deck.box(6, 0, 10.83, 6.78, 6.78, 0.54, lamp, 0, 1)
  deck.box(6, 0, 11.6, 7.17, 7.17, 1.09, slate)
  sign(deck, 'BLACKGATE', 6, 3.44, 8.1, 0.28, lamp)
  deck.rect(15, 10, 0.21, 16.3, 11, 0.23, '75695e')
  for (const s of [-1, 1]) {
    deck.box(15, 10 + s * 5.6, 0.95, 16.5, 0.23, 1.89, slate)
    deck.box(15 + s * 8.2, 10, 0.95, 0.23, 11.4, 1.89, slate)
    for (const t of [-1, 1]) {
      deck.cyl(15 + s * 8, 10 + t * 5.4, 2.71, 0.18, 5.4, iron)
      deck.box(15 + s * 8, 10 + t * 5.4, 5.48, 1.07, 0.57, 0.56, lamp, 0, 1)
    }
    for (let j = 0; j < 4; j++) deck.box(14 + s * 5, 7 + j * 1.5, 0.56, 2, 0.63, 0.49, 'ac947b')
  }
  deck.rect(11, -10, 2.12, 11, 10, 4.25, brick, 0, 27)
  deck.put('r', 11, -10, 5.12, 11.3, 10.3, 2, iron)
  for (const s of [-1, 1]) {
    deck.cyl(11 + 3 * s, -12, 4.37, 1.58, 8.74, brick)
    deck.cyl(11 + 3 * s, -12, 8.32, 1.71, 0.58, ivory)
    deck.rect(20 + s * 1.2, -12, 2.46, 0.31, 2.39, 4.92, iron)
  }
  deck.cyl(20, -12, 5.9, 4, 3.1, '81949a')
  deck.put('k', 20, -12, 8, 4.36, 4.36, 1.26, iron)
  deck.rect(20, -5, 1.62, 6, 5.2, 3.23, '829290', 0, 27)
  deck.put('r', 20, -5, 3.83, 6.2, 5.35, 1.4, slate)
  landing(c, x - 32.8, y, terraces.blackgate, Math.PI / 2, 13.5)
  c.at(x, y)
  for (let j = 0; j < 110; j++) {
    const a = j * 2.4
    const u = 37 * Math.sign(cos(a)) * Math.sqrt(Math.abs(cos(a))),
      v = 27 * Math.sign(sin(a)) * Math.sqrt(Math.abs(sin(a)))
    if (Math.abs(v) < 4 && u < 0) continue
    c.put('t', u, v, -0.17, 6 + 2 * cos(j), 6 + 2 * sin(j), 3 + 2 * sin(j * 2), '646767', a)
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 16; i++)
      c.at(x - 39 - i, y + (j ? 1 : -1) * (8 + 0.23 * i)).put('t', 0, 0, -0.32, 2.35, 2, 2.35, cliff, i)
}
function bristol(c: Clay, x: number, y: number) {
  const deck = platform(c, x, y, 19, 13, terraces.manor, '537348')
  estateHouse(deck.at(x, y - 2, 0, 0.224))
  gardenGlasshouse(deck.at(x + 11.75, y - 2, 0, 0.101), true)
  deck.at(x, y)
  deck.path(loop(0, 6.24, 4.36, 2.11), 0.045, 1.02, 'ceaf80')
  deck.path(
    [
      [0, 4.2],
      [0, 2],
    ],
    0.05,
    1.15,
    'd2b58a',
  )
  deck.path(
    curve([
      [-18.65, 3],
      [-13.6, 1.4],
      [-10, 2],
      [-8, 6],
      [-4, 6],
    ]),
    0.05,
    1.3,
    'c4a87f',
  )
  deck.path(
    [
      [4, 6.2],
      [12.4, 6.2],
      [12.4, 0],
    ],
    0.05,
    0.88,
    'c4a87f',
  )
  deck.cyl(0, 6.25, 0.24, 2.18, 0.52, limestone)
  deck.cyl(0, 6.25, 0.55, 1.93, 0.17, '48888a')
  deck.cyl(0, 6.25, 0.93, 0.32, 0.84, ivory)
  deck.ball(0, 6.25, 1.41, 1.28, 1.28, 0.36, '86b6ad')
  cemetery(deck, -12.26, -4.58, true)
  for (const s of [-1, 1]) {
    deck.box(-18, 3 + s * 1.41, 1.15, 0.72, 0.72, 2.36, limestone)
    deck.ball(-18, 3 + s * 1.41, 2.45, 0.46, 0.46, 0.53, lamp, 1)
    deck.box(-10, 9 + s * 2.3, 0.46, 10, 0.32, 0.92, limestone)
    deck.box(-10 + s * 4.87, 9, 0.46, 0.33, 4.61, 0.92, limestone)
    for (let i = 0; i < 4; i++) {
      deck.box(-10 + s * (1 + i), 9 + (i % 2 ? 0.52 : -0.52), 0.55, 0.5, 2.66, 1.1, '315d42')
      deck.ball(-10 + s * (1 + i), 9 + (i % 2 ? -0.89 : 0.89), 0.87, 0.76, 0.76, 0.91, '739547')
    }
    for (let j = 0; j < 5; j++) deck.cyl(-18, 3 + s * (1.19 - 0.22 * j), 0.67, 0.091, 1.4, iron)
    deck.box(-18, 3 + s * 0.72, 1.11, 0.14, 1.23, 0.09, iron)
  }
  for (let j = 0; j < 44; j++) {
    const a = j * 1.74
    const u = 16.6 * cos(a),
      v = 10 * sin(a)
    if ((v > 6 && u < 0) || (v > 5 && u > 6 && u < 15) || (v > 0 && u < -14) || (u > 15 && v < 3)) continue
    crown(deck, x + u, y + v, 1.61 + (j % 7) * 0.39, j, true)
  }
  deck.at(x, y)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const u = side * (1.24 + j * 0.64)
      deck.box(u, 10.25, 0.26, 0.65, 1.41, 0.49, '365a3e')
      deck.ball(u, 10.25, 0.53, 0.58, 0.81, 0.39, j % 2 ? 'bd6261' : 'd5a369')
      deck.put('k', side * (7 + j * 0.82), 5.21, 0.74, 0.76, 0.76, 1.51, '375c3c')
    }
  }
  for (let j = 0; j < 8; j++)
    deck.put('t', 9.1 + j * 0.83, 8.07 + 1.75 * sin(0.9 + j * 0.65), 0.17, 0.81, 0.65, 0.61, '818078')
  // A stone-lined stream ends in the rock arch below the east lawn.
  deck.path(
    curve([
      [12.6, 8.3],
      [10.2, 9],
      [7.7, 11],
      [7.7, 13.2],
    ]),
    0.042,
    1.5,
    '65adb4',
    8,
  )
  deck.ball(12.8, 8.18, 0.071, 5.8, 3.27, 0.26, '529396')
  c.at(x, y)
  c.box(7.7, 13.14, 1.19, 3.6, 0.59, 3.24, '202c3a')
  for (const s of [-1, 1]) c.box(7.7 + s * 1.85, 13.3, 1.55, 0.76, 1.23, 3.87, cliff)
  for (let j = -3; j <= 3; j++)
    c.rod([7.7 + j * 0.26, 12.8], [7.7 + j * 0.33, 14.45], 4.57, 0.39, j % 2 ? '95d3d6' : '64b6c3', -0.43, 8)
  for (let i = 0; i < 24; i++) {
    const f = (i + 0.5) / 24
    c.at(x - 18 - 6.4 * f, y + 3 - 6.6 * f, 0.8).box(
      0,
      0,
      2.23 * (1 - f),
      0.62,
      1.73,
      4.5 * (1 - f) + 0.2,
      'ae916f',
    )
  }
}
function marsh(c: Clay, x: number, y: number) {
  const r = rng(738)
  c.at(x, y)
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4
    c.ball(9 * cos(a), 7 * sin(a), 0, 12 + r() * 4, 9, 0.34, j % 3 ? '3d6864' : '566c54')
  }
  for (let j = 0; j < 35; j++) {
    const a = j * 2.4,
      u = (7 + r() * 7) * cos(a),
      v = (6 + r() * 5) * sin(a),
      h = 1.28 + 2 * r()
    c.rod([u, v], [u + 0.4, v], 0, 0.22, '5f493d', h * 0.7)
    c.rod([u + 0.4, v], [u - 0.1, v + 0.39], h * 0.7, 0.16, '584339', h)
    for (const s of [-1, 1])
      c.rod([u + 0.34, v], [u + 0.34 + s * r(), v - 0.3], h * 0.53, 0.12, '4f403b', h * 0.91)
    c.put('g', u, v, 0.23, 1.74, 0.91, 0.59, '78824b', a)
  }
  c.box(0, 0, 0.39, 5.5, 4.5, 0.56, '6a533e')
  c.box(0, 0, 1.96, 4.36, 3.66, 2.77, '876249')
  c.put('r', 0, 0, 3.88, 4.96, 4.3, 1.48, slate)
  c.box(-1, 1.84, 1.56, 0.87, 0.11, 2, iron)
  c.box(1, 1.84, 2, 0.83, 0.13, 0.75, lamp, 0, 1)
  for (let j = 0; j < 17; j++) c.rect(0, 2.35 + j * 0.33, 0.42, 1.44, 0.31, 0.3, '976f50', 0.07 * sin(j))
}
function harborPoint(c: Clay, x: number, y: number, lady: boolean) {
  const h = lady ? terraces.lady : terraces.lighthouse
  const deck = platform(c, x, y, lady ? 8 : 6, lady ? 7 : 5, h, '757468')
  if (lady) {
    const patina = '509888'
    for (let j = 0; j < 4; j++) deck.box(0, 0, j + 0.5, 10 - j, 9 - j, 1.1, j % 2 ? limestone : '96816e')
    deck.cyl(0, 0, 5, 6.75, 2.4, ivory)
    deck.put('k', 0, 0, 11.35, 6.5, 5.3, 10.74, patina)
    deck.ball(0, 0, 14.4, 3.71, 2.79, 5.7, patina)
    for (let j = -3; j <= 3; j++)
      deck.rod([j * 0.75, 2.48 - 0.15 * j * j], [j * 0.37, 0.98], 6.11, 0.45, '428274', 14.71)
    deck.cyl(0, 0, 17.15, 0.93, 1.82, patina)
    deck.ball(0, 0, 18.17, 2.4, 2.29, 2.97, '69ac94')
    deck.cyl(0, 0, 19, 2.86, 0.5, patina)
    deck.rod([-1, 0], [-2.63, 0], 15.7, 1.43, patina, 17.12)
    deck.rod([-2.63, 0], [-3.62, 0], 17.12, 1.03, patina, 20.37)
    deck.cyl(-3.62, 0, 20.93, 0.61, 2.1, '94714b')
    deck.cyl(-3.62, 0, 21.65, 1.69, 0.71, gold)
    deck.ball(-3.62, 0, 22.8, 1.39, 1.39, 2.22, lamp, 1)
    deck.rod([1, 0], [2.6, 0.6], 15.7, 1.24, patina, 14.6)
    deck.rod([2.6, 0.6], [4.3, 1], 14.6, 0.89, patina, 15.4)
    deck.rod([2.43, 1], [6.17, 1], 15.35, 0.15, gold)
    for (const s of [-1, 1]) {
      const u = 4.3 + 1.82 * s
      for (const k of [-1, 1]) deck.rod([u, 1], [u + k * 0.72, 1], 15.35, 0.064, gold, 13.4)
      deck.ball(u, 1, 13.4, 1.64, 1.64, 0.48, gold)
    }
  } else {
    for (let j = 0; j < 6; j++) deck.cyl(0, 0, 1.1 + j * 2.15, 4.88 - 0.36 * j, 2.22, j % 2 ? wine : ivory)
    deck.cyl(0, 0, 13.12, 4.51, 0.58, iron)
    deck.cyl(0, 0, 14.43, 2.85, 2.19, lamp, 1)
    for (let j = 0; j < 8; j++)
      deck.cyl(1.49 * cos((j * tau) / 8), 1.49 * sin((j * tau) / 8), 14.47, 0.13, 2.25, iron)
    deck.put('k', 0, 0, 16.39, 4.16, 4.16, 1.87, slate)
    deck.box(-3.3, 0, 1.14, 3.7, 4, 2.38, 'af7b59')
    deck.put('r', -3.3, 0, 3, 4, 4.2, 1.44, iron)
    deck.box(-3.3, 2, 1.2, 1.13, 0.21, 1.1, lamp, 0, 1)
  }
}
export function modernGround(c: Clay, p: Place) {
  const { x, y, id } = p
  if (id === 'arkham') arkham(c, x, y)
  else if (id === 'manor') bristol(c, x, y)
  else if (id === 'blackgate') prison(c, x, y)
  else if (id === 'swamp') marsh(c, x, y)
  else if (id === 'lady' || id === 'lighthouse') harborPoint(c, x, y, id === 'lady')
  else return id === 'offer'
  return true
}
