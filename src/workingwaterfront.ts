import { type Id, inside } from './data.ts'
import { type Clay, type P, sin, cos, tau, rng, dist, clamp } from './clay.ts'
import { gold, mint, iron, lamp, ivory, slate, wine, brick } from './models.ts'
import type { Streets } from './neighborhood.ts'

// The walk starts at the end of the surveyed boulevard and rises onto a
// trestle. The deck under the wheel is 10.5 m above the model's datum.
export function amusementPier(c: Clay, v: Id, land: P[]) {
  const silent = v === 'city'
  const west = (silent ? 711 : 704.12) - 727
  let bank = 748 - 727
  while (bank > west && !inside([727 + bank, 331], land)) bank -= 0.25
  const tones = silent ? ['666c77', '726461', '836e66'] : ['b58159', 'ac724a', 'bd8758']
  c.at(727, 331, 0, 1, 0.1)
  const level = (x: number) => 0.115 + 0.76 * clamp((x - west) / 16)
  for (let i = 0; i < Math.ceil((14.6 - west) * 4); i++) {
    const x = west + 0.125 + i * 0.25
    c.rect(x, 0, level(x) - 0.129, 0.249, 5.4, 0.255, tones[(i * 11 + Math.floor(i / 5)) % 3])
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 19; i++) {
      let x = west + ((14.5 - west) * i) / 18
      const b = x + (14.5 - west) / 18,
        y = 2.58 * d,
        z = level(x)
      if (x >= bank - 0.9) c.cyl(x, y, -0.51, 0.25, 2 * z + 1.23, '774736')
      c.cyl(x, y, z + 0.096, 0.118, 0.333, ivory)
      if (i < 18) c.rod([x, y], [b, y], z + 0.144, 0.055, ivory, level(b) + 0.144)
      if (i % 3) continue
      c.cyl(x, y, z + 0.68, 0.085, 1.36, slate)
      c.ball(x, y, z + 1.38, 0.175, 0.175, 0.211, silent ? slate : lamp, silent ? 0 : 1)
      if (i === 18) continue
      const span = (14.5 - west) / 6
      for (let j = 0; j < 10; j++) {
        const p = x + (span * j) / 10,
          q = x + (span * (j + 1)) / 10
        const h = (t: number) => level(x + span * t) + 1.28 - 1.41 * t * (1 - t)
        c.rod([p, y], [q, y], h(j / 10), 0.037, iron, h((j + 1) / 10))
        c.ball(
          q,
          y,
          h((j + 1) / 10) - 0.051,
          0.093,
          0.093,
          0.156,
          silent ? slate : [mint, 'ff8f4b', lamp, 'ef716d'][j % 4],
          silent ? 0 : 1,
        )
      }
    }
    for (let j = 0; j < 6; j++) {
      let x = 10.6 - j * 3.17,
        y = 1.79 * d
      if (j === 2 || (j === 3 && d > 0)) continue
      c.rect(x, y, 1.39, 1.51, 1.12, 1.03, j % 2 ? wine : '5d8a82', 0, 27)
      c.box(x, y - d * 0.575, 1.44, 1.21, 0.093, 0.42, silent ? slate : lamp, 0, silent ? 0 : 1)
      for (let i = -3; i <= 3; i++)
        c.box(x + 0.233 * i, y - d * 0.47, 1.977, 0.243, 0.73, 0.188, i % 2 ? ivory : j % 2 ? wine : mint)
      c.put('h', x, y, 2.1, 1.76, 1.36, 0.52, silent ? iron : j % 2 ? 'a63942' : '317174')
    }
    for (let x = 15; x <= 31; x += 2) {
      c.cyl(x, d * 4.51, -0.091, 0.3, 2.31, '67483c')
      c.cyl(x, d * 4.51, 1.046, 0.36, 0.14, ivory)
      if (x < 31) c.rod([x, d * 4.51], [x + 2, d * 4.51], 1.036, 0.054, ivory)
    }
  }
  c.at(730, 332.04, 0, 1, 0.1)
  c.cyl(0, 0, 0.96, 3.17, 0.19, 'd3a155')
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    c.cyl(1.27 * cos(a), 1.27 * sin(a), 1.59, 0.066, 1.22, gold)
    c.ball(1.27 * cos(a), 1.27 * sin(a), 1.39, 0.36, 0.36, 0.28, i % 2 ? wine : ivory)
    c.ball(1.46 * cos(a), 1.46 * sin(a), 2.12, 0.77, 0.77, 0.52, silent ? slate : i % 2 ? wine : ivory)
  }
  c.put('k', 0, 0, 2.62, 3.64, 3.64, 1.29, silent ? iron : brick)
  c.ball(0, 0, 3.2, 0.265, 0.265, 0.316, gold)
}

