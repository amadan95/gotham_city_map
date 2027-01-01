import { type DeckPoint, walkDistance } from './three-islands-layout.ts'
import { clamp, dist, mix, type P } from './clay.ts'
import type { World } from './world.ts'
import { coasts, districtNames, lands } from './gotham-map.ts'
import { inside } from './data.ts'
import { districtAt } from './districts.ts'
import { formatDistance, metresBetween } from './geography.ts'
import { metresPerUnit } from './scale.ts'

// A long cross-town trip has to reverse the zoom before descending onto
// the destination. Interpolate the visible ground span along a hyperbolic
// arc so that the fastest part of the move is seen from the highest point.
export function flight(from: number[], to: number[], aspect: number, duration: number) {
  const w0 = 660 * 2 ** (13 - from[2]),
    w1 = 660 * 2 ** (13 - to[2])
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]) * Math.max(1, 0.76 / aspect)
  const linear = (k: number) => from.map((v, i) => mix(v, to[i], k))
  if (d <= 0.65 * Math.min(w0, w1) || duration < 0.5) return { duration, at: linear }
  const width = 1.98 * d
  const diff = w1 * w1 - w0 * w0
  const start = -Math.asinh((diff + width * width) / (2 * w0 * width))
  const end = -Math.asinh((diff - width * width) / (2 * w1 * width))
  const peak = w0 * Math.cosh(start)
  if (d > 0.75 * Math.max(w0, w1)) duration = Math.max(duration, clamp((end - start) * 0.226, 1.37, 2.08))
  return {
    duration,
    at: (k: number) => {
      if (k <= 0) return from
      if (k >= 1) return to
      const angle = mix(start, end, k)
      const u = clamp((peak * (Math.tanh(angle) - Math.tanh(start))) / width)
      const frame = linear(k)
      frame[0] = mix(from[0], to[0], u)
      frame[1] = mix(from[1], to[1], u)
      frame[2] = Math.max(10, 13 + Math.log2((660 * Math.cosh(angle)) / peak))
      return frame
    },
  }
}

function streetArea(world:World,x:number,y:number) {
  if(world.id!=='greater-gotham')return districtAt(world.id,x,y,world.coast)
  const land=lands.find(k=>inside([x,y],coasts[k]))
  return land==='bristol'&&y>=490&&y<790?'Burnside':land?districtNames[land]:'Gotham Harbor'
}

export function streetHits(world: World, query: string, from: P) {
  const results = new Map<string, { index: number; area: string; name: string; score: number }>()
  for (const [index, street] of world.streets.names.entries()) {
    const { a, b, name } = street
    const term = name.toLowerCase()
    if (!term.includes(query) || dist(a, b) < 4.3) continue
    const x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2
    const area =
      streetArea(world,x,y) ??
      (world.id === 'knight' && x > 804 ? 'Industrial shore' : 'Gotham City')
    // A boulevard can continue through several districts. Return the
    // most convenient stretch in each, favouring longer uninterrupted runs.
    const score =
      (term === query ? 0 : term.startsWith(query) ? 1 : 2) * 10000 +
      dist(from, [x, y]) -
      Math.min(dist(a, b), 135) * 0.23 -
      (street.major ? 18 : 0)
    const tag = name + ' ' + area
    if ((results.get(tag)?.score ?? Infinity) > score) results.set(tag, { index, name, area, score })
  }
  return [...results.values()].sort((a, b) => a.score - b.score)
}
export function describeStreet(world: World, index: number) {
  const street = world.streets.names[index]
  if (!street) return
  const { name, a, b, width } = street
  const compact = world.id === 'modern'
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const area =
    streetArea(world,...mid) ??
    (world.id === 'knight' && mid[0] > 804 ? 'Industrial shore' : 'Gotham City')
  const nearest = world.sites
    .filter((s) => s.kind === 'site' && s.model)
    .map((s) => ({ s, m: metresBetween(mid, [s.x, s.y], compact) }))
    .sort((a, b) => a.m - b.m)[0]
  const { s, m } = nearest
  const angle = (Math.atan2(s.y - mid[1], s.x - mid[0]) * 4) / Math.PI
  const heading = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'][
    (Math.round(angle) + 8) % 8
  ]
  const note =
    'This stretch runs ' +
    formatDistance(metresBetween(a, b, compact)) +
    ' and is ' +
    formatDistance(width * metresPerUnit) +
    ' wide. ' +
    s.name +
    ' is ' +
    formatDistance(m) +
    ' ' +
    heading +
    ' of its midpoint.'
  return { name, area, note, mid }
}

export function walkingCamera(points: DeckPoint[], reverse: boolean, mobile: boolean) {
  const path = reverse ? [...points].reverse() : points
  const lengths = path.map((_, i) => walkDistance(path.slice(0, i + 1)))
  const offset = mobile ? (reverse ? -3 : 3) : 0
  return (progress: number) => {
    const distance = clamp(progress) * lengths.at(-1)!
    const end = Math.max(1, lengths.findIndex((length) => length >= distance))
    const segment = lengths[end] - lengths[end - 1]
    const fraction = (distance - lengths[end - 1]) / segment
    const [x, y] = path[end - 1]
    const [nextX, nextY] = path[end]
    return [
      mix(x, nextX, fraction),
      mix(y, nextY, fraction) + offset,
      mobile ? 18 : 18.65,
      reverse ? Math.PI : 0,
      16,
    ]
  }
}
