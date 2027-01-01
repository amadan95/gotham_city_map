import { sculpt, onCampus } from './scale.ts'
import { Clay, pi, tau, sin, cos, rng, type P } from './clay.ts'
import { iron, ivory, gold, coal, mint, brick, wine, lamp, slate } from './models.ts'
import type { Id } from './data.ts'
const pewter = '829290',
  basalt = '333d49',
  jade = '50cbac',
  blue = '8fd9e4',
  ice = 'cedfe3',
  rust = 'a45437',
  steel = '526775',
  dark = '172539',
  amber = 'ff9f42',
  red = 'ff4842'
export const editions = ['asylum', 'city', 'knight', 'begins', 'dark-knight', 'rises']
export const palette: Record<string, [string, string, string, string, string]> = {
  asylum: ['415649', '788374', '93ae87', '284740', '45655a'],
  city: ['4c4a50', '605857', '777471', '494e65', '82735c'],
  knight: ['343942', '53545b', '695455', '1c3842', '66544a'],
  begins: ['655040', '7f6550', '9c7351', '413d30', '80644c'],
  'dark-knight': ['596773', '667985', '869199', '304a5b', '718585'],
  rises: ['777d84', '757b84', '918c86', '465567', '888889'],
}
// A small alphabet of raised opal-glass strokes. Horizontal runs are fused
// into single strips so the fascia is still readable from the next block.
const signs: Record<string, number[]> = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  W: [17, 17, 17, 21, 21, 27, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
}
export function sign(
  c: Clay, word: string, x: number, y: number, h: number, u: number, tint: string,
  finish = { board: basalt, trim: pewter, litBoard: false, litText: true },
) {
  const b = u * 0.665,
    width = word.length * 6 * b + 1
  c.box(x, y, h, width, 1, 6.3 * u, finish.board, 0, +finish.litBoard)
  for (let a of [-1, 1]) c.box(x, y + 0.57, h + a * 2.9 * u, width, 0.22, 0.2 * u, finish.trim)
  for (let [j, ch] of [...word].entries())
    for (let row = 0; row < 7; row++) {
      const bits = signs[ch][row]
      for (let col = 0; col < 5; col++)
        if (bits & (16 >> col)) {
          let i = col
          while (i < 4 && bits & (8 >> i)) i++
          c.rect(
            x + ((j - (word.length - 1) / 2) * 6 + (i + col) / 2 - 2) * b,
            y + 0.6,
            h + (3 - row) * b,
            (1 + i - col) * b,
            0.34,
            b * 1.01,
            tint,
            0,
            +finish.litText,
          )
          col = i
        }
    }
}
function face(c: Clay, x: number, y: number, z: number, r: number) {
  c.ball(x, y, z, 2 * r, 1.8, 2 * r, basalt)
  c.ball(x, y + 0.68, z, 1.73 * r, 1, 1.73 * r, 'ffd898', 1)
  for (let i = 0; i < 12; i++)
    c.ball(x + sin((i * pi) / 6) * r * 0.72, y + 1.28, z + cos((i * pi) / 6) * r * 0.72, 0.5, 0.45, 0.5, iron)
  c.rod([x, y + 1.3], [x + 0.49 * r, y + 1.3], z, 0.58, coal, z + 0.22 * r)
  c.rod([x, y + 1.3], [x - 0.23 * r, y + 1.3], z, 0.51, coal, z + 0.59 * r)
}
function steps(c: Clay, y: number, w: number) {
  for (let i = 0; i < 7; i++) c.box(0, y - i * 0.98, i * 0.58 + 0.31, w - i * 0.38, 1.59, 0.68, 'ada894')
}
function bays(
  c: Clay,
  x: number,
  y: number,
  w: number,
  d: number,
  z: number,
  h: number,
  color: string,
  lit: string,
  cols = 7,
  floors = 4,
) {
  c.box(x, y, z + h / 2, w, d, h, color)
  for (let a of [-1, 1]) {
    for (let i = 0; i < cols; i++) {
      let u = (i + 0.5) / cols - 0.5
      c.rect(x + w * u, y + a * d * 0.5, z + h * 0.5, (w / cols) * 0.62, 0.37, h * 0.87, dark)
      c.rect(x + a * w * 0.5, y + d * u, z + h * 0.5, 0.41, (d / cols) * 0.58, h * 0.87, dark)
      for (let j = 0; j < floors; j++) {
        const b = z + ((0.75 + j) * h) / (floors + 0.5)
        if ((i * 9 + j * 7 + cols) % 11 < 5)
          c.rect(
            x + w * u,
            y + a * (d * 0.5 + 0.2),
            b,
            (w / cols) * 0.49,
            0.32,
            (0.53 * h) / floors,
            lit,
            0,
            1,
          )
        if ((i * 5 + j * 9) % 13 < 4)
          c.rect(
            x + a * (w * 0.5 + 0.22),
            y + d * u,
            b,
            0.34,
            (d / cols) * 0.49,
            (0.52 * h) / floors,
            lit,
            0,
            1,
          )
      }
    }
  }
  for (let i = 1; i < floors; i++)
    c.rect(
      x,
      y,
      z + (h * (i + 0.25)) / (floors + 0.5),
      w + 0.7,
      d + 0.7,
      Math.min((h / floors) * 0.15, 1.13),
      color,
    )
  for (let i of [0, h]) c.box(x, y, z + i, w + 1, d + 1, 1.35, pewter)
}
function gothic(c: Clay, x: number, y: number, w: number, h: number) {
  bays(c, x, y, w, w, 0, h, '696b63', 'e9ac64', 3, 5)
  c.put('h', x, y, h + w * 0.64, w + 2, w + 2, w * 1.4, '2e4a49')
  c.cyl(x, y, h + w * 1.5, 0.66, 8, pewter)
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      c.cyl(x + w * 0.47 * a, y + w * 0.47 * b, h - 1, 2.7, 9, '8f9282')
      c.put('k', x + w * 0.47 * a, y + w * 0.47 * b, h + 7, 3, 3, 8, '26453f')
    }
}
function arch(c: Clay, x: number, y: number, z: number, r: number, clr: string) {
  for (let i = 0; i < 12; i++) {
    let a = (i * pi) / 12,
      b = a + pi / 12
    c.rod([x + r * cos(a), y], [x + r * cos(b), y], z + r * sin(a), 1.26, clr, z + r * sin(b))
  }
}
export function conservatory(c: Clay) {
  c.cyl(0, 0, 8, 43, 16, steel)
  c.ball(0, 0, 16, 44, 44, 43, '52baa9', 11)
  for (let k = 0; k < 18; k++) {
    let a = (k * tau) / 18
    c.rod([22 * cos(a), 22 * sin(a)], [22 * cos(a), 22 * sin(a)], 0, 1.42, pewter, 16)
    for (let j = 0; j < 9; j++) {
      let q = (j * pi) / 18,
        b = ((j + 1) * pi) / 18
      c.rod(
        [22.4 * cos(a) * cos(q), 22.4 * sin(a) * cos(q)],
        [22.4 * cos(a) * cos(b), 22.4 * sin(a) * cos(b)],
        16 + 22 * sin(q),
        0.83,
        basalt,
        16 + 22 * sin(b),
      )
    }
  }
  c.cyl(0, 0, 38, 9, 3, pewter)
  c.cyl(0, 0, 41, 6, 5, jade, 1)
  c.put('k', 0, 0, 45, 10, 10, 5, iron)
  for (let s of [-1, 1]) {
    bays(c, s * 33, 0, 29, 22, 0, 9, pewter, jade, 5, 1)
    c.ball(33 * s, 0, 9, 29, 22, 21, '619f97', 11)
    for (let j = -4; j <= 4; j++) arch(c, 33 * s, j * 2, 9, 14.5, iron)
  }
  c.box(0, 21, 7, 17, 10, 14, steel)
  arch(c, 0, 26, 9, 6, pewter)
  for (let i = -2; i <= 2; i++) c.box(i * 1.94, 26, 7, 1.39, 0.48, 7, jade, 0, 1)
  steps(c, 31, 16)
}
function mansion(c: Clay) {
  bays(c, 0, 0, 74, 24, 0, 26, '7c695d', lamp, 15, 4)
  c.put('h', 0, 0, 34, 75, 27, 20, '314742')
  for (let s of [-1, 1]) {
    gothic(c, s * 32, 5, 17, 37)
    gothic(c, s * 17, 10, 10, 29)
    for (let j = 0; j < 3; j++) c.cyl(s * (7 + 4 * j), -6, 36, 2.4, 15, brick)
  }
  gothic(c, 0, 10, 19, 52)
  face(c, 0, 20, 42, 6.7)
  arch(c, 0, 20, 11, 5, ivory)
  steps(c, 27, 19)
  for (let i = -2; i <= 2; i++) c.rect(i * 2, 19.9, 7, 1.5, 0.7, 12, coal)
}
export function campusBlock(c: Clay, id: string) {
  if (id === 'arkham') {
    mansion(c)
    return
  }
  if (id === 'glass') {
    conservatory(c)
    return
  }
  if (id === 'gate') {
    for (let s of [-1, 1]) {
      gothic(c, s * 13, 0, 9, 18)
      for (let k = 0; k < 7; k++) c.cyl(s * (k + 1) * 1.33, 0, 5, 0.54, 10, iron)
    }
    arch(c, 0, 0, 12, 10, pewter)
    sign(c, 'ARKHAM', 0, 1, 16, 0.67, ivory)
    return
  }
  const clinic = id === 'medical',
    prison = id === 'prison'
  bays(c, 0, -8, 66, 25, 0, clinic ? 19 : 26, clinic ? '908e7b' : '655e56', clinic ? jade : lamp, 14, 4)
  for (let s of [-1, 1]) {
    bays(c, 24 * s, 9, 17, 36, 0, 21, steel, clinic ? jade : amber, 5, 3)
    for (let j = -2; j <= 2; j++) c.put('h', 24 * s, 9 + j * 6, 23, 17, 7, 6, '405652')
    if (prison) gothic(c, 30 * s, 24, 9, 27)
    else {
      c.cyl(s * 20, -11, 23, 6, 42, brick)
      c.cyl(s * 20, -11, 44, 7, 2, pewter)
    }
  }
  if (clinic) {
    c.box(0, 6, 22, 12, 2, 3, 'ef4b38', 0, 1)
    c.box(0, 6, 22, 3, 2, 12, 'ef4b38', 0, 1)
  } else if (!prison) {
    gothic(c, 0, 5, 18, 34)
    face(c, 0, 14.7, 27, 5)
    sign(c, 'INTAKE', 0, 15, 14, 0.7, amber)
  } else {
    for (let j = -7; j <= 7; j++) c.cyl(j * 2, 23, 7, 0.54, 14, iron)
    c.box(0, 23, 14, 30, 1, 1, iron)
  }
  steps(c, 21, 20)
}
function wonder(c: Clay) {
  c.cyl(0, 0, 7, 57, 14, iron)
  c.cyl(0, 0, 15, 47, 3, rust)
  c.cyl(0, 0, 71, 15, 112, '3d474a')
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12,
      pt = (r: number, b = a): P => [r * cos(b), r * sin(b)]
    c.rod(pt(24), pt(10), 13, 2.4, pewter, 44)
    c.rod(pt(10), pt(8), 44, 1.72, '9d8562', 121)
    c.rod(pt(8), pt(22), 104, 1.82, '8d826b', 124)
    for (let k = 0; k < 6; k++) {
      const r = 10 - k * 0.32
      c.rod(pt(r), pt(r - 0.32, a + pi / 6), 43 + k * 11, 0.69, steel, 54 + k * 11)
    }
    c.rod(pt(17), pt(5), 135, 1.53, gold, 151)
    c.cyl(...pt(21), 128, 1, 8, amber, 1)
  }
  for (let k = 0; k < 7; k++) c.cyl(0, 0, 43 + k * 11, 22 - k * 0.5, 1.75, iron)
  for (let [z, r, h, col] of [
    [121, 34, 4, basalt],
    [124, 47, 3, pewter],
    [127, 41, 5, 'ffc666'],
    [130, 48, 2, basalt],
    [132, 41, 3, steel],
    [135, 35, 3, '8f6d4c'],
  ] as const)
    c.cyl(0, 0, z, r, h, col, col === 'ffc666' ? 1 : 0)
  c.ball(0, 0, 136, 34, 34, 21, '598284')
  for (let i = 0; i < 5; i++) {
    const a = (pi * i) / 4
    c.rod([22 * cos(a), 22 * sin(a)], [11 * cos(a), 11 * sin(a)], 126, 1.4, pewter, 143)
  }
  c.cyl(0, 0, 151, 8, 10, iron)
  c.cyl(0, 0, 161, 1.83, 19, pewter)
  c.ball(0, 0, 171, 2, 2, 3, red, 1)
}
function knightTower(c: Clay) {
  for (let i = 0; i < 5; i++) c.box(0, 1, i * 0.61 + 0.28, 66 - i * 2, 51 - i * 2, 0.66, steel)
  bays(c, 0, 0, 55, 41, 0, 31, '394857', blue, 11, 4)
  bays(c, 0, 0, 31, 27, 31, 99, steel, 'ffce83', 9, 15)
  for (let s of [-1, 1]) {
    bays(c, 19 * s, 1, 12, 32, 29, 61, '515862', blue, 3, 10)
    for (let d of [-1, 1]) {
      c.box(13 * s, 12 * d, 77, 4, 5, 124, '99a394')
      c.box(20 * s, 16 * d, 61, 3, 4, 70, 'b7af93')
      c.rod([14 * s, 12 * d], [28 * s, 17 * d], 83, 3, pewter, 102)
      c.put('h', s * 13, 12 * d, 142, 6, 6, 17, pewter)
      c.rod([6 * s, 6 * d], [10 * s, 9 * d], 151, 2.2, ice, 164)
    }
  }
  for (let i = -2; i <= 2; i++) c.box(i * 4.2, 14, 83, 1.5, 1.64, 106, 'aaa38c')
  c.box(0, 0, 133, 24, 24, 5, pewter)
  bays(c, 0, 0, 16, 16, 134, 14, steel, blue, 4, 2)
  c.box(0, 0, 150, 13, 13, 6, blue, 0, 1)
  c.put('h', 0, 0, 158, 14, 14, 11, steel)
  c.cyl(0, 0, 165, 0.83, 12, pewter)
  for (let s of [-1, 1]) {
    // Paired flying buttresses, stepped wing tips and a crenellated parapet.
    for (let j = 0; j < 4; j++) {
      const x = s * (20 + j * 2.5)
      c.rod([s * (15 + j * 1.3), 14], [x, 18 + j * 0.6], 72 + j * 3, 2.54, '9ca49e', 96 + j * 2)
      c.rod([x, 18 + j * 0.6], [s * (26 + j * 2.9), 18 + j * 0.6], 96 + j * 2, 1.8, steel, 100 + j * 2)
      c.ball(x, 18 + j * 0.6, 96 + j * 2, 2.81, 2.87, 2.91, 'b6a886')
      c.box(s * (25 - j * 3.3), 20.7, 16, 1.26, 2.2, 32, '8c9897')
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (5 + j * 4)
      c.box(x, 14.6, 107, 1.25, 1.42, 17, '8e9b91')
      c.box(x, 14.78, 132, 1.76, 1.92, 11 - j * 3, blue, 0, 1)
    }
    c.rod([s * 3, 6], [s * 10, 7], 149, 1.76, 'c5fff6', 162, 1)
    c.box(s * 10, 21, 12, 3, 3, 24, pewter)
    c.box(s * 10, 22.4, 15, 0.81, 0.94, 18, blue, 0, 1)
    c.rod([s * 3, 21], [s * 12, 21], 18, 1.82, ivory, 29)
  }
  c.box(0, 20.8, 9, 14, 2, 17, dark)
  for (let j = -2; j <= 2; j++) c.box(2.43 * j, 22, 8, 1.6, 1.16, 13, blue, 0, 1)
  sign(c, 'WAYNE', 0, 16, 119, 1.22, 'c5f7ee')
  steps(c, 30, 24)
}
function board(c: Clay, id: string, modern = false) {
  if (id === 'panessa') {
    for (let i = -1; i <= 1; i++) {
      bays(c, i * 24, 0, 22, 39, 0, 18, '925c49', amber, 4, 2)
      if (modern) {
        c.put('l', 24 * i, 0, 18, 40, 22.5, 17, '617987', pi / 2)
        for (let j = -3; j <= 3; j++) arch(c, 24 * i, j * 6, 17, 10, pewter)
      } else c.put('h', 24 * i, 0, 21, 23, 41, 9, '616463')
    }
    for (let s of [-1, 1]) for (let j = 0; j < 3; j++) c.cyl(s * (7 + j * 7), 15, 25, 1, 15, iron)
    sign(c, 'PANESSA', 0, 16, 30, 1.45, 'ff7140')
    c.cyl(26, -12, 27, 3, 20, gold)
    c.ball(26, -12, 38, 13, 13, 13, ivory)
    c.cyl(26, -12, 38, 13.8, 1, rust)
    return
  }
  if (id === 'gcpd') {
    bays(c, 0, 0, 54, 38, 0, 21, '4d6478', blue, 10, 4)
    c.box(0, 0, 22, 56, 40, 2, steel)
    bays(c, 6, -6, 25, 21, 23, 10, iron, blue, 6, 2)
    for (let j = -3; j <= 3; j++) c.box(j * 6, 19, 10, 1.64, 2, 22, '879eaa')
    c.cyl(-14, -4, 24, 17, 2, basalt)
    for (let x of [-1, 1]) c.box(-14 + x * 2, -4, 25, 1.1, 8, 0.4, ivory)
    c.box(-14, -4, 25, 5, 1, 0.4, ivory)
    sign(c, 'GCPD', 0, 20, 18, 1.24, blue)
    c.cyl(6, -4, 34, 6, 5, slate)
    return
  }
  bays(c, 0, 0, 51, 32, 0, 27, '75463b', amber, 10, 4)
  if (modern) {
    for (let i = -2; i <= 2; i++) {
      c.put('l', i * 10, 0, 29.5, 11.18, 32, 1.5, steel, 0, 0, Math.atan(0.5))
      c.rect(i * 10 + 4, 0, 29, 1.8, 31, 4, 'eb873c', 0, 1)
    }
    for (const side of [-1, 1]) c.box(side * 32, 16, 13, 1.2, 1.2, 26, rust)
    c.box(0, 16, 26, 66, 2, 2, 'c46f36')
  } else for (let i = -2; i <= 2; i++) c.put('h', i * 10, 0, 29, 11, 32, 8, iron)
  for (let i of [-1, 1]) {
    c.cyl(i * 19, -7, 33, 8, 66, id === 'ace' ? ivory : '793e33')
    for (let j = 0; j < 4; j++) c.cyl(i * 19, -7, 63 - 6 * j, 8.5, 2.1, id === 'ace' ? red : steel)
    c.cyl(32 * i, 6, 12, 14, 24, iron)
    c.ball(32 * i, 6, 24, 14, 14, 8, pewter)
    c.rod([32 * i, 6], [19 * i, -7], 20, 4, 'b57148', 19)
  }
  sign(c, id === 'ace' ? 'ACE' : 'STEEL', 0, 17, 21, 1.6, id === 'ace' ? jade : amber)
  if (id === 'mill') {
    c.box(0, 18.1, 9, 18, 4, 18, basalt)
    c.box(0, 20, 7, 13, 1.62, 13, coal)
    for (let i = -4; i <= 4; i++) c.box(i * 1.45, 21, 7, 0.51, 0.44, 12, 'b36539')
    arch(c, 0, 20.4, 10, 8.6, 'ea773d')
    for (let i = 0; i <= 16; i++) {
      const a = (i * pi) / 16
      c.ball(8.7 * cos(a), 21.26, 10 + 8.7 * sin(a), 1.21, 1.1, 1.21, i % 2 ? red : amber, 1)
    }
    for (let s of [-1, 1]) {
      c.box(17 * s, 16.61, 9, 1.45, 1.85, 13, iron)
      c.rod([s * 17, 17], [s * 8, 17], 15, 1.2, iron, 31)
      c.rod([s * 23, 17], [s * 7, 17], 11, 1.63, rust, 29)
      c.rod([s * 15, 17], [s * 24, 17], 19, 1.62, rust, 28)
      c.cyl(s * 28, -11, 9, 7, 18, steel)
      c.cyl(s * 28, -11, 18, 8, 2, gold)
    }
  } else {
    for (let j = -2; j <= 2; j++) {
      c.rod([j * 4, 16], [j * 4, 20], 12, 2.36, steel, 12)
      c.rod([j * 4, 20], [j * 4, 20], 12, 2.36, steel, 2)
      c.cyl(j * 4, 20, 10, 2.63, 0.9, j % 2 ? jade : amber, 1)
    }
  }
  if (id === 'mill')
    for (let i = 0; i < 21; i++)
      c.ball(-24 + i * 2.4, 16.9, 32 + 5 * sin((i * pi) / 20), 1.4, 1.4, 1.4, i % 2 ? red : amber, 1)
}

