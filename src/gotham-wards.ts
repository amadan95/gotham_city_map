import type { Clay } from './clay.ts'

// The hospital buildings share a stone vocabulary, but each has its own roofline.
// Coordinates are local to the site and the entrance faces positive Y.
export function ward(c: Clay, id: string) {
  const stone = '958979', trim = 'bdac91', dark = '3e4852', shadow = '393638', light = 'e3ac69'
  const intensive = id === 'intensive', medical = id === 'medical', prison = id === 'prison'
  if (!intensive && !medical && !prison) return
  const w = intensive ? 14 : medical ? 15 : 13
  const d = intensive ? 13 : 9
  const wall = intensive ? 7.1 : medical ? 6 : 6.6
  const front = d / 2 - .45
  c.box(0, 0, .25, w - .4, d - .4, .5, trim)
  c.box(0, -.2, wall / 2 + .45, w - 1.2, d - 1.3, wall, stone)
  c.box(0, -.2, wall + .43, w - .9, d - 1, .3, trim)
  c.put('r', 0, -.2, wall + 1.55, w - .9, d - 1, 2.5, dark)
  // Projecting buttresses bind the facade and frame the bays.
  for (const x of [-w / 2 + 1, -w / 4, w / 4, w / 2 - 1]) {
    c.box(x, front - .18, 2.35, .55, .7, 4.7, trim)
    c.box(x, front - .24, .65, .85, .9, 1.3, stone)
    c.put('k', x, front - .18, 5, .7, .75, .8, dark)
  }
  for (const x of [-w * .34, -w * .18, w * .18, w * .34]) {
    for (const z of [2, 4.4]) {
      c.box(x, front - .37, z, .7, .13, 1.35, shadow)
      c.box(x, front - .28, z, .46, .1, 1.13, light, 0, 1)
      c.box(x, front - .2, z, .07, .12, 1.2, trim)
      c.put('h', x, front - .32, z + .8, .8, .2, .5, trim)
    }
  }
  c.box(0, front - .1, .75, 1.2, .4, 1.5, shadow)
  c.put('h', 0, front - .04, 1.7, 1.6, .5, .8, trim)
  c.box(0, front + .16, .12, 2.1, .55, .24, trim)
  if (intensive) {
    // Central clock gable rises above the long treatment hall.
    c.box(0, .5, 6.3, 3.8, 4.2, 6.4, stone)
    c.put('r', 0, .5, 10.6, 4.3, 4.7, 3.2, dark, Math.PI / 2)
    c.ball(0, 2.66, 8.65, 1.75, .18, 1.75, trim)
    c.ball(0, 2.78, 8.65, 1.35, .1, 1.35, 'd8c39f')
    c.box(0, 2.85, 8.92, .07, .08, .54, shadow)
    c.box(.22, 2.85, 8.65, .45, .08, .07, shadow)
  } else if (medical) {
    for (const x of [-4.7, 4.7]) {
      c.box(x, .5, 5.8, 3, 5.4, 2.7, stone)
      c.put('r', x, .5, 7.75, 3.4, 5.8, 2.6, dark, Math.PI / 2)
      c.box(x, 3.25, 5.8, .65, .12, 1.15, light, 0, 1)
    }
  } else {
    c.box(0, -.4, 6, 4.1, 4.3, 8.5, stone)
    c.box(0, -.4, 10.2, 4.5, 4.7, .35, trim)
    c.put('k', 0, -.4, 10.8, 4.6, 4.8, 3, dark)
    for (const x of [-1.3, 0, 1.3]) {
      c.box(x, 1.8, 8.4, .55, .14, 1.25, shadow)
      c.box(x, 1.89, 8.4, .09, .08, 1.25, trim)
    }
  }
}
