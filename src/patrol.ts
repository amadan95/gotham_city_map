import { type Sighting, sightingPose } from './sightings.ts'
import { extraZoom, parkRow, atSite } from './scale.ts'
import * as T from 'three'
import { Engine, Clay, clamp, cos, ease, mix, pi, tau, sin, type P } from './clay.ts'
import { actor, Panels, cast, gem, segment, midnight, white, cream, metal, type Pose } from './cast.ts'
import { inside, old, wild, type Id } from './data.ts'
import type { World } from './world.ts'

export const episodes = [
  {
    thief: 4,
    hero: 0,
    crime: 'Laughing gas scare',
    save: 'Gas dispersed',
    location: 'Park Row',
    site: parkRow(0, 24),
    z: 16.48,
  },
  {
    thief: 5,
    hero: 1,
    crime: 'Jewel heist',
    save: 'Jewel recovered',
    location: 'Diamond District',
    site: atSite(620, 535, 0, 31),
    z: 16.08,
  },
  {
    thief: 6,
    hero: 0,
    crime: 'Vault break-in',
    save: 'Vault secured',
    location: 'Old Gotham',
    site: atSite(403, 815, 5, 25),
    z: 16.07,
  },
  {
    thief: 7,
    hero: 2,
    crime: 'Power cut',
    save: 'Power restored',
    location: 'Clock Tower',
    site: atSite(390, 887, 0, 24),
    z: 16.18,
  },
  {
    thief: 8,
    hero: 1,
    crime: 'Frozen water main',
    save: 'Main thawed',
    location: 'Civic Square',
    site: atSite(492, 841, 1, 27),
    z: 16.28,
  },
  {
    thief: 9,
    hero: 3,
    crime: 'Barricade breach',
    save: 'Barricade secured',
    location: 'GCPD',
    site: atSite(551, 813, 0, 24),
    z: 16.2,
  },
] as const
export const seconds = 7
export function patrolTime(t: number) {
  const tick = Math.floor(t / seconds),
    n = tick % episodes.length,
    beat = t - tick * seconds,
    scene = episodes[n]
  return {
    tick,
    n,
    beat,
    scene,
    crime: beat < 2.52,
    won: beat >= 4.76,
    phase: beat < 2.52 ? 'crime' : beat < 4.76 ? 'pursuit' : 'caught',
  }
}
// Every shot is framed on the sidewalk in front of the building. Travel between
// sites happens during the landing and take-off, with no jump in camera position.
export function patrolCamera(t: number, mobile: boolean) {
  const { beat, n } = patrolTime(t)
  function shot(i: number, s: number) {
    const { site, z } = episodes[i]
    const yaw = i === 1 ? 0.24 + 0.06 * sin(0.47 * s) : 0.17 * sin(i * 2 + 0.47 * s)
    const zoom = z + extraZoom + (mobile ? -0.53 : 0) + 0.18 * ease((s - 1.8) / 3.2)
    const shift = 660 * 2 ** (13 - zoom) * (mobile ? 0.24 : 0.31)
    return [site[0] - sin(yaw) * shift, site[1] - cos(yaw) * shift, zoom, yaw, 15]
  }
  const cam = shot(n, beat)
  if (n === 0 || beat > 1.05) return cam
  const prev = shot(n - 1, seconds),
    blend = ease(beat / 1.05)
  const frame = cam.map((x, i) => mix(prev[i], x, blend))
  frame[2] -= 4.35 * sin(blend * pi)
  return frame
}
const actorFS = `
varying vec3 N,W,C;
varying float mode;
uniform float opacity,day;
float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
void main(){
 vec3 n=normalize(cross(dFdx(W),dFdy(W)));
 n=mat3(1.,0.,0.,0.,.969,.247,0.,-.247,.969)*n;
 vec3 L=normalize(vec3(-.6,.9,.85));
 float key=max(0.,dot(n,L));
 float rim=pow(1.-abs(n.z),2.);
 vec3 shade=mix(vec3(.54,.54,.66),vec3(.65,.58,.55),day);
 vec3 c=C*(shade+key*vec3(.59,.59,.53));
 c+=vec3(.105,.14,.2)*rim+vec3(.072,.056,.04)*pow(key,10.);
 c*=.82+.18*smoothstep(.1,2.6,W.y);
 c*=1.-.2*exp(-12.*pow(abs(W.y-3.05),2.))*(1.-smoothstep(.4,1.1,W.z));
 c+=.016*(hash(gl_FragCoord.xy)-.5);
 if(mode==1.)c=C*1.04;
 float a=opacity;
 if(mode==5.){c=C;a*=.34;}
 gl_FragColor=vec4(c,a);
}`
export type Footprint = { x: number; y: number; w: number; h: number; id: string }
const pulse = (s: number, from: number, to: number, fall: number) =>
  ease((s - from) / fall) * ease((to - s) / fall)
