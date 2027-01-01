import { Clay, type Engine, rng, cos, sin } from './clay.ts'
import { crossingDetails, type Junction } from './streetlife.ts'
import { type Id, old } from './data.ts'
import { slate, iron, lamp, ivory, mint, wine, gold, brick, coal } from './models.ts'

export type Parcel = {
  x: number
  y: number
  w: number
  d: number
  h: number
  angle: number
  color: string
  style: number
  seed: number
  district: string
  block: string
  corner: boolean
}
const step = 40
const roof = ['67545c', '536273', '53596b', '605a54', '80554e', '865648', '6a7375', '506f72']
const glaze = ['3f706e', '6f4545', '537f79', '655662', '457570', '8e5640', '426665', '965444']
const setbackOf = (n: number, s: number) => (s === 8 ? 0.59 : 0.52 + 0.074 * (n % 5))
const hasRidge = (n: number, s: number) =>
  (s === 1 && n % 6 !== 3) || (s === 6 && n % 4 !== 3) || (s === 7 && n % 5 === 0)
const canopies = ['be5a41', 'da9346', '378a81', '8d3440', '638895', '825356', 'cb584d']
function tree(c: Clay, x: number, y: number, z: number, h: number, n: number) {
  c.rect(x, y, z + h * 0.25, 0.076, 0.076, h * 0.5, '705345')
  c.put(
    'g',
    x,
    y,
    z + h * 0.66,
    h * 0.68,
    h * 0.69,
    h * 0.79,
    ['44725c', '698753', '3f775e', '658250', '408473'][n % 5],
    n % 3,
    7,
  )
}
// Specialized roof forms on the same surveyed lots. These replace the
// default rooftop equipment so there is never a tank inside a lantern.
function roofForm(p: Parcel) {
  const { w, h, style, seed, corner, district } = p
  if (w < 1.07 || h < 0.75 || hasRidge(seed, style) || style === 7 || style === 8 || style === 5 || h > 3.8)
    return ''
  if (district === 'Chinatown' && seed % 4 === 0) return 'eaves'
  if (corner && (style === 6 || style === 2 || style === 3) && seed % 5 === 1) return 'lantern'
  if (style === 4 && seed % 5 === 2) return 'loft'
  if ((style === 0 && seed % 5 === 3) || (style === 2 && seed % 8 === 4)) return 'terrace'
  if (corner && seed % 7 === 0) return 'parapet'
  return ''
}
function roofSilhouette(c: Clay, p: Parcel, shape: string) {
  const { w, h, d, color, seed: n } = p
  if (shape === 'eaves') {
    for (const i of [0, 1]) {
      const m = 1 - 0.36 * i
      c.rect(0, 0, h + 0.076 + i * 0.3, w * m, d * m, 0.15, i ? brick : '884b3b')
      c.put('r', 0, 0, h + 0.226 + i * 0.3, w * m + 0.058, d * m + 0.065, 0.325, glaze[n % 4])
    }
  } else if (shape === 'lantern') {
    const v = w * 0.29,
      y = 0.247 * d
    c.cyl(v, y, h + 0.227, 0.43 * w, 0.465, color)
    c.cyl(v, y, h + 0.414, 0.469 * w, 0.104, 'c09b65')
    c.ball(v, y, h + 0.514, w * 0.482, w * 0.482, w * 0.488, n % 2 ? mint : '896454')
    c.cyl(v, y, h + 0.578 + w * 0.223, 0.055, 0.275, gold)
  } else if (shape === 'loft') {
    c.put('r', 0, -d * 0.114, h + 0.244, w * 0.71, d * 0.57, 0.54, '496672')
    c.rect(0, 0, h + 0.021, w + 0.044, d + 0.034, 0.061, 'ac816d')
  } else if (shape === 'terrace') {
    c.rect(w * 0.126, -d * 0.098, h + 0.214, w * 0.593, d * 0.635, 0.46, color, 0, 20 + p.style)
    c.rect(w * 0.126, -d * 0.098, h + 0.467, w * 0.64, d * 0.688, 0.066, 'b5977e')
    c.rect(w * 0.126, -d * 0.098, h + 0.514, w * 0.563, d * 0.622, 0.055, roof[n % 8])
  } else if (shape === 'parapet') {
    for (let j = 0; j < 3; j++) {
      c.rect(0, d * 0.418, h + 0.054 + j * 0.107, w * (1 - j * 0.283), d * 0.17, 0.125, color)
      c.rect(
        0,
        d * 0.418,
        h + 0.119 + j * 0.107,
        w * (1 - j * 0.283) + 0.055,
        d * 0.17 + 0.019,
        0.045,
        'd4b292',
      )
    }
  }
}
// The overview and the cached street tile choose the same footprint. The
// latter only adds fittings seated on that footprint, never a generic roof.
function form(p: Parcel) {
  const { district: area, style, w, h, seed, corner } = p
  const pick = (seed >>> 8) % 100
  if (style === 5 && (area === 'Burnley' || area === 'Old Gotham')) return 'infill'
  if (area === 'Midtown' || area === 'Diamond District') {
    if (h < 3.1 && pick < 39) return corner ? 'quad' : 'court'
    return style === 5 ? 'slab' : 'deco'
  }
  if (area === 'Chinatown') return pick < 43 && w > 1 ? 'market' : ''
  if (area === 'Old Gotham' || area === 'Cathedral Hill') {
    if (corner && pick < 51) return 'turret'
    if (pick < 29) return 'mansard'
    if (pick < 52 && w > 1.58) return 'row'
    if (pick < 74 && w > 1.64) return corner ? 'quad' : 'court'
    if (pick < 86) return 'mansard'
    return ''
  }
  if (style === 7) {
    if (area === 'Westbank' && pick < 37) return ''
    return pick < 60 ? 'shed' : 'warehouse'
  }
  if (area === 'Park Row' || area === 'The Bowery' || area === 'East End') {
    if (corner && pick < 52 && w > 1.1) return 'market'
    if (w > 1.42 && pick < 40) return 'row'
    if (area === 'Park Row' && pick < 63 && w > 1.08) return 'mansard'
    if (w > 1.37 && pick < 68) return 'court'
    return ''
  }
  if (['Gotham Heights', 'Uptown', 'North Point', 'Crestwood'].includes(area) && w > 1.44) {
    if (corner && pick < 51) return 'quad'
    if (pick < 39) return 'mansard'
  }
  if (area === 'The Cauldron' || area === 'The Narrows' || area === 'Otisburg') {
    if (pick < 31 && w > 1.57) return 'row'
    if (pick < 52 && w > 1.74) return 'court'
  }
  if (style === 2 && w > 1.66 && pick < 47) return 'court'
  if (style === 1 && w > 1.51 && pick < 32) return corner ? 'turret' : 'mansard'
  if (style === 3 && h > 2.75 && pick < 54) return 'deco'
  if (style === 4 && w > 1.49 && pick < 42) return 'row'
  return ''
}

