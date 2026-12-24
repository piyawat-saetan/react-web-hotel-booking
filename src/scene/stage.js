import { WebGLRenderer, Scene, PerspectiveCamera, FogExp2, HemisphereLight, DirectionalLight, ACESFilmicToneMapping, PCFShadowMap, Vector3, Vector2, BufferAttribute, Group, Mesh, MeshBasicMaterial, BoxGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, ConeGeometry, HalfFloatType, WebGLRenderTarget, Color, MathUtils } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { aim, hour, dive as diveClock, position, speed, pathPoint } from './take.js';
import { dome, setHour, now, sky } from './light.js';
import { land } from './land.js';
import { sea } from './water.js';
import { plants, wind, leafMaterials, detail } from './plants.js';
import { resort } from './resort.js';
import { dive } from './dive.js';
import { boats } from './boats.js';

const WHITE = new Color('#fff'), RIG = 2; // layer that only the outside camera sees
function drone() {
  const g = new Group(), dark = new MeshBasicMaterial({ color: '#14161a', depthTest: false }), hot = new MeshBasicMaterial({ color: '#ff7a3c', depthTest: false, transparent: true });
  g.add(new Mesh(new BoxGeometry(1.1, .5, 1.9), dark));
  for (const x of [-1.1, 1.1]) for (const z of [-1, 1]) { const t = new Mesh(new TorusGeometry(.72, .1, 8, 28), hot); t.rotation.x = Math.PI / 2; t.position.set(x, .1, z); g.add(t); }
  const c = new Mesh(new ConeGeometry(2.1, 5.4, 4, 1, true), new MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: .55, depthTest: false })); c.rotation.set(Math.PI / 2, Math.PI / 4, 0, 'YXZ'); c.geometry.rotateY(Math.PI / 4); c.rotation.set(Math.PI / 2, 0, 0); c.position.z = -3.6; g.add(c);
  g.scale.setScalar(1.7); g.traverse(o => { if (o.material) { o.material.fog = false; o.material.toneMapped = false; } o.layers.set(RIG); o.renderOrder = 60; }); return g;
}
function flightLine() { // white where the flight is slow, orange where it is fast
  const curve = new CatmullRomCurve3(Array.from({ length: 160 }, (_, i) => pathPoint(i / 159, new Vector3()))), g = new TubeGeometry(curve, 420, .2, 6), P = g.attributes.position, C = new Float32Array(P.count * 3);
  const n = 500, S = Array.from({ length: n }, (_, i) => [position(i / (n - 1), new Vector3()), speed(i / (n - 1))]), v = new Vector3(), slow = new Color('#ffffff'), fast = new Color('#ff5a1c'), k = new Color();
  for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i); let b = 1e9, s = 0; for (const [q, w] of S) { const d = q.distanceToSquared(v); if (d < b) { b = d; s = w; } } k.copy(slow).lerp(fast, MathUtils.smoothstep(s, .4, 4)); for (let j = 0; j < 7; j++) k.toArray(C, (i + j) * 3); }
  g.setAttribute('color', new BufferAttribute(C, 3)); const l = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true, opacity: .85, fog: false, toneMapped: false })); l.layers.set(RIG); l.renderOrder = 59; return l;
}

