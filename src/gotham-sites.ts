import type { Point } from './data.ts'
import { threeIslandsLayout as layout } from './three-islands-layout.ts'
import { type Land, districtNames, floorOf, bridges, boroughs, directions, railPlans } from './gotham-map.ts'
import type { Place } from './places.ts'
import { signFor, type LandmarkSign } from './landmark-signs.ts'

export type Address = {
  id: string; name: string; land: Land; center: Point; yaw: number; footprint: Point
  floor: number; height: number; scale: number; note: string; aliases: string
}
const pi = Math.PI
function site(id: string, land: Land, x: number, y: number, scale = 1.9, yaw?: number): Address {
  const old = [...layout.buildings,...layout.waterfront].find(b => b.id === id)!
  return {
    id, name: old.name, land, center: [x,y], scale, yaw: yaw ?? old.yaw, floor: floorOf(land),
    height: old.height * scale, footprint: [old.footprint[0] * scale,old.footprint[1] * scale],
    note: '', aliases: ''
  }
}
function newSite(id: string, name: string, land: Land, x: number, y: number, w: number, d: number, h: number,
  note: string, yaw = 0, aliases = ''): Address {
  return {id,name,land,center:[x,y],scale:1,yaw,floor:floorOf(land),height:h,footprint:[w,d],note,aliases}
}

