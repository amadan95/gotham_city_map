import {type Clay, rng, type P} from './clay.ts'
import {inside} from './data.ts'
import {coasts, lands, floorOf, parks, lakes, bridges, type Land} from './gotham-map.ts'
import {addresses,citySigns} from './gotham-sites.ts'
import type {Streets} from './neighborhood.ts'
import {railways} from './gotham-transit.ts'

type Bounds = { x:number; y:number; w:number; d:number; a:number }
export type Avenue = {a:P; b:P; h:number; angle:number; length:number; width:number; land:Land}
export type District = {buildings:number; avenues:Avenue[]}

// Oriented lots, including side setbacks. A small spatial index keeps all
// clearance checks local even on the largest mainland grid.
function parcel(x:number,y:number,w:number,d:number,angle=0):Bounds {
  return {x,y,w:w/2,d:d/2,a:angle}
}
export function touches(a:Bounds,b:Bounds) {
  const dx=a.x-b.x, dy=a.y-b.y
  const u=Math.abs(Math.cos(a.a-b.a)), v=Math.abs(Math.sin(a.a-b.a))
  const p=Math.cos(a.a),q=Math.sin(a.a),r=Math.cos(b.a),s=Math.sin(b.a)
  return Math.abs(p*dx+q*dy)<a.w+u*b.w+v*b.d && Math.abs(p*dy-q*dx)<a.d+v*b.w+u*b.d &&
    Math.abs(r*dx+s*dy)<b.w+u*a.w+v*a.d && Math.abs(r*dy-s*dx)<b.d+v*a.w+u*a.d
}
class Lots {
  grid=new Map<number,Bounds[]>()
  add(b:Bounds) {
    const r=b.w+b.d
    for(let x=Math.floor((b.x-r)/32); x<=(b.x+r)/32; x++) for(let y=Math.floor((b.y-r)/32);y<=(b.y+r)/32;y++){
      const k=x*1000+y
      if(!this.grid.has(k)) this.grid.set(k,[])
      this.grid.get(k)!.push(b)
    }
  }
  across([x,y]:P,[u,v]:P,w:number) {
    this.add(parcel((x+u)/2,(y+v)/2,Math.hypot(x-u,y-v)+.22,w,Math.atan2(v-y,u-x)))
  }
  hits(b:Bounds) {
    const r=b.w+b.d
    for(let x=Math.floor((b.x-r)/32); x<=(b.x+r)/32; x++) for(let y=Math.floor((b.y-r)/32);y<=(b.y+r)/32;y++){
      const arr=this.grid.get(x*1000+y)
      if(arr?.some(a=>touches(a,b)))return true
    }
    return false
  }
}

type Grid = [number,number,number,number,number]
const grids:Partial<Record<Land,Grid>>={
  bristol:[35,520,.044,26,19],burnley:[404,318,.319,19.8,14.45],
  somerset:[380,484,.29,18.4,13.6],old:[344,661,.306,21,15.3],
  east:[625,542,-.064,18.7,14.8],tricorner:[282,837,.31,22.8,15.2]
}
const streetNames:Partial<Record<Land,string[]>>={
  bristol:['Bristol Road','Burnside Avenue','Wayne Parkway','Goodwin Boulevard'],
  burnley:['Diamond Avenue','Coventry Street','Otisburg Way','Sprang Promenade','Carmine Road'],
  somerset:['Dixon Street','East End Avenue','The Bowery','Reservoir Road','Park Row'],
  old:['Cauldron Street','Gotham High Street','Grant Avenue','Hill Street','Financial Avenue'],
  east:['Ward Street','East River Road'],tricorner:['Shipyard Road','Foundry Street']
}
const brass='b99d71',slate='3b454f',ivory='c7b094'
const brown=['835646','976a59','84594d','765153','784c3d','a4775d','6e5050','75544b']
const spires=['796957','a08773','766659','6f6664','8c7566','715849','6c6a6b','68777d']
const metal=['52616b','586974','596771','405e67','668185','576470']
const slateRoofs=['3c434e','48454a','704b3f','465259','436763','453c41','5e5152']
const wallpapers=['ce9453','eac27e','a5d3c5','f0b566']

