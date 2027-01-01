import { addresses } from './gotham-sites.ts'
import { districtNames, railPlans } from './gotham-map.ts'
import { action } from './ui.ts'

type Pose=[number,number,number,number,number]
export const scenes:{title:string;detail:string;desktop:Pose;phone:Pose}[]=[
  {title:'Grand Harbor',detail:'Wayne Tower, the Sprang River and the ferry piers',
    desktop:[394,323,15.025,.47,36],phone:[423,332,14.68,.33,34]},
  {title:'Gotham Central',detail:'The station clock and the Copper Line',
    desktop:[435,360,16.8,.145,36],phone:[440,362,16.12,.16,35]},
  {title:'Park Row',detail:'Beneath the lights of the Monarch Theatre',
    desktop:[480,538.35,18.32,2.49,64],phone:[481.78,538.12,17.22,3.1,64]},
  {title:'Arkham Sound',detail:'Asylum walls, night wards and glasshouses',
    desktop:[258,332,15.62,-.23,42],phone:[257,328,15.16,-.22,37]}
]

export function guideContent() {
  let index='<h2>Greater Gotham</h2><h3>City views</h3>'
  scenes.forEach(({title,detail},i)=>{
    index+=action('scene:'+i,'<span>'+title+'<small>'+detail+'</small></span>','row')
  })
  index+='<h3>Ride through Gotham</h3>'
  for (const {name,id} of [...railPlans,{id:'ferry',name:'Arkham Ferry'}])
    index+=action('place:greater-gotham:'+id,name,'pill')
  index+='<h3>'+addresses.length+' landmarks</h3>'
  const areas=new Map<string,typeof addresses>()
  for(const s of addresses) {
    const name=s.land==='bristol'&&s.center[1]>490&&s.center[1]<790?'Burnside':districtNames[s.land]
    if(!areas.has(name)) areas.set(name,[])
    areas.get(name)!.push(s)
  }
  for(const area of ['Bristol','Burnside','Amusement Mile','Burnley','Arkham Island','Somerset','New Gotham',
    'Old Gotham','Tricorner Island','Paris Island','Blackgate Island']){
    const sites=areas.get(area)!
    index+='<details><summary>'+area+' <small>'+sites.length+'</small></summary>'+
      sites.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>action('place:greater-gotham:'+s.id,s.name,'row')).join('')+'</details>'
  }
  return index
}
