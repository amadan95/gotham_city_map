import type { Clay } from './clay.ts'

// Coordinates are local to the walker's placement; +X is forward.
export function pedestrian(c: Clay, seed: number, phase: number, stride: number, detail: boolean, rain: boolean) {
  const pick = (n: number, salt: number) => Math.abs(Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453) % 1 * n | 0
  const coat = ['545f68', '806e60', '404b55', '8c695a', '69796d', 'a68d70', '625b69'][pick(7, 1)]
  const trousers = ['383c40', '51545a', '655a50', '343d49'][pick(4, 2)]
  const skin = ['e2b69a', 'c58f70', 'a96e50', '80513d', '613f32'][pick(5, 3)]
  const hair = ['332b29', '574336', '80654d', 'aca094'][pick(4, 4)]
  const shoe = '353332'
  const swing = Math.sin(phase) * Math.max(0, Math.min(1, stride))
  const longCoat = pick(3, 5) === 0
  const umbrella = detail && rain && pick(4, 6) !== 0

  c.ball(0, 0, .192, .067, .075, .105, coat)
  c.ball(0, 0, .268, .044, .044, .051, skin)
  for (const side of [-1, 1]) {
    const leg = swing * side
    const hipX = 0, kneeX = leg * .019, ankleX = leg * .036
    const footHeight = Math.max(0, -leg) * .012
    const y = side * .020
    if (detail) {
      c.rod([hipX, y], [kneeX, y], .151, .021, trousers, .083 + footHeight * .5)
      c.rod([kneeX, y], [ankleX, y], .083 + footHeight * .5, .018, trousers, .015 + footHeight)
    } else {
      c.rod([hipX, y], [ankleX, y], .149, .022, trousers, .015 + footHeight)
    }
    c.ball(ankleX + .009, y, .009 + footHeight, .039, .024, .018, shoe)
    const armX = -leg * .022
    c.rod([0, side * .039], [armX, side * .046], .224, .020, coat, .155)
    if (detail) {
      c.ball(armX, side * .046, .151, .018, .018, .019, skin)
      c.ball(0, side * .039, .224, .022, .022, .022, coat)
      c.ball(kneeX, y, .083 + footHeight * .5, .021, .021, .021, trousers)
    }
  }
  if (!detail) return

  if (longCoat) c.ball(0, 0, .148, .073, .079, .052, coat)
  c.ball(-.009, 0, .279, .039, .043, .029, hair)
  c.ball(.019, 0, .267, .012, .019, .016, skin)
  c.ball(0, 0, .24, .023, .025, .016, skin)
  c.rect(.032, 0, .202, .004, .008, .050, 'd4c1a6')
  for (const h of [.188, .204, .220]) c.ball(.035, 0, h, .006, .006, .006, '655a50')
  if (pick(3, 7) === 0) {
    c.cyl(0, 0, .292, .051, .009, hair)
    c.ball(0, 0, .297, .042, .042, .017, hair)
  }
  if (pick(3, 8) === 0) {
    c.rect(-.005, -.050, .137, .035, .018, .042, '735640')
    c.rod([-.014, -.041], [.005, -.050], .215, .005, '735640', .157)
  }
  if (umbrella) {
    const canopy = ['485866', '755b56', '5c6e63', '786b79'][pick(4, 9)]
    c.rod([.025, .049], [.025, .049], .156, .004, '514c48', .333)
    c.ball(.025, .049, .329, .145, .145, .043, canopy)
    c.cyl(.025, .049, .351, .008, .010, '514c48')
  }
}
