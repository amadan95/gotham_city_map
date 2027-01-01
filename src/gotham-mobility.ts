import { type Clay, U } from './clay.ts'
import { Route } from './models.ts'
import { boat } from './waterfront-life.ts'
import { motor } from './city-vehicles.ts'
import { pedestrian } from './city-figures.ts'
import { bridges, trace } from './gotham-map.ts'
import { addresses, riseClass } from './gotham-sites.ts'
import { crossingHeight } from './gotham-bridges.ts'
import { mileMotion } from './mile-landmarks.ts'
import { trains } from './gotham-transit.ts'
import { walks } from './gotham-plazas.ts'
import type { District } from './gotham-neighborhoods.ts'
import type { Moving } from './world.ts'
import { ferryLevel } from './scale.ts'

// Narrow turning circles just outside both docks keep the service on the water.
export const ferry = new Route(trace('174,352 179,350 199,344 215,348 216,352 206,355 184,355 174,352'))
export const shipping = [
  '370,391 397,394 423,401 451,405 467,411 447,405 418,402 395,396 370,391',
  '199,312 183,381 147,498 145,607 151,712 181,764 164,818 171,920 245,945 203,903 195,782 179,710 164,596 180,475 202,412 207,338 199,312',
  '515,589 531,597 573,597 597,606 618,629 640,682 715,701 767,685 724,790 592,890 589,930 680,892 819,703 776,448 689,420 645,473 635,486 625,487 608,479 587,467 560,504 564,559 555,583 515,589',
  '332,186 285,239 249,278 210,271 231,222 251,185 251,112 271,72 327,59 410,86 443,131 396,177 367,167 332,186',
  '355,819 374,831 411,837 465,811 475,807 462,812 424,842 400,875 355,915 293,926 333,897 372,856 375,836 355,819'
].map(s=>new Route(trace(s)))

export function circulation(c:Clay,district:District,t:number,z:number,x:number,y:number,transit:boolean,moving:Moving[]) {
  let cars=0,people=0
  const range=660*2**(13-z), night=1-U.day.value
  const near=(u:number,v:number)=>Math.hypot(u-x,v-y)/range
  function traveler(X:number,Y:number,h:number,a:number,d:number,side:number,id:number,car:boolean) {
    const u=X+d*Math.cos(a)-side*Math.sin(a), v=Y+d*Math.sin(a)+side*Math.cos(a)
    if(car) cars++
    else people++
    if(!car&&z<13.9)return
    const r=near(u,v)
    if(r>2.14)return
    const heading=a+(side<0?Math.PI:0)
    c.baseHeight=h
    if(car && (z<14.6||r>1.56)){
      c.at(u,v,heading)
      c.rect(0,0,.29,1.14,.52,.52,['c4ac81','ab6143','425460','9aa5a0'][id%4])
      c.rect(.56,0,.32,.14,.41,.18,'ffe6ac',0,1)
      c.rect(-.56,0,.32,.12,.38,.15,'ed5f3e',0,1)
    } else if(car) {
      c.at(u,v,heading,1.66)
      motor(c,id%4?id:0,d/.13,0,z>16.35&&r<1.58,night)
    } else {
      c.at(u,v,heading,1.62+.056*(id%5))
      pedestrian(c,id,t*9.8+id,1,z>16.4&&r<1.6,U.rain.value>.2)
    }
  }
  function stream(X:number,Y:number,a:number,l:number,k:number,h:number,bridge=-1) {
    const road=bridge!==-1
    const n=Math.ceil(l/(road?13:22))
    for(let i=0;i<n;i++){
      const id=487*k+i
      const side=(id%2?1:-1)
      const f=(((t*(road?3.8:2.6)/l+i/n+k*.138)%1)-.5)*side+.5
      traveler(X,Y,road?crossingHeight(bridges[bridge],f):h,a,l*f,side*(road?.86:.47),id,true)
      for(let j=0;j<2;j++) {
        const p=(i/n+j/(2*n)+k*.79+t*(.28+.035*(id%3))/l)%1
        const s=j?-1:1,q=s<0?1-p:p
        traveler(X,Y,road?crossingHeight(bridges[bridge],q)+.08:h,a,q*l,s*(road?2.16:1.092),id+j,false)
      }
    }
  }
  district.avenues.forEach(({a,angle,length,h},i)=>stream(...a,angle,length,i,h))
  bridges.forEach(({a:[u,v],b:[p,q]},i)=>stream(u,v,Math.atan2(q-v,p-u),Math.hypot(p-u,q-v),1000+i,0,i))
  for(const [i,[[u,v],[p,q],h,w]] of walks.entries()){
    const a=Math.atan2(q-v,p-u), l=Math.hypot(q-v,p-u), n=Math.ceil(l/2.55)
    for(let j=0;j<n;j++){
      const side=(i+j)%2?1:-1
      const d=((j/n+t*(.31+.028*(j%4))/l+i*.125)%1)*l
      traveler(u,v,h,a,side===1?d:l-d,side*w*(.1+.056*(j%4)),i*47+j,false)
    }
  }
  for(const site of addresses)if(site.land==='mile'){
    c.baseHeight=site.floor
    c.at(...site.center,site.yaw)
    c.construction={center:site.center,band:riseClass(site)}
    mileMotion(c,site.id,t)
    c.construction=undefined
  }
  for(const [i,r] of [ferry,...shipping].entries()){
    const n=i?Math.ceil(r.length/109):1
    for(let j=0;j<n;j++){
      const d=(i*1.37+j/n)*r.length+t*(i?1.64+.29*(j%3):2.24)
      const [u,v,a]=r.get(d)
      const scale=i?1.1+.43*(j%4):2.55
      c.baseHeight=ferryLevel+.15+.045*Math.sin(t*1.27+j)
      c.at(u,v,a,scale)
      boat(c,i?(i+j)%4:3,t)
      if(!i)moving.push({id:'ferry',name:'Arkham Ferry',x:u,y:v,h:2})
      for(const side of [-1,1]) for(let j=0;j<9;j++){
        const [p,q,dir]=r.get(d-(1.14+j*.37)*scale)
        c.at(p,q,dir,scale)
        c.rect(0,side*(.32+j*.079),-.051,.31,.083-j*.006,.025,'a8c7bc',-side*.19)
      }
    }
  }
  c.at()
  c.baseHeight=0
  if(transit)trains(c,t,moving)
  return { cars,people }
}
