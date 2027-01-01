import { Clay, pi, tau, sin, cos, type P } from './clay.ts'
import {
  brick,
  slate,
  iron,
  lamp,
  ivory,
  gold,
  coal,
  mint,
  wine,
  tree,
  tank,
  tower,
  building,
  monarch,
} from './models.ts'
import { sign } from './editions.ts'
import { centralConcourse, monarchTheatre, wayneTower } from './midtown.ts'
import type { Id } from './data.ts'
import { cathedral, civicHall, clockTower } from './diorama.ts'
function spire(c: Clay, x: number, y: number, z: number, h: number, w: number) {
  c.box(x, y, z + h * 0.34, w, w, h * 0.68, ivory)
  c.box(x, y, z + h * 0.68, w + 1, w + 1, 2, gold)
  c.put('h', x, y, z + h * 0.84, w + 1, w + 1, h * 0.33, mint)
  c.cyl(x, y, z + h, w * 0.07, 4, gold)
  for (let i of [-1, 1]) c.box(x + i * w * 0.21, y + w * 0.5, z + h * 0.55, 1, 1, h * 0.15, iron)
}
function clock(c: Clay, x: number, y: number, z: number) {
  c.ball(x, y, z, 7, 1, 7, gold, 1)
  c.rod([x, y + 0.54], [x + 1.5, y + 0.54], z, 0.48, iron, z + 1.3)
  c.rod([x, y + 0.54], [x, y + 0.54], z, 0.42, iron, z + 2.81)
}
function glass(c: Clay, x: number, y: number, w: number) {
  c.box(x, y, 4, w, 22, 8, '8abbb1')
  c.ball(x, y, 8, w, 22, 17, '92cec0')
  for (let j = -9; j <= 9; j += 3)
    for (let i = 0; i < 10; i++)
      c.rod(
        [x + cos((i * pi) / 10) * w * 0.51, y + j],
        [x + cos(((i + 1) * pi) / 10) * w * 0.51, y + j],
        8 + sin((i * pi) / 10) * 9,
        0.64,
        ivory,
        8 + sin(((i + 1) * pi) / 10) * 9,
      )
}
export function crane(c: Clay) {
  c.box(0, 0, 2, 14, 14, 4, iron)
  for (let x of [-4, 4]) for (let y of [-4, 4]) c.rod([x, y], [x * 0.42, y * 0.42], 3, 1.4, gold, 28)
  c.box(0, 0, 28, 9, 8, 5, 'd67440')
  c.box(0, 0, 28.7, 9.2, 8.2, 1.4, iron)
}
export function jib(c: Clay, t: number) {
  c.box(7, 0, 32, 43, 2.7, 2, gold)
  c.box(-12, 0, 31, 6, 5, 6, slate)
  c.cyl(0, 0, 35, 1.8, 10, iron)
  c.rod([0, 0], [27, 0], 40, 0.67, iron, 33)
  c.rod([0, 0], [-13, 0], 40, 0.68, iron, 33)
  const z = 14 + 6 * sin(t * 1.13)
  for (let x of [16, 26]) c.rod([x, 0], [x, 0], 32, 0.4, coal, z)
  c.box(21, 0, z, 17, 2, 1, brick)
  for (let j = 0; j < 6; j++)
    c.rod([13 + j * 2.7, 0], [15.7 + j * 2.7, 0], z + (j % 2) * 3, 0.67, brick, z + 3 - (j % 2) * 3)
}
export function landmark(c: Clay, m: string, v: Id) {
  switch (m) {
    case 'wayne':
      if (v === 'modern') wayneTower(c)
      else tower(c, v === 'beyond')
      break
    case 'monarch':
      if (v === 'modern') monarchTheatre(c)
      else monarch(c)
      break
    case 'gcpd':
      for (let i = 0; i < 3; i++) {
        c.box(0, -i * 3, 5 + i * 10, 37 - i * 6, 27 - i * 4, 10, v === 'modern' ? '9c8b77' : '738395', 0, v === 'modern' ? 15 : 0)
        c.box(0, -i * 3, 10 + i * 10, 38 - i * 6, 28 - i * 4, 1.12, ivory)
        for (let j = -3; j <= 3; j++)
          c.box(j * (5 - i), 13.5 - i * 5, 6 + i * 10, 2.7, 0.66, 4, j % 3 ? lamp : iron, 0, j % 3 ? 1 : 0)
      }
      tank(c, -8, -8, 30)
      c.cyl(5, -3, 31, 9, 2, iron)
      c.cyl(5, -3, 34, 3, 6, slate)
      for (let j = -2; j <= 2; j++) c.box(j * 5, 14, 5, 1, 1.7, 10, ivory)
      sign(c, 'GCPD', 0, 9.43, 15.9, 1.06, 'ffda88')
      for (let j = -1; j <= 1; j++) {
        c.box(j * 4.07, 14.78, 2.92, 2.62, 0.65, 5.3, iron)
        c.rect(j * 4.07, 15.142, 3.92, 1.83, 0.125, 1.45, '84a7af')
      }
      c.box(0, 15.11, 6.32, 15.43, 5.3, 0.87, ivory)
      for (let i = 0; i < 5; i++)
        c.box(0, 21 - i * 0.943, 0.244 + i * 0.33, 20.6 - i * 0.66, 1.22, 0.526, 'aa9c89')
      for (let s of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const py = 10 - j * 4.65
          c.box(s * 17.39, py, 6, 2.64, 3.14, 12, '566c85')
          c.box(s * 17.39, py, 12, 2.97, 3.37, 0.91, ivory)
          c.rect(s * 17.39, py + 1.59, 7, 1.18, 0.157, 5.98, iron)
        }
        for (let i = 0; i < 3; i++)
          for (let j = -2; j <= 2; j++) {
            const x = (18.5 - i * 3) * s,
              y = -i * 3 + j * (4.1 - i * 0.45)
            c.rect(x, y, 5 + i * 10, 0.23, 1.77, 4.45, iron)
            c.rect(
              x + 0.15 * s,
              y,
              6 + i * 10,
              0.16,
              1.35,
              1.66,
              (i + j) % 2 ? slate : lamp,
              0,
              (i + j) % 2 ? 0 : 1,
            )
          }
        c.box(11.45 * s, 3.66, 25.74, 1.4, 0.92, 10.11, ivory)
        c.box(9 * s, 16, 3.13, 0.72, 0.72, 6.35, iron)
        c.ball(9 * s, 16, 6.44, 1.36, 1.36, 1.46, lamp, 1)
      }
      if (v === 'modern') {
        for (const side of [-1, 1])
          for (const x of [6, 11.6, 16.1])
            c.box(side * x, 13.78, 4.92, 1.02, 1.53, 9.75, 'c0ae94')
        c.box(0, 0, 10.53, 38.6, 28.4, .49, '9e8a72')
      }
      break
    case 'clinic':
      building(c, 17, 18, 16, 9, 4, 'b28369')
      c.box(0, 10, 10, 6, 1, 2, 'ec5343', 0, 1)
      c.box(0, 10, 10, 2, 1, 6, 'ec5343', 0, 1)
      c.ball(-9, 8, 4, 1.7, 1.7, 2, lamp, 1)
      c.path(
        [
          [-15, -18],
          [-15, 19],
        ],
        0.26,
        4.5,
        'c5ae86',
      )
      break
    case 'court':
    case 'hall':
      if (v === 'modern' && m === 'hall') {
        civicHall(c)
        break
      }
      c.box(0, 0, 9, 37, 25, 18, ivory)
      for (let j = 0; j < 6; j++) c.box(0, 18 - j, 0.45 + j * 0.66, 33 - j, 3, 1, 'd2c1ab')
      for (let i = -3; i <= 3; i++) {
        c.cyl(i * 4.5, 14, 11, 2.5, 15, 'fff0cd')
        c.cyl(i * 4.5, 14, 17, 3.35, 2, gold)
        c.box(i * 4.5, 12.4, 10, 2, 1, 8, iron)
      }
      c.box(0, 1, 19, 39, 31, 2, ivory)
      c.put('h', 0, 1, 22, 39, 31, 6, slate)
      if (m === 'hall') {
        c.cyl(0, 0, 25, 19, 7, ivory)
        c.cyl(0, 0, 28, 21, 2, gold)
        c.ball(0, 0, 29, 20, 20, 18, mint)
        c.cyl(0, 0, 38, 2, 5, gold)
      }
      break
    case 'church':
      if (v === 'modern') {
        cathedral(c)
        break
      }
      building(c, 25, 41, 23, 122, 6, ivory)
      for (let i of [-1, 1]) spire(c, i * 10, 17, 0, 55, 9)
      c.ball(0, 21, 18, 8, 1, 8, 'bb755c')
      break
    case 'clock':
      if (v === 'modern') {
        clockTower(c)
        break
      }
      spire(c, 0, 0, 0, 45, 14)
      clock(c, 0, 7, 24)
      break
    case 'stage':
      for (let i = 0; i < 3; i++)
        c.ball(0, i * 1.6, 1, 22 - 4 * i, 5, 22 - i * 4, i === 1 ? gold : i === 0 ? ivory : wine)
      c.cyl(0, 5, 1, 19, 2, 'a77852')
      break
    case 'mile':
      if (v === 'modern') coaster(c)
      c.box(0, 0, 1, 70, 39, 5, 'a97958')
      for (let i = -3; i <= 3; i++) {
        c.box(i * 8, 13, 6, 6, 6, 6, i % 2 ? wine : mint)
        c.put('h', i * 8, 13, 10, 7, 7, 4, ivory)
      }
      for (let s of [-1, 1]) c.rod([s * 16, 0], [0, 0], 3, 2, ivory, 30)
      break
    case 'station':
      if (v === 'modern') {
        centralConcourse(c)
        break
      }
      if (v !== 'knight') {
        c.box(0, 0, 7, 37, 25, 14, '84564f')
        for (let i = -3; i <= 3; i++) c.box(i * 5, 12.6, 8, 2.7, 0.53, 8, lamp, 0, 1)
        c.box(0, 0, 14, 38, 26, 1.4, ivory)
        c.ball(0, 0, 16, 37, 26, 19, '7dabab')
        for (let y = -10; y <= 10; y += 5)
          for (let j = 0; j < 12; j++)
            c.rod(
              [18.5 * cos((j * pi) / 12), y],
              [18.5 * cos(((j + 1) * pi) / 12), y],
              16 + 10 * sin((j * pi) / 12),
              0.82,
              ivory,
              16 + 10 * sin(((j + 1) * pi) / 12),
            )
        clock(c, 0, 13, 11)
        sign(c, 'CENTRAL', 0, 13.43, 5.1, 0.591, 'efcb85')
        for (let s of [-1, 1]) {
          for (let j = -2; j <= 2; j++) {
            c.box(18.55 * s, j * 4.44, 7, 0.62, 2.98, 7.67, iron)
            c.rect(18.93 * s, j * 4.44, 7, 0.19, 2.33, 5.73, lamp, 0, 1)
          }
          for (let j = 0; j < 4; j++) c.box(s * (2.4 + j * 4.95), 12.94, 7, 0.66, 0.8, 13.67, 'c18e68')
          c.box(17.53 * s, 12.56, 7.35, 1.95, 1.96, 14.6, '9a6754')
          c.box(17.53 * s, 12.56, 14.94, 2.25, 2.26, 1.14, ivory)
        }
        break
      }
      for (let i of [-1, 1]) glass(c, i * 9, 0, 17)
      c.box(0, 11, 5, 36, 4, 10, brick)
      clock(c, 0, 13, 8)
      break
    case 'glass':
      glass(c, 0, 0, 39)
      glass(c, -29, 0, 18)
      glass(c, 29, 0, 18)
      break
    case 'manor':
    case 'arkham':
      building(c, 38, 21, 19, 144, 1, m === 'manor' ? 'ae8a76' : slate)
      for (let i of [-1, 1]) {
        spire(c, 19 * i, 6, 0, 32, 11)
        c.box(i * 10, -5, 23, 3, 3, 19, brick)
      }
      if (m === 'arkham') {
        spire(c, 0, 9, 0, 37, 12)
        clock(c, 0, 15, 21)
      }
      glass(c, 31, -4, 13)
      for (const s of [-1, 1]) {
        c.cyl(s * 4.21, 13.54, 4.5, 1.84, 9, ivory)
        c.box(s * 4.21, 13.54, 9.13, 2.24, 2.33, 0.93, gold)
        c.rect(s * 1.16, 13.36, 3.72, 2.12, 0.59, 6.61, '4b3028')
        c.box(s * 3.41, 14.83, 4.33, 0.77, 0.78, 1.49, lamp, 0, 1)
      }
      c.box(0, 13.75, 9.9, 12.32, 6.24, 1.06, ivory)
      c.put('h', 0, 13.75, 11.8, 12.11, 6.19, 3.24, mint)
      for (let j = 0; j < 4; j++)
        c.box(0, 18.5 - j * 0.98, 0.22 + j * 0.29, 12 - j * 0.63, 1.04, 0.54, 'c7ac87')
      if (m === 'arkham') sign(c, 'ARKHAM', 0, 16.9, 9.57, 0.416, 'dcba72')
      break
    case 'uni':
      for (let i of [-1, 1]) {
        c.box(i * 24, 0, 8, 14, 43, 16, ivory)
        c.put('h', i * 24, 0, 20, 15, 44, 8, mint)
        spire(c, i * 7, 19, 0, 14, 5)
      }
      c.box(0, -18, 9, 38, 12, 18, brick)
      c.put('h', 0, -18, 22, 39, 14, 9, mint)
      c.cyl(23, -19, 20, 15, 7, ivory)
      c.ball(23, -19, 24, 15, 15, 14, mint)
      c.ball(-51, 0, 0.45, 33, 59, 1, 'b97952')
      c.ball(-51, 0, 0.96, 26, 51, 0.55, '739454')
      break
    case 'stadium':
      c.ball(0, 0, 5, 83, 64, 19, slate)
      c.ball(0, 0, 11, 74, 56, 10, ivory)
      c.box(0, 0, 16, 51, 31, 1, '5c8967')
      c.path(
        [
          [-15, -16],
          [-9, -4],
          [5, 3],
          [0, 10],
          [9, 15],
        ],
        16.6,
        5,
        coal,
        2,
      )
      break
    case 'blackgate':
      building(c, 32, 18, 12, 73, 9, slate, true)
      for (let s of [-1, 1]) {
        c.box(s * 25, 0, 6, 3, 42, 12, slate)
        c.box(0, s * 19, 6, 51, 3, 12, slate)
        for (let k of [-1, 1]) spire(c, s * 25, k * 19, 0, 23, 8)
      }
      c.box(-47, 0, 0.16, 43, 7, 0.42, '927966')
      for (let i = -2; i <= 2; i++) {
        c.box(i * 7.46, 19.07, 6, 1.64, 3.61, 12.42, '6e737b')
        for (let k = 0; k < 3; k++) c.rect(i * 7.46 + (k - 1) * 1.4, 20.74, 8, 0.56, 0.41, 1.43, coal)
      }
      c.box(-25, 0, 4.4, 4.47, 7.1, 8.8, iron)
      for (let j = -2; j <= 2; j++) c.rect(-27.35, j * 1.19, 3.67, 0.31, 0.33, 7.49, slate)
      sign(c, 'BLACKGATE', 0, 20.97, 6.3, 0.785, 'e5bb78')
      break
    case 'ace':
      building(c, 29, 25, 17, 6, 3, '967469')
      sign(c, c.origin[0] === 97 ? 'POWER' : 'ACE', 0, 13.36, 12.37, 0.85, '82dfad')
      for (let i of [-1, 1]) {
        c.cyl(i * 8, -6, 23, 6, 46, ivory)
        c.cyl(i * 8, -6, 43, 7, 3, brick)
        c.cyl(i * 18, 10, 7, 12, 14, slate)
        c.ball(i * 18, 10, 14, 12, 12, 6, mint)
        c.rod([i * 18, 10], [i * 8, -6], 13, 2.3, ivory)
      }
      break
    case 'yards':
      crane(c)
      for (let i = 0; i < 3; i++) {
        const y = 21 + i * 16.51
        c.box(-42, y, 0.23, 87, 6.36, 3.51, '956546')
        for (let j = -4; j <= 4; j++) {
          c.rect(-42 + j * 9, y, 2.056, 8.77, 6.28, 0.31, 'a87450')
          for (let s of [-1, 1]) c.cyl(-42 + j * 9, y + 2.91 * s, 1.16, 0.861, 4.89, '6b4b3d')
        }
      }
      for (let j = 0; j < 2; j++) {
        const y = 29 + j * 16.51
        c.ball(-41, y, -0.38, 48, 7.45, 3.95, j ? wine : iron)
        c.box(-41, y, 1.16, 39, 6.49, 0.87, 'ac8069')
        c.box(-27, y, 3.27, 9, 5.95, 3.7, ivory)
        c.box(-27, y, 4.13, 8.49, 6.14, 1.23, iron)
        c.cyl(-32, y, 5.12, 1.69, 4, brick)
        for (let k = 0; k < 3; k++)
          c.box(-53 + k * 6, y, 2.92, 5.49, 4.75, 3.15, [mint, brick, slate][(k + j) % 3])
      }
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 3; k++) {
          c.box(
            -79 + j * 7,
            -12 + k * 4,
            1.74,
            6.11,
            3.33,
            3.52,
            [wine, ivory, slate, mint, gold][(j + 2 * k) % 5],
          )
          if ((j + k) % 3)
            c.box(-79 + j * 7, -12 + k * 4, 5.26, 6.11, 3.33, 3.56, [brick, slate, gold][(j + 2 * k) % 3])
        }
      break
    case 'wonder':
      c.cyl(0, 0, 59, 16, 118, iron)
      for (let i = 0; i < 5; i++) c.cyl(0, 0, 108 + i * 4, 28 + i, 3, i % 2 ? gold : slate)
      c.put('k', 0, 0, 133, 31, 31, 18, iron)
      c.cyl(0, 0, 146, 1.5, 21, gold)
      break
    case 'works':
    case 'landing':
      c.box(0, 0, 4.5, 10, 12, 9, 'ad774e')
      for (let j = 0; j < 6; j++) c.box(0, 6, 1 + j * 1.43, 10, 0.67, 1.15, j % 2 ? 'b48154' : 'a6754a')
      c.put('h', 0, 0, 11.5, 12, 14, 6, '714736')
      c.rect(-2, 6.4, 3, 3, 0.4, 6, coal)
      c.rect(2, 6.4, 5, 2.6, 0.4, 3, 'e2a456')
      c.cyl(-2, -3, 12, 1.62, 5, brick)
      for (let j of [-1, 1]) {
        c.box(j * 11, 2, 4, 9, 11, 8, '965b3a')
        c.put('h', j * 11, 2, 10, 11, 14, 6, '6b4737')
        c.rect(j * 11, 7.6, 3, 3, 0.4, 6, coal)
      }
      if (m === 'works') {
        c.box(0, 10, 5, 11, 6, 1, '99533a')
        for (let j of [-5, 5]) c.cyl(j, 12, 2.5, 0.64, 5, '634039')
        sign(c, 'IRON', 0, 6.41, 7.27, 0.51, 'ffd08c')
        for (let i of [-1, 1]) {
          const x = i * 21
          c.box(x, 1, 3.74, 9.2, 12.56, 7.5, '905442')
          c.put('r', x, 1, 9.04, 10.17, 13.75, 3.58, slate)
          c.rect(x, 7.49, 2.69, 5.78, 0.46, 4.96, iron)
          c.box(x, 8.37, 5.73, 8.43, 2.54, 0.7, '8e6f49')
          for (let j = -1; j <= 1; j++) c.box(x + j * 2.08, 7.68, 6.57, 1.32, 0.32, 0.85, lamp, 0, 1)
          c.cyl(x - 2.73, -3, 7, 0.96, 14, brick)
          for (let j = 0; j < 3; j++) c.cyl(x - 2.73, -3, 10.66 + j * 1.37, 1.17, 0.53, iron)
          for (let k = 0; k < 7; k++)
            c.box(i * 29, 1 + k * 1.44, 1.13, 4.63, 1.31, 2.41, k % 2 ? 'a47a52' : '875438')
          c.rod([x - 3, 10.63], [x + 3, 10.63], 0.78, 0.613, iron)
        }
        for (let j = 0; j < 4; j++) {
          c.cyl(8 + j * 2, 9, 1.9, 2, 3.6, 'aa6b3b')
          c.cyl(8 + j * 2, 9, 3, 2.15, 0.38, iron)
        }
      }
      if (m === 'landing') {
        for (let j = 0; j < 30; j++) c.box(0, 6 + j * 1.31, 0.56, 6, 1.24, 1.1, 'a77146')
        for (let j = 1; j < 8; j++) for (let i of [-3, 3]) c.cyl(i, 6 + j * 5, -0.55, 1, 6, '795036')
      }
      break
    case 'airport':
      if (v === 'modern') {
        c.cyl(29, 6, 16.6, 0.35, 4.66, iron)
        for (const s of [-1, 1]) {
          for (let j = 0; j < 28; j++)
            c.ball(s * 8.8, j * 10 - 135, 0.8, 0.47, 0.47, 0.5, j % 4 ? lamp : '61bbf2', 1)
          const y = s * 39
          c.ball(22, y, 2.13, 12.6, 2.2, 2.67, ivory)
          c.box(22, y, 2.4, 2.44, 14.7, 0.57, ivory)
          c.box(27, y, 3.3, 1.68, 0.58, 3.17, wine)
          c.box(26, y, 2.74, 1.36, 5.85, 0.53, slate)
          c.box(18.1, y, 3.12, 1.36, 1.27, 0.57, iron)
          if (s === 1) for (let j = -2; j <= 2; j++) c.box(40, j * 23, 10.86, 2.7, 15, 0.78, '84b7bd')
        }
      }
      c.rect(0, 0, 0.061, 102, 319, 0.158, '6a8254', 0, 2)
      c.box(0, 0, 0.43, 14, 292, 0.69, slate)
      c.box(19.6, 0, 0.39, 6.44, 272, 0.61, '6d776b')
      for (let j = -17; j <= 17; j++) {
        c.rect(0, j * 8, 0.834, 0.78, 4, 0.19, ivory)
        for (let s of [-1, 1]) c.ball(s * 7.23, j * 8, 0.951, 0.32, 0.32, 0.361, j % 4 ? lamp : mint, 1)
      }
      for (const s of [-1, 1]) {
        for (let j = -4; j <= 4; j++) c.rect(j * 1.34, s * 141, 0.821, 0.67, 6, 0.19, ivory)
        c.rect(14, s * 133, 0.47, 18, 6, 0.58, '717879')
      }
      c.rect(28, 0, 0.44, 44, 113, 0.79, '999185')
      for (let j = -2; j <= 2; j++) {
        c.rect(40, j * 23, 4, 15, 17, 8, '657883', 0, 27)
        c.put('r', 40, j * 23, 9.51, 16, 17.39, 3.18, '81909a')
        c.rect(32.4, j * 23, 3, 0.57, 14, 5.97, iron)
        if (j % 2) {
          c.ball(22, j * 23, 1.57, 6.65, 1.36, 1.52, ivory)
          c.box(22, j * 23, 1.76, 1.37, 7.1, 0.31, ivory)
          c.box(24.55, j * 23, 2.05, 1.44, 0.29, 1.19, brick)
        }
      }
      c.cyl(29, 6, 6, 3.16, 12, ivory)
      c.box(29, 6, 12, 7, 7, 3, '4e6775')
      c.box(29, 6, 12.56, 7.18, 7.18, 1.36, '90b9c6', 0, 1)
      for (const d of [-1, 1]) {
        c.box(28, 69 * d, 2.49, 12.4, 15, 4.98, '975d40')
        c.box(28, 69 * d, 5.03, 13.25, 15.71, 0.716, ivory)
        c.box(28, 69 * d, 5.49, 9.6, 11.19, 0.611, iron)
        for (let j = 0; j < 4; j++) {
          c.cyl(40 + j * 2.61, 70 * d, 1.45, 2.14, 2.92, slate)
          c.cyl(40 + j * 2.61, 70 * d, 2.98, 2.15, 0.33, brick)
        }
        for (let i = 0; i < 6; i++) {
          c.rect(22 + i * 2.38, 55 * d, 0.913, 0.15, 2.81, 0.116, ivory)
          c.rect(29.4, 50 * d, 0.904, 14.87, 0.231, 0.116, gold)
        }
        c.rect(20, 87 * d, 0.747, 0.37, 82, 0.071, 'dcad66')
      }
      for (let j = -4; j <= 4; j++) {
        c.rect(26, 11.5 * j, 0.875, 12, 0.37, 0.13, 'd9b467')
        for (let k = 0; k < 10; k++) c.rect(20.4, j * 11.5 + k * 1.13, 0.909, 0.31, 0.859, 0.127, ivory)
      }
      c.rect(36, -22, 1.37, 3.4, 1.57, 1.06, gold)
      c.box(35, -22, 2.21, 1.12, 1.51, 0.85, ivory)
      c.box(29, 6, 14, 7.46, 7.46, 0.851, iron)
      c.ball(29, 6, 15, 0.895, 0.895, 0.911, 'fd6341', 1)
      break
  }
}
export function wheel(c: Clay, t: number) {
  for (let i = 0; i < 14; i++) {
    let a = (i * tau) / 14 + t * 0.19,
      b = a + tau / 14,
      x = 24 * cos(a),
      z = 30 + 24 * sin(a)
    c.rod([0, 0], [x, 0], 30, 0.53, ivory, z)
    c.rod([x, 0], [24 * cos(b), 0], z, 1.4, gold, 30 + 24 * sin(b), 1)
    c.box(x, 0, z - 2.5, 4, 4, 4, i % 2 ? wine : mint)
    c.box(x, 0, z - 1.7, 4.1, 4.1, 1.4, lamp, 0, 1)
  }
}

