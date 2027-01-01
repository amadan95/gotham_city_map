import { Route } from './models.ts'
import { clamp, ease, dist, type P } from './clay.ts'
export interface Leg {
  from: number
  to: number
  duration: number
  wait: number
}
// Each run accelerates over a short ramp, cruises, then stops at its next platform.
export function trip(t: number, legs: Leg[]) {
  const duration = legs.reduce((s, l) => s + l.duration + l.wait, 0)
  let u = ((t % duration) + duration) % duration
  for (let l of legs) {
    if (u <= l.duration + l.wait) {
      let f = clamp(u / l.duration),
        q = Math.min(0.22, 1.1 / l.duration)
      let k = f < q ? (f * f) / (2 * q) : f > 1 - q ? 1 - q - (1 - f) ** 2 / (2 * q) : f - q / 2
      const dwell = u - l.duration
      return {
        d: l.from + ((l.to - l.from) * k) / (1 - q),
        door: ease(dwell / 0.24) * ease((l.wait - dwell) / 0.24),
        speed: Math.min(1, f / q, (1 - f) / q),
      }
    }
    u -= l.duration + l.wait
  }
  return { d: 0, door: 0, speed: 0 }
}
// Each line has a closed, one-way alignment. All departures use the
// same distance clock with a fixed headway and a constant physical length.
export const trainScale = 0.123
export const railHeights = [3.6, 1.65, 5.55]
export function trainSchedule(route: Route, i: number) {
  const end = (route.ds.length - 1) / 12
  const stops = [
    [0, 3, 5, 8, 11, 14, end],
    [0, 5, 10, 13, 16, end],
    [0, 6, 9, end],
  ][i]
  return stops.slice(1).map((index, k) => {
    const from = route.ds[stops[k] * 12],
      to = route.ds[index * 12]
    return { from, to, duration: (to - from) / (i === 2 ? 15.4 : 15.1), wait: 1.8 }
  })
}
export function railService(route: Route, i: number, t: number) {
  const legs = trainSchedule(route, i)
  const duration = legs.reduce((v, l) => v + l.duration + l.wait, 0)
  const count = i === 2 ? 1 : Math.round(duration / 10.8)
  return Array.from({ length: count }, (_, k) =>
    trip(t + [0.9, 4.7, -7.53][i] + (k * duration) / count, legs),
  )
}

