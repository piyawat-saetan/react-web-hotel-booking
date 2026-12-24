// Time of day: one table of colours, one sky function shared by the dome, the sea and the pools.
import { Color, Vector3, Mesh, SphereGeometry, ShaderMaterial, BackSide } from 'three';
import { pchip } from './take.js';

//        hour  zenith     horizon    glow (sun side)  fog/haze   key light  key  fill  exposure stars lamps
const T = [
  [5.7,  '#0d1a36', '#6a6690', '#7a4a55', '#3a4468', '#9db4e6', .3, .42, 1.4, .8, 1.4],
  [6.15, '#22406f', '#b98d8c', '#ff9a62', '#8f8290', '#ffb48a', .8, .7, 1.15, .15, .9],
  [6.7,  '#3e74ad', '#f0c3a0', '#ffb070', '#d9b8a4', '#ffc592', 2.7, 1.05, 1.0, 0, .35],
  [8,    '#2f76bd', '#bcd8e6', '#ffe2b0', '#b9d2de', '#ffe9cc', 3.6, 1.25, .92, 0, 0],
  [12,   '#1f67b4', '#a9cfe6', '#fff2d8', '#a9cbdd', '#fff6e6', 4.2, 1.3, .86, 0, 0],
  [15.5, '#2a68aa', '#c6d6da', '#ffe0a8', '#c0cfd2', '#ffe6bd', 3.9, 1.2, .9, 0, 0],
  [17.7, '#3f639a', '#f3bd86', '#ffa04c', '#dcae8a', '#ffb56a', 3.0, .95, 1.0, 0, .2],
  [18.2, '#3a4a80', '#ff9450', '#ff7a30', '#c9805f', '#ff8f48', 2.2, .72, 1.05, 0, .6],
  [18.5, '#26305f', '#e0684a', '#ff5a2a', '#8f5a62', '#ff7a4a', .7, .7, 1.15, .1, 1],
  [19.05,'#101a3c', '#5a4568', '#7a3a48', '#3a3656', '#8fa4dc', 1, .6, 1.5, .7, 1.3],
  [19.7, '#081026', '#1f2c50', '#1f2c50', '#182440', '#93aae6', 1.05, .55, 1.6, 1, 1.4],
];
const xs = T.map(r => r[0]);
const col = i => { const c = T.map(r => new Color(r[i])), f = ['r', 'g', 'b'].map(k => pchip(xs, c.map(v => v[k]))); return (h, out) => out.setRGB(f[0](h), f[1](h), f[2](h)); };
const num = i => pchip(xs, T.map(r => r[i]));
const F = { top: col(1), hor: col(2), glow: col(3), fog: col(4), key: col(5), keyI: num(6), fill: num(7), exp: num(8), stars: num(9), lamps: num(10) };

export const sky = { uSun: { value: new Vector3() }, uTop: { value: new Color() }, uHor: { value: new Color() }, uGlow: { value: new Color() }, uFog: { value: new Color() }, uStars: { value: 0 }, uDisk: { value: 1 }, uTime: { value: 0 } };
export const now = { sun: new Vector3(), light: new Vector3(), key: new Color(), keyI: 1, fill: 1, exp: 1, lamps: 0 };

export function setHour(h) {
  F.top(h, sky.uTop.value); F.hor(h, sky.uHor.value); F.glow(h, sky.uGlow.value); F.fog(h, sky.uFog.value); F.key(h, now.key);
  now.keyI = F.keyI(h); now.fill = F.fill(h); now.exp = F.exp(h); now.lamps = F.lamps(h); sky.uStars.value = F.stars(h);
  const a = (h - 6.2) / 12.2 * Math.PI; // rises in the east (+z), sets in the west (-z), leaning south
  now.sun.set(-.38 * Math.sin(a) + .02, Math.sin(a) * .95, Math.cos(a)).normalize(); sky.uSun.value.copy(now.sun);
  sky.uDisk.value = now.sun.y > -.03 ? 1 : 0;
  now.light.copy(now.sun); if (now.sun.y < .035) now.light.y = .035; if (now.sun.y < -.06) now.light.set(-.45, .7, h < 12 ? .5 : -.5); now.light.normalize();
}

export const SKY = /* glsl */`
uniform vec3 uSun,uTop,uHor,uGlow,uFog; uniform float uStars,uDisk;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 skyBase(vec3 d){
  float y=max(d.y,0.),sd=max(dot(d,uSun),0.),low=1.-smoothstep(0.,.45,y);
  float side=.5+.5*dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4));
  vec3 c=mix(uHor*mix(.74,1.,side),uTop,1.-pow(1.-min(1.,y*1.15),2.6));
  c+=uGlow*(pow(sd,5.)*.28*low+pow(sd,40.)*.45+pow(sd,400.)*.8);
  return c;
}
vec3 skyFull(vec3 d){
  vec3 c=skyBase(d); float sd=max(dot(d,uSun),0.);
  c+=uDisk*uGlow*smoothstep(.99965,.99985,sd)*26.;
  if(d.y>.005){
    vec2 q=d.xz/(d.y+.14); float n=fbm(q*vec2(1.1,2.3)+7.3),k=smoothstep(.5,.86,n)*smoothstep(.01,.14,d.y);
    vec3 lit=mix(uHor,uGlow,.35+.5*pow(sd,3.))*1.12; c=mix(c,lit,k*.62);
    vec2 g=d.xz/(1.+d.y)*190.,id=floor(g); float s=h21(id); vec2 o=fract(g)-.5-(vec2(h21(id+3.),h21(id+9.))-.5)*.6;
    c+=uStars*step(.972,s)*smoothstep(.11,.0,length(o))*(1.-k)*smoothstep(.03,.3,d.y)*(.35+fract(s*91.))*1.4;
  }
  return c;
}`;

export function dome() {
  const m = new Mesh(new SphereGeometry(1, 48, 32), new ShaderMaterial({
    uniforms: sky, side: BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
    fragmentShader: SKY + 'varying vec3 v;void main(){gl_FragColor=vec4(skyFull(normalize(v)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  })); m.frustumCulled = false; m.renderOrder = -10; return m;
}
