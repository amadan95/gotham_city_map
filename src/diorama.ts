import { Clay, cos, sin, pi, tau } from './clay.ts'
import { sign } from './editions.ts'

export const limestone = 'bca582'
export const cutStone = 'd2bd9d'
export const oldStone = '877d71'
export const copper = '50796c'
export const slate = '434d58'
export const brick = '875344'
export const iron = '393d44'
export const amber = 'd8a363'
export const recess = '38333a'

export const districtPigments: Record<string, readonly string[]> = {}
for (const [names, colors] of [
  [
    ['West End', 'The Bowery', 'East End', 'Chinatown', 'The Cauldron', 'The Narrows', 'Otisburg'],
    ['8f5345', 'a57a61', '775047', 'ae7c60', '95715e', 'a2634e'],
  ],
  [
    ['Old Gotham', 'Cathedral Hill', 'Burnley'],
    ['8d5b4e', '9c6d55', 'a28b72', '7e5750', 'af9071', 'ad795c'],
  ],
  [
    [
      'Gotham Heights',
      'Uptown',
      'North Point',
      'Amusement Mile',
      'Crestwood',
      'Bristol Landing',
      'Quarry Hill',
      'North Ridge',
    ],
    ['a2856b', 'bb9a76', '9e6b54', 'b18c6c', '8a6d60', 'ae9377'],
  ],
  [
    ['Industrial Waterfront', 'Tricorner', 'Halyard', 'Millbrook', 'Somerset', 'Westbank', 'South Ferry'],
    ['884f3e', '92614c', '837363', 'a67755', '776c62', 'a16c55'],
  ],
] as const)
  for (const name of names) districtPigments[name] = colors

// Face a shallow opening toward positive local Y. The jambs and tapered
// arch surround a dark window, with a narrow amber pane inside the reveal.
export function lancet(c: Clay, x: number, y: number, z: number, w: number, h: number, lit: boolean) {
  c.rect(x, y, z + h * 0.38, w, 0.34, h * 0.76, recess)
  c.put('h', x, y, z + h * 0.82, w, 0.32, h * 0.34, recess)
  c.rect(x, y + 0.26, z + h * 0.35, w * 0.63, 0.19, h * 0.63, lit ? amber : '576168', 0, +lit)
  c.rect(x, y + 0.41, z - 0.12, w + 0.83, 0.72, 0.44, oldStone)
  for (const side of [-1, 1]) {
    c.rect(x + side * w * 0.55, y + 0.46, z + h * 0.38, 0.46, 0.49, h * 0.79, cutStone)
    c.rod([x + side * w * 0.55, y + 0.46], [x, y + 0.46], z + h * 0.78, 0.45, cutStone, z + h * 1.05)
  }
  c.rect(x, y + 0.41, z + h * 0.37, 0.22, 0.28, h * 0.7, iron)
}

