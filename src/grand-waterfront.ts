import { Clay, pi } from './clay.ts'

const stone = 'aa9983', pale = 'c6b49a', dark = '354348', glow = 'f4b85f'

// Local bridge coordinates run from Midtown toward Old Gotham.
export const harborBridgeAlignment = {
  landfalls: [[457, 601.2], [430, 632.5]] as const,
  width: 4.8,
  laneOffsets: [-0.8, 0.8] as const,
  pedestrianOffsets: [-1.95, 1.95] as const,
  deckHeight: 1.65,
} as const

// A second, monumental crossing sits west of the intimate Park Row bridge.
// Its two masonry portals and long catenaries frame the harbor from the opening view.
function harborBridge(c: Clay) {
  const [[startX, startY], [endX, endY]] = harborBridgeAlignment.landfalls
  const length = Math.hypot(endX - startX, endY - startY)
  const tower = 7.5
  c.at(startX, startY, Math.atan2(startX - endX, endY - startY))
  for (const side of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const height = 1.62 - j * 0.098
      const y = side === 1 ? length + j * 0.23 : -j * 0.23
      c.rect(0, y, height / 2, 4.8, 0.24, height, stone)
    }
  }
  c.box(0, length / 2, 1.28, 4.8, length, 0.55, '706d68')
  c.box(0, length / 2, 1.6, 3.2, length, 0.09, '665e58')
  for (const side of [-1, 1]) {
    c.box(side * 2.32, length / 2, 1.72, 0.18, length, 0.34, stone)
    c.box(side * 2.38, length / 2, 0.96, 0.22, length, 0.18, dark)
    for (let y = 0; y < length; y += 0.9) {
      c.rod([side * 2.4, y], [side * 2.4, Math.min(y + 0.9, length)], 0.98, 0.07, dark, 1.48)
      c.rod([side * 2.4, y], [side * 2.4, Math.min(y + 0.9, length)], 1.48, 0.07, dark, 0.98)
    }
  }
  for (const y of [tower, length - tower]) {
    for (const side of [-1, 1]) {
      c.box(side * 2.65, y, 7.2, 0.78, 1, 1.3, stone)
      c.box(side * 2.65, y, 7.85, 0.92, 1.1, 0.19, pale)
      c.put('h', side * 2.65, y, 8.2, 0.92, 1.1, 0.56, dark)
      c.box(side * 2.65, y, 0.48, 1.25, 2.15, 1.7, '746d63')
      c.box(side * 2.65, y, 3.55, .91, 1.25, 5.2, stone, 0, -3)
      c.box(side * 2.65, y, .33, 1.68, 2.59, .96, stone, 0, -3)
      c.rect(side * 2.65, y, .86, 1.69, 2.71, .15, pale)
      for (const facet of [-1, 1]) {
        c.rect(side * 3.15, y + facet * .46, 3.74, .28, .31, 5.14, stone, 0, -3)
        c.cyl(side * 3.21, y + facet * .48, 1.44, .41, .52, pale)
        c.ball(side * 3.36, y + facet * .48, 1.77, .24, .24, .22, glow, 1)
      }
      c.box(side * 2.65, y, 6.18, 1.18, 1.48, 0.24, pale)
      c.box(side * 2.65, y, 6.48, 0.87, 1.08, 0.43, stone)
      for (let z = 1.45; z < 6; z += 0.55) c.box(side * 2.65, y, z, 0.97, 1.31, 0.055, pale)
      for (const face of [-1, 1]) {
        c.rect(side * 2.65, y + face * 0.66, 3.7, 0.4, 0.06, 3.7, '716a60')
        c.rect(side * 2.65, y + face * 0.7, 3.7, 0.12, 0.04, 3.5, 'e9ae63', 0, 1)
      }
      c.ball(side * 2.65, y, 8.53, 0.29, 0.29, 0.35, glow, 1)
    }
    c.box(0, y, 5.65, 5.5, 1.2, 0.62, stone, 0, -3)
    c.rect(0, y, 6.79, 4.86, 1.18, .54, stone, 0, -3)
    c.rect(0, y, 7.07, 5.08, 1.32, .14, pale)
    for (const dir of [-1, 1]) for (let i = -4; i <= 4; i++) {
      c.rect(i * .445, y + dir * .596, 6.81, .21, .048, .34, '594433')
      c.rect(i * .445, y + dir * .625, 6.8, .127, .036, .28, glow, 0, 1)
    }
    c.box(0, y, 6.01, 5.8, 1.42, 0.14, pale)
    // Cornice courses and illuminated stone recesses give the portals depth.
    c.rect(0, y, 6.28, 5.65, 1.3, 0.38, stone)
    c.rect(0, y, 6.5, 5.9, 1.5, 0.1, pale)
    for (const face of [-1, 1]) {
      for (const x of [-1.75, -1.17, -0.58, 0, 0.58, 1.17, 1.75]) {
        c.rect(x, y + face * 0.66, 6.26, 0.34, 0.05, 0.18, '786f62')
      }
      for (const side of [-1, 1]) {
        c.rect(side * 2.65, y + face * 0.78, 1.25, 0.55, 0.05, 0.66, 'dc9b54', 0, 1)
        c.rect(side * 2.65, y + face * 0.81, 1.25, 0.09, 0.04, 0.67, pale)
      }
    }
    // Voussoirs outline the tall open portal.
    for (let j = 0; j < 25; j++) {
      const x = (j - 12) * .174
      const floor = 3.13 + 2.27 * Math.sqrt(1 - (x / 2.185) ** 2)
      c.rect(x, y, (5.75 + floor) / 2, .18, 1.24, 5.75 - floor, stone, 0, -3)
      for (const dir of [-1, 1]) {
        const a = j * pi / 25, b = (j + 1) * pi / 25
        const p: [number, number] = [2.18 * Math.cos(a), y + dir * .666]
        const q: [number, number] = [2.18 * Math.cos(b), y + dir * .666]
        c.rod(p, q, 3.13 + 2.27 * Math.sin(a), .235, pale, 3.13 + 2.27 * Math.sin(b))
        if (j % 2) c.ball(p[0], p[1] + dir * .069, 3.12 + 2.27 * Math.sin(a), .115, .115, .145, glow, 1)
      }
    }
  }
  // Raised pedestrian walks leave two clear lanes for later moving traffic.
  for (const side of [-1, 1]) {
    c.box(side * 1.95, length / 2, 1.69, 0.55, length, 0.12, pale)
    c.box(side * 1.62, length / 2, 1.7, 0.07, length, 0.12, stone)
  }
  for (let y = 1; y < length - 1; y += 2) c.rect(0, y, 1.66, 0.05, 0.8, 0.02, pale)
  const cable = (y: number) => {
    if (y < tower) return 2.15 + 5.55 * y / tower
    if (y > length - tower) return 2.15 + 5.55 * (length - y) / tower
    return 3 + 4.7 * ((y - length / 2) / (length / 2 - tower)) ** 2
  }
  for (const side of [-1, 1]) {
    for (let y = 0; y < length; y += 0.4) {
      const next = Math.min(length, y + 0.4)
      c.rod([side * 2.55, y], [side * 2.55, next], cable(y), 0.13, dark, cable(next))
      c.ball(side * 2.55, y, cable(y) + .113, .179, .179, .189, glow, 1)
      if (Math.round(y * 10) % 8 === 0) c.rod([side * 2.55, y], [side * 2.55, y], 1.72, 0.045, dark, cable(y))
    }
    for (let y = 0.8; y < length; y += 1.6) {
      c.cyl(side * 2.12, y, 2.1, 0.055, 0.8, dark)
      c.ball(side * 2.12, y, 2.53, 0.19, 0.19, 0.23, glow, 1)
    }
  }
}