function shadow(c: Clay, x: number, y: number, w: number, d: number) {
  c.at().ball(x, y, 0.025, w * 1.12, d * 1.34, 0.04, '12162b', 5)
  c.ball(x, y, 0.036, w * 0.7, d * 0.73, 0.04, '12162b', 5)
}
function ring(c: Clay, x: number, y: number, z: number, r: number, col: string, thick = 0.12, tilt = 0.12) {
  for (let j = 0; j < 24; j++) {
    const a = (j * pi) / 12,
      b = a + pi / 12
    segment(
      c,
      [x + r * cos(a), y + r * sin(a), z + tilt * r * sin(a)],
      [x + r * cos(b), y + r * sin(b), z + tilt * r * sin(b)],
      thick,
      col,
      1,
    )
  }
}
function sparks(c: Clay, x: number, z: number, s: number, col: string, amp = 1) {
  if (s <= 0 || s >= 1) return
  for (let j = 0; j < 11; j++) {
    const a = (tau * j) / 11,
      speed = amp * (2.1 + 0.8 * sin(j * 7)),
      k = Math.sqrt(s)
    const point = (r: number): [number, number, number] => [
      x + r * speed * cos(a),
      0.7,
      z + r * speed * sin(a) + s * (1 - s) * 2.1,
    ]
    segment(c, point(k), point(k * 0.71), 0.16 * (1 - s), j % 2 ? cream : col, 1)
  }
}
function prop(c: Clay, id: number, s: number, bad: number) {
  const x = 0,
    y = -0.6,
    tint = cast[id].trim
  c.at()
  shadow(c, x, y, 3.56, 2.48)
  if (id === 5) {
    c.cyl(x, y, 0.36, 1.97, 0.62, midnight)
    c.cyl(x, y, 1.14, 1.37, 1.32, metal)
    c.cyl(x, y, 1.79, 2.07, 0.32, cream)
    c.cyl(x, y, 2, 1.95, 0.22, 'ab2757')
    const dx = mix(0, 1.37, bad)
    gem(c, dx, y + bad * 0.81, 2.75 + bad * 0.65 + sin(bad * pi) * 1.4, 0.83, '46e8ec')
    const glow = (s * 2) % 1
    if (s < 2 || s > 5) sparks(c, dx, 2.99, glow, tint, 0.63)
  }
  if (id === 6) {
    c.box(0, y, 1.58, 3, 2.29, 3.16, midnight)
    for (let j = 0; j < 3; j++) c.box(0, y + 0.96, 0.56 + 0.68 * j, 1.8, 0.64, 0.43, 'ffb531')
    c.at(-1.34, y + 1.22, bad * 1.94)
    c.box(1.37, 0, 1.56, 2.77, 0.39, 2.84, metal)
    c.ball(1.47, 0.24, 1.56, 1.65, 0.24, 1.65, midnight)
    for (let j = 0; j < 6; j++) {
      let a = (j * pi) / 3 + bad * 4.71
      segment(c, [1.47, 0.47, 1.55], [1.47 + 0.67 * cos(a), 0.47, 1.55 + 0.67 * sin(a)], 0.19, cream)
    }
    c.ball(1.47, 0.54, 1.55, 0.53, 0.42, 0.53, tint)
    c.at()
    const loot = pulse(s, 1.46, 4.97, 0.72)
    if (loot > 0) {
      c.box(
        1.63 * loot,
        0.66,
        1.74 + 1.65 * sin(loot * pi) + 0.3 * loot,
        1.47,
        0.68,
        0.47,
        'ffd669',
        loot * 0.18,
        1,
      )
    }
    c.at()
    sparks(c, 0.34, 1.7, (s - 1.03) / 0.71, tint)
  }
  if (id === 7) {
    for (const side of [-1, 1]) {
      const x = side * 6.68
      c.cyl(x, -1.64, 2.47, 0.16, 4.94, midnight)
      c.cyl(x, -1.64, 0.49, 0.52, 0.98, midnight)
      c.ball(x, -1.64, 5.19, 0.86, 0.86, 1.22, bad > 0.43 ? '344355' : 'ffdd79', bad > 0.43 ? 0 : 1)
      c.put('k', x, -1.64, 5.81, 1.12, 1.12, 0.66, metal)
    }
    c.box(0, y, 1.45, 2.27, 1.52, 2.9, metal)
    c.box(0, 0.18, 1.48, 1.87, 0.25, 2.43, midnight)
    for (let j of [-1, 1]) {
      c.cyl(j * 0.67, y, 3.24, 0.16, 1.53, metal)
      c.ball(j * 0.67, y, 4, 0.88, 0.88, 0.88, bad > 0.42 ? '343550' : 'fff2aa', bad > 0.42 ? 0 : 1)
      for (let k = 0; k < 4; k++)
        c.box(0.47 * j, 0.35, 0.79 + 0.46 * k, 0.62, 0.14, 0.24, bad > 0.5 ? 'fe455c' : '88facd', 0, 1)
    }
    const off = bad * 2 - 1
    segment(c, [0, 0.52, 1.5], [0, 1.21, 1.51 - 0.78 * off], 0.18, metal)
    c.box(0, 1.2, 1.51 - 0.78 * off, 1.09, 0.3, 0.43, tint)
    if (s < 2.73) sparks(c, 0, 3.6, (s - 1.12) / 1.53, tint)
  }
  if (id === 8) {
    c.cyl(0, y, 1.18, 1.21, 2.32, 'ce3a27')
    c.ball(0, y, 2.21, 1.45, 1.45, 1.31, 'ef4835')
    c.cyl(0, y, 2.16, 1.64, 0.19, midnight)
    c.rod([-1.06, y], [1.06, y], 1.56, 0.85, 'ef473a')
    c.ball(0, y + 0.61, 1.55, 0.77, 0.35, 0.77, cream)
    if (bad > 0.001)
      for (let i = -2; i < 3; i++) {
        const h = bad * (3.85 - 0.62 * Math.abs(i))
        c.put('h', i * 0.52, 0.64, h * 0.5, 1.45, 1.56, h, i % 2 ? tint : '5fa2ee', i * 0.23)
        c.ball(i * 0.63, 0.55, 0.12, 2 * bad, 1.98 * bad, 0.37 * bad, tint)
      }
    if (s > 4.5) sparks(c, 0, 2.3, (s - 4.5) / 0.95, tint)
  }
  if (id === 4) {
    c.cyl(0, y, 0.65, 0.83, 1.3, metal)
    c.cyl(0, y, 1.36, 0.49, 0.24, tint)
    if (bad > 0)
      for (let i = 0; i < 21; i++) {
        const u = (i / 21 + s * 0.57) % 1,
          r = (0.4 + u * 1.3) * bad
        c.ball(
          sin(i * 7 + s) * u * 1.8,
          y + cos(i) * 0.6,
          1.44 + u * 2.9,
          r,
          r,
          r,
          i % 2 ? tint : 'ac58ef',
          5,
        )
      }
  }
  if (id === 9) {
    for (const side of [-1, 1]) {
      c.box(side * 1.41, y, 0.56, 0.24, 0.48, 1.12, metal)
      for (let j = 0; j < 2; j++) {
        const z = 1.07 + j * 0.67
        segment(
          c,
          [side * 1.65, y, z],
          [side * 0.03, y + bad, z - bad * (z - 0.16)],
          0.32,
          j ? cream : 'de5523',
        )
      }
    }
    if (bad > 0)
      for (let i = 0; i < 12; i++)
        c.ball(3 + sin(i + s) * 1.24, 0.6, 0.3 + ((i / 3 + s) % 3), 0.39 * bad, 0.42, 0.71, tint, 5)
  }
  c.at()
}

