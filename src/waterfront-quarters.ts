import { type Clay, pi, sin, cos, rng } from './clay.ts'
import { ironWharf } from './iron-wharf.ts'
import { threeIslandsLayout as layout } from './three-islands-layout.ts'

const iron = '39434a', copper = '47766d', brass = 'b38b56', stone = 'ae9a82', ivory = 'd4c2a6'
const amber = 'f4b665', night = '2b3c48', brick = '8a5748'

function lantern(c: Clay, x: number, y: number, base: number, h = .85) {
  c.cyl(x, y, base + h * .5, .057, h, iron)
  c.cyl(x, y, base + .1, .13, .2, iron)
  c.ball(x, y, base + h + .11, .16, .16, .25, amber, 1)
  c.put('k', x, y, base + h + .27, .22, .22, .12, copper)
}

// A segmented masonry surround with bronze tracery over a glazed door.
function arch(c: Clay, x: number, y: number, w: number, spring: number, base = 0) {
  const r = w * .5
  c.rect(x, y, base + spring / 2, w, .086, spring, 'c99351', 0, 18)
  c.ball(x, y, base + spring, w, .103, w, 'd6a260', 18)
  for (const s of [-1, 1]) c.rect(x + s * r, y + .05, base + spring / 2, .14, .18, spring, ivory)
  for (const dx of [-.23, 0, .23]) c.rect(x + w * dx, y + .08, base + spring * .52, .044, .06, spring * 1.04, iron)
  c.rect(x, y + .08, base + spring, w, .08, .073, brass)
  for (let j = 0; j < 12; j++) {
    const a = j * pi / 12, b = a + pi / 12
    c.rod([x + r * cos(a), y + .072], [x + r * cos(b), y + .072],
      base + spring + r * sin(a), .162, j === 5 || j === 6 ? brass : ivory, base + spring + r * sin(b))
    if (!(j % 2)) c.rod([x, y + .088], [x + r * cos(a), y + .088], base + spring, .04, iron, base + spring + r * sin(a))
  }
}

function publicPier(c: Clay, x: number, y: number, length: number, width: number) {
  c.rect(x, y + length / 2, -.21, width, length, .24, '756153')
  const n = Math.ceil(length * 4)
  for (let i = 0; i < n; i++)
    c.rect(x, y + (i + .5) * length / n, -.058, width, length / n - .013, .073, i % 4 ? '967659' : 'ab8868')
  for (const s of [-1, 1]) {
    const side = x + s * (width / 2 - .052)
    c.rod([side, y], [side, y + length], .2, .045, iron)
    for (let t = 0; t <= length; t += 1.4) {
      c.cyl(side, y + t, -.42, .12, 1.31, '4a4641')
      c.cyl(side, y + t, .23, .135, .075, brass)
    }
    lantern(c, side, y + length - .18, .015)
  }
}

function rowingBoat(c: Clay, x: number, y: number, length: number, color: string) {
  c.ball(x, y, -.8, .86, length, .42, color)
  c.ball(x, y, -.677, .73, length * .87, .18, ivory)
  c.ball(x, y, -.618, .63, length * .77, .107, '684d39')
  for (const k of [-1, 0, 1]) c.rect(x, y + k * length * .21, -.55, .59, .15, .042, 'aa825a')
  c.rod([x - .12, y - length * .37], [x + .08, y + length * .38], -.5, .035, ivory)
}

