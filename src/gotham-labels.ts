import type { Ink, Options } from './ink.ts'
import type { World } from './world.ts'
import { boroughs, directions, bridges } from './gotham-map.ts'
import { addresses } from './gotham-sites.ts'
import { railways } from './gotham-transit.ts'
import { ferry } from './gotham-mobility.ts'

const gold='#ffdb99', ivory='#fff1cf', teal='#b4e5eb'
const keySites=['wayne','station','arkham','manor','monarch','gcpd','hall','church','goodwin','lady-gotham','blackgate','mile-wheel','new-gotham','chinatown','star-labs','sound-light','reservoir-house','iceberg','clock','bowery']
const major = new Map([
  ['wayne','Wayne Tower'],['station','Gotham Central'],['arkham','Arkham Asylum'],['monarch','Monarch Theatre'],
  ['manor','Wayne Estate'],['gcpd','GCPD'],['goodwin','Goodwin Airport'],['lady-gotham','Lady Gotham'],
  ['church','Gotham Cathedral'],['new-gotham','Broadcast Tower'],['mile-wheel','Skywheel'],['iceberg','Iceberg Lounge']
])

export function greaterLabels(ink:Ink,world:World,opt:Options,alpha:number,selected:string) {
  const {e,g}=ink
  if(e.streetBlend>.05)return
  const phone=e.w<660, z=e.z
  const overview=z<13.1
  const visible=(x:number,y:number)=>x>0 && x<e.w && y>0 && y<e.h
  const range=(u:number,v:number)=>Math.hypot(u-e.x,v-e.y)/e.span
  g.save()
  g.globalAlpha=alpha
  g.lineJoin='round'
  g.textAlign='center'
  g.textBaseline='middle'
  function name(id:string,label:string,x:number,y:number,size:number,color:string,angle=0,water=false,plate=false) {
    if(!visible(x,y))return false
    g.font=(water?'italic 600 ':plate?'600 ':'bold ')+size+'px '+(plate?'Arial,sans-serif':'Georgia,serif')
    g.letterSpacing=plate?'0px':size>15?'.67px':'.2px'
    const l=g.measureText(label).width+(plate?16:2),h=size+(plate?8:3)
    const w=Math.abs(l*Math.cos(angle))+Math.abs(h*Math.sin(angle))
    const height=Math.abs(l*Math.sin(angle))+Math.abs(h*Math.cos(angle))
    if(!ink.free(x,y,w,height,2)||ink.trace?.crosses(x,y,w,height))return false
    const hit={x,y,w,h:height,id}
    ink.avoid.push(hit)
    ink.hits.push({...hit,h:Math.max(height,18)})
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    if(plate){
      g.beginPath()
      g.roundRect(-l/2,-h/2,l,h,4)
      g.fillStyle='#101f2ee8'
      g.fill()
      g.strokeStyle='#d8b577bb'
      g.lineWidth=.86
      g.stroke()
    } else {
      g.lineWidth=size>14?4:3.3
      g.strokeStyle=water?'#152f42de':'#101d2bec'
      g.strokeText(label,0,0)
      g.shadowColor='#0c1626'
      g.shadowBlur=3
    }
    g.fillStyle=id===ink.hover||id===selected?gold:color
    g.fillText(label,0,.3)
    g.restore()
    return true
  }
  if(opt.transit&&opt.plan){
    for(const {route,plan,platforms} of [...railways,{route:ferry,plan:{hue:'8ae7ee',height:0},platforms:[]}]){
      const color='#'+plan.hue
      g.beginPath()
      for(const [u,v] of route.pts)g.lineTo(...e.project(u,v,plan.height))
      g.strokeStyle='#102739bb'
      g.lineWidth=4
      g.stroke()
      g.strokeStyle=color
      g.lineWidth=2
      g.stroke()
      for(const d of platforms){
        const [u,v]=route.get(d)
        g.beginPath()
        g.arc(...e.project(u,v,plan.height),z>13?4.4:2.55,0,7)
        g.fillStyle=ivory
        g.fill()
        g.stroke()
      }
    }
  }
  if(opt.labels&&z<15.4 && !selected && (e.pitch<27||opt.plan)) {
    for(const [i,[label,u,v]] of boroughs.entries()){
      const main=[0,1,3,5,7].includes(i)
      const small=i>=12
      if((small&&z<(phone?13.2:12.46))||(main&&z>14.45))continue
      const size=main?(phone?14:20):small?(phone?10:12):(phone?10.8:14)
      const [x,y]=e.project(u,v,2)
      name(label==='Robinson Park'?'park':'district-'+i,label,x,y,size,ivory,i===1&&overview?-1.46:0)
    }
    for(const [i,[label,u,v,angle]] of directions.entries()){
      const main=i===0||i===8
      let [x,y]=e.project(u,v)
      if(i===8&&overview) {
        if(phone) { x=Math.min(e.w-117,x-40); y+=58 }
        else { x+=Math.min(138,Math.max(0,(e.w-e.h*.81)/4));y-=36 }
      }
      let tilt=angle+e.b
      tilt-=Math.round(tilt/Math.PI)*Math.PI
      const size=main?(phone?14:i===8?26:21):(phone?9.2:12)
      if(!name('water-'+i,label,x,y,size,teal,tilt,true) && main && overview){
        for(const dy of [26,50,-27,-47,74])if(name('water-'+i,label,x,y+dy,size-1,teal,tilt,true))break
      }
    }
    for(const [i,b] of bridges.entries()){
      if (overview&&![2,8,9].includes(i))continue
      const [u,v]=b.a, [p,q]=b.b
      const [x,y]=e.project((u+p)/2,(v+q)/2,3.8)
      name('bridge-'+i,b.name,x,y-6,phone?9.5:11.5,ivory)
    }
  }
  const rank=(id:string)=>id===selected?-2:id===ink.hover?-1:keySites.includes(id)?keySites.indexOf(id):99
  const markers=[]
  for(const s of [...addresses].sort((a,b)=>rank(a.id)-rank(b.id))) {
    const {id,center:[u,v],floor,height}=s
    if(range(u,v)>2.2)continue
    const iconic=major.has(id)
    const [x,y]=e.project(u,v,floor+height*(iconic?.62:.42))
    const foot=e.project(u,v,floor)[1], crown=e.project(u,v,floor+height)[1]
    if(!visible(x,y)||foot<crown-1)continue
    const w=Math.max(overview?(phone?16:20):32,Math.min(126,s.footprint[0]*e.h/e.span*.8))
    markers.push({x,y,w,h:Math.max(w*.85,foot-crown),id})
    if(!opt.labels || (selected && z>14.4 && !opt.plan))continue
    if(overview||z<14.75) {
      g.beginPath()
      const radius=id===ink.hover?5:overview?(phone?1.5:2.2):3.35
      if(iconic){
        const d=radius+2.3
        g.moveTo(x,y-d)
        g.lineTo(x+d,y)
        g.lineTo(x,y+d)
        g.lineTo(x-d,y)
        g.closePath()
        g.shadowColor='#ffc06f'
        g.shadowBlur=5
      } else g.arc(x,y,radius,0,7)
      g.fillStyle=id===ink.hover?'#fff':gold
      g.fill()
      g.lineWidth=1.21
      g.strokeStyle='#512e20'
      g.stroke()
      g.shadowBlur=0
    }
    if(id===selected)continue
    if(overview && id!==ink.hover){
      if(!iconic || phone&&!['goodwin','manor','wayne','gcpd'].includes(id))continue
      const title=major.get(id)!
      const side=['wayne','arkham','manor','iceberg','goodwin','gcpd','church'].includes(id)?-1:1
      const size=phone?10.6:12.25
      const delta=(title.length*size*.27+12)*side
      const choices=id==='manor'||id==='goodwin'?[0,delta]:[delta,0,-delta]
      for(const dx of choices){
        const dy=dx===0?14:id==='station'?3:-9
        if(name(id,title,x+dx,y+dy,size,gold))break
        if(id==='station'&&dx>0&&name(id,title,x+dx+9,y-16,size,gold))break
      }
      continue
    }
    if(z<13.74 && !overview && rank(id)>22)continue
    if((z>16.62||e.pitch>=28) && !opt.plan && id!==ink.hover)continue
    const label=s.name
    const row=overview?y+14:crown-16
    name(id,label,x,row,(phone?10.5:12)+(iconic?1:0),iconic?gold:ivory,0,false,true)
  }
  for(const m of world.moving) {
    const [x,y]=e.project(m.x,m.y,m.h)
    if(!visible(x,y)||range(m.x,m.y)>2.1)continue
    if(opt.transit&&opt.plan){
      g.fillStyle=ivory
      g.beginPath()
      g.arc(x,y,3.88,0,7)
      g.fill()
      g.lineWidth=1.5
      g.strokeStyle='#2a3543'
      g.stroke()
    }
    if(opt.plan||z>14)ink.hits.push({id:'move:'+m.id,x,y,w:25,h:25})
  }
  ink.hits.push(...markers)
  g.restore()
}