function waterTank(c: Clay, x: number, y: number, z: number) {
  for (const i of [-1, 1]) c.rect(x + i * 0.12, y, z + 0.1, 0.045, 0.2, 0.2, iron)
  c.cyl(x, y, z + 0.37, 0.39, 0.43, 'a26442')
  for (const i of [-1, 1]) c.cyl(x, y, z + 0.37 + i * 0.15, 0.414, 0.042, iron)
  c.put('k', x, y, z + 0.68, 0.47, 0.47, 0.21, iron)
}

function gaslight(c: Clay, x: number, y: number) {
  c.cyl(x, y, 0.34, 0.044, 0.66, iron)
  c.cyl(x, y, 0.12, 0.096, 0.24, iron)
  c.box(x, y, 0.72, 0.139, 0.139, 0.19, lamp, 0, 1)
  c.put('h', x, y, 0.87, 0.19, 0.19, 0.13, iron)
}

function sculptLot(c: Clay, p: Parcel, shape: ReturnType<typeof form>, near: boolean) {
  const { w, d, h, color, seed: n, district } = p
  const side = n % 2 ? -1 : 1
  const cap = roof[n % roof.length]
  const stone = n % 3 ? 'd6be99' : 'bdb4a7'
  const front = d / 2
  const brass = 'cc9756'
  if (shape === 'court' || shape === 'quad') {
    const civic = shape === 'quad'
    const both = civic || n % 3 === 0
    const wing = both ? 0.255 : 0.42
    const height = h * (civic ? 0.64 : 0.81)
    if (!near) {
      c.rect(0, 0, 0.04, w, d, 0.08, civic ? 'b6a58d' : '817771', 0, 2)
      c.rect(0, -0.28 * d, h / 2, w, 0.44 * d, h, color, 0, 23)
      if (civic) c.put('r', 0, -0.28 * d, h + 0.195, 0.45 * d, w, 0.41, '497675', Math.PI / 2)
      for (const i of both ? [-1, 1] : [side]) {
        const x = (i * w * (1 - wing)) / 2
        c.rect(x, 0.22 * d, height / 2, w * wing, d * 0.56, height, color, 0, 22)
        if (civic) c.put('r', x, 0.22 * d, height + 0.13, w * wing, d * 0.56, 0.28, '497675')
      }
      tree(c, both ? 0 : -side * w * 0.23, d * 0.29, 0.07, Math.min(1.12, w * 0.57), n)
    } else {
      const door = both ? 0 : -side * w * 0.21
      c.rect(door, -0.06 * d, 0.29, 0.32, 0.065, 0.43, coal)
      c.rect(door, -0.06 * d + 0.1, 0.116, w * 0.4, 0.26, 0.09, stone)
      if (civic) {
        for (const i of [-1, 1]) c.cyl(i * w * 0.16, -0.06 * d + 0.18, 0.42, 0.086, 0.56, ivory)
        c.rect(0, -0.06 * d + 0.1, 0.72, w * 0.45, 0.31, 0.09, stone)
        gaslight(c, w * 0.31, front + 0.12)
      } else {
        c.rect(0, -0.28 * d, h, w, d * 0.44, 0.072, 'a18a7d')
        c.rect(0, -0.28 * d, h + 0.042, w - 0.11, d * 0.44 - 0.11, 0.033, cap)
        if (n % 4 === 0) waterTank(c, -side * w * 0.18, -d * 0.26, h + 0.051)
      }
    }
  } else if (shape === 'mansard' || shape === 'turret') {
    const turret = shape === 'turret'
    const r = Math.min(w, d) * 0.204
    const inset = turret ? r * 1.18 : 0
    const wall = front - inset
    const x = side * (w * 0.49 - r),
      y = front - r * 1.1
    const rise = Math.min(0.96, w * (turret ? 0.47 : 0.28))
    if (!near) {
      c.rect(0, -inset / 2, h / 2, w, d - inset, h, color, 0, 26)
      c.put('r', 0, -inset / 2, h + rise * 0.48, w, d - inset, rise, turret ? glaze[n % 8] : cap)
      if (turret) {
        const top = h + rise * 0.68
        c.cyl(x, y, top / 2, r * 1.92, top, color, 26)
        c.cyl(x, y, top, r * 2.06, 0.12, stone)
        c.put('k', x, y, top + r * 1.35, r * 2.1, r * 2.1, r * 2.72, n % 3 ? '447674' : slate)
      } else {
        // Broad, nearly flat crown above a steep skirt.
        c.rect(0, 0, h + rise * 0.45, w * 0.76, d * 0.82, rise * 0.96, cap)
        c.rect(0, 0, h + rise * 0.964, w * 0.77, d * 0.83, 0.063, iron)
      }
    } else {
      c.rect(0, -inset / 2, h, w + 0.04, d - inset + 0.04, 0.092, stone)
      if (turret) {
        c.cyl(x, y, h * 0.52, r * 1.99, 0.076, stone)
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.65
          c.rect(
            x + sin(a) * r * 0.96,
            y + cos(a) * r * 0.96,
            h + rise * 0.355,
            r * 0.38,
            0.035,
            rise * 0.36,
            i % 2 ? iron : lamp,
            -a,
            i % 2 ? 0 : 1,
          )
        }
      } else {
        for (const i of [-1, 1]) {
          c.box(i * w * 0.234, d * 0.423, h + rise * 0.42, 0.29, d * 0.132, rise * 0.62, stone)
          c.rect(
            i * w * 0.234,
            d * 0.491,
            h + rise * 0.42,
            0.156,
            0.022,
            rise * 0.39,
            i === side ? iron : lamp,
            0,
            i === side ? 0 : 1,
          )
          c.put('h', i * w * 0.234, d * 0.423, h + rise * 0.73 + 0.072, 0.33, d * 0.15, 0.16, cap)
        }
      }
      c.rect(-side * w * 0.18, wall, 0.25, 0.24, 0.06, 0.45, coal)
      c.rect(-side * w * 0.18, wall + 0.08, 0.1, 0.36, 0.18, 0.13, stone)
      c.rect(-side * w * 0.28, -d * 0.22, h + rise * 0.61, 0.17, 0.21, rise * 1.38, brick)
      if (p.corner) gaslight(c, side * w * 0.35, front + 0.135)
    }
  } else if (shape === 'row') {
    const count = w > 2.15 ? 3 : 2
    const bay = w / count
    for (let j = 0; j < count; j++) {
      const x = side * ((j + 0.5) * bay - w / 2)
      const top = h * (1 - j * 0.155)
      const paint = j === 0 ? color : j === 1 ? 'a36350' : 'c08c69'
      if (!near) {
        c.rect(x, j * d * 0.041, top / 2, bay, d * (1 - j * 0.082), top, paint, 0, 24)
        c.rect(x, j * d * 0.041, top, bay, d * (1 - j * 0.082), 0.077, j ? cap : slate)
      } else {
        c.rect(x, front, top - 0.055, bay, 0.11, 0.087, stone)
        c.rect(x, front, 0.25, 0.19, 0.06, 0.4, coal)
        c.rect(x, front + 0.08, 0.11, 0.29, 0.18, 0.13, stone)
        c.rect(x, -d * 0.21, top + 0.161, 0.15, 0.19, 0.35, paint)
      }
    }
    if (near && n % 2) waterTank(c, (-side * (w - bay)) / 2, d * 0.14, h + 0.03)
  } else if (shape === 'deco') {
    const setbacks = [0, 0.43 + (n % 4) * 0.069, 0.81 + (n % 3) * 0.03, 1]
    const taper = 0.17 + ((n >>> 6) % 4) * 0.033
    for (let j = 0; j < 3; j++) {
      const width = w * (1 - taper * j),
        depth = d * (1 - taper * j)
      const base = h * setbacks[j],
        top = h * setbacks[j + 1]
      if (!near) {
        c.rect(0, 0, (top + base) / 2, width, depth, top - base, color, 0, 23)
        if (h > 4.1)
          for (const side of [-1, 1]) {
            c.rect(side * width * 0.43, 0, (base + top) / 2, 0.075, depth + 0.06, top - base, stone)
            c.rect(0, side * depth * 0.42, (base + top) / 2, width + 0.06, 0.075, top - base, stone)
          }
        c.rect(0, 0, top, width + 0.03, depth + 0.03, 0.093, j === 2 ? (n % 3 ? cap : brass) : stone)
      } else {
        for (const i of [-1, 1]) {
          c.rect(i * width * 0.384, depth / 2, (base + top) / 2, 0.093, 0.12, top - base + 0.135, brass)
          c.rect(width / 2, i * depth * 0.375, (base + top) / 2, 0.095, 0.09, top - base + 0.115, stone)
        }
      }
    }
    if (!near) {
      const crown = 1 - 2 * taper
      for (const i of [-1, 1])
        c.rect(i * w * crown * 0.34, 0, h * 0.525, 0.088, d * crown + 0.084, h * 1.05, brass)
      if (n % 3 === 1) {
        c.box(0, 0, h + 0.1, w * crown * 0.83, d * crown * 0.92, 0.2, slate)
        c.put('h', 0, 0, h + 0.41, w * crown * 0.82, d * crown * 0.89, 0.54, '587b70')
      }
    } else {
      c.rect(0, front, 0.33, w * 0.38, 0.07, 0.57, iron)
      c.rect(0, front + 0.085, 0.62, w * 0.54, 0.24, 0.09, brass)
    }
  } else if (shape === 'slab' || shape === 'infill') {
    const steel = shape === 'infill'
    const plinth = steel ? 1.14 : Math.max(0.65, h * 0.26)
    const start = plinth + (steel ? 0.52 : 0)
    const breadth = w * (n % 3 ? 0.67 : 0.84)
    const x = side * (w - breadth) * 0.32
    if (!near) {
      c.rect(0, 0, plinth / 2, w, d, plinth, steel ? brick : stone, 0, steel ? 24 : 23)
      c.rect(x, -d * 0.08, (h + start) / 2, breadth, d * 0.69, h - start, color, 0, 25)
      c.rect(x, -d * 0.145, h + 0.15, breadth * 0.59, d * 0.29, 0.31, slate)
      if (steel) {
        for (const i of [-1, 1]) {
          c.rect(x + i * breadth * 0.4, -d * 0.08, plinth + 0.26, 0.11, d * 0.66, 0.53, 'a1382b')
          c.rect(0, -d * 0.08, plinth + 0.26 + i * 0.24, w * 0.97, d * 0.75, 0.095, 'bc4335')
        }
      } else c.rect(0, 0, plinth, w, d, 0.106, ivory)
    } else {
      for (const i of [-1, 1]) {
        c.rect(x + i * breadth * 0.47, d * 0.265, (h + start) / 2, 0.068, 0.08, h - start, '96b6b6')
        if (steel) c.rod([x + i * breadth * 0.4, d * 0.26], [x, d * 0.26], plinth, 0.085, 'd45034', start)
      }
      c.rect(x, -d * 0.145, h + 0.315, breadth * 0.47, d * 0.2, 0.067, iron)
      c.rect(0, front, 0.31, w * 0.54, 0.08, 0.55, iron)
      c.rect(0, front + 0.08, 0.56, w * 0.67, 0.23, 0.077, steel ? brick : stone)
    }
  } else if (shape === 'shed' || shape === 'warehouse') {
    const shed = shape === 'shed'
    const face = d * 0.32
    if (!near) {
      c.rect(0, -d * 0.09, h / 2, w, d * 0.82, h, shed ? color : brick, 0, 27)
      c.rect(0, d * 0.41, 0.04, w, d * 0.18, 0.08, '867d71')
      if (shed) {
        // Offset clerestories, with the high glazed edge facing the yard.
        const teeth = d > 3.6 ? 3 : 2
        const pitch = (d * 0.82) / teeth
        for (let j = 0; j < teeth; j++) {
          const y = face - j * pitch
          // A flattened clay rail spans the slope from valley to ridge.
          const rise = pitch * 0.38
          c.put(
            'l',
            0,
            y - pitch / 2,
            h + rise / 2 + 0.04,
            Math.hypot(pitch, rise),
            w,
            0.095,
            '506e76',
            Math.PI / 2,
            0,
            Math.atan2(rise, pitch),
          )
          c.rect(0, y - pitch * 0.08, h + rise * 0.46, w, pitch * 0.16, rise * 0.92, '83a6a3')
          c.rect(0, y - pitch * 0.33, h + rise * 0.25, w, pitch * 0.35, rise * 0.5, '476069')
        }
      } else {
        c.put('r', 0, -d * 0.09, h + w * 0.072, w, d * 0.82, w * 0.15, cap)
        if (n % 3 === 0) {
          c.cyl(-w * 0.34, -d * 0.23, h * 0.82 + 0.4, 0.26, h * 1.64 + 0.8, brick)
          c.cyl(-w * 0.34, -d * 0.23, h * 1.64 + 0.76, 0.32, 0.14, stone)
        }
      }
    } else {
      const bays = w > 2.6 ? 3 : 2
      const height = Math.min(h * 0.78, 0.58)
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) / bays - 0.5) * w
        c.rect(x, face, 0.08 + height / 2, (w / bays) * 0.7, 0.059, height, iron)
        c.rect(x, face + 0.12, 0.08 + height, (w / bays) * 0.8, 0.31, 0.064, 'b16a44')
        c.rect(x, face + 0.036, 0.08 + height * 0.77, (w / bays) * 0.52, 0.018, 0.077, lamp, 0, 1)
      }
    }
  } else if (shape === 'market') {
    const chinese = district === 'Chinatown'
    const tint = chinese ? 'c63332' : canopies[n % 7]
    const y = d * 0.32
    if (!near) {
      c.rect(0, -d * 0.18, h / 2, w, d * 0.64, h, color, 0, 24)
      c.rect(0, -d * 0.18, h, w, d * 0.64, 0.078, cap)
      if (chinese && n % 3 !== 1)
        c.put('r', 0, -d * 0.18, h + 0.197, d * 0.64, w, 0.41, glaze[n % 4], Math.PI / 2)
      for (const i of [-1, 1]) {
        const top = h * (i === side ? 0.9 : 0.68)
        c.rect(i * w * 0.36, y, top / 2, w * 0.28, d * 0.36, top, color, 0, 24)
        c.rect(i * w * 0.36, y, top, w * 0.28, d * 0.36, 0.078, chinese ? '39756d' : stone)
      }
    } else {
      if (!chinese || n % 3 === 1) waterTank(c, side * w * 0.15, -d * 0.21, h + 0.025)
      for (const i of [-1, 1]) {
        const x = i * w * 0.36
        c.rect(x, front, 0.24, w * 0.26, 0.054, 0.31, lamp, 0, 1)
        for (let j = -1; j <= 1; j++)
          c.put('l', x + j * w * 0.1, front + 0.079, 0.447, w * 0.104, 0.253, 0.11, j ? tint : ivory)
      }
      c.rect(0, d * 0.14, 0.25, w * 0.33, 0.079, 0.44, iron)
      if (chinese) {
        const z = h * 0.9 + 0.37
        for (const i of [-1, 1]) {
          c.rect(i * w * 0.41, y, z / 2, 0.04, 0.04, z, iron)
          c.rod([i * w * 0.41, y], [0, y], z, 0.031, iron, z - 0.14)
        }
        for (let j = -1; j <= 1; j++) {
          const x = j * w * 0.24,
            top = z - 0.14 + Math.abs(j) * 0.082
          c.ball(x, y, top - 0.098, 0.17, 0.17, 0.21, 'ff3824', 1)
          c.cyl(x, y, top - 0.21, 0.085, 0.055, gold)
        }
      } else {
        fireEscape(c, 0, d * 0.14, h)
        c.rect(
          side * w * 0.36,
          front + 0.053,
          0.61,
          w * 0.29,
          0.117,
          0.093,
          n % 2 ? 'ee5367' : '51d4cf',
          0,
          1,
        )
      }
    }
  }
}

