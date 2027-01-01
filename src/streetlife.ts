import { Clay, tau, cos, sin, rng } from './clay.ts'
import { type Id, old, isolated } from './data.ts'
import type { Streets } from './neighborhood.ts'
import { slate, iron, lamp, gold, ivory, mint, wine, brick, coal } from './models.ts'
import { parkRow, sculpt } from './scale.ts'
import type { Place } from './places.ts'

export type Junction = {
  x: number
  y: number
  a: number
  b: number
  width: number
  cross: number
  major: boolean
  seed: number
}
export function junctions(streets: Streets, register: (p: Junction) => void) {
  const edges = streets.names,
    seen = new Set<string>()
  for (const [i, s] of edges.entries()) {
    if (!s.major) continue
    const [x, y] = s.a,
      dx = s.b[0] - x,
      dy = s.b[1] - y
    const len = Math.hypot(dx, dy)
    if (len < 5) continue
    for (const [j, q] of edges.entries()) {
      if (i === j || (q.major && j > i)) continue
      const ux = q.b[0] - q.a[0],
        uy = q.b[1] - q.a[1]
      if (
        Math.abs((q.a[0] - x) * 2 + ux - dx) > Math.abs(dx) + Math.abs(ux) ||
        Math.abs((q.a[1] - y) * 2 + uy - dy) > Math.abs(dy) + Math.abs(uy)
      )
        continue
      const det = dx * uy - dy * ux
      const other = Math.hypot(ux, uy)
      if (Math.abs(det) < len * other * 0.93) continue
      const a = q.a[0] - x,
        b = q.a[1] - y
      const u = (a * uy - b * ux) / det,
        k = (a * dy - b * dx) / det
      if (u * len < 2.3 || (1 - u) * len < 2.3 || k * other < 1.47 || (1 - k) * other < 1.47) continue
      const X = x + u * dx,
        Y = y + u * dy,
        key = Math.round(X * 0.54) + ',' + Math.round(Y * 0.54)
      if (seen.has(key) || (Math.abs(X - 695) < 11 && Math.abs(Y - 680) < 7)) continue
      seen.add(key)
      register({
        x: X,
        y: Y,
        a: Math.atan2(dy, dx),
        b: Math.atan2(uy, ux),
        width: s.width,
        cross: q.width,
        seed: (Math.imul(i, 364111) ^ Math.imul(j, 907)) >>> 0,
        major: q.major,
      })
    }
  }
}
export function crossingDetails(c: Clay, p: Junction, v: Id) {
  const { x, y, a, b, width, cross, seed: n, major } = p
  if (old(v)) return
  c.at(x, y, a, 1, 15.45 + (n % 13) * 0.04)
  // The zebra stripes are low enough for traffic to pass over them.
  for (let s of [-1, 1]) {
    if (!major && s === 1) continue
    let n = Math.ceil(width / 0.17)
    for (let j = 0; j < n; j++) {
      c.rect(
        s * (cross * 0.5 + 0.34),
        ((j - (n - 1) / 2) * (width - 0.13)) / n,
        0.083,
        0.37,
        0.069,
        0.012,
        'dcc4a5',
        0,
        3,
      )
    }
    c.rect(s * (cross * 0.5 + 0.71), s * (width * 0.24), 0.08, 0.036, width * 0.44, 0.014, ivory, 0, 3)
    c.rect(s * (cross * 0.5 + 0.22), s * (width * 0.5 - 0.038), 0.296, 0.039, 0.039, 0.493, iron)
    c.box(s * (cross * 0.5 + 0.22), s * (width * 0.5 - 0.038), 0.56, 0.105, 0.081, 0.181, 'c48839')
    c.rect(s * (cross * 0.5 + 0.22), s * (width * 0.5 - 0.038), 0.673, 0.33, 0.054, 0.077, '387365')
    c.rect(s * (cross * 0.5 + 0.22), s * (width * 0.5 - 0.038), 0.673, 0.049, 0.282, 0.074, '327c6b')
    for (let j of [-1, 0, 1])
      c.ball(
        s * (cross * 0.5 + 0.275),
        s * (width * 0.5 - 0.038),
        0.557 + j * 0.053,
        0.029,
        0.043,
        0.043,
        j === 1 ? 'f95b43' : iron,
        j === 1 ? 1 : 0,
      )
  }
  if (major) {
    c.at(x, y, b, 1, 15.65)
    for (const s of [-1, 1])
      for (let k = -4; k <= 4; k++)
        c.rect(s * (width * 0.5 + 0.34), (k * (cross - 0.17)) / 9, 0.091, 0.37, 0.076, 0.012, 'd6b696', 0, 3)
  }
  if (n % 3 === 0 && v !== 'nml') {
    // A narrow bus shelter and a timetable on the departing side.
    c.at(x, y, a, 1, 16.21)
    const px = cross * 0.5 + 1.28,
      py = -width * 0.5 + 0.05
    c.box(px, py, 0.094, 0.78, 0.253, 0.096, 'a99980')
    c.rect(px, py - 0.086, 0.241, 0.579, 0.04, 0.296, mint)
    c.rect(px, py, 0.183, 0.521, 0.121, 0.051, '84604b')
    c.box(px, py, 0.404, 0.71, 0.29, 0.066, n % 4 ? '40586e' : '9b4741')
    for (const j of [-1, 1]) c.rect(px + 0.28 * j, py + 0.082, 0.229, 0.022, 0.021, 0.362, iron)
    c.rect(px + 0.414, py, 0.227, 0.022, 0.014, 0.32, iron)
    c.box(px + 0.414, py, 0.365, 0.108, 0.036, 0.119, gold)
  }
}
function bench(c: Clay, x: number, y: number) {
  c.box(x, y, 0.154, 0.361, 0.11, 0.064, '9a6a47')
  c.box(x, y - 0.051, 0.217, 0.36, 0.026, 0.129, '986041')
  for (const s of [-1, 1]) c.rect(x + 0.148 * s, y, 0.098, 0.029, 0.098, 0.11, iron)
}
function parked(c: Clay, x: number, y: number, color: string, police = false) {
  c.box(x, y, 0.142, 0.417, 0.173, 0.118, color)
  c.box(x - 0.023, y, 0.219, 0.239, 0.151, 0.082, iron)
  c.box(x - 0.023, y, 0.264, 0.197, 0.145, 0.027, ivory)
  if (police) {
    c.rect(x - 0.01, y, 0.297, 0.042, 0.136, 0.044, slate)
    for (let s of [-1, 1])
      c.rect(x - 0.01, y + s * 0.045, 0.304, 0.047, 0.051, 0.045, s === 1 ? '638fd7' : 'f58467', 0, 1)
  }
  for (let s of [-1, 1]) {
    for (const t of [-1, 1]) c.ball(x + s * 0.128, y + t * 0.079, 0.1, 0.082, 0.042, 0.082, coal)
    c.rect(x + 0.21, y + s * 0.047, 0.144, 0.019, 0.054, 0.036, lamp, 0, 1)
  }
}
function shrub(c: Clay, x: number, y: number, h: number, n: number) {
  c.box(x, y, 0.109, 0.44, 0.44, 0.181, '996b55')
  c.cyl(x, y, h * 0.397, 0.071, h * 0.648, '694d3b')
  c.put('g', x, y, h * 0.8, h * 0.662, h * 0.652, h * 0.828, n % 2 ? '5f8c58' : '487767', 0, 7)
  c.put(
    'g',
    x + 0.146,
    y + 0.052,
    h * 0.774,
    h * 0.436,
    h * 0.422,
    h * 0.65,
    n % 2 ? '709352' : '488069',
    0,
    7,
  )
}
function lantern(c: Clay, x: number, y: number) {
  c.cyl(x, y, 0.357, 0.041, 0.679, iron)
  c.cyl(x, y, 0.154, 0.084, 0.215, iron)
  c.ball(x, y, 0.747, 0.147, 0.147, 0.177, lamp, 1)
  c.put('k', x, y, 0.858, 0.172, 0.172, 0.115, iron)
}
export function plazas(c: Clay, sites: Place[], v: Id) {
  for (const p of sites) {
    if (!['wayne', 'hall', 'station', 'gcpd', 'church', 'court', 'clock', 'bank'].includes(p.id)) continue
    const x = p.x,
      y = p.y
    const [width, deep] =
      p.id === 'wayne'
        ? [7.62, 6.31]
        : p.id === 'station'
          ? [5.32, 4.11]
          : p.id === 'church'
            ? [4.28, 5.73]
            : p.id === 'clock'
              ? [3.09, 3.07]
              : [6.76, 5.71]
    c.at(x, y, 0, 1, 14.48)
    c.rect(0, 0, 0.029, width * 2, deep * 2, 0.041, 'b5a28f', 0, 2)
    c.rect(0, deep - 0.5, 0.059, width * 1.935, 0.37, 0.037, 'cdb99f', 0, 3)
    if (p.id === 'wayne') {
      c.rect(0, deep - 1, 0.068, width * 1.85, 0.085, 0.036, ivory)
      for (const i of [-1, 1])
        for (let k = -2; k <= 2; k++) {
          const L = i * (width - 0.53)
          c.box(L, k * 1.8, 0.102, 0.7, 1.56, 0.092, '63907c')
          if (k % 2 === 0) shrub(c, L, k * 1.8, 0.94, k)
        }
    }
    c.threshold = 15.22
    for (const s of [-1, 1]) {
      const side = s * (width - 0.382)
      if (p.id === 'clock' || p.id === 'church') continue
      if (p.id !== 'station' || s < 0) {
        shrub(c, side, deep - 0.53, 1.14, s)
        lantern(c, side * 0.767, deep - 0.48)
        bench(c, side * 0.626, deep - 0.48)
        shrub(c, side, -deep + 0.59, 1.04, s)
      }
      if (p.id === 'gcpd' || p.id === 'bank') {
        for (let i = 0; i < 5; i++) {
          c.rect(side * 0.78, s * (0.58 + i * 0.44), 0.054, 0.76, 0.031, 0.018, 'd6c593')
          if (i !== 1) parked(c, side * 0.78, s * (0.36 + i * 0.44), i % 2 ? ivory : slate, true)
        }
        c.rod([1.32 * s, 4.13], [1.32 * s, 4.13], 0.18, 0.034, '87694a', 1.36)
        c.box(1.32 * s, 4.13, 1.399, 0.078, 0.078, 0.082, gold)
        c.rect(1.32 * s + 0.181, 4.13, 1.239, 0.358, 0.025, 0.202, '49708b')
      }
      for (let j = 0; j < 8; j++)
        c.rect(s * (1.38 + j * 0.304), deep - 0.53, 0.077, 0.018, 0.429, 0.017, 'a88d77')
    }
    if (p.id === 'station') {
      c.at(x, y, 0, 1, 0.01)
      if (v !== 'modern') {
        c.box(5.64, 0, 3.58, 2.32, 0.97, 0.175, iron)
        c.box(5.64, 0, 3.88, 2.32, 0.925, 0.514, '64969f')
        for (let j = 0; j < 8; j++) c.rect(4.57 + j * 0.279, 0, 3.91, 0.045, 0.979, 0.568, ivory)
        c.box(5.64, 0, 4.211, 2.4, 1, 0.093, slate)
      }
      for (let j = -2; j <= 2; j++) {
        c.box(j * 1.09, 3.45, 0.171, 0.751, 0.681, 0.263, 'b5a58b')
        c.box(j * 1.09, 3.207, 0.7, 0.628, 0.11, 1.19, iron)
        c.box(j * 1.09, 3.28, 1.086, 0.316, 0.113, 0.474, 'b6834e')
        c.rect(j * 1.09, 3.343, 1.086, 0.231, 0.02, 0.308, lamp, 0, 1)
      }
      c.box(0, 3.47, 1.435, 5.22, 0.88, 0.181, '507976')
      for (let j = -2; j <= 2; j++) c.cyl(j * 1.19, 3.78, 0.737, 0.059, 1.385, iron)
      for (let i = 0; i < 5; i++) parked(c, -2.9 + i * 0.68, 4.635, i % 2 ? gold : 'c08536')
    }
  }
}
export function rowMarket(c: Clay) {
  const r = rng(799)
  c.at(693.06, 683.65, 0, 1, 14.32)
  c.rect(0, 0, 0.042, 16.62, 3.956, 0.053, 'b7957d', 0, 2)
  c.rect(0, 0, 0.073, 15.94, 3.52, 0.021, 'c6ac90', 0, 2)
  c.rect(0, 0, 0.093, 15.67, 3.25, 0.019, 'ad8e76', 0, 2)
  c.threshold = 16.2
  for (let j = -7; j <= 7; j++) {
    c.rect(j * 1.02, 0, 0.108, 0.022, 3.22, 0.012, 'c5a788')
    for (let k = -1; k <= 1; k++) c.rect(j * 1.02, k * 1.01, 0.106, 1.02, 0.021, 0.009, 'caad89')
  }
  for (let s of [-1, 1]) {
    for (let k = 0; k < 3; k++) shrub(c, s * 7.64, k * 1.236 - 1.19, 0.84 + 0.21 * r(), k)
    lantern(c, s * 6.78, 1.32)
    bench(c, s * 5.91, 1.32)
  }
  for (let k = 0; k < 4; k++) {
    const x = 1.32 + k * 1.58
    c.cyl(x, 0.57, 0.597, 0.045, 0.91, iron)
    c.put('k', x, 0.57, 1.056, 1.345, 1.345, 0.378, [wine, mint, gold, slate][k])
    c.cyl(x, 0.57, 0.426, 0.663, 0.11, 'b98b5d')
    c.cyl(x, 0.57, 0.236, 0.107, 0.348, iron)
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4
      c.cyl(x + cos(a) * 0.42, 0.57 + sin(a) * 0.42, 0.238, 0.217, 0.231, [mint, wine, 'aa7149', slate][i])
    }
  }
  for (let i = 0; i < 4; i++) {
    c.at(...parkRow(-35 + 9 * i, 34), 0, sculpt, 16.22)
    for (let j = -3; j <= 3; j++)
      for (let k = 0; k < 2; k++)
        c.ball(
          0.764 * j + r() * 0.19,
          2 + k * 0.34,
          2.23 + r() * 0.27,
          0.701,
          0.654,
          0.676,
          ['d94839', 'd69532', '62944b'][Math.floor(r() * 3)],
        )
  }
  c.at(690.6, 672.87, 0, 1, 16.12)
  parked(c, 0, 0, '986145')
  c.box(-0.179, 0, 0.257, 0.251, 0.183, 0.283, 'aa8769')
  for (let j = -1; j <= 1; j++) c.box(-0.671 + j * 0.212, 0.12, 0.131, 0.189, 0.27, 0.21, '8e6148')
}

