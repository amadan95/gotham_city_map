import { type Clay, clamp } from './clay.ts'
import type { CityEvent, CityHistory } from './city-history.ts'
import { addressOf } from './gotham-sites.ts'
import { threeIslandsLayout, island } from './three-islands-layout.ts'
import { motor } from './city-vehicles.ts'

export const clues = [
  { id: 'joker', site: 'shreck', note: 'The shop’s ad has been painted over. A balloon is tied to the lamp.' },
  { id: 'penguin', site: 'iceberg', note: 'An unmarked shipment waits beside a parked sedan.' },
  { id: 'riddler', site: 'clock', note: 'A green mark asks which hand never touches the hour.' },
  { id: 'ivy', site: 'conservatory', islandSite: 'park-cafe', note: 'Roots have split the joints in the pavement.' },
  { id: 'freeze', site: 'gothcorp', note: 'Frost has covered the windows and a hydrant has frozen solid.' },
  { id: 'two-face', site: 'hall', note: 'Someone burned half of an old campaign poster.' },
  { id: 'scarecrow', site: 'mill', note: 'Orange vapor is drifting out of the loading bay.' },
  { id: 'croc', site: 'ward-boathouse', note: 'Deep tracks lead from a displaced grate to the water.' },
  { id: 'catwoman', site: 'museum', note: 'An upper skylight is ajar.' },
  { id: 'owls', site: 'opera', note: 'An owl peers out from a high ledge.' },
] as const
type Clue = (typeof clues)[number]
const interval = 145

function permanent(clue: Clue) {
  return clue.id === 'owls' || clue.id === 'riddler'
}

export function clueCalls(time: number, seed: number): CityEvent[] {
  const slot = Math.floor(time / interval)
  const reports: CityEvent[] = []
  for (let i = Math.max(0, slot - clues.length); i <= slot; i++) {
    const clue = clues[(seed % clues.length + i) % clues.length]
    const startsAt = i * interval + 24 + ((Math.imul(i + 1, 97) ^ seed) >>> 0) % 40
    if (startsAt > time || permanent(clue)) continue
    reports.push({
      id: 'clue-' + clue.id + '-' + i, site: clue.site, startsAt, endsAt: startsAt + 23,
      repairedAt: startsAt + 745, headline: 'Gotham Gazette · ' + clue.note,
    })
  }
  return reports
}

export function recordClueCalls(city: CityHistory) {
  for (const report of clueCalls(city.elapsed, city.seed)) city.add(report)
}

function reportFor(clue: Clue, reports: readonly CityEvent[], time: number) {
  return reports.find((report) => report.id.startsWith('clue-' + clue.id + '-') &&
    report.startsAt <= time && report.repairedAt > time)
}

export function visibleClues(reports: readonly CityEvent[], time: number) {
  return clues.filter((clue) => permanent(clue) || reportFor(clue, reports, time))
}

function location(clue: Clue, regional: boolean) {
  const id = !regional && 'islandSite' in clue ? clue.islandSite : clue.site
  const site = regional ? addressOf.get(id) : [...threeIslandsLayout.buildings, ...threeIslandsLayout.waterfront].find(b => b.id === id)
  if (!site) return
  return {
    site,
    floor: 'floor' in site ? site.floor : island(site.island).elevation,
  }
}

