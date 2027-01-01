import type { Clay } from './clay.ts'
import type { IslandBuilding } from './three-islands-layout.ts'
import { harborAddition } from './harbor-additions.ts'

// These buildings are composed in their reserved local footprints so they can
// be moved or rotated with their sites without changing their silhouettes.
export function harborLandmark(c: Clay, b: IslandBuilding): boolean {
  if (harborAddition(c, b)) return true
  const [w, d] = b.footprint, h = b.height
  const stone = 'b5a58c', dark = '414b56', gold = 'e8ae55', brick = '805e54', iron = '3e454a'
  const block = (x: number, y: number, z: number, a: number, depth: number, height: number, color = stone, mode = 20) =>
    c.box(x * w, y * d, z * h, a * w, depth * d, height * h, color, 0, mode)
  const cap = (x: number, y: number, z: number, a: number, depth: number, height: number, color = dark) =>
    c.put('r', x * w, y * d, z * h, a * w, depth * d, height * h, color)
  const tower = (x: number, y: number, z: number, a: number, depth: number, height: number, color = stone) =>
    block(x, y, z, a, depth, height, color)
  const bands = (z: number, width = .88, depth = .8) => block(0, 0, z, width, depth, .035, 'cfbea1', 0)
  const columns = (count: number, z: number, height: number, front = .4, span = .68) => {
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0 : -span / 2 + span * i / (count - 1)
      c.cyl(x * w, front * d, z * h, w * .025, height * h, 'd3c1a2')
      block(x, front, z + height / 2, .045, .06, .025, 'd7c4a5', 0)
    }
  }
  const doorway = (width = .15, front = .405) => {
    block(0, front, .14, width, .025, .24, '292e35', 0)
    block(0, front + .013, .28, width * 1.2, .035, .025, gold, 1)
  }
  switch (b.id) {
    case 'manor':
      block(0, 0, .29, .76, .65, .58, 'a99a83')
      for (const x of [-.34, .34]) {
        tower(x, 0, .35, .22, .76, .7, '9d8f7b')
        cap(x, 0, .78, .24, .78, .16)
        for (const y of [-.25, .25]) block(x, y, .87, .045, .065, .23, '786c5f', 0)
      }
      cap(0, 0, .67, .78, .68, .2)
      tower(0, .25, .42, .25, .36, .68, 'b3a28b')
      c.put('h', 0, .25 * d, .84 * h, .28 * w, .34 * d, .2 * h, dark)
      columns(4, .19, .3, .44, .2)
      doorway(.13, .45)
      bands(.58, .79, .68)
      break
    case 'stadium':
      // Concentric low terraces leave a visible playing field at the center.
      c.put('c', 0, 0, .12 * h, .91 * w, .91 * d, .24 * h, '746c61')
      c.put('c', 0, 0, .26 * h, .77 * w, .77 * d, .18 * h, 'd0b99b')
      c.put('c', 0, 0, .36 * h, .63 * w, .63 * d, .08 * h, '68856c')
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI * 2 / 20, x = Math.cos(a) * .4 * w, y = Math.sin(a) * .4 * d
        c.box(x, y, .42 * h, .08 * w, .07 * d, .35 * h, 'a99479', a, 0)
        c.box(x, y, .61 * h, .09 * w, .08 * d, .035 * h, 'e4c9a1', a, 0)
      }
      for (const x of [-.35, .35]) for (const y of [-.3, .3]) {
        c.cyl(x * w, y * d, .57 * h, .025 * w, .8 * h, iron)
        c.box(x * w, y * d, .97 * h, .12 * w, .06 * d, .06 * h, gold, 0, 1)
      }
      break
    case 'arena':
      block(0, 0, .24, .82, .8, .48, '9a8978')
      c.put('c', 0, 0, .51 * h, .76 * w, .76 * d, .12 * h, 'a7a393')
      c.ball(0, 0, .56 * h, .72 * w, .68 * d, .44 * h, '647b7d')
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI * 2 / 12
        c.box(Math.cos(a) * .37 * w, Math.sin(a) * .34 * d, .48 * h, .04 * w, .04 * d, .42 * h, 'ccb99b', a)
      }
      block(0, .4, .24, .38, .1, .31, 'c8ae89', 0)
      doorway(.18, .456)
      break
    case 'clock':
      tower(0, 0, .37, .62, .62, .74, 'a99680')
      bands(.18, .68, .68)
      bands(.7, .7, .7)
      tower(0, 0, .77, .68, .68, .14, 'd1b897')
      for (const side of [-1, 1]) {
        c.ball(0, side * .347 * d, .78 * h, .3 * w, .025 * d, .14 * h, 'f0cd88', 1)
        c.box(0, side * .365 * d, .79 * h, .012 * w, .01 * d, .09 * h, iron)
        c.box(.04 * w, side * .365 * d, .78 * h, .09 * w, .01 * d, .006 * h, iron)
      }
      c.put('h', 0, 0, .9 * h, .72 * w, .72 * d, .2 * h, '596064')
      break
    case 'museum':
    case 'bank':
    case 'uni': {
      const university = b.id === 'uni', bank = b.id === 'bank'
      block(0, 0, .32, .84, .72, .64, university ? '9b8272' : stone)
      bands(.62)
      columns(bank ? 4 : 6, .34, .47, .39, .67)
      doorway(bank ? .22 : .16, .41)
      if (university) {
        for (const x of [-.34, .34]) {
          tower(x, 0, .4, .22, .75, .8, '988374')
          c.put('h', x * w, 0, .9 * h, .23 * w, .76 * d, .2 * h, dark)
        }
      } else {
        c.put('h', 0, .12 * d, .73 * h, .78 * w, .5 * d, .2 * h, 'd2bea0')
        if (bank) c.cyl(0, 0, .84 * h, .18 * w, .25 * h, '827865')
        else c.ball(0, -.06 * d, .73 * h, .29 * w, .35 * d, .38 * h, '67817c')
      }
      break
    }
    case 'iceberg':
      block(0, 0, .31, .8, .72, .62, '486372', 28)
      for (const x of [-.3, -.15, 0, .15, .3]) {
        tower(x, 0, .48, .09, .68, .8, x === 0 ? 'a7d3d1' : '779da5')
        c.put('h', x * w, 0, .9 * h, .1 * w, .68 * d, .2 * h, 'b5e0da')
      }
      block(0, .4, .32, .46, .04, .07, '66d9e8', 1)
      doorway(.18, .43)
      break
    case 'opera':
      block(0, 0, .3, .82, .74, .6, 'a57b6a')
      for (const x of [-.33, .33]) {
        tower(x, .22, .42, .18, .34, .84, 'bb9a7e')
        c.put('h', x * w, .22 * d, .91 * h, .2 * w, .36 * d, .18 * h, dark)
      }
      c.ball(0, -.05 * d, .62 * h, .6 * w, .6 * d, .36 * h, '747e79')
      columns(5, .28, .36, .4, .48)
      block(0, .44, .45, .48, .06, .09, gold, 1)
      doorway(.16, .45)
      break
    case 'ace':
    case 'mill':
      block(-.13, 0, .27, .64, .7, .54, brick)
      block(.25, 0, .2, .23, .74, .4, '8d7062')
      for (const x of [-.28, .05]) {
        c.cyl(x * w, -.15 * d, .63 * h, .065 * w, .72 * h, '74564b')
        c.cyl(x * w, -.15 * d, .98 * h, .085 * w, .04 * h, 'b79a7e')
      }
      for (const x of [-.31, -.08, .15]) cap(x, 0, .59, .22, .72, .17, '596062')
      block(.25, .39, .22, .13, .025, .28, '333b3b', 0)
      if (b.id === 'ace') block(-.1, .38, .44, .3, .035, .08, '8ed5ab', 1)
      else {
        c.cyl(.3 * w, -.15 * d, .65 * h, .16 * w, .5 * h, '8c8273')
        c.put('k', .3 * w, -.15 * d, .94 * h, .17 * w, .17 * w, .12 * h, dark)
      }
      break
    case 'blackgate':
      block(0, 0, .28, .78, .68, .56, '777b77')
      for (const x of [-.37, .37]) for (const y of [-.3, .3]) {
        tower(x, y, .39, .18, .19, .78, '90928a')
        for (const dx of [-.06, .06]) block(x + dx, y, .82, .045, .18, .09, 'b1aa99', 0)
      }
      tower(0, .28, .4, .24, .24, .8, '8e9088')
      block(0, .41, .18, .15, .035, .3, '242d33', 0)
      for (const x of [-.05, 0, .05]) block(x, .435, .18, .008, .01, .3, 'a69c88', 0)
      bands(.56, .8, .7)
      break
    default:
      return false
  }
  // Small, high-contrast facade details keep the landmarks legible from both
  // street level and the harbor without extending their reserved sites.
  if (b.id === 'stadium') {
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI * 2 / 20
      c.ball(Math.cos(a) * .4 * w, Math.sin(a) * .4 * d, .48 * h, .045 * w, .045 * d, .09 * h, 'e2bd80', 1)
    }
  } else if (b.id === 'ace' || b.id === 'mill') {
    for (const x of [-.34, -.22, -.1, .02, .14]) {
      block(x, .356, .29, .07, .018, .2, '344b50', 0)
      block(x, .369, .29, .008, .012, .2, 'b79574', 0)
      block(x, .369, .29, .07, .012, .012, 'b79574', 0)
      block(x, .36, .43, .08, .022, .025, 'c3a181', 0)
    }
    for (const x of [-.28, .05]) {
      c.cyl(x * w, -.15 * d, .79 * h, .072 * w, .025 * h, 'c3a181')
      c.cyl(x * w, -.15 * d, .89 * h, .072 * w, .025 * h, 'c3a181')
    }
    block(.25, .408, .08, .2, .06, .025, 'c2a184', 0)
  } else if (b.id === 'blackgate') {
    for (const x of [-.28, -.2, .2, .28]) {
      block(x, .347, .3, .045, .018, .23, '303b3d', 0)
      block(x, .36, .3, .008, .012, .23, 'b1aa99', 0)
      block(x, .36, .43, .07, .025, .025, 'b1aa99', 0)
    }
    block(0, .44, .35, .22, .035, .035, 'b1aa99', 0)
    for (const x of [-.1, .1]) block(x, .43, .2, .035, .04, .32, 'aaa495', 0)
  } else if (b.id === 'iceberg') {
    for (const x of [-.32, -.16, 0, .16, .32]) {
      block(x, .35, .38, .045, .025, .5, 'b9e1dc', 1)
      block(x, .365, .18, .075, .018, .12, '294651', 0)
    }
    block(0, .43, .37, .5, .05, .025, 'a7edf0', 1)
    for (const x of [-.25, .25]) c.put('k', x * w, .32 * d, .66 * h, .12 * w, .12 * d, .24 * h, 'b4dcd8')
  } else {
    const front = b.id === 'clock' ? .315 : .365
    const palette = b.id === 'opera' ? 'e7b878' : b.id === 'manor' || b.id === 'uni' ? 'd4b58d' : 'e2c69b'
    for (const x of [-.3, -.2, .2, .3]) {
      block(x, front, .34, .07, .018, .24, '334751', 0)
      block(x, front + .012, .34, .009, .012, .24, palette, 0)
      block(x, front + .012, .34, .07, .012, .012, palette, 0)
      c.ball(x * w, (front + .005) * d, .47 * h, .07 * w, .02 * d, .07 * h, palette)
      block(x, front + .012, .2, .09, .025, .018, palette, 0)
    }
    if (b.id !== 'clock') {
      block(0, .43, .055, .38, .1, .025, palette, 0)
      for (const x of [-.19, .19]) {
        block(x, .425, .15, .035, .04, .24, palette, 0)
        c.ball(x * w, .425 * d, .29 * h, .055 * w, .045 * d, .045 * h, gold, 1)
      }
      block(0, .425, .3, .42, .045, .035, palette, 0)
    }
    if (b.id === 'opera' || b.id === 'arena') {
      for (const x of [-.25, -.15, .15, .25]) c.ball(x * w, .39 * d, .54 * h, .045 * w, .035 * d, .055 * h, gold, 1)
    }
    if (b.id === 'manor' || b.id === 'uni') {
      for (const x of [-.34, .34]) for (const y of [-.26, .26])
        c.put('k', x * w, y * d, .94 * h, .06 * w, .08 * d, .12 * h, '6b7470')
    }
    if (b.id === 'museum' || b.id === 'bank') {
      for (const x of [-.27, .27]) c.ball(x * w, .23 * d, .76 * h, .08 * w, .09 * d, .1 * h, 'd9c29d')
    }
  }
  return true
}
