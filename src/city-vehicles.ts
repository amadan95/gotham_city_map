import type { Clay } from './clay.ts'

// Seed selects taxi, sedan, police car, delivery van, or bus, in that order.
// The caller owns the local transform and the road-height offset.
export function motor(c: Clay, seed: number, wheel: number, brake: number, detail: boolean, night: number) {
  const kind = ((Math.floor(seed) % 5) + 5) % 5
  const bus = kind === 4, van = kind === 3
  const length = bus ? 1.09 : van ? .83 : .76
  const width = bus ? .36 : .34
  const paint = ['e5ae27', '58717a', 'd4d7d2', 'b86642', 'c8a76a'][kind]
  const dark = '252b30', glass = '344b55', chrome = 'b5b8af'
  const axle = bus ? .34 : .24
  const bodyHeight = bus ? .25 : van ? .22 : .15
  c.box(0, 0, .17, length, width, bodyHeight, paint)
  if (bus || van) {
    c.box(bus ? -.03 : -.19, 0, bus ? .36 : .34, bus ? .98 : .43, width * .94, bus ? .27 : .25, paint)
    c.box(bus ? .02 : .2, 0, bus ? .37 : .28, bus ? .86 : .26, width * .96, bus ? .13 : .13, glass)
  } else {
    c.box(-.045, 0, .29, .39, .29, .17, paint)
    c.box(-.045, 0, .3, .34, .298, .105, glass)
    c.box(-.045, 0, .385, .34, .29, .045, paint)
  }
  for (const x of [-axle, axle]) for (const y of [-.16, .16]) {
    c.rod([x, y - .035], [x, y + .035], .075, .15, dark)
  }
  if (!detail) return

  // Thin tires, bright hubcaps and radial marks turn with the rolling phase.
  for (const x of [-axle, axle]) for (const side of [-1, 1]) {
    const y = side * (width / 2 + .012)
    c.rod([x, y - .012], [x, y + .012], .075, .064, chrome)
    const dx = Math.cos(wheel) * .025, dz = Math.sin(wheel) * .025
    c.rod([x - dx, y + side * .014], [x + dx, y + side * .014], .075 - dz, .012, dark, .075 + dz)
  }
  // Bumpers, grille and lamps sit on the ends, with the nose at +X.
  c.box(length / 2, 0, .115, .035, width * .94, .035, chrome)
  c.box(-length / 2, 0, .115, .035, width * .94, .035, chrome)
  c.box(length / 2 + .014, 0, .18, .012, .16, .055, dark)
  for (const side of [-1, 1]) {
    c.box(length / 2 + .018, side * .12, .2, .016, .055, .048, night > .1 ? 'fff0b0' : 'e4d6a9', 0, night > .1 ? 1 : 0)
    c.box(-length / 2 - .018, side * .12, .19, .016, .046, .045, brake > .1 ? 'ff4432' : '9e3934', 0, brake > .1 ? 1 : 0)
    c.box(0, side * (width / 2 + .003), .16, length * .65, .009, .015, chrome)
  }
  if (kind === 0) {
    // Alternating squares are painted onto each door at the belt line.
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      c.box(-.17 + i * .055, side * .174, .215, .028, .01, .025, i % 2 ? 'eee7d0' : dark)
    }
    c.box(-.045, 0, .425, .12, .075, .04, 'f3dfa4', 0, night > .1 ? 1 : 0)
  } else if (kind === 2) {
    for (const side of [-1, 1]) c.box(0, side * .174, .205, .42, .01, .04, '334f70')
    c.box(-.045, 0, .425, .14, .08, .035, chrome)
    c.box(-.045, -.045, .45, .075, .045, .035, 'b63e3b', 0, night > .1 ? 1 : 0)
    c.box(-.045, .045, .45, .075, .045, .035, '5189b2', 0, night > .1 ? 1 : 0)
  } else if (bus) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) c.box(-.34 + i * .21, side * .182, .37, .012, .012, .15, paint)
      c.box(-.03, side * .182, .24, .88, .012, .025, '7d4538')
    }
  } else if (van) {
    for (const side of [-1, 1]) c.box(-.2, side * .176, .34, .23, .012, .1, 'ead5a7')
  }
  if (night > .15) c.mist(length / 2 + .16, 0, .06, .44, .23, 'ffdb95', night * .2)
}