export function cathedral(c: Clay) {
  c.box(0, 0, 0.46, 31, 46, 0.92, oldStone)
  c.box(0, -2, 9, 19, 38, 18, '9a8a78')
  c.put('r', 0, -2, 22.2, 20.4, 39, 8.9, slate)
  c.box(0, -1, 7, 28, 13, 14, oldStone)
  c.put('r', 0, -1, 17.3, 29, 13.8, 6.8, slate, pi / 2)
  for (const side of [-1, 1]) {
    const x = side * 10.15
    c.box(x, 16.2, 16, 8.5, 10.2, 32, limestone)
    c.box(x, 16.2, 31.8, 9.4, 10.8, 1.38, oldStone)
    c.put('k', x, 16.2, 42.6, 9.3, 9.3, 21.05, slate)
    c.cyl(x, 16.2, 53.6, 0.55, 2.3, '96815e')
    lancet(c, x, 21.25, 18.5, 3.4, 10.7, true)
    // Paired openings articulate the belfry beneath each spire.
    for (const opening of [-1, 1]) {
      c.rect(x + opening * 1.65, 21.66, 27.4, 1.45, 0.28, 5.3, recess)
      c.put('h', x + opening * 1.65, 21.66, 30.2, 1.45, 0.28, 1.45, recess)
      c.rod([x + opening * 1.65, 21.9], [x + opening * 1.65, 21.9], 25, 0.16, oldStone, 30.6)
    }
    for (const wing of [-1, 1]) {
      c.box(x + wing * 3.94, 20.89, 14.1, 1.1, 1.3, 28.2, cutStone)
      c.put('k', x + wing * 3.94, 20.89, 32.05, 2.2, 2.2, 6, slate)
    }
    for (const y of [-18, -11, -5, 4, 10]) {
      c.box(side * 10.34, y, 5, 2.02, 1.14, 10, limestone)
      c.rod([side * 11.5, y], [side * 9.3, y], 7.8, 0.7, oldStone, 15.7)
    }
  }
  c.box(0, 17.7, 11.1, 12.8, 7.7, 22.2, '9a8a78')
  c.put('h', 0, 20.1, 24, 13.4, 4, 5.5, oldStone)
  c.ball(0, 21.7, 15.2, 7.8, 0.81, 7.8, recess)
  c.ball(0, 22.15, 15.2, 6.2, 0.49, 6.2, 'b97d57', 1)
  for (let j = 0; j < 10; j++) {
    const angle = (j * tau) / 10
    c.rod([0, 22.42], [2.96 * cos(angle), 22.42], 15.2, 0.21, oldStone, 15.2 + 2.96 * sin(angle))
    const next = ((j + 1) * tau) / 10
    c.rod([2.96 * cos(angle), 22.42], [2.96 * cos(next), 22.42], 15.2 + 2.96 * sin(angle), 0.16, oldStone, 15.2 + 2.96 * sin(next))
  }
  lancet(c, 0, 21.65, 0.7, 5.2, 8.85, false)
  for (let step = 0; step < 3; step++)
    c.box(0, 24.45 - step * 0.77, 0.16 + step * 0.32, 12, 1.25, 0.33, cutStone)
}

export function civicHall(c: Clay) {
  c.box(0, 0, 0.48, 42, 31, 0.96, oldStone)
  c.rect(0, 0, 9, 37, 25, 18, limestone, 0, 23)
  c.box(0, 0, 17.7, 39.2, 27.3, 1.51, cutStone)
  c.box(0, 0, 19.3, 36.5, 24.8, 1.94, slate)
  c.cyl(0, 0, 23.7, 19.1, 7.05, oldStone)
  c.cyl(0, 0, 26.8, 20.4, 0.73, cutStone)
  c.ball(0, 0, 27.1, 20.4, 20.4, 17.8, copper)
  c.cyl(0, 0, 36.9, 2.9, 3, bronzeStone)
  c.ball(0, 0, 38.67, 1.31, 1.31, 1.69, amber, 1)
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    c.box(9.6 * cos(a), 9.6 * sin(a), 24, 0.52, 1.25, 3.87, amber, a, 1)
    for (let k = 0; k < 5; k++) {
      const u = (k * pi) / 10
      const v = ((k + 1) * pi) / 10
      c.rod(
        [10.22 * cos(u) * cos(a), 10.22 * cos(u) * sin(a)],
        [10.22 * cos(v) * cos(a), 10.22 * cos(v) * sin(a)],
        27.1 + 8.94 * sin(u),
        0.35,
        '6f9481',
        27.1 + 8.94 * sin(v),
      )
    }
  }
  c.box(0, 13.3, 16, 27, 8, 1.4, cutStone)
  c.put('h', 0, 13.2, 18.72, 26.5, 7.8, 4.2, limestone)
  for (let j = -3; j <= 3; j++) {
    c.cyl(j * 3.68, 15, 8.73, 1.54, 13.7, cutStone)
    c.cyl(j * 3.68, 15, 14.96, 2.14, 0.7, oldStone)
    if (j < 3) lancet(c, j * 3.68 + 1.84, 12.6, 3, 1.7, 8.7, true)
  }
  for (let j = 0; j < 5; j++) c.box(0, 20.4 - j * 1.39, 0.22 + j * 0.47, 27.8, 1.61, 0.5, cutStone)
}

