import { Clay, cos, sin, tau, dist, clamp, rng, type P } from './clay.ts'
import { ivory, iron, wine, slate, lamp, mint, gold, brick, coal } from './models.ts'
import { inside, type Id } from './data.ts'

import { parkRow, sculpt } from './scale.ts'
export type Stroke = [a: P, b: P, width: number]
export class Streets {
  strokes: Stroke[] = []
  names: { name: string; a: P; b: P; major: boolean; width: number }[] = []
  add(path: P[], width: number, name = '', major = false) {
    for (let i = 1; i < path.length; i++) {
      this.strokes.push([path[i - 1], path[i], width])
      if (name) this.names.push({ name, a: path[i - 1], b: path[i], major, width })
    }
  }
}
export function ridge(c: Clay, land: P[], early: boolean, streets: Streets) {
  if (!land.length) return
  // The escarpment continues beyond the design rectangle on the mainland.
  const roads: P[] = [
    [-590, 731],
    [-315, 638],
    [-142, 456],
    [-15, 301],
    [77, 150],
    [211, 60],
    [401, 15],
    [640, -28],
    [875, 20],
    [1180, 2],
    [1470, -32],
  ]
  c.at(0, 0, 0, 1, -1)
  function route(points: P[], width: number, color: string) {
    c.path(points, -0.023, width, color)
    streets.add(points, width)
  }
  route(roads, early ? 1.7 : 2.65, early ? '477f8f' : '978775')
  if (!early) {
    route(
      [
        [-450, 867],
        [-242, 699],
        [-116, 653],
        [-21, 525],
        [99, 489],
      ],
      1.68,
      'ae906e',
    )
    route(
      [
        [481, 137],
        [455, 87],
        [401, 15],
        [396, -49],
        [448, -203],
        [437, -379],
      ],
      1.72,
      'ae906e',
    )
    route(
      [
        [640, -28],
        [705, 5],
        [742, 32],
        [734, 92],
      ],
      1.45,
      'ae906e',
    )
  }
}
export function streetCorner(c: Clay, v: Id) {
  c.at(695, 675, 0, sculpt, 15.66)
  // Pressed paving stones, lit ticket frames and a run of brickwork on the theatre.
  for (let j = 0; j < 3; j++)
    for (let i = -7; i <= 7; i++)
      c.box(
        1.5 * i + (j % 2) * 0.58,
        17.37 + j * 0.58,
        0.235,
        1.48,
        0.56,
        0.28,
        (i + j) % 2 ? 'bba894' : 'ae9882',
      )
  for (let s of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++) {
        const h = 2.8 + i * 1.06
        c.rect(
          s * 11,
          j * 3.15 - 6 + (i % 2) * 0.83,
          h,
          0.11,
          2.98,
          0.91,
          (i * 3 + j * 7) % 3 ? 'a54c3e' : 'b65a43',
        )
      }
    for (let j = 0; j < 2; j++) {
      const x = s * (2.7 + j * 2.3)
      c.rect(x, 10.04, 3.1, 0.095, 0.12, 2.6, iron)
      c.rect(x, 10.05, 3.56, 1.89, 0.11, 0.092, iron)
      c.rect(x, 10.06, 2.32, 0.56, 0.12, 0.087, ivory)
    }
    c.box(s * 8.99, 10.37, 3.55, 1.37, 0.26, 2.33, iron)
    c.rect(s * 8.99, 10.52, 3.55, 1.14, 0.12, 1.92, s < 0 ? mint : wine)
    c.ball(s * 8.99, 10.61, 3.92, 0.63, 0.11, 0.59, gold)
    for (let j = 0; j < 3; j++) c.rect(s * 8.99, 10.64, 3.22 - j * 0.18, 0.86, 0.12, 0.07, ivory)
    c.box(s * 5.54, -5.54, 14.04, 3.64, 4.53, 1.74, iron)
    for (let j = -2; j <= 2; j++) c.rect(s * 5.54 + j * 0.55, -5.54, 14.97, 0.23, 3.5, 0.16, slate)
  }
  for (let k = -1; k < 2; k++) c.cyl(9.11, k * 3 - 4, 14.19, 0.89, 2.2, slate)
  c.cyl(-8, -7.53, 14.32, 0.42, 2.9, iron)
  for (let j = 0; j < 9; j++) c.rect(5 + j * 0.98, 21.8, 0.49, 0.45, 2.46, 0.11, ivory)
  for (let j = -2; j <= 2; j++) {
    c.cyl(-13, 21 + j * 0.17, 0.53, 0.12, 0.02, iron)
  }
  if (v !== 'dark-knight')
    for (let j = 0; j < 3; j++) {
      c.at(...parkRow(-32 + j * 7.16, 4), 0, sculpt, 12.43 + j * 0.39)
      const h = 11 + j * 2
      c.box(0, -2, h / 2, 6.97, 16, h, [brick, 'b58a6b', wine][j])
      c.box(0, -2, h, 7.18, 16.67, 0.67, ivory)
      c.box(0, -2, h + 0.38, 6.5, 15, 0.45, slate)
      for (let s of [-1, 1]) {
        for (let k = 0; k < 3; k++)
          c.box(
            s * 1.54,
            6,
            2.41 + k * 3,
            1.92,
            0.45,
            2.3,
            (k + s + j) % 2 ? lamp : iron,
            0,
            (k + s + j) % 2 ? 1 : 0,
          )
        c.cyl(s * 2.52, -7, h + 0.88, 1.16, 2.77, brick)
      }
      for (let k = 0; k < 5; k++)
        c.box((k - 2) * 1.34, 6.73, 4.1, 1.35, 2.04, 0.59, k % 2 ? ivory : [mint, wine, gold][j])
      c.box(0, 6, 1.8, 1.19, 0.7, 3.4, iron)
    }
}