// A timber trestle follows the back half of the existing pier.
function coaster(c: Clay) {
  const point = (j: number): P => [25 * cos((j * pi) / 22), -11 + 5.4 * sin((j * pi) / 22)]
  const h = (j: number) => 13 + 4 * sin((j * pi) / 11) + 2 * cos((j * pi) / 5.5)
  for (let j = 0; j < 44; j++) {
    const a = point(j),
      b = point(j + 1)
    c.rod(a, b, h(j), 1.06, wine, h(j + 1))
    c.rod(a, b, h(j) - 1.45, 0.78, ivory, h(j + 1) - 1.45)
    c.rod(a, a, 3.4, 0.66, '80503b', h(j))
    c.rod(a, b, 3.4, 0.42, 'b57f52', h(j + 1) - 1)
    if (j % 3 === 0) {
      c.rod(a, a, h(j), 0.26, iron, h(j) + 3.2)
      c.put('h', a[0], a[1], h(j) + 3.4, 2.5, 1.2, 2, j % 2 ? mint : gold)
    }
    c.ball(...a, h(j) + 0.34, 0.74, 0.74, 0.74, j % 2 ? lamp : 'ff7055', 1)
  }
  for (let j = -7; j <= 7; j++) {
    c.rod([j * 4, 16.4], [(j + 1) * 4, 16.4], 11, 0.23, iron, 11)
    c.put('k', j * 4 + 2, 16.4, 10.2, 2.2, 0.6, 1.7, [wine, ivory, mint][(j + 7) % 3])
  }
  for (const x of [-28, 32]) c.cyl(x, 16.4, 7, 0.33, 8, iron)
}