const bronzeStone = '8e7259'
export function clockTower(c: Clay) {
  c.rect(0, 0, 10.5, 16.5, 16.5, 21, brick, 0, 24)
  c.box(0, 0, 20.8, 18, 18, 1.3, oldStone)
  c.box(0, 0, 28, 13, 13, 14.2, limestone)
  c.box(0, 0, 35.2, 14.3, 14.3, 0.93, cutStone)
  c.put('r', 0, 0, 40.6, 15, 15, 10.6, slate)
  c.cyl(0, 0, 46.85, 0.4, 3.1, bronzeStone)
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) c.box(s * 6.12, k * 6.13, 27, 1.45, 1.45, 14.3, oldStone)
    c.ball(0, s * 6.57, 27.8, 8.56, 0.67, 8.56, recess)
    c.ball(0, s * 6.91, 27.8, 6.85, 0.29, 6.85, amber, 1)
    c.rod([0, s * 7.1], [s * 1.65, s * 7.1], 27.8, 0.25, iron, 26.68)
    c.rod([0, s * 7.1], [s * 0.73, s * 7.1], 27.8, 0.23, iron, 30.35)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      c.ball(2.75 * sin(a), s * 7.11, 27.8 + 2.75 * cos(a), 0.31, 0.1, 0.34, iron)
    }
    c.ball(s * 6.55, 0, 27.8, 0.65, 8.43, 8.43, recess)
    c.ball(s * 6.88, 0, 27.8, 0.29, 6.8, 6.8, amber, 1)
    c.rod([s * 7.07, 0], [s * 7.07, 1.74], 27.8, 0.24, iron, 26.64)
    c.rod([s * 7.07, 0], [s * 7.07, -0.48], 27.8, 0.22, iron, 30.62)
  }
}

export function icePavilion(c: Clay) {
  c.box(0, 0, 0.5, 33, 26, 1, oldStone)
  c.box(0, 0, 5.1, 27, 20, 9.4, '708694')
  c.put('r', 0, -2, 12, 28, 17, 8.1, '80b6c1')
  for (const s of [-1, 1]) {
    c.put('h', s * 8, 6.3, 10, 12.8, 13, 10.7, 'a7c9cc')
    for (let j = 0; j < 4; j++) {
      const x = s * (2.9 + j * 2.3)
      const z = 13 + j * 1.82
      c.put('k', x, -5.5 - j, z, 3.1, 4.6, 7 + 2.1 * j, j % 2 ? '87c4ce' : 'b0d5db', j * 0.21)
      c.rod([x, 10.08], [x * 0.77, 10.08], 1, 0.39, cutStone, 8.7 + 0.68 * j)
      c.rect(x, 10.03, 4.49, 1.52, 0.26, 5.93, '8ac2cc', 0, 1)
    }
  }
  c.box(0, 10.18, 3.6, 5.1, 0.62, 6.34, recess)
  c.box(0, 11.93, 7.05, 7.57, 3.25, 0.74, cutStone)
  sign(c, 'ICEBERG', 0, 13.48, 7.3, 0.37, 'b0e0dc')
  for (let j = 0; j < 3; j++) c.box(0, 14.55 - j * 0.66, 0.14 + j * 0.25, 9.8, 0.74, 0.32, cutStone)
}

