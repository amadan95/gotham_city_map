import { Clay, pi, sin, cos } from './clay.ts'
import * as T from 'three'

export const heroCount = 4
export const cast = [
  { name: 'Batman', suit: '3d4551', trim: 'a98d5e', accent: '454f5b', skin: 'c48c70' },
  { name: 'Batgirl', suit: '343442', trim: 'd0a15e', accent: 'a27547', skin: 'd8a182' },
  { name: 'Robin', suit: '8b3438', trim: 'd7ad66', accent: '4f6251', skin: 'cb9477' },
  { name: 'Commissioner Gordon', suit: 'a8835f', trim: 'd7ac80', accent: '773f39', skin: 'be886e' },
  { name: 'The Joker', suit: '694568', trim: '949d4e', accent: 'a89a61', skin: 'e0d5c6' },
  { name: 'Harley Quinn', suit: '843c46', trim: 'cb8885', accent: '2e2e39', skin: 'e0b6a4' },
  { name: 'The Penguin', suit: '39343c', trim: 'c4ae8b', accent: '6d4652', skin: 'c28a70' },
  { name: 'The Riddler', suit: '365c48', trim: '9baa62', accent: '7b577a', skin: 'c99477' },
  { name: 'Mr. Freeze', suit: '415267', trim: '80c8d4', accent: '93aeb8', skin: '9db8c5' },
  { name: 'Bane', suit: '644743', trim: '93ba87', accent: '6e8580', skin: 'b37b60' },
] as const
export const midnight = '182037',
  leather = '342942',
  cream = 'fff1c8',
  white = 'fffaf1',
  metal = '5d7297'
