import { Clay } from './clay.ts'
import { blocks, island } from './three-islands-layout.ts'

const stone = ['aa9480', 'b09a82', '938778', 'c1aa8c', 'a68b74']
const brick = ['8d594b', 'a56d58', '79554d', 'ad8068', '946452', 'b18a70']
const industrial = ['826457', '92796a', '79584e', 'a18870']
const ward = ['8b8478', '9a8d7d', 'a09683', '827c72']
const trim = 'c2aa8d'
const slate = '4c5860'
const iron = '49494a'

// District silhouettes are built at the base LOD, so the wider city reads as
// distinct neighborhoods even before the street-level details are revealed.
function buildOuter(c: Clay, b: (typeof blocks)[number], color: string, address: number) {
  const [w, d] = b.footprint
  const h = b.height
  const family = (address >>> 8) % 4
  const roof = ['577573', '775a51', '536675', 'a16d55'][family]
  const front = d * 0.49
  const type = (address >>> 16) % 7
  if (b.district === 'civic' && type < 3) {
    // A recessed library court with paired wings running down to the forecourt.
    const wing = h * 0.58
    c.rect(0, -0.27 * d, h * 0.395, w * 0.95, d * 0.4, h * 0.79, color, 0, 23)
    for (const side of [-1, 1]) {
      c.rect(side * 0.36 * w, 0.1 * d, wing / 2, w * 0.23, d * 0.71, wing, color, 0, 24)
      c.rect(side * 0.36 * w, 0.1 * d, wing, w * 0.26, d * 0.73, 0.14, roof)
      for (const dx of [-0.075, 0.075]) c.cyl((side * 0.36 + dx) * w, d * 0.46, wing / 2, 0.12, wing, trim)
    }
    c.rect(0, -0.27 * d, h * 0.8, w, d * 0.43, 0.17, trim)
    if (type === 0) c.ball(0, -d * 0.27, h * 0.8, w * 0.38, d * 0.38, h * 0.4, '50817a')
    else c.rect(0, -0.27 * d, h * 0.88, w * 0.6, d * 0.26, h * 0.16, roof, 0, 27)
    c.cyl(0, 0.19 * d, 0.23, Math.min(w, d) * 0.32, 0.16, trim)
    c.cyl(0, 0.19 * d, 0.33, Math.min(w, d) * 0.28, 0.06, '488585')
  } else if (b.district === 'civic') {
    const body = h * 0.68
    c.rect(0, 0, body / 2, w * 0.94, d * 0.88, body, color, 0, 23)
    c.box(0, 0, body, w, d * 0.94, 0.15, trim)
    if (family % 2 === 0) {
      c.cyl(0, 0, body + h * 0.13, Math.min(w, d) * 0.54, h * 0.26, color, 23)
      c.put('k', 0, 0, body + h * 0.34, Math.min(w, d) * 0.62, Math.min(w, d) * 0.62, h * 0.18, '66847b')
    } else {
      c.rect(0, -d * 0.05, body + h * 0.1, w * 0.45, d * 0.5, h * 0.2, color, 0, 23)
      c.put('h', 0, -d * 0.05, body + h * 0.27, w * 0.55, d * 0.6, h * 0.16, roof)
    }
    for (const side of [-1, 1]) {
      c.rect(side * w * 0.39, front, body * 0.52, w * 0.18, d * 0.16, body * 1.04, color, 0, 23)
      c.put('h', side * w * 0.39, front, body + h * 0.08, w * 0.23, d * 0.22, h * 0.16, roof)
    }
    c.box(0, front + 0.16, body * 0.65, w * 0.62, 0.35, 0.16, trim)
    for (const x of [-0.23, -0.08, 0.08, 0.23]) c.cyl(x * w, front + 0.18, body * 0.33, 0.13, body * 0.64, trim)
  } else if (b.district === 'commercial' && h > 8) {
    // Financial district skyline. Change the entire section of the building
    // above its podium, from curved corners to deeply recessed upper floors.
    const podium = Math.min(4.4, h * (.23 + .033 * family))
    const tall = h - podium
    const metal = ['526669', '7a6852', '5d7e79', '988364'][family]
    const masonry = ['bcab8e', '937565', '9f9485', '837b71', 'b5a792', '897a69', 'b99b79'][type]
    const warm = family < 2 ? 'cf9353' : '78a7a9'
    c.rect(0, 0, podium / 2, w * .98, d * .96, podium, masonry, 0, 23)
    c.rect(0, 0, podium, w, d, .2, trim)
    for (const side of [-1, 1]) {
      c.rect(side * w * .265, front, .57, w * .38, .09, .65, '433735')
      for (const i of [-1, 0, 1])
        c.rect(side * w * .265 + i * w * .115, front + .06, .59, w * .09, .06, .51, warm, 0, 18)
      c.rect(side * w * .267, front + .18, .99, w * .37, .37, .12, metal)
    }
    if (type === 0 || type === 3) {
      const diameter = Math.min(w, d) * .79
      c.cyl(0, 0, podium + tall * .4, diameter, tall * .8, color, 23)
      for (let i = 0; i < 10; i++) {
        const a = Math.PI * i / 5
        c.rect(Math.sin(a) * diameter * .5, Math.cos(a) * diameter * .5, podium + tall * .4,
          .11, .12, tall * .8, trim, -a, i % 3 === 0 ? 19 : 0)
      }
      for (let j = 0; j < 3; j++) {
        const radius = diameter * (.94 - j * .18)
        c.cyl(0, 0, podium + tall * (.82 + j * .059), radius, tall * .068, j === 1 ? metal : masonry, 23)
        c.cyl(0, 0, podium + tall * (.852 + j * .059), radius + .08, .1, trim)
      }
      if (type === 3) c.ball(0, 0, h, diameter * .52, diameter * .52, tall * .127, metal)
    } else {
      const taper = type === 4 || type === 6
      const face = d * .358
      const body = tall * (taper ? .65 : .82)
      const x = type === 1 ? -w * .087 : 0
      c.rect(x, 0, podium + body / 2, w * .72, face * 2, body, masonry, 0, type === 2 ? 25 : 23)
      for (const side of [-1, 1]) {
        c.rect(x + side * w * .365, 0, podium + body * .35, w * .13, d * .49, body * .7, color, 0, 23)
        for (const fx of [-.336, -.19, .19, .336]) {
          c.rect(x + w * fx, side * face, podium + body * .5, .127, .19, body, trim, 0, family === 1 ? 19 : 0)
          c.rect(x + w * fx, side * face, podium + body, .192, .24, .42, metal)
        }
        c.rect(x, side * (face + .03), podium + body - .16, w * .745, .18, .13, trim)
      }
      const top = podium + body, rise = h - top
      const layers = taper ? 4 : 2
      for (let j = 0; j < layers; j++) {
        const scale = .69 - j / layers * .42
        c.rect(x, 0, top + (j + .5) * rise / layers, w * scale, d * scale, rise / layers, j ? metal : color, 0, 23)
        c.rect(x, 0, top + (j + 1) * rise / layers, w * scale + .095, d * scale + .095, .094, trim)
      }
      if (type === 4 || type === 1) {
        c.cyl(x, 0, h + .28, w * .155, .57, warm, 18)
        c.put('k', x, 0, h + .96, w * .235, w * .235, .89, metal)
        c.cyl(x, 0, h + 1.48, .063, .83, trim)
      } else if (type === 2) {
        for (let j = 0; j < 5; j++) c.rect(x + w * (j - 2) * .06, 0, h + j * .115,
          w * .063, d * .345, .2 + j * .23, metal, 0, 25)
      }
    }
  } else if (b.district === 'commercial') {
    const wall = h * 0.82
    c.rect(0, 0, wall / 2, w * 0.95, d * 0.92, wall, color, 0, 24)
    c.box(0, 0, wall, w, d, 0.14, trim)
    if (family === 0) {
      c.cyl(-w * 0.33, front * 0.72, h * 0.48, Math.min(w, d) * 0.35, h * 0.96, color, 24)
      c.put('k', -w * 0.33, front * 0.72, h * 1.03, w * 0.4, w * 0.4, h * 0.2, roof)
    } else if (family === 1) {
      for (let step = 0; step < 3; step++) c.rect(0, front, wall + step * h * 0.07, w * (0.88 - step * 0.23), 0.24, h * 0.14, color)
    } else {
      c.put('r', 0, 0, wall + (h - wall) / 2, w * 0.97, d * 0.96, h - wall, roof)
      c.rect((family === 2 ? -1 : 1) * w * 0.24, front, h * 0.55, w * 0.3, d * 0.18, h * 0.62, color, 0, 24)
    }
    for (const side of [-1, 1]) {
      for (let pane = -1; pane <= 1; pane++)
        c.rect(side * w * 0.24 + pane * w * 0.124, front + 0.08, 0.48, w * 0.107, 0.08, 0.65,
          family === 1 ? '9fb9bd' : 'c69565', 0, +((address + pane) % 4 !== 0))
      c.box(side * w * 0.24, front + 0.18, 0.91, w * 0.42, 0.34, 0.12, family % 2 ? '8d4938' : '49766b')
    }
  } else if (b.district === 'residential' && type < 4) {
    // Narrow attached houses step independently down the slope.
    const count = w > 5 ? 3 : 2
    const bay = w * 0.95 / count
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * bay
      const top = h * (0.64 + ((address + i * 3) % 5) * 0.07)
      const y = (i % 2) * 0.08 * d
      const pigment = brick[(address + i) % brick.length]
      c.rect(x, y, top / 2, bay - 0.035, d * 0.73, top, pigment, 0, 24)
      c.rect(x, y, top, bay, d * 0.76, 0.12, trim)
      if ((type + i) % 3 === 0) {
        c.put('h', x, y, top + 0.28, bay, d * 0.76, 0.52, slate)
      } else {
        c.rect(x, y, top + 0.09, bay * 0.94, d * 0.68, 0.13, '594f4c')
        c.box(x + bay * 0.31, y - d * 0.16, top + 0.32, 0.22, 0.26, 0.61, pigment)
      }
      if (i === type % count) {
        c.cyl(x, y + d * 0.32, top * 0.39, bay * 0.58, top * 0.78, '897363', 24)
        c.put('k', x, y + d * 0.32, top * 0.84, bay * 0.66, bay * 0.66, top * 0.14, '447269')
      } else {
        c.rect(x, y + d * 0.37, 0.58, bay * 0.42, 0.15, 0.94, iron)
        c.rect(x, y + d * 0.4, 1.07, bay * 0.64, 0.29, 0.11, trim)
      }
    }
  } else if (b.district === 'residential') {
    const wall = h * 0.72
    c.rect(0, -d * 0.06, wall / 2, w * 0.87, d * 0.82, wall, color, 0, 24)
    c.put('r', 0, -d * 0.06, wall + h * 0.14, w * 0.95, d * 0.9, h * 0.28, roof)
    const side = family % 2 ? 1 : -1
    c.rect(side * w * 0.25, front * 0.75, wall * 0.43, w * 0.32, d * 0.35, wall * 0.86, color, 0, 24)
    c.put('h', side * w * 0.25, front * 0.75, wall * 0.94, w * 0.36, d * 0.38, h * 0.17, roof)
    c.box(-side * w * 0.19, front + 0.12, 0.48, w * 0.24, 0.22, 0.9, '554a40')
    c.put('r', -side * w * 0.19, front + 0.12, 1.02, w * 0.32, 0.43, 0.2, roof)
    for (const x of [-0.4, 0.4]) {
      c.cyl(x * w, front + 0.35, 0.14, 0.35, 0.28, '9b7960')
      c.ball(x * w, front + 0.35, 0.46, 0.42, 0.42, 0.52, '687b5b')
    }
  } else if (b.district === 'industrial' && type < 4) {
    // Riveted grain silos and roof monitors stand out against the sheds.
    const size = Math.min(w / 3, d / 2)
    for (let i = -1; i <= 1; i++) {
      const x = i * size
      const top = h * (0.87 + i * 0.09)
      c.cyl(x, -size * 0.42, top / 2, size * 0.92, top, i ? 'a08b76' : '857366')
      for (const z of [0.21, 0.75, 1]) c.cyl(x, -size * 0.42, top * z, size * 0.97, 0.075, iron)
      c.put('k', x, -size * 0.42, top + 0.17, size, size, 0.34, roof)
    }
    c.rect(0, d * 0.26, h * 0.24, w * 0.9, d * 0.36, h * 0.48, color, 0, 27)
    c.rect(0, d * 0.26, h * 0.49, w * 0.94, d * 0.38, 0.17, slate)
  } else if (b.district === 'industrial') {
    const wall = h * 0.7
    c.rect(0, 0, wall / 2, w * 0.95, d * 0.9, wall, color, 0, 27)
    c.put('r', 0, 0, wall + h * 0.15, w, d * 0.98, h * 0.3, roof)
    c.rect(w * 0.3, -d * 0.18, h * 0.38, w * 0.35, d * 0.47, h * 0.76, '79675b', 0, 27)
    c.cyl(-w * 0.28, -d * 0.18, h * 0.8, Math.min(w, d) * 0.15, h * 0.8, '72574a')
    c.cyl(-w * 0.28, -d * 0.18, h * 1.21, Math.min(w, d) * 0.19, 0.1, iron)
    c.box(0, front, 0.55, w * 0.36, 0.12, 1.1, iron)
  } else {
    const wall = h * 0.74
    c.rect(0, 0, wall / 2, w * 0.92, d * 0.88, wall, color, 0, 23)
    c.put('r', 0, 0, wall + h * 0.13, w, d * 0.97, h * 0.26, roof)
    c.rect((family % 2 ? 1 : -1) * w * 0.3, front * 0.7, h * 0.4, w * 0.28, d * 0.38, h * 0.8, color, 0, 23)
    c.put('h', (family % 2 ? 1 : -1) * w * 0.3, front * 0.7, h * 0.86, w * 0.34, d * 0.42, h * 0.18, roof)
    c.box(0, front, 0.45, w * 0.2, 0.12, 0.9, iron)
  }
}