export function estateHouse(c: Clay, institutional = false) {
  const wall = institutional ? '896252' : '998171'
  const width = institutional ? 85 : 68
  c.box(0, 0, 0.9, width + 2, 27.8, 1.8, oldStone)
  c.box(0, -1, 13.5, width, 25, 27, wall, 0, 15)
  c.box(0, -1, 26.8, width + 1.2, 26.2, 0.83, cutStone)
  c.put('r', 0, -0.75, 33, 26.25, width + 0.6, 12.6, slate, pi / 2)
  for (const z of [3.9, 15.08, 26.35]) c.box(0, -1, z, width + 0.69, 25.35, 0.45, limestone)
  for (const side of [-1, 1]) {
    for (const x of [0.095 * width, 0.22 * width, 0.33 * width]) {
      const u = side * x
      c.box(u, 8.47, 32.8, 3.72, 4.37, 4.15, wall, 0, 15)
      c.put('r', u, 8.89, 35.42, 4.21, 4.31, 2.42, slate)
      c.rect(u, 10.74, 32.9, 1.68, 0.24, 2.33, amber, 0, 1)
    }
    for (const [x, y, w, h] of [
      [0.26 * width, 8.4, 14, 31.4],
      [0.43 * width, 1.8, 11.6, 29.6],
    ]) {
      c.box(side * x, y, h / 2, w, 12.8, h, wall, 0, 15)
      c.box(side * x, y, h, w + 0.55, 13.2, 1.1, limestone)
      c.put('r', side * x, y, h + 5.4, w + 0.87, 13.8, 10.75, slate)
      for (const level of [5.4, 16.6, 25.2])
        lancet(c, side * x, y + 6.44, level, 3.8, level === 25.2 ? 4.05 : 6.9, true)
      for (const edge of [-1, 1])
        c.box(side * x + edge * w * 0.48, y + 6.41, h * 0.49, 0.62, 0.63, h * 0.98, cutStone)
    }
    for (const x of [0.11 * width, 0.32 * width]) {
      lancet(c, side * x, 11.58, 6.4, 3.5, 6.2, true)
      lancet(c, side * x, 11.58, 16.1, 3.5, 6.2, true)
    }
    c.box(side * width * 0.19, -5.55, 37.6, 3.4, 3.9, 13.2, brick, 0, 15)
    c.box(side * width * 0.19, -5.55, 43.9, 4, 4.45, 1.05, oldStone)
  }
  const top = institutional ? 45 : 34.4
  c.box(0, 9.2, top / 2, 12, 13, top, wall, 0, 15)
  c.box(0, 9.2, top, 12.6, 13.4, 0.89, cutStone)
  c.put(institutional ? 'k' : 'r', 0, 9.2, top + 6, 13, 13.7, 12.8, slate)
  lancet(c, 0, 15.78, 16.9, 4.9, 8.8, true)
  if (institutional) {
    c.ball(0, 15.95, 37.6, 8.47, 0.66, 8.47, recess)
    c.ball(0, 16.4, 37.6, 6.82, 0.32, 6.82, amber, 1)
    c.rod([0, 16.61], [1.58, 16.61], 37.6, 0.27, iron, 38.45)
    c.rod([0, 16.61], [-0.72, 16.61], 37.6, 0.23, iron, 39.8)
  }
  c.box(0, 16.72, 9.7, 14, 4.75, 0.85, limestone)
  lancet(c, 0, 15.86, 1.5, 5.55, 7.75, true)
  for (let j = 0; j < 4; j++) c.box(0, 20.15 - j * 1.06, 0.24 + j * 0.45, 13.6, 1.16, 0.53, cutStone)
}

export function gardenGlasshouse(c: Clay, warm = false) {
  const pane = warm ? '89856a' : '648e7b'
  const frame = '405b50'
  c.box(0, 0, 0.54, 74, 29, 1.08, oldStone)
  for (const [x, w, d, h] of [
    [-24, 23.6, 23.1, 12],
    [0, 26.4, 26.4, 17],
    [24, 23.6, 23.1, 12],
  ]) {
    c.box(x, 0, h / 2, w, d, h, frame)
    c.rect(x, 0, h * 0.58, w - 1.12, d + 0.38, h * 0.69, pane)
    c.box(x, 0, h, w + 0.36, d + 0.22, 0.86, frame)
    c.put('v', x, 0, h, w, d, d * 0.46, pane)
    for (const s of [-1, 1])
      for (let j = -2; j <= 2; j++) {
        const u = x + j * w * 0.185
        c.box(u, s * d * 0.505, h * 0.51, 0.52, 0.62, h * 0.95, frame)
        c.rect(
          u + w * 0.09,
          s * (d * 0.5 + 0.25),
          h * 0.54,
          w * 0.132,
          0.21,
          h * 0.56,
          warm ? 'ca9e62' : '83a487',
          0,
          +(j % 2 === 0),
        )
      }
    for (let j = 0; j <= 6; j++) c.put('v', x + (j / 6 - 0.5) * w, 0, h, 0.62, d + 0.33, d * 0.47, frame)
  }
  c.box(0, 14.36, 4, 9.91, 2.1, 7.75, frame)
  c.rect(0, 15.53, 4.28, 7.02, 0.31, 5.98, warm ? amber : '9db68e', 0, 1)
  c.rect(0, 15.72, 4.33, 0.42, 0.28, 6.11, frame)
}