// Chemical works have their own service roads. Follow the bridge to the
// switching yard, then out past the pipe racks to the deep-water gantries.
export function chemicalPort(c: Clay, coast: P[], streets: Streets) {
  const r = rng(216)
  const road = (q: P[], w: number, name: string) => {
    c.at(0, 0, 0, 1, -1)
    c.path(q, -0.026, w + 0.34, 'a5957a')
    c.path(q, -0.013, w, '535258')
    streets.add(q, w, name, true)
  }
  road(
    [
      [842, 852],
      [842, 838],
      [866, 838],
      [866, 866],
      [842, 866],
      [842, 852],
    ],
    2.12,
    'Refinery Road',
  )
  road(
    [
      [814, 852],
      [842, 852],
    ],
    2.18,
    'Gatehouse Way',
  )
  road(
    [
      [842, 838],
      [842, 817],
      [872, 817],
      [893, 844],
      [893, 893],
      [835, 893],
      [820, 871],
      [820, 852],
    ],
    1.54,
    'Sump Road',
  )
  road(
    [
      [842, 866],
      [842, 893],
    ],
    1.62,
    'Quay Street',
  )
  road(
    [
      [866, 866],
      [893, 866],
    ],
    1.62,
    'Gasometer Lane',
  )
  road(
    [
      [866, 866],
      [866, 908],
    ],
    1.62,
    'Tank Farm Road',
  )
  road(
    [
      [866, 838],
      [866, 817],
    ],
    1.52,
    'Filter Street',
  )
  const pipe = (q: P[], h: number, width: number, paint: string) => {
    for (const [j, b] of q.entries()) {
      if (!j) continue
      const a = q[j - 1],
        n = Math.ceil(dist(a, b) / 5)
      c.at(...a, Math.atan2(b[1] - a[1], b[0] - a[0]), 1, 0.1)
      const len = dist(a, b)
      for (const d of [-1, 1]) {
        c.rod([0, d * width], [len, d * width], h, width, d > 0 ? paint : '8e9790')
        c.ball(0, d * width, h, width * 1.2, width * 1.2, width * 1.2, 'b4a984')
      }
      for (let i = 0; i < n; i++) {
        const k = (len * i) / n
        c.rect(k, 0, h * 0.48, 0.19, 0.27, h * 0.96, iron)
        c.rect(k, 0, h - width * 0.54, 0.34, width * 4.42, 0.143, slate)
        for (const d of [-1, 1]) c.rod([k - 0.09, d * width], [k + 0.09, d * width], h, width * 1.14, iron)
      }
    }
  }
  for (const [x, y, count, cols, size] of [
    [851, 826, 4, 2, 6.52],
    [876, 846, 6, 3, 5.19],
    [828, 831, 6, 2, 5.08],
    [849, 875, 6, 3, 4.91],
    [853, 903, 3, 3, 6.15],
  ]) {
    for (let i = 0; i < count; i++) {
      const X = x + (i % cols) * (size + 0.93),
        Y = y + Math.floor(i / cols) * (size + 0.93)
      const h = size * (0.76 + 0.52 * r())
      c.at(X, Y, 0, 1, 0.1)
      c.cyl(0, 0, 0.067, size + 0.38, 0.16, iron)
      c.cyl(0, 0, h / 2, size, h, i % 3 ? '9b8f77' : '51716c')
      for (let k = 1; k < 4; k++) c.cyl(0, 0, k * h * 0.26, size + 0.077, 0.166, i % 2 ? slate : 'ba763c')
      c.ball(0, 0, h, size, size, h * 0.53, i % 2 ? '91afa5' : 'd5bc90')
      c.cyl(0, 0, h * 1.14, 0.49, 0.27, iron)
      c.rod([-0.12, size * 0.5], [0.12, size * 0.5], 0.3, 0.081, ivory, h)
      c.rod([0.26, size * 0.5], [0.5, size * 0.5], 0.3, 0.081, ivory, h)
      for (let j = 1; j < 10; j++)
        c.rect(0.19, h * 0.021 + size * 0.496, h * j * 0.097, 0.429, 0.055, 0.059, slate)
    }
  }
  for (const [x, y, n, w, d] of [
    [830, 863, 2, 6.4, 12.2],
    [876, 877, 3, 5.22, 15.8],
    [877, 902, 4, 5, 9.16],
    [879, 833, 2, 5.56, 8.34],
    [837, 902, 2, 6.3, 9.5],
  ]) {
    for (let i = 0; i < n; i++) {
      const h = 1.36 + r() * 1.41
      c.at(x + i * w, y, 0, 1, 0.1)
      c.rect(0, 0, h * 0.5, w - 0.22, d, h, i % 2 ? '924d39' : '766457', 0, 27)
      c.put('h', 0, 0, h + 0.54, w - 0.15, d + 0.22, 1.29, i % 2 ? '567070' : slate)
      c.box(-w * 0.21, 0, h + 1, w * 0.22, d * 0.68, 0.54, '92ad9e')
      c.rect(0, d * 0.5, 0.512, w * 0.53, 0.1, 1.029, iron)
      c.rect(0, d * 0.5 + 0.074, 1.17, w * 0.49, 0.09, 0.127, lamp, 0, 1)
    }
  }
  pipe(
    [
      [858, 831],
      [861, 833],
      [861, 844],
      [857, 849],
    ],
    2.6,
    0.21,
    'dd985a',
  )
  pipe(
    [
      [859, 856],
      [871, 856],
      [879, 852],
    ],
    2.87,
    0.32,
    '71968a',
  )
  pipe(
    [
      [852, 859],
      [852, 869],
      [849, 875],
    ],
    2.91,
    0.23,
    '7da694',
  )
  pipe(
    [
      [840, 834],
      [840, 856],
      [831, 856],
      [831, 863],
    ],
    2.86,
    0.18,
    'bb8355',
  )
  pipe(
    [
      [865, 879],
      [869, 879],
      [869, 898],
      [888, 898],
    ],
    1.58,
    0.13,
    'b2a582',
  )
  for (const s of [-1, 1]) {
    c.at(824, 852 + s * 2.1, 0, 1, 0.1)
    c.box(0, 0, 0.843, 3.42, 1.93, 1.69, '754c39')
    c.box(0, 0, 1.34, 3.45, 1.96, 0.44, lamp, 0, 1)
    c.box(0, 0, 1.724, 3.61, 2.19, 0.17, iron)
    for (let j = 0; j < 8; j++) c.rect(1.87 + j * 1.59, -s * 0.935, 0.49, 0.06, 0.061, 0.98, ivory)
    c.rod([1.87, -s * 0.935], [13.01, -s * 0.935], 0.94, 0.09, slate)
    c.at(876 + s * 3.72, 862, 0, 1, 0.1)
    c.cyl(0, 0, 4.4, 1.11, 8.8, '9d6651')
    for (let j = 0; j < 3; j++) c.cyl(0, 0, 8.63 - j * 1.13, 1.16, 0.43, ivory)
    c.ball(0, 0, 8.99, 0.28, 0.28, 0.26, 'ee5240', 1)
  }
  for (let j = 0; j < 3; j++) {
    let y = 858 + j * 21,
      x = 915
    while (x > 896 && !inside([x, y], coast)) x -= 0.25
    c.at(x, y, 0, 1, 0.1)
    c.box(3.7, 0, -0.016, 11, 4.71, 0.51, '845944')
    for (let k = 0; k < 3; k++) {
      c.box(3.72 + k * 1.22, 0.4, 0.56, 1.22, 2.52, 0.68, [wine, slate, '99896e'][k])
      for (const d of [-1, 1]) c.cyl(2.68 + 3 * k, d * 2.17, -0.114, 0.26, 1.16, iron)
    }
    c.cyl(0, 0, 1.62, 1.74, 3.41, gold)
    c.box(0, 0, 3.54, 2.41, 1.27, 1.65, slate)
    c.rod([-2, 0], [7.41, 0], 3.59, 0.44, gold, 6.8)
    c.rod([0, 0], [7.41, 0], 5.51, 0.071, iron, 6.8)
    c.rod([7.41, 0], [7.41, 0], 6.82, 0.068, iron, 2.88)
    c.ball(7.41, 0, 2.9, 0.34, 0.34, 0.41, gold)
  }
}
