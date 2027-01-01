import type { Clay } from './clay.ts'

const brick = '865344', brickLight = 'aa7155', stone = 'c19a79'
const iron = '3c4243', rust = '875040', edge = 'b77a57', gold = 'eeb76a'
const wood = '806047', darkWood = '584638', glow = 'f7b65e'

function arch(c: Clay, x: number, width: number) {
  const y = 1.64, r = width / 2, spring = 1.61
  c.rect(x, y, .91, width, .07, 1.42, glow, 0, 1)
  c.ball(x, y, spring, width, .075, width, glow, 1)
  for (const s of [-1, 1]) c.rect(x + s * r, y + .07, .91, .13, .16, 1.45, stone)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12
    c.rod([x + r * Math.cos(a), y + .08], [x + r * Math.cos(b), y + .08],
      spring + r * Math.sin(a), .13, stone, spring + r * Math.sin(b))
    if (i % 2 === 0) c.rod([x, y + .1], [x + r * Math.cos(a), y + .1], spring, .042, iron, spring + r * Math.sin(a))
  }
  for (const dx of [-.25, 0, .25]) c.rect(x + dx * width, y + .1, .96, .045, .07, 1.35, iron)
  for (const z of [.53, .9, 1.27, 1.61]) c.rect(x, y + .11, z, width, .07, .045, iron)
  c.rect(x, y + .1, .21, width + .2, .21, .14, stone)
}

function lamp(c: Clay, x: number, y: number) {
  c.cyl(x, y, .53, .09, 1.02, iron)
  c.cyl(x, y, .08, .19, .16, rust)
  c.ball(x, y, 1.13, .19, .19, .25, glow, 1)
  c.put('k', x, y, 1.29, .25, .25, .12, iron)
}

function crate(c: Clay, x: number, y: number, z: number, size: number) {
  c.box(x, y, z + size / 2, size, size, size, wood)
  for (const s of [-1, 1]) {
    c.rect(x + s * size * .37, y + size * .505, z + size / 2, .045, .035, size, darkWood)
    c.rect(x, y + size * .505, z + size * (.5 + s * .36), size, .035, .045, darkWood)
  }
  c.rod([x - size * .37, y + size * .53], [x + size * .37, y + size * .53], z + size * .16, .045, darkWood, z + size * .84)
}