function choreography(c: Clay, panels: Panels, s: number, id: number, hid: number) {
  const tick = sin(s * 13),
    bad = ease((s - 1.08) / 0.84) * (1 - ease((s - 4.39) / 0.83))
  const steal = pulse(s, 0.6, 2.75, 0.49)
  const enter = ease(s / 0.86),
    heroIn = ease((s - 2.14) / 1.14)
  const hop = Math.max(0, sin(enter * pi)),
    jump = Math.max(0, sin(heroIn * pi))
  const hit = ease((s - 4.1) / 0.58),
    exit = ease((s - 6.37) / 0.63)
  const impact = sin(hit * pi),
    lift = sin(exit * pi)
  const x = 3.35 + 3.61 * (1 - enter) - steal * 0.69 + hit * 0.95
  const hx = -3.3 - 3.8 * (1 - heroIn) + 0.85 * pulse(s, 3.43, 4.86, 0.44)
  const rz = hop * 1.12 + impact * 1.68,
    hz = hid === 3 ? 0 : jump * (hid === 1 ? 1.87 : 3.37) + lift * 3.2
  shadow(c, x, 0.23, 3.06 - 0.35 * rz, 1.9)
  if (heroIn) shadow(c, hx, 0.17, 3.06 - 0.27 * hz, 1.96)
  prop(c, id, s, bad)
  c.at(x, 0.26, 0.34 + 0.21 * steal - 0.34 * impact)
  const reach = id === 6 ? steal * (1.4 - 0.79 * pulse(s, 0.93, 1.44, 0.21)) : steal
  const hand = actor(
    c,
    id,
    {
      elevation: rz,
      bob: 0.068 * sin(s * 6) - 0.13 * steal,
      run: tick * (1 - enter + impact),
      reach,
      lift: hop,
      hit,
      clock: s,
    },
    panels,
  )
  c.at()
  if (id === 8 || id === 7 || id === 4) {
    if (steal > 0.05)
      for (let i = 0; i < 10; i++) {
        let u = (s * 3.4 + i / 10) % 1
        c.ball(
          mix(x + hand[0] - 0.41, -0.36, u),
          0.82,
          hand[2] + sin(i * 4 + s * 11) * u * 0.59 + 0.32 * u,
          0.27 * steal,
          0.21,
          0.23 * steal,
          i % 2 ? cast[id].trim : cast[id].accent,
          1,
        )
      }
  }
  const launch = pulse(s, 3.17, 4.92, 0.65),
    flight = ease((s - 3.5) / 0.72)
  if (heroIn > 0) {
    c.at(hx, 0.24, -0.34 + 0.17 * launch + (hid === 3 ? 0 : tau * exit))
    actor(
      c,
      hid,
      {
        elevation: hz,
        bob: 0.088 * sin(s * 5.7) + 0.18 * pulse(s, 5.3, 5.77, 0.19),
        lift: jump + lift,
        run: jump * tick,
        reach: launch * 1.24 + 0.8 * pulse(s, 5.27, 6.38, 0.32),
        hit: 0,
        clock: s,
      },
      panels,
    )
  }
  c.at()
  if (s > 3.49 && s < 4.28) {
    const px = mix(hx + 1.8, x, flight),
      pz = 2.69 + 0.79 * sin(flight * pi)
    if (hid === 3) {
      ring(c, px, 1, pz, 0.68, 'cbd3de', 0.113)
      ring(c, px - 0.98, 1, pz, 0.68, 'cbd3de', 0.113)
    } else if (hid === 1) {
      c.cyl(px, 1, pz, 1.77, 0.34, 'be5e2d')
      ring(c, px, 1, pz, 0.85, cast[hid].trim, 0.19)
    } else if (hid === 0) {
      for (let i = 0; i < 3; i++)
        segment(c, [px - 1.45, 1, pz + (i - 1) * 0.42], [px, 1, pz + (i - 1) * 0.29], 0.17, cast[hid].trim, 1)
    } else {
      for (let k = 0; k < 8; k++) {
        let a = (k * pi) / 4 + s * 9
        segment(c, [px, 1, pz], [px + 0.92 * cos(a), 1, pz + 0.92 * sin(a)], 0.16, cast[hid].accent, 1)
      }
    }
  }
  sparks(c, 3.29, 3.1, (s - 4.07) / 0.72, cast[hid].trim, 1.34)
  if (hit > 0) {
    for (let j = 0; j < 3; j++)
      ring(
        c,
        x,
        0.2,
        rz + 1.43 + j * 0.43,
        (id === 9 ? 2.17 : 1.61) + 0.22 * sin(s * 9 + j) * 0.29 + 1.2 * (1 - hit),
        cast[hid].trim,
        0.125,
        0.11 * cos(s * 5 + j),
      )
    for (let j = 0; j < 4; j++) {
      const a = s * 5 + (j * pi) / 2
      c.ball(
        x + cos(a) * 1.34,
        0.2 + sin(a) * 1.34,
        rz + 5.84 + 0.15 * sin(a * 2),
        0.32,
        0.32,
        0.27,
        j % 2 ? white : 'ffdd35',
        1,
      )
    }
  }
  if (s > 5.1) sparks(c, hx, 4.91, (s - 5.11) / 1.03, cast[hid].trim, 0.88)
}

