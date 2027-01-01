import type { Clay } from './clay.ts'
import { circuits, roadHeight, along } from './city-routes.ts'

export function pave(c: Clay) {
  c.baseHeight = 0
  c.at()
  for (const r of circuits) {
    const h = r.id === 'Arkham Heights' ? 2.425 : 0.586
    for (let j = 1; j < r.points.length; j++) {
      const a = r.points[j - 1],
        b = r.points[j]
      const d = (r.marks[j] + r.marks[j - 1]) / 2
      const [x, y] = along(r, d)
      if (roadHeight(x, y) > h) continue
      c.path([a, b], h - 0.114, 1.62, 'b9a587', 0)
      c.path([a, b], h - 0.085, 0.95, '524d4d')
    }
    for (let d = 0; d < r.length; d += 0.83) {
      const [x, y, a] = along(r, d)
      if (roadHeight(x, y) > h) continue
      c.at(x, y, a)
      for (const s of [-1, 1]) {
        c.rect(0, s * 0.498, h - 0.003, 0.84, 0.065, 0.089, 'ceb897')
        c.rect(0, s * 0.407, h + 0.007, 0.62, 0.021, 0.012, 'e0c493')
      }
    }
    for (let d = 1.82; d < r.length; d += 3.84) {
      const [x, y, a] = along(r, d)
      if (roadHeight(x, y) > h || Math.abs(d - r.cross) < 1.35) continue
      c.at(x, y, a)
      const side = Math.floor(d / 3.84) % 2 ? 1 : -1
      c.cyl(0, side * 0.51, h + 0.064, 0.123, 0.15, '3d4143')
      c.cyl(0, side * 0.51, h + 0.4, 0.046, 0.81, '283b40')
      c.cyl(0, side * 0.51, h + 0.81, 0.15, 0.21, 'ffba63', 1)
      c.put('k', 0, side * 0.51, h + 0.97, 0.23, 0.23, 0.16, '364444')
    }
    const [x, y, a] = along(r, r.cross)
    c.at(x, y, a)
    for (let i = -3; i <= 3; i++) c.rect(0, i * 0.122, h + 0.009, 0.5, 0.071, 0.01, 'e8d3ad')
    c.rect(-0.48, 0, h + 0.009, 0.066, 0.87, 0.016, 'efdab7')
    c.cyl(-0.27, 0.48, h + 0.32, 0.046, 0.66, '373e41')
    c.rect(-0.27, 0.48, h + 0.66, 0.09, 0.16, 0.32, '262e32')
    c.at()
  }
}