export type Pose = {
  elevation?: number
  bob: number
  run: number
  reach: number
  lift: number
  hit: number
  clock: number
}
type Vec = [number, number, number]
export function segment(c: Clay, a: Vec, b: Vec, w: number, tint: string, m = 0) {
  c.rod([a[0], a[1]], [b[0], b[1]], a[2], w, tint, b[2], m)
}
function between(a: Vec, b: Vec, k: number): Vec {
  return [0, 1, 2].map((i) => a[i] + k * (b[i] - a[i])) as Vec
}
export function gem(c: Clay, x: number, y: number, z: number, scale: number, tint: string) {
  c.put('h', x, y, z + 0.34 * scale, 1.53 * scale, 1.53 * scale, 0.68 * scale, tint, 0.78, 1)
  c.ball(x, y, z, 1.83 * scale, 1.35 * scale, 1.19 * scale, tint)
  c.ball(
    x - 0.36 * scale,
    y + 0.47 * scale,
    z + 0.24 * scale,
    0.56 * scale,
    0.29 * scale,
    0.42 * scale,
    white,
    1,
  )
}
// Fabric, armor and facial inlays share a dynamic triangle buffer per stage.
// Author in shoulder, forward, height coordinates, just like Clay.put.
export class Panels {
  vertices: number[] = []
  geometry = new T.BufferGeometry()
  constructor(c: Clay) {
    const material = new T.ShaderMaterial({
      uniforms: c.mat.uniforms,
      fragmentShader: c.mat.fragmentShader,
      side: T.DoubleSide,
      vertexShader: `attribute vec3 pigment;
      varying vec3 N,W,C; varying float mode;
      void main(){ W=position; N=normal; C=pigment; mode=0.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    })
    const mesh = new T.Mesh(this.geometry, material)
    mesh.frustumCulled = false
    c.group.add(mesh)
  }
  flush() {
    const g = this.geometry
    let buf = (g.getAttribute('position') as T.InterleavedBufferAttribute)?.data
    if (!buf || buf.array.length < this.vertices.length) {
      g.dispose()
      buf = new T.InterleavedBuffer(new Float32Array(this.vertices.length + 6000), 6)
      for (const [i, name] of ['position', 'pigment'].entries())
        g.setAttribute(name, new T.InterleavedBufferAttribute(buf, 3, i * 3))
    }
    buf.array.set(this.vertices)
    buf.needsUpdate = true
    g.setDrawRange(0, this.vertices.length / 6)
    this.vertices.length = 0
  }
}

export function actor(c: Clay, id: number, p: Pose, panels: Panels) {
  const { suit, trim, skin, accent } = cast[id],
    { bob, run, reach, lift, hit, clock, elevation = 0 } = p
  const hero = id < heroCount,
    bat = id < 2,
    girl = id === 1 || id === 5,
    big = id === 9,
    ice = id === 8,
    stout = id === 6,
    clown = id === 4,
    harley = id === 5,
    cop = id === 3,
    puzzle = id === 7,
    robin = id === 2
  const black = '20232d',
    steel = '5c646e',
    gold = 'b39254',
    brown = '53403a',
    red = '963a45',
    cyan = '85d7de'
  const w = [0.94, 0.65, 0.62, 0.74, 0.55, 0.59, 0.98, 0.57, 0.98, 1.18][id],
    leg = [2.88, 2.94, 2.65, 2.78, 3.22, 2.8, 1.92, 3.04, 2.8, 2.64][id]
  const waist = elevation + leg + bob - 0.34 * hit + 0.08 * Math.abs(run),
    shoulder = waist + (stout ? 1.45 : big ? 1.82 : 1.62),
    head = shoulder + (big ? 0.31 : ice ? 0.48 : 0.71)
  const depth = stout ? 0.67 : big ? 0.62 : ice ? 0.55 : girl ? 0.33 : 0.41
  const sway = 0.15 * sin(clock * 4) + 0.35 * run,
    dark = '232a37'
  const oval = (x: number, y: number, z: number, a: number, b: number, d: number, col: string, m = 0) =>
    c.put('o', x, y, z, a, b, d, col, 0, m)
  const line = (a: Vec, b: Vec, r: number, col: string, m = 0) => segment(c, a, b, r, col, m)
  function panel(col: string, ...pts: Vec[]) {
    const rgb = parseInt(col, 16),
      A = c.angle
    for (let i = 2; i < pts.length; i++)
      for (const [x, y, z] of [pts[0], pts[i - 1], pts[i]])
        panels.vertices.push(
          c.origin[0] + x * cos(A) - y * sin(A),
          z,
          c.origin[1] + x * sin(A) + y * cos(A),
          (rgb >> 16) / 255,
          ((rgb >> 8) & 255) / 255,
          (rgb & 255) / 255,
        )
  }
  function armor(x: number, y: number, z: number, wide: number, high: number, col: string, edge: string) {
    const ring: Vec[] = [
      [x - wide * 0.46, y, z + high * 0.28],
      [x - wide * 0.18, y + 0.045, z + high * 0.5],
      [x + wide * 0.36, y, z + high * 0.41],
      [x + wide * 0.5, y - 0.045, z + high * 0.06],
      [x + wide * 0.28, y, z - high * 0.44],
      [x - wide * 0.25, y + 0.01, z - high * 0.47],
      [x - wide * 0.5, y - 0.028, z - high * 0.11],
    ]
    const ridge: Vec = [x - wide * 0.08, y + 0.115, z + high * 0.07]
    for (let i = 0; i < ring.length; i++)
      panel(i < 3 ? edge : col, ridge, ring[i], ring[(i + 1) % ring.length])
  }
  // Tapered sections with independently moving end rings.
  function section(a: Vec, b: Vec, r: number, t: number, col: string, d = 1, n = 10) {
    const ring = ([x, y, z]: Vec, R: number, i: number): Vec => [
      x + R * sin((i * 2 * pi) / n),
      y + R * d * cos((i * 2 * pi) / n),
      z,
    ]
    for (let i = 0; i < n; i++) {
      const l = ring(a, r, i),
        u = ring(b, t, i),
        v = ring(b, t, i + 1),
        k = ring(a, r, i + 1)
      panel(col, l, u, v, k)
      panel(col, a, l, k)
      panel(col, b, u, v)
    }
  }
  const sides = [-1, 1],
    belt = big ? 0.66 : stout ? 0.86 : w * 0.8
  const pants = big || clown ? suit : puzzle ? '304841' : cop ? '423d42' : ice ? '687d90' : '292b32'
  const chest = big ? skin : harley ? black : suit
  oval(0, 0, waist - 0.13, belt * 2, depth * 1.83, 0.82, pants)
  section([0, 0, waist - 0.1], [0, 0, shoulder], belt, w, chest, depth / w)
  oval(0, 0, shoulder - 0.19, w * 2.24, depth * 2.05, 0.91, chest)
  c.cyl(0, 0, shoulder + 0.26, 0.53, 0.73, bat || robin || ice ? black : skin)
  const hands: Vec[] = []
  for (const s of sides) {
    const step = run * s,
      spread = big ? 0.87 : stout ? 0.56 : girl ? 0.36 : id === 0 ? 0.59 : 0.49
    const hip: Vec = [s * belt * 0.56, 0, waist - 0.19],
      knee: Vec = [
        s * (spread * 0.9 + 0.09 * hit),
        0.12 + 0.56 * step,
        elevation + leg * 0.48 + 0.26 * Math.max(step, 0) - 0.14 * hit,
      ],
      foot: Vec = [s * (spread + 0.28 * hit), step * 0.86, elevation + 0.23 + 0.61 * Math.max(0, step)]
    const thigh = big ? 0.47 : ice ? 0.42 : stout ? 0.34 : girl ? 0.245 : 0.31,
      boot = big ? skin : id === 1 ? accent : robin ? accent : harley && s > 0 ? red : ice ? suit : black
    const cloth = harley ? (s < 0 ? red : accent) : pants
    section(hip, knee, thigh * 1.14, thigh * 0.77, cloth)
    oval(...knee, thigh * 1.65, thigh * 1.72, 0.46, cloth)
    const calf = between(knee, foot, 0.27)
    const shin = bat || robin || ice ? boot : cloth
    section(knee, calf, thigh * 0.8, thigh * 0.92, shin)
    section(calf, foot, thigh * 0.92, thigh * 0.63, shin)
    const [x, y, z] = foot
    const shoe = thigh * 1.78
    if (z < 0.4) c.ball(x, y + 0.12, 0.017, shoe * 1.45, 1.09, 0.029, '070c19', 5)
    c.box(x, y + .12, z - .041, shoe, .83, .33, robin ? black : boot)
    if (!big) {
      c.box(x, y + .45, z - .125, shoe * .91, .12, .135, boot)
      c.rect(x, y + .438, z - .174, shoe * .92, .22, .053, '393536')
    }
    if (!big) c.box(x, y + 0.13, z - 0.17, shoe, 0.76, 0.12, black)
    else for (let j = -2; j <= 2; j++) oval(x + j * 0.132, y + 0.44, z - 0.115, 0.15, 0.31, 0.21, skin)
    c.cyl(x, y, z + 0.12, shoe * 1.04, 0.2, big ? steel : boot)
    if (clown) oval(x, y + 0.13, z + 0.06, 0.41, 0.56, 0.21, white)
    if (harley || puzzle) {
      c.cyl(x, y, z + 0.27, 0.39, 0.5, boot)
      for (let j = 0; j < 5; j++)
        line(
          [x - 0.093, y + 0.194, z + 0.085 * j],
          [x + 0.093, y + 0.194, z + 0.085 * j + 0.04],
          0.018,
          'b59580',
        )
    }
    if (clown || cop || puzzle) {
      const stripe = puzzle ? '42715a' : clown ? 'a565ad' : '5c5967'
      for (const [a, b, r, t] of [
        [hip, knee, 1.14, 0.77],
        [knee, calf, 0.8, 0.92],
        [calf, foot, 0.92, 0.63],
      ] as const) {
        for (const f of [-0.45, 0, 0.45])
          line(
            [a[0] + f * r * thigh, a[1] + r * thigh * (1 - Math.abs(f) * 0.23), a[2]],
            [b[0] + f * t * thigh, b[1] + t * thigh * (1 - Math.abs(f) * 0.23), b[2]],
            0.018,
            stripe,
          )
        if (puzzle)
          for (let j = 0; j < 4; j++) {
            const q = between(a, b, j / 4)
            c.cyl(...q, thigh * 2.03 * (r + ((t - r) * j) / 4), 0.032, stripe)
          }
      }
    }
    if (clown && s === 1) c.box(knee[0], knee[1] + 0.195, knee[2], 0.31, 0.05, 0.38, '995583')
    if (harley)
      for (let j = 0; j < 3; j++) {
        const [a, b, h] = between(hip, knee, 0.47 + j * 0.19)
        panel(
          s < 0 ? accent : red,
          [a, b + 0.24, h + 0.14],
          [a + 0.1, b + 0.228, h],
          [a, b + 0.24, h - 0.14],
          [a - 0.1, b + 0.228, h],
        )
      }
    if (bat || robin || ice) {
      const legMetal = id === 1 ? '977240' : robin ? '4b5a51' : '4d5c70'
      const legRim = id === 1 ? 'c5955c' : robin ? '657265' : '67798d'
      const shinFace = between(knee, foot, 0.56)
      armor(shinFace[0], shinFace[1] + thigh * 0.87, shinFace[2], shoe * 1.06, leg * 0.29, legMetal, legRim)
      armor(knee[0], knee[1] + thigh * 0.93, knee[2] + 0.015, shoe * 1.04, 0.44, boot, legRim)
      if (id === 0 || ice) {
        const thighFace = between(hip, knee, 0.43)
        armor(thighFace[0], thighFace[1] + thigh * 0.94, thighFace[2], shoe * 1.13, leg * 0.26,
          id === 0 ? '3f4652' : '526780', legMetal)
      }
      if (id === 0 || ice) {
        const greave = between(calf, foot, 0.52)
        oval(greave[0], greave[1] + 0.13, greave[2], shoe * 0.84, 0.29, 0.78, suit)
        for (const h of [0.13, 0.29]) c.box(x, y + 0.12, z + h, shoe, 0.32, 0.075, steel)
      }
      if (ice || id === 0) {
        c.cyl(...calf, thigh * 1.91, 0.055, ice ? cyan : steel, ice ? 1 : 0)
        if (ice) {
          line([calf[0] + s * 0.32, calf[1], calf[2]], [x + s * 0.31, y, z + 0.22], 0.055, cyan, 1)
          c.box(x, y + 0.25, z + 0.01, 0.76, 0.33, 0.18, steel)
        }
      }
    }
    // Shoulder, elbow and grip. Each prop follows its owner's wrist.
    const active = s === (hero ? 1 : -1) ? reach : 0
    const joint: Vec = [s * w, 0.01, shoulder - 0.08],
      elbow: Vec = [
        s * (w + (clown || harley || cop ? 0.48 : bat ? 0.35 : 0.29) + 0.2 * hit),
        0.08 + 0.16 * run * s,
        shoulder - 0.84 + 0.43 * active + 0.22 * lift,
      ],
      hand: Vec = [
        s * (w + (clown ? -0.04 : big ? 0.6 : 0.23) + 0.75 * active),
        0.32 + 0.33 * active - 0.35 * run * s,
        waist -
          0.01 +
          0.99 * active +
          lift +
          0.32 * hit +
          (harley && s > 0 ? 1.48 : stout && s < 0 ? 0.42 : clown ? 0.28 : 0),
      ]
    if (cop && s < 0) {
      hand[0] = -0.08
      hand[1] = 0.7
      hand[2] = waist + 0.61
    }
    if (puzzle && s < 0) {
      hand[0] = -0.61 - 0.85 * active
      hand[1] = 0.53
      hand[2] = head + 0.27 - active * 1.6
      elbow[2] = shoulder - 0.22
    }
    if (stout && s < 0) hand[0] -= 0.26
    hands.push(hand)
    const sleeve = big || harley ? skin : robin ? black : suit,
      bracer = big
        ? steel
        : id === 1
          ? accent
          : robin
            ? accent
            : harley
              ? s < 0
                ? red
                : black
              : id === 0
                ? black
                : sleeve
    const arm = big ? 0.44 : ice ? 0.33 : stout ? 0.29 : girl ? 0.18 : 0.215
    line(joint, elbow, arm * 1.86, sleeve)
    oval(...joint, arm * 2.48, arm * 2.32, arm * 2.56, harley ? white : chest)
    if (bat || robin || ice) {
      const [x, y, z] = joint
      armor(x + s * arm * 0.11, y + arm * 1.16, z, arm * 2.44, arm * 2.2,
        id === 0 ? '4d535f' : id === 1 ? '35394e' : ice ? '3a526b' : 'a83840',
        id === 0 ? '646c7b' : id === 1 ? '444b63' : ice ? '5a708d' : 'ca5759')
    }
    oval(...between(joint, elbow, 0.56), arm * 2.14, arm * 2.06, arm * 2.45, sleeve)
    oval(...elbow, arm * 1.88, arm * 1.91, arm * 1.95, sleeve)
    line(elbow, hand, arm * 1.62, bracer)
    line(between(elbow, hand, 0.12), between(elbow, hand, 0.78), arm * 2.04, bracer)
    line(
      between(elbow, hand, 0.78),
      between(elbow, hand, 0.93),
      arm * 2.1,
      clown ? gold : big ? brown : ice ? steel : bracer,
    )
    oval(
      ...hand,
      arm * 1.79,
      arm * 1.81,
      arm * 2.13,
      stout ? (s > 0 ? cream : skin) : cop ? brown : clown ? 'a486b9' : big || harley ? skin : black,
    )
    if (cop || stout || bat || robin) {
      line(
        between(elbow, hand, 0.68),
        between(elbow, hand, 0.81),
        arm * 2.27,
        cop ? 'd6a675' : stout ? '51413a' : id === 1 ? gold : steel,
      )
    }
    if (stout && s > 0)
      for (let j = -1; j < 2; j++) c.cyl(hand[0], hand[1], hand[2] + j * 0.092, 0.514, 0.025, 'c8a983')
    if (bat || robin || ice) {
      const [x, y, z] = between(elbow, hand, 0.53)
      armor(x, y + arm * 1.09, z, arm * 2.34, 0.59,
        id === 1 ? '9f733b' : robin ? '465b50' : '384759',
        id === 1 ? 'c79a59' : robin ? '6d8270' : '69778c')
    }
    if (bat)
      for (let j = 0; j < 3; j++) {
        const [a, b, h] = between(elbow, hand, 0.26 + j * 0.21)
        panel(bracer, [a + s * 0.13, b, h - 0.14], [a + s * 0.43, b, h + 0.28], [a + s * 0.13, b, h + 0.1])
      }
    if (ice || big) {
      for (const f of [0.2, 0.61])
        line(between(elbow, hand, f), between(elbow, hand, f + 0.1), arm * 2.19, big ? brown : black)
      oval(hand[0], hand[1] + arm, hand[2] + 0.35, 0.21, 0.1, 0.21, big ? trim : cyan, 1)
    }
    if (ice)
      line([joint[0] + s * 0.31, 0.11, joint[2]], [elbow[0] + s * 0.27, 0.18, elbow[2]], 0.064, cyan, 1)
  }
  if (bat || robin) {
    const lining = robin ? 'a58146' : id === 1 ? '514856' : '353d4b'
    const cloth = robin ? '63513e' : dark
    const cape = (i: number, t: number): Vec => {
      const pleat = cos(i * pi / 2)
      const fullness = robin ? 1.37 : girl ? 1.24 : 2.13
      const hem = robin ? 1.64 : girl ? .83 : .39
      return [
        (i / 8) * (w * (1 - t) + t * fullness) + sway * t * t,
        -.24 - t * (.46 + lift * .47 + .19 * pleat) - .24 * sin(t * pi),
        shoulder + .11 + t * (elevation + hem - shoulder) +
          t * t * (.24 * pleat + .16 * sin(i + clock * 3)),
      ]
    }
    for (let i = -8; i < 8; i++) {
      for (const [top, bottom] of [[0, .41], [.41, .75], [.75, 1]]) {
        panel(i % 4 === 0 || i % 4 === 3 ? lining : cloth,
          cape(i, top), cape(i + 1, top), cape(i + 1, bottom), cape(i, bottom))
      }
      line(cape(i, 1), cape(i + 1, 1), .052, cloth)
    }
    for (const s of sides)
      line([s * w * .89, -.1, shoulder + .18], [s * .24, depth + .11, shoulder - .13], .155, lining)
  }
  if (bat || robin || big || ice) {
    for (const s of sides) {
      if (big) {
        oval(s * w * 0.43, depth * 0.71, shoulder - 0.26, w * 1.09, depth * 0.94, 0.73, chest)
        for (let j = 0; j < 3; j++)
          armor(s * w * 0.25, depth * (0.83 - j * 0.055), shoulder - 0.72 - j * 0.29,
            w * 0.62, 0.31, 'b06d52', 'ca8a68')
      } else {
        const light = id === 0 ? '727985' : id === 1 ? '3f455a' : ice ? '516881' : 'c04f50'
        armor(s * w * 0.43, depth * 1.11, shoulder - 0.285, w * 1.13, 0.68, chest, light)
        for (let j = 0; j < 3; j++)
          armor(s * w * 0.27, depth * (1.05 - j * 0.065), shoulder - 0.73 - j * 0.287,
            w * (0.63 - j * 0.07), 0.266, chest, light)
      }
      if (bat) {
        const mark = id === 0 ? '090c16' : trim
        panel(
          mark,
          [0, depth * 1.52, shoulder - 0.46],
          [s * 0.16 * w, depth * 1.52, shoulder - 0.21],
          [0, depth * 1.52, shoulder - 0.135],
        )
        const wing = [
          [0, -0.23],
          [0.11, -0.06],
          [0.29, -0.09],
          [0.48, 0.025],
          [0.81, 0.01],
          [0.58, 0.22],
          [0.14, 0.12],
          [0.09, 0.22],
          [0.07, 0.1],
          [0, 0.1],
        ]
        for (let j = 1; j < wing.length; j++) {
          const point = ([a, h]: number[]): Vec => [s * a * w, depth * 1.52 - 0.04 * a, shoulder - 0.23 + h]
          panel(mark, point([0.17, 0.02]), point(wing[j - 1]), point(wing[j]))
        }
      }
      if (ice)
        for (let j = 0; j < 2; j++)
          line(
            [s * 0.88, 0.65, shoulder + 0.08 - j * 0.16],
            [s * 0.16, 0.76, shoulder - 0.49 - j * 0.13],
            0.079,
            cyan,
            1,
          )
    }
    section(
      [0, 0, waist - 0.11],
      [0, 0, waist + 0.12],
      belt * 1.1,
      belt * 1.1,
      big ? brown : ice ? black : gold,
      depth / belt,
    )
    for (let j = -2; j <= 2; j++)
      c.box(
        j * belt * 0.43,
        depth * (1.09 - 0.085 * j * j),
        waist,
        0.21,
        0.19,
        0.29,
        big ? brown : ice ? steel : gold,
      )
    oval(0, depth * 1.2, waist, 0.4, 0.17, 0.32, big ? steel : ice ? black : trim)
    if (big || ice) oval(0, depth * 1.33, waist, 0.2, 0.08, 0.19, cyan, 1)
    if (robin) {
      const r: Vec = [0.22, 0.53, shoulder - 0.23]
      oval(...r, 0.32, 0.07, 0.32, black)
      const pts = [
        [0, 0],
        [0, 0.18],
        [0.11, 0.18],
        [0.11, 0.1],
        [0, 0.1],
        [0.12, 0],
      ]
      for (let i = 1; i < pts.length; i++) {
        const pt = ([a, h]: number[]): Vec => [0.17 + a, 0.58, r[2] - 0.09 + h]
        line(pt(pts[i - 1]), pt(pts[i]), 0.031, gold)
      }
      const [x, y, z] = hands[0]
      line([x - 0.84, y + 0.06, z - 2.17], [x + 1.74, y - 1.13, z + 2.98], 0.102, brown)
    }
  }
  if (cop || clown || stout || puzzle) {
    const vest = cop ? pants : clown ? 'b18b49' : stout ? accent : '383341',
      front = depth + 0.045
    oval(0, depth * 0.78, waist + 0.76, w * 1.41, depth * 0.66, 1.96, vest)
    for (const s of sides) {
      if (!puzzle) {
        const end = elevation + (cop ? 0.48 : stout ? 1.14 : 1.21)
        const outer: Vec = [s * (w + 0.23) + sway * 0.45, 0.02, end],
          inner: Vec = [s * w * 0.59 + sway * 0.4, 0.62, end + 0.15]
        panel(suit, [s * w, 0.02, shoulder], [0, -0.38, shoulder], [0, -0.46, end + 0.65], outer)
        if (!clown) {
          const seam: Vec = [s * w * 0.51, depth + 0.095, waist]
          panel(suit, [s * w, 0.03, shoulder], seam, inner, outer)
          const fold: Vec = [s * (w + 0.12), 0.48, waist]
          const hem: Vec = [outer[0], 0.44, end]
          panel(suit, seam, fold, hem, inner)
          panel(cop ? '896c54' : '4c3a44', fold, outer, hem)
          line(outer, inner, .062, cop ? '785e4b' : '4d3d44')
          if (cop) {
            line([s * .32, .59, waist + .17], [s * .63, .55, waist + .27], .077, brown)
            line([s * .37, .56, waist - .38], [s * .64, .54, waist - .16], .071, 'c09973')
          }
          line(seam, inner, 0.039, cop ? '8e5b39' : '413b43')
        } else {
          const tail: Vec = [s * .43 + .28 * sway, -.35 - .18 * lift, end + .38]
          panel(suit, [s * w * .7, 0, waist], [s * .1, -.37, waist], tail, outer)
          line([s * .28, -.37, waist - .18], tail, .052, '95718e')
        }
      }
      panel(
        suit,
        [s * w, 0.05, shoulder],
        [s * w * 0.52, front, shoulder],
        [s * w * 0.35, front, waist - 0.18],
        [s * w, 0.08, waist - 0.14],
      )
      const lapel = cop ? 'c19b73' : stout ? '6a5152' : clown ? '96718b' : '5d7760'
      panel(
        lapel,
        [s * 0.28, front + 0.11, shoulder + 0.22],
        [s * w * 0.91, front + 0.04, shoulder - 0.25],
        [s * w * 0.36, front + 0.1, waist + 0.28],
      )
      if (stout)
        for (let j = 0; j < 6; j++)
          oval(s * (0.16 + 0.035 * sin(j * 2)), 0.753, waist + 0.12 + j * 0.135, 0.07, 0.035, 0.093, 'b26c64')
      if (stout)
        for (let j = 0; j < 6; j++)
          oval(
            s * (0.49 + j * 0.07),
            0.53 - j * 0.04,
            shoulder - j * 0.065,
            0.41,
            0.44,
            0.46,
            j % 2 ? '51403a' : '624f44',
          )
      if (clown || cop)
        for (let j = 0; j < 3; j++)
          line(
            [s * (0.33 + j * 0.078), front - 0.03 * j, waist - 0.12],
            [s * (0.44 + j * 0.08), front - 0.04 * j, shoulder - 0.23],
            0.014,
            clown ? 'ba70b3' : 'd4a173',
          )
      if (cop || stout)
        panel(
          white,
          [0, front + 0.07, shoulder - 0.56],
          [s * 0.37, front, shoulder + 0.11],
          [0, front + 0.08, shoulder + 0.13],
        )
      if (clown || puzzle)
        oval(s * 0.13, front + 0.125, shoulder - 0.09, 0.34, 0.13, 0.23, puzzle ? accent : '2ba547')
      if (puzzle)
        line([s * 0.28, front + 0.03, shoulder], [s * 0.17, front + 0.05, waist + 0.05], 0.061, accent)
    }
    for (let j = 0; j < 5; j++) oval(0, front + 0.04, waist + 0.21 * j, 0.065, 0.058, 0.068, gold)
    if (cop) {
      line([0, 0.57, shoulder + 0.04], [0, 0.55, shoulder - 0.54], 0.141, accent)
      c.box(0, 0.53, waist + 0.88, 1.15, 0.08, 0.097, brown)
      c.box(0.12, 0.59, waist + 0.88, 0.16, 0.04, 0.14, gold)
      oval(-0.32, 0.46, waist - 0.25, 0.24, 0.12, 0.31, gold)
    }
    if (clown) {
      for (let j = 0; j < 6; j++)
        oval(
          -0.4 + 0.096 * cos((j * pi) / 3),
          0.53,
          shoulder - 0.39 + 0.096 * sin((j * pi) / 3),
          0.13,
          0.11,
          0.13,
          cream,
        )
      oval(-0.4, 0.6, shoulder - 0.39, 0.09, 0.07, 0.09, gold)
      for (let j = 0; j < 16; j++)
        oval(0.14 + 0.029 * j, 0.38, waist - 0.13 - 0.24 * sin((pi * j) / 15), 0.049, 0.047, 0.061, gold)
    }
    if (puzzle)
      for (const s of sides)
        for (let j = 0; j < 4; j++) {
          const x = s * (0.36 + 0.024 * j),
            z = waist + 0.35 * j
          for (let k = 0; k < 9; k++)
            oval(
              x + 0.055 * cos(k * 0.5 - 1),
              0.49,
              z + 0.145 + 0.062 * sin(k * 0.5 - 1),
              0.035,
              0.034,
              0.035,
              trim,
            )
          oval(x, 0.49, z + 0.015, 0.042, 0.03, 0.041, trim)
        }
  }
  if (harley) {
    for (const s of sides) {
      oval(s * 0.235, 0.265, shoulder - 0.35, 0.55, 0.41, 0.55, s < 0 ? red : black)
      line([s * 0.41, 0.35, shoulder - 0.39], [s * 0.44, 0.14, shoulder + 0.14], 0.084, brown)
    }
    for (let i = 0; i < 5; i++) {
      const z = waist + 0.04 - i * 0.16,
        r = 0.55 + i * 0.09
      section(
        [0, 0, z],
        [0, 0, z - 0.24],
        r * 0.77,
        r,
        i === 0 || i === 4 ? 'c7a595' : i % 2 ? '382731' : '5d3d49',
        0.82,
        24,
      )
      for (let j = 0; j < 20; j++) {
        const a = (j * pi) / 10
        panel(
          i === 0 || i === 4 ? 'd3b9a9' : j < 10 ? red : '393542',
          [r * 0.76 * sin(a), r * 0.62 * cos(a), z],
          [r * 1.06 * sin(a - 0.09), r * 0.91 * cos(a - 0.09), z - 0.24],
          [r * 1.06 * sin(a + 0.09), r * 0.91 * cos(a + 0.09), z - 0.24],
        )
      }
    }
    for (const h of [0.3, 0.91])
      for (let j = -3; j <= 3; j++)
        oval(0.132 * j, 0.36 - 0.013 * j * j, waist + h, 0.059, 0.07, 0.064, white)
    const [x, y, z] = hands[1]
    for (let j = 0; j < 10; j++) {
      const pt = (k: number): Vec => [x + 0.36 - 0.318 * k, y - 0.094 * k, z - 0.16 + 0.13 * k]
      line(pt(j), pt(j + 1), 0.102 + j * 0.021, j % 2 ? white : red)
    }
  }
  if (stout) {
    const [x, y, z] = hands[0]
    line([x, y, z], [x, y, elevation], 0.059, metal)
    section([x, y, z - 0.38], [x, y, elevation + 0.15], 0.23, 0.048, black)
    oval(x, y + 0.06, z - 0.12, 0.41, 0.38, 0.33, steel)
    line([x, y + 0.17, z - 0.12], [x - 0.45, y + 0.22, z - 0.21], 0.099, gold)
    oval(x - 0.1, y + 0.25, z - 0.1, 0.065, 0.05, 0.065, red)
  }
  if (puzzle) {
    const [x, y, z] = hands[1]
    line([x, y, z], [x + 0.32, y + 0.25, z - 0.88], 0.18, steel)
    line([x - 0.12, y, z + 0.13], [x + 0.1, y + 0.1, z - 0.21], 0.135, brown)
    line([x + 0.05, y, z - 0.11], [x + 0.32, y + 0.25, z - 0.83], 0.085, black)
    line([x + 0.08, y, z - 0.02], [x + 0.2, y + 0.13, z - 0.32], 0.055, gold)
    for (let i = 0; i < 18; i++)
      oval(x + 0.04 * i, y, z - 0.11 * sin(i * 0.32) - 0.025 * i, 0.06, 0.06, 0.077, gold)
    line([x + 0.68, y, z - 0.33], [x + 0.54, y, z - 0.28], 0.055, gold)
  }
  if (ice) {
    const [x, y, z] = hands[0]
    line([x, y, z], [x - 0.56, y + 0.66, z - 0.11], 0.45, steel)
    oval(x - 0.56, y + 0.67, z - 0.11, 0.38, 0.37, 0.38, cyan, 1)
  }
  // Head and accessories
  const f = big ? 0.51 : stout ? 0.32 : robin ? 0.21 : 0.105,
    mask = bat || big ? black : skin
  if (robin) {
    oval(0, -0.06, head + 0.015, 1.23, 1.28, 1.49, black)
    for (const s of sides) {
      panel(
        '21263a',
        [0, 0.54, head + 0.55],
        [s * 0.62, 0.35, head - 0.21],
        [s * 0.49, 0.09, head + 0.43],
        [0, 0.04, head + 0.75],
      )
      panel(
        black,
        [s * 0.62, 0.35, head - 0.21],
        [s * 0.37, 0.51, head + 0.19],
        [s * 0.38, 0.45, head - 0.56],
      )
      line([0, 0.47, shoulder - 0.05], [s * 0.63, 0.17, shoulder + 0.19], 0.17, black)
    }
    oval(0, 0.54, shoulder - 0.06, 0.22, 0.12, 0.154, gold)
  }
  oval(0, f, head, 0.91, 0.89, 1.13, mask)
  oval(0, f + 0.087, head - 0.205, stout ? 0.91 : 0.739, 0.736, 0.748, bat ? skin : mask)
  if (bat) oval(0, f + 0.042, head + 0.138, 0.946, 0.96, 0.923, black)
  if (big) oval(0, f + 0.315, head - 0.098, 0.672, 0.34, 0.79, 'd8b48f')
  const face = f + 0.512
  if (bat || clown || puzzle || cop || harley) {
    for (const s of sides) {
      const cheek = clown ? 'e0d6ce' : id === 0 ? 'c58b6c' : skin
      const shadow = clown ? 'c7b9b6' : cop ? '975f50' : 'aa705c'
      const nose: Vec = [s * 0.063, face + 0.021, head - 0.199]
      const jaw: Vec = [s * 0.23, face - 0.071, head - 0.388]
      const edge: Vec = [s * 0.352, face - 0.139, head - 0.146]
      panel(cheek, nose, edge, [s * 0.174, face - 0.033, head - 0.27])
      panel(shadow, jaw, [s * 0.174, face - 0.033, head - 0.27], edge)
    }
  }
  for (const s of sides) {
    if (bat) {
      c.put('k', s * .337, f - .05, head + .53, .28, .34, id === 0 ? .64 : .94, black)
      panel('424754', [s * .42, f + .2, head + .46], [s * .36, f + .25, head + .08],
        [s * .25, face, head + .12], [s * .31, face - .13, head + .35])
    }
    if (id === 1)
      for (let j = 0; j < 3; j++) {
        const a: Vec = [s * 0.29, -0.19, head + 0.22],
          b: Vec = [s * (0.52 + 0.066 * j), -0.19, head - 0.35]
        line(a, b, 0.28, '822e20')
        section(
          b,
          [s * (0.43 + 0.13 * j) + sway, -0.28, shoulder - 0.67 + 0.23 * j],
          0.193,
          0.015,
          j % 2 ? '762817' : '9c4023',
        )
      }
    if (clown)
      for (let i = 0; i < 4; i++) {
        const a: Vec = [s * i * 0.103, f + 0.19, head + 0.356 - 0.023 * i * i]
        const b: Vec = [s * (0.09 + i * 0.15), f + 0.09, head + 0.874 - 0.038 * i * i]
        const ridge = between(a, b, 0.46)
        section(a, ridge, 0.192, 0.16, i % 2 ? '44892c' : '62a931', 1.08, 5)
        section(ridge, b, 0.16, 0.012, i % 2 ? '5ba237' : '7ec048', 1.08, 5)
      }
    if (harley) {
      const hair = 'f0bd5c'
      oval(0, f - 0.024, head + 0.298, 0.964, 0.96, 0.694, hair)
      const a: Vec = [s * 0.37, f, head + 0.35],
        b: Vec = [s * 0.68, f, head + 0.47],
        d: Vec = [s * 0.81, f, head + 0.08]
      line(a, b, 0.27, hair)
      oval(...b, 0.38, 0.39, 0.38, hair)
      line(b, d, 0.33, hair)
      section(d, [s * 0.92 + sway, f + 0.1, head - 0.47], 0.17, 0.025, s > 0 ? red : black)
      oval(...a, 0.28, 0.36, 0.36, s > 0 ? black : red)
    }
    const x = s * 0.177
    if (bat || robin || big || puzzle || harley || clown || ice)
      oval(
        x,
        face - 0.042,
        head,
        0.416,
        0.14,
        ice ? 0.33 : 0.242,
        puzzle ? '14512b' : harley || clown ? '493640' : '090d17',
      )
    if (ice) oval(x, face + 0.042, head, 0.216, 0.092, 0.213, 'bf675d', 1)
    else {
      panel(
        white,
        [x - s * 0.112, face + 0.04, head - 0.008],
        [x + s * 0.119, face + 0.03, head + 0.056],
        [x + s * 0.054, face + 0.042, head - 0.04],
        [x - s * 0.061, face + 0.044, head - 0.044],
      )
      if (id !== 0 && !robin) oval(x, face + 0.052, head, 0.062, 0.026, 0.071, big ? red : black)
      line(
        [s * 0.055, face + 0.038, head + 0.038],
        [s * 0.315, face + 0.017, head + 0.143],
        0.052,
        clown ? '398525' : cop ? '928480' : black,
      )
    }
    if (cop || (stout && s === 1)) {
      for (let i = 0; i < 12; i++) {
        const pt = (j: number): Vec => [
          x + 0.156 * cos((j * pi) / 6),
          face + 0.08,
          head + 0.127 * sin((j * pi) / 6),
        ]
        line(pt(i), pt(i + 1), 0.026, cop ? black : gold)
      }
    }
    if (cop) line([0, face + 0.025, head - 0.217], [s * 0.205, face, head - 0.292], 0.093, white)
  }
  c.put('h', 0, face, head - 0.092, 0.153, 0.218, 0.253, bat ? black : big ? cream : skin)
  if (clown || harley || puzzle) {
    const smile = clown ? 0.305 : 0.212
    for (let i = -6; i < 6; i++) {
      const pt = (k: number): Vec => [
        (smile * k) / 6,
        face - 0.016 - 0.002 * k * k,
        head - 0.33 + 0.0039 * k * k,
      ]
      line(pt(i), pt(i + 1), clown ? 0.115 : 0.036, puzzle ? brown : red)
      if (clown)
        line(
          [pt(i)[0], pt(i)[1] + 0.05, pt(i)[2]],
          [pt(i + 1)[0], pt(i + 1)[1] + 0.05, pt(i + 1)[2]],
          0.049,
          cream,
        )
    }
  } else oval(0, face - 0.028, head - 0.322, 0.274, 0.042, big ? 0.151 : 0.034, big ? black : brown)
  if (cop || stout || puzzle) {
    const hat = cop ? '805133' : stout ? black : suit,
      h = head + 0.355
    c.cyl(0, f, h, 1.43, 0.072, hat)
    for (const s of sides)
      line([s * 0.38, f + 0.2, h + 0.027], [s * 0.67, f + 0.18, h + 0.105], 0.049, hat)
    if (puzzle) oval(0, f, h + 0.122, 1.01, 1, 0.818, hat)
    else section([0, f, h], [0, f, h + (cop ? 0.4 : 0.82)], 0.47, cop ? 0.364 : 0.546, hat)
    c.cyl(0, f, h + 0.104, 1.026, 0.157, puzzle ? accent : stout ? steel : brown)
  }
  if (ice) {
    c.cyl(0, f, head - 0.435, 1.42, 0.246, black)
    oval(0, f, head + 0.443, 1.37, 1.37, 0.551, suit)
    for (const s of sides) {
      armor(s * 0.53, f + 0.4, head - 0.35, 0.39, 0.41, '2a3b50', '57758c')
      line([s * 0.27, f - 0.32, head + 0.71], [s * 0.39, f + 0.21, head + 0.57], 0.067, cyan, 1)
    }
    c.ball(0, f, head, 1.51, 1.58, 1.49, '79b5ca', 5)
  }
  if (big) {
    for (const side of sides) {
      line([side * 0.86, 0.49, shoulder + 0.25], [side * 0.53, 0.74, shoulder - 0.53], 0.153, brown)
      line([side * 0.78, 0.58, shoulder + 0.08], [side * 0.71, 0.64, shoulder - 0.08], 0.193, steel)
    }
    for (const s of sides) {
      line([s * .89, .32, shoulder + .23], [s * .5, .71, shoulder - .88], .24, brown)
      c.box(s * .52, .73, shoulder - .83, .32, .22, .25, steel)
      c.box(s * .51, f + .33, head - .18, .17, .25, .55, '3f444a')
    }
    c.box(0, f + .48, head - .16, .39, .24, .37, black)
    for (let j = -1; j <= 1; j++) c.rect(.09 * j, f + .618, head - .16, .035, .062, .22, steel)
    c.cyl(0, -0.53, head - 0.1, 1.41, 1.63, steel)
    c.cyl(0, -0.53, head + 0.64, 1.43, 0.135, trim, 1)
    for (let i = 0; i < 24; i++)
      oval(0.694 * cos((i * pi) / 12), 0.31, head + 0.66 * sin((i * pi) / 12), 0.32, 0.39, 0.32, steel)
    for (const s of sides)
      for (const outer of [true, false]) {
        const hose = (j: number): Vec => {
          const t = j / 20
          return [
            s * (outer ? 0.32 + 1.21 * sin(t * pi * 0.75) : 0.17 + 0.16 * sin(t * pi)),
            -0.56 + t * (outer ? 1 : 1.14),
            head + 0.47 + (outer ? 1.11 : 0.91) * sin(pi * t) - (outer ? 0.8 : 0) * t,
          ]
        }
        for (let i = 0; i < 20; i++)
          line(hose(i), hose(i + 1), outer ? 0.164 : 0.133, i % 5 === 2 ? '61a978' : '432a30')
      }
  }
  return hands[hero ? 1 : 0]
}