// Short paths stay on plazas and paved pedestrian strips.
const promenade: Array<[x: number, y: number, angle: number, distance: number]> = [
  [693.06, 684.86, 0, 6.6],
  [695.6, 682.04, 0, 6.7],
  [622.75, 541.25, 0, 4.7],
  [492.1, 848.2, 0, 5.4],
  [551.35, 820, 0, 4.65],
  [402.7, 820.2, 0, 4.8],
  [594.8, 611.8, 0, 6.2],
  [359.5, 190.85, Math.PI / 2, 1.3],
]
const coats = ['7d574a', '495a62', 'a28a68', '576452', '5d4c59']
const skins = ['c89d7d', '946345', 'b98160', '74472f']

export function rebuiltStreetSets(c: Clay) {
  for (const [i, [x, y, angle, length]] of promenade.entries()) {
    c.at(x, y, angle, 1, 14.85)
    for (const s of [-1, 1]) {
      bench(c, s * length * 0.32, 0.33)
      shrub(c, s * length * 0.46, 0.46, 0.56, i)
      lantern(c, s * length * 0.41, 0.45)
    }
  }
  for (const [x, y, tint] of [[696, 662, '864a3a'], [693, 663, '42786b'], [698, 663, '495a78']] as const) {
    c.at(x, y, 0, 1, 14.9)
    c.rect(0, 0, 0.096, 1.64, 0.81, 0.12, '847771')
    for (const side of [-1, 1]) c.rect(side * 0.72, 0.17, 0.42, 0.043, 0.065, 0.71, iron)
    c.box(0, 0, 0.79, 1.58, 0.83, 0.13, tint)
    c.box(0, 0.13, 0.48, 1.02, 0.305, 0.17, lamp, 0, 1)
    c.rect(0, 0.35, 0.71, 1.52, 0.13, 0.125, 'd4ae79')
    for (let i = -2; i <= 2; i++) c.box(i * 0.224, 0.12, 0.33, 0.18, 0.27, 0.22, '926445')
  }
}