// Anchor feet on the finished roof slabs or on the setback in front of each entrance.
export const homes = [
  ['wayne', -1.91, 2.61, 19, 'Gotham’s detective watches the city from a tower ledge.'],
  ['clock', 0, 1.88, 7.9, 'Batgirl keeps watch above the old market.'],
  ['station', -3, 4.4, 0.16, 'Robin guards the approach to Gotham Central.'],
  ['gcpd', -0.56, -0.14, 7.64, 'The commissioner tends the rooftop signal.'],
  ['ace', -2.43, 4.36, 0.15, 'The chemical works hold clues to the Joker’s past.'],
  ['mile', 7.56, 3.25, 0.88, 'Harley Quinn patrols the carnival midway.'],
  ['iceberg', 3.21, 3.82, 0.14, 'Oswald Cobblepot welcomes guests to his nightclub.'],
  ['museum', -4.21, 4.15, 0.14, 'The Riddler leaves puzzles among the museum exhibits.'],
  ['gothcorp', -2.2, 4.1, 0.14, 'Victor Fries returns to the labs that changed his life.'],
  ['mill', 3.5, 4.25, 0.14, 'Bane stands guard in the furnace yard.'],
] as const
export function homeAt(w: World, id: number) {
  const [place, dx, dy, h, lore] = homes[id]
  const site = w.sites.find((p) => p.id === place)!
  return { site, x: site.x + dx, y: site.y + dy, h, lore, name: cast[id].name }
}