// Each address has its own model, public face, footprint and searchable entry.
export const addresses = [
  newSite('academy','Gotham Academy','bristol',103,237,26,17,15,
    'Gabled classrooms and a copper clock tower enclose the quadrangle west of the botanical gardens.',-.16,'Bristol school academy'),
  newSite('zoo','Gotham Zoo','bristol',143,361,27,18,10,
    'A glass dome rises above the old elephant house and the wooded riverside gardens.',-.21,'zoological gardens Burnside'),
  newSite('stage','The Bandshell','mile',298,178,12,10,7,
    'Warm footlights follow the curve of the shell at the south entrance to Amusement Mile.',.57,'bandstand stage music'),
  newSite('conservatory','Robinson Park Conservatory','somerset',408,558,16,10,8,
    'The east bank’s palm house overlooks Robinson Reservoir through a fan of iron and glass.',.25,'palm house greenhouse'),
  newSite('intensive','Intensive Treatment','arkham',229,318,14,13,13,
    'The clock hall rises behind the north wall of the asylum. The walled path leads east to the infirmary.',.29,'Arkham Asylum ward treatment'),
  newSite('medical','Arkham Medical Facility','arkham',255,321,15,9,10,
    'A steep slate roof shelters the infirmary in the old north wing.',.32,'hospital infirmary medical facility'),
  newSite('prison','Arkham Penitentiary','arkham',281,343,13,9,11,
    'Watchtowers mark the eastern outpost above the greenhouse and the Westward Bridge approach.',.4,'prison jail'),
  newSite('mile-wheel','Amusement Mile Skywheel','mile',326,110,22,10,23,
    'Lightbulbs pick out the rim of the moving wheel above the fairground and Midtown Channel.',.22,'ferris wheel carnival rides amusement park'),
  newSite('mile-coaster','Midtown Cyclone','mile',357,129,35,21,11,
    'A wooden roller coaster winds over the midway on a forest of timber trestles.',.15,'rollercoaster fairground'),
  newSite('mile-pavilion','Amusement Mile Pavilion','mile',300,129,21,15,10,
    'The illuminated festival hall marks the west gate to Amusement Mile.',.38),
  newSite('aquarium','Gotham Aquarium','mile',392,136,24,16,12,
    'The aquarium’s green glass vaults face the eastern ocean at the end of the midway.',-.24),
  newSite('fairground','Gotham Fairgrounds','mile',312,151,18,16,10,
    'The striped carousel turns in the green at the center of the amusement grounds.',-.42,'carousel'),
  site('manor','bristol',110,91,3.45,-.08),
  newSite('goodwin','Archie Goodwin International Airport','bristol',49,858,58,33,19,
    'From the observation tower, the concourse looks south over the runways toward Mooney Bay.',-.16,'Gotham airport airfield planes'),
  newSite('botanical','Bristol Botanical Gardens','bristol',135,224,24,17,12,
    'A pair of glasshouses overlooks the gardens on the rise above Trigate Bridge.',-.16),
  newSite('burnside','Burnside Arts Center','bristol',61,619,20,14,12,
    'A rooftop sculpture marks the old riverside workshops that now house the arts center.',0,'Burnside arts centre'),
  newSite('raceway','Bristol County Race Track','bristol',117,282,40,21,6,
    'An oval racing circuit and a covered grandstand occupy the park south of the gardens.',-.16,'racetrack racecourse'),
  newSite('observatory','Gotham Observatory','bristol',177,121,18,14,11,
    'A long telescope projects through the copper dome on the eastern edge of Wayne Estate.'),
  site('bristol-house','bristol',183,227,1.56,-2.23),
  site('power','bristol',61,737,2.45),
  site('mercy','bristol',65,519,2.31),
  site('ace','bristol',52,419,2.5),
  site('stadium','burnley',382,247,2.24,.31),
  site('arena','burnley',460,221,1.72,.23),
  site('panessa','burnley',553,234,1.55,.15),
  site('royal','burnley',544,288,2.27,.14),
  site('north-baths','burnley',469,200,1.38,pi+.25),
  site('elliot','burnley',340,298,1.62,.47),
  site('gothcorp','burnley',491,260,2.68,.29),
  site('stagg','burnley',422,291,2.45,.32),
  site('tower-annex','burnley',432,343,1.84,.23),
  site('wayne','burnley',414,341,2.52,.24),
  site('gazette','burnley',390,337,2.07,.34),
  site('diamond-hotel','burnley',401,365,1.85,.26),
  site('station','burnley',443,374,2.08,.23),
  site('transit-office','burnley',467,362,1.9,.21),
  site('station-books','burnley',434,383.8,1.42,.23),
  site('station-florist','burnley',429,382.4,1.39,.23),
  site('quay-cafe','burnley',452.1,388.8,1.47,.23),
  site('parcel-office','burnley',424,374,1.62,-1.34),
  site('midtown-library','burnley',411,375,1.74,.23),
  site('midtown-market','burnley',480,380,1.85,pi+.22),
  site('grand-pier','burnley',435,390.25,1.16,.24),
  newSite('star-labs','S.T.A.R. Labs','burnley',452,343,21,14,20,
    'A silver antenna rises above the curved laboratories on the heights north of the Sprang River.',.22,'star labs star laboratories science'),
  newSite('gotham-general','Gotham General Hospital','burnley',508,376,24,16,18,
    'The hospital’s brick pavilions and rooftop heliport overlook the park at Cape Carmine.',.25),
  site('sound-light','burnley',620,465,1.39,-.42),
  site('arkham','arkham',252,338,2.38,.24),
  site('glass','arkham',277,356,2.12,-.26),
  site('groundskeeper','arkham',233,351,2,-.6),
  site('gate','arkham',252,368,2.37,-.08),
  site('ward-boathouse','arkham',260,381.3,2,-.32),
  site('iceberg','somerset',321,467,2.18,.33),
  site('uni','somerset',383,439,2.35,.23),
  site('museum','somerset',436,455,1.97,.18),
  site('shreck','somerset',398,496,2.33,.16),
  site('ironworks','somerset',277,458,1.85,2.28),
  site('quay-market','somerset',247,506,1.7,1.14),
  site('park-court','somerset',467,472,1.78,.15),
  site('park-cafe','somerset',404,579,2.16,.2),
  site('monarch','somerset',481,543,2.06,pi+.17),
  site('clinic','somerset',492.4,545,1.97,pi+.17),
  site('row-tailor','somerset',488.7,533.1,1.86,pi+.17),
  site('row-news','somerset',493,533.85,1.86,pi+.17),
  site('rowhouse-west','somerset',459,527.3,1.86,.17),
  site('rowhouse-east','somerset',464.7,528.23,1.86,.17),
  newSite('bowery','Bowery Music Hall','somerset',476,509,16,11,9,
    'The evening crowd follows the light from the marquee up the Bowery to the music hall.',.17,'variety theatre'),
  newSite('chinatown','Chinatown Gate','somerset',282,511,18,9,11,
    'Lanterns hang from the three arched passages of the ceremonial gate near Dixon Docks.',.36,'paifang'),
  newSite('reservoir-house','Robinson Reservoir Pump House','somerset',381,581,16,11,9,
    'A turreted pump house stands on the south bank of the reservoir inside Robinson Park.',.2,'waterworks'),
  newSite('new-gotham','New Gotham Broadcast Tower','east',620,535,18,13,30,
    'The radio mast above the stepped crown is a beacon across the Ward Channel.',-.08,'radio station'),
  site('wonder-spire','east',643,584,2.1,-.17),
  site('harbor-shed','east',665,633,1.75,1.4),
  site('gcpd','old',361,695,2.16,.25),
  site('civic-annex','old',348,688,2,.25+pi),
  site('church','old',339,711,2.68,.29),
  site('hall','old',359,715,2.74,.29),
  site('bank','old',285,719,2.12,.32),
  site('exchange','old',315,740,2.34,.34),
  site('court','old',392,675,2.17,.27),
  site('commerce','old',384,745,2.44,.21),
  site('clock','old',325,671,2.46,.32),
  site('opera','old',507,706,2.2,.21),
  newSite('port-adams','Port Adams','old',565,717,26,15,14,
    'A riveted unloading crane and freight hall overlook the eastern docks and the ocean.',-1.25,'Gotham Docks container terminal'),
  site('mill','tricorner',287,820,2.4,.28),
  site('armory','tricorner',276,845,2.15,.3),
  site('tricorner-dock','tricorner',257,875,1.82,.39),
  newSite('lady-gotham','Lady Gotham','paris',545,807,13,12,24,
    'The copper Statue of Justice rises from a stone plinth on Paris Island.',-.35,'statue of justice lady of gotham'),
  site('blackgate','blackgate',528,865,2.34,-.36)
]
// Exact binary fractions leave ordinary detail thresholds (zoom 10+) intact.
// The shader uses the same rise class and pivot for every part of a model.
export const icons = ['wayne','station','arkham','manor','monarch','gcpd','hall','church','goodwin','lady-gotham',
  'blackgate','mile-wheel','new-gotham','chinatown','star-labs','sound-light','reservoir-house','iceberg','clock',
  'bowery','gazette','opera','stadium','academy','ace','uni','museum','port-adams','mill','glass','bank','shreck',
  'wonder-spire','diamond-hotel','royal','gothcorp','exchange','armory','grand-pier','gotham-general','aquarium']
