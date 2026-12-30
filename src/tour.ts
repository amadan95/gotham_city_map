import type { Id } from './data.ts'
import { mix, ease, clamp } from './clay.ts'
export type Frame = [time: number, x: number, y: number, z: number, bearing: number, pitch: number]
export const rewind: Frame[] = [
  [0, 529, 680, 13, 0, 0],
  [1.3, 529, 680, 13, 0, 0],
  [3, 600, 672, 13.49, 0, 0],
  [5.6, 695, 674.7, 17.73, -0.14, 6],
  [6.5, 695, 674.7, 17.73, -0.14, 6],
  [10.8, 533, 680, 12.4, 0, 0],
  [18.1, 533, 680, 12.4, 0, 0],
  [21.85, 599, 742.4, 16.81, 0.22, 5],
  [23.8, 599, 742.4, 16.81, 0.22, 5],
  [25.5, 695, 675.1, 17.96, 0, 2],
  [26.45, 695, 675.1, 17.96, 0, 2],
  [28.65, 627, 687, 13.68, 0, 0],
  [31.1, 627, 687, 13.68, 0, 0],
  [33.69, 565.5, 698.8, 17.37, -0.18, 4],
  [35.4, 565.5, 698.8, 17.37, -0.18, 4],
  [37.95, 529, 680, 13, 0, 0],
  [38.3, 529, 680, 13, 0, 0],
]
export const worlds: [Id, number, number, number, number][] = [
  ['btas', 448, 459, 14.2, -0.18],
  ['begins', 371, 507, 13.71, 0.13],
  ['dark-knight', 714, 679, 13.68, 0.18],
  ['rises', 432, 405, 13.14, -0.14],
  ['asylum', 636, 592, 14.38, -0.25],
  ['city', 496, 555, 13.88, 0.08],
  ['knight', 582, 453, 13.52, 0.19],
  ['beyond', 602, 412, 13.93, -0.14],
]
export function poseAt(t: number, phone: boolean, alt: boolean) {
  if (alt) {
    const i = Math.min(7, Math.floor(t / 6)),
      u = t - i * 6
    function shot(index: number, local: number) {
      const k = ease((local - 0.73) / 5.27)
      // Each chapter has a specific subject. Start on the approach, let the
      // landmark hold, and follow the next transport movement out of the frame.
      const shots: [number, number, number, number, number][][] = [
        [
          [421, 474, 15.89, -0.16, 7],
          [505, 510, 16.16, 0.14, 8],
        ],
        [
          [206, 538, 16.19, 0.26, 14],
          [294, 526, 16.51, -0.15, 10],
        ],
        [
          [656, 706, 16.32, 0.23, 14],
          [612, 733, 16.62, -0.09, 9],
        ],
        [
          [456, 171, 15.74, 0.19, 7],
          [617, 296, 17.13, -0.23, 10],
        ],
        [
          [539, 587.5, 16.56, 0.31, 14],
          [533, 620.5, 17.06, -0.15, 11],
        ],
        [
          [531, 540, 16.26, 0.23, 11],
          [505, 650, 12.67, -0.13, 4],
        ],
        [
          [543, 604, 12.32, -0.19, 6],
          [612, 510, 16.12, 0.29, 16],
        ],
        [
          [560, 493, 15.79, -0.31, 12],
          [636, 477, 16.49, -0.11, 13],
        ],
      ]
      const [from, to] = shots[index]
      const f = from.map((item, j) => mix(item, to[j], k))
      // The street grids pass through a wider frame on the two long pans.
      if (index === 3) f[2] -= 1.85 * Math.sin(k * Math.PI)
      if (index === 2) f[2] -= 0.35 * Math.sin(k * Math.PI)
      f[2] -= phone ? 0.6 : 0
      return f
    }
    let f = shot(i, u)
    if (i > 0 && u < 1.8) {
      const last = shot(i - 1, 6),
        k = ease(u / 1.8)
      f = f.map((n, j) => mix(last[j], n, k))
      f[2] -= [0, 2.36, 2.92, 3.76, 2.96, 1.75, 0.51, 0.84][i] * Math.sin(k * Math.PI)
    }
    return f
  }
  let i = rewind.findIndex((k) => k[0] > t)
  if (i === -1) i = rewind.length - 1
  const a = rewind[Math.max(0, i - 1)],
    b = rewind[i],
    dt = b[0] - a[0] || 1,
    u = clamp((t - a[0]) / dt)
  const tangent = (index: number, k: number) => {
    let v = rewind[index],
      l = rewind[index - 1],
      r = rewind[index + 1]
    if (!l || !r || (v[k] - l[k]) * (r[k] - v[k]) <= 0) return 0
    return 2 / ((v[0] - l[0]) / (v[k] - l[k]) + (r[0] - v[0]) / (r[k] - v[k]))
  }
  let [x, y, z, r, p] = a
    .slice(1)
    .map(
      (n, j) =>
        mix(n, b[j + 1], ease(u)) +
        dt * u * (1 - u) * ((1 - u) * tangent(i - 1, j + 1) - u * tangent(i, j + 1)),
    )
  if (t > 23.8 && t < 25.5) z -= 1.38 * Math.sin(ease((t - 23.8) / 1.7) * Math.PI)
  if (phone) {
    let k = clamp(14.8 - z)
    x += k * 64 * (1 - ease((t - 18.1) / 2.6) + ease((t - 35.4) / 2.58))
    z -= 0.23 + 0.18 * k
  }
  return [x, y, z, r, p]
}
