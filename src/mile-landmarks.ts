import type { Clay, P } from './clay.ts'

const stone = 'c5b49a', pale = 'ead9b7', dark = '384950', copper = '53877e'
const brass = 'b99558', glow = 'ffd17b', red = 'a84d3e', wood = '84644c'
const tau = Math.PI * 2

function arch(c: Clay, x: number, y: number, z: number, r: number, color = pale) {
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12
    c.rod([x + r * Math.cos(a), y], [x + r * Math.cos(b), y], z + r * Math.sin(a), .12, color, z + r * Math.sin(b))
  }
}

function wheel(c: Clay) {
  c.rect(0, 0, .22, 21, 8.5, .44, stone)
  c.rect(0, 0, .52, 17, 6.6, .18, pale)
  for (const y of [-2.4, 2.4]) {
    for (const s of [-1, 1]) {
      c.rod([s * 7.6, y], [0, y], .65, .4, dark, 11.9)
      c.rod([s * 7.6, y], [0, y], .8, .1, brass, 11.9)
    }
    c.rod([-5.4, y], [5.4, y], 4.2, .22, dark)
  }
  c.rod([0, -3], [0, 3], 11.9, .8, brass)
  c.rect(-7.8, 2.4, 1.5, 3.2, 2.6, 2, stone)
  c.put('h', -7.8, 2.4, 2.9, 3.6, 3, 1, copper)
  c.rect(-7.8, 3.73, 1.8, 2.2, .08, .9, 'f3bf72', 0, 1)
  for (let x = -9; x <= 9; x += 1.5) c.ball(x, 4.15, .9, .19, .19, .19, glow, 1)
}

