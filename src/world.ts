import { discover } from './discoveries.ts'
import { clueDressing } from './clues.ts'
import { type Sighting, sightingProps } from './sightings.ts'
import { weatherLife } from './weather-life.ts'
import { districtDressing, districtLife } from './district-routines.ts'
import type { CityEvent } from './city-history.ts'
import { bankScene } from './incident-scenes.ts'
import { buildGotham } from './gotham-city.ts'
import { railways } from './gotham-transit.ts'
import { circulation } from './gotham-mobility.ts'
import { cityLife } from './city-life.ts'
import { parkRowLife, stationPigeons } from './routines.ts'
import { waterfrontLife } from './waterfront-life.ts'
import { buildIslands, islandTransit } from './islands.ts'
import { compactPoint, compactPose } from './rebuilt-grid.ts'
import type { Incident } from './patrol.ts'
import { responsePosition } from './transit.ts'
import * as T from 'three'
import { amusementPier, chemicalPort } from './workingwaterfront.ts'
import { sculpt, parkRow, onCampus, ferryLevel, atSite } from './scale.ts'
import {
  oldBluffs,
  modernGround,
  woodlands,
  robinsonPark,
  blackgateIsland,
  harborWorks,
  harborEdges,
  estates,
} from './landscape.ts'
import { plazas, rowMarket, rebuiltStreetSets, rebuiltAtmosphere } from './streetlife.ts'
import { buildDistricts, wallPath } from './districts.ts'
import type { Fabric } from './fabric.ts'
import { centralTrainShed, monarchBlock } from './midtown.ts'
import { gardenGlasshouse, icePavilion } from './diorama.ts'
import { Streets, streetCorner, ridge } from './neighborhood.ts'
import { editionGround, editionLandmark, palette, sign } from './editions.ts'
import { trip, railService, railHeights, connect, laneHeight, trainScale, type Lane } from './transit.ts'
import { U, Clay, pi, tau, sin, cos, type P, dist, rng, ease, clamp } from './clay.ts'
import {
  brick,
  slate,
  iron,
  lamp,
  ivory,
  gold,
  coal,
  mint,
  wine,
  tree,
  building,
  track,
  train,
  copper,
  carPitch,
  compactRailRoute,
  Route,
  lights,
} from './models.ts'
import {
  type Id,
  wild,
  old,
  isolated,
  rail,
  outline,
  inside,
  park,
  pond,
  crossings,
  channels,
  type Crossing,
} from './data.ts'
import { places } from './places.ts'
import { batcave, casino, landmark, crane, jib, wheel } from './landmarks.ts'
const jade = new Route([
  [302, 625],
  [372, 649],
  [448, 644],
  [534, 633],
  [614, 640],
  [674, 642],
  [739, 610],
  [738, 506],
  [697, 420],
  [695, 349],
  [718, 309],
  [671, 261],
  [613, 293],
  [601, 387],
  [558, 440],
  [466, 430],
  [375, 443],
  [295, 506],
  [276, 572],
  [302, 625],
])
const metro = new Route([
  [232, 532],
  [285, 530],
  [360, 523],
  [425, 466],
  [518, 462],
  [577, 498],
  [610, 535],
  [528, 583],
  [412, 574],
  [311, 602],
  [224, 601],
  [170, 557],
  [187, 524],
  [232, 532],
])
const steam = new Route(channels)
const harbor = new Route([
  [215, 1012],
  [180, 935],
  [179, 815],
  [185, 753],
  ...channels.slice(1, -1).reverse(),
  [818, 738],
  [825, 621],
  [832, 445],
  [801, 331],
  [850, 438],
  [873, 681],
  [864, 933],
  [774, 1020],
  [590, 1150],
  [409, 1156],
  [205, 1111],
  [215, 1012],
])
const ferryStops = [0, 652, 1384, harbor.length]
const ferryLegs = ferryStops
  .slice(1)
  .map((to, k) => ({ from: ferryStops[k], to, duration: (to - ferryStops[k]) / 23, wait: 2.4 }))
const canyon = new Route([
  [692, 731],
  [660, 724],
  [626, 722],
  [604, 733],
  [564, 723],
  [531, 735],
  [558, 752],
  [606, 759],
  [679, 758],
  [728, 744],
  [692, 731],
])
const tidal = new Route([
  [579, 708],
  [572, 703],
  [566, 706.8],
  [562, 706.1],
  [556, 704.1],
  [551, 707],
  [564, 713],
  [573, 712],
  [579, 708],
])
export type Moving = { id: string; name: string; x: number; y: number; h: number }
const street = 'ce9b72'
export function leaf(t: number) {
  return ease(((t % 26) - 7) / 3) * ease((18 - (t % 26)) / 3)
}
function crossing(c: Clay, [a, b, kind]: Crossing, broken = false, work = false) {
  const d = dist(a, b) / sculpt,
    u = Math.atan2(b[1] - a[1], b[0] - a[0])
  c.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, sculpt)
  let gap = broken || work || kind === 'lift' ? 24 : 0
  for (let s of [-1, 1]) {
    let x = s * d * 0.25
    if (kind === 'suspension' && !work && a[0] > 500) {
      c.box(s * d * 0.153, 0, 13, d * 0.31 + 1, 13, 3, iron)
      c.box(s * d * 0.153, 0, 14.6, d * 0.31 + 1, 10, 0.42, street)
      for (let j = -2; j <= 2; j++)
        c.rod(
          [s * d * 0.304, j * 2.43],
          [s * d * 0.5, j * 2.43],
          13.6,
          3,
          j === 2 || j === -2 ? ivory : street,
          1,
        )
    } else {
      const ramp = 12 / sculpt,
        flat = d * 0.5 - ramp
      c.box(s * (flat + gap) * 0.5, 0, 2.5, flat - gap + 0.85, 12, 3, slate)
      c.box(s * (flat + gap) * 0.5, 0, 4.1, flat - gap + 0.8, 10, 0.4, street)
      for (let j = 0; j < 14; j++) {
        const d0 = flat + ((j + 0.5) * ramp) / 14,
          h = 4.3 - (3.99 * (j + 0.5)) / 14
        c.rect(s * d0, 0, h - 1.63, ramp / 14 + 0.15, 12, 2.84, slate)
        c.rect(s * d0, 0, h - 0.19, ramp / 14 + 0.11, 10, 0.4, street)
      }
      for (let j of [-1, 1]) c.rod([s * flat, j * 5.2], [s * d * 0.5, j * 5.2], 4.83, 0.51, ivory, 0.65)
    }
    c.box(x, 0, 0, 7, 16, 10, ivory)
    if (broken) {
      for (let j = -2; j <= 2; j++) c.box(22 * s, j * 2, 5.6, 2, 2, 3, j % 2 ? wine : ivory)
      continue
    }
    for (let y of [-6, 6]) {
      if (kind === 'suspension' && !work) {
        c.box(x, y, 20, 4, 4, 62, ivory)
        c.box(x, y, 51, 5, 5, 3, gold)
        c.ball(x, y, 54, 2, 2, 2, lamp, 1)
        c.box(x, 0, 32, 4, 14, 4, ivory)
        for (let j = 0; j < 16; j++) {
          let X = (s * d * j) / 32,
            Y = (s * d * (j + 1)) / 32
          const rise = (k: number) => (k < 8 ? 17 + 34 * (k / 8) ** 2 : 6 + 45 * ((16 - k) / 8) ** 2)
          c.rod([X, y], [Y, y], rise(j), 1.05, ivory, rise(j + 1))
          c.rod([X, y], [X, y], a[0] > 500 ? Math.min(14, (16 - j) * 2.55) : 4, 0.42, ivory, rise(j))
        }
      } else if (kind === 'arch' && s === 1) {
        for (let k = 0; k < 3; k++)
          for (let j = 0; j < 8; j++) {
            let X = ((k - 1) * d) / 3
            c.rod(
              [X + (cos((pi * j) / 8) * d) / 6, y],
              [X + (cos((pi * (j + 1)) / 8) * d) / 6, y],
              -5 + 7 * sin((pi * j) / 8),
              2.8,
              ivory,
              -5 + 7 * sin((pi * (j + 1)) / 8),
            )
          }
      } else if (kind === 'iron' || work)
        for (let j = 0; j < 8; j++) {
          let x = s * (gap + (j * (d / 2 - gap)) / 8)
          c.rod([x, y], [x + (s * (d / 2 - gap)) / 8, y], 4 + (j % 2) * 7, 1.15, brick, 11 - (j % 2) * 7)
        }
    }
  }
}
// crossing() leaves the origin on the centreline of the deck.
function bridgeTrim(c: Clay, [a, b]: Crossing, pioneers: boolean) {
  const d = dist(a, b) / sculpt
  for (const side of [-1, 1]) {
    if (pioneers) {
      const x = (side * d) / 4
      for (const j of [-1, 1]) {
        const y = j * 7.5
        c.box(x, y, 25, 9, 5.8, 58, '9f8974')
        for (const z of [9, 20, 31, 42]) {
          c.rect(x, y, z, 9.12, 5.94, .46, '827267')
          c.rect(x, y + j * 2.96, z + 5.5, 2.46, .42, 6.2, '625a55')
        }
        for (const z of [14, 33, 49, 54]) c.box(x, y, z, 10, 6.7, 1.5, ivory)
        c.put('h', x, y, 58, 10, 7, 7, '47776f')
        c.ball(x, y, 62, 1.2, 1.2, 1.6, lamp, 1)
        for (let k = 0; k < 12; k++) {
          const u = (side * d * k) / 48
          c.cyl(u, y * 0.79, 16, 0.36, 3, iron)
          c.ball(u, y * 0.79, 17.6, 0.91, 0.91, 0.91, lamp, 1)
        }
      }
      for (let j = 0; j < 12; j++)
        c.rod(
          [x, 5 * cos((pi * j) / 12)],
          [x, 5 * cos((pi * (j + 1)) / 12)],
          27 + 5 * sin((pi * j) / 12),
          2.1,
          ivory,
          27 + 5 * sin((pi * (j + 1)) / 12),
        )
    } else {
      const y = side * 5.9
      const height = (i: number) => 4 + 31 * sin((i * pi) / 24)
      for (let i = 0; i < 24; i++) {
        const x = ((i - 12) * d) / 48,
          next = x + d / 48
        c.rod([x, y], [next, y], height(i), 1.75, '487773', height(i + 1))
        c.rod([x, y], [next, y], 4, 0.74, 'aa6946', height(i + 1))
        if (i) c.rod([x, y], [x, y], 4, 0.63, iron, height(i))
        if (i % 2 === 0) c.ball(x, y, height(i), 1.4, 1.4, 1.4, lamp, 1)
      }
    }
  }
}