export function rebuiltAtmosphere(c: Clay, t: number, zoom: number) {
  if (zoom >= 15.2) {
    for (const [i, [x, y, angle, length]] of promenade.entries()) {
      for (let j = 0; j < 4; j++) {
        const phase = t * (0.078 + j * 0.006) + i * 0.23 + j * 0.71
        const f = phase % 2
        const walk = f <= 1 ? f : 2 - f
        const along = (walk - 0.5) * length
        const lane = (j - 1.5) * 0.19
        const stride = sin(t * 6.5 + j * 2 + i)
        c.at(x + cos(angle) * along - sin(angle) * lane, y + sin(angle) * along + cos(angle) * lane,
          angle + (f <= 1 ? 0 : Math.PI), 1)
        const tint = coats[(i + j) % coats.length]
        for (const s of [-1, 1]) {
          c.box(s * stride * 0.043, s * 0.036, 0.141, 0.066, 0.052, 0.163, '353741')
          c.box(-s * stride * 0.032, s * 0.094, 0.28, 0.046, 0.043, 0.13, tint)
        }
        c.box(0, 0, 0.256, 0.123, 0.163, 0.208, tint)
        if ((i + j) % 2 === 0) c.box(0.005, 0, 0.217, 0.128, 0.173, 0.04, tint)
        c.put('g', 0.009, 0, 0.397, 0.089, 0.084, 0.108, skins[(i + j) % skins.length])
        if ((i + j) % 3 === 0) c.cyl(0.012, 0, 0.444, 0.113, 0.025, tint)
      }
    }
  }
  const vents = [[669, 834, 11.7], [696, 659, 3.5], [302, 987, 1], [702.5, 683, 0.38]]
  for (const [i, [x, y, height]] of vents.entries()) {
    c.at(x, y, 0, 1)
    for (let j = 0; j < 7; j++) {
      const f = (t * 0.42 + i * 0.3 + j / 7) % 1
      const r = (0.08 + 0.76 * f) * (1 - f) * 1.6
      c.ball(f * 2.4, 0.21 * sin(j + f * 8), height + f * 2.3, r * 1.64, r, r,
        j % 2 ? 'a1a39c' : 'bbb0a0', 14)
    }
  }
}