function trading(c: Clay) {
  const stone = 'd5bda0'
  bays(c, 0, 0, 58, 37, 0, 31, stone, amber, 14, 5)
  for (let s of [-1, 1]) {
    bays(c, s * 20, 0, 14, 30, 31, 32, stone, lamp, 4, 6)
    bays(c, s * 17, 0, 9, 24, 63, 14, stone, lamp, 3, 3)
  }
  bays(c, 0, 0, 31, 29, 31, 69, stone, amber, 9, 12)
  for (let j = -3; j <= 3; j++) c.box(j * 4, 15, 68, 1, 1.2, 78, ivory)
  for (let j = 0; j < 3; j++) bays(c, 0, 0, 28 - j * 5, 26 - j * 5, 100 + j * 7, 7, stone, lamp, 5, 1)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      c.box(s * (13 + j * 4), 18.7, 15, 1.25, 1.33, 29, ivory)
      c.box(s * (12 + j * 2), 14, 54, 1.35, 2.5, 34 - j * 4, ivory)
    }
    c.rod([s * 2, 14.9], [s * 11, 14.9], 102, 1.64, ivory, 96)
    for (let j = 0; j < 3; j++) c.box(s * (8 + j * 2.3), -0.51, 108, 1.31, 18, 18 - j * 5, ivory)
  }
  face(c, 0, 15.6, 96, 6)
  c.put('h', 0, 0, 130, 19, 18, 20, '88765c')
  c.cyl(0, 0, 142, 1.3, 8, gold)
  c.ball(0, 0, 147, 3, 3, 4, ivory)
  for (let j = 0; j < 3; j++) arch(c, (j - 1) * 10, 19, 11, 4, ivory)
  steps(c, 26, 34)
}
function curtain(
  c: Clay,
  x: number,
  y: number,
  w: number,
  d: number,
  z: number,
  h: number,
  brass: boolean,
  offices = false,
) {
  const trim = brass ? 'b28a50' : '526375'
  c.rect(x, y, z + h / 2, w, d, h, brass ? '302c2c' : '152537')
  for (let s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const l = (i + 0.5) / 12 - 0.5
      c.rect(
        x + w * l,
        y + d * 0.5 * s,
        z + h / 2,
        w / 14,
        0.42,
        h,
        i % 5 < 2 ? (brass ? '615140' : '394d5f') : brass ? '352e2d' : '203346',
      )
      c.rect(x + w * 0.5 * s, y + d * l, z + h / 2, 0.42, d / 14, h, trim)
    }
    for (let i = 0; i < h / 4; i++) {
      c.rect(x, y, z + i * 4, w + 1, d + 1, 0.48, trim)
      for (let j = 0; j < 3; j++)
        c.rect(
          x +
            (w *
              (((offices ? Math.floor(i / 2) * 5 + j : i * i * 7 + Math.floor(i / 2) * 5 + j * 3) % 12) -
                5.5)) /
              12,
          y + (d / 2 + 0.31) * s,
          z + i * 4 + 1.9,
          w / 15,
          0.36,
          1.72,
          offices ? (Math.floor(i / 2 + z / 8) % 3 ? '86c7d3' : 'ffb866') : i % 5 ? '77b0b7' : 'd18b50',
          0,
          1,
        )
    }
  }
  c.box(x, y, z + h, w + 1, d + 1, 1.5, trim)
}
export function manor(c: Clay, winter: boolean) {
  const stone = winter ? 'a58968' : 'b58864'
  bays(c, 0, 0, 74, 31, 0, 20, stone, lamp, 17, 4)
  if (winter) {
    bays(c, 0, 0, 32, 23, 20, 14, stone, lamp, 8, 2)
    c.put('h', 0, 0, 38, 32, 24, 9, slate)
  }
  for (let s of [-1, 1])
    for (let j of [-1, 1]) {
      const x = s * 31,
        y = j * 14
      bays(c, x, y, 15, 15, 0, 29, stone, lamp, 4, 5)
      for (let i = -2; i <= 2; i++) {
        c.box(x + i * 3, y + 7, 30, 1.7, 1.5, 2, ivory)
        c.box(x + s * 7, y + i * 3, 30, 1.7, 1.5, 2, ivory)
      }
      if (winter) {
        c.ball(x, y, 30, 14, 14, 12, iron)
        c.cyl(x, y, 38, 1, 6, gold)
      }
      c.cyl(s * 18, j * 9, 24, 3, 11, brick)
    }
  for (let i = -2; i <= 2; i++) c.cyl(i * 4, 19, 7, 1.75, 13, ivory)
  c.box(0, 18, 14, 22, 7, 1.75, ivory)
  steps(c, 26, 21)
}
function civic(c: Clay, id: string) {
  const bank = id === 'bank',
    museum = id === 'museum'
  if (bank) {
    bays(c, 0, 0, 76, 31, 0, 27, 'ccbfa8', lamp, 18, 5)
    for (let s of [-1, 1]) bays(c, 30 * s, 1, 17, 35, 0, 31, 'c3bca9', lamp, 4, 5)
    for (let i = -4; i <= 4; i++) c.rect(i * 4.6, 16, 11, 1.6, 2, 22, ivory)
    c.box(0, 16, 23, 44, 3, 2, ivory)
  } else {
    bays(c, 0, 0, 59, 32, 0, 22, 'ab9780', amber, 13, 4)
    for (let j = -3; j <= 3; j++) {
      c.cyl(j * 4.6, 21, 12, 2.3, 19, ivory)
      c.cyl(j * 4.6, 21, 20, 3.2, 2, ivory)
    }
    c.box(0, 19, 22, 35, 10, 2.5, 'e1c6a3')
    c.put('h', 0, 20, 26, 35, 12, 9, 'bfa582')
    for (let s of [-1, 1]) c.rod([0, 25], [17 * s, 25], 31, 1.6, ivory, 23)
    if (id === 'court') {
      for (let s of [-1, 1]) gothic(c, s * 25, 11, 11, 28)
      face(c, 0, 25, 26, 2.8)
    }
    if (museum) {
      c.cyl(0, -3, 24, 29, 7, pewter)
      c.ball(0, -3, 27, 30, 30, 29, '4392a9')
      for (let j = 0; j < 18; j++)
        for (let k = 0; k < 6; k++) {
          const a = (j * tau) / 18,
            p = (n: number): P => [
              cos(a) * 15.3 * cos((n * pi) / 12),
              -3 + sin(a) * 15.3 * cos((n * pi) / 12),
            ]
          c.rod(p(k), p(k + 1), 27 + 15 * sin((k * pi) / 12), 0.91, steel, 27 + 15 * sin(((k + 1) * pi) / 12))
        }
      c.cyl(0, -3, 43, 6, 5, iron)
      sign(c, 'MUSEUM', 0, 24, 21, 0.81, blue)
    }
  }
  steps(c, bank ? 23 : 30, 34)
}
function stadium(c: Clay, intact = false, diorama = false) {
  c.box(0, 0, 1, 66, 34, 2, '577759', 0, 6)
  for (let i = -5; i <= 5; i++) c.rect(i * 5, 0, 2.2, 0.45, 25, 0.22, ivory)
  for (let j = 0; j < 32; j++) {
    let a = (tau * j) / 32
    if (!intact && cos(a) > 0.87) continue
    for (let i = 0; i < 7; i++) {
      const x = (34 + i * 2.27) * cos(a),
        y = (19 + i * 2.28) * sin(a),
        h = 4 + i * 2.36
      const theta = Math.atan2(-(34 + i * 2.27) * sin(a), (19 + i * 2.28) * cos(a))
      c.box(
        x,
        y,
        h * 0.5,
        3,
        Math.hypot((34 + i * 2.27) * sin(a), (19 + i * 2.28) * cos(a)) * 0.218,
        h,
        i === 3 || j % 6 === 0 ? iron : diorama ? (i % 2 ? '836455' : '967664') : i % 2 ? 'e3a12b' : 'ffc633',
        theta,
      )
    }
    c.box(48 * cos(a), 33 * sin(a), 10, 2, 3, 20, steel, a)
    if (intact || (j > 3 && j < 28)) {
      const a2 = a + tau / 32
      const point: P = [49 * cos(a), 34 * sin(a)],
        next: P = [49 * cos(a2), 34 * sin(a2)]
      c.rod(point, next, 19, 1.56, steel)
      c.rod(point, next, 7, 1.29, steel)
      c.rod(point, next, 7, 1, steel, 18)
      if (j % 2 === 0) c.rod(point, next, 16, 0.84, amber, 16, 1)
      if (diorama) {
        c.rod(point, next, 3.2, 2.41, '9d8c7c')
        c.rod(point, next, 14.7, 1.33, 'b2a38d')
        c.box(48.6 * cos(a), 33.65 * sin(a), 10.2, 2.59, 2.18, 19.8, 'a18e7b', a)
      }
    }
    if (j % 3 === 0) {
      c.cyl(48 * cos(a), 33 * sin(a), 24, 1, 12, steel)
      c.box(48 * cos(a), 33 * sin(a), 30, 8, 1, 2.2, lamp, a + pi / 2, 1)
    }
  }
  for (let i of [-1, 1]) {
    c.cyl(37, 12 * i, 13, 2, 26, rust)
    c.rod([37, 0], [37, 15 * i], 32, 1.4, gold, 26)
  }
  c.box(37, 0, 20, 3, 32, 13, iron)
  for (let i = -2; i <= 2; i++) c.box(35, 4 * i, 21, 0.9, 2, 4, amber, 0, 1)
  if (intact) return
  for (let j = -2; j <= 2; j++) c.ball(-8 + j * 3, 4 * j, 2.2, 19 - j * 3, 7, 0.8, '24282b', 6)
  for (let j = 0; j < 16; j++) c.box(-3 + 7 * sin(j * 4), cos(j) * 10, 2.8, 3, 2, 1.6, slate, j)
}
function riverTowers(c: Clay, x: number, y: number, scale: number) {
  for (let s of [-1, 1]) {
    c.at(x + s * 20 * scale, y, 0, scale)
    c.cyl(0, 0, 39, 21, 78, '354956')
    for (let j = 0; j < 21; j++) {
      c.cyl(0, 0, j * 3.75, 29, 1.1, 'b5b7ae')
      for (let k = 0; k < 14; k++) {
        const a = (k * tau) / 14
        c.cyl(12 * cos(a), 12 * sin(a), j * 3.75 + 0.54, 6, 1.6, 'afada1')
        if (j > 7 && (j + k) % 8 === 0) c.box(10 * cos(a), 10 * sin(a), j * 3.75 + 2, 1.8, 3, 1.7, lamp, a, 1)
      }
    }
    c.cyl(0, 0, 79, 14, 5, steel)
  }
}
// These local miniatures use five sculpture units per map unit, leaving
// room for the street ends, curbs and lamps outside their foundations.
function festoon(c: Clay, x: number, y: number, z: number, half: number, tint: string, lantern = false) {
  for (const s of [-1, 1]) c.cyl(x + s * half, y, z / 2, 0.42, z, iron)
  const height = (i: number) => z - 2 + 2 * (i / 6) ** 2
  for (let i = -6; i < 6; i++) {
    const u = x + (i * half) / 6
    c.rod([u, y], [u + half / 6, y], height(i), 0.18, iron, height(i + 1))
    if (lantern && i % 2 === 0) continue
    const size = lantern ? 1.62 : 0.71
    c.ball(u, y, height(i) - size * 0.48, size, size, size * 1.24, tint, 1)
    if (lantern) c.cyl(u, y, height(i) - size * 1.08, 0.71, 0.55, gold)
  }
}
function arcade(c: Clay, y: number, count: number) {
  for (let j = 0; j <= count; j++) {
    const x = (j - count / 2) * 6
    c.cyl(x, y, 4, 1.27, 8, ivory)
    c.cyl(x, y, 1, 1.94, 2, pewter)
    if (j < count) {
      arch(c, x + 3, y, 8, 3, ivory)
      c.ball(x + 3, y, 8, 1.36, 1.36, 1.6, lamp, 1)
      c.cyl(x + 3, y, 9.6, 0.21, 3, iron)
    }
  }
  c.box(0, y, 11.5, count * 6 + 2, 5, 1.35, ivory)
}
function modernLandmark(c: Clay, id: string) {
  const [x, y] = c.origin
  const lime = 'c7ad8a',
    copper = '48857d'
  c.scale = 0.2
  switch (id) {
    case 'gazette':
      for (let i = 0; i < 4; i++) {
        const w = 42 - i * 8
        bays(c, 0, 0, w, w - 4, i * 26, 26, lime, lamp, 10 - i * 2, 5)
        for (const s of [-1, 1]) c.rect(s * w * 0.39, (w - 4) / 2, i * 26 + 14, 1.5, 1.64, 28, 'ac7746')
      }
      c.cyl(0, 0, 108, 11, 9, iron)
      c.ball(0, 0, 122, 23, 23, 23, 'ffdf9b', 1)
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 12; j++) {
          const a = (i * tau) / 10
          const pt = (k: number): P => [12 * cos(a) * sin((k * pi) / 12), 12 * sin(a) * sin((k * pi) / 12)]
          c.rod(
            pt(j),
            pt(j + 1),
            122 + 12 * cos((j * pi) / 12),
            0.81,
            '9a6237',
            122 + 12 * cos(((j + 1) * pi) / 12),
          )
        }
      for (let j = -1; j <= 1; j++) c.cyl(0, 0, 122 + j * 5, j ? 22.5 : 24.7, 0.9, 'a46b39')
      c.cyl(0, 0, 135, 1.5, 4, gold)
      sign(c, 'GAZETTE', 0, 19.6, 20, 1.09, ivory)
      break
    case 'royal':
      bays(c, 0, -6, 53, 29, 0, 37, 'b46b51', lamp, 13, 7)
      for (const s of [-1, 1]) {
        bays(c, s * 23, 0, 17, 41, 0, 57, 'b36145', lamp, 4, 10)
        bays(c, s * 23, -2, 14, 31, 57, 7, lime, lamp, 4, 1)
        c.put('r', s * 23, -2, 67, 15, 32, 7, copper)
        for (let j = -1; j <= 1; j++) c.ball(s * 12, j * 6, 38, 3.2, 3.2, 4, '547448')
      }
      arcade(c, 11, 5)
      festoon(c, 0, 6, 44, 15, lamp)
      festoon(c, 0, -12, 45, 15, lamp)
      sign(c, 'ROYAL', 0, 9, 30, 1.14, gold)
      break
    case 'shreck':
      bays(c, 0, -3, 49, 31, 0, 31, '874742', amber, 11, 5)
      for (let j = -4; j <= 4; j++) {
        const h = 45 - Math.abs(j) * 3
        c.box(j * 5.2, 10, h / 2, 3.5, 8, h, 'b68a66')
        c.put('h', j * 5.2, 10, h + 2, 4, 8, 5, gold)
        c.rect(j * 5.2, 14, 4, 4.5, 0.8, 7, lamp, 0, 1)
        c.rect(j * 5.2, 14, h * 0.68, 0.7, 0.65, h * 0.47, '633840')
      }
      for (let i = 0; i < 3; i++) {
        c.box(0, 16 - i, 9 + 2 * i, 40 - 7 * i, 9, 2, 'ac6533')
        c.box(0, 16 - i, 9.6 + 2 * i, 40.5 - 7 * i, 9.4, 0.64, 'ffb756', 0, 1)
      }
      sign(c, 'SHRECK', 0, 16, 17, 1.16, ivory)
      break
    case 'arena':
      c.cyl(0, 0, 9, 72, 18, '49586b')
      c.cyl(0, 0, 14, 75, 2.8, 'ffbd6b', 1)
      c.ball(0, 0, 17, 72, 72, 37, '61778a')
      for (let i = 0; i < 32; i++) {
        const a = (i * tau) / 32
        c.cyl(cos(a) * 36, sin(a) * 36, 6.6, 1.73, 13.2, pewter)
        for (let j = 0; j < 8; j++) {
          const p = (k: number): P => [36.6 * cos(a) * cos((k * pi) / 16), 36.6 * sin(a) * cos((k * pi) / 16)]
          c.rod(
            p(j),
            p(j + 1),
            17 + 19 * sin((j * pi) / 16),
            1.16,
            pewter,
            17 + 19 * sin(((j + 1) * pi) / 16),
          )
        }
      }
      c.cyl(0, 0, 36, 17, 2.1, iron)
      c.cyl(0, 0, 37, 13, 0.9, blue, 1)
      sign(c, 'GARDEN', 0, 36, 10, 1.24, gold)
      break
    case 'iceberg':
      bays(c, 0, -3, 47, 29, 0, 15, '364768', ice, 10, 2)
      for (let j = -4; j <= 4; j++) {
        const h = 24 - 3 * Math.abs(j)
        c.put('h', j * 5, -4, 14 + h / 2, 7, 24, h, j % 2 ? '438798' : '8bbec7')
        c.rod([j * 5, 8], [j * 5, -4], 15, 0.93, ice, 14 + h, 1)
      }
      c.box(0, 13, 7, 25, 6, 11, iron)
      sign(c, 'ICEBERG', 0, 16, 9, 1.32, ice)
      festoon(c, 0, 19, 6, 24, lamp)
      break
    case 'gothcorp':
    case 'stagg': {
      const lab = id === 'stagg'
      bays(c, 0, 0, 42, 32, 0, 13, pewter, blue, 8, 2)
      for (let j = 0; j < 4; j++) {
        const dx = lab ? (j % 2 ? 6 : -6) : 0,
          h = lab ? 24 : 20
        curtain(c, dx, -2, lab ? 38 : 32 - j * 2, 26, 13 + j * h, h, false, true)
        c.rect(dx, -2, 12 + (j + 1) * h, lab ? 39 : 33 - j * 2, 27.6, 1, lab ? '75c5d3' : ice, 0, 1)
      }
      if (lab) {
        c.cyl(13, 0, 113, 0.63, 8, ivory)
        for (let j = 0; j < 4; j++) c.rod([-19, 11], [19, 11], 14 + j * 24, 1.1, ivory, 37 + j * 24)
      } else
        for (const i of [-1, 1])
          for (const j of [-1, 1]) {
            c.cyl(6 * i, -2 + j * 6, 95.5, 10, 5, pewter)
            c.cyl(6 * i, -2 + j * 6, 98, 8, 0.6, iron)
            for (let k = -2; k <= 2; k++) c.rect(6 * i + k * 1.3, -2 + j * 6, 98.5, 0.61, 6, 0.6, slate)
          }
      sign(c, lab ? 'STAGG' : 'GOTHCORP', 0, 16.6, 8, 1.13, blue)
      break
    }
    case 'bank':
    case 'exchange':
    case 'museum':
      civic(c, id)
      if (id === 'bank') {
        c.box(0, 17, 9, 14, 3, 16, coal)
        for (const i of [-1, 1]) c.cyl(i * 9, 19, 11, 1.86, 22, ivory)
      }
      if (id === 'museum') {
        bays(c, 36, 0, 18, 27, 0, 16, lime, lamp, 4, 3)
        c.put('l', 36, 0, 16, 27, 17, 15, '5e8995', pi / 2)
        for (let j = -3; j <= 3; j++) arch(c, 36, j * 4, 16, 8.7, ivory)
      }
      break
    case 'opera':
      c.cyl(0, -3, 12, 43, 24, 'a8725c')
      c.ball(0, -3, 24, 44, 44, 28, copper)
      c.cyl(0, -3, 38, 6, 3, gold)
      bays(c, 0, 10, 49, 14, 0, 20, lime, amber, 9, 3)
      arcade(c, 19, 7)
      sign(c, 'OPERA', 0, 18, 16, 0.95, ivory)
      break
    case 'panessa':
    case 'mill':
      board(c, id, true)
      break
    case 'conservatory':
      c.scale = 0.14
      conservatory(c)
      break
    case 'stadium':
      stadium(c, true, true)
      break
    case 'marina':
      riverTowers(c, x, y, 0.2)
      break
    case 'mercy':
    case 'elliot': {
      const mercy = id === 'mercy'
      bays(c, 0, -6, 46, 22, 0, 24, mercy ? '947363' : brick, lamp, 9, 4)
      for (const s of [-1, 1]) {
        bays(c, s * 20, 3, 14, 30, 0, 27, mercy ? '826c5f' : brick, mercy ? amber : ice, 3, 5)
        if (mercy) c.put('r', s * 20, 3, 32, 15, 31, 11, iron)
      }
      if (mercy) {
        gothic(c, 0, 2, 11, 25)
        c.box(0, 19, 1.5, 53, 1, 3, pewter)
        arch(c, 0, 19, 3, 3, ivory)
      } else {
        bays(c, 0, -6, 29, 20, 24, 12, brick, ice, 7, 2)
        c.cyl(0, -6, 37, 20, 2, slate)
        for (const s of [-1, 1]) c.rect(3 * s, -6, 38.2, 1.5, 10, 0.5, ivory)
        c.rect(0, -6, 38.2, 6, 1.5, 0.5, ivory)
        for (let j = 0; j < 12; j++)
          c.ball(9 * cos((j * pi) / 6), -6 + 9 * sin((j * pi) / 6), 38.5, 1, 1, 1, red, 1)
        c.box(0, 10, 7, 23, 11, 1, ivory)
        c.rect(0, 15, 6, 21, 1, 1.2, ice, 0, 1)
        for (const s of [-1, 1]) c.cyl(s * 10, 14, 3.5, 1, 7, steel)
      }
      break
    }
    case 'narrows':
    case 'market': {
      const market = id === 'market'
      for (const s of [-1, 1]) {
        const x = s * (market ? 12 : 17)
        for (let j = -1; j <= 1; j++) {
          const h = (market ? 11 : 17) + (j * s + 1) * 3
          bays(c, x, 10 * j, market ? 9 : 16, 9.9, 0, h, brick, amber, 3, 3)
          for (let k = 0; k < 2; k++)
            c.put('r', x, j * 10, h + 2 + k * 3, (market ? 11 : 17) - k * 4, 10 - k * 2, 5, copper)
          if (market)
            for (let k = -2; k <= 2; k++)
              c.box(6 * s, 10 * j + 1.7 * k, 4, 4, 1.75, 0.84, k % 2 ? ivory : wine)
        }
        if (!market) {
          c.cyl(9 * s, -6, 13, 2, 26, rust)
          c.rod([9 * s, -6], [0, -6], 24, 2, rust)
          c.rod([9 * s, 7], [0, 7], 14, 1.7, pewter)
        }
      }
      for (let j = -1; j <= 1; j++)
        festoon(c, 0, j * 10 + 2, market ? 12 : 10, market ? 8 : 9, market ? 'ff4025' : amber, market)
      c.cyl(0, 0, 2, 2.8, 4, steel)
      break
    }
    case 'crown':
      c.rect(0, 5, 1, 50, 24, 2, '3b727e')
      for (let j = -1; j <= 1; j++) {
        bays(c, j * 16, -6, 15, 19, 0, 15 + 3 * j, brick, amber, 4, 3)
        c.put('r', j * 16, -6, 17 + 3 * j, 16, 20, 5, j ? slate : rust)
        c.rect(j * 16, 6, 2.4, 6, 0.36, 0.3, '91c2bd')
      }
      c.box(0, 16, 2, 51, 2, 4, pewter)
      break
    case 'wonder-spire':
      c.cyl(0, 0, 6, 29, 12, slate)
      c.cyl(0, 0, 53, 7, 92, pewter)
      for (const i of [-1, 1]) c.rod([13 * i, 0], [0, 0], 9, 3, iron, 78)
      for (const h of [92, 99]) c.cyl(0, 0, h, 24, 3, gold)
      c.cyl(0, 0, 95, 21, 6, amber, 1)
      c.put('k', 0, 0, 109, 16, 16, 19, copper)
      c.cyl(0, 0, 118, 1, 9, iron)
      break
    case 'armory':
      bays(c, 0, -10, 47, 13, 0, 17, slate, lamp)
      c.box(0, 0, 0.5, 43, 29, 1, '897e70')
      for (const s of [-1, 1]) {
        c.box(s * 20, 0, 6, 5, 33, 12, pewter)
        for (const t of [-1, 1]) {
          c.cyl(s * 20, t * 13, 12, 11, 24, slate)
          for (let j = 0; j < 8; j++)
            c.box(s * 20 + 5 * cos((j * pi) / 4), t * 13 + 5 * sin((j * pi) / 4), 25, 2, 2, 3, pewter)
        }
        c.box(12 * s, 15, 6, 15, 3, 12, pewter)
        c.ball(6 * s, 16, 12, 2, 2, 2, lamp, 1)
      }
      arch(c, 0, 15, 8, 5, ivory)
      for (let j = -4; j <= 4; j++) c.rect(j, 15, 5, 0.58, 1, 10, iron)
      break
    default:
      c.scale = sculpt
      return false
  }
  return true
}
export function editionLandmark(c: Clay, v: Id, id: string) {
  if (v === 'modern') return modernLandmark(c, id)
  if (v === 'dark-knight' && id === 'marina') return true
  else if (v === 'asylum') campusBlock(c, id)
  else if (id === 'wayne' && v === 'knight') knightTower(c)
  else if (id === 'wayne' && v === 'begins') trading(c)
  else if (id === 'wayne' && v === 'dark-knight') {
    bays(c, 0, 0, 46, 30, 0, 10, basalt, lamp, 9, 1)
    curtain(c, 0, 0, 43, 27, 10, 124, false)
    c.rect(0, 0, 137, 36, 21, 5, basalt)
  } else if (id === 'wayne' && v === 'rises') {
    for (let j = 0; j < 5; j++) curtain(c, 2 * j, -j, 50 - j * 6, 41 - j * 5, j * 26, 26, true)
    sign(c, 'WAYNE', 0, 21, 17, 1.2, gold)
  } else if (id === 'manor' && (v === 'rises' || v === 'begins')) manor(c, v === 'rises')
  else if (id === 'arkham' && v === 'begins') {
    bays(c, 0, 0, 26, 35, 0, 28, '854f38', amber, 6, 5)
    for (let s of [-1, 1]) {
      c.cyl(11 * s, -14, 23, 3, 46, brick)
      c.rod([14 * s, 18], [14 * s, -18], 17, 2.2, steel)
    }
    for (let a of [-1, 1]) {
      bays(c, 9.4 * a, -3, 7, 22, 27, 6, '8a4b36', amber, 2, 1)
      c.box(a * 10, 0, 34, 7, 23, 0.92, steel)
      c.box(a * 11, 17.54, 13, 2.56, 2, 26, rust)
      for (let j = 0; j < 4; j++) {
        c.box(8 * a, 18.65, 5 + j * 5, 6.31, 2.11, 0.52, steel)
        c.rod([a * 5, 19.68], [a * 10, 19.68], 5 + j * 5, 0.33, steel, 10 + j * 5)
      }
      c.rod([a * 6, -10], [a * 6, 16], 30, 0.81, 'b07646')
      for (let j = 0; j < 4; j++) c.cyl(11 * a, -14, 43 - j * 3.11, 3.31, 1, basalt)
    }
    c.cyl(0, -5, 32, 6, 9, basalt)
    c.cyl(0, -5, 37, 7, 1, steel)
    c.box(0, 17.48, 6, 8, 2, 12, dark)
    for (let j = -3; j <= 3; j++) c.cyl(j, 18.57, 6, 0.32, 12, pewter)
    sign(c, 'ARKHAM', 0, 18, 23, 0.8, lamp)
    arch(c, 0, 18, 9, 5, ivory)
  } else if (id === 'stadium' && v === 'rises') stadium(c)
  else if (v === 'city' && id === 'wonder') wonder(c)
  else if (
    (v === 'city' && ['museum', 'court'].includes(id)) ||
    (id === 'bank' && v === 'dark-knight') ||
    (id === 'court' && v === 'rises')
  )
    civic(c, v === 'rises' ? 'exchange' : id)
  else if ((v === 'knight' && ['gcpd', 'panessa', 'ace'].includes(id)) || (v === 'city' && id === 'mill'))
    board(c, id)
  else if (v === 'knight' && id === 'clock') {
    gothic(c, 0, 0, 24, 52)
    face(c, 0, 12.5, 41, 9)
  } else return false
  return true
}

