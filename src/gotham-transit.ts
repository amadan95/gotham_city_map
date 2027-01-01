import type { Clay } from './clay.ts'
import { Route, train, carPitch } from './models.ts'
import { trip } from './transit.ts'
import { railPlans } from './gotham-map.ts'
import type { Moving } from './world.ts'

export const railways = railPlans.map(plan => {
  const route = new Route(plan.path)
  const platforms = plan.stops.map(([i]) => route.ds[i * 12])
  const legs = platforms.map((from,i) => {
    const to = platforms[i+1] ?? route.length
    return { from,to,duration:(to-from)/4.1,wait:3 }
  })
  return { plan,route,platforms,legs,period:legs.reduce((s,l)=>s+l.duration+l.wait,0) }
})

export function buildRailway(c: Clay) {
  c.baseHeight=0
  for (const { plan,route,platforms } of railways) {
    const h=plan.height, n=Math.ceil(route.length/1.65), step=route.length/n
    for (let j=0;j<n;j++) {
      const [x,y]=route.get(j*step),[u,v]=route.get((j+1)*step)
      const a=Math.atan2(v-y,u-x)
      c.at((x+u)/2,(y+v)/2,a,1,1)
      c.rect(0,0,h-.18,step+.07,1.32,.37,'38474b')
      if(j%4===0 && !(plan.id==='copper' && Math.min(j,n-j)*step<13)){
        c.rect(0,0,h/2-.48,.65,.8,h+.26,'7c7366')
        c.rect(0,0,h-.42,.89,1.39,.31,'a89a88')
      }
      c.at((x+u)/2,(y+v)/2,a,1,15.1)
      for(const side of [-1,1]) {
        c.rect(0,side*.29,h+.078,step+.035,.057,.096,'baaa8c')
        c.rect(0,side*.659,h-.1,step+.04,.056,.109,plan.hue)
      }
      for (const t of [-.55,0,.55]) c.rect(t,0,h+.031,.126,1,.077,'57433a')
    }
    for (const d of platforms) {
      if(plan.id==='copper' && d===0) continue
      // Follow the actual carriageway around each bend, including platform edges.
      for(let j=-7;j<=7;j++) {
        c.at(...route.get(d+j*.88),1,1)
        for(const side of [-1,1]) {
          c.rect(0,1.2*side,h+.012,1.04,1.15,.33,'bca789')
          c.rect(0,.68*side,h+.192,.98,.085,.046,'efc863')
          if(Math.abs(j)>4)continue
          if(j%4===0) c.rect(0,1.57*side,h+.97,.136,.136,1.75,'344a49')
          c.rect(0,1.28*side,h+1.89,1.04,1.66,.147,'345955')
          c.rect(0,1.28*side,h+1.99,.96,1.29,.108,plan.hue)
          c.rect(0,.57*side,h+1.8,.77,.1,.15,'ffdf99',0,1)
        }
      }
    }
  }
  c.at()
}

export function trains(c:Clay,t:number,moving:Moving[]) {
  c.baseHeight=0
  for(const [i,{plan,route,period,legs}] of railways.entries()) {
    for(let j=0;j<3;j++){
      const {d,door}=trip(t+i*7+j*period/3,legs)
      train(c,route,d+1.5*carPitch*.23,plan.hue,.23,plan.height,door)
      const [x,y]=route.get(d)
      if(!j)moving.push({ id:plan.id,name:plan.name,x,y,h:plan.height+1.15 })
    }
  }
  c.at()
}