function quays(c: Clay) {
  c.at()
  // A stepped promenade follows the Midtown waterfront, with illuminated arcade bays.
  for (const [x, w] of [[439, 17], [455, 14]]) {
    c.box(x, 599.1, 0.25, w, 2.0, 0.5, '8c8071')
    c.box(x, 600.05, 0.08, w, 0.75, 0.28, stone)
    c.box(x, 600.45, -0.12, w, 0.55, 0.2, '776c61')
    for (let dx = -w / 2 + 0.8; dx < w / 2; dx += 1.25) {
      c.box(x + dx, 600.46, 0.12, 0.8, 0.08, 0.6, '4a4942')
      c.box(x + dx, 600.52, 0.13, 0.53, 0.04, 0.42, 'd4934f', 0, 1)
      c.put('h', x + dx, 600.54, 0.48, 0.85, 0.13, 0.38, pale)
      c.cyl(x + dx, 599.8, 0.77, 0.045, 0.7, dark)
      c.ball(x + dx, 599.8, 1.16, 0.16, 0.16, 0.2, glow, 1)
    }
  }
  // Cargo stages and warehouses add color and scale to the working harbor.
  for (const [x, y, color] of [[550, 661, 'a64e39'], [556, 663, '477877'], [562, 662, 'ba8751']] as const) {
    c.at(x, y)
    for (let j = 0; j < 3; j++) {
      c.box(j * 0.55 - 0.55, 0, 0.43, 0.5, 1.15, 0.7, color)
      c.box(j * 0.55 - 0.55, 0, 0.8, 0.51, 1.16, 0.06, pale)
    }
    for (const side of [-1, 1]) c.cyl(side * 1.1, 1, 0.19, 0.12, 0.6, dark)
  }
}

