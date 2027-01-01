import type { Clay } from './clay.ts'
import type { IslandBuilding } from './three-islands-layout.ts'

// Each composition stays inside its site's footprint and reserved height.
export function harborAddition(c: Clay, b: IslandBuilding): boolean {
  const [w, d] = b.footprint, h = b.height
  const stone = 'b8a48c', pale = 'd1b998', dark = '4a555b', brick = '896e60', glow = 'f2c77e'
  const box = (x: number, y: number, z: number, width: number, depth: number, height: number, color = stone, mode = 20) =>
    c.box(x * w, y * d, z * h, width * w, depth * d, height * h, color, 0, mode)
  const roof = (x: number, y: number, z: number, width: number, depth: number, height: number, color = dark) =>
    c.put('r', x * w, y * d, z * h, width * w, depth * d, height * h, color)
  const dome = (x: number, y: number, z: number, width: number, depth: number, height: number, color = dark) =>
    c.ball(x * w, y * d, z * h, width * w, depth * d, height * h, color)
  const cone = (x: number, y: number, z: number, width: number, depth: number, height: number, color = dark) =>
    c.put('k', x * w, y * d, z * h, width * w, depth * d, height * h, color)
  const cornice = (z: number, width = .84, depth = .76) => box(0, 0, z, width, depth, .035, pale, 0)
  const door = (front = .41, width = .16) => {
    box(0, front, .13, width, .025, .23, '30343a', 0)
    dome(0, front + .005, .245, width, .03, .09, glow)
    box(0, front + .015, .25, width * 1.3, .035, .025, glow, 1)
  }
  const columns = (count: number, front: number, span: number, z: number, height: number) => {
    for (let i = 0; i < count; i++) {
      const x = -span / 2 + span * i / (count - 1)
      c.cyl(x * w, front * d, z * h, .035 * w, height * h, pale)
      box(x, front, z + height / 2, .055, .065, .025, pale, 0)
    }
  }
  switch (b.id) {
    case 'royal':
      box(0, 0, .35, .75, .7, .7, 'b39b83')
      for (const x of [-.32, .32]) {
        box(x, 0, .42, .2, .74, .84, 'a88f79')
        roof(x, 0, .88, .22, .76, .18, '56636a')
      }
      cornice(.68)
      roof(0, 0, .77, .57, .7, .18, '596970')
      box(0, 0, .85, .2, .28, .17, pale)
      cone(0, 0, .96, .23, .3, .08, '60777a')
      columns(4, .37, .45, .19, .28)
      door(.39)
      break
    case 'shreck':
      box(0, 0, .32, .82, .72, .64, '9b8a7b')
      for (const x of [-.31, 0, .31]) {
        box(x, .02, .41, .19, .74, .78, 'ad9b89')
        box(x, 0, .82, .2, .75, .035, pale, 0)
        dome(x, 0, .83, .18, .69, .19, '65767a')
      }
      box(0, .39, .23, .58, .04, .27, '435c64', 25)
      box(0, .415, .38, .62, .05, .05, glow, 1)
      door(.42, .2)
      break
    case 'exchange':
      box(0, 0, .3, .82, .72, .6, stone)
      box(0, 0, .65, .63, .59, .14, pale)
      cornice(.73, .68, .63)
      box(0, 0, .79, .4, .4, .12, stone)
      cone(0, 0, .91, .4, .4, .18, '607574')
      columns(6, .39, .65, .34, .44)
      door(.42, .19)
      break
    case 'panessa':
      box(-.12, 0, .24, .56, .72, .48, 'a58b77')
      box(.28, 0, .2, .25, .72, .4, brick)
      for (const x of [-.3, -.1, .1]) roof(x, 0, .54, .2, .74, .16, '667172')
      box(.28, 0, .53, .22, .45, .26, pale)
      box(.28, 0, .69, .26, .5, .06, dark, 0)
      box(-.12, .39, .31, .48, .05, .09, glow, 1)
      door(.4, .22)
      break
    case 'mercy':
      box(0, 0, .32, .73, .69, .64, 'c4b6a0')
      for (const x of [-.32, .32]) {
        box(x, .02, .36, .2, .73, .72, 'b5a48e')
        roof(x, 0, .77, .22, .75, .1, '71817e')
      }
      box(0, .02, .68, .31, .4, .12, pale)
      dome(0, .02, .76, .3, .38, .22, '7d9690')
      box(0, .39, .31, .11, .035, .24, 'aa645b', 0)
      box(0, .412, .33, .2, .025, .07, 'aa645b', 0)
      door(.42)
      break
    case 'elliot':
      box(0, 0, .29, .82, .72, .58, 'b4a795')
      box(0, -.04, .52, .37, .55, .46, 'c7b9a4')
      for (const x of [-.3, .3]) {
        box(x, 0, .35, .2, .73, .7, 'ac9c89')
        roof(x, 0, .74, .22, .75, .12, dark)
      }
      cornice(.71, .4, .58)
      box(0, -.04, .79, .23, .3, .14, pale)
      dome(0, -.04, .88, .24, .31, .2, '718780')
      columns(4, .39, .4, .19, .27)
      door(.42)
      break
    case 'wonder-spire':
      box(0, 0, .13, .78, .75, .26, stone)
      box(0, 0, .45, .3, .3, .64, 'a1a39a')
      for (const x of [-.21, .21]) for (const y of [-.21, .21])
        box(x, y, .4, .085, .085, .55, '8c9691')
      c.cyl(0, 0, .76 * h, .66 * w, .12 * h, 'c5b49b', 25)
      c.cyl(0, 0, .83 * h, .71 * w, .035 * h, pale)
      cone(0, 0, .9, .53, .53, .15, '687d7e')
      c.cyl(0, 0, .975 * h, .025 * w, .05 * h, glow, 1)
      door(.39)
      break
    case 'armory':
      box(0, 0, .28, .76, .7, .56, '8c8073')
      roof(0, 0, .65, .76, .71, .2, dark)
      for (const x of [-.35, .35]) {
        box(x, .18, .37, .18, .32, .74, 'a39683')
        for (const dx of [-.06, .06]) box(x + dx, .18, .78, .045, .32, .08, pale, 0)
      }
      box(0, .37, .22, .27, .05, .39, '393b3a', 0)
      dome(0, .39, .4, .27, .05, .14, '393b3a')
      box(0, .42, .12, .015, .02, .24, pale, 0)
      break
    case 'court':
      box(0, 0, .28, .82, .7, .56, stone)
      columns(6, .38, .66, .3, .4)
      box(0, .15, .57, .8, .5, .06, pale, 0)
      c.put('h', 0, .15 * d, .65 * h, .8 * w, .5 * d, .16 * h, pale)
      c.cyl(0, -.06 * d, .7 * h, .3 * w, .12 * h, stone)
      dome(0, -.06, .78, .3, .3, .22, '6b817b')
      c.cyl(0, -.06 * d, .93 * h, .04 * w, .12 * h, glow, 1)
      door(.41, .2)
      break
    case 'power':
      box(-.12, 0, .27, .58, .73, .54, brick)
      box(.28, 0, .23, .24, .7, .46, '9a7a67')
      roof(-.12, 0, .6, .6, .75, .15, '586367')
      for (const x of [-.27, .02]) {
        c.cyl(x * w, -.16 * d, .64 * h, .085 * w, .68 * h, '775b50')
        c.cyl(x * w, -.16 * d, .97 * h, .105 * w, .05 * h, pale)
      }
      c.put('v', .28 * w, 0, .46 * h, .24 * w, .7 * d, .15 * h, '738384')
      box(.28, .37, .24, .16, .025, .27, '536f70', 25)
      door(.4)
      break
    case 'park-court':
      box(0, 0, .3, .76, .7, .6, 'a99481')
      for (const x of [-.3, .3]) {
        box(x, .05, .38, .19, .68, .76, 'b5a18b')
        cone(x, .05, .83, .21, .7, .17, '596b6b')
      }
      roof(0, 0, .68, .48, .72, .16, dark)
      box(0, .15, .74, .19, .3, .16, pale)
      cone(0, .15, .88, .23, .34, .24, '637777')
      columns(4, .38, .42, .22, .31)
      door(.41)
      break
    case 'commerce':
      box(0, 0, .3, .8, .72, .6, 'a99580')
      for (const x of [-.32, .32]) {
        box(x, 0, .37, .17, .74, .74, pale)
        c.put('h', x * w, 0, .81 * h, .19 * w, .75 * d, .15 * h, dark)
      }
      cornice(.59)
      box(0, 0, .66, .48, .6, .12, pale)
      roof(0, 0, .76, .5, .62, .14, '687775')
      columns(5, .39, .57, .27, .38)
      door(.42, .2)
      break
    default:
      return false
  }
  if (b.id === 'power' || b.id === 'panessa') {
    for (const x of [-.34, -.22, -.1, .02, .14]) {
      box(x, .37, .28, .075, .02, .19, '344b50', 0)
      box(x, .383, .28, .009, .01, .19, 'c39c78', 0)
      box(x, .383, .28, .075, .01, .012, 'c39c78', 0)
      box(x, .38, .39, .09, .025, .025, pale, 0)
    }
    if (b.id === 'power') for (const x of [-.27, .02]) {
      c.cyl(x * w, -.16 * d, .8 * h, .092 * w, .025 * h, 'c3a181')
      c.cyl(x * w, -.16 * d, .9 * h, .092 * w, .025 * h, 'c3a181')
    }
    else for (const x of [-.3, -.1, .1]) box(x, .05, .65, .12, .16, .04, 'ddbe94', 0)
  } else {
    const glass = b.id === 'shreck' ? '547d84' : '354b50'
    const trim = b.id === 'armory' ? 'b5aa98' : pale
    for (const x of [-.3, -.2, .2, .3]) {
      box(x, .365, .34, .07, .02, .22, glass, 0)
      box(x, .378, .34, .009, .012, .22, trim, 0)
      box(x, .378, .34, .07, .012, .012, trim, 0)
      dome(x, .372, .46, .07, .025, .07, trim)
      box(x, .38, .21, .09, .025, .018, trim, 0)
    }
    box(0, .43, .055, .38, .1, .025, trim, 0)
    for (const x of [-.19, .19]) {
      box(x, .42, .16, .035, .045, .26, trim, 0)
      dome(x, .42, .31, .055, .05, .05, glow)
    }
    box(0, .42, .32, .42, .05, .035, trim, 0)
    if (b.id === 'royal' || b.id === 'park-court' || b.id === 'commerce') {
      for (const x of [-.31, .31]) {
        dome(x, .2, .74, .08, .09, .1, glow)
        cone(x, .2, .82, .08, .09, .12, '718782')
      }
    }
    if (b.id === 'court' || b.id === 'exchange' || b.id === 'elliot') {
      for (const x of [-.28, .28]) dome(x, .19, .66, .08, .09, .1, 'e1cba9')
    }
    if (b.id === 'shreck') {
      for (const x of [-.3, 0, .3]) box(x, .39, .55, .035, .025, .3, 'e7c18a', 1)
    }
    if (b.id === 'wonder-spire') {
      for (const x of [-.25, .25]) for (const y of [-.25, .25])
        cone(x, y, .69, .09, .09, .16, '81928a')
    }
    if (b.id === 'armory') for (const x of [-.35, .35]) {
      box(x, .35, .38, .07, .025, .22, '394449', 0)
      box(x, .37, .38, .01, .01, .22, pale, 0)
    }
  }
  return true
}