// Streets and site furniture are separate from the landmark meshes so that
// roads and distant silhouettes survive the detail threshold.
export function editionGround(c: Clay, v: Id) {
  const r = rng(580)
  function ring(x: number, y: number, rx: number, ry: number, z: number, w: number, col: string) {
    const p: P[] = Array.from({ length: 49 }, (_, j) => [rx * cos((tau * j) / 48), ry * sin((tau * j) / 48)])
    c.at(...(v === 'asylum' ? onCampus(x, y) : ([x, y] as P)), 0, sculpt).path(p, z, w, col)
  }
  if (v === 'asylum') {
    for (let [x, y] of [
      [501, 599],
      [501, 720],
      [628, 625],
      [414, 594],
    ]) {
      ring(x, y, 29, 24, 0.61, 6, '8e9071')
      c.cyl(0, 0, 1.5, 24, 3, pewter)
      c.cyl(0, 0, 3, 20, 1, '418677')
      c.cyl(0, 0, 6, 4, 10, iron)
      c.cyl(0, 0, 10, 9, 2, pewter)
      c.ball(0, 0, 13, 5, 5, 5, jade, 1)
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8
        c.cyl(24 * cos(a), 19 * sin(a), 3, 1, 6, iron)
        c.ball(24 * cos(a), 19 * sin(a), 6, 2, 2, 3, 'ffac45', 1)
      }
    }
    c.at(...onCampus(557, 533), 0.23, sculpt)
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++) {
        const j = 6 * x + r(),
          k = 8 * y,
          h = 3 + r() * 3
        c.box(j, k, h / 2, 3, 1.2, h, pewter)
        c.ball(j, k, h, 3, 1.2, 2, pewter)
      }
    for (let s of [-1, 1]) {
      c.at(...onCampus(509, 807), 0, sculpt)
      for (let j = 0; j <= 20; j++) {
        c.cyl((j * 3 + 18) * s, 0, 4, 0.67, 8, iron)
        c.put('k', (j * 3 + 18) * s, 0, 9, 1.1, 1.1, 2, pewter)
      }
      c.box(s * 48, 0, 6, 62, 1, 1, iron)
      gothic(c, 77 * s, 0, 9, 14)
    }
  }
  if (v === 'city') {
    for (let a = 0; a < tau - 0.01; a += tau / 8) {
      c.at(534, 557, a, sculpt)
      c.box(67, 0, 6, 70, 10, 2, iron)
      c.rod([36, 4], [102, 4], 8, 0.8, red, 8, 1)
      c.box(61, 0, 10, 6, 37, 19, steel)
      c.box(61, 0, 20, 1.5, 39, 1.6, amber, 0, 1)
      for (let k of [-1, 1]) {
        c.box(62, k * 17, 14, 9, 8, 28, basalt)
        c.ball(62, k * 17, 29, 2, 2, 2, red, 1)
      }
    }
    ring(534, 557, 79, 79, 0.68, 9, '575153')
    c.at(440, 536, 0, sculpt)
    c.ball(0, 0, 0.35, 86, 143, 0.74, '305767', 3)
    for (let j = -2; j <= 2; j++) {
      c.box(-14 + j * 13, j * 9, 3, 11, 34, 6, steel, 0.12)
      c.box(-14 + j * 13, j * 9, 6, 10, 31, 1, basalt, 0.12)
    }
    for (let j = 0; j < 12; j++) {
      c.at(731 + j * 2, 462 + j * 19, 0.1, sculpt)
      c.box(0, 0, 22, 14, 6, 5, pewter)
      c.cyl(0, 0, 27, 1, 8, iron)
      c.ball(0, 0, 31, 2, 2, 2, red, 1)
    }
  }
  if (v === 'knight') {
    for (let [x, y, a] of [
      [345, 920, -0.15],
      [483, 840, 0.18],
      [581, 959, -0.13],
      [648, 912, 0.6],
    ]) {
      c.at(x, y, a, sculpt)
      c.box(0, 0, 18, 146, 12, 3, steel)
      for (let k = -4; k <= 4; k++) {
        c.box(k * 16, 0, 9, 4, 10, 18, iron)
        for (let s of [-1, 1]) c.rod([k * 16 - 8, 5 * s], [k * 16 + 8, 5 * s], 4, 1.68, rust, 17)
        c.rect(k * 16, 0, 19.55, 6, 0.6, 0.25, amber)
      }
      for (let s of [-1, 1]) c.rect(0, 5.7 * s, 19.9, 145, 0.77, 0.77, 'fe682b', 0, 1)
    }
    for (let [x, y] of [
      [401, 324],
      [693, 346],
      [489, 305],
      [563, 555],
      [458, 811],
      [478, 880],
      [596, 605],
    ]) {
      c.at(x, y, 0, sculpt)
      for (let i = 0; i < 4; i++) {
        const z = 2.4 + r()
        c.ball(i * 6, 0, z * 0.62, 6, 5, z * 1.8, 'e56b24')
        c.cyl(i * 6, 0, z * 1.52, 0.74, 1.9, '4c513e')
        for (let s of [-1, 1]) c.ball(i * 6 + s, 2.28, z, 0.64, 0.88, 0.75, lamp, 1)
      }
    }
  }
  if (v === 'begins') {
    for (let k of [-1, 1]) {
      c.at(206 + k * 16 * sculpt, 555, 0, sculpt)
      for (let i = -4; i < 4; i++) {
        c.cyl(0, i * 17, 10, 1, 20, steel)
        c.rod([0, i * 17], [0, (i + 1) * 17], 19, 2.3, '866546')
        c.rod([0, i * 17], [0, (i + 1) * 17], 16, 0.78, amber)
      }
    }
    c.at(610, 535, -0.534, sculpt)
    for (let a of [-1, 1]) {
      c.box(8 * a, 0, 22.2, 6, 60, 2.5, pewter)
      for (let j = -2; j <= 2; j++) c.box(9 * a, j * 13, 11, 2, 4, 22, iron)
      c.box(a * 10, 0, 27.2, 1.5, 60, 9, '977659')
    }
    for (let j = -3; j <= 3; j++) arch(c, 0, j * 9, 27.2, 11, ivory)
  }
  if (v === 'dark-knight') {
    riverTowers(c, 646, 691, sculpt)
    c.at(646, 695.5, 0, sculpt)
    c.box(0, 0, 2, 130, 7, 4, pewter)
    for (let j = -8; j <= 8; j++) {
      c.cyl(j * 7, 1, 6, 0.7, 6, iron)
      c.ball(j * 7, 1, 9, 1.5, 1.5, 1.5, lamp, 1)
    }
  }
  if (v === 'rises') {
    ring(617, 300, 55, 42, 0.74, 5, '545761')
    for (let [x, y, a] of [
      [277, 521, 0.2],
      [470, 166, 1.86],
      [635, 448, 1.65],
      [308, 855, 0.2],
    ]) {
      c.at(x, y, a, sculpt)
      for (let s of [-1, 1]) {
        c.box(0, s * 14, 4, 9, 8, 8, '4d5657')
        c.box(0, s * 14, 9, 10, 9, 2, '454747')
        c.box(0, s * 14, 6, 9.4, 8.6, 1.6, amber, 0, 1)
        c.rod([0, 10 * s], [0, s * 38], 4, 2.5, steel)
      }
      for (let j = -3; j <= 3; j++) c.box(0, j * 3, 3.3, 3, 3, 3, j % 2 ? ivory : red)
    }
  }
}
