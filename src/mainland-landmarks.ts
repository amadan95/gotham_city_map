import type { Clay } from './clay.ts'

const stone = 'c0ad91', trim = 'e0c9a3', dark = '34434a', glass = '7ca2a0', brass = 'bd965a', glow = 'f4bd66', copper = '688d7c'

function windows(c: Clay, x0: number, x1: number, y: number, z: number, count: number, h: number) {
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * (i + .5) / count
    c.box(x, y, z, .8, .13, h, glow, 0, 18)
    c.box(x, y + .09, z, .09, .12, h, brass)
  }
}
function greenhouse(c: Clay, x: number, y: number, w: number, d: number) {
  c.box(x, y, .5, w, d, 1, stone)
  c.box(x, y, 2.55, w - .3, d - .3, 3.2, glass, 0, 18)
  c.put('r', x, y, 4.75, w, d, 2.1, glass, 0, 18)
  for (let i = 0; i <= 6; i++) {
    const xx = x - w / 2 + i * w / 6
    for (const yy of [y - d / 2, y + d / 2]) c.box(xx, yy, 2.6, .12, .12, 3.4, brass)
    c.rod([xx, y - d / 2], [xx, y], 3.7, .12, brass, 5.75)
    c.rod([xx, y], [xx, y + d / 2], 5.75, .12, brass, 3.7)
  }
  c.box(x, y, 5.78, w, .13, .13, brass)
}
function tree(c: Clay, x: number, y: number, h = 2) {
  c.cyl(x, y, h * .34, .24, h * .68, '725d47')
  c.ball(x, y, h * .79, 1.5, 1.5, h * .65, '56765a')
}
function airport(c: Clay) {
  c.box(0, 0, .15, 57, 32, .3, '8b8b81')
  c.box(0, -3, 3.6, 39, 9, 7.2, stone)
  c.box(0, -3, 7.35, 40, 9.5, .5, trim)
  c.box(0, -3, 7.8, 25, 8, .55, stone)
  windows(c, -18, 18, 1.57, 4.1, 18, 3.3)
  for (const x of [-19, -12, -6, 0, 6, 12, 19]) c.box(x, 1.75, 4, .42, .35, 6.6, trim)
  c.box(0, 5.2, 4.9, 23, 8, .55, trim)
  c.box(0, 5.2, 5.25, 20, 7.3, .2, brass)
  for (const x of [-10, -5, 0, 5, 10]) {
    c.box(x, 8.7, 2.45, .35, .35, 4.9, stone)
    c.ball(x, 8.5, 4.65, .45, .45, .25, glow, 1)
  }
  c.box(0, -3, 10.4, 6.5, 6.5, 5.2, stone)
  c.box(0, -3, 13.4, 5.2, 5.2, .8, trim)
  c.box(0, -3, 15.15, 4.7, 4.7, 2.7, dark)
  for (const x of [-2, -1, 0, 1, 2]) c.box(x, -.58, 15.15, .1, .12, 2.6, brass)
  c.box(0, -3, 16.65, 5.8, 5.8, .4, trim)
  c.cyl(0, -3, 17.5, .3, 1.6, brass)
  c.ball(0, -3, 18.4, .5, .5, .5, glow, 1)
  for (const x of [-22.5, 22.5]) {
    c.box(x, -4, 2.6, 6, 8, 5.2, dark)
    c.box(x, .05, 2.7, 5.7, .12, 3.4, glass, 0, 18)
    c.box(x, -4, 5.4, 6.5, 8.5, .4, trim)
  }
  for (const x of [-21, 21]) {
    c.box(x, 11.2, .65, 1.15, 6.4, .9, 'e3ded0')
    c.box(x, 11.1, .65, 5.7, 1.05, .22, 'e3ded0')
    c.box(x, 8.7, 1.25, .14, 1.2, 1.1, 'ac6350')
    c.ball(x, 14.15, .7, 1.1, .85, .7, 'd3e1df')
  }
}
function botanical(c: Clay) {
  c.box(0, 0, .18, 23.5, 16.5, .36, '82916c')
  greenhouse(c, -5.5, -1.2, 9, 7)
  greenhouse(c, 5, -1.2, 9, 7)
  c.box(0, 4.8, .28, 22, 1.2, .15, 'c7b69b')
  for (let x = -10; x <= 10; x += 2.5) {
    for (const y of [-6.8, 6.6]) {
      c.ball(x, y, .62, 1.35, 1.05, .8, x % 5 === 0 ? 'b87982' : '62855b')
    }
  }
  for (const x of [-10.4, 10.4]) tree(c, x, 5.7, 3.5)
  c.cyl(0, 6.1, .4, 2, .4, stone)
  c.cyl(0, 6.1, .65, 1.5, .12, '80a6a7')
}
function burnside(c: Clay) {
  c.box(0, 0, 3.3, 19, 12, 6.6, '936e60', 0, 15)
  c.box(0, 0, 6.75, 19.5, 12.5, .35, trim)
  c.box(-5, -1, 8, 7, 8, 2.3, 'a27e6a', 0, 15)
  c.box(-5, -1, 9.25, 7.4, 8.4, .3, trim)
  for (const z of [2, 4.4]) windows(c, -8.5, 8.5, 6.08, z, 9, 1.55)
  for (const x of [-9, -6.4, -3.8, -1.2, 1.4, 4, 6.6, 9]) c.box(x, 6.14, 3.5, .25, .25, 6, trim)
  c.box(0, 6.2, 1.25, 2.4, .2, 2.5, dark)
  c.box(0, 6.4, 2.8, 4, 1, .25, brass)
  c.cyl(7, -3, 8.4, 1, 3.2, '775e52')
  c.cyl(7, -3, 10.1, 1.3, .3, trim)
  c.cyl(2, 0, 7.25, 1.7, .7, stone)
  c.rod([1.2, 0], [2.8, 0], 7.6, .28, copper, 10.5)
  c.rod([2.8, 0], [4, 0], 10.5, .28, copper, 8.1)
  c.ball(2.8, 0, 10.5, .65, .65, .65, brass)
}
function raceway(c: Clay) {
  c.box(0, 0, .15, 39, 20, .3, '6c8861')
  // Concentric flattened ovals make the track and grassy infield legible from above.
  c.ball(0, 0, .25, 38, 19, .3, 'a77c62')
  c.ball(0, 0, .43, 28, 10, .22, '708b60')
  for (const radius of [1, .74]) {
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI * 2 / 48, b = (i + 1) * Math.PI * 2 / 48
      c.rod([19 * radius * Math.cos(a), 9.5 * radius * Math.sin(a)], [19 * radius * Math.cos(b), 9.5 * radius * Math.sin(b)], .8, .12, trim)
      if (i % 3 === 0) c.cyl(19 * radius * Math.cos(a), 9.5 * radius * Math.sin(a), .5, .16, .9, trim)
    }
  }
  for (let i = 0; i < 4; i++) c.box(0, -7.1 - i * .65, .8 + i * .55, 16, .65, 1 + i * 1.1, 'b9a68a')
  c.box(0, -8.35, 4.4, 17.2, 4.3, .35, dark)
  for (const x of [-7.5, -4, 0, 4, 7.5]) c.box(x, -6.5, 2.4, .2, .2, 4, brass)
  c.box(0, 0, .6, 3, 1.3, .2, trim)
}
function observatory(c: Clay) {
  c.box(0, 0, .4, 17, 13, .8, stone)
  c.cyl(0, 0, 3.2, 11, 5.6, stone)
  c.cyl(0, 0, 6.1, 11.6, .4, trim)
  c.ball(0, 0, 6.15, 10.7, 10.7, 8.4, copper)
  c.box(0, 0, 7.8, 1.1, 10.3, .18, brass)
  c.rod([0, -.5], [0, 3.5], 8.1, .8, dark, 10.3)
  c.cyl(0, 3.5, 10.25, 1, .3, brass)
  c.box(0, 5.85, 2.4, 3, 1.2, 4, stone)
  c.box(0, 6.5, 1.8, 1.5, .12, 2.9, dark)
  windows(c, -5, 5, 5.1, 3.1, 6, 1.7)
  for (const x of [-6.8, 6.8]) {
    c.box(x, 0, 2.1, 3, 6, 3.4, stone)
    c.box(x, 0, 3.9, 3.3, 6.3, .3, trim)
  }
}
function lady(c: Clay) {
  c.box(0, 0, .45, 11.5, 10.5, .9, stone)
  c.box(0, 0, 1.1, 9.8, 9, .4, trim)
  c.box(0, 0, 4.5, 7.4, 6.8, 6.5, stone)
  c.box(0, 0, 7.9, 8.4, 7.8, .5, trim)
  c.box(0, 0, 8.35, 6.6, 6.1, .4, stone)
  c.put('k', 0, 0, 12.1, 5.1, 4, 7.2, copper)
  c.ball(0, 0, 15.9, 3.1, 2.4, 3.6, copper)
  c.cyl(0, 0, 18.1, .8, 1.1, copper)
  c.ball(0, 0, 19.3, 1.9, 1.6, 2.3, copper)
  c.ball(0, -.15, 20, 2.1, 1.8, 1.1, '4c7165')
  c.cyl(0, 0, 20.8, 2.3, .25, brass)
  for (let x = -2; x <= 2; x++) c.rod([x * .42, 0], [x * .52, 0], 20.8, .15, brass, 21.55)
  for (const x of [-1.5, -.75, 0, .75, 1.5]) c.rod([x, 1.6], [x * .65, 1.25], 8.9, .17, '88a596', 15)
  c.rod([-1.1, 0], [-3.2, .4], 16.7, .85, copper, 18.2)
  c.rod([-3.2, .4], [-4.3, .4], 18.2, .65, copper, 19.3)
  c.rod([-6, .4], [-2.5, .4], 20.1, .18, brass)
  for (const x of [-5.8, -2.7]) {
    c.rod([x, .4], [x, .4], 20.1, .1, brass, 18.6)
    c.ball(x, .4, 18.5, 1.35, 1, .25, brass)
  }
  c.rod([1.1, 0], [2.7, .5], 16.8, .85, copper, 15.2)
  c.rod([2.7, .5], [3.1, .6], 15.2, .65, copper, 12.9)
  c.rod([3.1, .6], [3.1, .6], 11, .23, brass, 17)
}

export function mainlandLandmark(c: Clay, id: string) {
  if (id === 'goodwin') airport(c)
  else if (id === 'botanical') botanical(c)
  else if (id === 'burnside') burnside(c)
  else if (id === 'raceway') raceway(c)
  else if (id === 'observatory') observatory(c)
  else if (id === 'lady-gotham') lady(c)
}