// The casino is moored in a sheltered pocket outside the ferry circuit.
export function casino(c: Clay, t: number) {
  const z = 0.091 * sin(1.04 * t)
  c.at(660, 1006, -0.19, 1)
  c.ball(0, 0, z - 0.4, 31, 8.8, 2.69, '723137')
  c.box(0, 0, z + 0.39, 26.7, 7.51, 1.18, iron)
  for (let j = 0; j < 3; j++) {
    const w = 25 - 4 * j,
      d = 7 - 1.12 * j,
      base = z + 1 + j * 1.58
    c.box(0, 0, base, w + 1, d + 0.6, 0.42, ivory)
    c.box(0, 0, base + 0.8, w - 1, d - 1.12, 1.35, 'ac5e42')
    c.box(0, 0, base + 0.92, w - 0.9, d - 1, 0.8, 'ffce79', 0, 1)
    for (const s of [-1, 1])
      for (let i = -8; i <= 8; i++) {
        c.rect((i * (w - 1)) / 16, s * (d / 2 - 0.48), base + 0.87, 0.19, 0.29, 1.45, ivory)
        c.ball((i * w) / 16, (s * d) / 2, base + 0.21, 0.19, 0.19, 0.19, lamp, 1)
      }
  }
  c.box(0, 0, z + 5.73, 17, 4.38, 0.37, ivory)
  for (const s of [-1, 1]) {
    c.cyl(3.7 * s, 0, z + 7.4, 1.93, 3.83, iron)
    c.cyl(3.7 * s, 0, z + 8.46, 2.04, 0.65, wine)
    c.cyl(3.7 * s, 0, z + 9.31, 2.16, 0.28, gold)
    c.cyl(11 * s, 0, z + 5.9, 0.15, 7, ivory)
    for (let j = 0; j < 18; j++) {
      const height = (i: number) => z + 9.22 - 1.65 * sin((i * pi) / 18)
      c.rod([(s * 11 * j) / 18, 0], [(s * 11 * (j + 1)) / 18, 0], height(j), 0.054, iron, height(j + 1))
      c.ball((11 * s * j) / 18, 0, height(j), 0.23, 0.23, 0.23, j % 2 ? lamp : 'ff8e38', 1)
    }
  }
  c.cyl(0, 0, z + 7.55, 0.15, 3.7, ivory)
  sign(c.at(660, 1006, -0.19, 0.22), 'FINAL OFFER', 0, 10, (z + 6.38) / 0.22, 1.11, gold)
}