function ferryHouse(c: Clay) {
  c.rect(0, 0, .09, 14.6, 6.7, .2, ivory)
  c.rect(0, -.26, 1.42, 13.8, 5.39, 2.62, stone, 0, 23)
  c.rect(0, -.28, 2.73, 14.1, 5.6, .22, ivory)
  c.put('r', 0, -.3, 3.19, 14.04, 5.66, .93, copper)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) arch(c, s * (3 + j * 1.46), 2.48, 1.14, 1.41, .21)
    const x = s * 6.45
    c.rect(x, 2.11, 1.66, 1.1, 1.95, 3.28, 'bdab93')
    c.rect(x, 2.11, 3.29, 1.35, 2.08, .19, ivory)
    c.put('h', x, 2.11, 3.96, 1.49, 2.14, 1.27, copper)
    lantern(c, x, 3.31, .15, 1.51)
    c.rect(s * 4.3, 2.91, 2.31, 4.29, 1.09, .103, '66837b')
    for (let k = 0; k < 8; k++) c.rect(s * (2.37 + k * .55), 2.91, 2.39, .05, 1.1, .063, brass)
    publicPier(c, s * 4.5, 3.19, 15.4, 2.23)
    for (let j = 0; j < 4; j++) {
      rowingBoat(c, s * 6.17, 11.6 + j * 2.12, 1.94, j % 2 ? '5c7979' : '954e3f')
      lantern(c, s * 3.7, 5.6 + j * 3.26, -.026)
    }
    for (let j = 0; j < 4; j++) c.rect(s * 4.5, 3.37 + .21 * j, .147 - j * .042, 2.26, .23, .12, ivory)
  }
  c.rect(0, .75, 1.69, 4.35, 4.57, 3.35, '897062')
  for (const x of [-1.42, 0, 1.42]) arch(c, x, 3.046, 1.24, 1.08, .19)
  c.rect(0, .74, 3.32, 4.55, 4.78, .2, ivory)
  c.cyl(0, .7, 3.83, 3.1, .96, '9b856b')
  c.ball(0, .7, 4.26, 3.41, 3.41, 2.4, copper)
  for (let j = 0; j < 12; j++) {
    const a = j * pi / 6
    c.cyl(1.51 * sin(a), .7 + 1.51 * cos(a), 3.77, .106, .91, ivory)
    c.rod([1.71 * sin(a), .7 + 1.71 * cos(a)], [.63 * sin(a), .7 + .63 * cos(a)], 4.36, .049, brass, 5.43)
  }
  c.cyl(0, .7, 5.55, .63, .64, 'c19250', 1)
  c.put('k', 0, .7, 6, .87, .87, .59, copper)
  c.ball(0, 3.046, 2.77, 1.06, .14, 1.06, iron)
  c.ball(0, 3.12, 2.77, .89, .052, .89, 'e2af69', 1)
  c.rod([0, 3.18], [.25, 3.18], 2.77, .048, iron, 2.88)
  c.rod([0, 3.18], [0, 3.18], 2.77, .046, iron, 3.14)
}

function baths(c: Clay) {
  c.rect(0, 0, .07, 17.4, 8.73, .15, ivory)
  c.rect(0, 0, .17, 10.6, 6.4, .2, '399198', 0, 8)
  for (let i = -3; i <= 3; i++) c.rect(0, i * .81, .28, 9.8, .055, .042, 'b1ccb4')
  for (const s of [-1, 1]) {
    c.rect(s * 6.36, 0, 1.54, 3.24, 7.7, 3.08, stone, 0, 23)
    c.rect(s * 6.36, 0, 3.14, 3.42, 7.97, .21, ivory)
    c.rect(s * 6.36, 1.82, 3.61, 2.63, 3.16, .93, copper, 0, 25)
    c.ball(s * 6.36, 1.82, 4.04, 2.91, 3.47, 2.77, '4d827d')
    c.cyl(s * 6.36, 1.82, 5.69, .085, .66, brass)
    c.ball(s * 6.36, 1.82, 5.96, .16, .16, .21, amber, 1)
    arch(c, s * 6.36, 3.92, 2.11, 1.64, .13)
    for (let j = -3; j <= 3; j++) {
      c.cyl(j * 1.47, s * 3.67, 1.35, .152, 2.69, ivory)
      c.cyl(j * 1.47, s * 3.67, 2.57, .27, .21, brass)
      if (j < 3) arch(c, (j + .5) * 1.47, s * 3.67, 1.26, 1.7, .25)
    }
    c.rect(0, s * 3.72, 2.73, 10.4, .71, .24, copper)
    publicPier(c, s * 5.48, 4.1, 12.5, 1.4)
    for (let i = 0; i < 4; i++) {
      c.rect(s * (2.91 + .65 * i), 5.57, .19, .59, 1.35, .14, i % 2 ? 'e3bd82' : 'a05e53')
      c.cyl(s * (2.91 + .65 * i), 5.5, .69, .052, 1.33, iron)
      c.put('k', s * (2.91 + .65 * i), 5.5, 1.4, 1.19, 1.19, .36, i % 2 ? ivory : 'b95744')
    }
  }
  for (let j = 0; j < 28; j++) {
    const a = (j + .5) * pi / 28
    const y = 3.73 * cos(a), z = 2.75 + 2 * sin(a)
    c.rect(0, y, z, 10.32, .424, .24, '7eb4a9', 0, 18)
    for (let k = -4; k <= 4; k++) c.rect(k * 1.24, y, z + .11, .064, .45, .21, copper)
  }
  c.rect(0, 4.2, 1.23, 5.95, .8, .14, brass)
  for (const x of [-2.84, 2.84]) c.cyl(x, 4.48, .77, .124, 1.21, copper)
}