export class Patrol {
  scene = new T.Scene()
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 8000)
  c = new Clay()
  anchor: P = [0, 0]
  key = ''
  bounds: Footprint | undefined
  action = ''
  panels: Panels
  constructor() {
    const { c } = this
    c.mat.vertexShader = c.mat.vertexShader
      .replace('N=n;C=', 'N=normalize(normalMatrix*n);C=')
      .replace('projectionMatrix*viewMatrix*vec4(p,1.)', 'projectionMatrix*modelViewMatrix*vec4(p,1.)')
    c.mat.fragmentShader = actorFS
    c.mat.transparent = true
    c.mat.side = T.FrontSide
    c.mat.uniforms.opacity = { value: 1 }
    this.panels = new Panels(c)
    c.group.rotation.x = 0.25
    this.cam.position.z = 3900
    this.scene.add(c.group)
  }
  chooseSpot(e: Engine, w: World, n: number) {
    if(w.id==='three-islands'){
      const id=({0:'monarch',1:'wayne',5:'gcpd'} as Record<number,string>)[n]
      const site=w.sites.find(p=>p.id===id)
      if(!site||e.z<17)return
      return [site.x,site.y+(id==='monarch'?-3.8:3.2)] as P
    }
    const a = episodes[n].site
    const projected = e.project(a[0], a[1])
    const target: P = [e.w * (0.33 + 0.09 * ((3 * n + 4) % 5)), e.h * (0.6 + 0.06 * (n % 3))]
    const onMap = ([x, y]: P) =>
      x > e.w * 0.16 && x < e.w * 0.84 && y > e.h * 0.31 && y < e.h * (e.z > 16 ? 0.91 : 0.81)
    const room = (x: number, y: number) => {
      const radius = Math.min(42, Math.max(1.3, (e.span * 25) / e.h))
      return w.coast.some(
        (poly) =>
          inside([x, y], poly) &&
          inside([x - radius, y], poly) &&
          inside([x + radius, y], poly) &&
          inside([x, y - radius * 0.67], poly),
      )
    }
    if (w.id === 'modern' && onMap(projected) && e.z > 14.3 && room(...a)) return [...a] as P
    if (e.z > 17.4 && Math.abs(e.x - 695) < 9.5 && Math.abs(e.y - 677.75) < 6) {
      const x = e.x - 1.5 + 3 * (n % 2)
      if (onMap(e.project(x, 679.5))) return [x, 679.5] as P
    }
    let spot: P | undefined,
      best = Infinity
    const consider = (x: number, y: number) => {
      const p = e.project(x, y)
      if (!onMap(p) || !room(x, y)) return
      let cost = Math.hypot(p[0] - target[0], p[1] - target[1])
      if (e.z < 14.6 && cost < best) {
        for (const item of w.sites) {
          if (
            ![
              'monarch',
              'wayne',
              'gcpd',
              'park',
              'hall',
              'bowery',
              'old',
              'mile',
              'arkham',
              'wonder',
              'glass',
              'stage',
              'yards',
            ].includes(item.id)
          )
            continue
          const [u, v] = e.project(item.x, item.y)
          if (Math.abs(u - p[0]) < 81 && Math.abs(v - p[1]) < 41) {
            cost += 144
            break
          }
        }
      }
      if (cost < best) {
        spot = [x, y]
        best = cost
      }
    }
    const focus = e.ground(...target)
    for (const { a, b, major } of w.streets.names) {
      if (e.z < 16.6 && !major) continue
      const u = b[0] - a[0],
        v = b[1] - a[1]
      const k = clamp(((focus[0] - a[0]) * u + (focus[1] - a[1]) * v) / (u * u + v * v), 0.03, 0.97)
      consider(a[0] + u * k, a[1] + v * k)
    }
    for (const p of w.sites)
      if (p.model) {
        const q: P = [p.x, p.y + 7]
        if (w.coast.some((poly) => inside(q, poly))) consider(...q)
      }
    if (!spot) {
      for (let u of [0.64, 0.54, 0.74])
        for (let v of [0.41, 0.56, 0.71, 0.28]) {
          const [x, y] = e.ground(e.w * v, e.h * u)
          if (w.coast.some((poly) => inside([x, y], poly))) consider(x, y)
        }
    }
    return spot
  }
  draw(e: Engine, w: World, t: number, enabled: boolean, tour: string, opacity: number) {
    this.bounds = undefined
    this.action = ''
    if (!enabled || wild(w.id) || old(w.id) || tour === 'worlds' || tour === 'rewind' || opacity < 0.01)
      return
    const { tick, n, beat: s, scene, phase } = patrolTime(t),
      showcase = tour === 'patrol'
    const key = [w.id, tick, tour].join('-')
    if (this.key !== key) {
      const spot = showcase ? ([...scene.site] as P) : this.chooseSpot(e, w, n)
      if (!spot) return
      this.key = key
      this.anchor = spot
    }
    const [x, y] = e.project(...this.anchor, w.id==='three-islands'?.55:.093)
    const scale = showcase
      ? Math.min(e.h * 0.061, e.w * 0.056)
      : 1.12 * Math.min(
          e.w / 24,
          e.h * 0.032,
          2.65 +
            2.15 * ease((e.z - 11.96) / 2.48) +
            6.9 * ease((e.z - 14.8) / 3.9) +
            7.8 * ease((e.z - 17.9) / 2.52),
        )
    if (x < -scale * 7 || x > e.w + scale * 7 || y < 0 || y > e.h + scale * 6) {
      this.key = ''
      return
    }
    const alpha = opacity * pulse(s, showcase && n > 0 ? 0.69 : 0, seconds, 0.43)
    if (alpha <= 0.01) return
    this.action = phase
    this.bounds = { x, y: y - scale * 3.06, w: scale * 12.4, h: scale * 6.8, id: 'patrol' }
    choreography(this.c, this.panels, s, scene.thief, scene.hero)
    this.render(e, x, y, scale, alpha)
  }
  render(e: Engine, x: number, y: number, scale: number, opacity = 1) {
    const { cam, c } = this,
      gl = e.gl
    c.mat.uniforms.opacity.value = opacity
    c.group.position.set(x - e.w / 2, e.h / 2 - y, 0)
    c.group.scale.setScalar(scale)
    this.panels.flush()
    c.flush()
    // Shadows can create the sphere batch before the face. Blend the visor
    // after the opaque goggles regardless of which incident rendered first.
    for (const mesh of c.group.children)
      if (mesh instanceof T.Mesh && mesh.geometry === c.buckets.get('o')) mesh.renderOrder = 1
    cam.left = -e.w / 2
    cam.right = e.w / 2
    cam.top = e.h / 2
    cam.bottom = -e.h / 2
    cam.updateProjectionMatrix()
    gl.autoClear = false
    gl.clearDepth()
    gl.render(this.scene, cam)
    gl.autoClear = true
  }
  glimpse(e: Engine, sighting: Sighting, regional: boolean) {
    if (e.z < 15.3 || ['cave', 'pursuit', 'flyover', 'nightwing'].includes(sighting.kind)) return
    const pose = sightingPose(sighting, regional)
    if (!pose || pose.alpha <= .01) return
    const [x, y] = e.project(pose.x, pose.y, pose.h)
    if (x < 0 || y < 0 || x > e.w || y > e.h) return
    this.c.at(0, 0, pose.yaw)
    actor(this.c, pose.actor, {
      clock:sighting.seconds, bob: .045 * sin(sighting.seconds * 6),
      run: sighting.kind === 'glide' ? .26 : sighting.kind === 'robin' || sighting.kind === 'batgirl' ? .38 : 0,
      reach: sighting.kind === 'signal' || sighting.kind === 'roses' ? .68 : .19,
      lift: sighting.kind === 'glide' ? .72 : 0, hit: 0,
    }, this.panels)
    this.render(e, x, y, clamp(e.h / e.span * .37, 2.4, 19), pose.alpha * .94)
  }
  bankRescue(e: Engine, site: { x: number; y: number; ground: number }, time: number) {
    if (e.z < 15.7) return
    const [x, y] = e.project(site.x, site.y + 1.6, site.ground)
    if (x < 0 || x > e.w || y < 0 || y > e.h) return
    const c = this.c
    c.at()
    actor(c, 0, { clock: time, bob: .07 * sin(time * 7), reach: .36, run: 0, hit: 0, lift: 0 }, this.panels)
    this.render(e, x, y, clamp(e.h / e.span * .38, 3.3, 24), ease(time) * ease((15 - time) / 2))
  }
  onScene(e: Engine, a: Incident) {
    if (a.time >= 25) return
    const [x, y] = e.project(a.x, a.y, a.site === 'offer' ? 0.68 : 0.18)
    if (x < -120 || x > e.w + 120 || y < 0 || y > e.h + 150) return
    const scale = clamp((e.h / e.span) * 0.51, 3.3, 28)
    const fade = ease((25 - a.time) / 2)
    if (a.time >= 18) {
      choreography(this.c, this.panels, (a.time - 18) * 0.61 + 2.52, a.thief, a.hero)
      this.render(e, x, y, scale, fade)
    } else {
      shadow(this.c, 2.66, 0, 3, 2)
      this.c.at(2.66, 0, 0.33)
      actor(
        this.c,
        a.thief,
        { bob: 0.084 * sin(a.time * 4), clock: a.time, lift: 0, reach: 0.5, hit: 0, run: 0 },
        this.panels,
      )
      this.render(e, x, y, scale, ease(a.time))
    }
    this.bounds = { id: 'incident', x, y: y - scale * 3, w: scale * 12, h: scale * 7 }
  }
  idle(e: Engine, w: World, time: number, away: number[]) {
    const boxes: Footprint[] = []
    if (e.z < 14.45) return boxes
    const scale = clamp((e.h / e.span) * 0.425, 4.5, 36)
    for (let i = 0; i < homes.length; i++) {
      if (away.includes(i)) continue
      const home = homeAt(w, i)
      const [x, y] = e.project(home.x, home.y, home.h)
      if (x < -3 * scale || y < 0 || x > e.w + 3 * scale || y > e.h + 7 * scale) continue
      const clock = time * 0.82 + i * 1.71
      const c = this.c
      shadow(c, 0, 0, 2.62, 1.81)
      if (i === 8) ring(c, 0, 0, 0.06, 1.28 + 0.16 * sin(clock), '85edff', 0.066)
      c.at(0, 0, 0.23 * sin(i * 5) + 0.064 * sin(clock))
      actor(
        c,
        i,
        {
          bob: 0.046 * sin(clock * 2),
          clock,
          lift: 0,
          hit: 0,
          reach: i === 5 ? 0.64 : 0.12 + 0.046 * sin(clock),
          run: 0,
        },
        this.panels,
      )
      this.render(e, x, y, scale, ease((e.z - 14.45) / 0.32))
      const wide = i === 0 || i === 9
      boxes.push({
        id: 'home:' + i,
        x,
        y: y - scale * (wide ? 3.06 : 2.84),
        w: Math.max(44, scale * (wide ? 4.42 : 3.35)),
        h: Math.max(44, scale * (wide ? 6.62 : 6.18)),
      })
    }
    return boxes
  }
  portrait(e: Engine, id: number) {
    const c = this.c
    e.gl.setClearColor(0x192039, 0)
    e.gl.clear()
    c.at(0, 0, id % 2 ? -0.23 : 0.23)
    const p: Pose = {
      bob: 0,
      run: 0,
      reach: id === 0 || id === 8 ? 0.19 : 0.04,
      lift: 0,
      hit: 0,
      clock: 0.71,
    }
    actor(c, id, p, this.panels)
    this.render(e, e.w * 0.5, e.h * 0.87, Math.min(e.w, e.h) * 0.137)
  }
}
export function episodeCaption(t: number) {
  const { n, scene, crime, won } = patrolTime(t)
  return {
    index: n,
    place: scene.location,
    actor: cast[crime ? scene.thief : scene.hero].name,
    title: crime ? scene.crime : won ? scene.save : 'Intercepting ' + cast[scene.thief].name,
  }
}