function crane(c: Clay, x: number, direction: number) {
  const y = 3.05, spread = .56
  c.rect(x, y, .18, 1.55, 1.36, .24, iron)
  // Four splayed legs and their cross-braced open trestle.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const foot: [number, number] = [x + sx * spread, y + sy * .48]
    const top: [number, number] = [x + sx * .31, y + sy * .28]
    c.rod(foot, top, .27, .12, rust, 2.18)
    c.box(foot[0], foot[1], .25, .28, .28, .2, edge)
  }
  for (const sy of [-1, 1]) {
    const yy = y + sy * .46
    c.rod([x - .5, yy], [x + .5, yy], .42, .075, edge)
    c.rod([x - .5, yy], [x + .31, y + sy * .28], .42, .065, rust, 2.09)
    c.rod([x + .5, yy], [x - .31, y + sy * .28], .42, .065, rust, 2.09)
  }
  for (const sx of [-1, 1]) {
    c.rod([x + sx * .5, y - .45], [x + sx * .31, y + .28], .4, .065, rust, 2.08)
    c.rod([x + sx * .5, y + .45], [x + sx * .31, y - .28], .4, .065, rust, 2.08)
  }
  // The high pivot lets the travelling jib clear the ridge of the works.
  const extension = direction > 0 ? 1.96 : 1.35
  for (const side of [-1, 1]) {
    for (const back of [-1, 1]) {
      const p: [number, number] = [x + side * .31, y + back * .28]
      c.rod(p, p, 2.14, .118, rust, 2.16 + extension)
      c.rod(p, [x - side * .31, p[1]], 2.14, .079, edge, 2.16 + extension)
      c.rod(p, [p[0], y - back * .28], 2.14, .069, edge, 2.16 + extension)
    }
  }
  c.baseHeight += extension
  c.cyl(x, y, 2.21, 1.3, .18, iron)
  c.box(x, y, 2.61, 1.18, .91, .7, rust)
  c.rect(x, y + .47, 2.62, .77, .04, .38, glow, 0, 1)
  for (const d of [-.25, 0, .25]) c.rect(x + d, y + .5, 2.62, .04, .04, .38, iron)
  c.rect(x, y, 2.99, 1.27, 1, .12, iron)
  // Twin trusses reach out over the water; the hook remains inside the channel edge.
  const startX = x, endX = x + direction * (direction > 0 ? 3.65 : 3.21), endY = 4.92
  for (const side of [-1, 1]) {
    const sy = y + side * .26, ey = endY + side * .1
    c.rod([startX, sy], [endX, ey], 3.01, .1, rust, 4.32)
    c.rod([startX, sy], [endX, ey], 3.87, .09, rust, 4.43)
    c.rod([startX, sy], [startX, sy], 3.01, .11, edge, 3.87)
    for (let i = 0; i < 7; i++) {
      const a = i / 7, b = (i + 1) / 7
      const p: [number, number] = [startX + (endX - startX) * a, sy + (ey - sy) * a]
      const q: [number, number] = [startX + (endX - startX) * b, sy + (ey - sy) * b]
      c.rod(p, q, 3.87 + .56 * a, .055, edge, 3.01 + 1.31 * b)
      c.rod(p, q, 3.01 + 1.31 * a, .05, rust, 3.87 + .56 * b)
    }
  }
  c.rod([endX, endY - .1], [endX, endY + .1], 4.39, .12, iron)
  c.rod([endX, endY], [endX, endY], 4.35, .035, iron, 2.74)
  c.ball(endX, endY, 2.72, .23, .18, .3, gold)
  c.rod([endX, endY], [endX + direction * .12, endY], 2.61, .065, iron, 2.46)
  c.ball(endX + direction * .12, endY, 2.43, .16, .12, .18, rust)
  c.rod([x - direction * .38, y], [x, y], 2.92, .081, iron, 4.87)
  c.rod([x, y], [endX, endY], 4.87, .031, iron, 4.44)
  c.cyl(x, y, 4.88, .15, .15, glow, 1)
  c.rect(x, y - .47, 2.62, .83, .07, .36, glow, 0, 1)
  for (const d of [-.25, 0, .25]) c.rect(x + d, y - .52, 2.62, .039, .04, .38, iron)
  c.baseHeight -= extension
}

