import type { Point } from './data.ts'

export type Circuit = {
  id: string
  points: Point[]
  marks: number[]
  length: number
  cross: number
  count: number
  headway: number
  phase: number
}
const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

// Ease round the corners without bowing out past the curb on long straights.
function circuit(id: string, path: Point[], count: number, phase: number): Circuit {
  const points: Point[] = [],
    marks = [0]
  for (const [i, p] of path.entries()) {
    const trim = (q: Point) => mix(p, q, Math.min(0.39, 1.36 / gap(p, q)))
    const a = trim(path.at(i - 1)!),
      b = trim(path[(i + 1) % path.length])
    for (let j = 0; j <= 6; j++) {
      const t = j / 6
      points.push(mix(mix(a, p, t), mix(p, b, t), t))
    }
  }
  points.push(points[0])
  for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + gap(points[i - 1], points[i]))
  const length = marks.at(-1)!
  return {
    id,
    points,
    marks,
    length,
    count,
    phase,
    cross: (marks[6] + marks[7]) / 2,
    headway: Math.max(7, length / count / 0.96),
  }
}
export const circuits = [
  circuit(
    'Central Quay',
    [
      [478, 596.47],
      [504, 596.47],
      [504, 602.27],
      [478, 602.27],
    ],
    10,
    0,
  ),
  circuit(
    'Harbor Drive',
    [
      [469.25, 598.12],
      [459.65, 598.12],
      [427, 635.98],
      [428.2, 637.15],
      [432.1, 634.1],
      [460, 632.7],
      [470, 633.12],
      [470, 599.2],
    ],
    17,
    3,
  ),
  circuit(
    'Park Row',
    [
      [485, 637.59],
      [495.1, 637.59],
      [495.1, 649.42],
      [479, 649.42],
      [479, 639.12],
      [483.36, 639.12],
    ],
    8,
    5,
  ),
  circuit(
    'East Market',
    [
      [508, 647.22],
      [521.4, 647.22],
      [521.4, 634.43],
      [508, 634.43],
    ],
    7,
    1,
  ),
  circuit(
    'Diamond District',
    [
      [465, 570],
      [485.5, 570],
      [485.5, 554],
      [465, 554],
    ],
    8,
    4,
  ),
  circuit(
    'West End',
    [
      [433, 596],
      [450.5, 596],
      [450.5, 579],
      [433, 579],
    ],
    9,
    6,
  ),
  circuit(
    'Museum Mile',
    [
      [381, 526],
      [456, 526],
      [456, 513.5],
      [381, 513.5],
    ],
    15,
    1,
  ),
  circuit(
    'University Crescent',
    [
      [372, 577],
      [415, 577],
      [415, 555],
      [372, 555],
    ],
    11,
    5,
  ),
  circuit(
    'Foundry Road',
    [
      [376, 651],
      [424, 645.4],
      [424, 637],
      [376, 637],
    ],
    11,
    2,
  ),
  circuit(
    'Arkham Heights',
    [
      [576, 572],
      [625, 562],
      [620, 534],
      [579, 547],
    ],
    7,
    4,
  ),
]

export function along(r: Circuit, d: number, offset = 0): [number, number, number] {
  d = ((d % r.length) + r.length) % r.length
  let lo = 0,
    hi = r.points.length - 1
  while (hi - lo > 1) {
    const j = (lo + hi) >> 1
    if (r.marks[j] > d) hi = j
    else lo = j
  }
  const a = r.points[lo],
    b = r.points[hi]
  const [x, y] = mix(a, b, (d - r.marks[lo]) / (r.marks[hi] - r.marks[lo]))
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
  return [x - Math.sin(angle) * offset, y + Math.cos(angle) * offset, angle]
}

type Lot = { center: Point; footprint: Point; yaw: number }
export function nearRoad(o: Lot, lane: Circuit, radius: number) {
  const [x, y] = o.center,
    [w, h] = o.footprint
  const c = Math.cos(o.yaw),
    s = Math.sin(o.yaw)
  for (let i = 1; i < lane.points.length; i++) {
    const [a, b] = lane.points[i - 1],
      [u, v] = lane.points[i]
    const dx = u - a,
      dy = v - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
    const X = a + dx * t - x,
      Y = b + dy * t - y
    if (Math.abs(X * c + Y * s) < w / 2 + radius && Math.abs(Y * c - X * s) < h / 2 + radius) return true
  }
  return false
}
export function roadHeight(x: number, y: number) {
  if (x > 535 && y < 590) return 2.425
  if (Math.abs(x - 470) < 1.62 && y > 600 && y < 632)
    return Math.max(0.586, 1.334 - Math.max(0, 603.75 - y, y - 628.53) * 0.255)
  const u = (x - 457) * 0.757 + (y - 601.2) * 0.653
  const v = -(x - 457) * 0.653 + (y - 601.2) * 0.757
  if (Math.abs(u) < 2.6 && v > -3 && v < 44.4) return Math.max(0.586, 1.661 - Math.max(0, -v, v - 41.34) * 0.42)
  return 0.586
}
export function crossings(r: Circuit, t: number) {
  const elapsed = (((t + r.phase) % r.headway) + r.headway) % r.headway
  return { elapsed, walk: elapsed < 2.35 }
}
// Each arrival has its own dwell. Ease from rest and brake for the stop
// line again after a complete lap, leaving the following vehicles in motion.
export function traffic(r: Circuit, i: number, t: number) {
  const cycle = r.headway * r.count
  const u = (((t + r.phase + i * r.headway) % cycle) + cycle) % cycle
  const sec = Math.max(0, u - 2.5),
    total = cycle - 2.5
  const ramp = 0.85
  const rampDist = (v: number) => (v * v) / (2 * ramp)
  const travel =
    sec < ramp ? rampDist(sec) : sec > total - ramp ? total - ramp - rampDist(total - sec) : sec - ramp / 2
  const d = (r.length + r.cross - 1.13 + (r.length * travel) / (total - ramp)) % r.length
  return { d, brake: u < 2.5 || u > cycle - ramp ? 1 : 0 }
}