export function clueDressing(c: Clay, reports: readonly CityEvent[], time: number, regional: boolean,
  zoom: number, cx: number, cy: number) {
  if (zoom < 14.8) return
  const radius = 660 * 2 ** (13 - zoom)
  for (const clue of visibleClues(reports, time)) {
    const target = location(clue, regional)
    if (!target) continue
    const { site, floor } = target
    const [x, y] = site.center
    if (Math.hypot(cx-x,cy-y) > radius * 1.75 + 14) continue
    const a = site.yaw, d = site.footprint[1] * .5 + .16
    const s = Math.sin(a), k = Math.cos(a)
    const roof = clue.id === 'catwoman' || clue.id === 'owls'
    c.at(x - (roof ? 0 : d * s) + site.footprint[0] * .27 * k,
      y + (roof ? 0 : d * k) + site.footprint[0] * .27 * s, a, regional ? 1.52 : .74)
    c.baseHeight = floor + (roof ? site.height * .94 : 0)
    const age = time - (reportFor(clue, reports, time)?.startsAt ?? 0)
    switch (clue.id) {
      case 'joker':
        c.box(0,.01,1.15,1.62,.1,1.18,'cfb580')
        for (let i = -1; i < 2; i++)
          c.box(i*.33,.064,1.21,.65,.027,.14,'754b81',(i-1)*.41)
        c.rod([.72,.38],[.8 + .073 * Math.sin(time),.38],.46,.018,'88795e',1.7)
        c.ball(.8 + .073 * Math.sin(time),.38,1.85,.32,.28,.39,'9d438c',1)
        break
      case 'penguin':
        motor(c, 1, 0, 1, zoom > 16, .64)
        for (let i = 1; i <= 3; i++) c.box(i*.6,0,.18,.46,.37,.36,i % 2 ? '897455' : 'a28a6b')
        break
      case 'riddler':
        c.box(0,.013,.87,.32,.024,.43,'32463b')
        for (const [u,v,d,r] of [[0,1,.19,0],[.07,.943,.11,.47],[0,.875,.092,-.27],[0,.77,.06,0]])
          c.box(u,.032,v,d,.023,.042,'67eb72',r,1)
        break
      case 'ivy': {
        const growth = .25 + .75 * clamp(age / 240)
        for (let i=0;i<12;i++) {
          const w = Math.sin(i * 1.9)
          c.rod([.15, .17], [w * growth, .07 + i * .057], .04, .047, '476f3d', growth * i * .21)
          c.ball(w * growth, .08 + i * .057, growth * i * .21, .21, .14, .16, i % 2 ? '728844' : '536e39')
        }
        c.ball(.35,.71,.27,.67,.58,.42,'a55d52')
        c.ball(.35,.71,.49,.34,.35,.2,'d9a764')
        break
      }
      case 'freeze':
        c.cyl(0,.58,.25,.11,.5,'98cacc')
        c.ball(0,.58,.49,.29,.27,.21,'d2e9f7',1)
        for (let i=0;i<8;i++) c.put('k',-.9+i*.24,.03,1.2+(i%3)*.11,.13,.09,.36,'b2d8ec',.18*i,1)
        c.mist(0,.5,.32,2.5,.91,'b3daee',.15)
        break
      case 'two-face':
        c.box(0,.034,1.01,1,.054,1.14,'9e835f')
        c.box(.21,.075,1.01,.55,.014,1.07,'472f2a',-.05)
        c.box(-.27,.075,1.19,.29,.016,.12,'b05041')
        c.box(-.27,.075,.88,.29,.016,.07,'d7bf8c')
        break
      case 'scarecrow':
        for (let i=0;i<5;i++) {
          const f=(time*.23+i*.2)%1
          c.mist(f*3,.27,.44+f*.62,1.15+f*1.7,.65+f*.74,'b27b53',Math.sin(Math.PI*f)*.28)
        }
        break
      case 'croc':
        c.cyl(0,.48,.041,.4,.082,'504d49')
        c.cyl(.38,.62,.139,.38,.066,'777464')
        for (let i=0;i<8;i++) c.ball(.28*Math.sin(i*2),.65+i*.29,.023,.24,.14,.035,'48645a')
        break
      case 'catwoman':
        c.box(0,0,.023,1.36,1,.09,'353b49')
        c.box(0,.24,.32,1.29,.78,.073,'7ca9b0',.17)
        break
      case 'owls':
        c.ball(0,0,.28,.39,.31,.57,'918675')
        c.ball(0,.016,.56,.43,.28,.29,'7a7366')
        for (const side of [-1,1]) {
          c.ball(side*.086,.151,.56,.092,.069,.093,'ded7a4')
          c.ball(side*.086,.19,.56,.028,.03,.035,'393638')
        }
        break
    }
  }
  c.at()
  c.baseHeight = 0
}