function fireEscape(c: Clay, x: number, front: number, h: number) {
  for (let f = 0.67; f < h - 0.09 && f < 2.86; f += 0.59) {
    c.rect(x, front + 0.08, f, 0.43, 0.16, 0.038, iron)
    c.rect(x, front + 0.163, f + 0.106, 0.435, 0.026, 0.033, iron)
    for (const j of [-1, 1]) c.rect(x + j * 0.2, front + 0.151, f + 0.06, 0.025, 0.028, 0.121, iron)
    if (f + 0.59 < h - 0.09 && f + 0.59 < 2.86)
      c.rod([x - 0.174, front + 0.092], [x + 0.174, front + 0.092], f + 0.015, 0.043, iron, f + 0.59)
  }
}

// Each lot retains a single ground address and volume. The silhouette, woodwork
// and street furniture are generated at different distances from the observer.
export class Fabric {
  v: Id
  blocks = 0
  parcels: Parcel[] = []
  cells = new Map<number, Parcel[]>()
  tiles = new Map<number, Clay>()
  intersections = new Map<number, Junction[]>()
  registerJunction(p: Junction) {
    const key = Math.floor(p.x / step) + Math.floor(p.y / step) * 100
    let list = this.intersections.get(key)
    if (!list) this.intersections.set(key, (list = []))
    list.push(p)
  }
  constructor(v: Id) {
    this.v = v
  }
  plaza(c: Clay, x: number, y: number, w: number, d: number, angle: number, n: number) {
    c.at(x, y, angle, 1, 0.1)
    c.rect(0, 0, 0.032, w, d, 0.064, 'b4a189', 0, 2)
    c.rect(0, 0, 0.068, w * 0.83, d * 0.82, 0.034, 'c0ae97', 0, 2)
    c.rect(-w * 0.24, 0, 0.12, w * 0.31, d * 0.69, 0.12, '697b50')
    tree(c, -w * 0.24, 0, 0.16, 1.22, n)
    c.threshold = 15.5
    c.rect(w * 0.23, d * 0.19, 0.15, w * 0.36, 0.14, 0.14, '9a6a4d')
  }
  garden(c: Clay, x: number, y: number, w: number, d: number, angle: number, n: number) {
    c.at(x, y, angle, 1, 0.1)
    c.rect(0, 0, 0.012, w + 0.17, d + 0.12, 0.022, n % 4 === 0 ? '728659' : '627e55', 0, 2)
    tree(c, 0.17 * w, -0.16 * d, 0, 0.98 + (n % 7) * 0.105, n)
    if (n % 4 !== 0) tree(c, -0.18 * w, 0.18 * d, 0.02, 0.78 + (n % 6) * 0.108, n + 7)
    if (n % 5 === 1)
      c.rect(-w * 0.21, -d * 0.25, 0.062, w * 0.28, d * 0.137, 0.116, n % 2 ? 'b38954' : '5e8545')
    c.threshold = 15.52
    if (n % 3 === 1) {
      c.rect(-w * 0.26, 0, 0.066, 0.06, d, 0.04, 'b08e68', 0, 3)
      c.rect(-w * 0.26, 0.16 * d, 0.126, 0.54, 0.096, 0.097, 'a87755')
    }
  }
  woodlot(c: Clay, x: number, y: number, w: number, d: number, angle: number, n: number, shore: boolean) {
    c.at(x, y, angle, 1, 0.1)
    const r = rng(n ^ 0x34be1)
    if (shore) {
      c.put('t', 0, -d * 0.19, 0.06, w * 0.95, d * 0.55, 0.53 + r(), n % 2 ? '807c76' : '696e6a')
      c.put('t', w * 0.14, d * 0.17, 0.04, w * 0.61, d * 0.34, 0.49, '989084')
    }
    const clearing = sin(x * 0.113 + y * 0.042) + cos(y * 0.121 - x * 0.038)
    if (r() < (shore ? 0.53 : clearing > 0.9 ? 0.82 : 0.08)) return
    if (!shore && clearing < 0.36) c.put('g', 0, 0, 0.16, w, d, 1.4 + r(), n % 2 ? '436949' : '3e6657', 0, 7)
    const count = shore || n % 4 === 0 ? 1 : 2
    for (let i = 0; i < count; i++) {
      const h = Math.min(w * 1.09, d * (shore ? 0.59 : 0.81), 1.45 + r() * 1.84)
      tree(c, (r() - 0.5) * w * 0.23, (shore ? 0.3 : (i - 0.5) * 0.46) * d, 0, h, n + i)
    }
  }
  yard(c: Clay, x: number, y: number, w: number, d: number, angle: number, n: number) {
    c.at(x, y, angle, 1, 0.1)
    c.rect(0, 0, 0.02, w, d, 0.04, '857972', 0, 2)
    const span = w * 0.39
    if (n % 2 === 0)
      for (const sign of [-1, 1]) c.rect(sign * span, -0.22 * d, 0.67, 0.1, 0.13, 1.34, '964b3c')
    c.rect(0, -0.22 * d, 1.32, w * 0.9, 0.18, 0.14, 'c07741')
    if (n % 2) {
      c.rod([-span, -0.22 * d], [span, -0.22 * d], 1.46, 0.16, '718484')
      for (const sign of [-1, 1]) c.cyl(sign * span, -0.22 * d, 0.74, 0.16, 1.48, '718484')
    } else {
      c.rect(0, -0.22 * d, 1.46, 0.21, d * 0.51, 0.18, 'ce9148')
      c.rect(0, 0, 1.18, 0.035, 0.035, 0.54, iron)
      c.rect(0, 0, 0.93, 0.14, 0.09, 0.08, iron)
    }
    for (let j = 0; j < n % 3; j++)
      c.rect(-w * 0.18, d * (0.12 + 0.17 * j), 0.22, w * 0.5, d * 0.15, 0.36, j ? '487579' : brick)
  }
  add(c: Clay, p: Parcel) {
    this.parcels.push(p)
    const { x, y, w, d, h, angle, color, seed: n, style: s } = p
    const cell = Math.floor(x / step) + Math.floor(y / step) * 100
    let group = this.cells.get(cell)
    if (!group) this.cells.set(cell, (group = []))
    group.push(p)
    // The street-facing walls have inset glazing and trim in the clay shader.
    // Keep the complete roofline at overview scale, even with details culled.
    c.at(x, y, angle, 1, 0.1)
    const plan = this.v === 'modern' && form(p)
    if (plan) return sculptLot(c, p, plan, false)
    const tall = h > 3.8 && (s === 5 || s === 8 || s === 3 || s === 6)
    const gable = hasRidge(n, s),
      shape = roofForm(p)
    if (tall) {
      const setback = setbackOf(n, s)
      c.rect(0, 0, (h * setback) / 2, w, d, h * setback, color, 0, 20 + s)
      c.rect(
        0,
        -d * 0.035,
        (h * (1 + setback)) / 2,
        w * 0.78,
        d * 0.76,
        h * (1 - setback) + 0.025,
        color,
        0,
        20 + s,
      )
      if (s === 8 || n % 3 === 1) {
        c.rect(0, -d * 0.035, h * 1.04, w * 0.53, d * 0.5, h * 0.085, roof[n % 8], 0, 20 + s)
        const neon = s === 8 && n % 3 !== 2
        c.rect(
          0,
          -d * 0.035,
          h * 1.078,
          w * 0.54,
          d * 0.525,
          0.06,
          neon ? (n % 2 ? 'cd4160' : '55c2ce') : 'cfa068',
          0,
          neon || n % 7 === 2 ? 1 : 0,
        )
        c.rect(0, -d * 0.035, h * 1.086, w * 0.551, d * 0.54, 0.064, n % 2 ? slate : iron)
        if (n % 4 === 1)
          c.put('h', 0, -d * 0.035, h * 1.087 + 0.41, w * 0.49, d * 0.49, 0.88, n % 7 ? mint : 'a1855d')
      } else if (n % 5 === 2) {
        c.put('r', 0, -d * 0.035, h + 0.35, w * 0.78, d * 0.77, 0.727, n % 2 ? '57857e' : '556276')
      } else if (n % 7 === 1) {
        c.cyl(0, 0, h + 0.24, w * 0.45, 0.52, '798991')
        c.put('k', 0, 0, h + 0.88, w * 0.451, w * 0.45, 0.79, '55756e')
      }
    } else {
      c.rect(0, 0, h * 0.5, w, d, h, color, 0, 20 + s)
      if (gable) {
        const paint = s === 6 || p.district === 'Chinatown' ? glaze[n % 8] : roof[n % 8]
        const hipped = n % 4 !== 1
        const H = w * (s === 6 ? 0.349 : s === 7 ? 0.118 : 0.249)
        c.put(hipped ? 'r' : 'h', 0, 0, h + H * 0.493, w * 1.024, d * 1.02, H, paint)
        if (s === 6 && p.corner && n % 3 === 0) {
          const u = w * 0.319,
            v = d * 0.328
          c.cyl(u, v, h * 0.538, w * 0.337, h * 1.076, color)
          c.put('k', u, v, h * 1.076 + w * 0.25, w * 0.399, w * 0.399, w * 0.522, paint)
        }
      } else if (shape) roofSilhouette(c, p, shape)
      else if (p.corner && n % 5 === 2 && s !== 7) {
        c.rect(0, d * 0.28, h + 0.099, w * 0.91, d * 0.246, 0.227, color)
        c.rect(0, d * 0.28, h + 0.229, w * 0.926, d * 0.26, 0.045, 'c7a381')
      }
    }
    if (n % 11 === 0 && !tall && !gable && !shape && w > 1.14) {
      c.rect(w * 0.16, -d * 0.13, h + 0.13, w * 0.41, d * 0.34, 0.33, roof[(n + 1) % 8])
    }
    if (
      ((p.corner && n % 3 === 0) || (s === 2 && n % 2 === 1) || (s === 1 && n % 5 === 2)) &&
      s !== 7 &&
      !old(this.v)
    )
      tree(c, w * 0.28, d / 2 + 0.18, 0.05, 0.81 + (n % 6) * 0.075, n)
    if (s === 7 && n % 3 === 0 && !gable) {
      c.rect(-w * 0.327, d * 0.14, h * 0.91, 0.23, 0.23, h * 1.87, brick)
      c.rect(-w * 0.327, d * 0.14, h * 1.84, 0.269, 0.269, 0.115, 'c9947a')
    }
  }
  // Cache detailed 480 m cells surrounding the visible ground. The same meshes
  // participate in the shadow pass and in both directions of a time change.
  update(parent: Clay, e: Engine) {
    if (e.z < 15.13 || (e.plan > 0.998 && e.z < 15.55)) {
      for (const tile of this.tiles.values()) tile.group.visible = false
      return
    }
    // Four rays describe the actual ground frustum. Add a band on the near
    // side for roofs whose street entrance is below the bottom of the frame.
    const edges = [e.ground(-8, -8), e.ground(e.w + 8, -8), e.ground(-8, e.h + 8), e.ground(e.w + 8, e.h + 8)]
    const xs = edges.map((p) => p[0]),
      ys = edges.map((p) => p[1])
    const west = Math.min(...xs) - 6,
      east = Math.max(...xs) + 6
    const north = Math.min(...ys) - 6,
      south = Math.max(...ys) + 6
    const high = this.v === 'beyond' ? 49 : 28
    const dx = high * sin(e.b),
      dy = high * cos(e.b)
    const visible = new Set<number>()
    for (
      let i = Math.floor((west + Math.min(0, dx)) / step);
      i <= Math.floor((east + Math.max(0, dx)) / step);
      i++
    ) {
      for (
        let j = Math.floor((north + Math.min(0, dy)) / step);
        j <= Math.floor((south + Math.max(0, dy)) / step);
        j++
      ) {
        const key = i + j * 100,
          items = this.cells.get(key)
        const crossings = this.intersections.get(key)
        if (!items && !crossings) continue
        visible.add(key)
        let tile = this.tiles.get(key)
        if (!tile) {
          tile = new Clay()
          tile.mat.uniforms.side = parent.mat.uniforms.side
          tile.mat.uniforms.compact = parent.mat.uniforms.compact
          if (items) for (const p of items) details(tile, p, this.v)
          if (crossings) for (const p of crossings) crossingDetails(tile, p, this.v)
          tile.flush()
          this.tiles.set(key, tile)
          parent.group.add(tile.group)
        }
        tile.group.visible = true
      }
    }
    for (const [k, tile] of this.tiles)
      if (!visible.has(k)) {
        tile.group.visible = false
        if (this.tiles.size > Math.max(visible.size + 14, 32)) {
          parent.group.remove(tile.group)
          tile.dispose()
          this.tiles.delete(k)
        }
      }
  }
  // Test the line of sight to a road label against nearby oriented lots.
  // The high-rises of the Diamond District can hide a whole avenue.
  obscured(e: Engine, x: number, y: number) {
    const camera = e.camera.position,
      dx = (camera.x - x) / camera.y,
      dy = (camera.z - y) / camera.y
    const high = this.v === 'beyond' ? 32 : 24
    const x1 = x + dx * high,
      y1 = y + dy * high
    for (let i = Math.floor((Math.min(x, x1) - 4) / step); i <= Math.floor((Math.max(x, x1) + 4) / step); i++)
      for (
        let j = Math.floor((Math.min(y, y1) - 4) / step);
        j <= Math.floor((Math.max(y, y1) + 4) / step);
        j++
      ) {
        const cell = this.cells.get(i + j * 100)
        if (!cell) continue
        for (const p of cell) {
          const u = p.x - x,
            v = p.y - y,
            h = p.h + 0.065
          if (
            Math.abs(u - dx * h * 0.5) > Math.abs(dx) * h * 0.5 + 4 ||
            Math.abs(v - dy * h * 0.5) > Math.abs(dy) * h * 0.5 + 4
          )
            continue
          const cs = cos(p.angle),
            sn = sin(p.angle)
          const a = u * cs + v * sn,
            b = v * cs - u * sn,
            da = dx * cs + dy * sn,
            db = dy * cs - dx * sn
          const w = p.w * 0.5,
            d = p.d * 0.5
          if (
            Math.abs(a - da * h * 0.5) <= w + Math.abs(da) * h * 0.5 &&
            Math.abs(b - db * h * 0.5) <= d + Math.abs(db) * h * 0.5 &&
            Math.abs(a * db - b * da) <= w * Math.abs(db) + d * Math.abs(da)
          )
            return true
        }
      }
    return false
  }
  dispose() {
    for (const tile of this.tiles.values()) tile.dispose()
    this.tiles.clear()
    this.intersections.clear()
    this.cells.clear()
    this.parcels.length = 0
  }
}

