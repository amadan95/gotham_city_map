import { type Clay, U } from './clay.ts'
import { pedestrian } from './city-figures.ts'
import { motor } from './city-vehicles.ts'

type Point = readonly [number, number]
type Stop = readonly [time: number, point: Point]

const period = 120

// Positions are in the local frame of a shopfront. Positive Y faces the curb.
const passenger: Stop[] = [
  [6, [0, 0]], [12, [1.6, 0.8]], [26, [1.6, 0.8]], [30, [1.6, 1.62]],
]
const cab: Stop[] = [
  [14, [-8, 1.94]], [24, [1.6, 1.94]], [32, [1.6, 1.94]], [42, [12, 1.94]],
]
const van: Stop[] = [
  [49, [-8, 1.94]], [58, [-1, 1.94]], [79, [-1, 1.94]], [90, [12, 1.94]],
]
const courier: Stop[] = [
  [59, [-1, 1.62]], [65, [-0.65, 0]], [72, [-0.65, 0]], [78, [-1, 1.62]],
]
const worker: Stop[] = [
  [85, [0, 0]], [92, [0.46, 0.56]], [97, [3, 0.56]],
  [103, [5, 0.56]], [107, [5, 0.56]], [117, [9, 0.56]],
]
const patrolCar: Stop[] = [
  [99, [-8, 1.94]], [108, [12, 1.94]],
]

function sample(stops: Stop[], time: number, vehicle: boolean) {
  if (time < stops[0][0] || time >= stops[stops.length - 1][0]) return
  const end = stops.findIndex(([when]) => when > time)
  const [from, a] = stops[end - 1]
  const [to, b] = stops[end]
  const fraction = (time - from) / (to - from)
  const progress = vehicle ? fraction * fraction * (3 - 2 * fraction) : fraction
  const dx = b[0] - a[0], dy = b[1] - a[1]
  return {
    x: a[0] + dx * progress,
    y: a[1] + dy * progress,
    heading: dx || dy ? Math.atan2(dy, dx) : Math.PI / 2,
    moving: dx !== 0 || dy !== 0,
  }
}

export function parkRowSchedule(t: number) {
  const time = ((t % period) + period) % period
  return {
    time,
    passenger: sample(passenger, time, false),
    cab: sample(cab, time, true),
    van: sample(van, time, true),
    courier: sample(courier, time, false),
    worker: sample(worker, time, false),
    patrol: sample(patrolCar, time, true),
  }
}

const greater = { x: 472, y: 536.35, angle: Math.PI + .166, ground: .89, scale: 1.66 }
const islands = { x: 482, y: 637, angle: 0, ground: .57, scale: .68 }

export function parkRowLife(c: Clay, t: number, z: number, cx: number, cy: number, regional: boolean) {
  const site = regional ? greater : islands
  const radius = 660 * 2 ** (13 - z)
  if (z < 14.1 || Math.hypot(cx - site.x, cy - site.y) > radius * 2.42 + 20) return
  const state = parkRowSchedule(t)
  const cos = Math.cos(site.angle), sin = Math.sin(site.angle)
  const rain = U.rain.value > .2
  const night = 1 - U.day.value
  const detail = z > 16.45
  type Pose = ReturnType<typeof sample>
  function place(pose: NonNullable<Pose>, vehicle: boolean) {
    const x = site.x + site.scale * (pose.x * cos - pose.y * sin)
    const y = site.y + site.scale * (pose.x * sin + pose.y * cos)
    c.at(x, y, site.angle + (vehicle ? 0 : pose.heading), site.scale)
    c.baseHeight = site.ground
  }
  for (const [pose, seed] of [[state.cab, 0], [state.van, 3], [state.patrol, 2]] as const) {
    if (!pose) continue
    place(pose, true)
    motor(c, seed, pose.x / .076, +!pose.moving, detail, night)
  }
  for (const [pose, seed] of [[state.passenger, 11], [state.courier, 23], [state.worker, 39]] as const) {
    if (!pose) continue
    place(pose, false)
    pedestrian(c, seed, t * 11 + seed, +pose.moving, detail, rain)
    if (detail && seed === 23 && state.time < 66)
      c.box(.052, 0, .134, .064, .078, .056, 'af8258')
    if (detail && seed === 39) {
      c.rod([.04, -.041], [.11, -.07], .16, .008, '78624b', .017)
      c.box(.11, -.07, .013, .038, .063, .024, '978771')
    }
    if (detail && seed === 11 && state.time >= 15 && state.time < 24)
      c.rod([0, -.037], [.064, -.055], .22, .02, '545f68', .291)
  }
  c.at()
  c.baseHeight = 0
}

export function pigeonLift(distance: number) {
  const approach = Math.max(0, Math.min(1, (10 - distance) / 7))
  return approach * approach * (3 - 2 * approach)
}

export function stationPigeons(
  c: Clay, t: number, z: number, cx: number, cy: number,
  regional: boolean, train?: { x: number; y: number },
) {
  const [x, y, ground, scale] = regional ? [441.5, 373.5, .85, 1.35] : [490, 594.4, .54, .8]
  if (z < 15.5 || Math.hypot(cx - x, cy - y) > 110) return
  const lift = train ? pigeonLift(Math.hypot(train.x - x, train.y - y)) : 0
  for (let i = 0; i < 5; i++) {
    const direction = i * 1.26
    const spread = .27 + lift * (1.7 + i * .33)
    const height = lift * (1 + i * .24)
    const flap = Math.sin(t * 19 + i) * lift
    c.at(x + Math.cos(direction) * spread, y + Math.sin(direction) * spread, direction, scale)
    c.baseHeight = ground + height
    c.ball(0, 0, .082, .13, .074, .076, '697079')
    c.ball(.06, 0, .12, .051, .046, .052, '555f68')
    for (const side of [-1, 1])
      c.rod([-.025, .022 * side], [-.055, (.048 + .12 * lift) * side], .09, .024, '5a646d', .09 + .065 * flap)
  }
  c.at()
  c.baseHeight = 0
}
