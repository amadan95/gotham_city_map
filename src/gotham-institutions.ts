import type { Clay } from './clay.ts'

const stone = 'b9a38a', light = 'ddc9a4', dark = '38464a', copper = '668e80', brass = 'bc965d', glass = '82aaa5', glow = 'f4c477'

function academy(c: Clay) {
  c.box(0, 0, .25, 25, 16, .5, stone)
  c.box(0, -4, 4, 23, 7, 7.5, stone)
  c.put('r', 0, -4, 8.7, 23.5, 7.5, 2.4, copper)
  for (const x of [-9.3, 9.3]) {
    c.box(x, 1, 3.5, 4.3, 12, 6.5, stone)
    c.put('r', x, 1, 7.4, 4.8, 12.4, 1.8, copper)
    c.box(x, 7, 3.7, 4.6, .4, 7, light)
    c.put('r', x, 7, 8.1, 4.8, 1, 2, copper)
  }
  for (let x = -10; x <= 10; x += 2.5) {
    c.box(x, -.42, 4, 1, .15, 3, glow, 0, 18)
    c.box(x, -.3, 4, .12, .12, 3, brass)
    c.box(x, -.23, 5.6, 1.2, .25, .2, light)
  }
  c.box(0, -.1, 4.8, 5, 3, 9.2, stone)
  c.put('r', 0, 0, 10.5, 5.5, 3.6, 2.2, copper)
  c.box(0, 1.5, 2.2, 2.4, .2, 4, dark)
  c.box(0, 1.68, 2.25, .12, .12, 3.8, brass)
  c.ball(0, 1.65, 7.1, 2.3, .3, 2.3, glow, 1)
  c.rod([0, 1.85], [0, 1.85], 7.1, .1, dark, 7.8)
  c.rod([0, 1.85], [.55, 1.85], 7.1, .1, dark, 7.1)
  for (const x of [-2.5, 2.5]) {
    c.box(x, 1.4, 5, .35, .45, 9.8, light)
    c.put('k', x, 1.4, 10.7, .8, .8, 2, copper)
  }
  c.box(0, 4.2, .35, 12, 5, .16, '82916d')
  c.box(0, 4.4, .45, 1, 5, .12, light)
  for (const x of [-5, 5]) c.ball(x, 4.8, .85, 1.4, 1.4, 1, '60805c')
}

function zoo(c: Clay) {
  c.box(0, 0, .2, 26, 17, .4, '9caa80')
  c.box(0, -2.3, 2.1, 15, 8, 4, stone)
  c.box(0, -2.3, 4.2, 15.5, 8.5, .3, light)
  c.ball(0, -2.3, 4.25, 9, 7, 5.5, copper)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.05
    c.rod([x, -5.5], [x, .8], 4.5, .12, brass, 4.5)
    c.ball(x, -2.3, 6.65 - Math.abs(i) * .25, .65, 1.1, .15, glass, 18)
  }
  for (const x of [-5.5, -3.6, 3.6, 5.5]) {
    c.box(x, 1.76, 2.1, 1.2, .15, 2.6, glow, 0, 18)
    c.box(x, 1.85, 2.1, .12, .12, 2.6, brass)
  }
  c.box(0, 1.8, 1.65, 3.3, .3, 3.1, dark)
  for (let x = -1.4; x <= 1.4; x += .4) c.box(x, 2, 1.6, .08, .1, 2.9, brass)
  for (const x of [-8, 8]) {
    c.box(x, 2, 2.4, 1, 1, 4.8, light)
    c.ball(x, 2, 5, 1.2, 1.2, .5, brass)
  }
  for (const x of [-11.8, 11.8]) {
    c.box(x, 4.5, 1.3, .35, 6, 2.3, stone)
    for (const y of [2, 4, 6]) c.box(x, y, 1.7, .5, .5, 3, light)
  }
  for (const x of [-9, -6, 6, 9]) c.ball(x, 6, .7, 2.4, 1.6, 1.1, x < 0 ? '8e8e7a' : '778d69')
  c.ball(7.8, 4, 1.25, 2.3, 1.4, 1.3, '8a8d7b')
  c.ball(8.8, 4.4, 1.45, 1, .9, .9, '8a8d7b')
  c.rod([9.2, 4.6], [9.4, 4.8], 1.4, .35, '8a8d7b', .55)
}

function conservatory(c: Clay) {
  c.box(0, 0, .35, 15.5, 9.5, .7, stone)
  c.box(0, 0, 2.4, 14.7, 8.7, 3.6, glass, 0, 18)
  c.put('r', 0, 0, 5.15, 15, 9, 2.1, glass, 0, 18)
  for (let x = -7; x <= 7; x += 2) {
    for (const y of [-4.4, 4.4]) c.box(x, y, 2.5, .15, .15, 3.8, dark)
    c.rod([x, -4.4], [x, 0], 4.3, .14, dark, 6.2)
    c.rod([x, 0], [x, 4.4], 6.2, .14, dark, 4.3)
  }
  c.box(0, 0, 6.25, 15, .18, .18, brass)
  c.box(0, 4.5, 1.8, 2.5, .2, 3.2, dark)
  for (const x of [-.8, 0, .8]) c.box(x, 4.65, 1.9, .1, .1, 2.7, brass)
  for (const x of [-6, -4, 4, 6]) c.ball(x, 3.5, 1.1, 1.3, .8, 1.3, '66865d')
  c.ball(0, 0, 6.6, .5, .5, .7, brass)
}

function stage(c: Clay) {
  c.box(0, 0, .25, 11.5, 9.5, .5, stone)
  for (let i = 0; i < 3; i++) c.box(0, -.8 - i * .45, .65 + i * .35, 10 - i * .5, 5.5 - i * .4, .5, light)
  for (let i = 0; i < 5; i++) {
    const x = -4 + i * 2
    c.rod([x, -3.1], [x * .7, -3.1], 1.5, .35, brass, 5.7 - Math.abs(x) * .35)
    c.ball(x * .7, -3.1, 5.7 - Math.abs(x) * .35, .45, .45, .45, glow, 1)
  }
  c.ball(0, -3.25, 3.4, 8.5, .65, 5.4, copper)
  c.ball(0, -2.85, 3.4, 7.5, .25, 4.5, glow, 18)
  for (const x of [-4.5, 4.5]) {
    c.cyl(x, -.1, 2.4, .35, 4, light)
    c.ball(x, -.1, 4.5, .8, .8, .6, brass)
  }
  for (const y of [2.7, 4]) {
    c.box(0, y, .9, 7.5, .55, .25, '936e51')
    for (const x of [-3, 3]) c.box(x, y, .55, .25, .4, .7, dark)
  }
}

export function institution(c: Clay, id: string) {
  if (id === 'academy') academy(c)
  else if (id === 'zoo') zoo(c)
  else if (id === 'conservatory') conservatory(c)
  else if (id === 'stage') stage(c)
}
