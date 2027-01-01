import { CanvasTexture } from 'three'
import type { Clay } from './clay.ts'
import { island, threeIslandsLayout as layout, type IslandBuilding } from './three-islands-layout.ts'

const enamel = {
  bronze: ['342929', 'efb762', 'fff0b8', 'Georgia, serif'],
  civic: ['222f3a', 'ba9970', 'fff0ce', 'Georgia, serif'],
  theatre: ['501d21', 'ffbb4e', 'ffe89e', 'Georgia, serif'],
  shop: ['244243', 'afbf99', 'ffefc7', 'Georgia, serif'],
  lodge: ['422f2a', 'b49363', 'ffdfa2', 'Georgia, serif'],
  transit: ['152f3c', 'd89f58', 'ffdf90', 'Arial, sans-serif'],
  works: ['832f23', 'e9b587', 'fff3da', 'Arial, sans-serif'],
  modern: ['153742', '80bfc5', 'd4f6fb', 'Arial, sans-serif'],
  park: ['173b31', 'b6a470', 'fcf1c6', 'Georgia, serif']
}
type Finish = keyof typeof enamel
export type LandmarkSign = {
  id: string
  text: string
  x: number
  y: number
  z: number
  floor: number
  width: number
  height: number
  yaw: number
  finish: Finish
  free?: boolean
  construction?: {center:[number,number];band:number}
}

// Offsets are measured from each model's origin in its local +Y direction.
// A shop fascia, a marquee and a carved entablature sit at different depths.
const fronts: Record<string, [number, number, number, number, Finish]> = {
  wayne: [3.655, 1.68, 4.2, .58, 'bronze'],
  station: [3.99, 3.085, 4.25, .51, 'transit'],
  monarch: [4.09, 1.60, 4.13, .47, 'theatre'],
  gcpd: [2.57, .85, 3.1, .47, 'civic'],
  gazette: [2.49, 1.47, 3.75, .52, 'bronze'],
  stagg: [2.49, 1.18, 3.94, .51, 'modern'],
  gothcorp: [2.38, 1.18, 3.7, .6, 'modern'],
  church: [3.32, 1.04, 2.57, .35, 'lodge'],
  hall: [2.37, 1.23, 2.8, .4, 'civic'],
  arkham: [2.63, 1.74, 3.32, .43, 'lodge'],
  glass: [1.89, 1.34, 4.45, .59, 'park'],
  stadium: [6.62, 1.59, 6.24, .75, 'transit'],
  arena: [5.98, 2.19, 6.6, .81, 'bronze'],
  clock: [2.46, 1.64, 3.25, .48, 'lodge'],
  'wonder-spire': [3.25, 2.5, 3.52, .51, 'bronze'],
  'park-cafe': [1.42, .85, 2.04, .32, 'park'],
  'quay-cafe': [1.58, .84, 2.16, .33, 'shop'],
  'diamond-hotel': [2.56, 1.22, 3.47, .46, 'bronze'],
  'midtown-library': [2.25, 1.14, 3.65, .49, 'civic']
}

function buildingSign(b: IslandBuilding): LandmarkSign {
  const [w, d] = b.footprint
  const factory = ['ace', 'mill', 'power', 'harbor-shed', 'armory'].includes(b.id)
  const shop = b.height < 4.4 || w < 4.5 || b.id === 'transit-office'
  const finish: Finish = factory ? 'works' : shop ? (b.island === 'old-gotham' ? 'lodge' : 'shop') :
    ['iceberg', 'royal', 'shreck', 'opera', 'exchange', 'commerce'].includes(b.id) ? 'bronze' :
    ['mercy', 'elliot', 'panessa'].includes(b.id) ? 'modern' : 'civic'
  const width = shop ? w * .87 : Math.min(w * .66, 6.7)
  const [out, z, widthOnWall, height, material] = fronts[b.id] ?? [
    shop ? d / 2 + .42 : d * .48,
    shop ? .88 : Math.max(1.27, Math.min(2.82, b.height * .304)),
    width, Math.min(.82, Math.max(.30, width * (b.name.length > 18 ? .165 : .128))), finish
  ]
  const floor = island(b.island).elevation
  return {
    id: b.id, text: b.name, x: b.center[0] - Math.sin(b.yaw) * out,
    y: b.center[1] + Math.cos(b.yaw) * out, z: floor + z, floor,
    width: widthOnWall, height, yaw: b.yaw, finish: material
  }
}