export function ironWharf(c: Clay) {
  // Wharf boards and piles.
  c.rect(0, 2.75, -.14, 15.8, 3.3, .25, darkWood)
  for (let i = 0; i < 35; i++) {
    const y = 1.17 + i * .092
    c.rect(0, y, .005, 15.8, .08, .055, i % 5 ? '967253' : 'ad8663')
  }
  for (let i = -7; i <= 7; i++) for (const y of [1.25, 2.7, 4.26]) {
    c.cyl(i * 1.05, y, -.51, .22, 1.12, darkWood)
    c.cyl(i * 1.05, y, .06, .25, .08, iron)
  }
  c.rect(0, 4.32, .05, 15.8, .16, .16, iron)
  for (const x of [-7.4, -5.8, -4.2, 4.2, 5.8, 7.4]) {
    c.cyl(x, 4.19, .22, .22, .36, iron)
    c.cyl(x, 4.19, .39, .34, .09, rust)
  }
  for (const x of [-7.35, -3.1, 3.1, 7.35]) lamp(c, x, 3.95)

  // Foundry body, with masonry pilasters and a clear central sign field.
  c.rect(0, 0, 1.48, 14.1, 3.15, 2.96, brick)
  c.rect(0, 0, .16, 14.38, 3.2, .3, stone)
  c.rect(0, 0, 2.94, 14.38, 3.2, .2, stone)
  c.rect(0, 0, 3.08, 14.4, 3.2, .11, iron)
  for (const x of [-6.85, -5.45, -4.05, -2.65, 2.65, 4.05, 5.45, 6.85]) {
    c.rect(x, 1.62, 1.53, .19, .2, 2.86, brickLight)
    c.rect(x, 1.69, 2.84, .32, .3, .18, stone)
    c.rect(x, 1.69, .3, .32, .3, .2, stone)
  }
  for (const x of [-6.15, -4.75, -3.35, 3.35, 4.75, 6.15]) arch(c, x, 1.03)
  c.rect(0, 1.63, .89, 2.04, .08, 1.48, '473b34')
  for (let i = -4; i <= 4; i++) c.rect(i * .22, 1.69, .89, .035, .08, 1.43, rust)
  c.rect(0, 1.7, 1.63, 2.2, .17, .14, stone)

  // Parallel raised roof ridges, glazed in small panes like a working foundry.
  for (let i = 0; i < 5; i++) {
    const x = -5.64 + i * 2.82
    c.put('r', x, 0, 3.38, 2.76, 3.15, .63, '4b5453')
    c.rect(x, 0, 3.73, 2.1, 2.35, .08, 'b47c47')
    for (let j = -4; j <= 4; j++) {
      c.rect(x + j * .22, 0, 3.79, .18, 2.2, .045, glow, 0, 1)
      c.rect(x + j * .22, 0, 3.82, .025, 2.23, .045, iron)
    }
    for (const y of [-.85, -.42, 0, .42, .85]) c.rect(x, y, 3.83, 2.1, .035, .045, iron)
  }
  for (const x of [-6.45, -2.05, 2.05, 6.45]) {
    c.cyl(x, -.85, 3.92, .29, .47, iron)
    c.put('k', x, -.85, 4.2, .48, .48, .16, rust)
  }
  // Brick stacks: local top centres are used by the caller for smoke.
  for (const [x, y, h] of [[-5.8, -.92, 8.5], [-3.9, -.95, 7.7], [5.8, -.92, 8.15]]) {
    c.cyl(x, y, (3.05 + h) / 2, .57, h - 3.05, brick)
    for (const z of [3.25, h - .42, h - .16]) c.cyl(x, y, z, .69, .13, brickLight)
    c.cyl(x, y, h, .72, .16, iron)
    c.cyl(x, y, h + .09, .48, .035, '262b2b')
  }
  // Water tower and the lattice stand beneath its wooden tank.
  const tx = 4.25, ty = -.58
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    c.rod([tx + sx * .55, ty + sy * .45], [tx + sx * .39, ty + sy * .32], 3.1, .09, iron, 4.45)
    c.rod([tx + sx * .55, ty + sy * .45], [tx - sx * .39, ty + sy * .32], 3.13, .055, rust, 4.4)
  }
  c.cyl(tx, ty, 4.86, 1.04, .84, wood)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    c.cyl(tx + .51 * Math.cos(a), ty + .51 * Math.sin(a), 4.86, .035, .8, darkWood)
  }
  for (const z of [4.51, 4.85, 5.2]) c.cyl(tx, ty, z, 1.1, .055, iron)
  c.put('k', tx, ty, 5.4, 1.22, 1.22, .37, iron)
  c.ball(tx, ty, 5.61, .12, .12, .12, gold)

  // Heavy exterior steam pipes, flanges and valves leave the sign unobstructed.
  for (const side of [-1, 1]) {
    const a = side * 5.55, b = side * 3.0
    c.rod([a, 1.83], [b, 1.83], 2.69, .18, iron)
    c.rod([a, 1.83], [a, 1.83], .35, .18, iron, 2.69)
    for (let j = 0; j < 5; j++) {
      const x = a + (b - a) * j / 4
      c.ball(x, 1.83, 2.69, .24, .25, .25, rust)
    }
    c.cyl(side * 6.8, 2.75, .38, .49, .72, wood)
    for (const z of [.14, .39, .65]) c.cyl(side * 6.8, 2.75, z, .52, .05, iron)
    crate(c, side * 5.1, 2.35, .05, .55)
    crate(c, side * 5.62, 2.3, .05, .47)
    crate(c, side * 5.1, 2.35, .6, .38)
    crane(c, side * 4.0, side)
  }
}
