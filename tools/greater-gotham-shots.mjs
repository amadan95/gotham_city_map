import {openBrowser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir,readFile} from 'node:fs/promises'

// Run in the verification copy after build. The reference stays outside the bundle.
const ref=process.argv[2]
if(!ref)throw Error('Pass the path of the supplied north-up reference sheet')
const concepts=process.argv[3]??'concepts/grand-gotham'
const source=pathToFileURL(resolve('Gotham City in Clay.html')).href
const output='shots/greater-gotham/'
await mkdir(output,{recursive:true})
const browser=await openBrowser()
const display=async(width,height,hash='')=>{
  const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'})
  await p.goto(source+hash)
  await p.waitForFunction(()=>window.atlas)
  await p.evaluate(()=>document.fonts.ready)
  return p
}
const clean=async(p,labels=false)=>{
  await p.addStyleTag({content:'body>:not(#map):not(#ink){display:none!important}'})
  await p.evaluate(labels=>{atlas.options.labels=labels},labels)
}
const snap=async(p,name)=>{
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const jpg=await p.screenshot({type:'jpeg',quality:94,...name?{path:output+name+'.jpg'}:{}})
  return 'data:image/jpeg;base64,'+jpg.toString('base64')
}
const png=async file=>'data:image/png;base64,'+(await readFile(file)).toString('base64')
async function sheet(name,title,cells,cols,w,h){
  const page=await browser.newPage({viewport:{width:54+cols*(w+14),height:110+(h+62)*Math.ceil(cells.length/cols)}})
  await page.setContent(`<style>
  body{margin:34px;background:#101c28;color:#f6deb1;font:17px Arial}h1{font:36px Georgia;margin:0 0 28px}
  main{display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px}
  figure{margin:0;height:${h+48}px}img{width:${w}px;height:${h}px;display:block;object-fit:contain}
  figcaption{margin-top:11px;letter-spacing:.045em;color:#f4dbb1}</style>
  <h1>${title}</h1><main>${cells.map(([title,src])=>'<figure><img src="'+src+'"><figcaption>'+title+'</figcaption></figure>').join('')}</main>`)
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await snap(page,name)
  await page.close()
}
try{
  for(const [w,h,name] of [[1440,900,'atlas'],[390,844,'phone']]){
    const p=await display(w,h)
    await snap(p,name)
    await p.close()
  }
  const flat=await display(755,1058,'#?view=greater-gotham&x=377.5&y=529&map=flat&z='+(13+Math.log2(660/1058)))
  await clean(flat,true)
  await flat.evaluate(()=>{atlas.options.transit=false})
  await sheet('compare','Greater Gotham   /   North-up geography',[
    ['Supplied map',await png(ref)],['Live 3D atlas   ·   Overhead view',await snap(flat)]
  ],2,755,1058)
  await flat.close()
  const p=await display(1280,720)
  await clean(p)
  const frames=[]
  for(const [i,f] of ['01-grand-harbor','02-midtown','03-park-row','04-arkham-sound'].entries()) {
    await p.evaluate(i=>{
      document.querySelector('#city-guide').click()
      document.querySelector('[data-do="scene:'+i+'"]').click()
    },i)
    const title=['Grand Harbor','Gotham Central','Park Row','Arkham Sound'][i]
    frames.push([title+'   ·   Concept',await png(concepts+'/'+f+'.png')],[title+'   ·   Live atlas',await snap(p)])
  }
  await sheet('districts','Gotham City in Clay   /   The four views',frames,2,800,450)
  const places=[]
  for(const [key,title] of [['mile-wheel','Amusement Mile'],['goodwin','Archie Goodwin International Airport'],
    ['lady-gotham','Lady Gotham'],['academy','Gotham Academy'],['star-labs','S.T.A.R. Labs'],['bowery','Bowery Music Hall'],
    ['conservatory','Robinson Park Conservatory'],['aquarium','Gotham Aquarium'],['chinatown','Chinatown Gate']]){
    await p.evaluate(key=>atlas.visit(key),key)
    places.push([title,await snap(p)])
  }
  await sheet('landmarks','Greater Gotham   /   New landmarks',places,3,592,333)
  await p.close()
  const stages=[]
  for(const [z,title] of [[12.88,'Landmark silhouettes'],[13.62,'Towers and public buildings'],[14.28,'Neighborhood blocks'],[15.25,'Facades and street detail']]){
    const v=await display(1152,648,'#?view=greater-gotham&x=415&y=350&bearing=.23&pitch=21&z='+z)
    await clean(v)
    stages.push([title+'   ·   Zoom '+z,await snap(v)])
    await v.close()
  }
  await sheet('construction','Greater Gotham   /   The city rises as you zoom',stages,2,800,450)
}finally{
  await browser.close()
}