// Each cycle reserves one cast pair. A call runs for 40 seconds including
// the return trip. The next alarm is 48–73 seconds after the previous one.
export const calls = [
  { site: 'mill', thief: 9, hero: 0, title: 'Barricade', dx: 0, dy: 5.7 },
  { site: 'gothcorp', thief: 8, hero: 1, title: 'Flash freeze', dx: 0, dy: 4.3 },
  { site: 'ace', thief: 4, hero: 3, title: 'Gas leak', dx: 0, dy: 4.5 },
  { site: 'offer', thief: 6, hero: 0, title: 'Smuggling run', dx: -1, dy: 3.4 },
  { site: 'clock', thief: 7, hero: 2, title: 'Signal disruption', dx: 0, dy: 3.9 },
  { site: 'wayne', thief: 5, hero: 1, title: 'Jewel alarm', dx: 0, dy: 6.1 },
]
export type Incident = (typeof calls)[number] & { time: number; x: number; y: number; landmark: string }
export class GothamNight {
  active?: Incident
  log: Incident[] = []
  cursor = 0
  wait = 52
  enabled = true
  launch(w: World, index = this.cursor) {
    if (this.active) return
    const call = calls[index],
      p = w.sites.find((p) => p.id === call.site)!
    this.active = { ...call, landmark: p.name, x: p.x + call.dx, y: p.y + call.dy, time: 0 }
    this.cursor = (index + 1) % calls.length
    this.wait = 48 + ((index * 17 + 9) % 26)
  }
  step(w: World, dt: number) {
    this.wait -= dt
    if (!this.active && this.wait <= 0) {
      dt = -this.wait
      this.launch(w)
    }
    const a = this.active
    if (!a) return
    const before = a.time
    a.time += dt
    if (before < 25 && a.time >= 25) this.log = [{ ...a }, ...this.log].slice(0, 6)
    if (a.time >= 40) this.active = undefined
    return this.active
  }
}