export const riseClass = (s:Address) =>
  (icons.includes(s.id)?1.75:1.5)+(s.land==='arkham'?.125:0)
export const addressOf = new Map(addresses.map(s=>[s.id,s]))

export const citySigns = addresses.map((s): LandmarkSign => {
  const prior = signFor(s.id)
  const old = [...layout.buildings,...layout.waterfront].find(b => b.id === s.id)
  const out = prior && old ? Math.hypot(prior.x-old.center[0],prior.y-old.center[1])*s.scale : s.footprint[1]/2 + .35
  const width = prior ? prior.width*s.scale : Math.min(12, s.footprint[0]*.61)
  return {
    id:s.id,text:s.name, construction:{center:s.center,band:riseClass(s)}, x:s.center[0]-Math.sin(s.yaw)*out,y:s.center[1]+Math.cos(s.yaw)*out,
    yaw:s.yaw,floor:s.floor,z:s.floor+(prior ? (prior.z-prior.floor)*s.scale : 1.44),
    width,height:prior ? prior.height*s.scale : Math.max(.82,width*.14),
    finish:prior?.finish ?? (s.land === 'mile' ? 'theatre' : s.land==='bristol' ? 'park' : 'civic'),free:!prior
  }
})
for (const [id, building, text, side, height, width, finish] of [
  ['gala-notice', 'wayne', 'WAYNE FOUNDATION BENEFIT', .31, 1.74, 2.9, 'civic'],
  ['dent-poster', 'hall', 'HARVEY DENT FOR D.A.', -.29, 1.76, 2.8, 'works'],
  ['missing-poster', 'station', 'MISSING · JASON TODD', -.29, 1.76, 2.07, 'shop'],
] as const) {
  const site = addressOf.get(building)!
  const u = side * site.footprint[0], v = site.footprint[1] * .5 + .67
  const [x,y] = site.center
  citySigns.push({
    id, text, x:x+u*Math.cos(site.yaw)-v*Math.sin(site.yaw), y:y+u*Math.sin(site.yaw)+v*Math.cos(site.yaw),
    z:site.floor+height, floor:site.floor, yaw:site.yaw, width, height:.34, finish, free:true,
  })
}
export const citySign = (id: string) => citySigns.find(s => s.id === id)

