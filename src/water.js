import { Mesh, PlaneGeometry, ShaderMaterial, Vector3, Color, CircleGeometry } from 'three';
import { SKY, sky } from './light.js';
import { EXTENT, heightTexture } from './land.js';
import { ripples } from './textures.js';

const waves = { value: null };
const vert = 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const end = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function sea() {
  waves.value ??= ripples();
  const g = new CircleGeometry(2600, 96); g.rotateX(-Math.PI / 2);
  return new Mesh(g, new ShaderMaterial({
    uniforms: { ...sky, uW: waves, uH: { value: heightTexture() } }, vertexShader: vert,
    fragmentShader: SKY + /* glsl */`
    uniform sampler2D uW,uH; uniform float uTime; varying vec3 w;
    vec2 sl(vec2 p,float s,vec2 v){return texture2D(uW,p/s+v*uTime/s).xy*2.-1.;}
    void main(){
      vec3 v=normalize(w-cameraPosition); float dist=length(w-cameraPosition);
      vec2 s=sl(w.xz,9.,vec2(.5,.3))*.22+sl(w.zx,31.,vec2(-.8,.5))*.3+sl(w.xz,120.,vec2(1.,1.4))*.24+sl(w.xz,3.1,vec2(-.3,.4))*.12*smoothstep(60.,5.,dist);
      s*=mix(1.,.38,smoothstep(40.,900.,dist));
      vec3 n=normalize(vec3(-s.x,1.6,-s.y)); vec3 r=reflect(v,n); r.y=abs(r.y)+.01; r=normalize(r);
      float f=.02+.98*pow(1.-max(dot(-v,n),0.),5.); f=min(f,.85);
      vec2 uv=w.xz/${(EXTENT * 2).toFixed(1)}+.5; float inb=step(0.,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      float depth=mix(11.,max(0.,-texture2D(uH,uv).r),inb);
      float day=clamp(dot(uTop+uHor,vec3(.4)),0.,1.);
      vec3 deep=mix(uTop*.16,vec3(.004,.07,.11),.55)*(day*1.5+.12),shal=vec3(.05,.42,.42)*(day*1.05+.03);
      vec3 c=mix(shal,deep,1.-exp(-depth*.3));
      c=mix(c,skyBase(r),f);
      float sp=max(dot(r,uSun),0.); c+=uDisk*uGlow*(pow(sp,520.)*14.+pow(sp,60.)*.55);
      float edge=depth+sl(w.xz,17.,vec2(.6,.2)).x*.9+sin(uTime*.7+w.x*.12+w.z*.09)*.35;
      float foam=smoothstep(1.7,.1,edge)*(.45+.75*smoothstep(.0,.5,sl(w.xz,5.,vec2(.4,-.3)).y+.25));
      c=mix(c,(uHor+uTop)*.75+.02,clamp(foam,0.,.9)*inb);
      vec3 hz=normalize(vec3(v.x,.012,v.z)); c=mix(c,skyBase(hz),1.-exp(-pow(dist*.00105,1.6)));
      gl_FragColor=vec4(c,1.);${end}}`,
  }));
}

export const splash = { uHit: { value: new Vector3(0, 0, -99) } }; // x, z, seconds since the dive
export function pool(wd, dp, x, y, z, lit) {
  waves.value ??= ripples();
  const g = new PlaneGeometry(wd, dp); g.rotateX(-Math.PI / 2);
  const m = new Mesh(g, new ShaderMaterial({
    uniforms: { ...sky, ...splash, uW: waves, uC: { value: new Vector3(x, y, z) }, uS: { value: new Vector3(wd, 1.5, dp) }, uLit: lit }, vertexShader: vert,
    fragmentShader: SKY + /* glsl */`
    uniform sampler2D uW; uniform float uTime,uLit; uniform vec3 uC,uS,uHit; varying vec3 w;
    void main(){
      vec3 v=normalize(w-cameraPosition);
      vec2 s=(texture2D(uW,w.xz/4.7+uTime*vec2(.03,.02)).xy*2.-1.)*.11+(texture2D(uW,w.zx/1.9-uTime*vec2(.04,.03)).xy*2.-1.)*.05;
      vec2 o=w.xz-uHit.xy; float d=length(o),t=uHit.z;
      if(t>0.){float a=exp(-t*.55)*smoothstep(t*2.6+.25,t*2.6-.5,d)*exp(-d*.16); s+=o/max(d,.05)*sin(d*7.5-t*17.)*a*.6;}
      vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=reflect(v,n); r.y=abs(r.y)+.02; r=normalize(r);
      float f=.02+.98*pow(1.-max(dot(-v,n),0.),5.);
      vec3 q=refract(v,n,.75); float tt=uS.y/max(.12,-q.y); vec3 b=w+q*tt-uC; vec2 bx=clamp(b.xz,-uS.xz*.5,uS.xz*.5);
      vec2 gr=abs(fract(bx/.6)-.5); float tile=smoothstep(.5,.465,max(gr.x,gr.y));
      float ca=texture2D(uW,bx/3.1+uTime*.02).x*texture2D(uW,bx.yx/2.3-uTime*.017).y; ca=pow(ca*2.6,5.)*.5;
      float day=clamp(dot(uTop+uHor,vec3(.42)),0.,1.)*mix(.22,1.,smoothstep(.0,.4,uSun.y));
      vec3 c=vec3(.035,.33,.36)*mix(.82,1.,tile)*(day*1.25+.03)*(1.+ca*max(uSun.y,0.)*1.6);
      c*=mix(1.,.6,clamp(tt/9.,0.,1.));
      c+=vec3(.05,.62,.62)*uLit*(.42+.5*exp(-min(uS.x*.5-abs(bx.x),uS.z*.5-abs(bx.y))*.55))*mix(.85,1.,tile);
      c=mix(c,skyBase(r),f*.92); float sp=max(dot(r,uSun),0.); c+=uDisk*uGlow*(pow(sp,700.)*16.+pow(sp,70.)*.5);
      gl_FragColor=vec4(c,1.);${end}}`,
  })); m.position.set(x, y, z); return m;
}
