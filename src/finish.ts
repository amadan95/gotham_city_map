import * as T from 'three'
// The scene stores distance from the focus band in alpha, before drawing text.
export class Finish {
  target = new T.WebGLRenderTarget(1, 1, { samples: 4, depthTexture: new T.DepthTexture(1, 1) })
  scene = new T.Scene()
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  params = {
    sceneMap: { value: this.target.texture },
    depthMap: { value: this.target.depthTexture },
    pixel: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    blur: { value: 1 },
    unit: { value: 1 },
    twilight: { value: 0 },
  }
  constructor() {
    const mat = new T.ShaderMaterial({
      uniforms: this.params,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
 varying vec2 v;
 uniform sampler2D sceneMap,depthMap;
 uniform vec2 pixel,clip;
 uniform float blur,unit,twilight;
 float depth(vec2 p){return clip.x*clip.y/(clip.y-texture2D(depthMap,p).r*(clip.y-clip.x));}
 void main(){
 vec4 src=texture2D(sceneMap,v);
 float d=depth(v);
 float blurPx=blur*src.a;
 vec3 c=src.rgb,light=vec3(0.);
 vec3 halo=vec3(0.);
 float occ=0.;
 vec2 dir=vec2(.74,.67);
 for(int i=0;i<12;i++){
 float k=float(i)/12.;
 float radius=1.9+9.*k;
 vec2 off=dir*pixel*radius;
 float diff=(d-depth(v+off))*unit;
 occ+=smoothstep(radius*.68,radius*1.4,diff)*(1.-smoothstep(12.,46.,diff));
 vec3 tap=texture2D(sceneMap,v+off*.55).rgb;
 light+=tap*smoothstep(.92,1.,tap.r)*smoothstep(.55,.79,tap.g)*(1.-smoothstep(.7,.95,tap.b));
 if(twilight>.01){
   vec3 lamp=texture2D(sceneMap,v+off*1.4).rgb;
   halo+=lamp*smoothstep(.7,1.,lamp.r)*smoothstep(.12,.38,lamp.r-lamp.b);
 }
 if(blurPx>.02)c+=texture2D(sceneMap,v+pixel*dir*blurPx*sqrt(k+.03)).rgb;
 dir=mat2(-.737,.676,-.676,-.737)*dir;
 }
 if(blurPx>.02)c/=13.;
 // Far sky polygons have quantized depth at pavement height.
 c*=1.-min(.36,occ*.046)*(1.-smoothstep(750.,1300.,d));
 c+=light*.035;
 c=mix(vec3(dot(c,vec3(.25,.62,.13))),c,1.09);
 c*=1.045-.23*dot(v-.5,v-.5);
 if(twilight>.01){
   vec3 graded=(c-.29)*1.17+.29;
   graded+=vec3(-.018,.018,.048)*(1.-smoothstep(.1,.6,c.r));
   graded+=vec3(1.,.72,.38)*(light*.078+halo*.056);
   c=mix(c,graded,twilight);
 }
 gl_FragColor=vec4(c,1.);
 }`,
    })
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  }
  resize(w: number, h: number) {
    this.target.setSize(w, h)
    this.params.pixel.value.set(1 / w, 1 / h)
  }
  draw(gl: T.WebGLRenderer, camera: T.Camera & { near: number; far: number }, span: number, enable: boolean) {
    this.params.clip.value.set(camera.near, camera.far)
    this.params.blur.value = enable ? 3.6 * gl.getPixelRatio() : 0
    this.params.unit.value = this.target.height / span
    gl.setRenderTarget(null)
    gl.render(this.scene, this.cam)
  }
}
