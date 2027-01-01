import { compactPoint, splitGridEdge } from './rebuilt-grid.ts'
import { sculpt } from './scale.ts'
import { Clay, pi, cos, sin, tau, rng, type P, dist } from './clay.ts'
export const ivory = 'ead4ad',
  gold = 'f4b95e',
  iron = '354258',
  slate = '526074',
  mint = '65a092',
  brick = 'a85d4b',
  lamp = 'ffd68a',
  wine = '953d42',
  coal = '20293a'
export function tree(c: Clay, x: number, y: number, h: number, n: number) {
  let col = ['538062', '78a465', '436f5e', '94aa64', '367069'][n % 5]
  c.cyl(x, y, h * 0.26, h * 0.12, h * 0.48, '684737')
  c.ball(x, y, h * 0.62, h * 0.71, h * 0.73, h * 0.86, col, 7)
  if (n % 3 === 0) c.ball(x + h * 0.23, y + h * 0.12, h * 0.53, h * 0.51, h * 0.55, h * 0.6, col, 7)
}
export function tower(c: Clay, neo = false) {
  c.box(0, 0, 3, 48, 39, 6, slate)
  let h = 6
  for (let [i, w] of [36, 28, 21, 15].entries()) {
    let d = w * 0.84,
      H = [25, 44, 30, 17][i],
      x = [0, 2, 1, 0][i],
      y = [0, -1, -0.5, 0][i]
    c.box(x, y, h + H / 2, w, d, H, neo ? '593759' : '677990')
    for (let side of [-1, 1])
      for (let j = -3; j <= 3; j++) {
        let u = (j * w) / 7.3
        c.box(x + u, y + side * d * 0.5, h + H * 0.5, 1.12, 1, H + 2, i === 3 ? gold : ivory)
        c.box(x + side * w * 0.5, y + u * 0.82, h + H * 0.5, 1, 1, H + 2, ivory)
        if (j < 3)
          for (let l = 3; l < H - 1; l += 3.6) {
            let lit = (l * 13 + j * 7 + i * 17) % 11 > 4
            c.rect(
              x + u + w / 14,
              y + side * d * 0.5,
              h + l,
              w * 0.083,
              0.28,
              1.8,
              lit ? lamp : iron,
              0,
              +lit,
            )
            c.rect(
              x + side * w * 0.5,
              y + u * 0.82 + d / 14,
              h + l,
              0.28,
              d * 0.08,
              1.8,
              lit ? lamp : iron,
              0,
              +lit,
            )
          }
      }
    h += H
    c.box(x, y, h, w + 2, d + 2, 2, ivory)
    c.box(x, y, h - 2, w + 0.6, d + 0.6, 0.82, neo ? '68fcff' : gold, 0, 1)
  }
  c.cyl(0, 0, h + 3, 12, 6, lamp, 1)
  c.put('k', 0, 0, h + 12, 17, 17, 18, mint)
  for (let a = 0; a < 8; a++)
    c.rod([8 * sin((a * pi) / 4), 8 * cos((a * pi) / 4)], [0, 0], h + 3, 0.8, gold, h + 22)
  c.cyl(0, 0, h + 24, 1.2, 11, gold)
  c.ball(0, 0, h + 30, 3, 3, 4, lamp, 1)
}
const glyph: Record<string, string[]> = {
  M: ['10001', '11011', '10101', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  A: ['01110', '10001', '11111', '10001', '10001'],
  R: ['11110', '10001', '11110', '10100', '10010'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  H: ['10001', '10001', '11111', '10001', '10001'],
}
export function monarch(c: Clay) {
  c.box(0, 2, 0.3, 28, 26, 0.55, 'b19e8b')
  for (let i = -6; i <= 6; i++) c.rect(i * 2, 13, 0.6, 0.048, 6, 0.052, '807266')
  for (let i = -4; i <= 4; i++) c.box(i * 2.85, 16.3, 0.55, 2.79, 0.9, 1, 'dcc7ac')
  for (let i of [-1, 1]) {
    c.cyl(i * 10.8, 14.6, 3.1, 0.39, 6.2, iron)
    c.cyl(i * 10.8, 14.6, 1, 0.86, 1.6, iron)
    c.ball(i * 10.8, 14.6, 6.7, 1.4, 1.4, 1.8, lamp, 1)
    c.put('k', i * 10.8, 14.6, 7.8, 1.8, 1.8, 0.8, mint)
  }
  c.box(0, 0, 6.3, 22, 19, 12.6, 'ab5343')
  c.box(0, 0, 12.8, 22.8, 19.8, 0.86, ivory)
  c.box(0, 0, 13.17, 21.4, 18.4, 0.5, slate)
  c.box(0, -1, 13.8, 14, 8, 1.3, iron)
  for (let i = -3; i <= 3; i++) c.box(2 * i, -1, 14.5, 1.58, 7, 0.4, mint)
  for (let x of [-10, -8, 8, 10]) {
    c.box(x, 9.45, 7, 1.24, 1.6, 14.2, ivory)
    c.box(x, 9.6, 13, 1.48, 1.8, 0.35, gold)
  }
  for (let x of [-5, -2.7, 2.7, 5]) {
    c.box(x, 9.58, 2.55, 2.28, 0.49, 4.9, coal)
    c.box(x, 9.9, 3.1, 1.84, 0.17, 2.5, 'e6a655', 0, 1)
    c.box(x, 10, 1.58, 0.94, 0.13, 0.14, gold)
    c.box(x, 9.8, 10, 1.1, 0.7, 4.9, wine)
    c.rect(x, 10.23, 10, 0.32, 0.19, 4.1, gold)
  }
  c.box(0, 11, 2.3, 3.4, 3.8, 4.5, wine)
  c.box(0, 11, 3, 3.6, 4, 2.1, lamp, 0, 1)
  c.box(0, 11, 1.95, 4, 4.4, 0.32, gold)
  for (let i = -8; i <= 8; i++) c.box(i, 12, 6.5, 1.01, 6, 1.32, i % 2 ? ivory : wine)
  for (let z of [5.62, 7.33]) c.box(0, 15.16, z, 17.9, 0.53, 0.37, gold)
  c.box(0, 15.19, 6.52, 14.6, 0.3, 1.39, lamp, 0, 1)
  for (let [i, ch] of [...'MONARCH'].entries())
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 5; x++)
        if (glyph[ch][y][x] === '1') {
          c.rect((i - 3) * 1.69 + (x - 2) * 0.24, 15.39, 6.52 + (2 - y) * 0.215, 0.243, 0.09, 0.22, wine)
        }
  for (let s of [-1, 1]) c.ball(6.41 * s, 15.44, 6.56, 0.66, 0.2, 0.66, wine)
  for (let j = 0; j < 3; j++) {
    c.rect(0, 9.71, 11.5 + j * 0.46, 4 - j * 0.8, 0.32, 0.19, gold)
  }
  c.ball(0, 9.76, 10, 1.6, 0.38, 1.6, gold, 1)
  c.box(-5.7, 11, 16.4, 4, 2.3, 17.4, wine)
  c.box(-5.7, 11, 25.1, 3.1, 1.86, 1.66, gold)
  c.ball(-5.7, 11, 26.3, 1.1, 1.1, 1.1, lamp, 1)
  for (let x of [-7.39, -4.01]) c.box(x, 12.17, 16.4, 0.2, 0.19, 16.5, gold, 0, 1)
  for (let j = 0; j < 9; j++) {
    c.box(11.88, j - 4, 1 + j, 2.3, 1.17, 0.24, iron)
    c.rod([13, j - 4], [13, j - 4], 1 + j, 0.12, iron, 2.4 + j)
  }
  c.rod([13, -4], [13, 4], 2.4, 0.2, iron, 10.4)
  for (let j = 0; j < 2; j++) {
    c.box(-6 + j * 12, 15, 0.7, 1.9, 1.9, 1.4, slate)
    c.ball(-6 + j * 12, 15, 1.88, 2.25, 2.25, 2.35, '56826a')
  }
}
export function lights(c: Clay, t: number, show = false, modern = false) {
  const bladeX = modern ? 0 : -5.7
  const bladeY = modern ? 11.78 : 12.22
  const bulbY = modern ? 16.04 : 15.4
  const letterPitch = modern ? 1.98 : 2.28
  for (let [i, char] of [...'MONARCH'].entries())
    for (let j = 0; j < 25; j++)
      if (glyph[char][Math.floor(j / 5)][j % 5] === '1') {
        let on = !show || i < (t * 4) % 13
        c.rect(
          bladeX + ((j % 5) - 2) * 0.37,
          bladeY,
          24.2 - i * letterPitch - Math.floor(j / 5) * 0.36,
          0.362,
          0.15,
          0.351,
          on ? lamp : '73363b',
          0,
          +on,
        )
      }
  for (let i = 0; i < 38; i++)
    for (let z of [5.62, 7.33])
      c.ball(
        -8.5 + i * 0.46,
        bulbY,
        z,
        0.26,
        0.26,
        0.26,
        Math.floor(i + t * (show ? 22 : 8)) % 5 < 2 ? 'fff7ce' : 'ec913d',
        1,
      )
}
export function tank(c: Clay, x: number, y: number, h: number) {
  for (let a of [-1, 1]) for (let b of [-1, 1]) c.rect(x + a * 1.8, y + b * 1.8, h + 2, 0.48, 0.48, 4, iron)
  c.cyl(x, y, h + 5, 5.8, 5.6, '9e6547')
  for (let i of [3, 6, 7.8]) c.cyl(x, y, h + i, 6, 0.39, iron)
  c.put('k', x, y, h + 9, 6.7, 6.7, 3, slate)
}
export function building(
  c: Clay,
  w: number,
  d: number,
  h: number,
  n: number,
  f = 0,
  wall = '',
  dark = false,
) {
  let r = rng(n)
  wall ||= ['be7259', '8c5a54', 'c6977d', 'ae7969', 'bcaa94', '985e4c', '778695', 'd59c6f'][n % 8]
  let trim = n % 3 ? ivory : '9c8270',
    roof = n % 2 ? slate : '695b60'
  if (c.threshold > 0) c.box(0, 0, h * 0.13, w - 0.3, d - 0.3, h * 0.26, wall, 0, 10)
  c.box(0, 0, 0.19, w + 2, d + 2, 0.28, '554e55', 0, 5)
  c.box(0, 0, h / 2, w, d, h, wall)
  c.box(0, 0, 0.83, w + 0.45, d + 0.45, 1.26, roof)
  if (f !== 3 && f !== 8) {
    c.rect(w * 0.26, d * 0.5, 1.81, 2.61, 0.69, 3.58, iron)
    for (let j = 0; j < 3; j++)
      c.box(w * 0.26, d * 0.5 + 1.33 - j * 0.39, j * 0.32 + 0.36, 3.48, 1, 0.49, trim)
  }
  c.box(0, 0, h, w + 0.89, d + 0.89, 0.96, trim)
  c.rect(0, 0, h + 0.45, w - 1, d - 1, 0.31, roof)
  if (f === 1 || f === 6 || f === 11) {
    c.put('h', 0, 0, h + w * 0.24, w + 1, d + 1, w * 0.52, f === 6 ? mint : roof)
    c.cyl(-w * 0.27, 1, h + w * 0.35, 1.4, w * 0.4, brick)
  } else if (f === 2 || f === 7) {
    c.box(0, -1, h + 3, w * 0.68, d * 0.79, 6, wall)
    c.box(0, -1, h + 6, w * 0.73, d * 0.84, 0.9, trim)
    if (f === 7) c.cyl(0, -1, h + 10, 0.5, 9, gold)
  } else if (f === 3) {
    for (let j = -1; j <= 1; j++) c.put('h', j * w * 0.333, 0, h + 1, w * 0.34, d, 3, '709499')
  } else if (f === 4) tank(c, w * 0.2, -2, h)
  else if (f === 8) c.ball(0, 0, h, w * 0.84, d * 0.84, w * 0.57, mint)
  else if (n % 2) c.box(-w * 0.26, -d * 0.12, h + 1.23, w * 0.28, d * 0.45, 2, wall)
  if (n % 3) {
    for (let i = 0; i < 2; i++) c.cyl(w * 0.32 - i * 1.45, d * 0.29, h + 1.32, 1.19, 2.49, roof)
  }
  let nx = Math.max(2, Math.floor(w / 3.5)),
    ny = Math.min(10, Math.floor(h / 4))
  if (f === 11) {
    for (let x of [-1, 1]) {
      c.box(x * w * 0.37, 0, h * 0.54, 3, d + 1, h, wall)
      c.put('h', x * w * 0.37, 0, h + 3, 4, d + 1, 5, iron)
    }
  }
  if (f === 0) {
    for (let x of [-1, 1]) c.box(x * w * 0.35, d / 2, 3.82, 1.3, 1.31, 7.6, trim)
  }
  for (let j = 0; j < ny; j++) {
    let z = ((j + 0.54) * h) / ny
    for (let i = 0; i < nx; i++) {
      let x = ((i + 0.5) * w) / nx - w * 0.5,
        on = r() > (j === 0 ? 0.33 : 0.62) && !dark
      c.rect(x, d * 0.5, z, (w / nx) * 0.51, 0.44, (h / ny) * 0.51, on ? lamp : coal, 0, +on)
      if (i % 2 === 0)
        c.rect(w * 0.5, (x * d) / w, z, 0.4, (d / nx) * 0.66, (h / ny) * 0.5, on ? lamp : iron, 0, +on)
    }
  }
  if (f === 5 || f === 0) {
    c.box(0, d * 0.5 + 0.7, 3.8, w * 0.87, 2.6, 0.78, n % 2 ? mint : wine)
    for (let i = -3; i <= 3; i += 2) c.rect(i * w * 0.105, d * 0.5 + 0.7, 4.23, w * 0.09, 2.54, 0.09, ivory)
  }
  if (f === 9 || f === 10) {
    for (let x of [-1, 1]) c.box(x * w * 0.42, d * 0.5, h * 0.5, 1, 0.87, h, trim)
    if (f === 10) c.cyl(-w * 0.22, 1, h + 3, 2.5, 8, brick)
  }
  if (f === 4 || f === 5)
    for (let i = 5; i < h; i += 4) {
      c.rect(-1, d * 0.5 + 0.6, i, w * 0.47, 2, 0.4, iron)
      c.rod([-4, d * 0.5 + 1.7], [1, d * 0.5 + 1.7], i, 0.29, iron, i + 4)
    }
}
export class Route {
  pts: P[] = []
  length = 0
  ds: number[] = [0]
  constructor(points: P[], straight = false, subdivisions = 12) {
    const closed = points.length > 3 && dist(points[0], points.at(-1)!) < 0.0001
    for (let i = 1; i < points.length; i++) {
      let a = points[i - 2] || (closed ? points.at(-2)! : points[0]),
        b = points[i - 1],
        c = points[i],
        d = points[i + 1] || (closed ? points[1] : c)
      for (let j = 0; j < subdivisions; j++) {
        let t = j / subdivisions
        if (straight) {
          this.pts.push([b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t])
          continue
        }
        this.pts.push(
          [0, 1].map(
            (k) =>
              b[k] +
              0.5 *
                t *
                (c[k] -
                  a[k] +
                  t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * b[k] - a[k] - 3 * c[k] + d[k]))),
          ) as P,
        )
      }
    }
    this.pts.push(points.at(-1)!)
    for (let i = 1; i < this.pts.length; i++)
      this.ds.push((this.length += dist(this.pts[i - 1], this.pts[i])))
  }
  get(d: number): [number, number, number] {
    d = ((d % this.length) + this.length) % this.length
    let l = 1,
      h = this.ds.length - 1
    while (l < h) {
      let k = (l + h) >> 1
      if (this.ds[k] < d) l = k + 1
      else h = k
    }
    let a = this.pts[l - 1],
      b = this.pts[l],
      t = (d - this.ds[l - 1]) / (this.ds[l] - this.ds[l - 1])
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), Math.atan2(b[1] - a[1], b[0] - a[0])]
  }
}