type Edge = { from: P; to: P; reverse: number; next: number }
export type Lane = { route: Route; height: number; legs: Leg[]; edges: number[]; bridge?: Route }
export function laneHeight(lane: Lane, x: number, y: number) {
  if (!lane.bridge) return lane.height
  const ends = lane.bridge.pts
  const d = Math.min(dist([x, y], ends[0]), dist([x, y], ends.at(-1)!))
  return 0.11 + (lane.height - 0.11) * clamp(d / 12)
}
const cross = (a: P, b: P) => a[0] * b[1] - a[1] * b[0]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
// Cut each centerline at its junctions. Pair directed edges clockwise at each
// vertex to form repeatable circuits. A dead end becomes a turnaround.
export function connect(roads: Route[], deckCount: number) {
  const lanes: Lane[] = [],
    edges: Edge[] = [],
    nodes = new Map<string, number[]>()
  const key = (p: P) => p.map((x) => x.toFixed(3)).join(',')
  function circuit(path: P[], ids: number[], height: number) {
    const route = new Route(path, true),
      legs: Leg[] = []
    for (let i = 1; i < path.length; i++) {
      const from = route.ds[(i - 1) * 12],
        to = route.ds[i * 12]
      if (i % 2 === 1 || i === path.length - 1)
        legs.push({
          from: legs.at(-1)?.to ?? 0,
          to,
          duration: (to - (legs.at(-1)?.to ?? 0)) / 3.46,
          wait: i % 3 === 0 ? 0.74 : 0.15,
        })
    }
    lanes.push({ route, height, legs, edges: ids })
  }
  for (let i = 0; i < deckCount; i++) {
    const [x, y, a] = roads[i].get(0),
      [X, Y] = roads[i].get(roads[i].length - 0.1)
    const dx = Math.sin(a) * 0.5,
      dy = -Math.cos(a) * 0.5
    const p: P = [x + dx, y + dy],
      q: P = [X + dx, Y + dy],
      r: P = [X - dx, Y - dy],
      s: P = [x - dx, y - dy]
    circuit([p, q, r, s, p], [], 1.086)
    lanes.at(-1)!.bridge = roads[i]
  }
  const streets = roads.slice(deckCount).map((r) => ({ p: r.pts[0], q: r.pts.at(-1)! }))
  for (let a of streets) {
    const cuts = [0, 1],
      u = sub(a.q, a.p)
    for (let b of streets) {
      const v = sub(b.q, b.p),
        offset = sub(b.p, a.p),
        det = cross(u, v)
      if (Math.abs(det) < 0.01) continue
      const x = cross(offset, v) / det,
        y = cross(offset, u) / det
      if (x > 0 && x < 1 && y >= -0.0001 && y <= 1.0001) cuts.push(x)
    }
    cuts.sort((u, v) => u - v)
    let start = a.p
    for (let t of cuts.slice(1)) {
      const end: P = [a.p[0] + t * u[0], a.p[1] + t * u[1]]
      if (dist(start, end) < 1.45) continue
      const k = edges.length
      for (let [from, to, reverse] of [
        [start, end, k + 1],
        [end, start, k],
      ] as const) {
        const list = nodes.get(key(from)) ?? []
        list.push(edges.length)
        nodes.set(key(from), list)
        edges.push({ from, to, reverse, next: -1 })
      }
      start = end
    }
  }
  for (let ids of nodes.values()) {
    const angle = (i: number) => {
      const v = sub(edges[i].to, edges[i].from)
      return Math.atan2(v[1], v[0])
    }
    ids.sort((a, b) => angle(a) - angle(b))
    ids.forEach((id, i) => (edges[edges[id].reverse].next = ids[(i + 1) % ids.length]))
  }
  const visited = new Set<number>()
  for (let i = 0; i < edges.length; i++) {
    if (visited.has(i)) continue
    let ids: number[] = [],
      path: P[] = [],
      k = i
    while (!visited.has(k)) {
      visited.add(k)
      ids.push(k)
      const { from, to, next } = edges[k],
        u = sub(to, from),
        l = dist(to, from)
      const shift = (f: number): P => [
        from[0] + u[0] * f + (u[1] * 0.385) / l,
        from[1] + u[1] * f - (u[0] * 0.385) / l,
      ]
      path.push(shift(Math.min(0.24, 1 / l)), shift(1 - Math.min(0.24, 1 / l)))
      k = next
    }
    if (path.length > 1) circuit([...path, path[0]], ids, 0.08)
  }
  return lanes
}