function ship(c: Clay, p: [number, number, number], size: number, past = false, tall = false, speed = 1) {
  if (c.compact) c.atDisplay(...compactPose(...p), size)
  else c.at(...p, size)
  c.ball(0, 0, -1, 30, 11, 5, '9c4233')
  c.box(0, 0, 0.7, 25, 9, 1.5, ivory)
  if (tall) {
    c.cyl(0, 0, 13, 1, 25, brick)
    c.rod([-12, 0], [0, 0], 2, 0.36, ivory, 25)
    c.rod([11, 0], [0, 0], 2, 0.36, ivory, 25)
    c.box(3, 0, 21, 6, 1, 4, wine)
  } else {
    c.box(-1, 0, 3, 18, 7, 5, past ? brick : ivory)
    c.box(-1, 0, 4, 17, 7.4, 1.9, lamp, 0, 1)
    for (let i = -4; i <= 4; i++) c.rect(i * 1.9 - 1, 0, 4, 0.55, 7.7, 2, iron)
    c.box(-1, 0, 5.6, 20, 8, 1.2, past ? iron : mint)
    c.cyl(-4, 0, 8, 3, 6, wine)
    c.cyl(-4, 0, 11, 3.1, 1, coal)
    if (c.compact) {
      c.box(-1, 0, 6.73, 12, 6.7, 1.26, past ? 'a19b84' : 'a9a493')
      c.box(3.5, 0, 8.25, 4.2, 5.92, 2.1, 'b5ab92')
      for (const side of [-1, 1]) {
        c.rect(3.5, side * 3, 8.46, 3.03, .23, .76, 'd5a266', 0, 1)
        c.rod([-11, side * 4.4], [10, side * 4.4], 2.14, .17, 'c9b594')
        for (let level = -10; level <= 10; level += 2)
          c.cyl(level, side * 4.4, 1.71, .13, .91, 'b0a18b')
      }
    }
  }
  for (let i of [-1, 1])
    for (let j = 0; j < 7 * speed; j++)
      c.rod(
        [-10 - j * 4, i * (4 + j * 1.66)],
        [-13 - j * 4, i * (5 + j * 1.66)],
        (ferryLevel - c.baseHeight + 0.029) / size,
        0.91 - j * 0.102,
        '91cad6',
        (ferryLevel - c.baseHeight + 0.029) / size,
        8,
      )
}
// A single instanced pass for soft beams and vapour. Negative start widths
// mark billboards. Preserve the focus mask stored in the scene alpha channel.
class Atmosphere {
  geometry = new T.InstancedBufferGeometry()
  data = new T.InstancedInterleavedBuffer(new Float32Array(128 * 12), 12).setUsage(T.DynamicDrawUsage)
  material: T.ShaderMaterial
  constructor(c: Clay) {
    const g = this.geometry
    g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3))
    g.setIndex([0, 1, 2, 2, 1, 3])
    for (const [i, name] of ['origin4', 'target4', 'rgba'].entries())
      g.setAttribute(name, new T.InterleavedBufferAttribute(this.data, 4, i * 4))
    g.instanceCount = 0
    this.material = new T.ShaderMaterial({
      uniforms: { day: U.day, depthOnly: U.depthOnly, side: c.mat.uniforms.side, phase: U.phase },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
      vertexShader: `
        attribute vec4 origin4,target4,rgba;
        varying vec4 paint;
        varying vec2 coord;
        varying float width0;
        void main(){
          vec3 a=(viewMatrix*vec4(origin4.xyz,1.)).xyz;
          vec3 b=(viewMatrix*vec4(target4.xyz,1.)).xyz;
          vec3 p=mix(a,b,position.y);
          vec2 d=b.xy-a.xy;
          width0=origin4.w;
          coord=position.xy;
          paint=rgba;
          if(width0<0.) p.xy+=vec2(-position.x*width0,(position.y*2.-1.)*target4.w);
          else p.xy+=vec2(-d.y,d.x)/max(length(d),.001)*position.x*mix(width0,target4.w,position.y);
          gl_Position=projectionMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        uniform float day,depthOnly,side,phase;
        varying vec4 paint;
        varying vec2 coord;
        varying float width0;
        void main(){
          if(depthOnly>.5)discard;
          float fade=side==0.?1.:smoothstep(.1,.48,(phase-.5)*side);
          float a=width0<0.?
            1.-smoothstep(.0,1.,length(vec2(coord.x,coord.y*2.-1.))):
            (1.-smoothstep(.12,1.,abs(coord.x)))*(1.-smoothstep(.05,1.,coord.y))*(1.-.76*day);
          gl_FragColor=vec4(paint.rgb,paint.a*a*fade);
        }`,
    })
    const mesh = new T.Mesh(g, this.material)
    mesh.frustumCulled = false
    c.group.add(mesh)
  }
  beam(
    x: number,
    y: number,
    h: number,
    w: number,
    u: number,
    v: number,
    z: number,
    r: number,
    color: number,
    alpha: number,
  ) {
    const k = this.geometry.instanceCount++ * 12
    const [px, py] = compactPoint(x, y), [qx, qy] = compactPoint(u, v)
    this.data.array.set(
      [px, h, py, w, qx, z, qy, r, (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255, alpha],
      k,
    )
  }
  haze(x: number, y: number, h: number, w: number, d: number, color: number, alpha: number) {
    this.beam(x, y, h, -w, x, y, h, d, color, alpha)
  }
  update(c: Clay, t: number, signal: number) {
    this.geometry.instanceCount = 0
    const amber = 0xffcb72
    for (const [cx, cy, dx, dy, h] of [
      [349, 185, 15.7, 8.8, 8.25],
      [682, 1082, 26, 18, 11.9],
    ]) {
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const x = cx + dx * i,
            y = cy + dy * j,
            a = Math.atan2(j, i) + 1.17 * sin(t * 0.47 + i * 2 + j)
          const u = x + h * 1.81 * cos(a),
            v = y + h * 1.81 * sin(a)
          this.beam(x + cos(a), y + sin(a), h, 0.26, u, v, -0.31, 3.1, amber, 0.38)
          this.haze(u, v, -0.26, 2.9, 1.12, amber, 0.19)
        }
    }
    const angle = 0.31 * t
    this.beam(753, 1060, 16.73, 0.96, 753 + 61 * cos(angle), 1060 + 61 * sin(angle), 6, 7, amber, 0.51)
    this.haze(753, 1060, 16.73, 4, 3, amber, 0.26)
    c.at().ball(349, 177.9, 10.91, 0.32, 0.32, 0.42, sin(4 * t) > 0 ? 'ff5736' : '88352b', 1)
    // Catch the existing rooftop signal in a low bank of moving cloud.
    const a = signal
    for (let j = 0; j < 4; j++) {
      const d = 28 + j * 5
      this.haze(
        552.25 + d * cos(a) + sin(t + j),
        812.25 + d * sin(a),
        9.25 + d * 0.526,
        6,
        2.8,
        0xffdeb0,
        0.11,
      )
    }
    for (const [x, y, z, size, color] of [
      [687, 894.5, 11.5, 1, 0x9beac1],
      [691, 894.5, 11.5, 1, 0x9beac1],
      [665.2, 832.6, 13.2, 1.1, 0xcdafa1],
      [672.8, 832.6, 13.2, 1.1, 0xdad3c4],
      [304, 604, 0.73, 0.64, 0xffd6a6],
      [328, 858, 0.81, 0.54, 0xffdfb5],
    ]) {
      for (let j = 0; j < 8; j++) {
        const f = (t * 0.24 + j / 8 + x * 0.19) % 1,
          r = size * (1 + 2.4 * f)
        this.haze(
          x + size * (4 * f * f + 0.32 * sin(t + j)),
          y + 0.41 * sin(t + j),
          z + size * f * 7,
          r,
          1.36 * r,
          color,
          0.36 * (1 - f),
        )
      }
    }
    for (let j = 0; j < 8; j++) {
      this.haze(338.6 + 2.5 * sin(t * 0.24 + j), 190.87 + 1.75 * cos(j * 2), 4.98, 2.33, 0.63, 0xc6dcd3, 0.17)
      this.haze(25 + 9 * sin(t * 0.09 + j), 88 + 6 * cos(2 * j), 0.86, 9, 1.62, 0xb7d4c2, 0.27)
    }
    this.haze(768.7, 141.46, 0, 2.29, 1.28, 0xd7f6ff, 0.43)
    c.at(761, 127)
    for (let j = 0; j < 16; j++) {
      const f = (t * 1.43 + j * 0.27) % 1
      c.ball(
        7.7 + 1.12 * sin(j * 5),
        14.45 + 0.77 * f,
        -0.34 + 2.81 * f * (1 - f),
        0.32,
        0.29,
        0.19,
        'bde2e3',
        8,
      )
    }
    // Votive lights tucked beside the Monarch service stairs.
    c.at(699, 675.25)
    const glow = 0.8 + 0.13 * sin(11 * t) + 0.07 * sin(21 * t)
    c.ball(0, 0, 1.68, 0.33, 0.33, 0.48, glow < 0.69 ? 'ee923e' : lamp, 1)
    this.haze(699, 675.25, 1.68, 1.37, 1.55, amber, 0.56 * glow)
    for (let j = -2; j <= 2; j++) {
      c.ball(0.24 * j, 0.39, 0.35 + 0.026 * sin(11 * t + j), 0.09, 0.09, 0.14, lamp, 1)
    }
    this.haze(699, 675.64, 0.35, 0.95, 0.42, 0xff8b35, 0.62 * glow)
    this.aircraft(c, t)
    this.data.needsUpdate = true
  }
  aircraft(c: Clay, t: number) {
    const a = t * 0.32,
      x = 552 + 13 * cos(a),
      y = 812 + 11 * sin(a),
      h = 19 + 1.3 * sin(t)
    c.at(x, y, a + pi / 2)
    c.ball(0, 0, h, 3.15, 1.52, 1.66, '3e4b54')
    c.ball(0.78, 0, h + 0.15, 1.86, 1.46, 1.26, '728e93')
    c.rod([-0.7, 0], [-3.52, 0], h, 0.39, slate, h + 0.54)
    c.box(-3.36, 0, h + 0.84, 0.56, 0.17, 1.12, ivory)
    c.cyl(0, 0, h + 1, 0.17, 0.64, iron)
    c.ball(0, 0, h - 0.84, 0.43, 0.42, 0.38, lamp, 1)
    c.ball(-3.36, 0, h + 1.43, 0.17, 0.19, 0.21, sin(9 * t) > 0 ? 'fe4143' : wine, 1)
    for (const s of [-1, 1]) {
      c.rect(0, 0, h + 1.32, 6.2, 0.12, 0.085, iron, t * 19 + (s * pi) / 4)
      c.rod([-1.29, 0.53 * s], [1.14, 0.53 * s], h - 1.04, 0.11, iron)
      for (const i of [-1, 1]) c.rod([i * 0.63, s * 0.53], [i * 0.63, 0], h - 1.04, 0.1, ivory, h - 0.23)
    }
    this.beam(x, y, h - 0.87, 0.18, x - 7 * sin(a), y + 7 * cos(a), 0.12, 3.8, 0xe1f3ff, 0.48)
    const u = 505 + 150 * sin(t * 0.024),
      v = 570 + 34 * cos(t * 0.048)
    for (const [cx, cy, z, s, turn] of [
      [u, v, 45, 1, Math.atan2(-68 * sin(t * 0.048), 150 * cos(t * 0.024))],
      [613 + 4 * cos(a), 246 + 3 * sin(a), 13, 0.28, a + pi / 2],
    ]) {
      const k = z / s
      c.at(cx, cy, turn, s)
      c.ball(0, 0, k, 22, 7.31, 7.6, '677780')
      c.ball(0, 0, k, 22.13, 7.47, 1.15, '8b7e6a')
      c.box(-9, 0, k, 3.5, 0.52, 6.1, '535b5f')
      c.box(-9, 0, k, 3.8, 7.23, 0.39, iron)
      c.box(0, 0, k - 4, 6.7, 2.65, 1.85, iron)
      c.box(0, 0, k - 3.9, 6.78, 2.73, 0.61, lamp, 0, 1)
      for (let i = -2; i <= 2; i++) c.rect(i, 0, k - 3.9, 0.15, 2.84, 0.83, iron)
      c.ball(0, 0, k - 5, 1.11, 1.11, 0.95, lamp, 1)
    }
    this.beam(u, v, 40, 0.46, u + 13 * sin(t * 0.45), v + 12, 0.2, 9.5, 0xffdea4, 0.4)
  }
  dispose() {
    this.geometry.dispose()
    this.material.dispose()
  }
}
function dispatchVehicle(c: Clay, p: ReturnType<typeof responsePosition>, t: number, police: boolean) {
  const { x, y, angle, h, bank, flying } = p
  const paint = police ? 'c4cfdb' : '252936'
  c.at(x, y, angle)
  if (flying) {
    c.ball(0, 0, h, 6.8, 1.64, 1.13, paint)
    c.ball(0.85, 0, h + 0.35, 2.55, 1.27, 0.86, '3f6d86')
    for (const side of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const d = j * 0.47
        c.box(
          -d * 0.48,
          side * d,
          h + side * d * bank,
          4.54 - 0.32 * j,
          0.68,
          0.32,
          j % 4 ? '242a38' : '374254',
        )
      }
      c.rod([-2, side * 0.51], [-2.87, side * 1.45], h, 0.38, iron, h + 1.72)
      c.ball(-2.62, side * 0.78, h, 0.91, 0.66, 0.46, '8ce5ff', 1)
      c.ball(-2.47, side * 5.23, h + side * 5.23 * bank, 0.32, 0.3, 0.2, side > 0 ? 'fb6a51' : '9beaff', 1)
    }
    return
  }
  c.box(0, 0, h + 0.29, 1.93, 0.81, 0.33, paint)
  c.box(-0.07, 0, h + 0.56, 1.08, 0.72, 0.36, '293954')
  c.box(-0.16, 0, h + 0.73, 0.73, 0.69, 0.14, paint)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) c.rod([0.62 * j, 0.28 * s], [0.62 * j, 0.49 * s], h + 0.21, 0.43, '141725')
    c.ball(0.95, 0.26 * s, h + 0.34, 0.2, 0.23, 0.13, lamp, 1)
    c.rod([-1, 0.28 * s], [-1.67, 0.28 * s], h + 0.34, 0.068, 'fc4735', h + 0.27, 1)
    if (police)
      c.box(
        -0.1,
        0.2 * s,
        h + 0.86,
        0.23,
        0.36,
        0.17,
        sin(t * 13) * s > 0 ? (s > 0 ? 'ff3338' : '468bff') : '34415c',
        0,
        1,
      )
    else {
      c.rod([-0.29, 0.39 * s], [-1.08, 0.42 * s], h + 0.42, 0.17, slate, h + 0.82)
      if (s > 0) c.box(0.56, 0, h + 0.46, 0.83, 0.68, 0.16, paint)
    }
  }
}
function response(w: World, a: Incident) {
  const c = w.motion,
    air = w.air!,
    { time: t, x, y } = a
  const back = t >= 25
  const f = back ? 1 - ease((t - 25) / 15) : ease((t - 3) / 15)
  for (const police of [false, true]) {
    if (t < (police ? 1 : 3)) continue
    const p = responsePosition(
      a.site,
      police ? (back ? 1 - ease((t - 25) / 14) : ease((t - 1) / 16)) : f,
      back,
      police,
    )
    dispatchVehicle(c, p, t, police)
    if (!police)
      w.moving.push({
        id: p.flying ? 'batwing' : 'batmobile',
        name: p.flying ? 'Batwing' : 'Batmobile',
        x: p.x,
        y: p.y,
        h: p.h + 0.54,
      })
  }
  if (a.site === 'offer') {
    const u = 742 - 77 * f,
      v = 1024 - 9 * f + 6 * sin(pi * f)
    const angle = Math.atan2(-9 + 6 * pi * cos(pi * f), -77) + (back ? pi : 0)
    w.moving.push({ id: 'batboat', name: 'Batboat', x: u, y: v, h: 0.6 })
    c.at(u, v, angle)
    c.ball(0, 0, -0.24, 5.4, 1.83, 1.12, '161e31')
    c.ball(-0.28, 0, 0.29, 2.33, 1.36, 0.92, '2e4054')
    for (const s of [-1, 1]) {
      c.box(-1.67, s * 0.67, 0.36, 1.32, 0.13, 0.66, iron, s * 0.25)
      c.ball(-2.09, s * 0.54, 0.18, 0.25, 0.44, 0.13, '82d7ff', 1)
      const wake = sin(pi * f)
      for (let j = 0; j < 10 * wake; j++)
        c.ball(-2 - j * 0.81, s * (0.76 + j * 0.37), -0.39, 0.93, 0.37, 0.12, 'c4e3ec', 8)
    }
  }
  if (back) return
  const level = ease(t / 3) * (1 - ease((t - 21) / 4))
  const radius = 2 + 7 * ease(t / 16)
  c.at(x, y)
  switch (a.site) {
    case 'ace':
      for (let i = 0; i < 16; i++) {
        const d = (t * 0.29 + i / 16) % 1
        air.haze(
          x + radius * d * cos(i * 3),
          y + radius * d * sin(i * 3),
          1 + d * 6,
          2 + 4 * d,
          2 + 3 * d,
          i % 2 ? 0xaef05c : 0xb877ff,
          0.58 * (1 - d) * level,
        )
      }
      break
    case 'gothcorp':
    case 'wayne': {
      const ice = a.site === 'gothcorp'
      const r = ice ? radius : 3 + 4 * ((t * 0.91) % 1)
      air.haze(
        x,
        y,
        1,
        r * 1.66,
        r,
        ice ? 0x74eaff : 0xff314c,
        level * (ice ? 0.44 : 0.4 + 0.24 * sin(t * 9)),
      )
      for (let j = 0; j < 36; j++) {
        const b = (tau * j) / 36
        c.ball(
          r * cos(b),
          r * sin(b),
          0.45,
          0.41 * level,
          0.39 * level,
          (ice ? 0.66 + 0.31 * sin(j * 4) : 0.25) * level,
          ice ? '99efff' : j % 2 ? lamp : 'ff353f',
          1,
        )
      }
      break
    }
    case 'clock':
      for (let j = -1; j <= 1; j++) {
        const z = 3 + 0.53 * sin(t * 3 + j),
          u = 4 * j
        air.haze(x + u, y, z, 2, 3, 0x5bff62, 0.49 * level)
        for (let i = 0; i < 12; i++) {
          const b = (i * pi) / 8
          c.ball(
            u - 0.67 * cos(b),
            0,
            z + 0.67 * sin(b),
            0.29 * level,
            0.27 * level,
            0.28 * level,
            '99ff4a',
            1,
          )
        }
        for (let i = 0; i < 4; i++)
          c.ball(
            u,
            0,
            z - 0.62 - 0.24 * (i === 3 ? 5 : i),
            0.33 * level,
            0.34 * level,
            0.35 * level,
            '99ff4a',
            1,
          )
      }
      break
    case 'offer':
      c.ball(0, 3 + sin(t), -0.16, 6.2, 2.36, 1.22, iron)
      c.box(0, 3 + sin(t), 0.39, 3.65, 1.87, 0.53, '303548')
      c.box(-0.32, 3 + sin(t), 0.83, 1.33, 1.23, 0.51, lamp, 0, 1)
      break
  }
  if (a.site === 'mill' || a.site === 'offer') {
    for (const s of [-1, 1]) {
      if (a.site === 'mill') {
        c.box(3 * s, 0, 0.86, 3.4, 0.31, 0.68, 'e55b27')
        for (let j = -1; j <= 1; j++) c.rect(3 * s + j, 0, 0.85, 0.46, 0.34, 0.7, ivory)
        for (const u of [-1, 1]) c.cyl(3 * s + u, 0, 0.56, 0.16, 1.08, iron)
      }
      air.haze(x + 3 * s, y, 1.6, 2.55, 3.2, 0xff6617, level * (0.51 + 0.25 * sin(t * 8)))
      c.ball(3 * s, 0, 1.52, 0.58, 0.58, 0.7, 'ff802b', 1)
    }
  }
}