// Keep the original timetable, with separate arclength for car spacing on the
// shorter track. Both station anchors and transitions between bands are exact.
export function compactRailRoute(route: Route) {
  const positions: P[] = []
  const timing: number[] = []
  for (let i = 0; i < route.pts.length - 1; i++) {
    const a = route.pts[i], b = route.pts[i + 1]
    for (const p of splitGridEdge(a, b)) {
      timing.push(route.ds[i] + dist(a, p))
      positions.push(compactPoint(...p))
    }
  }
  positions.push(compactPoint(...route.pts.at(-1)!))
  timing.push(route.length)
  const drawn = new Route(positions, true, 1)
  function distance(at: number) {
    const d = ((at % route.length) + route.length) % route.length
    let lo = 0, hi = timing.length - 1
    while (hi - lo > 1) {
      const k = (lo + hi) >> 1
      if (timing[k] <= d) lo = k
      else hi = k
    }
    const progress = (d - timing[lo]) / (timing[hi] - timing[lo])
    return drawn.ds[lo] + (drawn.ds[hi] - drawn.ds[lo]) * progress
  }
  return { drawn, distance }
}
export const copper = new Route([
  [336, 967],
  [404, 910],
  [454, 833],
  [513, 753],
  [574, 692],
  [600, 605],
  [575, 510],
  [559, 363],
  [529, 251],
  [469, 215],
  [391, 241],
  [343, 336],
  [341, 467],
  [372, 577],
  [373, 690],
  [323, 819],
  [260, 911],
  [271, 959],
  [336, 967],
])
export function track(c: Clay, r: Route, col: string, H = 8, lower: Route[] = []) {
  c.at()
  const points = c.compact
    ? [...r.pts.slice(0, -1).flatMap((p, i) => splitGridEdge(p, r.pts[i + 1])), r.pts.at(-1)!]
    : r.pts
  for (let i = 0; i < points.length - 1; i++) {
    let a = points[i],
      b = points[i + 1]
    c.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]))
    c.box(0, 0, H - 0.17, dist(a, b) + 0.18, 0.81, 0.365, iron)
    c.rect(0, 0, H + 0.058, dist(a, b) + 0.12, 0.714, 0.06, col)
    for (const s of [-1, 1]) {
      c.rect(0, 0.067 * s, H + 0.119, dist(a, b) + 0.088, 0.025, 0.033, '4a4752')
      c.rect(0, 0.376 * s, H + 0.056, dist(a, b) + 0.104, 0.041, 0.28, slate)
      c.rect(0, 0.376 * s, H + 0.214, dist(a, b) + 0.106, 0.046, 0.046, col)
    }
  }
  c.at()
  for (let j = 0; j < r.length; j += 5.6) {
    let [x, y, a] = r.get(j)
    if (lower.some((line) => line.pts.some((p) => dist([x, y], p) < 6))) continue
    if ((y > 733 && y < 775) || (y > 389 && y < 421)) continue
    c.at(x, y, a)
    c.box(0, 0, H / 2 - 0.53, 0.4, 0.628, H + 1, slate)
    c.box(0, 0, H - 0.25, 0.53, 1.03, 0.42, iron)
  }
  for (let j = 0; j < r.length; j += 1.3) {
    let [x, y, a] = r.get(j)
    c.at(x, y, a)
    c.rect(0, 0, H + 0.088, 0.062, 0.343, 0.03, iron)
  }
}
export const carPitch = 15.42
export function train(c: Clay, r: Route, t: number, col: string, s = 1, H = 8, door = 0, display = false) {
  for (let j = 0; j < 4; j++) {
    let d = t - j * carPitch * s
    let [x, y] = r.get(d)
    const [ax, ay] = r.get(d - 5 * s),
      [bx, by] = r.get(d + 5 * s)
    const a = Math.atan2(by - ay, bx - ax)
    if (display) c.atDisplay(x, y, a, s)
    else c.at(x, y, a, s)
    let h = (H + 0.125) / s
    c.box(0, 0, h + 1.43, 14, 2.55, 2.66, ivory)
    c.box(0, 0, h + 1.69, 14.08, 2.65, 1.33, iron)
    for (let i = -2; i <= 2; i++)
      for (let k of [-1, 1]) c.rect(i * 2.45, k * 1.34, h + 1.78, 1.6, 0.14, 0.88, lamp, 0, 1)
    c.box(0, 0, h + 2.67, 14.1, 2.89, 0.84, col)
    c.box(-1, 0, h + 3.13, 4.83, 1.29, 0.34, ivory, 0, 6)
    for (let side of [-1, 1])
      for (let k of [-1, 1]) c.box(4 + side * (0.54 + door), 1.4 * k, h + 1.26, 1.08, 0.18, 2.21, col)
    if (j === 0) c.ball(7, 0, h + 1.85, 0.8, 1.45, 1.3, lamp, 1)
    if (j === 3) for (let b of [-1, 1]) c.ball(-7.1, 0.86 * b, h + 1.41, 0.54, 0.52, 0.53, 'ff4b35', 1)
    if (j > 0) c.box(7.71, 0, h + 1.39, 2.11, 1.79, 1.69, iron)
  }
  c.at()
}
