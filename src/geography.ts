import { compactPoint, originalPoint } from './rebuilt-grid.ts'
import { clamp, dist, type Engine, type P } from './clay.ts'
import { mainlandBounds } from './districts.ts'
import type { World } from './world.ts'
import type { Ink } from './ink.ts'

// All coastlines, streets, paths and plot centres share the same local grid.
// Neither zoom nor the style of an edition changes distances on that grid.
export { metresPerUnit } from './scale.ts'
import { metresPerUnit, sculpt } from './scale.ts'
export const metresBetween = (a: P, b: P, compact = false) =>
  (compact ? dist(compactPoint(...a), compactPoint(...b)) : dist(a, b)) * metresPerUnit
export const formatDistance = (m: number) =>
  m >= 1000 ? +(m / 1000).toFixed(2) + ' km' : Math.round(m) + ' m'
export function rulerFor(e: Engine, x: number, y: number, target: number) {
  const pixel = metresBetween(e.ground(x - target / 2, y), e.ground(x + target / 2, y), e.compact) / target
  const wanted = pixel * target
  const magnitude = 10 ** Math.floor(Math.log10(wanted))
  const metres = [1, 2, 2.5, 5, 10]
    .map((n) => n * magnitude)
    .reduce((a, b) => (Math.abs(a - wanted) < Math.abs(b - wanted) ? a : b))
  return { metres, pixels: metres / pixel, label: formatDistance(metres) }
}
export function extent(world: World) {
  // Exclude the far vertices that close the endless mainland under the sky.
  const points = world.coast.flat().filter(([x, y]) => x >= 0 && x <= 1000 && y >= 0 && y <= 1200)
  if (world.coast.length > 1 && world.coast[0].length) points.push(...mainlandBounds)
  for (const p of world.sites)
    if (p.model) {
      const r = sculpt * (p.id === 'uni' ? 69 : p.id === 'stadium' ? 55 : p.id === 'glass' ? 47 : 31)
      points.push([p.x - r, p.y - r], [p.x + r, p.y + r])
    }
  return points
}
export function fitCamera(world: World, w: number, h: number, plan: boolean): [number, number, number] {
  const outline = extent(world)
  const points = world.id === 'modern' ? outline.map((p) => compactPoint(...p)) : outline
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const left = Math.min(...xs),
    right = Math.max(...xs),
    north = Math.min(...ys),
    south = Math.max(...ys)
  const tilt = plan ? 0 : (24 * Math.PI) / 180
  const fov = 2 * Math.tan(((plan ? 1.5 : 24) * Math.PI) / 360)
  const cos = Math.cos(tilt),
    sin = Math.sin(tilt)
  const top = Math.min(95, h * 0.18),
    bottom = Math.min(94, h * 0.18),
    gutter = w < 660 ? 20 : 74
  const width = Math.max(w * 0.58, w - gutter * 2)
  let x = (left + right) * 0.5,
    y = (north + south) * 0.5
  let span = Math.max(((right - left) * h) / width, ((south - north) * h * cos) / (h - top - bottom))
  // Account for foreshortening at the north and magnification in the south.
  // The main harbor is centred only after projecting the whole outline.
  for (let i = 0; i < 5; i++) {
    const screen = points.map(([u, v]) => {
      const k = h / (span - (v - y) * fov * sin)
      return [(u - x) * k, (v - y) * cos * k]
    })
    const horiz = screen.map((p) => p[0]),
      vert = screen.map((p) => p[1])
    const l = Math.min(...horiz),
      r = Math.max(...horiz),
      n = Math.min(...vert),
      s = Math.max(...vert)
    x += ((l + r) * 0.5 * span) / h
    y += ((s + n - top + bottom) * 0.5 * span) / h / cos
    span *= Math.max((s - n) / (h - top - bottom), (r - l) / width)
  }
  if (world.id === 'modern') [x, y] = originalPoint(x, y)
  return [x, y, clamp(13 + Math.log2(660 / (span * 1.04)), 10, 15.4)]
}
// Keep the line and its handles clear of lettering. Test the two rectangle
// axes and the normal to the segment, including a single-point measurement.
export class RulerTrace {
  a: P
  b: P
  text: string
  badge?: { x: number; y: number; w: number; h: number; id: string }
  constructor(a: P, b: P, text = '') {
    this.a = a
    this.b = b
    this.text = text
  }
  reserve(ink: Ink) {
    if (!this.text) return
    ink.g.font = '600 15px Fredoka'
    const w = ink.g.measureText(this.text).width + 24
    const x = (this.a[0] + this.b[0]) / 2,
      y = (this.a[1] + this.b[1]) / 2
    const pos = this.beside(x, y, w, 28, ink.free.bind(ink))
    if (pos) {
      this.badge = { x: pos[0], y: pos[1], w, h: 28, id: 'ruler' }
      ink.avoid.push(this.badge)
    }
  }
  crosses(x: number, y: number, width: number, height: number) {
    const [ax, ay] = this.a,
      [bx, by] = this.b
    const dx = bx - ax,
      dy = by - ay
    const u = x - (ax + bx) / 2,
      v = y - (ay + by) / 2
    const rx = width / 2 + 9,
      ry = height / 2 + 9
    return (
      Math.abs(u) <= rx + Math.abs(dx) / 2 &&
      Math.abs(v) <= ry + Math.abs(dy) / 2 &&
      Math.abs(u * dy - v * dx) <= rx * Math.abs(dy) + ry * Math.abs(dx)
    )
  }
  beside(x: number, y: number, w: number, h: number, free: Ink['free']): P | undefined {
    const sx = w / 2 + 14,
      sy = h / 2 + 14
    const offsets: P[] = [
      [-sx, 0],
      [sx, 0],
      [0, -sy],
      [0, sy],
      [-sx - 14, 0],
      [sx + 14, 0],
      [-sx, -sy],
      [sx, sy],
      [sx, -sy],
      [-sx, sy],
    ]
    for (const [dx, dy] of offsets) {
      const u = x + dx,
        v = y + dy
      if (!this.crosses(u, v, w, h) && free(u, v, w, h)) return [u, v]
    }
  }
}
export class Measure {
  active = false
  points: P[] = []
  cursor?: P
  scale = document.getElementById('scale')!
  bar = document.getElementById('distance-ticks')!
  title = document.getElementById('distance')!
  hint = document.getElementById('measure')!
  toggle(value = !this.active) {
    this.points = []
    this.cursor = undefined
    this.active = value
    this.hint.hidden = !value
    this.scale.setAttribute('aria-pressed', String(value))
    document.body.classList.toggle('measuring', value)
    this.hint.textContent = 'Choose a starting point'
  }
  click(e: Engine, x: number, y: number) {
    if (this.points.length === 2) this.points = []
    this.points.push(e.ground(x, y))
    this.cursor = undefined
    this.hint.textContent =
      this.points.length === 1
        ? 'Choose the other end'
        : formatDistance(metresBetween(this.points[0], this.points[1], e.compact)) + '  ·  Tap to measure again'
  }
  trace(e: Engine) {
    if (!this.active || !this.points.length) return
    const a = this.points[0],
      b = this.points[1] ?? this.cursor
    const text = b ? formatDistance(metresBetween(a, b, e.compact)) : ''
    // Size the fallback readout before the labels reserve the control area.
    if (text) {
      const hint =
        text + (this.points.length === 2 ? '  ·  Tap to measure again' : '  ·  Choose the other end')
      if (this.hint.textContent !== hint) this.hint.textContent = hint
    }
    return new RulerTrace(e.project(...a), e.project(...(b ?? a)), text)
  }
  update(e: Engine, ink: Ink, tour: string) {
    this.scale.hidden = !!tour
    if (tour) return
    const r = this.scale.getBoundingClientRect()
    const q = rulerFor(e, r.x + r.width / 2, r.y + r.height - 10, e.w < 660 ? 66 : 85)
    this.bar.style.width = q.pixels.toFixed(3) + 'px'
    if (this.title.textContent !== q.label) this.title.textContent = q.label
    if (!ink.trace) return
    const { a, b, text, badge } = ink.trace
    const g = ink.g
    g.save()
    g.globalAlpha = 1
    for (const [width, col] of [
      [6, '#1a243e'],
      [3, '#ffcf79'],
    ] as const) {
      g.strokeStyle = col
      g.lineWidth = width
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(...a)
      g.lineTo(...b)
      g.stroke()
    }
    for (let p of [a, b]) {
      g.fillStyle = '#ffe1a9'
      g.strokeStyle = '#172139'
      g.lineWidth = 3
      g.beginPath()
      g.arc(p[0], p[1], 6, 0, Math.PI * 2)
      g.fill()
      g.stroke()
    }
    if (badge) {
      g.font = '600 15px Fredoka'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const { x, y, w } = badge
      g.fillStyle = '#18243a'
      g.beginPath()
      g.roundRect(x - w / 2, y - 14, w, 28, 14)
      g.fill()
      g.fillStyle = '#fff2d6'
      g.fillText(text, x, y)
    }
    g.restore()
  }
}