// The window grids are shaded on the mass itself, keeping the many small lots
// inexpensive while the cornices and roofs give each district its silhouette.
export function buildBlocks(c: Clay) {
  blocks.forEach((b, i) => {
    const [w, d] = b.footprint
    const h = b.height
    c.baseHeight = island(b.island).elevation
    c.at(...b.center, b.yaw)
    const palette =
      b.style === 'deco' ? stone : b.style === 'brick' ? brick : b.style === 'works' ? industrial : ward
    const address = [...b.id].reduce((hash, ch) => Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261)
    const towerTint = (address >>> 17) % 8
    const color = b.district === 'core' && h > 8 && towerTint < 3
      ? ['829a91', 'c2aa7e', '747f84'][towerTint]
      : palette[address % palette.length]
    c.rect(0, 0, 0.016, w + 0.8, d + 1.6, 0.07, '978573')
    c.box(0, 0, 0.09, w, d, 0.18, '807668')

    if (b.district !== 'core') {
      buildOuter(c, b, color, address)
      c.at(...b.center, b.yaw, 1, 16.7)
      // Close-up entry stairs, brass handles and transoms stay inside the pavement.
      for (let step = 0; step < 3; step++)
        c.rect(0, d * 0.5 + 0.34 - step * 0.1, 0.1 + step * 0.06, w * 0.32, 0.14, 0.08, trim)
      c.rect(0, d * 0.5, 0.59, 0.39, 0.1, 0.75, iron)
      c.rect(0, d * 0.5 + 0.06, 0.89, 0.32, 0.03, 0.12, 'f6bd7b', 0, 1)
      for (const side of [-1, 1]) c.rect(side * 0.06, d * 0.5 + 0.06, 0.52, 0.025, 0.04, 0.15, 'c1945e')
      return
    }

    if (b.style === 'deco') {
      const towerFamily = (address >>> 12) % 6
      const shoulder = h * (b.plan === 'recessed' ? 0.48 : [0.55, 0.64, 0.72, 0.6, 0.76, 0.53][towerFamily])
      if (b.plan === 'courtyard') {
        // Two wings and a rear range leave an open court facing the street.
        for (const side of [-1, 1]) c.rect(side * w * 0.34, 0, shoulder / 2, w * 0.28, d * 0.96, shoulder, color, 0, 23)
        c.rect(0, -d * 0.3, shoulder / 2, w * 0.4, d * 0.36, shoulder, color, 0, 23)
      } else if (b.plan === 'recessed') {
        c.rect(0, -d * 0.1, shoulder / 2, w * 0.96, d * 0.76, shoulder, color, 0, 23)
      } else {
        c.rect(0, 0, shoulder / 2, w * 0.96, d * 0.96, shoulder, color, 0, 23)
      }
      c.box(0, 0, shoulder, w, d, 0.12, trim)
      const upper = h - shoulder
      const upperWidth = b.plan === 'attached' ? 0.9 : b.plan === 'corner' ? 0.7 : b.plan === 'courtyard' ? 0.58 : 0.78
      const towerX = b.plan === 'corner' ? -w * 0.12 : 0
      if (towerFamily === 0 || towerFamily === 3) {
        // A broad lower setback and a narrower shaft make a legible Deco profile.
        c.rect(towerX, 0, shoulder + upper * 0.23, w * upperWidth, d * 0.78, upper * 0.46, color, 0, 23)
        c.rect(towerX, 0, shoulder + upper * 0.73, w * upperWidth * 0.73, d * 0.62, upper * 0.54, color, 0, 23)
        c.rect(towerX, 0, shoulder + upper * 0.46, w * upperWidth * 1.02, d * 0.8, 0.13, trim)
      } else if (towerFamily === 2) {
        c.cyl(towerX, 0, shoulder + upper / 2, Math.min(w * upperWidth, d * 0.78), upper, color, 23)
        c.rect(towerX, 0, shoulder + upper * 0.48, w * upperWidth * 0.38, d * 0.8, upper * 0.96, color, 0, 23)
      } else {
        c.rect(towerX, 0, shoulder + upper / 2, w * upperWidth, d * 0.78, upper, b.roof === 'mansard' ? '647b7d' : color, 0, 23)
      }
      c.box(b.plan === 'corner' ? -w * 0.12 : 0, 0, h, w * upperWidth, d * 0.8, 0.13, trim)
      // Distinct crowns break up the skyline while staying within each lot.
      const crownX = b.plan === 'corner' ? -w * 0.12 : 0
      const crownW = w * upperWidth
      const crownD = d * 0.72
      const crownHeight = Math.min(h * 0.27, 3.3)
      const family = (address >>> 8) % 6
      if (family === 0) {
        for (let tier = 0; tier < 3; tier++) {
          const scale = 0.82 - tier * 0.19
          c.rect(crownX, 0, h + crownHeight * (tier + 0.5) / 3, crownW * scale, crownD * scale, crownHeight / 3, color, 0, 23)
          c.box(crownX, 0, h + crownHeight * (tier + 1) / 3, crownW * scale, crownD * scale, 0.08, trim)
        }
        c.cyl(crownX, 0, h + crownHeight + 0.35, 0.09, 0.7, trim)
      } else if (family === 1) {
        const diameter = Math.min(crownW, crownD) * 0.7
        c.cyl(crownX, 0, h + crownHeight * 0.25, diameter, crownHeight * 0.5, color, 23)
        c.put('k', crownX, 0, h + crownHeight * 0.78, diameter * 1.08, diameter * 1.08, crownHeight * 0.7, '54716e')
        c.cyl(crownX, 0, h + crownHeight * 1.18, 0.08, 0.5, trim)
      } else if (family === 2) {
        c.rect(crownX, 0, h + crownHeight * 0.3, crownW * 0.6, crownD * 0.62, crownHeight * 0.6, color, 0, 23)
        c.put('h', crownX, 0, h + crownHeight * 0.83, crownW * 0.64, crownD * 0.66, crownHeight * 0.5, '53616a')
        for (const side of [-1, 1]) {
          c.put('k', crownX + side * crownW * 0.36, crownD * 0.32, h + crownHeight * 0.35, crownW * 0.12, crownW * 0.12, crownHeight * 0.7, trim)
        }
      } else if (family === 3) {
        c.put('r', crownX, 0, h + crownHeight * 0.35, crownW * 0.91, crownD, crownHeight * 0.7, '56706c')
        c.rect(crownX, 0, h + crownHeight * 0.77, crownW * 0.3, crownD * 0.3, crownHeight * 0.2, color, 0, 23)
        c.put('h', crownX, 0, h + crownHeight, crownW * 0.34, crownD * 0.34, crownHeight * 0.27, '56706c')
      } else if (family === 4) {
        c.rect(crownX, 0, h + crownHeight * 0.22, crownW * 0.72, crownD * 0.72, crownHeight * 0.44, color, 0, 23)
        for (const side of [-1, 1]) for (const end of [-1, 1])
          c.box(crownX + side * crownW * 0.31, end * crownD * 0.31, h + crownHeight * 0.59, crownW * 0.13, crownD * 0.13, crownHeight * 0.36, trim)
      } else {
        c.put('r', crownX, 0, h + crownHeight * 0.35, crownW * 0.86, crownD * 0.9, crownHeight * 0.7, '705e59')
        c.box(crownX, 0, h + crownHeight * 0.74, crownW * 0.4, crownD * 0.35, 0.12, trim)
      }
      for (let bay = 0; bay < b.rhythm; bay++) {
        const x = ((bay + 0.5) / b.rhythm - 0.5) * w * 0.86
        c.box(x, d * 0.485, shoulder * 0.5, 0.09, 0.09, shoulder, trim)
      }
      // Strong vertical piers and contrasting spandrels remain visible in the skyline.
      if (towerFamily !== 2) {
        for (const side of [-1, 1]) {
          const x = towerX + side * w * upperWidth * 0.3
          c.rect(x, d * 0.395, shoulder + upper * 0.47, Math.max(0.12, w * 0.055), 0.1, upper * 0.9, towerFamily === 4 ? 'b99264' : trim)
        }
      }
      if (family === 0 || family === 4) {
        // A restrained gold lantern catches the light on selected crowns.
        c.rect(crownX, crownD * 0.32, h + crownHeight * 0.26, crownW * 0.34, 0.1, crownHeight * 0.38, 'c39a5f')
        for (const side of [-1, 1]) c.rect(crownX + side * crownW * 0.2, crownD * 0.33, h + crownHeight * 0.27, 0.08, 0.1, crownHeight * 0.5, 'dfba78')
      }
      if (towerFamily === 1 || towerFamily === 4) {
        const spearX = crownX + (towerFamily === 1 ? 0 : crownW * 0.22)
        c.rect(spearX, 0, h + crownHeight * 0.7, crownW * 0.2, crownD * 0.24, crownHeight * 1.4, towerFamily === 1 ? '638c83' : 'bd995f')
        c.put('k', spearX, 0, h + crownHeight * 1.52, crownW * 0.25, crownD * 0.28, crownHeight * 0.42, towerFamily === 1 ? '61978b' : 'dab476')
        c.cyl(spearX, 0, h + crownHeight * 1.84, 0.055, crownHeight * 0.45, 'd8b36d')
        for (const side of [-1, 1]) c.rect(spearX + side * crownW * 0.065, crownD * 0.13, h + crownHeight * 0.72, 0.055, 0.04, crownHeight, 'f5c77e', 0, 1)
      }
    } else if (b.style === 'brick') {
      if (b.center[0] < 480 && b.center[1] > 615) {
        // Slate and copper bays break up the old riverside terraces.
        const side = address % 2 ? 1 : -1
        if (address % 3 === 0) {
          const radius = Math.min(w, d) * 0.35
          c.cyl(side * w * 0.29, d * 0.39, h * 0.51, radius, h * 1.02, color, 24)
          c.put('k', side * w * 0.29, d * 0.39, h * 1.16, radius * 1.23, radius * 1.23, h * 0.29, '4e746d')
          c.cyl(side * w * 0.29, d * 0.39, h * 1.33, 0.042, 0.42, trim)
        } else if (address % 3 === 1) {
          for (let tier = 0; tier < 4; tier++)
            c.rect(0, d * 0.45, h - 0.25 + tier * 0.23, w * (0.9 - tier * 0.18), 0.26, 0.26, color)
        }
      }
      if (b.street === 'brick-487-624.65') {
        const face = d / 2
        for (let j = 0; j < 9; j++) {
          const x = (j - 4) * w / 10
          c.rect(x, face + 0.2, 0.94, w / 10, 0.42, 0.12, j % 2 ? 'e9bf89' : b.order % 2 ? '914130' : '38635e')
        }
        for (const side of [-1, 1]) {
          c.box(side * w * 0.24, face + 0.04, 0.48, w * 0.34, 0.09, 0.64, 'e8ac58', 0, +(b.order !== 2))
          c.rect(side * w * 0.24, face + 0.1, 0.48, 0.035, 0.035, 0.69, iron)
          c.rect(side * w * 0.24, face + 0.1, 0.65, w * 0.34, 0.035, 0.038, iron)
          c.box(side * w * 0.46, face + 0.05, h * 0.43, 0.1, 0.16, h * 0.87, trim)
        }
        if (b.order === 1) {
          for (let k = 0; k < 3; k++) c.rect(0, face, h + 0.14 + k * 0.28, w * (0.8 - k * 0.24), 0.22, 0.28, color)
          for (let k = 0; k < 9; k++) c.rect(0, face + 0.19, 1.18 + k * 0.14, 0.44, 0.25, 0.045, iron)
          c.rect(0, face + 0.21, 2.4, w * 0.82, 0.52, 0.065, iron)
        }
        if (b.order === 3) {
          c.box(0, face, 1.88, w * 0.58, 0.63, 1.52, '64756b')
          for (const z of [1.6, 2.24]) c.rect(0, face + 0.32, z, w * 0.44, 0.04, 0.45, 'df9953', 0, 1)
          for (const dx of [-0.12, 0.12]) c.rect(dx * w, face + 0.36, 1.92, 0.05, 0.05, 1.26, iron)
          c.put('h', 0, face, 2.84, w * 0.7, 0.88, 0.48, slate)
        }
        c.cyl(-w * 0.4, face + 0.66, 0.58, 0.032, 1.16, iron)
        c.ball(-w * 0.4, face + 0.66, 1.2, 0.17, 0.17, 0.26, 'ffba67', 1)
        // Framed shop glazing and irregular upper-storey ironwork give each
        // terrace its own depth even from the park across the street.
        for (const side of [-1, 1]) {
          const x = side * w * 0.24
          c.rect(x, face + 0.13, 0.48, w * 0.3, 0.06, 0.67, 'e7a85d', 0, 1)
          for (const bar of [-1, 0, 1]) c.rect(x + bar * w * 0.085, face + 0.18, 0.48, 0.035, 0.04, 0.69, '544a3d')
          c.rect(x, face + 0.18, 0.69, w * 0.3, 0.04, 0.035, '544a3d')
          c.rect(x, face + 0.18, 0.14, w * 0.32, 0.1, 0.12, '6c493b')
        }
        const escapeX = (b.order % 2 ? 1 : -1) * w * 0.31
        for (let floor = 0; floor < 3; floor++) {
          const z = 1.4 + floor * 0.62
          c.rect(escapeX, face + 0.27, z, w * 0.28, 0.43, 0.045, iron)
          c.rect(escapeX, face + 0.47, z + 0.22, w * 0.28, 0.035, 0.035, iron)
          for (const rail of [-1, 0, 1]) c.rect(escapeX + rail * w * 0.12, face + 0.47, z + 0.11, 0.025, 0.025, 0.22, iron)
        }
        if (b.order % 2 === 0) {
          c.cyl(w * 0.23, -d * 0.12, h + 0.43, 0.48, 0.72, '705345')
          c.put('k', w * 0.23, -d * 0.12, h + 0.85, 0.54, 0.54, 0.22, slate)
          for (const side of [-1, 1]) c.rect(w * 0.23 + side * 0.18, -d * 0.12, h + 0.08, 0.045, 0.045, 0.5, iron)
        }
      }
      const wall = h * 0.88
      c.rect(0, 0, wall / 2, w * 0.96, d * 0.96, wall, color, 0, 24)
      c.box(0, 0, wall, w, d, 0.12, trim)
      const brickRoof = (address >>> 13) % 5
      const pitchedRoof = (b.roof === 'mansard' || b.roof === 'pitched') && brickRoof < 2 && h < 8
      if (pitchedRoof) {
        c.put('r', 0, 0, wall + (h - wall) / 2, w * 0.97, d * 0.97, h - wall, brickRoof ? '655e59' : slate)
      } else {
        // Carry the attic up to the flat roof, including on the tallest rows.
        c.rect(0, 0, (h + wall) / 2, w * .92, d * .92, h - wall, color, 0, 24)
        c.box(0, 0, h - 0.07, w * 0.96, d * 0.96, 0.14, slate)
        c.box(w * 0.27, -d * 0.2, h + 0.17, 0.28, 0.3, 0.46, color)
        c.box(w * 0.27, -d * 0.2, h + 0.4, 0.36, 0.38, 0.08, trim)
        if (brickRoof === 2 || brickRoof === 3) {
          for (let tier = 0; tier < 3; tier++)
            c.rect(0, d * 0.43, h + tier * 0.16, w * (0.82 - tier * 0.2), 0.19, 0.2, color)
        } else if (brickRoof === 4) {
          c.cyl(-w * 0.29, d * 0.32, h - 0.3, Math.min(w, d) * 0.32, 1.05, color, 24)
          c.put('k', -w * 0.29, d * 0.32, h + 0.36, w * 0.34, w * 0.34, 0.45, '50736d')
        }
        if (h >= 8) {
          const accent = towerTint % 2 ? 'b69a70' : '67847e'
          for (let tier = 0; tier < 3; tier++) {
            const scale = 0.75 - tier * 0.2
            c.rect(0, 0, h + 0.2 + tier * 0.34, w * scale, d * scale, 0.38, accent, 0, 23)
          }
          for (const side of [-1, 1]) c.rect(side * w * 0.2, d * 0.485, h * 0.54, 0.09, 0.08, h * 0.84, 'c4ad85')
          if (towerTint < 2) c.cyl(0, 0, h + 1.65, 0.055, 1.15, 'd6ae70')
        }
      }
      if (b.roof === 'gable') {
        c.box(0, -d * 0.36, h + 0.27, w * 0.48, 0.2, 0.54, color)
        c.box(0, -d * 0.36, h + 0.56, w * 0.32, 0.24, 0.1, trim)
      }
      if (b.roof === 'mechanical') {
        c.cyl(-w * 0.22, -d * 0.12, h + 0.42, 0.3, 0.75, '715343')
        for (const side of [-1, 1]) c.box(-w * 0.22 + side * 0.2, -d * 0.12, h + 0.12, 0.05, 0.05, 0.3, iron)
      }
      // Set dormers into the existing slope. Each address has one roof.
      if (pitchedRoof) {
        for (const side of [-1, 1]) {
          const x = side * w * 0.22
          c.box(x, d * 0.34, wall + 0.12, w * 0.19, d * 0.22, 0.31, color)
          c.rect(x, d * 0.455, wall + 0.13, w * 0.12, 0.03, 0.18, 'e8ad64', 0, +(side > 0))
          c.put('h', x, d * 0.34, wall + 0.33, w * 0.23, d * 0.26, 0.15, slate)
        }
      }
      c.box(0, d * 0.49, 0.34, Math.min(0.42, w * 0.25), 0.09, 0.64, iron)
      if (i % 2 === 0) c.box(0, d * 0.5, 0.78, w * 0.8, 0.18, 0.08, trim)
    } else if (b.style === 'works') {
      const wall = h * 0.77
      c.rect(0, 0, wall / 2, w * 0.97, d * 0.97, wall, color, 0, 27)
      c.box(0, 0, wall, w, d, 0.1, 'a69782')
      c.put('r', 0, 0, wall + (h - wall) / 2, w * 0.98, d * 0.98, h - wall, slate)
      for (const x of [-0.33, 0.33]) c.box(x * w, d * 0.49, wall * 0.5, 0.13, 0.1, wall, 'b19a81')
      c.box(0, d * 0.495, 0.55, Math.min(w * 0.38, 1.2), 0.1, 1.1, iron)
      if (i % 2 === 0) {
        c.cyl(-w * 0.3, -d * 0.2, h + 0.38, 0.36, 0.85, '6d625b')
        c.cyl(-w * 0.3, -d * 0.2, h + 0.82, 0.45, 0.08, iron)
      }
    } else {
      const wall = h * 0.76
      c.rect(0, 0, wall / 2, w * 0.96, d * 0.96, wall, color, 0, 23)
      c.box(0, 0, wall, w, d, 0.12, trim)
      c.put('r', 0, 0, wall + (h - wall) / 2, w * 0.98, d * 0.98, h - wall, slate)
      for (const side of [-1, 1]) c.box(side * w * 0.38, d * 0.49, wall * 0.5, 0.15, 0.1, wall, trim)
      c.box(0, d * 0.49, 0.38, 0.5, 0.09, 0.75, iron)
      c.box(0, d * 0.5, 0.82, 0.75, 0.2, 0.1, trim)
    }

    // Shopfronts and their projecting cornices give the street a continuous base.
    if (b.style === 'brick' || b.style === 'deco') {
      const front = d * 0.5
      for (const side of [-1, 1]) {
        c.rect(side * w * 0.27, front + 0.06, 0.48, w * 0.32, 0.07, 0.68, '4b4c48')
        c.rect(side * w * 0.27, front + 0.1, 0.48, w * 0.25, 0.035, 0.52, 'bc956b', 0, 1)
      }
      c.box(0, front + 0.12, 0.91, w * 0.93, 0.3, 0.12, trim)
      if (i % 3 === 0) c.box(0, front + 0.2, 0.82, w * 0.8, 0.45, 0.09, '855345')
    }

    // Raised parapets and occasional finials remain visible at a distance.
    if (b.roof === 'parapet') {
      const roofWidth = b.style === 'deco'
        ? w * (b.plan === 'attached' ? 0.9 : b.plan === 'corner' ? 0.7 : b.plan === 'courtyard' ? 0.58 : 0.78)
        : w * 0.94
      const offset = b.style === 'deco' && b.plan === 'corner' ? -w * 0.12 : 0
      for (const side of [-1, 1])
        c.box(offset + side * roofWidth * 0.46, 0, h + 0.12, 0.1, d * 0.66, 0.24, trim)
      if (b.style === 'deco' && b.rhythm >= 4) c.cyl(offset, 0, h + 0.5, 0.07, 1, trim)
    }

    // Fine entrance and facade trim appears at street scale. The mass and
    // complete roofline above remain present at every zoom level.
    c.at(...b.center, b.yaw, 1, 16.7)
    const facade = d * 0.49
    if (b.style === 'brick') {
      // Bay projections, stone lintels and small iron balconies are close-up detail.
      const bayX = (i % 2 ? 1 : -1) * w * 0.24
      c.box(bayX, facade + 0.1, h * 0.52, w * 0.27, 0.2, h * 0.5, color, 0, 24)
      for (let floor = 1; floor <= 3; floor++) {
        const z = h * (0.28 + floor * 0.14)
        c.box(bayX, facade + 0.22, z, w * 0.29, 0.08, 0.07, trim)
      }
      for (let step = 0; step < 3; step++)
        c.box(-w * 0.18, facade + 0.16 + step * 0.1, 0.12 - step * 0.035, w * 0.24, 0.14, 0.08, trim)
      if (i % 3 === 0) {
        for (let floor = 1; floor <= 3; floor++) {
          const z = h * (0.25 + floor * 0.16)
          c.box(w * 0.22, facade + 0.2, z, w * 0.32, 0.28, 0.045, iron)
          c.box(w * 0.22, facade + 0.33, z + 0.22, w * 0.32, 0.035, 0.035, iron)
          for (const side of [-1, 1]) c.box(w * (0.22 + side * 0.15), facade + 0.33, z + 0.11, 0.025, 0.025, 0.22, iron)
        }
      }
    }
    const doorway = Math.min(w * 0.24, 0.7)
    c.box(0, facade + 0.06, 0.46, doorway, 0.12, 0.92, iron)
    c.box(0, facade + 0.1, 0.96, doorway + 0.22, 0.18, 0.1, trim)
    for (let bay = 0; bay < b.rhythm; bay++) {
      const x = ((bay + 0.5) / b.rhythm - 0.5) * w * 0.84
      c.box(x, facade + 0.035, h * 0.44, 0.055, 0.07, h * 0.68, trim)
    }
  })
  c.baseHeight = 0
  c.at()
}
