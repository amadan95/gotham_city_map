import type { Clay } from './clay.ts'

// Each model is centered in its site; the principal facade faces local +Y.
export function boroughLandmark(c: Clay, id: string) {
  const stone = 'b9a68b', pale = 'ddd0b4', dark = '38434a', glass = '55767b'
  const glow = 'efba6c', brick = '86665a', copper = '537a70', iron = '594c45'
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, color: string, m = 0) => c.box(x, y, z, w, d, h, color, 0, m)
  const roof = (x: number, y: number, z: number, w: number, d: number, h: number, color: string) => c.put('h', x, y, z, w, d, h, color)
  const windows = (xs: number[], zs: number[], y: number, w = .55, h = 1.1) => {
    for (const x of xs) for (const z of zs) box(x, y, z, w, .12, h, glow, 1)
  }
  const xs = (n: number, spacing: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * spacing)
  switch (id) {
    case 'star-labs':
      box(0, 0, 3.8, 19, 12, 7.6, pale, 20)
      box(0, 0, 8, 15, 10, 1.2, stone)
      box(0, -.8, 10, 11, 7, 4, pale, 20)
      box(0, -.8, 12.1, 11.5, 7.5, .35, 'd5c9af')
      for (const z of [2.8, 5.2]) {
        box(0, 6.05, z, 16.5, .12, 1.15, glass)
        for (const x of xs(11, 1.5)) box(x, 6.14, z, .12, .12, 1.2, pale)
      }
      for (const x of [-8.6, 8.6]) {
        c.cyl(x, 0, 4.1, 2.2, 8.2, pale)
        for (const z of [2, 4, 6]) c.cyl(x, 0, z, 2.32, .18, '9aafa9')
      }
      box(0, 6.45, 1.55, 4.8, .8, 3.1, dark)
      box(0, 6.9, 3.05, 6, .3, .3, glow, 1)
      c.cyl(0, -.8, 13.4, .5, 2.4, iron)
      c.ball(0, -.8, 15.5, 6.5, 4.3, 1.4, 'a8b8b1')
      c.cyl(0, -.8, 17, .18, 2.4, iron)
      c.ball(0, -.8, 18.3, .55, .55, .55, glow, 1)
      break
    case 'gotham-general':
      box(0, 0, 4.5, 22, 13, 9, brick, 20)
      box(0, .4, 9.3, 22.5, 13.4, .6, stone)
      for (const x of [-8, 8]) {
        box(x, 0, 7, 5.4, 14, 14, '806056', 20)
        roof(x, 0, 14.6, 5.7, 14.2, 1.7, dark)
        for (const dx of [-2.1, 2.1]) {
          box(x + dx, 6.8, 13.9, .45, .45, 2.2, stone)
          roof(x + dx, 6.8, 15.3, .7, .7, 1, dark)
        }
      }
      box(0, 1, 7, 6, 10, 14, brick, 20)
      roof(0, 1, 14.9, 6.4, 10.5, 2.2, dark)
      for (const x of [-9.5, -6.5, -4, -2, 2, 4, 6.5, 9.5]) {
        for (const z of [2.3, 5, 7.7]) {
          box(x, 6.57, z, .75, .15, 1.6, glow, 1)
          roof(x, 6.62, z + .9, .85, .2, .6, stone)
        }
      }
      box(0, 6.8, 2, 3.2, .6, 4, dark)
      roof(0, 7.05, 4.3, 3.8, .8, 1.3, stone)
      box(0, 6.8, 10.2, 1.5, .2, .42, pale)
      box(0, 6.81, 10.2, .42, .2, 1.5, pale)
      box(0, -2, 14.15, 4.5, 4.5, .18, dark)
      box(0, -2, 14.26, .25, 2.5, .06, pale)
      for (const x of [-.85, .85]) box(x, -2, 14.26, .25, 2.5, .06, pale)
      for (const x of [-10, 10]) c.ball(x, 6.7, 10, .4, .4, .4, glow, 1)
      break
    case 'bowery':
      box(0, 0, 3.5, 14, 9.5, 7, '946e60', 20)
      box(0, 0, 7.2, 14.5, 10, .45, stone)
      box(0, 0, 7.8, 11.5, 9, .9, brick)
      roof(0, 0, 8.5, 11.8, 9, .7, dark)
      box(0, 4.81, 3.5, 8, .15, 5.3, dark)
      c.ball(0, 4.9, 5.3, 7.8, .2, 3.6, 'b8936e')
      c.ball(0, 5.04, 5.25, 6.5, .2, 2.8, glass)
      for (const x of xs(5, 1.15)) box(x, 5.15, 5.1, .1, .1, 2.4, pale)
      box(0, 5.15, 2.15, 11, 1, 1.3, 'c88a4d')
      box(0, 5.7, 2.15, 10.4, .12, .85, glow, 1)
      for (const x of xs(11, .94)) c.ball(x, 5.8, 2.73, .16, .16, .16, 'ffe0a0', 1)
      for (const x of [-5.9, 5.9]) box(x, 4.9, 4.3, .55, .35, 5.5, stone)
      box(0, 5.06, .9, 4.4, .18, 1.8, dark)
      break
    case 'chinatown':
      for (const x of [-7, -2.8, 2.8, 7]) {
        c.cyl(x, 0, 3.3, .75, 6.6, 'a74636')
        c.cyl(x, 0, .3, 1.15, .6, stone)
        c.cyl(x, 0, 6.55, 1, .3, 'd3a45f')
      }
      box(0, 0, 6.4, 16, 1, .7, 'ae4938')
      box(0, 0, 7.1, 15, 1.1, .45, 'd0a45f')
      for (const x of [-5, 5]) {
        roof(x, 0, 7.7, 5.3, 3.2, 1, copper)
        for (const side of [-1, 1]) c.rod([x + side * 2.5, 0], [x + side * 2.9, 0], 7.6, .16, copper, 8.1)
      }
      box(0, 0, 8, 6.5, .9, 1.5, 'a83f32')
      box(0, .5, 8.1, 5.4, .12, .65, 'd4a653')
      roof(0, 0, 9.3, 8, 4, 1.25, copper)
      for (const side of [-1, 1]) c.rod([side * 3.7, 0], [side * 4.35, 0], 9.2, .18, copper, 9.8)
      for (const x of [-5, 5]) {
        c.rod([x, .4], [x, .4], 6.2, .08, iron, 5.4)
        c.ball(x, .4, 5, .8, .8, 1, 'd45c3c', 1)
      }
      break
    case 'port-adams':
      box(-3, 0, 3.2, 17, 11, 6.4, '80685b', 20)
      roof(-3, 0, 7.2, 17.5, 11.5, 1.8, '50595a')
      for (const x of xs(6, 2.5).map(x => x - 3)) {
        box(x, 5.56, 2.2, 1.5, .12, 3.7, dark)
        box(x, 5.65, 4.2, 1.5, .12, .5, glow, 1)
      }
      for (const x of [-10, -5, 0, 4]) box(x, 5.7, 3.5, .3, .3, 6.5, stone)
      for (const [x, y, z, color] of [[8, 3, 1, '976452'], [8, 3, 3, '61736b'], [8, -1, 1, 'b08b62'], [8, -1, 3, '715d55']] as const) {
        box(x, y, z, 5, 2.6, 1.8, color)
        for (const dx of [-1.7, -.8, 0, .8, 1.7]) box(x + dx, y + 1.32, z, .08, .08, 1.5, 'c0a285')
      }
      for (const y of [-4.5, 4.5]) {
        c.rod([8, y], [8, y], 0, .35, iron, 11.5)
        c.rod([8, y], [8, y], 1, .25, iron, 11.5)
        for (let z = 1; z < 11; z += 2) c.rod([8, y], [8, -y], z, .18, iron, z + 2)
      }
      c.rod([8, -4.5], [8, 4.5], 11.5, .35, iron)
      c.rod([8, 0], [-4, 0], 11, .38, iron, 13.4)
      c.rod([8, 0], [-4, 0], 13.2, .15, iron, 13.4)
      c.rod([-4, 0], [-4, 0], 13.4, .1, iron, 8)
      break
    case 'new-gotham':
      box(0, 0, 3, 15, 11, 6, stone, 20)
      box(0, 0, 10.5, 10, 8, 15, 'a99982', 20)
      box(0, 0, 19, 7.5, 6.5, 5, stone)
      box(0, 0, 22.5, 5.5, 5, 2, pale)
      box(0, 0, 24.2, 4, 3.8, 1.4, 'd1b78e')
      for (const x of [-4.1, -2.7, -1.35, 0, 1.35, 2.7, 4.1]) {
        box(x, 4.06, 11.6, .46, .14, 12.5, glass)
        box(x, 4.16, 11.6, .09, .1, 12.5, glow, 1)
      }
      for (const x of [-6, 6]) {
        box(x, 5.55, 3, .55, .25, 5.5, pale)
        windows([x], [1.6, 3.5], 5.72, .38, 1.1)
      }
      for (const z of [23.4, 24.2, 25]) box(0, 0, z, 3.7 - (z - 23.4), 3.5 - (z - 23.4), .25, glow, 1)
      c.cyl(0, 0, 27, .28, 4, iron)
      c.ball(0, 0, 29.2, .5, .5, .5, glow, 1)
      box(0, 5.62, 1.7, 3.2, .3, 3.4, dark)
      box(0, 5.84, 3.55, 4.5, .25, .35, glow, 1)
      break
    case 'reservoir-house':
      box(0, 0, 3.1, 13, 9, 6.2, 'a48d73', 20)
      roof(0, 0, 6.9, 13.6, 9.5, 1.8, dark)
      for (const x of [-5.4, 5.4]) {
        c.cyl(x, 3.7, 3.5, 2.3, 7, stone)
        c.put('h', x, 3.7, 7.6, 2.8, 2.8, 1.5, copper)
        c.cyl(x, 3.7, 8.5, .22, .6, 'bd9c63')
      }
      for (const x of [-3, 0, 3]) {
        box(x, 4.57, 3, 1.35, .14, 2.7, dark)
        c.ball(x, 4.65, 4.3, 1.35, .16, 1.2, glow, 1)
        box(x, 4.66, 3, .95, .1, 2.3, glow, 1)
        box(x, 4.74, 3.1, .1, .1, 2.6, dark)
      }
      box(0, 4.78, 1.1, 1.9, .25, 2.2, '4c4944')
      box(0, 4.65, 5.7, 11.5, .35, .3, pale)
      break
  }
}