function westernMoorings(c: Clay) {
  // Open timber piers stand on piles beside the freighter.
  for (const [x, y, length] of [[412, 621, 9], [421, 621.4, 7]] as const) {
    c.at(x, y)
    const back = 632.6 - y
    for (let j = 0; j < 40; j++) {
      const u = (j + 0.5) / 40
      const level = 0.365 + 0.16 * u
      c.rect(0, u * back, level - 0.07, 1.1, back / 40 - 0.008, 0.14, j % 3 ? '977758' : 'b08c68')
      if (j % 6) continue
      for (const s of [-1, 1]) c.cyl(s * 0.48, u * back, 0, 0.073, 1.24, dark)
    }
    for (const s of [-1, 1]) c.rod([s * 0.48, 0.5], [s * 0.48, back], 0.59, 0.04, dark, 0.65)
    c.box(0, 0, 0.25, length, 1.15, 0.22, '786a5a')
    for (let dx = -length / 2 + 0.4; dx < length / 2; dx += 0.65) {
      c.box(dx, 0, 0.38, 0.07, 1.15, 0.04, pale)
      for (const side of [-1, 1]) c.cyl(dx, side * 0.48, -0.03, 0.11, 0.8, dark)
    }
    for (const dx of [-length / 2 + 0.7, length / 2 - 0.7]) {
      c.cyl(dx, 0, 0.53, 0.1, 0.35, dark)
      c.ball(dx, 0, 0.74, 0.14, 0.14, 0.16, glow, 1)
    }
  }
  c.at()
}

function ships(c: Clay) {
  // A compact working freighter gives the western basin its own silhouette.
  c.at(416, 617, 0.04, 1.15)
  c.box(0, 0, -0.05, 9.4, 2.15, 0.72, '34474a')
  c.put('h', 4.75, 0, -0.05, 0.85, 2.15, 0.72, '34474a', pi / 2)
  c.rect(0, 0, 0.36, 8.8, 1.85, 0.12, '9a8066')
  for (const x of [-2.2, 0, 2.2]) {
    c.box(x, 0, 0.62, 1.75, 1.35, 0.42, '705c4d')
    c.rect(x, 0, 0.85, 1.8, 1.4, 0.08, 'b29a77')
  }
  c.box(-3.4, 0, 0.91, 1.5, 1.42, 1.05, 'c1ae91')
  c.rect(-3.4, 0, 1.47, 1.6, 1.5, 0.1, dark)
  c.cyl(-2.75, 0, 1.65, 0.25, 0.8, '9a503a')
  c.cyl(-2.75, 0, 2.08, 0.27, 0.12, dark)
  for (const x of [-1.4, 2.5]) {
    c.cyl(x, 0, 1.45, 0.055, 2, dark)
    c.rod([x, 0], [x + 1.1, 0], 2.3, 0.045, dark, 1.25)
  }
  for (let x = -4; x <= 4; x += 0.6) for (const side of [-1, 1]) {
    c.ball(x, side * 1.08, 0.06, 0.09, 0.04, 0.09, glow, 1)
  }
  for (const [x, y, yaw] of [[405, 624, -0.2], [429, 609, 0.12]]) {
    c.at(x, y, yaw)
    c.box(0, 0, 0, 2.5, 0.9, 0.5, '37484b')
    c.box(-0.25, 0, 0.42, 0.9, 0.66, 0.48, 'bb9a72')
    c.box(-0.25, 0, 0.7, 1.05, 0.75, 0.1, dark)
    c.cyl(0.5, 0, 0.72, 0.14, 0.9, '9c5540')
    for (const side of [-1, 1]) c.rect(-0.25, side * 0.35, 0.48, 0.53, 0.04, 0.2, glow, 0, 1)
  }
  c.at()
}