export const landmarkSigns: LandmarkSign[] = [
  ...layout.buildings.map(buildingSign),
  ...layout.waterfront.map((s): LandmarkSign => ({
    id: s.id, text: s.name, x: s.entrance[0], y: s.entrance[1], z: s.floor + s.fascia[2],
    floor: s.floor, width: s.fascia[0], height: s.fascia[1], yaw: s.yaw,
    finish: s.id === 'tricorner-dock' || s.id === 'ironworks' ? 'works' : s.id === 'quay-market' ? 'shop' : 'transit'
  })),
  ...([
    ['park', 'Robinson Park', 491.16, 635.33, .48, 1.94, .32, 0, 'park'],
    ['alley', 'Crime Alley', 502.47, 638.85, .48, 1.43, .27, Math.PI, 'lodge'],
    ['cemetery', 'Arkham Cemetery', 557, 592.26, 2.35, 2.13, .33, 0, 'park'],
    ['arkham-landing', 'Arkham Landing', 555.35, 593.7, 2.35, 1.93, .32, 0, 'transit'],
    ['ferry', 'Arkham Ferry', 530.76, 626.58, .48, 1.62, .27, Math.PI, 'transit'],
    ['copper', 'Copper Line', 501.04, 591.54, .98, 1.96, .30, 0, 'transit']
  ] as const).map(([id, text, x, y, floor, width, height, yaw, finish]) => ({
    id, text, x, y, floor, width, height, yaw, finish, free: true, z: floor + .76
  }))
]
export const signFor = (id: string) => landmarkSigns.find(s => s.id === id)

// Fit signage on both phones and wide screens without losing the street below it.
export function entrancePose(s: LandmarkSign, w: number, h: number): [number, number, number, number, number] {
  const span = Math.max(2.59, s.width * h / (w * (w < h ? .77 : .54)), (s.z - s.floor) * 1.77)
  return [s.x, s.y, 13 + Math.log2(660 / span), -s.yaw + .041, 64]
}

function paint(g: CanvasRenderingContext2D, s: LandmarkSign, cell: number) {
  const [back, edge, ink, family] = enamel[s.finish]
  g.save()
  g.translate(cell % 4 * 512, Math.floor(cell / 4) * 104)
  g.fillStyle = '#' + back
  g.fillRect(0, 0, 512, 104)
  g.strokeStyle = '#' + edge
  g.lineWidth = 1.9
  g.strokeRect(12, 8, 488, 88)
  g.lineWidth = 1.1
  g.strokeRect(16, 12, 480, 80)
  for (const x of [26, 486]) {
    g.fillStyle = '#' + edge
    g.beginPath()
    g.moveTo(x, 36)
    g.lineTo(x + 4.5, 52)
    g.lineTo(x, 68)
    g.lineTo(x - 4.5, 52)
    g.fill()
  }
  const words = s.text.toUpperCase().split(' ')
  const split = s.text.length > 17 && s.width / s.height < 7.1
  let lines = [words.join(' ')]
  if (split) {
    let cut = 1, best = Infinity
    for (let i = 1; i < words.length; i++) {
      const size = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length)
      if (size < best) { best = size; cut = i }
    }
    lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
  }
  g.font = 'bold ' + (split ? 40 : 76) + 'px ' + family
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.letterSpacing = split ? '1px' : '3px'
  for (let i = 0; i < lines.length; i++) {
    const y = split ? 35 + 36 * i : 55
    g.fillStyle = '#' + ink
    g.fillText(lines[i], 256, y, 438)
  }
  g.restore()
}

export function installLandmarkSigns(c: Clay, signs: LandmarkSign[] = landmarkSigns) {
  if (signs.length > 96) throw new RangeError('Landmark lettering atlas full')
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  if (canvas) { canvas.width = 2048; canvas.height = 2496 }
  const g = canvas?.getContext('2d')
  for (const [index, s] of signs.entries()) {
    if (g) paint(g, s, index)
    c.construction=s.construction
    c.baseHeight = s.floor
    c.at(s.x, s.y, s.yaw)
    const [back, edge] = enamel[s.finish], z = s.z - s.floor
    const depth = s.free ? .1 : Math.min(.42, s.width * .15)
    c.rect(0, -depth * .5, z, s.width + .044, depth, s.height + .038, back)
    for (const side of [-1, 1]) {
      c.rect(0, -.021, z + side * (s.height / 2 + .012), s.width + .076, .076, .022, edge)
      if (s.free) {
        const x = side * (s.width / 2 - .08)
        c.cyl(x, -.08, z / 2, .063, z + s.height + .12, '3d4140')
        c.ball(x, -.08, z + s.height / 2 + .09, .097, .097, .118, edge)
      }
    }
    c.put('sign', 0, .008, z, s.width, 1, s.height, 'ffffff', 0, 16, index)
  }
  c.construction=undefined
  if (canvas && g) {
    const texture = new CanvasTexture(canvas)
    texture.flipY = false
    texture.anisotropy = 4
    c.mat.uniforms.lettering.value = texture
  }
  c.baseHeight = 0
  c.at()
}