function details(c: Clay, p: Parcel, v: Id) {
  const { x, y, w, d, h, angle, seed: n, style: s } = p,
    r = rng(n + 62)
  const historic = old(v),
    isShop = s === 0 || s === 4 || s === 3 || p.corner
  const tint = (v === 'modern' ? ['885243', 'ae865b', '536e61', '744854', '637581', '766c54', '95614b'] : canopies)[n % 7],
    rim = n % 4 === 0 ? 'a6a4a0' : 'd6bc96'
  const tall = h > 3.8 && (s === 5 || s === 8 || s === 3 || s === 6)
  const gable = hasRidge(n, s)
  const front = d / 2,
    side = n % 2 ? -1 : 1
  const reveal = 15.23 + r() * 0.79
  c.at(x, y, angle, 1, reveal)
  c.rect(0, 0, 0.045, w + 0.12, d + 0.14, 0.09, '605756', 0, 5)
  const plan = v === 'modern' && form(p)
  if (plan) return sculptLot(c, p, plan, true)
  if (tall) {
    const setback = setbackOf(n, s)
    c.rect(0, 0, h * setback, w + 0.06, d + 0.06, 0.11, s === 8 ? '65d7e8' : rim, 0, s === 8 ? 1 : 0)
    for (let k of [-1, 1]) {
      c.rect(k * w * 0.43, front, (h * setback) / 2, 0.078, 0.14, h * setback + 0.12, rim)
      c.rect(k * w * 0.31, d * 0.34, h * (setback + 1) * 0.5, 0.06, 0.115, h * (1 - setback) + 0.15, rim)
    }
    if (n % 3 === 1 || s === 8) {
      c.rect(0, 0, h * 1.09 + 0.49, 0.055, 0.055, 0.96, iron)
      c.rect(0, 0, h * 1.09 + 0.98, 0.098, 0.098, 0.115, 'fa6247', 0, 1)
    } else c.rect(0, 0, h + 0.14, w * 0.37, d * 0.38, 0.31, iron)
  } else if (gable) {
    const chimney = h + w * (s === 6 ? 0.246 : 0.159)
    c.box(side * w * 0.24, -d * 0.18, chimney, 0.15, 0.17, 0.66, brick)
    c.box(side * w * 0.24, -d * 0.18, chimney + 0.35, 0.19, 0.2, 0.054, rim)
    c.rect(0, 0, h + 0.018, w + 0.076, d + 0.071, 0.061, n % 2 ? 'aa8f79' : iron)
    if (n % 4 !== 1 && w > 1.28) {
      for (const k of [-1, 1]) {
        c.box(k * w * 0.27, d * 0.24, h + w * 0.117, 0.29, 0.244, 0.246, rim)
        c.rect(
          k * w * 0.27,
          d * 0.37,
          h + w * 0.115,
          0.17,
          0.028,
          0.136,
          n % 3 === 0 ? lamp : slate,
          0,
          n % 3 === 0 ? 1 : 0,
        )
        c.put('h', k * w * 0.27, d * 0.24, h + w * 0.117 + 0.19, 0.323, 0.285, 0.154, roof[n % 8])
      }
    }
    if (s === 6 && n % 5 === 1) c.put('k', -side * w * 0.34, d * 0.32, h + 0.32, 0.38, 0.38, 0.8, mint)
  } else if (roofForm(p)) {
    const shape = roofForm(p)
    c.rect(0, 0, h, w + 0.056, d + 0.051, 0.086, rim)
    c.rect(0, 0, h + 0.052, w - 0.052, d - 0.061, 0.035, roof[(n + 1) % 8])
    if (shape === 'terrace') {
      for (let j = -1; j <= 1; j++) {
        c.box(w * 0.31 * j, d * 0.391, h + 0.107, w * 0.237, 0.126, 0.152, '89523a')
        c.put('g', w * 0.31 * j, d * 0.391, h + 0.205, w * 0.24, 0.144, 0.179, j % 2 ? '598457' : '819a61')
      }
    } else if (shape === 'loft') {
      for (let j = -3; j <= 3; j++)
        c.rect(0, -d * 0.114 + j * d * 0.058, h + 0.516, 0.082, d * 0.019, 0.029, 'b8c9b6')
      c.rect(w * 0.34, d * 0.34, h + 0.29, 0.123, 0.122, 0.61, brick)
    } else if (shape === 'eaves') {
      for (const side of [-1, 1]) {
        c.rod([side * w * 0.28, d * 0.494], [side * w * 0.495, d * 0.494], h + 0.187, 0.063, gold, h + 0.299)
        c.ball(side * w * 0.442, d * 0.51, h - 0.106, 0.115, 0.118, 0.201, 'f46437', 1)
      }
    } else if (shape === 'lantern') {
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.61
        c.rect(
          w * (0.29 + sin(a) * 0.215),
          d * 0.247 + w * 0.215 * cos(a),
          h + 0.239,
          0.097,
          0.032,
          0.21,
          j % 2 ? lamp : iron,
          -a,
          j % 2 ? 1 : 0,
        )
      }
    } else {
      for (const s of [-1, 1]) c.rect(s * w * 0.421, d * 0.495, h * 0.73, 0.09, 0.11, h * 0.56, rim)
      c.cyl(-w * 0.212, -d * 0.16, h + 0.206, 0.273, 0.405, '896143')
      c.cyl(-w * 0.212, -d * 0.16, h + 0.412, 0.292, 0.049, iron)
    }
  } else {
    c.box(0, 0, h, w + 0.061, d + 0.066, 0.092, rim)
    c.rect(0, 0, h + 0.045, w - 0.063, d - 0.065, 0.049, roof[n % roof.length])
    if (s === 7) {
      for (let k = -1; k <= 1; k++) c.put('h', w * k * 0.32, 0, h + 0.22, w * 0.32, d * 0.94, 0.32, '658285')
      c.rect(-w * 0.37, d * 0.29, h + 0.56, 0.24, 0.23, 1.22, brick)
    } else if (v === 'modern' && ((s === 4 && w > 0.95) || (n % 8 === 2 && w > 1.25))) {
      waterTank(c, -w * 0.18, -d * 0.21, h + 0.055)
    } else if ((s === 4 || n % 8 === 2) && w > 1.25) {
      c.cyl(-w * 0.21, -d * 0.21, h + 0.36, 0.35, 0.47, '995a3c')
      c.cyl(-w * 0.21, -d * 0.21, h + 0.51, 0.376, 0.043, iron)
      c.put('k', -w * 0.21, -d * 0.21, h + 0.69, 0.44, 0.44, 0.22, iron)
    } else if (n % 3 === 1) {
      c.rect(w * 0.1, d * 0.13, h + 0.16, w * 0.37, d * 0.34, 0.2, '8e8780')
      for (let j = -1; j <= 1; j++)
        c.rect(w * 0.1 + j * w * 0.091, d * 0.13, h + 0.26, 0.05, d * 0.29, 0.038, iron)
    } else c.rect(-w * 0.22, -d * 0.24, h + 0.13, w * 0.3, d * 0.21, 0.16, n % 2 ? 'aa8e7d' : '647b82')
  }
  c.threshold = 15.53 + r() * 0.62
  if (!tall && s !== 7) {
    // Deep corner bays, masonry stringcourses and raised entrance surrounds.
    if (n % 4 !== 2) {
      c.rect(0, front, h - 0.11, w * 0.99, 0.079, 0.052, n % 2 ? iron : rim)
      c.rect(0, front, 0.516, w + 0.042, 0.115, 0.041, rim)
    }
    if ((s === 2 || s === 6 || p.corner) && n % 4 === 1) {
      for (const i of [-1, 1]) {
        c.rect(i * w * 0.459, front, h * 0.5, 0.098, 0.103, h * 0.91, rim)
        c.rect(i * w * 0.459, front, h * 0.81, 0.144, 0.145, 0.089, rim)
      }
      if (h > 1.11) {
        c.box(-side * w * 0.16, front + 0.107, 0.836, w * 0.346, 0.234, 0.54, p.color)
        c.rect(
          -side * w * 0.16,
          front + 0.232,
          0.84,
          w * 0.215,
          0.023,
          0.242,
          n % 7 ? iron : lamp,
          0,
          n % 7 ? 0 : 1,
        )
        c.box(-side * w * 0.16, front + 0.109, 1.117, w * 0.364, 0.254, 0.069, rim)
      }
    }
    if (s === 1 && n % 3 === 2)
      for (let i = 0.84; i < h - 0.23; i += 0.579) {
        c.rect(0, front + 0.074, i, w * 0.78, 0.135, 0.038, iron)
        c.rect(0, front + 0.145, i + 0.088, w * 0.778, 0.025, 0.043, rim)
        for (const j of [-1, 1]) c.rect(j * w * 0.34, front + 0.134, i + 0.046, 0.031, 0.03, 0.112, iron)
      }
  }
  const door = side * w * 0.29,
    bay = w * 0.48
  c.rect(0, front, 0.152, w + 0.05, 0.088, 0.22, iron)
  if (isShop && h > 0.75) {
    c.rect(0, front + 0.013, 0.236, w * 0.94, 0.09, 0.36, iron)
    c.rect(-side * w * 0.14, front + 0.068, 0.255, bay, 0.03, 0.195, n % 3 ? lamp : mint, 0, n % 3 ? 1 : 0)
    c.rect(-side * w * 0.14, front + 0.086, 0.236, 0.035, 0.017, 0.25, iron)
    for (let j = -2; j <= 2; j++)
      c.rect(j * w * 0.17, front + 0.104, 0.432, w * 0.172, 0.238, 0.067, j % 2 && n % 3 ? ivory : tint)
    if (v === 'modern' && s === 4 && n % 4 === 1) {
      c.rect(side * w * 0.41, front + 0.1, 0.82, 0.12, 0.21, 0.57, wine)
      c.rect(side * w * 0.41, front + 0.214, 0.82, 0.063, 0.026, 0.48, n % 3 ? 'ff545d' : '56dbde', 0, 1)
    } else if (n % 6 === 0) {
      c.rect(side * w * 0.445, front + 0.13, 0.76, 0.065, 0.23, 0.57, tint)
      for (let j = -1; j <= 1; j++)
        c.rect(side * w * 0.445, front + 0.25, 0.76 + j * 0.11, 0.043, 0.02, 0.069, lamp, 0, 1)
    }
  } else {
    for (let j = 0; j < 3; j++)
      c.rect(door, front + 0.17 - j * 0.055, 0.093 + j * 0.04, 0.32 - j * 0.027, 0.07, 0.068, rim)
  }
  c.rect(door, front + 0.068, 0.215, 0.19, 0.054, 0.31, coal)
  c.rect(door, front + 0.099, 0.31, 0.132, 0.012, 0.086, n % 2 ? lamp : '59798c', 0, n % 2 ? 1 : 0)
  if (
    s === 4 ||
    v === 'year-one' ||
    v === 'begins' ||
    ((p.district === 'Park Row' || p.district === 'East End') && n % 5 === 0)
  ) {
    fireEscape(c, -side * w * 0.185, front, h)
  }
  if (p.district === 'Chinatown' && n % 4 === 3) {
    for (let j of [-1, 1]) {
      c.rect(j * w * 0.32, front + 0.12, 0.645, 0.032, 0.316, 0.037, iron)
      c.ball(j * w * 0.32, front + 0.24, 0.552, 0.143, 0.146, 0.167, 'e85d39', 1)
      c.cyl(j * w * 0.32, front + 0.24, 0.458, 0.066, 0.057, gold)
    }
  }
  if (n % 5 === 0) {
    c.rect(-w * 0.41, front + 0.185, 0.28, 0.032, 0.032, 0.48, iron)
    c.rect(-w * 0.41, front + 0.185, 0.53, 0.087, 0.082, 0.102, lamp, 0, 1)
  }
  if (!historic && n % 7 === 3) {
    const x = w * 0.19
    c.box(x, front + 0.38, 0.14, 0.396, 0.166, 0.133, n % 3 === 1 ? wine : gold)
    c.rect(x, front + 0.38, 0.218, 0.208, 0.152, 0.079, coal)
    c.rect(x, front + 0.38, 0.265, 0.19, 0.147, 0.018, ivory)
  }
}
