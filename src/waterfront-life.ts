import { Clay, pi, sin, cos, U } from './clay.ts'
import { Route } from './models.ts'
import type { Moving } from './world.ts'
import { threeIslandsLayout as layout } from './three-islands-layout.ts'
import { ferryLevel } from './scale.ts'

export const harborBoats = layout.boats.map(({ points, ...service }) => ({ ...service, route: new Route(points) }))

export function boat(c: Clay, kind: number, t: number) {
  const barge = kind === 2, tug = kind === 0
  const length = barge ? 3.3 : tug ? 2.8 : 2.2
  const beam = barge ? 1.12 : tug ? 1.05 : 0.72
  const hull = barge ? '524a43' : tug ? '354451' : kind === 1 ? '8d4e3e' : '315c62'
  // The rounded lower hull and raised bow give even the smallest launch a profile.
  c.ball(0, 0, -0.015, length, beam, 0.62, hull)
  c.box(-0.08, 0, 0.25, length * 0.76, beam * 0.91, 0.25, hull)
  c.box(0, 0, 0.39, length * 0.73, beam * 0.78, 0.06, 'bdad90')
  for (const s of [-1, 1]) {
    c.rod([-length * 0.39, s * beam * 0.46], [length * 0.33, s * beam * 0.46], 0.32, 0.045, 'dfc6a0')
    c.ball(length * 0.32, s * beam * 0.37, 0.4, 0.13, 0.13, 0.13, s > 0 ? 'ffdc8a' : 'f17b58', 1)
  }
  if (barge) {
    for (let i = -1; i <= 1; i++) {
      c.box(i * 0.65, 0, 0.65, 0.58, 0.72, 0.46, ['a86248', '758a77', 'b78c5d'][i + 1])
      c.box(i * 0.65, 0, 0.89, 0.59, 0.73, 0.04, 'dfc6a0')
    }
    c.box(-1.2, 0, 0.62, 0.55, 0.65, 0.51, 'ddc7a5')
    c.box(-1.2, 0, 0.9, 0.62, 0.72, 0.09, '374953')
  } else {
    c.box(-0.22, 0, 0.65, tug ? 0.86 : 0.7, beam * 0.7, 0.54, 'e1c9a5')
    c.box(-0.18, 0, 0.75, tug ? 0.88 : 0.72, beam * 0.73, 0.19, '334c57')
    for (const s of [-1, 1]) c.box(-0.18, s * beam * 0.38, 0.76, 0.5, 0.04, 0.16, 'f6d78d', 0, 1)
    c.box(-0.22, 0, 0.98, 0.96, beam * 0.8, 0.12, tug ? '8d5145' : 'e5d2ae')
    if (tug) {
      c.cyl(-0.7, 0, 1.14, 0.2, 0.48, '333b42')
      c.cyl(-0.7, 0, 1.4, 0.23, 0.08, 'be7857')
      for (let i = 0; i < 3; i++) {
        const phase = ((t * 0.27 + i / 3) % 1 + 1) % 1
        c.ball(-0.7 - phase * 0.55, 0.06 * sin(t + i), 1.48 + phase * 0.8,
          0.18 + phase * 0.22, 0.16 + phase * 0.2, 0.16 + phase * 0.2, 'c6c4b3')
      }
    }
  }
  c.cyl(0.15, 0, 1.13, 0.045, 0.48, '554d48')
  c.ball(0.15, 0, 1.38, 0.12, 0.12, 0.13, 'ffe09a', 1)
  // A small V of broken foam travels with the stern.
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const d = 0.55 + i * 0.32
    c.rod([-length / 2 - d, s * (0.18 + d * 0.3)], [-length / 2 - d - 0.26, s * (0.25 + d * 0.3)],
      0.035, 0.045, 'b1d1c9')
  }
}