export function cityPlaces(base: Place[]) {
  const list: Place[] = []
  function add(id:string,name:string,[x,y]:Point,h:number,area:string,note:string,kind:Place['kind'],aliases='') {
    const prior=base.find(b=>b.id===id)
    const detail=note || prior?.note || name + ' faces the streets of ' + area + ' in the Greater Gotham atlas.'
    list.push({
      sources:[],source:'Atlas interpretation',accuracy:'invented',eraStyle:'',lore:'', ...prior,
      name,id,x,y,h,area,note:detail,modelNote:detail,aliases:(prior?.aliases || '')+' '+aliases,
      model:kind==='site'?id:'',kind
    })
  }
  for(const s of addresses) add(s.id,s.name,s.center,s.height+s.floor,
    s.land==='bristol'&&s.center[1]>490&&s.center[1]<790?'Burnside':districtNames[s.land],s.note,'site',
    s.aliases + (s.id==='manor'?' Wayne Estate Bristol':''))
  add('narrows','The Narrows',[458,795],1,'Gotham Harbor','Low, wooded islets break the waves off Old Gotham.','district')
  add('alley','Crime Alley',[488.3,542],1,'Park Row','The narrow lane runs along the east wall of the Monarch Theatre.','district')
  add('cemetery','Arkham Cemetery',[239,370],4.4,'Arkham Island','A grove of trees shelters the cemetery near the asylum gate.','district')
  add('arkham-landing','Arkham Landing',[265,386],1,'Arkham Island','A stair leads from the old quay to the gatehouse.','district')
  add('reservoir','Robinson Reservoir',[376,556],1,'Robinson Park','A waterside path circles the reservoir at the heart of the park.','water')
  for (const [i,b] of bridges.entries()) add('bridge-'+i,b.name,[(b.a[0]+b.b[0])/2,(b.a[1]+b.b[1])/2],5,
    districtNames[b.from]+' · '+districtNames[b.to],b.name+' connects '+districtNames[b.from]+' with '+districtNames[b.to]+'.','district')
  for (const [i,[name,x,y]] of boroughs.entries()) add(name==='Robinson Park'?'park':'district-'+i,name,[x,y],1,'Greater Gotham',
    'Explore the streets, shoreline and landmarks around '+name+'.','district')
  for (const [i,[name,x,y]] of directions.entries()) add('water-'+i,name,[x,y],.1,'Greater Gotham',
    'Follow the waterfront along '+name+' in the Greater Gotham atlas.','water')
  for (const plan of railPlans) add(plan.id,plan.name,plan.path[0],plan.height+1,'Gotham Transit',
    'Follow the elevated railway via '+plan.stops.map(s=>s[1]).join(', ')+'.','route','train transit railway')
  add('ferry','Arkham Ferry',[215,363],1,'Gotham River','Follow the harbor ferry between Bristol and Arkham Island.','route','ship boat harbor')
  return list
}
