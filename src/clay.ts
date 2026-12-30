import { compactPoint, compactShader, originalPoint, splitGridEdge } from './rebuilt-grid.ts'
import { ferryLevel } from './scale.ts'
import { Finish } from './finish.ts'
import * as T from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export type P = [number, number]
export const sin = Math.sin,
  cos = Math.cos,
  pi = Math.PI,
  tau = pi * 2,
  dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function rng(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
}
export const clamp = (x: number, l = 0, h = 1) => Math.max(l, Math.min(x, h)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
function smooth(g: T.BufferGeometry) {
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  const result = mergeVertices(g)
  result.computeVertexNormals()
  return result
}
// A pressed ridge and sloped ends give a long townhouse roof a different
// silhouette from the four-sided caps used on civic buildings.
function pitchedRoof() {
  const result = new T.BufferGeometry(),
    points: number[] = []
  const quad = (a: number[], b: number[], c: number[], d: number[]) =>
    points.push(...a, ...c, ...b, ...a, ...d, ...c)
  const base = [
    [-0.5, -0.5, -0.5],
    [0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5],
    [-0.5, -0.5, 0.5],
  ]
  const rim = [
    [-0.5, -0.41, -0.5],
    [0.5, -0.41, -0.5],
    [0.5, -0.41, 0.5],
    [-0.5, -0.41, 0.5],
  ]
  const top = [
    [-0.059, 0.5, -0.322],
    [0.059, 0.5, -0.322],
    [0.059, 0.5, 0.322],
    [-0.059, 0.5, 0.322],
  ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(base[i], base[j], rim[j], rim[i])
    quad(rim[i], rim[j], top[j], top[i])
  }
  quad(top[0], top[1], top[2], top[3])
  quad(base[3], base[2], base[1], base[0])
  result.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  result.computeVertexNormals()
  return result
}
const softBlock = mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, 0.035).deleteAttribute('uv'))
const shapes: Record<string, T.BufferGeometry> = {
  b: new RoundedBoxGeometry(1, 1, 1, 1, 0.075),
  q: new T.BoxGeometry(),
  u: new T.BoxGeometry(),
  r: pitchedRoof(),
  t: smooth(new T.IcosahedronGeometry(0.5, 0)),
  g: smooth(new T.IcosahedronGeometry(0.5, 1)),
  o: new T.SphereGeometry(0.5, 12, 9),
  c: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  k: new T.CylinderGeometry(0.035, 0.5, 1, 12),
  h: new T.CylinderGeometry(0, 0.71, 1, 4).rotateY(pi / 4),
  l: new T.CylinderGeometry(0.5, 0.5, 1, 7).rotateZ(pi / 2),
}
const vertexShader = `
attribute vec4 loc,dim,pig,base;
varying vec3 N,W,C;
varying vec4 face;
varying vec2 sourceXZ;
varying float mode,grow,focus;
uniform float z,t,side,phase,reverse,radius,secret;
uniform vec2 center,selected;
uniform float hist[32];
uniform float compact;
${compactShader}
float wave(vec2 p){
 float d=length(p-center)/radius;
 d=clamp(d+0.021*sin(p.x*.07)*cos(p.y*.09),0.,1.);
 return .14+.67*mix(d,1.-d,reverse);
}
void main(){
 vec3 p=position*dim.xyz;
 // Keep the bevel in world metres even on tall, slender extrusions.
 if(pig.w>=20.&&dim.w==2.){
   float r=min(.093,min(dim.x,min(dim.y,dim.z))*.048);
   p=sign(position)*(dim.xyz*.5-r)+normal*r;
 }
 float lateral=abs(normal.x);
 face=vec4(mix(position.x,position.z,lateral)+.5,position.y+.5,mix(dim.x,dim.z,lateral),dim.y);
 if(normal.y>.9) face=vec4(position.x+.5,position.z+.5,dim.x,dim.z);
 vec3 n=normal;
 float a=loc.w;
 if(abs(dim.w)==1.){
 float ang=base.w;
 mat2 rot=mat2(cos(ang),sin(ang),-sin(ang),cos(ang));
 p.xy=rot*p.xy;n.xy=rot*n.xy;
 }
 mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
 p.xz=turn*p.xz+loc.xz;p.y+=loc.y;n.xz=turn*n.xz;
 N=n;C=pig.rgb;mode=pig.w;
 grow=1.;
 if(base.z>0.&&base.z>z-1.){
 grow=0.;
 for(int i=0;i<32;i++){grow+=step(base.z,hist[i]);}
 grow=smoothstep(0.,32.,grow);
 }
 if(mode==10.)grow=1.-grow;
 if(mode==9.) grow*=secret;
 if(side!=0. && base.z>=0.){
 float delta=phase-wave(base.xy);
 float u=smoothstep(-.01,.15,delta);
 grow*=side>0.?u+.075*sin(u*3.14159)*smoothstep(.5,.79,u):1.-smoothstep(-.13,.01,delta);
 }
 if(base.z>0. && selected.y<base.y){
   vec2 rel=base.xy-selected;
   float inclusion=1.-smoothstep(4.8,10.,abs(rel.x));
   inclusion*=1.-smoothstep(10.,21.,rel.y);
   grow*=1.-.87*inclusion*smoothstep(15.,16.8,z);
 }
 if(base.z>=0.) p.y=.04+(p.y-.04)*grow;
 if(mode==7.)p.x+=sin(t*1.45+p.z*.18+p.x*.11)*.027*grow;
 if(mode==8.)p.y+=.019*sin(p.x*.55+t*2.);
 sourceXZ=p.xz;
 if(compact>0. && dim.w>=0. && dim.w!=3.) p.xz=rebuildGrid(p.xz);
 W=p;
 vec2 foot=mode==4.||mode==2.||mode==3.||mode==13.?p.xz:base.xy;
 if(compact>0. && dim.w>=0. && dim.w!=3. && mode!=3. && mode!=13.) foot=rebuildGrid(base.xy);
 vec4 projected=projectionMatrix*viewMatrix*vec4(foot.x,0.,foot.y,1.);
 focus=smoothstep(.35,1.15,abs(projected.y/projected.w))*smoothstep(16.3,18.8,z);
 
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 if(grow<.003) gl_Position=vec4(2.,2.,2.,1.);
}`
const fragmentShader = `
varying vec3 N,W,C;
varying vec4 face;
varying vec2 sourceXZ;
varying float mode,grow,focus;
uniform float t,day,warm,side,phase,radius,reverse,z,snow,rain,fog,depthOnly,red,urban;
uniform vec2 center,look;
uniform vec3 tint,harbor;
uniform float strength,settle,compact;
uniform vec4 selectedStreet;
uniform float streetWidth;
uniform mat4 lightVP;
uniform sampler2D shadow;
float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);p=floor(p);return mix(mix(hash(p),hash(p+vec2(1,0)),u.x),mix(hash(p+vec2(0,1)),hash(p+1.),u.x),u.y);}
void main(){
 if(grow<.095 && mode!=4. && hash(gl_FragCoord.xy)>.4+grow*6.32)discard;
 if(side!=0. && mode!=0. && mode!=1. && mode!=7. && mode!=9.){
 float d=length(sourceXZ-center)/radius;
 d=clamp(d+.021*sin(sourceXZ.x*.07)*cos(sourceXZ.y*.09),0.,1.);
 if((phase-.14-.67*mix(d,1.-d,reverse))*side<0.)discard;
 }
 if(depthOnly>0.){gl_FragColor=vec4(1.);return;}
 vec3 L=normalize(vec3(-.75,1.,-.66)),n=normalize(N);
 vec3 s=(lightVP*vec4(W+n*mix(.032,.20,smoothstep(110.,650.,660.*exp2(13.-z))),1.)).xyz*.5+.5;
 float shade=0.;
 if(max(abs(s.x-.5),abs(s.y-.5))<.495){
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)shade+=step(texture2D(shadow,s.xy+vec2(float(x),float(y))*.00049).r+.00043,s.z)/9.;
 }
 float cloud=noise(W.xz*.008+vec2(-t*.13,0.));
 vec3 sky=mix(vec3(.295,.367,.575),vec3(.74,.79,.85),day);
 vec3 key=mix(vec3(.64,.46,.29),vec3(.49,.43,.32),day)+warm*vec3(.18,.035,-.12);
 vec3 light=sky*(.84+.16*n.y)+key*max(0.,dot(n,L))*(1.-.84*shade)*(.71+.42*cloud);
 vec3 c=C;
 if(mode==4.){
 vec2 p=W.xz;
 float ripple=noise(p*vec2(.13,.7)+t*.44)+noise(p*vec2(.042,.26)-t*.24);
 c=mix(vec3(.05,.112,.213),vec3(.197,.50,.61),day)+.048*cloud+vec3(.028,.047,.069)*(ripple-.93);
 c=mix(c,harbor*(.52+.96*day)+.105*(ripple-.7),strength*.73);
 c+=vec3(.115,.175,.21)*smoothstep(1.48,1.78,ripple);
 c+=warm*vec3(.18,.115,.065)*smoothstep(.72,1.57,ripple);
 float flicker=noise(vec2(p.x*.54,p.y*.11+t*.52));
 float pier=urban*exp(-pow(abs(p.y-735.)*.075,2.))*(1.-smoothstep(40.,80.,abs(p.x-700.)));
 c+=vec3(.56,.255,.07)*pier*smoothstep(.43,.8,flicker)*(.5+.5*cos(p.x*1.06))*(1.-day);
 c*=1.-shade*.52;
 }else{
 bool road=mode==3.||mode==13.;
 bool avenue=mode==13.;
 float cityView=1.-smoothstep(13.3,16.1,z);
 if(road){
   if(compact>0.) c=mix(c,vec3(.55,.50,.46),.52);
   c*=1.-rain*(avenue?.145:.25);
   c*=1.-.19*snow;
 }

 // Building faces use a stable grid in metres. Pixel derivatives soften
 // mullions at a distance instead of sparkling when a far block is panned.
 float emissive=0.;
 if(mode>=20.){
   vec2 uv=face.xy;
   vec2 edge=min(uv,1.-uv)*face.zw;
   float kind=mode-20.;
   bool glass=kind==5.||kind==8.;
   if(n.y>.8){
     float ledge=(1.-smoothstep(.035,.085,min(edge.x,edge.y)))*smoothstep(12.8,16.1,z);
     float variation=fract(C.r*18.+C.g*9.);
     vec3 stone=mix(vec3(.295,.29,.33),vec3(.51,.505,.49),variation);
     if(glass)stone=mix(vec3(.28,.37,.43),vec3(.46,.54,.56),variation);
     if(kind==7.)stone=mix(stone,vec3(.4,.47,.51),.51);
     c=mix(stone*.73+C*.27,C*1.25+vec3(.13,.12,.11),ledge*.88);
     // pressed roof seams, raised rims, and shallow ventilator housings
     c*=.96+.04*smoothstep(.0,.09,fract(uv.x*5.));
   }else{
     float height=kind==7.?.42:glass?.32:.28;
     vec2 size=max(vec2(1.),floor(face.zw/vec2(glass?.196:kind==7.?.39:.268,height)+.35));
     vec2 q=uv*size;
     vec2 cell=fract(q)-.5;
     vec2 fw=min(vec2(.48),fwidth(q)*.45);
     vec2 opening=glass?vec2(.38,.33):kind==7.?vec2(.354,.212):vec2(.226,.266);
     vec2 mask=1.-smoothstep(opening-fw-.018,opening+fw+.018,abs(cell));
     float pane=mask.x*mask.y;
     float salt=fract(C.g*43.+face.z*3.);
     float glow=hash(floor(q)+salt*474.);
     float room=hash(vec2(floor(q.x*.36)+salt*119.,floor(q.y)));
     float on=step(.71+.11*sin(floor(q.y)+salt*16.),.37*glow+.63*room);
     float resolve=1.-smoothstep(.36,1.35,max(fwidth(q.x),fwidth(q.y)));
     resolve*=smoothstep(13.33,15.92,z);
     float edgeGlow=1.-smoothstep(.014,.077,edge.x);
     c*=.87+.13*smoothstep(0.,.17,edge.y);
     c+=vec3(.155,.118,.076)*edgeGlow;
     if(!glass) c+=vec3(.075,.054,.043)*smoothstep(.41,.48,cell.y)*resolve;
     if(kind==3.||kind==6.)c+=vec3(.088,.072,.064)*smoothstep(.36,.485,abs(cell.x))*resolve;
     if(kind==1.)c*=1.-.14*step(.432,abs(cell.x))*resolve;
     if(kind==4.)c*=1.-.081*resolve*smoothstep(.8,.97,fract(q.y*9.));
     vec3 windowTint=glass?vec3(.235,.366,.461):vec3(.174,.211,.258);
     windowTint*=1.+.28*(glow-.5)*resolve;
     if(glass)windowTint+=vec3(.081,.098,.121)*(.5+sin(W.y*.58+salt*34.)*.5);
     float band=1.-smoothstep(.016,.063,edge.y);
     // Below the scale of individual panes, count a few lit floors per
     // facade. This keeps the distant skyline stable during a long pan.
     float floorLight=hash(vec2(floor(W.y*1.33),floor(face.z*21.)+salt*65.));
     float field=.033+.047*room+cityView*(.062+.215*smoothstep(.65,.94,floorLight));
     field+=compact*.076*smoothstep(.25,.88,room);
     if(compact>0. && !glass){
       vec2 mortar=vec2(uv.x*face.z*6.1,uv.y*face.w*8.8);
       float seam=abs(fract(mortar.y)-.5);
       float end=abs(fract(mortar.x+floor(mortar.y)*.5)-.5);
       float bricks=smoothstep(.35,.487,max(seam,end))*.075;
       c*=1.-bricks*(1.-pane)*smoothstep(16.,18.6,z);
     }
     float lit=mix(field,on*pane,resolve)*(1.-band);
     emissive=lit*(1.-.94*day);
     c=mix(c,windowTint,mix(glass?.48:.21,pane,resolve)*(1.-band));
     c=mix(c,vec3(.86,.74,.59),band*.73*smoothstep(13.45,16.2,z));
     if (kind==8.) c+=vec3(.06,.36,.44)*edgeGlow;
   }
 }
 // Snow lies on roofs and the edges of the road. Moving traffic keeps
 // the centre of a boulevard dark, even at the widest city scale.
 float cover=road?(avenue?.045:.15):mode==2.?.46:mode==7.?.51:.87;
 if(road)cover+=.23*smoothstep(.32,.5,abs(face.y-.5))*(1.-cityView);
 if(mode>=20.)cover*=1.-cityView*.22;
 c=mix(c,vec3(.93,.95,1.),snow*settle*smoothstep(.63,.95,n.y)*cover);
 c*=light;
 if(avenue){
    float x=face.x*face.z-1.6,y=(face.y-.5)*face.w;
    vec2 phase=vec2(x,x-5.7);
    vec2 pools=mod(phase+5.7,11.4)-5.7;
    vec2 across=vec2(y-face.w*.48,y+face.w*.48);
    vec2 glow=exp(-pools*pools*.74-across*across*1.15);
    float pool=max(glow.x,glow.y);
    float neon=smoothstep(.15,.31,C.b-C.g);
    vec3 glowColor=mix(vec3(.7,.38,.112),vec3(.16,.65,.82),neon);
    float dusk=(1.-day)*(.93+.24*rain);
    c+=glowColor*dusk*(mix(.175,.36,cityView)*pool+(.014+.099*cityView));
    if(snow>.05)c+=.09*snow*smoothstep(.26,.51,abs(face.y-.5));
 }
 if(road&&!avenue)c+=vec3(.061,.039,.019)*cityView*(1.-day);
 if(mode>=20.){
    vec3 bulb=mode==28.?vec3(.32,.89,1.):mode==25.?vec3(1.,.85,.59):vec3(1.,.723,.365);
    c=mix(c,bulb,emissive*.95);
 }
 if(mode==2.||road)c*=.96+.058*noise(W.xz*.023);
 if(compact>0. && road && n.y>.7){
   vec2 setts=sourceXZ*vec2(10.8,14.1);
   float tile=max(abs(fract(setts.x+floor(setts.y)*.5)-.5),abs(fract(setts.y)-.5));
   c*=1.-.14*smoothstep(.34,.50,tile)*smoothstep(16.1,18.8,z);
 }
 if(mode==0.&&n.y>.85)c*=1.+.11*noise(W.xz*.07);
 if(mode==7.)c*=.92+.16*noise(W.xz*.14);
 
 if(mode==1.||mode==9.) c=mix(C*vec3(1.18,1.05,.92),C*light,day*.83);
 if(mode==11.){
 float mist=smoothstep(.19,.96,sin(t*.65-1.)*.5+.5);
 c=mix(c,vec3(.54,.84,.82),mist*(.25+.44*noise(W.xz*.15+t*.22)));
 }
 if(mode==14.){
   vec2 vapor=vec2(W.x+W.y,W.z)*4.8;
   if(noise(vapor)+hash(gl_FragCoord.xy)*.6<.51)discard;
   c=mix(c,vec3(.55,.60,.63),.31);
 }
 if(mode==5.)c*=.65;
 if(mode==6.)c=C;
 if(road)c+=rain*vec3(.36,.25,.1)*pow(noise(W.xz*vec2(.8,.065)),3.);
 // Paint the selected reach directly on the road surface. Bridges,
 // wheels and passing vehicles stay in front of the painted line.
 if(road && streetWidth>0.){
    vec2 a=selectedStreet.xy,v=selectedStreet.zw-a;
    vec2 offset=sourceXZ-a;
    float t=clamp(dot(offset,v)/max(.01,dot(v,v)),0.,1.);
    float d=length(offset-v*t);
    float aa=max(.015,fwidth(d));
    float stripe=1.-smoothstep(streetWidth*.31-aa,streetWidth*.31+aa,d);
    float core=1.-smoothstep(streetWidth*.22-aa,streetWidth*.22+aa,d);
    c=mix(c,mix(vec3(.99,.91,.74),vec3(1.,.46,.14),core),.78*stripe);
 }
 }
 c+=vec3(.09,.013,.018)*red*(.55+cloud);
 // Shallow tool marks in the pigment follow the surface as the camera orbits.
 if(mode==0.||mode==2.||mode==7.||mode==11.||mode>=20.){
 vec2 uv=vec2(W.x+W.y*.79,W.z+W.y*.49);
 float fine=smoothstep(15.55,18.5,z);
 float swirl=noise(uv*.92);
 float ridge=sin(length(mod(uv+swirl*.29,6.)-3.)*28.+sin(uv.y*3.));
 c+=fine*(.021*(swirl-.5)+.009*ridge*(.5+.5*swirl));
 }
 c+=.029*(hash(gl_FragCoord.xy)-.5)+.024*(noise(vec2(W.x+W.y,W.z+W.y)*3.)-.5);
 float haze=smoothstep(-.25,.7,(look.y-W.z)*exp2(z-13.)/660.);
 c=mix(c,mix(vec3(.32,.39,.52),vec3(.89,.845,.75),day),(.055+fog*.57)*haze+fog*.055);
 c*=tint;
 gl_FragColor=vec4(c,focus);
}`
export const U = {
  tint: { value: new T.Vector3(1, 1, 1) },
  harbor: { value: new T.Vector3() },
  strength: { value: 0 },
  settle: { value: 1 },
  urban: { value: 1 },
  t: { value: 0 },
  z: { value: 13 },
  hist: { value: new Float32Array(32).fill(13) },
  day: { value: 0.26 },
  warm: { value: 0.25 },
  snow: { value: 0 },
  rain: { value: 0 },
  fog: { value: 0 },
  depthOnly: { value: 0 },
  red: { value: 0 },
  phase: { value: 0 },
  reverse: { value: 0 },
  radius: { value: 500 },
  center: { value: new T.Vector2() },
  look: { value: new T.Vector2() },
  selected: { value: new T.Vector2(-500, -500) },
  selectedStreet: { value: new T.Vector4() },
  streetWidth: { value: 0 },
  lightVP: { value: new T.Matrix4() },
  shadow: { value: null as null | T.DepthTexture },
  secret: { value: 0 },
}
const colors = new Map<string, number[]>()
export class Clay {
  tiled = false
  get compact() { return this.mat.uniforms.compact.value === 1 }
  soft = false
  // A box at regional scale occupies only a few pixels. At block scale its
  // footprint is unchanged but the soft clay arrises become perceptible.
  soften(enable: boolean) {
    if (this.soft === enable) return
    this.soft = enable
    const mesh = enable ? softBlock : shapes.u
    for (const [key, g] of this.buckets)
      if (key === 'u' || key.startsWith('u@')) {
        g.index = mesh.index
        g.setAttribute('position', mesh.getAttribute('position'))
        g.setAttribute('normal', mesh.getAttribute('normal'))
        const buf = (g.getAttribute('dim') as T.InterleavedBufferAttribute).data
        for (let i = 0; i < g.instanceCount; i++) buf.array[i * 16 + 7] = enable ? 2 : 0
        buf.needsUpdate = true
      }
  }
  group = new T.Group()
  mat = new T.ShaderMaterial({
    uniforms: { ...U, side: { value: 0 }, compact: { value: 0 } },
    vertexShader,
    fragmentShader,
    side: T.DoubleSide,
  })
  data: Record<string, number[]> = {}
  buckets = new Map<string, T.InstancedBufferGeometry>()
  origin: P = [0, 0]
  angle = 0
  scale = 1
  threshold = 0
  onDisplayGrid = false
  at(x = 0, y = 0, a = 0, s = 1, r = 0) {
    this.origin = [x, y]
    this.angle = a
    this.scale = s
    this.threshold = r
    this.onDisplayGrid = false
    return this
  }
  atDisplay(x: number, y: number, angle: number, scale: number) {
    this.at(x, y, angle, scale)
    this.onDisplayGrid = true
    return this
  }
  put(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    color: string,
    a = 0,
    m = 0,
    slope = 0,
  ) {
    let rgb = colors.get(color)
    if (!rgb) {
      const v = parseInt(color.replace('#', ''), 16)
      rgb = [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]
      colors.set(color, rgb)
    }
    const [X, Y] = this.origin,
      A = this.angle,
      S = this.scale
    if (this.tiled && this.threshold > 0) key += '@' + Math.floor(X / 224) + ',' + Math.floor(Y / 224)
    ;(this.data[key] ??= []).push(
      X + (x * cos(A) - y * sin(A)) * S,
      z * S,
      Y + (x * sin(A) + y * cos(A)) * S,
      A + a,
      w * S,
      h * S,
      d * S,
      key.startsWith('land') ? 3 : key.startsWith('l') ? (this.onDisplayGrid ? -1 : 1) : this.onDisplayGrid ? -2 : 0,
      ...rgb,
      m,
      X,
      Y,
      this.threshold,
      slope,
    )
  }
  box(x: number, y: number, z: number, w: number, d: number, h: number, c: string, a = 0, m = 0) {
    this.put('b', x, y, z, w, d, h, c, a, m)
  }
  rect(x: number, y: number, z: number, w: number, d: number, h: number, c: string, a = 0, m = 0) {
    this.put(m >= 20 ? 'u' : 'q', x, y, z, w, d, h, c, a, m)
  }
  ball(x: number, y: number, z: number, w: number, d: number, h: number, c: string, m = 0) {
    this.put('o', x, y, z, w, d, h, c, 0, m)
  }
  cyl(x: number, y: number, z: number, w: number, h: number, c: string, m = 0) {
    this.put('c', x, y, z, w, w, h, c, 0, m)
  }
  rod(a: P, b: P, h: number, r: number, c: string, end = h, m = 0) {
    let d = dist(a, b)
    this.put(
      'l',
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (h + end) / 2,
      Math.hypot(d, end - h),
      r,
      r,
      c,
      Math.atan2(b[1] - a[1], b[0] - a[0]),
      m,
      Math.atan2(end - h, d),
    )
  }
  worldPoint([x, y]: P): P {
    const cs = cos(this.angle), sn = sin(this.angle)
    return [
      this.origin[0] + (x * cs - y * sn) * this.scale,
      this.origin[1] + (x * sn + y * cs) * this.scale,
    ]
  }
  path(points: P[], h: number, r: number, c: string, m = 3) {
    if (this.compact) {
      const outline = points.map((p) => this.worldPoint(p))
      points = [
        ...points.slice(0, -1).flatMap((p, i) => splitGridEdge(p, points[i + 1], outline[i], outline[i + 1])),
        ...points.slice(-1),
      ]
    }
    points.forEach((p, i) => {
      this.cyl(...p, h, r, 0.17, c, m)
      if (i) {
        let b = points[i - 1]
        this.rect(
          (p[0] + b[0]) / 2,
          (p[1] + b[1]) / 2,
          h,
          dist(p, b),
          r,
          0.17,
          c,
          Math.atan2(p[1] - b[1], p[0] - b[0]),
          m,
        )
      }
    })
  }
  land(points: P[], h: number, c: string, lip: string, bevel = 1.5) {
    const { origin, angle, scale, threshold } = this
    const compact = this.compact
    const global = compact ? points.map((p) => this.worldPoint(p)) : points
    const outline = compact
      ? global.flatMap((p, i) => splitGridEdge(p, global[(i + 1) % global.length])).map((p) => compactPoint(...p))
      : points
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, -y)))
    const unit = compact ? scale : 1
    const g = new T.ExtrudeGeometry(shape, {
      depth: (h + 6 - bevel) * unit,
      bevelSize: bevel * unit,
      bevelThickness: bevel * unit,
      bevelSegments: 3,
      curveSegments: 1,
    }).rotateX(-pi / 2)
    const key = 'land' + g.id
    shapes[key] = g
    if (compact) this.at(0, 0, 0, 1, threshold)
    this.put(key, 0, 0, -6 * unit, 1, 1, 1, c, 0, 2)
    if (compact) this.at(...origin, angle, scale, threshold)
    if (lip) this.path([...points, points[0]], h, bevel * 1.6, lip, 2)
  }
  flush() {
    for (const k in this.data) {
      let arr = this.data[k],
        g = this.buckets.get(k)
      if (!g) {
        g = new T.InstancedBufferGeometry()
        const s = shapes[k.split('@')[0]]
        g.index = s.index
        g.attributes = { ...s.attributes }
        this.buckets.set(k, g)
        let mesh = new T.Mesh(g, this.mat)
        mesh.frustumCulled = k.includes('@')
        if (mesh.frustumCulled) {
          // Bound every instance, including long bridge members and piers
          // that overhang the cell that owns their anchor.
          let x0 = Infinity,
            y0 = 0,
            z0 = Infinity,
            x1 = -Infinity,
            y1 = 0,
            z1 = -Infinity
          for (let j = 0; j < arr.length; j += 16) {
            const radius = 0.53 * Math.sqrt(arr[j + 4] ** 2 + arr[j + 5] ** 2 + arr[j + 6] ** 2) + 0.16
            x0 = Math.min(x0, arr[j] - radius)
            y0 = Math.min(y0, arr[j + 1] - radius)
            z0 = Math.min(z0, arr[j + 2] - radius)
            x1 = Math.max(x1, arr[j] + radius)
            y1 = Math.max(y1, arr[j + 1] + radius * 1.08)
            z1 = Math.max(z1, arr[j + 2] + radius)
          }
          if (this.compact) {
            const minimum = compactPoint(x0, z0), maximum = compactPoint(x1, z1)
            x0 = minimum[0]
            z0 = minimum[1]
            x1 = maximum[0]
            z1 = maximum[1]
          }
          g.boundingSphere = new T.Box3(
            new T.Vector3(x0, y0, z0),
            new T.Vector3(x1, y1, z1),
          ).getBoundingSphere(new T.Sphere())
        }
        this.group.add(mesh)
      }
      let buf = (g.getAttribute('loc') as T.InterleavedBufferAttribute)?.data as T.InstancedInterleavedBuffer
      if (!buf || buf.array.length < arr.length) {
        buf = new T.InstancedInterleavedBuffer(new Float32Array(arr.length + 1024), 16)
        ;['loc', 'dim', 'pig', 'base'].forEach((n, i) =>
          g!.setAttribute(n, new T.InterleavedBufferAttribute(buf, 4, i * 4)),
        )
        ;(g as any)._maxInstanceCount = undefined
      }
      buf.array.set(arr)
      buf.needsUpdate = true
      g.instanceCount = arr.length / 16
      arr.length = 0
    }
  }
  dispose() {
    this.mat.dispose()
    for (let [k, g] of this.buckets) {
      g.dispose()
      if (k.startsWith('land')) delete shapes[k]
    }
  }
}
export class Engine {
  finish = new Finish()
  blur = true
  gl = new T.WebGLRenderer({
    antialias: true,
    alpha: new URLSearchParams(location.search).has('portraits'),
    preserveDrawingBuffer: false,
  })
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(24, 1, 0.1, 25000)
  light = new T.OrthographicCamera(-600, 600, 600, -600, 1, 5000)
  depth = new T.WebGLRenderTarget(2048, 2048, { depthTexture: new T.DepthTexture(2048, 2048) })
  water = new Clay()
  x = 540
  y = 680
  z = 13
  b = 0
  pitch = 0
  plan = 0
  w = 1
  h = 1
  span = 660
  compact = false
  cameraCompaction = 0
  cameraCenter(): P {
    const [x, y] = compactPoint(this.x, this.y)
    return [mix(this.x, x, this.cameraCompaction), mix(this.y, y, this.cameraCompaction)]
  }
  mapPoint(x: number, y: number): P {
    return this.compact ? compactPoint(x, y) : [x, y]
  }
  constructor() {
    this.water.rect(0, 0, ferryLevel - 0.1, 50000, 50000, 0.2, '18324b', 0, 4)
    this.water.flush()
    this.scene.add(this.water.group)
    document.querySelector('#map')!.append(this.gl.domElement)
    this.resize()
  }
  resize(r = Math.min(1.6, devicePixelRatio)) {
    this.w = innerWidth
    this.h = innerHeight
    this.gl.setPixelRatio(r)
    this.gl.setSize(this.w, this.h)
    this.camera.aspect = this.w / this.h
    this.finish.resize(Math.floor(this.w * r), Math.floor(this.h * r))
  }
  pose() {
    let a = ((24 + 16 * ease((this.z - 13) / 2.2) - 15 * ease((this.z - 18) / 2.5) + this.pitch) * pi) / 180
    a *= 1 - this.plan
    this.span = 660 * 2 ** (13 - this.z)
    let cam = this.camera
    cam.fov = mix(24, 1.5, this.plan)
    let d = this.span / (2 * Math.tan((cam.fov * pi) / 360))
    cam.up.set(-sin(this.b) * cos(a), sin(a), -cos(this.b) * cos(a))
    cam.far = d + Math.max(4000, this.span * 3)
    const [x, y] = this.cameraCenter()
    cam.position.set(x + sin(this.b) * sin(a) * d, d * cos(a), y + cos(this.b) * sin(a) * d)
    cam.lookAt(x, 0, y)
    cam.near = Math.max(d * 0.09, d * 0.65 - 210)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    U.look.value.set(x, y)
    U.z.value = this.z
  }
  project(x: number, y: number, h = 0): P {
    const [u, v] = this.mapPoint(x, y)
    const p = new T.Vector3(u, h, v).project(this.camera)
    return [((p.x + 1) * this.w) / 2, ((1 - p.y) * this.h) / 2]
  }
  ground(x: number, y: number): P {
    let c = this.camera.position,
      p = new T.Vector3((x / this.w) * 2 - 1, 1 - (y / this.h) * 2, 0.1).unproject(this.camera).sub(c)
    const xz: P = [c.x - (p.x * c.y) / p.y, c.z - (p.z * c.y) / p.y]
    return this.compact ? originalPoint(...xz) : xz
  }
  shiftGround(anchor: P, cursor: P) {
    const [ax, ay] = this.mapPoint(...anchor)
    const [bx, by] = this.mapPoint(...cursor)
    const [x, y] = this.mapPoint(this.x, this.y)
    const target: P = [x + ax - bx, y + ay - by]
    const [nx, ny] = this.compact ? originalPoint(...target) : target
    const shift: P = [nx - this.x, ny - this.y]
    this.x = nx
    this.y = ny
    return shift
  }
  draw() {
    let s = clamp(this.span * Math.max(0.8, (this.w / this.h) * 0.63), 32, 1080),
      l = this.light
    l.left = l.bottom = -s
    l.right = l.top = s
    const [x, y] = this.cameraCenter()
    l.position.set(x - 750, 1000, y - 440)
    l.lookAt(x, 0, y)
    l.updateProjectionMatrix()
    l.updateMatrixWorld()
    U.lightVP.value.multiplyMatrices(l.projectionMatrix, l.matrixWorldInverse)
    U.shadow.value = null
    U.depthOnly.value = 1
    this.water.group.visible = false
    this.gl.setRenderTarget(this.depth)
    this.gl.render(this.scene, l)
    U.depthOnly.value = 0
    U.shadow.value = this.depth.depthTexture
    this.water.group.visible = true
    this.gl.setRenderTarget(this.finish.target)
    this.gl.render(this.scene, this.camera)
    this.finish.draw(this.gl, this.camera, this.span, this.blur)
  }
}
