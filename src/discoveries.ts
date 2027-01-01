import { type Clay, ease, U } from './clay.ts'
import { addressOf } from './gotham-sites.ts'
import { threeIslandsLayout, island } from './three-islands-layout.ts'
import { pedestrian } from './city-figures.ts'
import { motor } from './city-vehicles.ts'

export const discoveries = [
  { id:'memorial', site:'monarch', note:'Two fresh roses lie beside a string of broken pearls.' },
  { id:'penny', site:'armory', note:'A giant copper penny is strapped flat to a truck.' },
  { id:'gala', site:'wayne', note:'A notice announces the Wayne Foundation benefit.' },
  { id:'dent', site:'hall', note:'An old Harvey Dent for District Attorney poster is still on the wall.' },
  { id:'jason', site:'station', note:'A missing-person notice for Jason Todd is pinned near the station.' },
  { id:'subway', site:'transit-office', note:'An old subway stair leads down to a locked Wayne Transit gate.' },
  { id:'break', site:'ace', note:'An ACE worker is taking a break outside the night shift.' },
  { id:'dog', site:'manor', note:'A black-and-tan dog is making its rounds at Wayne Manor.' },
  { id:'red', site:'shreck', note:'An upstairs flat glows red above the shuttered street.' },
  { id:'janitor', site:'arkham', note:'The night janitor is still sweeping the Arkham entrance.' },
] as const
type Discovery = (typeof discoveries)[number]

export function discoveryVisible(item: Discovery, time: number, night: boolean) {
  switch (item.id) {
    case 'penny': return time % 141 < 26
    case 'break': return night && time % 139 > 73
    case 'red':
    case 'janitor': return night
    default: return true
  }
}

export function discoverySite(item: Discovery, regional: boolean) {
  const id = item.id === 'subway' && regional ? 'station' : item.site
  const site = regional ? addressOf.get(id) : threeIslandsLayout.buildings.find(b=>b.id===id)
  if (!site) return
  const side = item.id === 'jason' || item.id === 'dent' || item.id === 'red' ? -.29 : .31
  const cos = Math.cos(site.yaw), sin = Math.sin(site.yaw)
  const v = site.footprint[1] * .5 + .46, u = side * site.footprint[0]
  const floor = 'floor' in site ? site.floor : island(site.island).elevation
  return { id, x:site.center[0]+u*cos-v*sin, y:site.center[1]+u*sin+v*cos, floor, yaw:site.yaw }
}

export function discover(c: Clay, time: number, regional: boolean, zoom: number, cx: number, cy: number) {
  if (zoom < 15.65) return
  const night = U.day.value < .58
  const span = 660 * 2 ** (13 - zoom)
  const scale = regional ? 1.57 : .77
  for (const item of discoveries) {
    const site = discoverySite(item,regional)
    if (!site || !discoveryVisible(item,time,night) || Math.hypot(cx-site.x,cy-site.y) > span * 1.6 + 21) continue
    const cos = Math.cos(site.yaw), sin = Math.sin(site.yaw)
    function place(u = 0, v = 0, angle = 0) {
      c.at(site!.x + scale * (u*cos-v*sin), site!.y + scale*(u*sin+v*cos), site!.yaw+angle,scale)
      c.baseHeight = site!.floor + .08
    }
    place()
    switch(item.id) {
      case 'memorial':
        for (let i=0;i<10;i++) c.ball(Math.cos(i*.53)*.26,Math.sin(i*.53)*.18,.024,.045,.044,.043,'eee1c3')
        for (let i of [-1,1]) {
          c.rod([i*.18,.07],[i*.3,.44],.031,.028,'6e774e',.046)
          c.ball(i*.3,.44,.075,.15,.14,.12,'ae4548')
        }
        break
      case 'penny': {
        const p=ease((time%141)/26)
        place(-12+p*25,1.43)
        motor(c,3,p*75,0,true,1-U.day.value)
        c.box(-.52,0,.24,1.32,.68,.14,'725c48')
        c.cyl(-.73,0,.37,.63,.115,'a76f43')
        c.cyl(-.73,0,.438,.54,.025,'b77b4b')
        c.ball(-.81,0,.458,.45,.27,.06,'bf8f62')
        for (const side of [-1,1]) c.box(-.72,side*.26,.49,1.32,.05,.024,'d3bd89')
        break
      }
      case 'gala':
      case 'dent':
      case 'jason': {
        const w=item.id==='dent'?1.3:.85
        c.box(0,0,1.12,w,.074,.77,item.id==='gala'?'d4b68c':'d5c7ae')
        c.box(0,.041,1.33,w*.85,.029,.13,item.id==='dent'?'b55548':'645b55')
        if (item.id==='jason') c.ball(0,.05,1.11,.19,.07,.26,'685b58')
        for (let i=0;i<3;i++) c.box(0,.045,.93-i*.078,w*(.66-i*.14),.025,.027,'857663')
        break
      }
      case 'subway':
        place(1,1.4)
        c.box(0,0,.11,1.45,1.9,.21,'3e4547')
        for (let i=0;i<5;i++) c.box(0,-.67+i*.31,.24-i*.034,1.22,.315,.12,'777774')
        for (const side of [-1,1]) {
          c.rod([side*.75,-.9],[side*.75,.94],.76,.06,'585d5a',.49)
          c.rod([side*.75,.94],[side*.75,.94],.49,.05,'585d5a',.18)
        }
        for(let j=-3;j<=3;j++) c.rod([j*.17,-.91],[j*.17,-.91],.2,.036,'575a56',1.03)
        break
      case 'break':
        place(.35,1.12,.67)
        pedestrian(c,14,time,0,true,false)
        c.cyl(.17,.12,.24,.036,.082,'b9aa8e')
        c.mist(.12,.025,.6+(time*.33%1)*.55,.38,.7,'969da5',.14)
        break
      case 'dog': {
        const a=time*.31
        place(Math.sin(a)*2.7,1.85+Math.cos(a)*.64,Math.cos(a)>0?0:Math.PI)
        c.ball(0,0,.2,.4,.16,.22,'43382f')
        c.ball(.24,0,.28,.18,.14,.19,'594333')
        c.ball(.33,0,.253,.14,.13,.11,'353434')
        for(const side of [-1,1]) {
          c.put('k',.18,side*.065,.392,.086,.045,.12,'382e30')
          for (const x of [-.135,.147]) {
            const step=Math.sin(time*12+x*12+side)*.046
            c.rod([x,side*.06],[x+step,side*.07],.155,.038,'92715a',.018)
          }
        }
        c.rod([-.17,0],[-.32,Math.sin(time*8)*.055],.24,.033,'433731',.29)
        c.box(.17,0,.275,.05,.145,.044,'7d4447')
        break
      }
      case 'red':
        c.box(0,0,3.46,.61,.12,.71,'463641')
        c.box(0,.078,3.46,.51,.068,.61,'ab393c',0,1)
        c.box(Math.sin(time*.49)*.11,.117,3.42,.115,.023,.35,'553239')
        c.box(0,.124,3.47,.03,.041,.61,'493937')
        break
      case 'janitor': {
        place(Math.sin(time*.37)*.66,.61)
        pedestrian(c,26,time*7,.36,true,false)
        const swing=Math.sin(time*4)*.06
        c.rod([.012,-.045],[.087,swing-.077],.167,.009,'765a48',.014)
        c.box(.09,swing-.077,.017,.061,.081,.03,'a78e6e')
        c.cyl(-.34,.11,.061,.058,.122,'809098')
        break
      }
    }
  }
  c.at()
  c.baseHeight=0
}
