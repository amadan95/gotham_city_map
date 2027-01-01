import type { Clay } from './clay.ts'

// Local Y points out to sea; each pier starts just inside the quay.
function pier(c: Clay, x: number, y: number, angle: number, length: number, crane: boolean) {
  c.at(x, y, angle)
  c.rect(0, length / 2 - .5, .57, 5.8, length + 1, .34, '796b5b')
  c.rect(0, length / 2 - .5, .76, 5.55, length + .8, .08, 'ab9273')
  for (let v = 1; v < length; v += 2.3) {
    c.rect(0, v, .81, 5.5, .06, .025, '6a594a')
    for (const side of [-1, 1]) c.cyl(side * 2.6, v, .02, .28, 1.05, '4c4843')
  }
  for (const side of [-1, 1]) {
    c.cyl(side * 2.55, length - 1, .95, .25, .3, '373e3d')
    c.cyl(side * 2.55, 1.3, .95, .25, .3, '373e3d')
  }
  // Gabled freight shed with small illuminated doors and windows.
  c.box(0, 3.5, 1.8, 3.4, 4.4, 2, '8a7462')
  c.put('r', 0, 3.5, 3.13, 3.8, 4.8, .9, '4d5554', Math.PI / 2)
  c.rect(0, 5.73, 1.48, 1.05, .06, 1.3, '4d4840')
  for (const side of [-1, 1]) {
    for (const v of [2.2, 3.5, 4.8]) c.rect(side * 1.72, v, 2.05, .06, .55, .6, 'e9af62', 0, 1)
  }
  c.cyl(2.15, 6.8, 1.35, .11, 1.05, '454642')
  c.ball(2.15, 6.8, 1.91, .22, .22, .22, 'ffd28a', 1)
  if (crane) {
    c.box(-.8, length - 2.3, 1.17, 1.6, 1.55, .7, '565955')
    for (const side of [-1, 1]) {
      c.rod([-.8 + side * .55, length - 2.7], [-.8 + side * .25, length - 2.7], 1.5, .16, '414a49', 5.4)
      c.rod([-.8 + side * .55, length - 1.9], [-.8 + side * .25, length - 2.7], 1.5, .16, '414a49', 5.4)
    }
    c.rod([-.8, length - 2.7], [1.4, length + .7], 5.4, .2, '414a49', 7.5)
    c.rod([-.8, length - 2.7], [1.4, length + .7], 5.4, .09, '788078', 6.75)
    c.rod([1.4, length + .7], [1.4, length + .7], 7.5, .06, '474a46', 2.4)
    c.box(1.4, length + .7, 2.25, .25, .25, .3, 'a28a67')
  }
}

function vessel(c: Clay, x: number, y: number, angle: number, large = false) {
  c.at(x, y, angle)
  const s = large ? 1.25 : 1
  c.box(0, 0, -.03, 6.5 * s, 1.65 * s, .7, '263a43')
  c.box(0, 0, .38, 5.7 * s, 1.45 * s, .22, 'd3c4a6')
  c.box(-.5 * s, 0, .86, 2.4 * s, 1.1 * s, .8, 'c3b49b')
  for (const v of [-.45, 0, .45]) c.rect(v * s, -.57 * s, .95, .26, .04, .28, 'f2bd72', 0, 1)
  c.cyl(.8 * s, 0, 1.4, .4 * s, .9, '9b5544')
  c.cyl(.8 * s, 0, 1.87, .43 * s, .12, '333c3b')
  c.rod([-2.5 * s, 0], [-2.5 * s, 0], .45, .08, '776e61', 2.3)
}

export function portDistricts(c: Clay) {
  c.baseHeight = 0
  // Dixon Docks, on Somerset's northwestern waterfront.
  pier(c, 246.1, 483.7, 2.14, 9, true)
  pier(c, 259.8, 463.2, 2.14, 11, false)
  pier(c, 272.6, 450.1, 2.14, 9, true)
  vessel(c, 248, 450, 2.14)
  // Port Adams occupies the exposed eastern shore below the bridge.
  pier(c, 600.2, 724, -1.05, 11, true)
  pier(c, 587.2, 743.8, -1.05, 9, false)
  pier(c, 580, 759.8, -1.05, 10, true)
  vessel(c, 609, 752, -1.05, true)
  // Tricorner's southern shipyard faces the open harbor.
  pier(c, 260, 891.1, 0, 10, true)
  pier(c, 279.2, 885.9, .2, 12, true)
  pier(c, 298.2, 878.7, .48, 9, false)
  vessel(c, 281, 903, .2, true)
  c.baseHeight = 0
  c.at()
}
