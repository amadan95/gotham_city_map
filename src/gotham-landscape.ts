import { rng, ease, type Clay } from './clay.ts'
import { inside } from './data.ts'
import { coasts, trace } from './gotham-map.ts'

// Beyond the western street grid the river shelf rises into a wooded ridge.
// Cluster the crowns along contours, with two valleys for the approach roads.
export function landscape(c: Clay) {
  const rand=rng(12842)
  c.baseHeight=0
  function hill(x:number,y:number) {
    const s=Math.sin
    const ridge=x+21*s(.019*y)+17*s(.016*y+.014*x)
    const west=ease((-ridge-89)/159)*ease((x+1200)/230)*ease((1700-y)/167)*ease((y+740)/240)
    const crest=26+9*s(x*.024+y*.012)+6*s(y*.027-x*.014)+5*s(x*.037+y*.044)+2*s(x*.094-y*.13)
    const valley=ease(Math.abs(y-752-.043*x)/91)
    return .54+west*crest*(.26+.74*valley)
  }
  c.relief(-1200,-740,1160,2440,hill,'405b48')
  for(let i=0;i<5500;i++){
    const x=rand()*654-729,y=rand()*1695-300
    const z=hill(x,y)
    if(z<1 || Math.sin(x*.046+y*.029)+Math.cos(y*.038)<-.52)continue
    const size=1.81+rand()*7
    c.at(x,y,i,1,1)
    c.put(i%5?'rock':'k',0,0,z+size*.22,size*.9,size,size*1.17,
      ['49614a','405c44','3b5743','365141','304b40'][i%5])
  }
  // Evergreen banks along the rail cut, the airfield and the county parkway.
  for(let i=0;i<3550;i++){
    const x=rand()*330-207,y=rand()*1360-155
    if(!inside([x,y],coasts.bristol)||(y>146&&y<320&&x>67)||(y>330&&y<790&&x>-62) ||
      (y>778&&y<950&&x>-57)||(x>0&&y>0&&y<=150)||Math.abs(y-762-x*.042)<5) continue
    const size=1.75+rand()*5.2, color=['566b4b','394f39','304e3c','416048','48634d'][i%5]
    c.at(x,y,i,1,1)
    c.put(i%3===0?'k':'rock',0,0,hill(x,y)+size*.46,size*.92,size*.84,size*1.37,color)
  }
  c.at()
  for (const path of [
    '-809,760 -404,739 -253,742 -171,755 -111,763 -41,760',
    '-515,87 -364,113 -185,174 -51,211 21,218 87,240',
    '-449,308 -307,338 -188,350 -128,373 -98,410 -101,495 -66,515 -17,524',
    '-96,408 -67,348 -53,267 -51,211 -34,120 -35,49 -105,-44',
    '-65,515 -102,607 -100,697 -124,782 -107,880 -56,974 15,1016 75,1026 105,1014'
  ]) {
    const p=trace(path)
    c.path(p,.766,3.16,'aa977c',0)
    c.path(p,.816,2.34,'54524c',3)
  }
  // Castle walls and ramparts tie the wards into the asylum terrace.
  for(const path of ['216,328 223,306 240,310 247,313 259,316 272,322 289,338 292,348',
    '224,337 228,359 234,363','259,362 271,363 284,359 292,350']) {
    const wall=trace(path)
    for(let j=1;j<wall.length;j++){
      const [u,v]=wall[j-1],[p,q]=wall[j],l=Math.hypot(p-u,q-v)
      c.at(u,v,Math.atan2(q-v,p-u),1,1)
      c.rect(l/2,0,5.28,l+.24,.96,2.1,'716555')
      c.rect(l/2,0,6.34,l+.21,1.13,.19,'beac8e')
      for(let k=.8;k<l;k+=1.95) c.rect(k,0,6.62,.95,.86,.62,'958471')
      c.cyl(0,0,6.1,2.62,4.18,'77685b')
      c.cyl(0,0,8.23,2.8,.39,'b29d78')
      c.put('k',0,0,9.84,3.12,3.12,3.62,'36434b')
      for(let j=0;j<8;j++)c.rect(Math.sin(j*Math.PI/4)*1.31,Math.cos(j*Math.PI/4)*1.31,7.22,.19,.2,1.1,'ffca80',0,1)
    }
  }
  // A parterre and low sea wall around the Statue of Justice.
  c.at(545,807,-.35,1,1)
  for(let j=0;j<3;j++) {
    c.cyl(0,0,.822+j*.046,17-j*1.25,.072,j===0?'c0af94':j===1?'908272':'b49972')
  }
  for(let j=0;j<22;j++){
    const a=j*Math.PI/11
    if(Math.cos(a)>.89)continue
    const x=Math.sin(a)*8,y=Math.cos(a)*8
    c.rect(x,y,1,.41,.41,.56,'9f866a')
    c.put('t',x,y,1.47,.25,.25,.44,'ffd082',0,1)
    c.ball(x*1.06,y*1.06,1.18,1.11,1.22,.96,'505c40')
  }
  c.at()
}