function fishMarket(c: Clay) {
  c.rect(0, 0, .13, 12.3, 6.31, .28, '99816d')
  c.rect(0, -1.16, .99, 11.4, 3.03, 1.81, brick, 0, 27)
  for (let j = -2; j <= 2; j++) {
    const x = j * 2.32, pigment = ['a64836', '547972', 'a17943', '803c32', '356974'][j + 2]
    c.put('r', x, 0, 2.55, 2.33, 5.58, 1.23, '495d66')
    c.rect(x, 2.63, 2.1, 2.39, .39, .17, ivory)
    c.put('h', x, 2.68, 2.52, 2.24, .25, 1.08, brick)
    c.ball(x, 2.81, 2.43, .5, .069, .5, amber, 1)
    for (const side of [-1, 1]) c.rect(x + 1.09 * side, 1.45, 1.06, .135, 2.57, 2.12, stone)
    c.rect(x, 1.8, .47, 1.98, .86, .47, '7a5341')
    for (let k = -3; k <= 3; k++) {
      c.rect(x + k * .305, 2.45, 1.81, .305, 1.39, .067, k % 2 ? pigment : ivory)
      c.rect(x + k * .305, 3.15, 1.76, .296, .064, .16, k % 2 ? pigment : ivory)
      c.ball(x + k * .24, 1.83, .73, .19, .49, .13, k % 2 ? '79a2a1' : 'c3c8b6')
    }
    for (const dx of [-.74, .74]) c.ball(x + dx, 2.12, 1.56, .19, .19, .22, amber, 1)
    for (let i = 0; i < 3; i++) c.rect(x + .28 + i * .34, 2.75, .41, .31, .42, .27, 'a97440')
  }
  for (const s of [-1, 1]) {
    publicPier(c, s * 4.7, 3.1, 12.6, 1.87)
    for (let i = 0; i < 2; i++) rowingBoat(c, s * 3.1, 10.62 + i * 3.31, 2.95, i ? '3f637b' : '9c5847')
  }
}

function shipyard(c: Clay) {
  for (let j = -1; j <= 1; j++) {
    const x = j * 4
    c.rect(x, 0, 1.53, 3.91, 4.09, 3.06, brick, 0, 27)
    c.put('r', x, 0, 3.48, 4, 4.38, 1.05, '50626b')
    c.rect(x, 2.1, .85, 2.8, .14, 1.69, '453d34')
    for (let i = -4; i <= 4; i++) c.rect(x + i * .29, 2.19, 2.51, .247, .08, .66, 'd99557', 0, 18)
    c.rect(x, 2.22, 2.93, 3.13, .21, .13, brass)
    for (const s of [-1, 1]) {
      c.rect(x + s * 1.82, 2.17, 1.54, .22, .27, 3.07, stone)
      c.cyl(x + 1.26 * s, 4.7, 1.18, .14, 2.36, iron)
      c.rect(x + s * 1.24, 7.42, .06, .13, 10.6, .11, iron)
      c.rod([x + 1.26 * s, 4.7], [x, 4.7], 1.53, .094, iron, 2.36)
    }
    c.rect(x, 4.7, 2.4, 3, .18, .25, 'b88840')
    c.rod([x, 4.7], [x, 4.7], 2.38, .045, iron, 1.27)
    publicPier(c, x, 3.96, 10.46, 2.65)
    c.ball(x, 9.83, .14, 1.95, 6, 1.16, j === 1 ? '496b78' : 'a75539')
    c.rect(x, 9.51, .61, 1.59, 3.43, .51, ivory)
    c.rect(x, 9.02, .99, 1.21, 1.35, .56, '537075')
    c.rect(x, 9.02, 1.28, 1.44, 1.54, .12, night)
  }
}