function consolidatedModel(c: Clay, model: string) {
  if (model === 'commerce' || model === 'park-court' || model === 'bowery-museum') {
    editionLandmark(c, 'city', model === 'bowery-museum' ? 'museum' : 'court')
    const title = model === 'commerce' ? 'MERCHANTS' : model === 'park-court' ? 'PARK ROW' : 'BOWERY'
    c.box(0, 21, 5.7, 14, 0.8, 1.8, '5b4a3f')
    sign(c, title, 0, 21.48, 5.7, 0.58, lamp)
  } else if (model === 'bridgeworks') {
    crane(c)
    jib(c, 0)
  } else if (model === 'wayne-powers') {
    for (let i = 0; i < 5; i++) {
      c.box(0, 0, 10 + i * 18, 38 - i * 4, 32 - i * 3, 21, '477180', 0, 25)
      c.box(0, 0, 19.75 + i * 18, 40 - i * 4, 33 - i * 3, 1.35, '8c9c9f')
      for (const side of [-1, 1])
        c.cyl(5 * side, 0, 99, 0.61, 19, '96ccce', 1)
    }
    c.box(0, 0, 14, 15, 39, 4, '33404b')
    sign(c, 'W P', 0, 16.1, 12.6, 1.2, 'c2e8ee')
  } else if (model === 'flooded-mile') {
    for (let j = -2; j <= 2; j++) {
      c.box(j * 7, 0, 2.7, 5.6, 12, 6.6, j % 2 ? '82624c' : '626969')
      c.put('r', j * 7, 0, 6.65, 6.4, 13, 2.85, '494854')
      c.box(j * 7, 6.2, 5.04, 5.3, 0.82, 1.15, lamp, 0, 1)
      c.box(j * 7, 11, -1, 0.56, 0.56, 7, '62564a')
    }
    c.box(0, 8.6, 1.9, 36, 5.5, 0.93, '735742')
  } else return false
  return true
}