export async function stage(canvas, onStep = () => {}) {
  const small = Math.min(innerWidth, innerHeight) < 600, renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.autoClear = true;
  const scene = new Scene(), cam = new PerspectiveCamera(50, 1, .12, 3200), eye = new PerspectiveCamera(42, 1, .5, 3200); eye.layers.enable(RIG);
  scene.fog = new FogExp2('#fff', .0021);
  const hemi = new HemisphereLight('#fff', '#a3937a', 1), key = new DirectionalLight('#fff', 1); scene.add(hemi, key, key.target);
  key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); const R = 46; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 260 }); key.shadow.bias = -.0005; key.shadow.normalBias = .07; renderer.shadowMap.autoUpdate = false;
  const rest = () => new Promise(r => setTimeout(r, 0)); let done = 0; const step = async o => { if (o) scene.add(o); onStep(++done / 6); await rest(); };
  scene.add(dome()); await step(sea()); await step(land()); await step(plants(small)); const hotel = resort(); await step(hotel); const jump = dive(); await step(jump);
  const fleet = boats([[16, 130, .35], [-34, 118, 2.7], [38, -207, 2.2], [57, -228, 1.9], [18, -236, 2.5], [70, -178, .6]]); scene.add(fleet); const rig = drone(), line = flightLine(); scene.add(rig, line);

  const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 2 }), fx = new EffectComposer(renderer, rt), rp = new RenderPass(scene, cam); fx.addPass(rp);
  const bloom = new UnrealBloomPass(new Vector2(4, 4), .3, .55, 1.0); fx.addPass(bloom); fx.addPass(new OutputPass());
  // streaks only while the drone is really moving
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uK: { value: 0 }, uC: { value: new Vector2(.5, .5) }, uT: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float uK,uT;uniform vec2 uC;varying vec2 v;
    void main(){vec2 d=v-uC;float l=dot(d,d);vec3 c=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);
    if(uK>.002){for(int i=0;i<10;i++)c+=texture2D(tDiffuse,v-d*uK*smoothstep(.0,.3,l)*(float(i)+j)/10.).rgb;c/=10.;}else c=texture2D(tDiffuse,v).rgb;
    c*=1.-.32*smoothstep(.12,.75,l);c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.98,78.2)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}` });
  fx.addPass(lens);

  let W = 1, H = 1, split = false, quality = 1, heldHour = -1, sum = 0, count = 0, before = 0, settled = false; const f = new Vector3(), d = new Vector3(), held = new Vector3(1e6);
  function resize() { W = canvas.clientWidth; H = canvas.clientHeight; const pr = Math.min(devicePixelRatio, small ? 1.5 : 1.6, 2400 / W) * quality; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); fx.setPixelRatio(pr); fx.setSize(W, H); hotel.userData.px.value = H * pr / 2; }
  resize();

  function draw({ p, time = 0, k = 0, hourOverride = null, orbit = 0, tilt = 0, rigView = false, view = null }) {
    const h = hourOverride ?? hour(p); setHour(h); sky.uTime.value = wind.value = time; lens.uniforms.uT.value = time % 7;
    renderer.toneMappingExposure = now.exp; scene.fog.color.copy(sky.uFog.value);
    hemi.color.copy(sky.uTop.value).lerp(sky.uHor.value, .62); const m = Math.max(hemi.color.r, hemi.color.g, hemi.color.b); hemi.color.multiplyScalar(1 / Math.max(.05, m)).lerp(WHITE, .35); hemi.intensity = now.fill * MathUtils.clamp(m * 2.4, .9, 1.55);
    hotel.userData.set(now.lamps); jump.userData.set(diveClock(p)); fleet.userData.set(time, now.lamps);
    const back = now.sun.y > -.03 ? .17 : 0; for (const l of leafMaterials) l.emissiveIntensity = back * Math.min(1, now.keyI / 3);
    split = rigView; aim(cam, p, W / H * (split ? 1 / .58 : 1)); if (orbit || tilt) { f.set(0, 28, -40); d.copy(cam.position).sub(f).applyAxisAngle(new Vector3(0, 1, 0), orbit); d.y += tilt * 40; cam.position.copy(f).add(d); cam.lookAt(f); }
    if (view) { cam.position.set(...view.from); cam.fov = view.fov ?? 50; cam.lookAt(...view.to); cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld(); cam.getWorldDirection(d); detail(cam.position);
    f.copy(cam.position).addScaledVector(d, 26); if (view) f.set(...view.to); else if (p > .86) f.set(0, 28, -62);
    key.color.copy(now.key); key.intensity = now.keyI * MathUtils.smoothstep(Math.max(now.sun.y, now.sun.y < -.06 ? 1 : 0), -.05, .06) ;
    // the shadow map is only redrawn after the drone or the sun has moved a little
    if (f.distanceToSquared(held) > 6 || Math.abs(h - heldHour) > .04 || !p) { held.copy(f); heldHour = h; key.position.copy(now.light).multiplyScalar(130).add(f); key.target.position.copy(f); renderer.shadowMap.needsUpdate = true; }
    bloom.strength = .14 + .3 * Math.min(1, now.lamps) + (now.sun.y > 0 && now.sun.y < .2 ? .14 : 0); lens.uniforms.uK.value = k;
    if (!split) { renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); fx.render(); return; }
    // split screen: the take above, the outside view below
    const low = Math.round(H * .42); position(p, rig.position); rig.rotation.copy(cam.rotation); const inside = position(p, new Vector3());
    eye.position.set(inside.x + (p > .8 ? 34 : 46), inside.y + 20, inside.z + 20); eye.lookAt(inside.x, inside.y - 1, inside.z - 7); eye.aspect = W / low; eye.updateProjectionMatrix();
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.autoClear = true; renderer.setRenderTarget(null); renderer.clear(); renderer.setScissorTest(true);
    renderer.setViewport(0, low, W, H - low); renderer.setScissor(0, low, W, H - low); renderer.render(scene, cam);
    renderer.setViewport(0, 0, W, low); renderer.setScissor(0, 0, W, low); renderer.render(scene, eye); renderer.setScissorTest(false);
  }
  // drop the resolution a step when the machine cannot keep up
  // and take the step back if it did not help, for example in a browser capped at 30 fps
  function pace(dt) {
    if (settled) return; sum += dt; if (++count < 40) return; const mean = sum / count; sum = count = 0;
    if (before && mean > before * .93) { quality /= .84; settled = true; resize(); return; }
    if (mean > .0215 && quality > .6) { before = mean; quality *= .84; resize(); } else before = 0;
  }
  await step(); await renderer.compileAsync(scene, cam);
  for (const p of [.2, .33, .5, .68, .74, .9, 0]) { draw({ p }); await rest(); } // upload everything before the first scroll
  canvas.addEventListener('webglcontextrestored', () => { heldHour = -1; });
  return { draw, resize, renderer, pace, dispose: () => { fx.dispose(); renderer.dispose(); } };
}