function lightStation(c: Clay) {
  const random = rng(431)
  for (let j = 0; j < 25; j++) {
    const a = 2 * pi * j / 25, r = 1.48 + random() * .52
    c.put('t', cos(a) * r, sin(a) * r, -.42, .95 + random(), 1.12, .91 + random() * .9, j % 2 ? '706863' : '66666a', a)
  }
  c.cyl(0, 0, -.34, 3.28, 1.26, '695e55')
  c.cyl(0, 0, .27, 3.44, .24, stone)
  for (let j = 0; j < 13; j++) {
    const d = 2.35 - j * .08
    c.cyl(0, 0, .49 + j * .39, d, .43, j > 2 && j < 6 || j >= 9 && j <= 11 ? '9d3d34' : 'd4cab0')
    if (j === 7 || j === 4) arch(c, 0, d / 2, .26, .32, j * .39 + .21)
  }
  c.rect(0, 1.11, .72, .53, .15, .79, night)
  c.rect(0, 1.184, .74, .39, .038, .65, '6e4335')
  for (let j = -2; j <= 2; j++) c.rect(j * .079, 1.205, .72, .009, .02, .62, '362820')
  c.ball(.13, 1.221, .68, .06, .081, .06, brass)
  for (const s of [-1, 1]) {
    c.rect(.275 * s, 1.12, .73, .084, .23, .72, stone)
    c.cyl(.89 * s, .9, .8, .062, .91, iron)
    c.cyl(.89 * s, .9, 1.29, .14, .21, amber, 1)
    c.put('k', .89 * s, .9, 1.47, .26, .26, .22, iron)
  }
  for (const z of [.49, 1.59, 2.77, 3.95, 5.08]) c.cyl(0, 0, z, 2.51 - .202 * z, .067, stone)
  c.cyl(0, 0, 5.42, 2.22, .19, iron)
  c.cyl(0, 0, 5.68, 1.32, .47, '4b5352')
  for (let i = 0; i < 16; i++) {
    const a = i * pi / 8, b = a + pi / 8
    c.cyl(cos(a), sin(a), 5.7, .041, .45, iron)
    c.rod([cos(a), sin(a)], [cos(b), sin(b)], 5.92, .047, brass)
    if (i % 2 === 0) c.cyl(.61 * cos(a), .61 * sin(a), 6.16, .052, 1, iron)
  }
  c.put('k', 0, 0, 6.96, 1.82, 1.82, .83, copper)
  c.cyl(0, 0, 7.46, .051, .57, brass)
  c.ball(0, 0, 7.78, .17, .17, .17, amber, 1)
}

function arrivals(c: Clay) {
  const hall = '847764'
  for (const s of [-1, 1]) {
    c.rect(s * 2.05, 0, .85, .22, 1.74, 1.72, hall)
    c.cyl(s * 2.05, 1.09, .81, .154, 1.61, copper)
    c.cyl(s * 2.05, 1.09, 1.68, .34, .21, brass)
    c.ball(s * 2.05, 1.09, 1.91, .25, .25, .37, amber, 1)
  }
  c.rect(0, 0, 1.62, 4.43, 2, .142, copper)
  for (let j = -6; j <= 6; j++) {
    const x = j * .31, top = .84 * Math.sqrt(1 - (j / 6.5) ** 2)
    c.rect(x, 0, 1.69 + top / 2, .308, 1.72, top, 'ad8849', 0, 18)
    c.rect(x, .9, 1.69 + top / 2, .059, .08, top, iron)
  }
}

export function waterfrontQuarters(c: Clay, only?: string) {
  for (const s of layout.waterfront) {
    if (only && s.id !== only) continue
    c.baseHeight = s.floor
    c.at(...s.center, s.yaw)
    switch (s.id) {
      case 'bristol-house': ferryHouse(c); break
      case 'north-baths': baths(c); break
      case 'quay-market': fishMarket(c); break
      case 'tricorner-dock': shipyard(c); break
      case 'ironworks': ironWharf(c); break
      case 'sound-light': lightStation(c); break
      case 'grand-pier': arrivals(c); break
    }
  }
  c.baseHeight = 0
  c.at()
}
