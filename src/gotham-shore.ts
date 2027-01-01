import type { Clay } from './clay.ts'
import { bridges, coasts, floorOf, lands } from './gotham-map.ts'

// Distance to the whole bridge axis, including its land approaches.
function bridgeDistance(x: number, y: number) {
  return Math.min(...bridges.map(({ a, b }) => {
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)
  }))
}

export function dressShores(c: Clay) {
  c.baseHeight = 0
  for (const id of lands) {
    const coast = coasts[id]
    const area = coast.reduce((sum, p, i) => {
      const q = coast[(i + 1) % coast.length]
      return sum + p[0] * q[1] - q[0] * p[1]
    }, 0)
    // In the local frame positive Y is inland, independent of polygon winding.
    const inland = area > 0 ? 1 : -1
    const bluff = id === 'arkham'
    const natural = bluff || id === 'swamp' || id === 'mooney'
    const floor = floorOf(id)
    let sequence = 0
    for (let i = 0; i < coast.length; i++) {
      const p = coast[i], q = coast[(i + 1) % coast.length]
      const dx = q[0] - p[0], dy = q[1] - p[1], length = Math.hypot(dx, dy)
      const count = Math.ceil(length / 2.5), step = length / count
      for (let j = 0; j < count; j++, sequence++) {
        const t = (j + .5) / count, x = p[0] + dx * t, y = p[1] + dy * t
        // The enclosing mainland polygon continues well beyond the map.
        if (x < -10 || x > 765 || y < -10 || y > 1068 || bridgeDistance(x, y) < 4.5) continue
        c.at(x, y, Math.atan2(dy, dx))
        if (natural) {
          const variation = .5 + .5 * Math.sin(sequence * 2.39)
          const rise = bluff ? 3.5 + variation * .55 : .9 + variation * .25
          c.put('rock', 0, -inland * .42, -.2 + rise / 2, step * 1.05, bluff ? 2.7 : 1.35, rise, bluff ? '696358' : '77766a', sequence * .37)
          if (bluff) {
            c.put('rock', step * .18, -inland * 1.35, .08, step * .78, 2.3, 1.1 + variation, '575e58', sequence * .71)
            c.put('rock', -step * .12, inland * .15, 3.43, step * .68, 1.15, 1.22, '817768', sequence * .29)
            if (sequence % 3 === 0) c.ball(0, inland * .46, 4.35, 1.1, .8, .55, '566d4e')
          }
          if (sequence % 2 === 0) c.rect(0, -inland * (bluff ? 2.55 : .85), -.425, step * .7, .11, .025, '92aaa4', 0, 8)
          continue
        }
        // A continuous dressed stone face, coping and inset promenade follow each bend.
        c.rect(0, 0, .15, step + .04, .34, 1.16, '77746c')
        c.rect(0, inland * .34, floor + .025, step + .04, .78, .09, 'b5a48b')
        c.rect(0, -inland * .12, floor + .08, step + .04, .22, .15, 'd1b99a')
        if (sequence % 3 === 0) {
          c.rect(0, -inland * .19, .2, .08, .05, .88, '5e605e')
          c.cyl(0, inland * .53, floor + .17, .22, .31, '393e40')
          c.ball(0, inland * .53, floor + .34, .25, .25, .12, 'a58d6e')
        }
        if (sequence % 8 === 2) {
          c.cyl(0, inland * .85, floor + .65, .085, 1.22, '414343')
          c.cyl(0, inland * .85, floor + 1.32, .23, .18, 'd2a96d')
          c.ball(0, inland * .85, floor + 1.46, .18, .18, .25, 'ffd89a', 1)
          c.cyl(0, inland * .85, floor + 1.64, .27, .12, '414343')
        }
        if ((id === 'burnley' || id === 'old' || id === 'tricorner') && sequence % 15 === 5) {
          c.rect(0, -inland * .8, .61, 1.25, 1.35, .18, '8a7057')
          for (const s of [-.45, .45]) c.cyl(s, -inland * 1.25, .1, .19, 1.1, '514a43')
        }
      }
    }
  }
  c.baseHeight = 0
  c.at()
}