function building(c:Clay,b:Bounds,land:Land,random:()=>number) {
  const {x,y,a}=b,w=b.w*2,d=b.d*2
  const pick=(list:string[])=>list[Math.floor(random()*list.length)]
  const front=random()<.5?a:a+Math.PI
  c.at(x,y,front,1,1.25)
  const dist=Math.hypot
  const weight=(u:number,v:number,r:number)=>Math.max(0,1-dist(x-u,y-v)/r)
  const downtown=Math.max(weight(415,320,93),weight(468,270,105)*.87,weight(301,722,74)*.74,weight(614,539,62)*.56)
  const market=land==='somerset' && (x<335 || x>456)
  const industrial=land==='tricorner'||land==='bristol'&&y>341&&y<499||land==='old'&&x>536
  const works=industrial && (random()<.65 || land==='old'&&x>582)
  const glass=downtown>.25 && random()<.22
  const tall=!works && downtown>.19 && (random()<.42+downtown*.42)
  const brick=works||market||(!tall&&random()<.82)
  const h=works?2.8+4.4*random():tall?7.9+downtown*(8+random()**1.8*30):2.7+random()**1.4*7+3.7*downtown
  const color=glass?pick(metal):brick?pick(brown):pick(spires)
  const roof=pick(slateRoofs),theme=Math.floor(random()*11)
  const kind=glass?25:works?27:brick?20+theme%3:23+theme%2
  c.rect(0,0,.21,w+.18,d+.16,.42,'968675')
  if(tall) {
    const steps=glass?2:2+theme%3
    let base=.38
    for(let k=0;k<steps;k++){
      const top=k===steps-1?h:h*(k+1)/steps, f=1-.49*k/steps
      const dx=glass?Math.sin(k*1.17)*w*.1:0
      c.rect(dx,0,(base+top)/2,w*f,d*f,top-base,color,0,kind)
      c.rect(dx,0,top,w*f+.18,d*f+.18,.22,glass?'759497':ivory)
      if(!glass)for(const side of [-1,1])c.rect(side*w*f*.405,d*f*.5,(base+top)/2,.208,.2,top-base,theme%2?ivory:brass)
      base=top
    }
    if(glass) {
      c.rect(.07*w,0,h+.58,w*.35,d*.4,1.06,slate,0,28)
      c.rect(.07*w,0,h+1.16,w*.35,d*.4,.1,'8bb8b5',0,1)
    }else if(theme%3===0) {
      c.cyl(0,0,h+.48,w*.46,.97,brass)
      c.put('g',0,0,h+1.03,w*.46,w*.46,2.11,roof)
    }else{
      c.rect(0,0,h+.7,w*.42,d*.41,1.54,color,0,23)
      c.put(theme%2?'h':'r',0,0,h+2.25,w*.48,d*.45,1.71,roof)
    }
    if(theme%4!==0){
      c.rect(0,0,h+2.27,.122,.122,4.54,brass)
      c.put('t',0,0,h+4.61,.23,.23,.26,theme%2?'ff9c69':'ffdc9c',0,1)
    }
  }else{
    const mansard=!works && theme%4===2
    c.rect(0,0,h/2,w,d,h,color,0,kind)
    c.rect(0,0,h,w+.16,d+.15,.24,theme%3===0?ivory:roof)
    if(works&&theme<5){
      for(const s of [-1,0,1]){
        c.put('r',0,s*d/3,h+.54,w,d*.34,1.2,roof)
        c.rect(0,s*d/3,h+1.12,w*.78,d*.093,.138,theme<2?'729098':'b19870',0,theme===3?18:0)
      }
      if(theme%3===0)c.cyl(w*.31,-d*.32,h+2.2,.62,5.4,'855141')
    }else if(works && theme<8){
      for(const j of [-1,1]){
        const diameter=Math.min(w*.78,d*.38)
        c.cyl(0,j*d*.239,h+.79,diameter,1.61,'76675a')
        c.cyl(0,j*d*.239,h+1.56,diameter+.28,.16,'b5a28c')
        c.put('k',0,j*d*.239,h+1.99,diameter,diameter,.84,roof)
      }
    }else if(mansard){
      c.put('h',0,0,h+1.02,w,d,2.16,roof)
      c.rect(0,0,h+1.23,w*.55,d*.55,.68,roof)
      for(const s of [-1,1])c.rect(s*w*.29,d*.35,h+.54,.74,.75,1.16,ivory,0,21)
    }else if(theme===1||theme===3||theme===5) {
      c.put('r',0,0,h+.84,d,w,1.88,roof,Math.PI/2)
      c.rect(-w*.25,-d*.13,h+1,.55,.57,2.5,brown[1])
    }else if(theme===8){
      c.cyl(-w*.18,0,h+.9,1.89,1.84,'76553e')
      c.put('k',-w*.18,0,h+2.1,2.12,2.12,.76,slate)
    }else{
      c.rect(-w*.18,-d*.08,h+.43,w*.42,d*.45,.78,roof,0,24)
      if(theme===0)c.rect(.26*w,d*.26,h+.53,.55,.67,1.05,color)
    }
  }
  // A separate architectural pass appears near street level.
  c.at(x,y,front,1,15.25)
  const awning=theme%3===1?'286657':theme%3===0?'914039':'2f475b'
  const z=Math.min(1.41,h*.31)
  c.rect(0,d/2+.06,z/2,w*.86,.13,z,'383c3d')
  for(const i of [-1,0,1]) {
    c.rect(w*.276*i,d/2+.14,z*.55,w*.229,.064,z*.69,i===0?'605247':pick(wallpapers),0,i===0?0:18)
    c.rect(w*.276*i,d/2+.2,z*.55,.057,.072,z*.71,slate)
  }
  c.rect(0,d/2+.27,z+.17,w*.88,.67,.228,awning)
  for(const s of [-1,1]){
    c.rect(s*w*.455,d/2+.12,z*.61,.23,.31,z*1.23,ivory)
    c.rect(s*w*.43,d/2+.26,1.15,.13,.115,.23,'ffce81',0,1)
    if(!works && theme%3===2)c.rect(s*w*.35,d/2,h*.57,.17,.26,h*.82,ivory)
  }
}

