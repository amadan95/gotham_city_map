import test from 'node:test'
import assert from 'node:assert/strict'
import { inside, outline, ids } from '../src/data.ts'
import { places } from '../src/places.ts'
import { footprintCorners, footprintsOverlap, threeIslandsLayout as previous } from '../src/three-islands-layout.ts'
import { lands, coasts, bridges, railPlans } from '../src/gotham-map.ts'
import { addresses, citySigns } from '../src/gotham-sites.ts'
import { Route } from '../src/models.ts'

test('the north-up sheet keeps distinct islands, western mainland and open waterways', () => {
  assert.ok(ids.includes('greater-gotham'))
  assert.equal(outline('greater-gotham').length, lands.length)
  for (const [name,x,y] of [
    ['bristol',90,105],['bristol',48,636],['mile',361,128],['burnley',461,285],['arkham',256,343],
    ['somerset',386,490],['east',630,531],['old',377,677],['tricorner',279,823],['blackgate',531,863],
    ['paris',533,811],['swamp',399,820],['mooney',141,941]
  ]) assert.deepEqual(lands.filter(k=>inside([x,y],coasts[k])),[name])
  for (const p of [[157,537],[409,397],[502,595],[559,555],[315,588],[540,255],[598,791],[696,957],[301,217]]) {
    assert.ok(!lands.some(k=>inside(p,coasts[k])),p.join(','))
  }
  for(const k of lands) for(const j of lands) {
    if (j!==k) for(const p of coasts[k]) assert.ok(!inside(p,coasts[j]),k+' overlaps '+j)
  }
})

test('all prior buildings and the new landmarks have dry addresses, signs and search records', () => {
  const catalogue = places('greater-gotham')
  for (const {id} of [...previous.buildings,...previous.waterfront]) assert.ok(addresses.some(s=>s.id===id),id)
  assert.ok(addresses.length>=80)
  assert.ok(citySigns.length<=96)
  for(const [i,s] of addresses.entries()){
    assert.ok(footprintCorners(s).every(p=>inside(p,coasts[s.land])),s.id)
    assert.ok(citySigns.some(sign=>sign.id===s.id && sign.text===s.name))
    assert.equal(catalogue.find(p=>p.id===s.id)?.name,s.name,s.id)
    for(const b of addresses.slice(0,i)) assert.ok(!footprintsOverlap(s,b),s.id+' intersects '+b.id)
  }
})

test('bridge decks join the banks designated by the reference and stay outside landmark lots', () => {
  for (const bridge of bridges) {
    const {a,b,from,to,name}=bridge
    assert.ok(inside(a,coasts[from]) && inside(b,coasts[to]),name)
    const reach = {center:a.map((x,i)=>(x+b[i])/2),footprint:[Math.hypot(a[0]-b[0],a[1]-b[1]),5.25],yaw:Math.atan2(b[1]-a[1],b[0]-a[0])}
    for(const s of addresses) assert.ok(!footprintsOverlap(s,reach),name+' crosses '+s.name)
  }
})

test('three passenger loops have dry stations and keep a full carriage clear of landmarks', () => {
  assert.equal(railPlans.length,3)
  for (const plan of railPlans) {
    const r=new Route(plan.path)
    assert.deepEqual(plan.path[0],plan.path.at(-1))
    for (const [i,name] of plan.stops) assert.ok(lands.some(k=>inside(plan.path[i],coasts[k])),name)
    for(let d=0;d<r.length;d+=.35){
      const [x,y,yaw]=r.get(d)
      for (const site of addresses) {
        if (site.id==='station' && plan.id==='copper') continue
        assert.ok(!footprintsOverlap(site,{center:[x,y],footprint:[3.72,.91],yaw}),site.name+' / '+plan.name)
      }
    }
  }
})

test('the harbor ferry and working boats stay in water throughout every circuit',async()=>{
  const {ferry,shipping}=await import('../src/gotham-mobility.ts')
  for(const r of [ferry,...shipping]) for(let d=0;d<r.length;d+=.25)
    assert.ok(!lands.some(k=>inside(r.get(d),coasts[k])),String(d))
})

test('regional construction groups signs with their buildings and leaves the railways operable',async()=>{
  const {World}=await import('../src/world.ts')
  const {riseClass}=await import('../src/gotham-sites.ts')
  const world=new World('greater-gotham')
  try {
    const towers=new Set(),blocks=new Set()
    for(const [key,g] of world.map.buckets){
      const data=g.getAttribute('loc').data.array
      for(let j=0;j<g.instanceCount*16;j+=16){
        const tag=data[j+14]
        if(tag===1.25)blocks.add([data[j+12],data[j+13]].join(','))
        if(tag>=1.5&&tag<=1.875&&!key.startsWith('sign'))towers.add([data[j+12],data[j+13],tag].join(','))
      }
    }
    assert.ok(blocks.size>1200)
    for(const [i,s] of addresses.entries()){
      const tag=riseClass(s)
      assert.ok(towers.has([...s.center.map(Math.fround),tag].join(',')),s.id)
      assert.deepEqual(citySigns[i].construction,{center:s.center,band:tag})
    }
    world.update(0,14,'',0,true)
    const first=world.moving
    world.update(8,14,'',0,true)
    assert.equal(first.length,4)
    assert.ok(first.every((m,i)=>Math.hypot(m.x-world.moving[i].x,m.y-world.moving[i].y)>1))
    world.update(8,14,'',0,false)
    assert.deepEqual(world.moving.map(m=>m.id),['ferry'])
  }finally{world.dispose()}
})
