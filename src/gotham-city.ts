import { Clay, type P } from './clay.ts'
import { coasts, floorOf, lands, bridges } from './gotham-map.ts'
import { type Address, addresses, citySigns, riseClass } from './gotham-sites.ts'
import { threeIslandsLayout as old, island } from './three-islands-layout.ts'
import { model, islandBoathouse, stationShed } from './islands.ts'
import { installLandmarkSigns } from './landmark-signs.ts'
import { waterfrontQuarters } from './waterfront-quarters.ts'
import { passengerQuay, passengerLiner } from './grand-waterfront.ts'
import { marketStreets } from './market-streets.ts'
import { ornament } from './ornament.ts'
import { buildCrossings } from './gotham-bridges.ts'
import { dressShores } from './gotham-shore.ts'
import { mainlandLandmark } from './mainland-landmarks.ts'
import { mileLandmark } from './mile-landmarks.ts'
import { boroughLandmark } from './borough-landmarks.ts'
import { neighborhoods } from './gotham-neighborhoods.ts'
import { buildRailway } from './gotham-transit.ts'
import { institution } from './gotham-institutions.ts'
import { ward } from './gotham-wards.ts'
import { portDistricts } from './gotham-harbor.ts'
import { landscape } from './gotham-landscape.ts'
import { plazas } from './gotham-plazas.ts'
import type { Streets } from './neighborhood.ts'

// Imported assemblies contain nested local origins (roof details, clock hands,
// train shed). Move every part about the same foundation, including its LOD pivot.
function transplant(c: Clay, parts: Clay, site: Address, origin: P, floor: number, yaw: number) {
  const [x,y] = site.center, s = site.scale, angle = site.yaw - yaw, band=riseClass(site)
  const u = Math.cos(angle)*s, v = Math.sin(angle)*s
  const X = (a: number,b: number) => x+(a-origin[0])*u-(b-origin[1])*v
  const Y = (a: number,b: number) => y+(a-origin[0])*v+(b-origin[1])*u
  for (const [key,data] of Object.entries(parts.data)) {
    const bucket = (c.data[key+'@'+Math.floor(x/112)+','+Math.floor(y/112)] ??= [])
    for(let j=0;j<data.length;j+=16){
      const a=data[j], b=data[j+2]
      bucket.push(X(a,b),site.floor+(data[j+1]-floor)*s,Y(a,b), data[j+3]+angle,
        data[j+4]*s,data[j+5]*s,data[j+6]*s,data[j+7],data[j+8],data[j+9],data[j+10],data[j+11],
        x,y,data[j+14]>=10 ? data[j+14]-Math.log2(s) : band,data[j+15])
    }
    data.length=0
  }
}

function landmarks(c: Clay) {
  const parts = new Clay()
  // The older detailing pass builds six addresses in one batch. Split those
  // by local pivot, then transform the props with their own parent buildings.
  const details=new Clay()
  marketStreets(details)
  for (const [i,s] of addresses.entries()) {
    const b = old.buildings.find(o=>o.id===s.id)
    const port = old.waterfront.find(o=>o.id===s.id)
    if (b) {
      const floor=island(b.island).elevation
      if (['station','monarch','station-books','station-florist','row-news','row-tailor'].includes(b.id)) {
        for(const [key,data] of Object.entries(details.data)){
          for(let j=0;j<data.length;j+=16)if(data[j+12]===b.center[0] && data[j+13]===b.center[1])
            (parts.data[key]??=[]).push(...data.slice(j,j+16))
        }
      }
      model(parts,b,i)
      parts.baseHeight=floor
      ornament(parts.at(...b.center,b.yaw),b)
      parts.baseHeight=0
      if (s.id==='station') stationShed(parts)
      transplant(c,parts,s,b.center,floor,b.yaw)
    } else if(port) {
      waterfrontQuarters(parts,port.id)
      if (port.id==='ward-boathouse') islandBoathouse(parts)
      if (port.id==='grand-pier') {
        passengerQuay(parts)
        passengerLiner(parts)
      }
      transplant(c,parts,s,port.center,port.floor,port.yaw)
    } else {
      c.construction={center:s.center,band:riseClass(s)}
      c.baseHeight=s.floor
      c.at(...s.center,s.yaw,1,1)
      if(['academy','conservatory','stage','zoo'].includes(s.id)) institution(c,s.id)
      else if(s.land==='arkham') ward(c,s.id)
      else if(s.land==='mile') mileLandmark(c,s.id)
      else if(s.land==='bristol'||s.id==='lady-gotham') mainlandLandmark(c,s.id)
      else boroughLandmark(c,s.id)
      c.construction=undefined
    }
  }
  details.dispose()
  parts.dispose()
  c.at()
  c.baseHeight=0
  installLandmarkSigns(c,citySigns)
}

export function buildGotham(c: Clay, streets: Streets) {
  for (const land of lands) {
    const green = land==='arkham' || land==='mooney' || land==='swamp' || land==='bristol'
    c.at().land(coasts[land],floorOf(land),green?'465642':land==='mile'?'948272':'7b736d','',.22)
  }
  const district = neighborhoods(c,streets)
  dressShores(c)
  for (const b of bridges) streets.add([b.a,b.b],3.3,b.name,true)
  buildCrossings(c)
  landscape(c)
  plazas(c)
  portDistricts(c)
  landmarks(c)
  buildRailway(c)
  c.at()
  c.baseHeight=0
  return district
}