export function neighborhoods(c:Clay,streets:Streets):District {
  const random=rng(94881)
  const blocked=new Lots(),plots=new Lots(),roadways=new Lots()
  const avenues:Avenue[]=[]
  let count=0
  for(const s of addresses){
    const [x,y]=s.center, [w,d]=s.footprint
    blocked.add(parcel(x,y,w+.86,d+.86,s.yaw))
    plots.add(parcel(x-1.2*Math.sin(s.yaw),y+1.2*Math.cos(s.yaw),w+2,d+4.42,s.yaw))
  }
  // Each public entrance has a real forecourt wide enough for its sign.
  for (const s of citySigns) {
    const distance=Math.max(3.8,s.width*.78)
    plots.add(parcel(s.x-Math.sin(s.yaw)*distance/2,s.y+Math.cos(s.yaw)*distance/2,s.width+.87,distance+.7,s.yaw))
  }
  // Reserve a curved approach to the theatre and the four custom row houses.
  const row=parcel(467,538,19,12,.17)
  plots.add(row)
  blocked.add(row)
  for(const b of bridges){
    plots.across(b.a,b.b,7)
    roadways.across(b.a,b.b,6)
  }
  for(const {route,plan} of railways) {
    route.pts.slice(1).forEach((p,i)=>plots.across(route.pts[i],p,2.34))
    for(const [i] of plan.stops) {
      const [x,y]=plan.path[i]
      plots.add(parcel(x,y,17,6,route.get(route.ds[12*i])[2]))
    }
  }
  for(const k of lands) {
    const config=grids[k]
    if(!config) continue
    const [ox,oy,angle,w,d]=config, coast=coasts[k]
    const cos=Math.cos(angle),sin=Math.sin(angle)
    const pos=(x:number,y:number):P=>[ox+x*cos-y*sin,oy+x*sin+y*cos]
    const allowed=(p:P)=>{
      const [x,y]=p
      if(k==='bristol'&&(x < -67+27*Math.cos(y*.022)+22*Math.sin(y*.041) || y>794-Math.max(0,52-x)*.27 || y<158 || (y<322 && x<55+17*Math.sin(y*.036))))return false
      return inside(p,coast) && !parks.some(poly=>inside(p,poly))
    }
    const local=coast.map(([x,y])=>[(x-ox)*cos+(y-oy)*sin,(y-oy)*cos-(x-ox)*sin])
    const left=Math.floor(Math.min(...local.map(p=>p[0]))/w)*w
    const right=Math.ceil(Math.max(...local.map(p=>p[0]))/w)*w
    const north=Math.floor(Math.min(...local.map(p=>p[1]))/d)*d
    const south=Math.ceil(Math.max(...local.map(p=>p[1]))/d)*d
    const level=floorOf(k)
    c.baseHeight=level
    for(let y=north;y<south-.1;y+=d)for(let x=left;x<right-.1;x+=w) {
      const divisions=(k==='bristol'&&random()<.46?1:2)+Math.floor(random()*2)
      const rear=random()<.49 && k!=='bristol'
      for(let j=0;j<divisions;j++) {
        const X=x+1.51+(j+.5)*(w-3.02)/divisions,Y=y+d/2
        const bw=(w-3.02)/divisions-.27-random()*.54,bd=d-3.18-random()*1.54
        const [px,py]=pos(X,Y)
        if(!allowed([px,py]) || ![-1,1].every(u=>[-1,1].every(v=>allowed(pos(X+u*(bw/2+.56),Y+v*(bd/2+.56))))))continue
        const box=parcel(px,py,bw,bd,angle)
        if(plots.hits(box))continue
        // Break up long rows with a pair of back-to-back narrow lots and
        // occasional courts in the deeper blocks away from the city towers.
        if(rear&&bd>8&&Math.hypot(px-426,py-319)>81&&random()<.65){
          for(const side of [-1,1]){
            const length=bd*(.405+.083*random())
            const [u,v]=pos(X,Y+side*(bd-length)/2)
            building(c,parcel(u,v,bw,length,angle),k,random)
            count++
          }
        } else {
          building(c,box,k,random)
          count++
        }
      }
    }
    // Clip each cross street to the actual coast, greens and civic lots.
    for(let axis=0;axis<2;axis++){
      const start=axis?left:north,end=axis?right:south
      const begin=axis?north:left,finish=axis?south:right
      const a=angle+axis*Math.PI/2, step=axis?w:d
      for(let v=start,n=0;v<=end+.1;v+=step,n++){
        const wide=n%3===1, width=wide?1.87:1.34
        let first=NaN
        const point=(u:number,offset=0)=>axis?pos(v+offset,u):pos(u,v+offset)
        for(let u=begin;u<=finish+2;u+=1.7){
          const p=point(u)
          const open=u<finish && allowed(p) && allowed(point(u,1.44)) && allowed(point(u,-1.44)) &&
            !blocked.hits(parcel(...p,1.91,width+.24,a))
          if(open && !Number.isFinite(first))first=u
          if((!open || u>=finish) && Number.isFinite(first)){
            const length=u-first-1.7
            if(length>2.7){
              const from=point(first),to=point(u-1.7), [x,y]=point(first+length/2)
              c.at(x,y,a,1,1)
              c.rect(0,0,.037,length,width+.72,.073,'b3a18b')
              c.rect(0,0,.078,length+.04,width,.05,wide?'524e4d':'625852',0,wide?13:3)
              const names=streetNames[k]!
              const name=wide?names[(Math.floor(n/3)+axis*2)%names.length]:''
              streets.add([from,to],width,name,wide)
              if(wide && length>12) {
                avenues.push({a:from,b:to,h:level+.115,angle:a,length,width,land:k})
                c.at(x,y,a,1,14.7)
                for(let i=1.25;i<length;i+=2.22)c.rect(i-length/2,0,.112,.93,.051,.013,'d0bb91')
                for(let j=0;j<length-1;j+=7.2){
                  const side=(Math.round(j/7.2)%2?1:-1)
                  c.rect(j-length/2+.55,side*1.18,.74,.082,.082,1.34,'2f4145')
                  c.put('t',j-length/2+.55,side*1.18,1.48,.35,.35,.41,'ffcd83',0,1)
                }
              }
            }
            first=NaN
          }
        }
      }
    }
  }
  c.at()
  c.baseHeight=0
  // Rubbed clay greens and inset blue water at Robinson and Grant parks.
  for (const poly of parks) {
    const id=lands.find(k=>inside(poly[0],coasts[k])) ?? 'bristol'
    const h=floorOf(id)
    c.at().land(poly,h+.048,'5e814f','',.055)
    c.path([...poly,poly[0]],h+.023,.68,'b09d7f',0)
  }
  for(const lake of lakes){
    c.at().land(lake,.866,'367b85','',.051)
    c.path([...lake,lake[0]],.837,.53,'b3a487',0)
  }
  let planted=0
  for(let i=0;i<24500;i++){
    const x=random()*735-33, y=random()*1050
    const p:P=[x,y]
    const park=parks.some(poly=>inside(p,poly))
    const rural=x<215&&inside(p,coasts.bristol)&&(y<165 || x<47&&y<344 || y>950)
    const hill=x>209&&x<343&&y<398&&inside(p,coasts.arkham)
    const wild=hill||inside(p,coasts.swamp)||inside(p,coasts.narrows)||inside(p,coasts.mooney)
    if(!(rural || park || wild) || lakes.some(poly=>inside(p,poly)))continue
    if(plots.hits(parcel(x,y,1.55,1.55))||roadways.hits(parcel(x,y,2,2)))continue
    const size=(hill?2.2:1.35)+random()*(rural?4.6:2.27)
    const h=hill?4.3:.79
    c.at(x,y,0,1,1)
    c.rect(0,0,h+.24*size,.17,.17,.49*size,'584738')
    const color=['315844','416448','31564c','6c814d','6a7442','2d4943','8e6845'][i%7]
    if(i%5===0)c.put('k',0,0,h+size*.63,size*.69,size*.69,size*1.23,color)
    else c.put('g',0,0,h+size*.68,size*.84,size*.74,size*.88,color,i,7)
    planted++
  }
  c.at()
  return {buildings:count+addresses.length,avenues}
}
