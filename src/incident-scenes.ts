import { type Clay, clamp, ease, U } from './clay.ts'
import { type CityEvent, type CityHistory } from './city-history.ts'
import { pedestrian } from './city-figures.ts'
import { motor } from './city-vehicles.ts'
import { addressOf } from './gotham-sites.ts'
import { island, islandBuilding } from './three-islands-layout.ts'

const interval = 450
const responseLength = 63
const repairLength = 310

// Enumerate a bounded window even after the atlas has been closed for years.
export function bankCalls(time: number, seed: number): CityEvent[] {
  const index = Math.floor(time / interval)
  const calls: CityEvent[] = []
  for (let i = Math.max(0, index - 7); i <= index; i++) {
    const jitter = ((Math.imul(i + 1, 16777619) ^ seed) >>> 0) % 121
    const startsAt = i * interval + 30 + jitter
    if (startsAt > time) continue
    calls.push({
      id: 'bank-' + i,
      site: 'bank',
      startsAt,
      endsAt: startsAt + responseLength,
      repairedAt: startsAt + repairLength,
      headline: 'Gotham Gazette · Batman intervenes at Gotham National Bank',
    })
  }
  return calls
}

export function recordBankCalls(city: CityHistory) {
  for (const record of bankCalls(city.elapsed, city.seed)) city.add(record)
}

export function incidentStage(event: CityEvent, now: number) {
  const age = now - event.startsAt
  if (age < 0) return 'pending'
  if (age < 8) return 'arrival'
  if (age < 15) return 'alarm'
  if (age < 30) return 'dispatch'
  if (age < 45) return 'rescue'
  if (now < event.endsAt) return 'cleanup'
  if (now < event.repairedAt - 26) return 'boarded'
  if (now < event.repairedAt) return 'repair'
  return 'repaired'
}

export function bankFront(regional: boolean) {
  const site = regional ? addressOf.get('bank')! : islandBuilding('bank')
  const angle = site.yaw
  const depth = site.footprint[1] / 2
  return {
    x: site.center[0] - Math.sin(angle) * depth,
    y: site.center[1] + Math.cos(angle) * depth,
    ground: 'floor' in site ? site.floor : island(site.island).elevation + .09,
    angle,
    scale: regional ? 1.7 : .8,
  }
}

export function bankScene(
  c: Clay, event: CityEvent, now: number, regional: boolean, z: number, cx: number, cy: number,
) {
  const stage = incidentStage(event, now)
  if (stage === 'pending' || stage === 'repaired' || z < 14.2) return
  const site = bankFront(regional)
  if (Math.hypot(cx - site.x, cy - site.y) > 660 * 2 ** (13 - z) * 2.3 + 28) return
  const sin = Math.sin(site.angle), cos = Math.cos(site.angle)
  const age = now - event.startsAt
  const night = 1 - U.day.value
  const repair = stage === 'repair'
  const damage = age >= 8
  function place(x: number, y: number, heading = 0) {
    c.at(site.x + site.scale * (cos * x - sin * y), site.y + site.scale * (sin * x + cos * y),
      site.angle + heading, site.scale)
    c.baseHeight = site.ground
  }
  function person(x: number, y: number, heading: number, seed: number, walking = false) {
    place(x, y, heading)
    pedestrian(c, seed, age * 13 + seed, +walking, z > 16.4, U.rain.value > .2)
  }
  if (age < 35) {
    place(-9 + 9 * ease(age / 7), 2.9)
    motor(c, 3, age * 5, +(age >= 7), true, night)
  }
  if (stage === 'arrival' && age > 5) {
    for (let i = 0; i < 2; i++) person(.1 + i * .65, 2.9 * (1 - ease((age - 5) / 3)), -Math.PI / 2, 20 + i, true)
  }
  if (stage === 'alarm' || stage === 'dispatch') {
    place(0, .05)
    c.box(0, 0, 1.89, .18, .1, .13, Math.sin(age * 18) > 0 ? 'ff4536' : '854845', 0, 1)
    if (age < 17) for (let i = 0; i < 4; i++)
      person((i - 1.5) * (1 + (age - 8) * .45), .6 + i * .32, i < 2 ? Math.PI : 0, 34 + i, true)
  }
  if (age >= 13 && age < responseLength) {
    place(3.7 - 12 * (1 - ease((age - 13) / 12)), 3.8)
    motor(c, 2, age * 6, +(age > 25), true, .7)
    c.ball(-.04, Math.sin(age * 12) > 0 ? .05 : -.05, .49, .085, .07, .05,
      Math.sin(age * 12) > 0 ? '3e8aff' : 'ff463d', 1)
  }
  if (age >= 22 && age < 50) {
    const a = age * .41
    place(Math.cos(a) * 12, Math.sin(a) * 8 + 5, a + Math.PI / 2)
    c.baseHeight += 12
    c.ball(0, 0, .55, 2.65, .83, .81, '495971')
    c.ball(.65, 0, .58, .87, .72, .49, '94acb3')
    c.box(-1.7, 0, .64, 1.85, .17, .15, '495971')
    c.cyl(0, 0, 1.02, .07, .39, '242d36')
    c.box(0, 0, 1.17, 5, .07, .044, '262f36', age * 31)
    c.box(0, 0, 1.17, 5, .07, .044, '262f36', age * 31 + Math.PI / 2)
    c.ball(1, .27, .26, .17, .16, .1, 'fffac6', 1)
  }
  if (stage === 'rescue' || stage === 'cleanup') {
    person(-1.55, 1.14, 0, 23)
    person(-.65, 1.1, Math.PI / 2, 53)
    if (stage === 'cleanup') {
      place(15 - 9 * ease((age - 45) / 7), 4.8, Math.PI)
      motor(c, 3, age * 5, 1, true, night)
      c.box(-.18, 0, .36, .48, .37, .28, 'f1e9d8')
      c.box(-.18, .189, .36, .33, .012, .06, 'b54236')
      c.box(-.18, 0, .52, .19, .09, .06, 'ed5340', 0, 1)
      person(2.9, 1.9, Math.PI, 31)
      c.box(-.058, 0, .22, .058, .07, .05, '23232a')
    }
  }
  if (damage) {
    place(0, .08)
    const boards = repair ? Math.ceil(clamp((event.repairedAt - now) / 26) * 4) : 4
    for (let i = 0; i < boards; i++)
      c.box(.67, 0, .59 + i * .25, 1.16, .12, .216, i % 2 ? 'a57b52' : '866746')
  }
  if (age >= 44 && !repair) {
    place(0, 1.55)
    for (const side of [-1, 1]) c.cyl(side * 1.55, 0, .27, .035, .54, '5c6270')
    for (let i = -10; i <= 10; i++)
      c.box(i * .144, 0, .5, .147, .027, .062, i % 2 ? '30313a' : 'f2c753')
  }
  if (repair) {
    person(.87, .48, -Math.PI / 2, 18)
    place(1.96, .76)
    c.box(0, 0, .18, .31, .28, .36, '905532')
    c.rod([-.14, 0], [.14, 0], .38, .045, '2d3840')
  }
  c.at()
  c.baseHeight = 0
}