// The passenger terminal is a low, layered terrace so the station remains visible.
export function passengerQuay(c: Clay) {
  c.at()
  c.box(483.5, 606.45, 0.12, 19, 4.9, 0.42, '82766a')
  c.rect(483.5, 607.55, 0.36, 19, 2.55, 0.14, 'b4a28b')
  c.rect(483.5, 608.8, 0.17, 19, 0.4, 0.35, '8d7d6d')
  for (let x = 474.5; x <= 492.5; x += 0.55) {
    c.rect(x, 608.34, 0.45, 0.035, 0.7, 0.025, '82776a')
    if (Math.round((x - 474.5) / 0.55) % 3 === 0) {
      c.cyl(x, 608.65, 0.5, 0.09, 0.24, dark)
    }
  }
  // Two small booking offices under long glass-and-brass passenger shelters.
  for (const x of [478.5, 488.1]) {
    c.box(x, 605.35, 0.91, 3.6, 1.35, 1.05, 'b7a58b')
    c.rect(x, 605.35, 1.49, 3.85, 1.6, 0.13, 'dbcaad')
    for (let dx = -1.25; dx <= 1.25; dx += 0.62) {
      c.rect(x + dx, 606.04, 1.03, 0.42, 0.04, 0.53, 'e7ac62', 0, 1)
    }
    c.rect(x, 605.35, 1.66, 2.9, 1.12, 0.12, '6e7971')
    for (const dx of [-1.6, 1.6]) for (const y of [606.4, 607.35]) {
      c.cyl(x + dx, y, 0.93, 0.045, 1.1, '5c5549')
    }
    c.rect(x, 606.88, 1.53, 3.45, 1.18, 0.1, '78918b')
    for (let dx = -1.5; dx <= 1.5; dx += 0.5) c.rect(x + dx, 606.88, 1.6, 0.035, 1.18, 0.04, pale)
  }
  for (const x of [475.3, 481.5, 485.3, 491.8]) {
    c.cyl(x, 608.1, 0.84, 0.055, 0.9, dark)
    c.ball(x, 608.1, 1.35, 0.18, 0.18, 0.23, glow, 1)
  }
  // Luggage, winches, and small passengers give the terminal a lived-in scale.
  for (const [x, y, color] of [[476.3, 607.8, 'a66c4c'], [480.9, 607.7, '795e4c'], [486.3, 607.8, 'b48c60'], [490.6, 607.7, '775e51']] as const) {
    c.rect(x, y, 0.55, 0.45, 0.29, 0.25, color)
    c.rect(x + 0.23, y + 0.08, 0.52, 0.26, 0.23, 0.19, 'c09a68')
  }
  for (const x of [475.1, 492]) {
    c.cyl(x, 608.15, 0.6, 0.16, 0.3, dark)
    c.rod([x - 0.25, 608.15], [x + 0.25, 608.15], 0.75, 0.06, 'b69972')
  }
}

