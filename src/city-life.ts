import { type Clay, U } from './clay.ts'
import { pedestrian } from './city-figures.ts'
import { motor } from './city-vehicles.ts'
import { along, circuits, crossings, roadHeight, traffic } from './city-routes.ts'

// Short two-way promenades, with room to turn around at each end.
const walks = [
  [495.15, 604.8, 495.15, 627.25, 0.582, 18],
  [475, 607.47, 492, 607.47, 0.435, 22],
  [489.6, 600.1, 498, 600.1, 0.559, 14],
  [496.38, 638.02, 501.07, 638.02, 0.581, 10],
  [552, 625.04, 565.8, 625.75, 0.536, 9],
  [517.5, 566, 545.6, 566, 3.622, 13],
  [548.5, 587, 554.8, 587, 2.4, 7],
  [455.52, 599.93, 428.52, 631.23, 1.75, 22],
  [469.03, 604, 469.03, 628, 1.331, 15],
]

export function cityLife(c: Clay, t: number, z: number, cx: number, cy: number) {
  let cars = 0,
    people = 0
  const radius = 660 * 2 ** (13 - z)
  const range = (x: number, y: number) => Math.hypot(x - cx, y - cy) / radius
  const night = 1 - U.day.value
  function walk(x: number, y: number, h: number, a: number, seed: number, d: number, speed = 1) {
    people++
    const r = range(x, y)
    if (r > 2.42 || z < 14.1) return
    c.at(x, y, a, 0.94 + 0.04 * (seed % 5))
    c.baseHeight = h
    pedestrian(c, seed, d * 22 + seed, speed, z > 17.2 && r < 1.6, U.rain.value > 0.2)
  }
  for (const [index, r] of circuits.entries()) {
    const light = crossings(r, t)
    const [sx, sy, sa] = along(r, r.cross)
    c.at(sx, sy, sa)
    c.baseHeight = roadHeight(sx, sy)
    for (const s of [-1, 1]) {
      c.ball(
        s * 0.056 - 0.27,
        0.48,
        0.732,
        0.075,
        0.103,
        0.103,
        light.walk ? 'ff4928' : '63332a',
        light.walk ? 1 : 0,
      )
      c.ball(
        s * 0.056 - 0.27,
        0.48,
        0.576,
        0.075,
        0.103,
        0.103,
        light.walk ? '265348' : '5af299',
        light.walk ? 0 : 1,
      )
    }
    if (light.walk)
      for (const dir of [-1, 1]) {
        const travel = light.elapsed / 2.35
        const [x, y] = along(r, r.cross + dir * 0.127, dir * (travel - 0.5) * 1.28)
        walk(x, y, roadHeight(x, y) + 0.013, sa + (dir * Math.PI) / 2, 31 + dir + index, travel * 1.28)
      }
    for (let i = 0; i < r.count; i++) {
      const { d, brake } = traffic(r, i, t)
      const [px, py] = along(r, d)
      const lane = r.id === 'Harbor Drive' ? Math.min(1, Math.max(0, (roadHeight(px, py) - 0.586) * 1.22)) : 0
      const [x, y] = along(r, d, lane * (px < 465 ? 0.8 : 0.51))
      const dist = range(x, y)
      cars++
      if (dist > 2.42) continue
      const p = along(r, d - 0.23),
        q = along(r, d + 0.23)
      c.at(x, y, Math.atan2(q[1] - p[1], q[0] - p[0]))
      c.baseHeight = (roadHeight(p[0], p[1]) + roadHeight(q[0], q[1])) * 0.5 + 0.012
      const seed = index * 21 + i
      motor(c, seed % 3 ? seed : 0, d / 0.076, brake, z > 16.55 && dist < 1.7, night)
    }
    if (r.id === 'Harbor Drive') continue
    const n = Math.ceil(r.length / (index < 4 ? 1.36 : 3.48))
    for (let i = 0; i < n; i++) {
      const dir = i % 2 ? 1 : -1
      const d = (r.length * i) / n + dir * t * (0.196 + index * 0.004)
      const [x, y, a] = along(r, d, dir * 0.679)
      walk(x, y, roadHeight(x, y) - 0.025, a + (dir < 0 ? Math.PI : 0), i + index * 31, d * dir)
    }
  }
  for (const [j, [x, y, u, v, h, n]] of walks.entries()) {
    const len = Math.hypot(u - x, v - y),
      a = Math.atan2(v - y, u - x)
    for (let i = 0; i < n; i++) {
      const d = (i * 2 * len) / n + t * (0.205 + j * 0.007)
      const k = (d / len) % 2,
        dir = k < 1 ? 1 : -1,
        f = 1 - Math.abs(1 - k)
      walk(
        x + (u - x) * f - Math.sin(a) * dir * 0.111,
        y + (v - y) * f + Math.cos(a) * dir * 0.111,
        h,
        a + (dir < 0 ? Math.PI : 0),
        j * 31 + i,
        d,
      )
    }
  }
  c.at()
  c.baseHeight = 0
  return { cars, people }
}