function plume(c: Clay, t: number, x: number, y: number, z: number, drift: number, scale: number) {
  for (let k = 0; k < 13; k++) {
    const q = ((t * .184 + k / 13) % 1 + 1) % 1
    const r = scale * (.51 + q * 1.41)
    const a = k * 1.37 + q * 3
    c.mist(x + q * q * drift + sin(a) * q * .3, y + q * .58 * cos(a), z + scale * (q * 3.75 - q * q * 1.2),
      r, r * 1.3, k % 3 ? 'b6bec5' : 'd0c8b9', .27 * (1 - q) ** 1.4)
  }
}

export function waterfrontLife(c: Clay, t: number, z: number, moving: Moving[]) {
  for (const [i, vessel] of harborBoats.entries()) {
    c.baseHeight = ferryLevel + .097 + .026 * sin(i * 1.7 + t * 1.43)
    const d = t * vessel.speed + vessel.offset
    const [x, y] = vessel.route.get(d)
    moving.push({ id: vessel.id, name: vessel.name, x, y, h: 0.7 })
    const u = vessel.route.get(d + .24)
    const v = vessel.route.get(d - .24)
    c.at(x, y, Math.atan2(u[1] - v[1], u[0] - v[0]))
    boat(c, i, t)
    // Follow the track already sailed, including bends, with broken foam.
    c.baseHeight = ferryLevel
    c.at()
    for (let k = 0; k < 12; k++) {
      const back = 1.15 + k * .27 + ((t * .6) % .27)
      const [x0, y0, a] = vessel.route.get(d - back)
      for (const s of [-1, 1]) {
        const offset = s * (.25 + back * .19 + sin(t + k * 1.7) * .044)
        c.rect(x0 - sin(a) * offset, y0 + cos(a) * offset, .022, .18, .123 - k * .007, .026,
          k < 4 ? 'b9d7cf' : '82acb3', a - s * .15, 8)
      }
    }
  }
  c.baseHeight = 0
  // Gulls circle high over open water; wings remain deliberately tiny.
  for (let i = 0; i < 4; i++) {
    const a = t * 0.13 + i * pi / 2
    const x = 484 + 5 * cos(a), y = 619 + 2 * sin(a), h = 4.7 + 0.35 * sin(a * 2)
    c.at(x, y, a + pi / 2)
    c.ball(0, 0, h, 0.24, 0.13, 0.1, 'e7ded0')
    const flap = 0.07 * sin(t * 4 + i)
    for (const s of [-1, 1]) c.rod([0, 0], [-0.1, s * 0.35], h, 0.055, 'e7ded0', h + flap)
  }
  c.at()
  if (z > 13) {
    const mill = layout.waterfront.find(s => s.id === 'ironworks')!
    c.at(...mill.center, mill.yaw)
    c.baseHeight = mill.floor
    plume(c, t, -5.8, -.92, 8.59, 3.4, 1.3)
    plume(c, t + 1.7, -3.9, -.95, 7.79, 3.1, 1.15)
    plume(c, t + 2.9, 5.8, -.92, 8.24, 4, 1.16)
    c.baseHeight = 0
    c.at(484, 610.85, .015)
    for (const x of [-2.7, -.45, 1.8]) plume(c, t + x, x, 0, 3.04, -2.7, .76)
    // The central Fresnel lens turns independently of the fixed gallery.
    c.baseHeight = .28
    c.at(533, 598, .39 * t)
    c.rect(0, 0, 6.17, 1.04, .11, .39, 'fff2bc', 0, 1)
    c.ball(.46, 0, 6.17, .32, .32, .47, 'f9df9c', 1)
    const intensity = (1 - U.day.value) * Math.min(1, Math.max(0, z - 14))
    if (intensity > 0) for (let k = 0; k < 64; k++) {
      const q = k / 64, d = .52 + 20 * q * q, radius = .34 + d * .26
      c.mist(d, 0, 6.17 - d * .288, radius, radius, 'ffe8ad', intensity * .183 * (1 - q))
    }
    c.baseHeight = 0
    c.at()
  }
}