function wheelMotion(c: Clay, t: number) {
  const r = 9.6, z = 11.9, n = 20, phase = t * .075
  for (const y of [-1.1, 1.1]) {
    for (let i = 0; i < n; i++) {
      const a = tau * i / n + phase, b = tau * (i + 1) / n + phase
      const p: P = [r * Math.cos(a), y], q: P = [r * Math.cos(b), y]
      c.rod(p, q, z + r * Math.sin(a), .19, brass, z + r * Math.sin(b))
      c.rod([0, y], p, z, .09, dark, z + r * Math.sin(a))
      c.ball(p[0], y, z + r * Math.sin(a), .22, .22, .22, glow, 1)
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = tau * i / 10 + phase, x = r * Math.cos(a), h = z + r * Math.sin(a)
    c.rod([x, 0], [x, 0], h, .09, brass, h - .6)
    c.rect(x, 0, h - 1.05, 1.15, 1.35, .72, red)
    c.rect(x, 0, h - .55, 1.25, 1.45, .13, pale)
    c.ball(x, 0, h - .46, .2, .2, .2, glow, 1)
  }
}

function track(t: number): [number, number, number] {
  const a = tau * t
  return [15 * Math.cos(a), 7.8 * Math.sin(a), 5.5 + 2.1 * Math.sin(a * 2 + .4) + 1.1 * Math.cos(a * 3)]
}
function coaster(c: Clay) {
  c.rect(0, 0, .18, 34, 20, .36, 'b7a488')
  for (let i = 0; i < 72; i++) {
    const [x, y, z] = track(i / 72), [u, v, h] = track((i + 1) / 72)
    for (const side of [-1, 1]) {
      const a = tau * i / 72, b = tau * (i + 1) / 72
      const p: P = [x + side * .65 * Math.cos(a), y + side * .65 * Math.sin(a)]
      const q: P = [u + side * .65 * Math.cos(b), v + side * .65 * Math.sin(b)]
      c.rod(p, q, z, .18, dark, h)
      if (i % 2 === 0) {
        c.rod(p, p, .36, .18, wood, z)
        c.rod(p, q, .4, .1, pale, h)
      }
    }
    if (i % 2 === 0) c.rod([x - .7 * Math.cos(tau * i / 72), y - .7 * Math.sin(tau * i / 72)], [x + .7 * Math.cos(tau * i / 72), y + .7 * Math.sin(tau * i / 72)], z - .1, .15, wood)
  }
  c.rect(0, 0, 1, 7, 3, 1.6, stone)
  c.put('r', 0, 0, 2.4, 7.5, 3.5, 1.2, copper)
}
function coasterMotion(c: Clay, t: number) {
  for (let i = 0; i < 4; i++) {
    const u = t * .025 - i * .017, [x, y, z] = track(u), [nx, ny] = track(u + .001)
    const a = Math.atan2(ny - y, nx - x)
    c.rect(x, y, z + .42, 1.5, 1.1, .55, i % 2 ? red : brass, a)
    c.rect(x, y, z + .8, 1.1, .82, .25, dark, a)
  }
}

function pavilion(c: Clay) {
  c.rect(0, 0, .25, 20, 14, .5, stone)
  c.rect(0, 0, 2.7, 18.4, 12.4, 4.5, 'bea98b')
  c.put('r', 0, 0, 6.1, 19, 13, 2.5, copper)
  for (const x of [-7, -3.5, 0, 3.5, 7]) {
    c.rect(x, 6.25, 2.7, 2.35, .12, 3.1, '6d7770')
    c.rect(x, 6.34, 2.7, 1.95, .08, 2.7, 'f2c686', 0, 18)
    arch(c, x, 6.42, 4.05, 1.05)
    for (const s of [-1, 1]) c.rod([x + s * 1.1, 6.42], [x + s * 1.1, 6.42], 1.2, .13, pale, 4.05)
  }
  c.rect(0, 6.85, 3.15, 7, 1.4, .42, red)
  for (let x = -3.2; x <= 3.2; x += .4) c.ball(x, 7.58, 3.1, .16, .16, .16, glow, 1)
  for (const x of [-6.8, 0, 6.8]) {
    c.put('h', x, 6.05, 6.1, 5.4, 1.2, 3.2, stone)
    c.rod([x - 2.3, 6.73], [x, 6.73], 5.05, .15, pale, 7.7)
    c.rod([x, 6.73], [x + 2.3, 6.73], 7.7, .15, pale, 5.05)
    c.ball(x, 6.78, 6.35, .65, .2, .65, brass)
  }
  for (const x of [-9, 9]) {
    c.cyl(x, 5.6, 3, .55, 5.5, pale)
    c.put('k', x, 5.6, 6.4, 1.4, 1.4, 1.8, copper)
    c.ball(x, 5.6, 7.45, .3, .3, .3, brass)
  }
}

function aquarium(c: Clay) {
  c.rect(0, 0, .25, 23, 15, .5, stone)
  c.rect(0, 0, 2.6, 21, 12.8, 4.4, stone)
  c.rect(0, 0, 5, 21.5, 13.2, .35, pale)
  for (const x of [-7, 0, 7]) {
    c.ball(x, 0, 5, 6.8, 9.5, 6.4, '57968f')
    for (let j = 0; j < 12; j++) {
      const a = tau * j / 12
      for (let k = 0; k < 7; k++) {
        const p = Math.PI * k / 14, q = Math.PI * (k + 1) / 14
        c.rod([x + 3.4 * Math.cos(a) * Math.cos(p), 4.75 * Math.sin(a) * Math.cos(p)], [x + 3.4 * Math.cos(a) * Math.cos(q), 4.75 * Math.sin(a) * Math.cos(q)], 5 + 3.2 * Math.sin(p), .1, brass, 5 + 3.2 * Math.sin(q))
      }
    }
    c.ball(x, 0, 8.3, .5, .5, .5, brass)
  }
  for (let x = -9; x <= 9; x += 3) {
    c.rect(x, 6.45, 2.4, 2.25, .1, 3, '487b7b', 0, 18)
    arch(c, x, 6.53, 3.9, 1.08)
    for (const s of [-1, 1]) c.rod([x + s * 1.12, 6.53], [x + s * 1.12, 6.53], .75, .17, pale, 3.9)
  }
  c.rect(0, 6.75, 2, 4, .7, 3, dark)
  c.rect(0, 7.15, 2, 3.45, .1, 2.7, '7cb3a8', 0, 18)
  arch(c, 0, 7.2, 3.35, 1.73, brass)
  for (let i = 1; i < 8; i++) {
    const a = Math.PI * i / 8
    c.rod([0, 7.22], [1.7 * Math.cos(a), 7.22], 3.35, .08, brass, 3.35 + 1.7 * Math.sin(a))
  }
}

function fairground(c: Clay) {
  c.cyl(0, 0, .3, 15.5, .6, stone)
  c.cyl(0, 0, .72, 14.8, .24, red)
  c.cyl(0, 0, 5.4, 15, .45, pale)
  c.put('k', 0, 0, 6.8, 15, 15, 2.6, red)
  for (let i = 0; i < 16; i++) {
    const a = tau * i / 16, x = 7.15 * Math.cos(a), y = 7.15 * Math.sin(a)
    c.rod([x, y], [0, 0], 5.55, .32, i % 2 ? pale : red, 8.05)
    c.cyl(x, y, 3.05, .2, 4.5, brass)
    c.ball(x, y, 5.22, .25, .25, .25, glow, 1)
  }
  c.cyl(0, 0, 8.25, .6, .8, brass)
  c.ball(0, 0, 8.8, .6, .6, .6, glow, 1)
  c.cyl(0, 0, 3, 1.25, 4.4, red)
}
function fairgroundMotion(c: Clay, t: number) {
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8 + t * .18, x = 4.5 * Math.cos(a), y = 4.5 * Math.sin(a), z = 1.7 + .2 * Math.sin(t * 2 + i)
    c.cyl(x, y, 3.1, .1, 4.1, brass)
    c.ball(x, y, z, 1.35, .7, .75, i % 2 ? pale : 'a5c3b8')
    c.ball(x + .5 * Math.cos(a), y + .5 * Math.sin(a), z + .45, .55, .55, .7, pale)
    c.rect(x, y, z + .45, .6, .55, .18, red, a)
  }
}

export function mileLandmark(c: Clay, id: string) {
  if (id === 'mile-wheel') wheel(c)
  else if (id === 'mile-coaster') coaster(c)
  else if (id === 'mile-pavilion') pavilion(c)
  else if (id === 'aquarium') aquarium(c)
  else if (id === 'fairground') fairground(c)
}

export function mileMotion(c: Clay, id: string, t: number) {
  if (id === 'mile-wheel') wheelMotion(c, t)
  else if (id === 'mile-coaster') coasterMotion(c, t)
  else if (id === 'fairground') fairgroundMotion(c, t)
}