export function passengerLiner(c: Clay) {
  // Broadside and slightly angled, within the passenger berth.
  c.at(484, 610.85, 0.015)
  // Closely spaced tapered sections form a rounded stern and a fine, rising bow.
  for (let i = 0; i < 56; i++) {
    const x = -6.8 + (i + 0.5) * 0.25
    const stern = Math.min(1, Math.sqrt(Math.max(0, (x + 6.8) / 1.2)))
    const bow = Math.min(1, Math.sqrt(Math.max(0, (7.2 - x) / 2.15)))
    const width = 3.05 * Math.min(stern, bow)
    const sheer = x > 5 ? (x - 5) * 0.065 : x < -5.6 ? (-5.6 - x) * 0.04 : 0
    c.rect(x, 0, -0.27 + sheer, 0.255, width * 0.86, 0.46, '853f31')
    c.rect(x, 0, 0.04 + sheer, 0.255, width, 0.72, '263944')
    c.rect(x, 0, 0.41 + sheer, 0.255, width + 0.025, 0.065, 'ba805a')
  }
  c.box(-0.3, 0, 0.57, 12.55, 2.77, 0.27, 'c6b293')
  c.box(-0.65, 0, 0.95, 9.7, 2.15, 0.55, 'e0cfb0')
  c.rect(-0.65, 0, 1.27, 10.0, 2.28, 0.12, 'f0dfbd')
  c.box(-0.9, 0, 1.52, 7.4, 1.75, 0.42, 'd9c7a9')
  c.rect(-0.9, 0, 1.78, 7.7, 1.88, 0.12, 'f1e1c3')
  c.box(3.45, 0, 1.05, 1.35, 1.65, 0.52, 'd8c7aa')
  for (const x of [-2.7, -0.45, 1.8]) {
    c.cyl(x, 0, 2.38, 0.66, 1.18, 'b65b40')
    c.cyl(x, 0, 2.94, .71, .23, dark)
    c.rect(x, 0, 1.84, 0.9, 0.95, 0.09, pale)
  }
  for (let x = -6; x <= 5.7; x += 0.48) for (const side of [-1, 1]) {
    c.ball(x, side * 1.54, 0.09, 0.105, 0.045, 0.105, glow, 1)
    if (x > -5.3 && x < 4.2) c.rect(x, side * 1.09, 1.03, 0.3, 0.04, 0.23, glow, 0, 1)
    if (x > -4.4 && x < 2.8) c.rect(x, side * 0.89, 1.53, 0.28, 0.04, 0.18, 'eebc76', 0, 1)
    c.cyl(x, side * 1.27, 0.81, 0.025, 0.3, pale)
  }
  for (const side of [-1, 1]) {
    c.rod([-6.1, side * 1.27], [5.75, side * 1.27], 0.97, 0.035, pale)
    c.rod([-4.6, side * 0.98], [2.75, side * 0.98], 1.95, 0.035, pale)
    for (let x = -4.5; x <= 2.7; x += 0.4) c.cyl(x, side * 0.98, 1.86, 0.025, 0.2, pale)
    // Suspended clinker lifeboats and their curved davits line the boat deck.
    for (const x of [-3.8, -2.2, -0.6, 1, 2.5]) {
      c.ball(x, side * 1.11, 1.76, 1.05, 0.4, 0.23, 'c99665')
      c.rect(x, side * 1.11, 1.85, 0.83, 0.26, 0.045, 'e4d3b2')
      for (const dx of [-0.42, 0.42]) {
        c.rod([x + dx, side * 0.82], [x + dx, side * 1.18], 1.98, 0.035, pale, 2.12)
        c.rod([x + dx, side * 1.18], [x + dx, side * 1.18], 2.12, 0.025, dark, 1.85)
      }
    }
    for (const x of [-5.3, 3.75]) {
      c.cyl(x, side * 1.12, 1.12, 0.045, 0.35, dark)
      c.ball(x, side * 1.12, 1.34, 0.16, 0.16, 0.13, 'ffcf82', 1)
    }
  }
  // Forecastle equipment, bridge glazing, ventilators, and deck fittings.
  c.rect(4.05, 0, 1.38, 1.75, 1.82, 0.12, pale)
  for (const side of [-1, 1]) {
    c.rect(3.45, side * 0.84, 1.1, 1.03, 0.04, 0.22, 'eebc76', 0, 1)
    for (const x of [-4.95, 4.95, 5.55]) {
      c.cyl(x, side * 0.75, 0.84, 0.13, 0.26, dark)
      c.cyl(x, side * 0.75, 1.0, 0.2, 0.07, 'bd9a70')
    }
  }
  for (const x of [-3.5, -1.2, 1.1, 2.9]) {
    c.cyl(x, 0.66, 2.03, 0.11, 0.42, 'd9c7a9')
    c.ball(x, 0.66, 2.25, 0.25, 0.2, 0.15, 'd9c7a9')
  }
  c.rod([5.55, -0.75], [5.55, 0.75], 0.85, 0.08, dark)
  c.cyl(5.55, 0, 0.86, 0.22, 0.22, '8e795f')
  for (const x of [-5.5, 4.8]) {
    c.cyl(x, 0, 2.02, .067, 3.11, dark)
    for (const side of [-1, 1]) c.rod([x, 0], [x + side * .78, side * 1.23], 3.45, .033, 'b5966b', 1.02)
    c.rod([x, 0], [x + (x < 0 ? 1.2 : -1.2), 0], 2.52, 0.035, dark, 1.65)
  }
  for (let k = 0; k < 42; k++) {
    const x = -5.5 + 10.3 * k / 41
    const h = 3.5 - .61 * Math.sin(k * pi / 41)
    c.ball(x, 0, h, .066, .066, .066, 'ffd286', 1)
    if (k) c.rod([x - 10.3 / 41, 0], [x, 0], 3.5 - .61 * Math.sin((k - 1) * pi / 41), .018, dark, h)
  }
  for (const x of [-4.8, 4.6]) c.rod([x, -1.25], [x - 0.5, -1.8], 0.65, 0.055, 'c5ab7d', 0.48)
  c.at()
}

export function grandWaterfront(c: Clay) {
  c.baseHeight = 0
  harborBridge(c)
  quays(c)
  westernMoorings(c)
  ships(c)
  passengerQuay(c)
  passengerLiner(c)
  c.at()
}