// Section through the bluff. The basin sits just above the regional ground
// datum, below the estate's 4.4-unit terrace.
export function batcave(c: Clay, x: number, y: number) {
  const rock = '263248',
    trim = '506379',
    cold = '5be6ff',
    bronze = 'c77a43'
  c.at(x, y)
  c.box(0, 0, 0.18, 36, 24, 0.36, '172236')
  for (let j = 0; j < 68; j++) {
    const a = (tau * j) / 68,
      u = 17 * Math.sign(cos(a)) * Math.sqrt(Math.abs(cos(a))),
      v = 11.6 * Math.sign(sin(a)) * Math.sqrt(Math.abs(sin(a)))
    if (v > 7 && u > 4 && u < 11) continue
    const h = (v < 0 ? 4.1 : 1.26) + 0.72 * sin(13 * a) + 0.36 * cos(7 * a)
    c.put('t', u, v, h * 0.43, 4.5, 3.4, h * 1.24, j % 3 ? rock : trim, a)
    if (v < -0.5) c.put('k', u * 0.93, v * 0.92, h * 0.81, 2.1, 2.4, h * 1.17, j % 2 ? '34445b' : '485566', a)
    if (j % 5 === 0) c.ball(u * 0.85, v * 0.87, 1.36, 0.31, 0.31, 0.34, 'ffb24e', 1)
  }
  const stream: P[] = []
  for (let j = 0; j < 37; j++) {
    const f = j / 36
    stream.push([7.7 - 22 * f * f, 13.7 - 7 * f - 3.4 * sin(pi * f)])
  }
  c.path(stream, 0.41, 3.72, '22506b', 8)
  for (let j = 2; j < 35; j += 2) {
    const [u, v] = stream[j]
    c.ball(u, v, 0.535, 1.25, 0.19, 0.055, j % 3 ? '38879d' : '81cacc', 8)
  }
  // Open trusses hold up the console deck over the lower vehicle bay.
  for (const side of [-1, 1]) {
    const x = side * 5.94
    c.box(x, -2, 1.55, .37, 8.97, .52, trim)
    for (const y of [-5.88, -.24, 2.18]) {
      c.box(x, y, .82, .37, .39, 1.64, trim)
      c.box(x, y, .13, .73, .68, .26, '514d49')
    }
    c.rod([x, -5.88], [x, -.24], .19, .2, trim, 1.5)
    c.rod([x, -.24], [x, 2.18], .19, .2, trim, 1.5)
  }
  c.box(0, -2, 1.58, 13, 9, .46, rock)
  c.box(0, -2, 1.68, 13.35, 9.36, 0.28, trim)
  c.box(0, -2, 1.84, 12.8, 8.85, 0.1, '18293e')
  for (let i = 0; i < 5; i++) c.box(0, 2.77 + 0.46 * i, 1.01 - 0.15 * i, 4.2, 0.5, 1.69 - 0.3 * i, trim)
  for (const s of [-1, 1]) {
    c.rect(6.18 * s, -2, 1.92, 0.08, 8.56, 0.07, cold, 0, 1)
    c.box(4 * s, 1.91, 1.09, 3, 0.5, 1.2, iron)
    c.rect(4 * s, 2.64, 1.61, 3.4, 0.11, 0.17, cold, 0, 1)
  }
  for (let i = -2; i <= 2; i++) {
    const a = -i * 0.31
    c.at(x + 2.18 * i, y - 4.86 + 0.43 * i * i, a)
    const h = i === 0 ? 3.41 : 2.53
    c.box(0, 0, 4.85, 2.37, 0.37, h, iron)
    c.rect(0, 0.21, 4.85, 2.07, 0.07, h - 0.32, i % 2 ? '296c8d' : '348ca9', 0, 1)
    for (let j = 0; j < 7; j++)
      c.rect(
        -0.79 + j * 0.26,
        0.26,
        4.27 + 0.32 * sin(i + j),
        0.11,
        0.04,
        0.39 + 0.27 * cos(j * 3),
        cold,
        0,
        1,
      )
    c.rect(0, 0.27, 5.57, 1.82, 0.06, 0.09, 'affcff', 0, 1)
    c.cyl(0, 0, 2.79, 0.2, 1.82, iron)
  }
  c.at(x, y)
  c.box(0, -1.34, 2.67, 7.5, 1.04, 0.38, trim)
  for (let i = -4; i <= 4; i++) c.box(0.76 * i, -1.28, 2.9, 0.58, 0.64, 0.09, i % 3 ? cold : lamp, 0, 1)
  for (const side of [-1, 1]) {
    c.rod([side * 6.18, -6.35], [side * 6.18, 2.56], 2.65, .092, trim)
    c.rod([side * 6.18, 2.56], [side * 2.05, 2.56], 2.65, .092, trim)
    for (const y of [-5.75, -3.26, -.79, 1.64, 2.53])
      c.rod([side * 6.18, y], [side * 6.18, y], 1.9, .095, trim, 2.65)
    for (let j = 0; j < 5; j++) {
      const yy = 2.71 + j * .47, h = 2.61 - j * .3
      c.rod([side * 2.12, yy], [side * 2.12, yy + .46], h, .087, trim, h - .31)
      c.rod([side * 2.12, yy], [side * 2.12, yy], h - .74, .082, trim, h)
    }
    c.box(side * 5.67, 6.04, 4.38, .54, .36, .36, 'e5ab68', 0, 1)
  }
  c.cyl(0, 0.39, 2.24, 0.35, 0.79, iron)
  c.box(0, 0.4, 2.76, 1.6, 1.41, 0.43, '243c55')
  c.box(0, 0.96, 3.49, 1.66, 0.52, 1.87, slate)
  c.at(x - 8.85, y + 5.8, -.2)
  c.cyl(0, 0, .44, 8.55, .21, '656363')
  c.cyl(0, 0, .56, 7.91, .11, '343d48')
  c.box(0, 0, 1.02, 6.2, 2.22, .62, '26313e')
  c.box(-.31, 0, 1.36, 2.1, 1.5, .58, '485b65')
  c.box(1.75, 0, 1.23, 2.29, 1.58, .51, '323d47')
  for (const side of [-1, 1]) {
    for (const u of [-1.91, 1.92]) {
      c.rod([u, side * .91], [u, side * 1.25], .96, .84, '27272c')
      c.rod([u, side * 1.25], [u, side * 1.28], .96, .48, '59616a')
    }
    c.box(2.91, side * .64, 1.17, .17, .34, .206, 'ecd3af', 0, 1)
    c.box(-2.99, side * .73, 1.71, 1.23, .22, .77, '293744')
  }
  c.at(x, y)
  // A freestanding copper coin with a raised rim and a recessed numeral.
  c.rod([-10, -3.6], [-10, -3.04], 4, 6.91, bronze)
  c.rod([-10, -3.02], [-10, -2.96], 4, 6.23, 'a55232')
  c.rod([-10, -3], [-10, -2.92], 4, 5.85, 'd98c4d')
  c.box(-10, -2.83, 4, 0.62, 0.24, 3.51, '844125')
  c.box(-10, -2.8, 2.26, 2.16, 0.25, 0.39, bronze)
  c.rod([-11, -2.78], [-10, -2.78], 4.85, 0.51, '884829', 5.71)
  c.box(-10, -3.3, 0.78, 5.1, 2.33, 0.89, iron)
  // Jointed museum dinosaur with a counterbalancing tail and short forelimbs.
  const hide = '73957e'
  const turn = 1.09
  c.at(x + 10.7 - 10 * cos(turn) - 2 * sin(turn), y - 1.8 - 10 * sin(turn) + 2 * cos(turn), turn)
  c.ball(10, -2, 3.46, 2.66, 4.9, 3.37, hide)
  c.rod([10, -4], [13, -8], 3.32, 1.48, hide, 1.61)
  c.rod([13, -8], [15, -8.4], 1.61, 0.69, hide, 1.27)
  c.rod([10, -1], [9.3, 0.36], 3.9, 1.92, hide, 6.07)
  c.box(9.16, 0.9, 6.25, 2.35, 3.41, 1.78, hide)
  c.box(9.16, 1.4, 5.35, 1.87, 2.45, 0.32, 'a6b88c')
  for (const s of [-1, 1]) {
    c.ball(9.16 + s * 1.03, 0.82, 6.58, 0.45, 0.49, 0.47, gold, 1)
    c.rod([10 + s * 0.84, -2], [10 + s * 1.03, -1], 3.4, 1.29, hide, 1.81)
    c.cyl(10 + s * 1.03, -1, 1.24, 0.75, 1.62, hide)
    c.box(10 + s * 1.03, -0.47, 0.62, 0.98, 1.76, 0.53, hide)
    c.rod([9.67 + s * 0.74, -0.2], [9.67 + s * 1.2, 1], 4.22, 0.35, hide, 3.73)
    for (let j = 0; j < 4; j++) c.put('k', 9.16 + s * 0.89, 1 + j * 0.44, 5.45, 0.21, 0.21, 0.36, ivory)
  }
  c.at(x, y)
  for (let j = 0; j < 26; j++) {
    const a = (j * pi) / 25,
      u = 7.7 + 3.2 * cos(a),
      h = 0.32 + 3.42 * sin(a)
    c.rod([u, 9.62], [u, 12.3], h, 0.62, rock)
    if (j % 4 === 1) c.ball(u, 9.23, h, 0.23, 0.23, 0.26, lamp, 1)
  }
  for (let j = -6; j <= 6; j++)
    c.rod([7.7 + 0.27 * j, 12.52], [7.7 + 0.31 * j, 14.5], 4.35, 0.33, j % 2 ? '77bace' : '8bd4d9', -0.36, 8)
}
