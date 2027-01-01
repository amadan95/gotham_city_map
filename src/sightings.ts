import { type Clay, ease, U } from './clay.ts'
import { motor } from './city-vehicles.ts'
import { addressOf } from './gotham-sites.ts'
import { threeIslandsLayout, island } from './three-islands-layout.ts'

const kinds = ['watch', 'glide', 'pursuit', 'flyover', 'roses', 'cave', 'batgirl', 'robin', 'signal', 'nightwing'] as const
type Kind = (typeof kinds)[number]
export type Sighting = { kind: Kind; seconds: number }
const interval = 365
const duration = 15

export function patrolSighting(time: number, seed: number): Sighting | undefined {
  const clock = time - 62 - seed % 91
  if (clock < 0) return
  const cycle = Math.floor(clock / interval)
  const seconds = clock - cycle * interval
  if (seconds >= duration) return
  return { kind: kinds[(cycle + seed % kinds.length) % kinds.length], seconds }
}

function landmark(id: string, regional: boolean) {
  const site = regional ? addressOf.get(id) : threeIslandsLayout.buildings.find((lot) => lot.id === id)
  if (!site) return undefined
  return {
    x: site.center[0], y: site.center[1], roof: site.height,
    floor: 'floor' in site ? site.floor : island(site.island).elevation,
    width: site.footprint[0], depth: site.footprint[1], yaw: site.yaw,
  }
}

export function sightingPose({ kind, seconds }: Sighting, regional: boolean) {
  const id = kind === 'signal' ? 'gcpd' : kind === 'roses' ? 'monarch' :
    kind === 'batgirl' ? 'gazette' : kind === 'robin' ? 'clock' : kind === 'nightwing' ? 'gothcorp' : 'wayne'
  const roof = landmark(id, regional)
  if (!roof) return undefined
  const glide = kind === 'glide'
  const steps = ease(seconds / duration)
  return {
    actor: kind === 'signal' ? 3 : kind === 'batgirl' ? 1 : kind === 'robin' ? 2 : 0,
    x: roof.x + (glide ? 22 * steps - 4 : roof.width * .24),
    y: roof.y + (kind === 'roses' ? -roof.depth * .56 : -roof.depth * .2 + (glide ? 10 * steps : 0)),
    h: roof.floor + (kind === 'roses' ? .12 : roof.roof + (glide ? Math.sin(Math.PI * steps) * 6 : 0)),
    yaw: roof.yaw,
    alpha: ease(seconds / 1.2) * ease((duration - seconds) / 2.4),
  }
}

type Dispatch = (c: Clay, p: { x: number; y: number; h: number; angle: number; bank: number; flying: boolean },
  time: number, police: boolean) => void

export function sightingProps(c: Clay, sighting: Sighting, regional: boolean, z: number, cx: number, cy: number,
  dispatch: Dispatch) {
  const { kind, seconds } = sighting
  if (z < 14.7) return
  const manor = landmark('manor', regional)
  const alley = landmark('monarch', regional)
  const span = 660 * 2 ** (13 - z)
  const close = (x: number, y: number) => Math.hypot(cx - x, cy - y) < span * 1.6 + 14
  const f = ease(seconds / duration)
  c.baseHeight = 0
  if (kind === 'nightwing') {
    const pose = sightingPose(sighting, regional)
    if (pose && close(pose.x, pose.y)) {
      c.at(pose.x, pose.y, pose.yaw)
      c.rod([-.59, .11], [0, -.19], pose.h + .08, .06, '498db4')
      c.rod([0, -.19], [.59, .11], pose.h + .08, .06, '498db4')
    }
  } else if (kind === 'glide' && seconds < 4.5) {
    const pose = sightingPose(sighting, regional)
    const roof = landmark('wayne', regional)
    if (pose && roof && close(pose.x, pose.y)) {
      c.at()
      c.rod([pose.x, pose.y], [roof.x + 1.25, roof.y + 1], pose.h + .24, .027, '6a7681',
        roof.floor + roof.roof + .04)
    }
  } else if (kind === 'flyover') {
    const x = (regional ? 466 : 492) + (f - .5) * 85
    const y = (regional ? 532 : 618) + Math.sin(f * Math.PI) * 15
    if (close(x, y)) dispatch(c, {x, y, h: regional ? 35 : 13, angle: .3, bank: .12, flying: true}, seconds, false)
  } else if (kind === 'pursuit' && alley && close(alley.x, alley.y)) {
    const x = alley.x - 16 + f * 43, y = alley.y - alley.depth * .55 - 3
    c.at(x + 6, y, 0, regional ? 1.6 : .78)
    c.baseHeight = alley.floor + .1
    motor(c, 1, f * 60, 0, true, 1 - U.day.value)
    c.baseHeight = 0
    dispatch(c, {x,y,h:alley.floor + .1,angle:0,bank:0,flying:false}, seconds,false)
  } else if (kind === 'roses' && alley && close(alley.x, alley.y) && seconds > 5) {
    c.at(alley.x + alley.width * .24, alley.y - alley.depth * .56, .32, regional ? 1.55 : .8)
    c.baseHeight = alley.floor
    for (const side of [-1,1]) {
      c.rod([side * .12, 0], [side * .06, .42], .07, .025, '697243', .08)
      c.ball(side * .06, .42, .1, .14, .11, .12, 'a84346')
    }
  } else if (kind === 'cave' && manor && close(manor.x, manor.y)) {
    const x = manor.x - manor.width * .46, y = manor.y + manor.depth * .59
    const door = ease(seconds / 4) * ease((duration - seconds) / 4)
    c.at(x, y, manor.yaw, regional ? 1.7 : .9)
    c.baseHeight = manor.floor
    c.box(0, 0, 1.2, 2.5, .23, 2.4, '443c43')
    c.box(0, .14, 1.05 + door * 1.85, 2.2, .22, 2.1, '6f6d5c')
    c.box(0, .16, 1.96, 2.39, .24, .18, '766c5b')
    c.box(0, .16, .62, 1.6 * Math.max(.02, door), .05, .22, '496e86', 0, 1)
    if (seconds > 4 && seconds < 12) {
      c.baseHeight = 0
      dispatch(c, {x:x + (8-seconds)*.23, y:y + (12-seconds)*1.24, h:manor.floor, angle:-Math.PI/2,
        bank:0,flying:false},seconds,false)
    }
  }
  c.baseHeight = 0
  c.at()
}