export class World {
  population = { cars: 0, people: 0 }
  district?: ReturnType<typeof buildGotham>
  islandFerry?: Route
  incident?: Incident
  bankCall?: CityEvent
  clueReports?: readonly CityEvent[]
  sighting?: Sighting
  signal(t: number) {
    const a = this.incident
    return a && a.time < 25 ? Math.atan2(a.y - 812.25, a.x - 552.25) : t * 0.39
  }
  ridgeCap?: Clay
  interior?: Clay
  reveal(amount: number) {
    if (!this.ridgeCap || !this.interior) return
    this.ridgeCap.mat.uniforms.lift.value = amount
    this.ridgeCap.group.visible = amount < 1
    this.interior.group.visible = amount > 0
  }
  air?: Atmosphere
  id: Id
  map = new Clay()
  motion = new Clay()
  sites: ReturnType<typeof places>
  coast: P[][]
  moving: Moving[] = []
  lanes: Lane[] = []
  deckCount = 0
  roads: Route[] = []
  lamps: P[] = []
  rails: Route[] = []
  displayRails: ReturnType<typeof compactRailRoute>[] = []
  streets = new Streets()
  fabric?: Fabric
  constructor(v: Id) {
    this.map.tiled = true
    this.id = v
    this.sites = places(v).filter((p) => p.id !== 'batcave')
    this.coast = outline(v)
    if (v === 'greater-gotham') {
      this.map.mat.uniforms.grandHarbor = { value: 1 }
      this.district=buildGotham(this.map,this.streets)
      districtDressing(this.map)
      this.rails=railways.map(r=>r.route)
      this.map.flush()
      return
    }
    if (v === 'three-islands') {
      this.map.mat.uniforms.grandHarbor = { value: 1 }
      const { rail, ferry } = buildIslands(this.map, this.streets)
      this.rails = [rail]
      this.islandFerry = ferry
      this.map.flush()
      return
    }
    if (v === 'modern') {
      this.map.mat.uniforms.compact.value = this.motion.mat.uniforms.compact.value = 1
      this.air = new Atmosphere(this.motion)
      // Follow the raised prison shelf instead of the flat legacy island.
      this.coast[4] = Array.from({ length: 48 }, (_, i): P => {
        const a = (tau * i) / 48
        const edge = (n: number) => Math.sign(n) * Math.sqrt(Math.abs(n))
        return [682 + (40 + 2 * cos(7 * a)) * edge(cos(a)), 1082 + (30 + 1.4 * sin(9 * a)) * edge(sin(a))]
      })
    }
    const c = this.map,
      r = rng(479),
      early = wild(v),
      past = old(v),
      camp = v === 'asylum',
      kn = v === 'knight',
      winter = v === 'rises'
    const natural = early || camp
    const ground =
      (v === 'modern' ? '70655e' : palette[v]?.[0]) ??
      (early
        ? '779455'
        : camp
          ? '476453'
          : winter
            ? '8d98a1'
            : v === 'btas'
              ? '373248'
              : v === 'beyond'
                ? '52415d'
                : past
                  ? 'aa8768'
                  : v === 'year-one'
                    ? '655a58'
                    : '746971')
    c.at(0, 0, 0, 1, -1)
    for (let [i, p] of this.coast.entries())
      if (p.length)
        c.land(
          p,
          0,
          v === 'modern' && i === 4 ? '5b625e' : i === 0 || i === 4 ? '5d7859' : ground,
          v === 'modern' ? '8c8173' : natural ? 'c4ad7e' : 'c4ac8a',
          v === 'modern' ? 0.68 : natural ? 0.85 : 0.38,
        )
    if (v === 'city')
      c.land(
        [
          [705, 313],
          [751, 297],
          [762, 366],
          [716, 391],
          [696, 368],
        ],
        0,
        '535b60',
        '719398',
        2,
      )
    if (!camp && v !== 'city') {
      if (!early) c.land(park, 0.05, v === 'nml' ? '7caa54' : '648654', '92a16b', 0.32)
      c.land(pond, 0.118, '356e81', 'a7b596', 0.17)
    }
    const path = (p: P[], w = 4, col = palette[v]?.[2] ?? street) => {
      c.at(0, 0, 0, 1, -1)
      if (camp) p = p.map((point) => onCampus(...point))
      w *= sculpt
      c.path(p, camp ? 0.063 : -0.022, w, col)
      this.streets.add(p, w)
    }
    if (!camp) ridge(c, this.coast[0], early, this.streets)
    if (early) {
      path(
        [
          [411, 451],
          [427, 480],
          [419, 513],
          [437, 546],
          [425, 591],
          [468, 634],
          [523, 641],
          [543, 662],
          [579, 675],
          [601, 692],
        ],
        6,
        '568e96',
      )
      path(
        [
          [316, 609],
          [337, 646],
          [376, 658],
          [404, 683],
          [471, 665],
          [533, 671],
          [567, 694],
        ],
        1.62,
        'd2bc8e',
      )
      path(
        [
          [727, 558],
          [708, 596],
          [715, 625],
          [688, 658],
          [692, 674],
          [672, 699],
          [669, 702],
        ],
        4,
        '679ca1',
      )
    } else if (camp) {
      path(
        [
          [505, 858],
          [509, 808],
          [479, 710],
          [503, 599],
          [482, 485],
          [494, 422],
        ],
        10,
      )
      path(
        [
          [354, 675],
          [503, 599],
          [648, 562],
          [641, 692],
          [479, 710],
          [361, 516],
          [482, 485],
        ],
        7,
      )
      c.at(...onCampus(506, 874), 0, sculpt).box(0, 0, 1, 15, 121, 4, '85634e')
      c.at(...onCampus(507, 787), 0, sculpt)
      for (let i = -2; i <= 2; i++) c.rect(i * 1.8, 0, 0.72, 1, 7, 0.5, iron)
    } else {
      if (v !== 'city') robinsonPark(c, v, this.streets)
      if (!kn && v !== 'city')
        path(
          [
            [482, 93],
            [533, 79],
            [585, 104],
            [645, 74],
            [694, 98],
            [732, 98],
            [735, 95],
          ],
          6,
        )
      if (v === 'modern')
        path(
          [
            [735, 95],
            [730, 104],
            [730, 111],
            [736.6, 123.4],
          ],
          6,
        )
      if (!kn && v !== 'city' && v !== 'begins' && v !== 'modern')
        path(
          [
            [476, 120],
            [414, 121],
            [348, 114],
          ],
          5,
        )
      if (kn) crossing(c, [[714, 852], [814, 852], 'iron'])
      if (v === 'begins') crossing(c, [[196, 535], [254, 539], 'iron'])
      crossings.forEach((b, i) => {
        if ((kn && [0, 5, 6].includes(i)) || v === 'city') return

        let cut = isolated(v) && [0, 5, 6].includes(i) && !(winter && i === 0)
        crossing(c, b, cut, v === 'bridges' && i === 3)
        if (v === 'modern' && (i === 3 || i === 1)) bridgeTrim(c, b, i === 3)
        if (!cut && !isolated(v) && i !== 4 && i !== 3) this.roads.push(new Route([b[0], b[1]]))
      })
      this.deckCount = this.roads.length
      if (v === 'bridges') crane(c.at(598, 738.9, 0, sculpt))
      if (rail(v)) {
        this.rails = [copper, jade]
        if (v === 'begins' || v === 'modern') this.rails.push(metro)
        if (v === 'modern') this.displayRails = this.rails.map(compactRailRoute)
        this.rails.forEach((l, i) =>
          track(
            c,
            l,
            (v === 'modern' ? ['987349', '537e70', '5d758c'] : ['f5a14c', '46cda3', '759fc3'])[i],
            railHeights[i],
            this.rails.filter((_, j) => railHeights[j] < railHeights[i]),
          ),
        )
        for (const [r, z, f] of [
          [copper, railHeights[0], 0.16],
          [jade, railHeights[1], 0.43],
        ] as const) {
          for (let k = 0; k < r.length; k += 6.8) {
            const [x, y, a] = r.get(k)
            if (this.coast.some((poly) => inside([x, y], poly))) continue
            c.at(x, y, a)
            for (let side of [-1, 1]) {
              c.rect(0, side * 0.7, z - 0.22, 6.96, 0.17, 0.64, iron)
              c.rod([-3.5, side * 0.74], [3.5, side * 0.74], z - 0.43, 0.12, slate, z + 0.16)
              c.box(0, side * 0.83, z / 2 - 0.47, 0.67, 0.63, z + 0.74, slate)
              c.ball(0, side * 0.83, z + 0.14, 0.24, 0.24, 0.24, lamp, 1)
            }
          }
        }
        if (v === 'modern') centralTrainShed(c)
        else {
          // A steel barrel vault covers the northbound platform at Central.
          for (let k = -3; k <= 3; k++) {
            let [x, y, a] = copper.get(copper.ds[60] + k * 4.71 * sculpt)
            c.at(x, y, a, sculpt)
            const z = railHeights[0] / sculpt
            for (let s of [-1, 1]) {
              c.box(0, 2.66 * s, z + 0.39, 4.85, 3.76, 0.88, slate)
              c.box(0, 0.956 * s, z + 0.85, 4.8, 0.32, 0.12, gold)
              c.box(0, 4.51 * s, z + 2, 0.54, 0.62, 5.3, iron)
              c.box(0, 3.81 * s, z + 4.92, 4.88, 2.36, 0.29, '609194')
              if (k % 2 === 1) c.box(0, 4.35 * s, z * 0.5, 0.79, 0.77, z, slate)
              c.rod([0, 4.8 * s], [0, 0], z + 4.57, 0.56, ivory, z + 7.13)
              if (k % 2) c.ball(0, 4.8 * s, z + 4.37, 0.82, 0.82, 0.91, lamp, 1)
            }
          }
        }
        for (let j = 0; j < harbor.length; j += 11) {
          let [x, y, a] = harbor.get(j)
          c.at(x, y, a)
          c.rect(0, 0, ferryLevel + 0.014, 3.7, 0.51, 0.02, '7cabb2')
        }
      }
      this.fabric = buildDistricts(
        c,
        v,
        this.coast,
        this.sites,
        this.streets,
        this.rails,
        this.roads,
        this.lamps,
      )
      this.lanes = connect(this.roads, this.deckCount)
      plazas(c, this.sites, v)
      if (!past) rowMarket(c)
      if (v === 'modern') rebuiltStreetSets(c)
      if (v === 'city') {
        c.at(700, 402)
        c.box(0, 0, 0.33, 3.5, 112, 0.91, iron, 0.45)
        for (let j = 0; j < 6; j++) {
          c.at(718 + j * 6, 358)
          c.box(0, 0, -0.14, 1.44, 9, 0.61, '70524a', 0.15)
        }
        const perimeter = wallPath(this.coast[2])
        for (let i = 1; i < perimeter.length; i++) {
          const a = perimeter[i - 1],
            b = perimeter[i],
            ang = Math.atan2(b[1] - a[1], b[0] - a[0])
          const len = dist(a, b) / sculpt
          c.at(...a, ang, sculpt)
          c.box(len / 2, 0, 10, len + 0.55, 6, 24, iron)
          c.rod([0, 0], [len, 0], 22.6, 7, '737678')
          c.rod([0, 0], [len, 0], 26.6, 1.44, 'ef8e44', 26.6, 1)
          c.box(0, 0, 15, 14, 14, 34, slate)
          c.box(0, 0, 32, 16, 16, 4, iron)
          c.box(0, 0, 35, 12, 12, 2, 'ffd987', 0, 1)
          c.box(0, 0, 37, 14, 14, 2, iron)
          const n = Math.ceil(len / 19)
          for (let k = 0; k < n; k++) {
            const x = (k * len) / n
            c.box(x, 0, 13, 2.2, 8, 27, slate)
            c.rod([x, 3], [x + len / n, 3], 9, 1.15, '827057', 21)
          }
        }
      }
      if (v === 'rises') {
        c.at(271, 522, 0.19, sculpt)
        for (let j = -3; j <= 3; j++) c.box(0, j * 2, 4.67, 2.3, 2, 4, j % 2 ? ivory : wine)
        c.box(-5, 9, 6, 7, 6, 12, iron)
        c.box(-5, 9, 9, 7.4, 6.4, 3, lamp, 0, 1)
      }
      if (v === 'dark-knight' || v === 'beyond' || kn) {
        for (let y of kn ? [869, 908] : v === 'dark-knight' ? [444, 604] : [521, 604]) {
          c.at(496, y, 0, sculpt)
          c.box(508, 0, 14, 1016, 12, 3, slate)
          for (let i = 0; i < 12; i++) c.box(i * 89, 0, 7, 3, 8, 14, iron)
        }
      }
      if (isolated(v))
        for (let x of [119, 277, 470]) {
          c.at(x, x === 470 ? 155 : 503, 0, sculpt)
          for (let j = -3; j <= 3; j++) c.box(0, j * 2, 3, 4, 2, 6, j % 2 ? wine : ivory)
        }
      if (winter) {
        c.at()
        for (let i = 0; i < 43; i++)
          c.ball(789 + r() * 81, 494 + r() * 464, -0.39, 2 + r() * 9, 2 + r() * 6, 0.32, 'cfdee3')
      }
    }
    const sites = this.sites.filter((p) => p.model)
    editionGround(c, v)
    if (v === 'modern') {
      harborEdges(c, this.coast)
      oldBluffs(c)
    }
    for (const p of sites) {
      if (v === 'modern' && p.id === 'manor') {
        const cap = (this.ridgeCap = new Clay()),
          cave = (this.interior = new Clay())
        cap.mat.uniforms.compact = cave.mat.uniforms.compact = c.mat.uniforms.compact
        modernGround(cap, p)
        // West portal under the gatehouse steps connects the cave to the drive.
        cap.at(736.6, 123.4, -0.49)
        cap.box(0, 0.84, 0.76, 3.28, 1.31, 1.88, slate)
        cap.box(0, 0.13, 0.71, 2.24, 0.28, 1.56, '121628')
        for (const side of [-1, 1]) cap.ball(side * 1.27, 0.12, 1.3, 0.22, 0.22, 0.24, lamp, 1)
        batcave(cave, p.x, p.y)
        for (const layer of [cap, cave]) {
          layer.mat.uniforms.side = c.mat.uniforms.side
          layer.flush()
          c.group.add(layer.group)
        }
        cap.mat.uniforms.lift = { value: 0 }
        cap.mat.vertexShader =
          'uniform float lift;\n' + cap.mat.vertexShader.replace('W=p;', 'p.y+=lift*7.;W=p;')
        cap.mat.fragmentShader =
          'uniform float lift;\n' +
          cap.mat.fragmentShader.replace(
            'void main(){',
            'void main(){if(lift>0. && hash(gl_FragCoord.xy)<lift)discard;',
          )
        this.reveal(0)
        continue
      }
      if (v === 'modern' && modernGround(c, p)) continue
      if (v === 'modern' && p.id === 'conservatory') {
        gardenGlasshouse(c.at(p.x, p.y, 0, 0.164))
        continue
      }
      if (v === 'modern' && p.id === 'iceberg') {
        icePavilion(c.at(p.x, p.y, 0, 0.2))
        continue
      }
      if (v === 'modern' && consolidatedModel(c.at(p.x, p.y, 0, sculpt), p.model)) continue
      if (!editionLandmark(c.at(p.x, p.y, 0, sculpt), v, p.id)) landmark(c, p.model, v)
    }
    if (!natural) {
      c.at(346, 924, -0.18, sculpt)
      for (let j = 0; j < 3; j++) {
        c.box(0, j * 4, 0.77, 62, 2, 0.4, iron)
        for (let k = -1; k < 2; k++) c.box(k * 14, j * 4, 2.3, 12, 3.38, 3.5, j % 2 ? '9a483a' : '557684')
      }
      if (!past) {
        if (v === 'modern') monarchBlock(c)
        else streetCorner(c, v)
        if (v === 'modern') {
          c.at(699, 675.25)
          for (let j = -7; j <= 7; j++)
            for (let i = -2; i <= 2; i++)
              c.box(
                i * 0.45 + (j % 2) * 0.09,
                j * 0.38,
                0.068,
                0.43,
                0.36,
                0.13,
                (i + j) % 3 ? '796c61' : '938674',
              )
          c.cyl(0, 0, 0.83, 0.092, 1.55, iron)
          c.put('k', 0, 0, 2, 0.52, 0.52, 0.29, mint)
          for (let j = -2; j <= 2; j++) c.cyl(0.24 * j, 0.39, 0.21, 0.16, 0.19, j % 2 ? wine : ivory)
        }
        c.at(695, 675, 0, sculpt)
        for (let j = 0; j < 6; j++) {
          c.rect(-10 + j * 3.82, 19.9, 0.53, 2.2, 0.32, 0.07, ivory)
        }
        if (v !== 'modern') {
          for (let j = 0; j < 4; j++) {
            let x = -4.4 + j * 2.86,
              y = 14.93 + 0.65 * (j % 2)
            c.cyl(x, y, 1.91, 0.19, 3.3, iron)
            c.put('k', x, y, 3.89, 3.36, 3.36, 1.68, [wine, mint, gold, slate][j])
          }
        }
        for (let k of [-1, 1]) {
          c.at(...parkRow(k * 14, 17), 0, sculpt)
          c.cyl(0, 0, 0.8, 1.29, 1.5, 'ae4742')
          c.cyl(0, 0, 1.67, 1.52, 0.42, iron)
          c.ball(0, 0, 1.99, 1.16, 1.16, 0.76, wine)
          c.at(...parkRow(k * 18, 30), 0, sculpt)
          c.box(0, 0, 0.73, 11, 2, 1.17, '845b45')
          c.box(0, -1.12, 1.83, 11, 0.46, 2, 'a8784d')
          for (let j of [-4, 4]) c.box(j, 0, 0.44, 0.71, 2, 0.8, iron)
        }
        for (let j = 0; j < 4; j++) {
          let x = 660 + j * 9,
            y = 709
          c.at(...parkRow(x - 695, y - 675), 0, sculpt)
          c.box(0, 0, 1, 6, 4, 1.9, '915c43')
          for (let a of [-1, 1]) for (let b of [-1, 1]) c.cyl(a * 2.78, b * 1.93, 2, 0.28, 4, ivory)
          for (let k = -3; k <= 3; k++)
            c.box(k, 0, 4, 0.99, 5.3, 0.81, k % 2 ? ivory : j % 2 ? '52897b' : wine)
        }
        c.at(...parkRow(12, 12), 0, sculpt)
        c.cyl(0, 0, 2.3, 0.23, 4.6, iron)
        c.box(0, 0, 4.64, 5, 0.44, 1.48, '378576')
        c.rect(0, 0.25, 4.68, 3.77, 0.12, 0.2, ivory)
      }
      if (v === '1961') {
        c.at(638, 674, 0, sculpt)
        c.box(0, 0, 3.8, 28, 14, 7.6, mint)
        c.box(0, 0, 5.1, 28.2, 14.2, 3, ivory, 0, 1)
        c.box(0, 0, 8, 31, 17, 1.94, wine)
        c.box(0, 0, 9, 30, 16, 0.67, 'ff8791', 0, 1)
      }
      if (v === 'dark-knight') {
        c.at(646, 705.55)
        c.box(0, -2, 0, 3.5, 17, 0.38, '827d78')
        c.box(0, 2, 1.14, 5.2, 3.22, 2.32, slate)
        c.box(0, 2, 1.36, 5.31, 3.31, 0.67, lamp, 0, 1)
        c.box(0, 2, 2.55, 5.56, 3.54, 0.51, '627d8b')
        c.box(0, 6.23, 0.079, 9.8, 2.16, 0.577, '8c7764')
        for (let j = -1; j < 2; j++) {
          c.box(j * 4.32, 9.41, 0.07, 1.48, 7.36, 0.58, '897569')
          for (let k = 0; k < 4; k++)
            for (let s of [-1, 1]) c.cyl(j * 4.32 + 0.65 * s, 7.14 + 1.87 * k, 0.13, 0.154, 1.65, '683d35')
        }
        c.at(556, 862, 0, sculpt)
        for (let j = -3; j <= 3; j++) {
          c.box(j * 5, 0, 1.44, 4, 9, 2.8, iron)
          c.box(j * 5, 0, 3, 4, 3, 1.31, ivory)
          c.box(j * 5, 0, 4, 3, 0.72, 0.65, '588cff', 0, 1)
        }
        c.at(333, 565, 0, sculpt)
        landmark(c, 'clinic', v)
      }
      if (natural === false && v === 'nml') {
        for (let [x, y] of [
          [458, 615],
          [347, 570],
          [314, 818],
          [713, 600],
        ]) {
          c.at(x, y, 0, sculpt)
          c.box(0, 0, 2, 6, 4, 4, gold)
          c.cyl(1, 1, 4, 1, 2, iron)
          c.ball(-2, 1, 4, 1.7, 1.7, 1.7, lamp, 1)
        }
      }
    }
    if (kn) chemicalPort(c, this.coast[5], this.streets)
    else if (!natural) amusementPier(c, v, this.coast[1])
    if (v === 'modern') {
      for (let x of [-1, 1]) c.at(620, 535, 0, sculpt).box(0, x * 13.69, 56, 27, 2, 2, 'fc765c', 0, 9)
    }
    if (camp || v === 'city') {
      c.at(0, 0, 0, 1, -1).land(
        [
          [-140, -900],
          [1380, -900],
          [1370, 188],
          [873, 227],
          [608, 228],
          [516, 247],
          [221, 237],
          [-140, 210],
        ],
        0,
        '48576a',
        '657789',
        1,
      )
      for (let i = 0; i < 55; i++) {
        let h = 20 + r() * 116
        c.at(70 + i * 19, 167 + r() * 43, 0, sculpt).box(0, 0, h / 2, 18, 21, h, '455671')
      }
    }
    if (!camp && v !== 'city') {
      woodlands(c, v, this.coast, this.streets, this.sites)
      if (!early) {
        if (v !== 'modern') {
          if (!kn) estates(c, v, this.streets)
          blackgateIsland(c, this.coast[4], this.streets)
        }
        harborWorks(c, v, this.coast, this.streets)
      }
    }
    if (camp)
      for (let i = 0; i < 1900; i++) {
        let x = 20 + r() * 845,
          y = 30 + r() * 1040,
          p: P = [x, y]
        p = onCampus(x, y)
        if (!inside(p, this.coast[0]) || sites.some((a) => dist(p, [a.x, a.y]) < 13)) continue
        tree(c.at(...p, 0, sculpt, 9.7 + r() * 2.5), 0, 0, 8 + r() * 13, i)
      }
    if (camp) {
      for (let [x, y] of this.coast[0]) {
        c.at(x, y, 0, sculpt)
        for (let j = 0; j < 14; j++)
          c.ball(-16 + r() * 32, -14 + r() * 28, -0.74, 10 + r() * 12, 8 + r() * 11, 7 + r() * 9, '676872')
      }
      for (let [x, y] of [
        [361, 521],
        [494, 417],
        [649, 560],
        [350, 676],
        [642, 695],
      ]) {
        c.at(...onCampus(x, y), 0, sculpt)
        c.path(
          [
            [-46, 34],
            [-46, -33],
            [46, -33],
            [46, 34],
            [11, 34],
          ],
          0.7,
          4,
          '808775',
        )
        for (let k of [-1, 1]) {
          c.box(k * 46, 0, 4, 2, 67, 8, slate)
          c.box(k * 30, 34, 4, 34, 2, 8, slate)
        }
      }
    }
    if (early)
      for (let poly of this.coast.slice(1))
        for (let [x, y] of poly) {
          c.at(x, y, 0, sculpt)
          c.ball(0, 0, -0.5, 9, 9, 5, '99917f')
          for (let i = 0; i < 8; i++) c.put('k', r() * 9, r() * 7, 1, 1.4, 1.4, r() * 6 + 3, '909c4c')
        }
    c.flush()
  }
  update(t: number, z: number, watch: string, elapsed: number, transit = true, cx = 480, cy = 590, cityTime = t) {
    const c = this.motion,
      v = this.id,
      past = old(v),
      early = wild(v),
      camp = v === 'asylum',
      kn = v === 'knight',
      winter = v === 'rises'
    this.moving = []
    if (this.district) {
      this.population=circulation(c,this.district,t,z,cx,cy,transit,this.moving)
      districtLife(c, cityTime, z, cx, cy)
      parkRowLife(c, cityTime, z, cx, cy, true)
      stationPigeons(c, t, z, cx, cy, true, this.moving.find((item) => item.id === 'copper'))
      if (this.bankCall) bankScene(c, this.bankCall, cityTime, true, z, cx, cy)
      weatherLife(c, t, z, cx, cy, true)
      discover(c, cityTime, true, z, cx, cy)
      if (this.sighting) sightingProps(c, this.sighting, true, z, cx, cy, dispatchVehicle)
      if (this.clueReports) clueDressing(c, this.clueReports, cityTime, true, z, cx, cy)
      c.flush()
      return
    }
    if (this.islandFerry) {
      islandTransit(c, this.rails[0], this.islandFerry, t, transit, this.moving, ship)
      waterfrontLife(c, t, z, this.moving)
      this.population = cityLife(c, t, z, cx, cy)
      parkRowLife(c, cityTime, z, cx, cy, false)
      stationPigeons(c, t, z, cx, cy, false, this.moving.find((item) => item.id === 'copper'))
      if (this.bankCall) bankScene(c, this.bankCall, cityTime, false, z, cx, cy)
      weatherLife(c, t, z, cx, cy, false)
      discover(c, cityTime, false, z, cx, cy)
      if (this.sighting) sightingProps(c, this.sighting, false, z, cx, cy, dispatchVehicle)
      if (this.clueReports) clueDressing(c, this.clueReports, cityTime, false, z, cx, cy)
      c.flush()
      return
    }
    const move = (id: string, name: string, x: number, y: number, h: number) =>
      this.moving.push({ id, name, x, y, h })
    const scale = clamp(1.21 + (14 - z) * 0.21, 0.85, 1.66)
    if (!early && !camp) {
      const dock = watch === 'yards' ? elapsed + 6 : t + 2
      let open = isolated(v) || kn ? 0 : leaf(dock)
      if (v !== 'city')
        for (let i of [-1, 1]) {
          c.at(332.5, 751.5, 1.626, sculpt)
          for (let j = -1; j <= 1; j++)
            c.rod(
              [24 * i, j * 3.6],
              [i * (24 - 24 * cos(open * 1.24)), j * 3.6],
              3.4,
              4.1,
              slate,
              3.4 + 24 * sin(open * 1.24),
            )
          if (v === 'modern') {
            const phase = dock % 26
            const closed = ease((phase - 5.8) / 1.1) * ease((19.2 - phase) / 1.1)
            const angle = (1 - closed) * 1.49
            c.box(i * 28, 5 * i, 5.7, 1.5, 1.5, 3.5, iron)
            for (let j = 0; j < 9; j++)
              c.rod(
                [i * 28, i * (5 - j * cos(angle))],
                [i * 28, i * (5 - (j + 1) * cos(angle))],
                7 + j * sin(angle),
                0.58,
                j % 2 ? ivory : 'ee5036',
                7 + (j + 1) * sin(angle),
              )
            c.ball(i * 28, 5 * i, 8, 1.6, 1.6, 1.6, closed > 0 ? 'ff4738' : '56db94', 1)
          } else c.ball(i * 26, 6, 6, 2, 2, 2, open > 0 ? wine : '56db94', 1)
        }
      if (!isolated(v) && !kn && v !== 'city') {
        let d = dock % 26
        ship(c, [332 + (d - 12.5) * 9, 751.5, 0.04], 0.75 * sculpt, false, true)
        let pos = d < 7 ? d * 8 : d < 18 ? 56 : 56 + (d - 18) * 8.6
        for (let n = 0; n < 3; n++) {
          let at = pos - n * 2.2
          if (at > 0) {
            c.at(335.55 - at * 0.055, 688 + at, 1.62, 0.078)
            c.box(0, 0, 15, 8, 4, 3, past ? '714d36' : n ? gold : wine)
            c.box(-1, 0, 16.56, 4, 3.5, 1.4, ivory)
          }
        }
      }
      if (!past) lights(c.at(695, 675, 0, sculpt), t, watch === 'monarch' || v === '1961', v === 'modern')
      if (!kn) wheel(c.at(750, 331, 0, sculpt), v === 'city' ? 0 : t)
      if (v === 'modern') {
        rebuiltAtmosphere(c, t, z)
        this.air?.update(c, t, this.signal(t))
        if (this.incident) response(this, this.incident)
        casino(c, t)
        const ferryCycle = (t * 6.45 + 52) % (steam.length * 2)
        const heritage = steam.get(Math.min(steam.length - 0.001, steam.length - Math.abs(ferryCycle - steam.length)))
        const channelHeading = heritage[2]
        heritage[0] -= sin(channelHeading) * 3.6
        heritage[1] += cos(channelHeading) * 3.6
        if (ferryCycle > steam.length) heritage[2] += pi
        ship(c, heritage, 0.58 * sculpt, true)
        move('steam-ferry', 'Harbor Heritage Ferry', heritage[0], heritage[1], 1.3)
        c.at(75, 243, 0, sculpt)
        c.ball(29, 6, 19, 1.44, 1.44, 1.66, sin(t * 5) > 0.23 ? 'ff5933' : '843331', 1)
        for (const s of [-1, 1]) c.ball(s * 8.8, 136 - ((t * 53) % 272), 1.02, 0.83, 0.83, 0.77, lamp, 1)
        c.at(581, 468, 0, 0.2).ball(
          13,
          0,
          117.3,
          1.95,
          1.95,
          1.95,
          sin(t * 5) > 0.42 ? 'ff3428' : '732932',
          1,
        )
        c.at(477, 856, t * 2, 0.2).ball(0.69, 0, 122, 1.8, 1.8, 1.8, 'ff4531', 1)
        c.at(669, 834, 0, 0.2)
        for (let j = 0; j < 23; j++) {
          const f = (t * 0.84 + j * 0.341) % 1
          c.ball(7 * sin(j * 8) * f, 22 + 3 * f, 10 + 18 * f, 0.68, 0.68, 1.5, j % 2 ? 'ff6a29' : gold, 1)
        }
      }
      if (v !== 'city') {
        jib(c.at(302, 987, 1 + 0.37 * sin(t * 0.6), sculpt), t)
        if (v === 'bridges') jib(c.at(598, 738.9, 1.18 + 0.59 * sin(t * 0.81), sculpt), t)
        if (!past) {
          let p = this.sites.find((o) => o.id === 'gcpd')!
          c.at(p.x + 5 * sculpt, p.y - 3 * sculpt, this.signal(t), sculpt)
          c.box(0, 0, 37, 7, 6, 5, slate)
          c.ball(3.5, 0, 37, 1.3, 5.3, 5.3, lamp, 1)
        }
      }
      if (watch === 'stage')
        for (let j = -3; j <= 3; j++)
          c.at(417, 603, 0, sculpt).ball(j * 2, 5, 4 + sin(t * 5 + j), 2, 2, 2, j % 2 ? gold : 'ff7b8c', 1)
      if (transit)
        for (let [i, r] of this.rails.entries()) {
          const line = i === 0 ? 'copper' : i === 1 ? 'jade' : 'metro'
          const height = railHeights[i]
          for (const [k, run] of railService(r, i, t).entries()) {
            const display = this.displayRails[i]
            const center = display ? display.distance(run.d) : run.d
            const d = center + 1.5 * carPitch * trainScale
            train(c, display?.drawn ?? r, d, ['f08645', '47ceaa', '78acdb'][i], trainScale, height, run.door, !!display)
            let [x, y] = r.get(run.d)
            move(
              line + (k || ''),
              ['Copper Line', 'Jade Line', 'Wayne railway'][i],
              x,
              y,
              height + 2.15 * trainScale,
            )
          }
        }
      if (!isolated(v) && v !== 'city' && !kn) {
        for (let i = 0; i < (v === 'dark-knight' ? 3 : 2); i++) {
          let twin = v === 'dark-knight' && i === 2
          let r = past ? steam : twin ? canyon : harbor
          let run = trip((t + 21) * (i ? 0.58 : 1) + i * 32, ferryLegs)
          let steamDistance = (t * 10.3 + i * 347) % (steam.length * 2)
          let d = past
            ? Math.min(steam.length - 0.001, steam.length - Math.abs(steamDistance - steam.length))
            : twin
              ? (t - 14) * 13 + 43
              : run.d
          let p = r.get(d)
          if (past && steamDistance > steam.length) p[2] += pi
          ship(c, p, (i === 1 ? 0.54 : 0.81) * sculpt, past, false, past || twin ? 1 : run.speed)
          if (v === 'modern' && run.speed > 0.1) {
            for (let j = 0; j < 12; j++) {
              const f = (t * 1.44 + j * 0.39) % 1
              c.ball(
                -15 - f * 20,
                sin(j * 4) * (2 + 6 * f),
                (ferryLevel + 0.045) / c.scale,
                1.7,
                1 - f * 0.76,
                0.43,
                'a4d4da',
                8,
              )
            }
          }
          move(
            i === 1 ? 'tug1' : twin ? 'ferry2' : 'ferry',
            past ? 'Steam ferry' : i === 1 ? 'Harbor tug' : twin ? 'East ferry' : 'Harbor loop',
            p[0],
            p[1],
            6 * sculpt,
          )
          if (past)
            for (let k = 0; k < 6; k++) {
              let l = (t * 3 + k) % 6
              c.ball(-4 - l * 2, 0, 12 + l * 2, 2 + l, 2 + l, 2 + l, 'b1a8a0')
            }
        }
      }
      for (let [i, lane] of this.lanes.entries()) {
        let r = lane.route
        if (v === 'nml' || ((winter || kn || v === 'city') && i % 8)) continue
        for (let j = 0; j < (past ? 1 : 2); j++) {
          let run = trip(t * (past ? 0.54 : 1) + i * 11.8 + j * 4.6, lane.legs)
          let [x, y, a] = r.get(run.d)
          let behind = r.get(run.d - 0.49),
            ahead = r.get(run.d + 0.49)
          a = Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0])
          const carScale = 0.056
          const laneX = x + sin(a) * carScale, laneY = y - cos(a) * carScale
          if (c.compact) c.atDisplay(...compactPose(laneX, laneY, a), carScale)
          else c.at(laneX, laneY, a, carScale)
          let h = laneHeight(lane, x, y) / carScale
          c.box(
            0,
            1,
            h + 1.15,
            7,
            3.4,
            2.13,
            past ? '794534' : kn ? '293240' : i % 3 === 0 ? gold : i % 3 === 1 ? wine : mint,
          )
          c.box(-0.4, 1, h + 2.27, 4.1, 3, 1.45, past ? iron : ivory)
          c.rect(0, 1, h + 2.11, 4.28, 3.1, 0.73, coal)
          if (past) {
            c.ball(5, 1, h + 1.38, 4, 1.67, 2, '603c36')
            c.ball(6.8, 1, h + 2.69, 1.78, 1.35, 2, '603c36')
          } else c.ball(3.55, 1, h + 1, 0.56, 2.68, 0.68, kn ? 'f05850' : lamp, 1)
        }
      }
      if (!past && !isolated(v) && !kn && v !== 'city') {
        c.at(648 + ((t * 6.3 + 11) % 121), 680.22, 0, 0.054)
        c.box(0, 0, 2.87, 8, 4, 2.52, gold)
        c.box(0, 0, 4.45, 5, 3.4, 1.71, iron)
        c.box(0, 0, 5.17, 4.3, 3.4, 0.53, gold)
      }
      if (v === 'nml')
        for (let [x, y] of [
          [458, 615],
          [347, 570],
          [314, 818],
          [713, 600],
        ])
          c.at(x, y, 0, sculpt).ball(0, 0, 5, 2 + sin(t * 11), 2, 2, lamp, 1)
      if (v === '1961') {
        c.at(650 + ((t * 5) % 112), 680.65, 0, 0.076)
        c.box(0, 0, 2.22, 14, 5, 4.3, mint)
        c.box(0, 0, 3, 14.1, 5.2, 2, ivory, 0, 1)
        c.box(0, 0, 4.4, 14, 5, 1.14, ivory)
        for (let j = -2; j <= 2; j++) c.rect(j * 2.46, 0, 3, 0.5, 5.41, 2, iron)
      }
      if (v === 'city' || v === 'begins') {
        const vents =
          v === 'city'
            ? [
                [644, 880, 30],
                [677, 874, 67],
                [499, 526, 6],
                [612, 928, 6],
                [706, 559, 5],
              ]
            : [
                [202, 547, 38],
                [190, 488, 24],
                [214, 618, 18],
                [258, 545, 14],
              ]
        for (let [index, [x, y, h]] of vents.entries()) {
          c.at(x, y, 0, sculpt)
          for (let j = 0; j < 6; j++) {
            const k = (t * 0.51 + j * 0.17 + index * 0.33) % 1
            const r = (3.3 + 7 * k) * (1 - ease((k - 0.56) / 0.44)) * ease(k / 0.13) + 0.018
            c.ball(
              13 * k + 1.46 * sin(k * 13),
              -3 * k,
              h + 16 * k,
              r * 1.28,
              r,
              r * 0.82,
              v === 'city' ? '8e8d99' : 'c9b28d',
            )
          }
        }
      }
      if (v === 'city') {
        for (let i = 0; i < 28; i++) {
          let k = (t * 1.2 + i * 0.31) % 1
          c.at(658, 877, 0, sculpt)
          c.ball(8 + sin(i * 8) * k * 14, cos(i) * k * 12, 17 + 22 * k, 0.85, 0.85, 1.7, 'ff953c', 1)
        }
      }
      if (v === 'dark-knight') {
        c.at(602, 567 + ((t * 16) % 76), 1.57, 0.06)
        c.box(0, 0, 2, 9, 4, 3, ivory)
      }
      if (v === 'gaslight')
        for (let [i, p] of this.lamps.entries())
          if ((t + i * 0.45) % 10 < 8) c.at(...p).ball(0, 0, 0.69, 0.22, 0.22, 0.22, lamp, 1)
      if (v === 'beyond')
        for (let i = 0; i < 29; i++) {
          let x = 221 + ((t * 38 + i * 123) % 538),
            y = 380 + ((i * 53) % 453),
            h = 172 + 42 * (i % 2)
          c.at(x, y, 0.07, sculpt)
          c.box(0, 0, h, 10, 4, 3, iron)
          c.box(-3, 0, h, 5, 4.3, 1.2, i % 2 ? 'ff4556' : '43edfc', 0, 1)
          c.ball(2, 0, h + 1.4, 4, 4, 2.3, ivory)
        }
      if (v === 'btas' || kn) {
        let x = 155 + ((t * 14 + 265) % 708),
          y = 517 + 43 * sin(t * 0.16)
        c.at(x, y, 0, sculpt)
        c.ball(0, 0, 156, 92, 31, 33, '8c7b79')
        c.box(-5, 0, 138, 29, 13, 8, iron)
        c.box(-5, 0, 137, 26, 14, 2, lamp, 0, 1)
        c.put('h', -35, 0, 166, 16, 8, 24, wine)
        move('airship', 'Patrol airship', x, y, 156 * sculpt)
      }
      const mill = this.sites.find((o) => o.id === 'ace' || o.id === 'mill')
      if (mill && v !== 'city' && v !== 'modern')
        for (let j = 0; j < 7; j++) {
          let l = (t * 3 + j) % 7
          c.at(mill.x, mill.y, 0, sculpt)
          c.ball((kn ? 19 : 8) + l * 1.62, -6, (kn ? 67 : 47) + l * 2.4, 3 + l, 3 + l, 3 + l, '82aa8b', 0)
        }
    } else {
      if (v === 'rotterdam') {
        let p = tidal.get(tidal.ds[36] + (t - 34.33) * 1.89)
        c.at(...p, sculpt)
        c.ball(0, 0, -1, 12, 5, 3.4, '9e5836')
        c.box(0, 0, 0.51, 7, 3, 0.28, gold)
        c.rect(-3.1, 0, 0.883, 1.42, 3.44, 0.34, '95563c')
        c.cyl(-2.83, 0, 1.41, 1.28, 1.46, '864f3f')
        for (let s of [-1, 1]) {
          const px = 0.32 + 1.96 * sin(t * 3.1)
          c.rod([1, 0], [px, 4.6 * s], 1.31, 0.26, ivory, -0.42)
          c.box(px, 4.66 * s, -0.433, 0.59, 1.43, 0.19, 'c4915d', s * (1 - px) * 0.19)
          for (let j = 0; j < 5; j++)
            c.rod(
              [-4 - j * 1.76, s * (1.1 + j * 0.64)],
              [-5.19 - j * 1.76, s * (1.39 + j * 0.647)],
              -1.71,
              0.14,
              'c0d7d5',
            )
        }
      }
      for (let i = 0; i < 10; i++) {
        let a = t * 0.3 + i,
          x = 486 + 225 * sin(i * 44) + 44 * cos(a),
          y = 674 + 163 * sin(i * 54) + 44 * sin(a)
        c.at(x, y, a, sculpt)
        for (let s of [-1, 1]) c.rod([0, 0], [s * 3, 1], 31, 0.69, ivory, 31 + sin(t * 6 + i) * 2)
      }
    }
    c.flush()
  }
  dispose() {
    this.ridgeCap?.dispose()
    this.interior?.dispose()
    this.air?.dispose()
    this.fabric?.dispose()
    this.map.dispose()
    this.motion.dispose()
  }
}