// Fixed dispatch itineraries sampled at street intersections on the modern
// survey. Cross elevated spans end to end, never join them mid-deck.
const ridgeExit: P[] = [
  [736.6, 123.4],
  [730, 111],
  [730, 104],
  [735, 95],
  [732, 98],
  [694, 98],
  [645, 74],
  [643.559, 74.7205],
  [515, 60],
  [482.1132, 83.0907],
  [479.4558, 99.5577],
  [476, 99],
  [442, 260],
  [444.2153, 259.8579],
  [454, 258],
  [565, 252],
  [572.4653, 252.0617],
  [581.0751, 350.3575],
  [648, 356],
  [638, 478],
  [638.7095, 469.3445],
  [634.8949, 469.123],
  [630.3561, 547.2913],
  [617.8771, 546.5667],
  [615.7207, 583.704],
  [615.125, 583.7125],
  [615.125, 672.6],
  [607, 672],
  [595, 821],
]
const south: P[] = [
  [594.8888, 821.8638],
  [603.9373, 823.0284],
  [604, 823],
  [651.8905, 827.2675],
]
const millGate: P[] = [
  [674.5148, 850.4621],
  [675.6764, 841.4366],
  [672.2845, 841],
]
const aceGate: P[] = [
  [684.8337, 854.9129],
  [692.7498, 889.5],
]
const station: P[] = [
  [545.5485, 819.8],
  [547.0233, 831.5365],
]
const east: P[] = [
  [581.5518, 827.1978],
  [584.5439, 851.0105],
  [592.0914, 850.0622],
  [592, 855],
]
const north: P[] = [
  [592.5404, 825.817],
  [592.496, 828.2151],
  [601.0486, 824.338],
  [601.2614, 822.684],
  [594.8888, 821.8638],
  [595, 821],
  [607, 672],
  [606.9517, 672.6],
]
const west: P[] = [
  [500.9853, 837.3214],
  [504.0998, 862.1077],
  [490, 865],
  [487.7139, 863.1777],
  [429.9424, 870.437],
  [429.6291, 873.8984],
  [404.0833, 877.7592],
  [405.3535, 886.1638],
  [393.7, 887.925],
]
const motor: Record<string, Route> = {
  mill: new Route([...ridgeExit, ...south, [649.3226, 847.2198], ...millGate], true),
  ace: new Route(
    [...ridgeExit, ...south, [648.161, 856.2453], [660.7571, 857.8665], [660.314, 861.3094], ...aceGate],
    true,
  ),
  clock: new Route(
    [
      ...ridgeExit,
      [594.8888, 821.8638],
      [601.2614, 822.684],
      [601.0486, 824.338],
      [550.5851, 847.2147],
      ...west.slice(1),
    ],
    true,
  ),
}
const backup: Record<string, Route> = {
  mill: new Route([...station, [592.5404, 825.817], [592.28, 839.8782], ...millGate], true),
  ace: new Route([...station, ...east, [602.6456, 859.5624], [645.7464, 865.1096], ...aceGate], true),
  clock: new Route([...station, ...west], true),
  gothcorp: new Route(
    [
      ...station,
      ...north,
      [598.8349, 672.6],
      [593.651, 638.3067],
      [570, 637],
      [556.6225, 640.2929],
      [554.1562, 617.5458],
      [566, 616.2616],
    ],
    true,
  ),
  wayne: new Route(
    [
      ...station,
      ...north,
      [604.475, 672.6],
      [604.475, 583.8646],
      [603.1892, 583.883],
      [606.911, 519.786],
      [619.39, 520.5106],
      [618.99, 527.4],
    ],
    true,
  ),
  offer: new Route(
    [...station, ...east, [627.7868, 921.6031], [649.2345, 925.2744], [659.5812, 970.4813]],
    true,
  ),
}
const flights: Record<string, Route> = {
  gothcorp: new Route([
    [546, 897],
    [620, 535],
    [532, 303],
    [443, 471],
    [572, 617],
  ]),
  wayne: new Route([
    [546, 897],
    [468, 592],
    [532, 303],
    [705, 397],
    [620, 535],
  ]),
  offer: new Route([
    [532, 303],
    [620, 535],
    [546, 897],
    [660, 1006],
  ]),
}
function deckHeight(x: number, y: number) {
  for (const [a, b, u, v, h, ramp] of [
    [476, 99, 442, 260, 1.086, 12],
    [648, 356, 638, 478, 1.086, 12],
    [607, 672, 595, 821, 3.74, 29.3],
  ]) {
    const n = Math.hypot(u - a, v - b)
    const d = ((x - a) * (u - a) + (y - b) * (v - b)) / n
    if (d < 0 || d > n || Math.abs((x - a) * (v - b) - (y - b) * (u - a)) > n * 1.1) continue
    return 0.13 + (h - 0.13) * clamp(Math.min(d, n - d) / ramp)
  }
  return 0.13
}
export function responsePosition(id: string, f: number, back: boolean, police = false) {
  const route = police ? backup[id] : (motor[id] ?? flights[id])
  const d = clamp(f) * (route.length - 0.001)
  const [x, y, angle] = route.get(d)
  const flying = !police && !!flights[id]
  const turn = route.get(Math.min(route.length - 0.001, d + 15))[2] - angle
  const bank = flying ? Math.sin(turn) * 0.72 * (back ? -1 : 1) : 0
  return {
    x,
    y,
    angle: angle + (back ? Math.PI : 0),
    h: flying ? 51 + 4 * Math.sin(f * Math.PI) : deckHeight(x, y),
    bank,
    flying,
  }
}

export const islandRun = (rail: Route, t: number) =>
  trip(t, [{ from: 0, to: rail.length, duration: 29, wait: 3 }])
