import * as T from 'three';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';
import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';
import{makeTextures}from'./textures.js';
import{buildTaj,buildGate}from'./taj.js';
import{buildLand,land}from'./land.js';
import{makeSky,skyUniforms as SU,TIMES,dirOf}from'./sky.js';
import{makeWater}from'./water.js';
import{makeVehicles}from'./vehicles.js';
import{makeLife}from'./life.js';
import{rad}from'./geo.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),Q=new URLSearchParams(location.search);
const TOUCH=matchMedia('(pointer:coarse)').matches,DATA=window.LESSON,V3=T.Vector3;
/* ---------- Saved progress, shared with the main game ---------- */
let S={coins:0,found:[],stamps:[],quiz:{},sound:true,up:{}};try{S={...S,...JSON.parse(localStorage.getItem('window-seat')||'{}')}}catch{}
S.taj={birds:[],rings:0,stops:0,paint:'#c8161d',owned:['#c8161d'],time:'morning',music:true,...S.taj};S.stamps??=[];S.quiz??={};
const save=()=>{try{localStorage.setItem('window-seat',JSON.stringify(S))}catch{}};

/* ---------- Picture ---------- */
// 2 = PC and strong tablets, 1 = phones, 0 = slow phones. Settings can change it
const auto=TOUCH?1:2;let tier=S.taj.quality??auto;if(Q.has('q'))tier=+Q.get('q');const hi=tier===2;
const canvas=$('view');let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:!hi,powerPreference:'high-performance'})}catch{$('load').textContent='This device cannot show 3D pictures. Try another browser or device.';throw Error('no WebGL')}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
// a second shadow map holds every building and tree and is drawn only when the time of day changes
{const k='lights_fragment_begin',a='directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';if(!T.ShaderChunk[k].includes(a))console.warn('shadow patch');
 T.ShaderChunk[k]=T.ShaderChunk[k].replace(a,a+`
		#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
		directLight.color *= receiveShadow ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.0;
		#endif
`)}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.35,6500);scene.fog=new T.FogExp2(0xffffff,.0006);
const maxA=renderer.capabilities.getMaxAnisotropy(),tx=makeTextures(hi?1024:512);for(const t of Object.values(tx))for(const m of t.isTexture?[t]:Object.values(t))m.anisotropy=Math.min(maxA,hi?12:4);
const std=(t,o={})=>new T.MeshStandardMaterial({...(t?.isTexture?{map:t}:t),vertexColors:true,roughness:.8,...o}),N=v=>new T.Vector2(v,v);
const wind={value:0};
const leafy=(map,amp,o={})=>{const m=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.85,envMapIntensity:1.5,...o});m.onBeforeCompile=s=>{s.uniforms.uW=wind;s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  float wv=sin(uW*1.4+instanceMatrix[3].x*.15+position.y*.35)+.5*sin(uW*3.1+instanceMatrix[3].z*.2+position.x);transformed.x+=wv*${amp}*position.y*.1;transformed.z+=wv*${amp}*position.y*.06;
  #endif`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.08;material.specularColor*=.3;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*directLightGlow;\n#include <opaque_fragment>').replace('void main() {','uniform vec3 uGlow;void main() {vec3 directLightGlow=uGlow;');s.uniforms.uGlow=glow};return m};
const glow={value:new T.Color(0)};
const mats={
  marble:std(tx.marble,{roughness:.36,normalScale:N(.45),envMapIntensity:1.05}),marbleJoint:std(tx.marbleJoint,{roughness:.4,normalScale:N(.6)}),floor:std(tx.marble,{roughness:.22,color:'#e9e2d8'}),
  red:std(tx.red,{normalScale:N(1)}),paving:std(tx.paving,{normalScale:N(.9),roughness:.72}),pale:std(tx.pale,{normalScale:N(.8)}),white:std({map:tx.marble.map},{roughness:.45}),
  band:std(tx.band,{roughness:.35}),panel:std(tx.panel,{roughness:.35}),jali:std(tx.jali,{roughness:.6}),spandrel:std(tx.spandrel,{alphaTest:.35,alphaToCoverage:hi,roughness:.4}),dark:std(null,{color:'#1b1815',roughness:.9}),
  gold:std(null,{color:'#f0b43c',metalness:1,roughness:.24,envMapIntensity:1.6}),grass:std(tx.grass,{normalScale:N(.7),roughness:.95}),soil:std(tx.soil,{roughness:1}),hedge:std(tx.grass,{color:'#5f7f45',roughness:1}),bark:std(tx.bark,{roughness:1}),
  house:std(tx.plaster,{normalScale:N(1.2)}),roof:std(null,{color:'#d9cfc0'}),tank:std(null,{color:'#2c3036',roughness:.5}),
  leaf:leafy(tx.leaf,.16),needle:leafy(tx.needle,.05),bloom:leafy(tx.bloom,.1),palm:leafy(tx.palm,.05),
  cloth:std(null,{roughness:.9}),trousers:std(null,{roughness:.9}),skin:std(null,{color:'#a8714c',vertexColors:false}),hair:std(null,{color:'#1c1512',vertexColors:false,roughness:.6}),wood:std(null,{color:'#7d5434',side:T.DoubleSide}),awning:std(null,{color:'#e2574c',side:T.DoubleSide}),hide:std(null,{color:'#39332f',roughness:.7,side:T.DoubleSide}),horn:std(null,{color:'#8d8272'}),
  peacock:std(null,{color:'#1238b8',metalness:.45,roughness:.32,emissive:'#04208a',emissiveIntensity:.35,side:T.DoubleSide}),wing:std(null,{color:'#c9b48a',side:T.DoubleSide}),tailfan:new T.MeshStandardMaterial({map:tx.tail,alphaTest:.45,side:T.DoubleSide,roughness:.45,metalness:.2,emissive:'#ffffff',emissiveMap:tx.tail,emissiveIntensity:.22}),
  balloon:std(null,{roughness:.6,side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:.03}),
  paint:new T.MeshPhysicalMaterial({color:S.taj.paint,roughness:.34,metalness:.25,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide,envMapIntensity:1.5}),chrome:std(null,{color:'#d9dde0',metalness:1,roughness:.18,vertexColors:false,side:T.DoubleSide,envMapIntensity:1.5}),glass:new T.MeshPhysicalMaterial({color:'#0d1a22',roughness:.04,metalness:.3,clearcoat:1,side:T.DoubleSide,envMapIntensity:2}),
  rubber:std(null,{color:'#1d1e21',side:T.DoubleSide,roughness:.85,vertexColors:false}),blur:new T.MeshBasicMaterial({color:'#dfe6ea',transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}),lamp:std(null,{color:'#fff6dc',emissive:'#ffe9b0',emissiveIntensity:.7}),tail:std(null,{color:'#a90d0d',emissive:'#ff1a10',emissiveIntensity:.6}),lantern:std(null,{color:'#ffe2a6',emissive:'#ffae4a',emissiveIntensity:.25}),green:std(null,{color:'#0da94f',emissive:'#10ff70',emissiveIntensity:.8}),jacket:std(null,{color:'#262b33',roughness:.55,side:T.DoubleSide}),jeans:std(null,{color:'#2d466e'})};
mats.house.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  #ifdef USE_INSTANCING
  {vec2 k=vec2(abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))*uv;vMapUv=(mapTransform*vec3(k,1.)).xy;vNormalMapUv=vMapUv;}
  #endif`)};

/* ---------- Build the world ---------- */
const step=(p,t)=>new Promise(r=>{$('bar').style.width=p+'%';$('loadtext').textContent=t;setTimeout(r,20)});
const world=new T.Group(),solid={cell:new Map(),add(o){for(let i=Math.floor(o.x0/24);i<=Math.floor(o.x1/24);i++)for(let j=Math.floor(o.z0/24);j<=Math.floor(o.z1/24);j++){const k=i*4096+j;(this.cell.get(k)??this.cell.set(k,[]).get(k)).push(o)}},
  box(x0,x1,z0,z1,top,car){this.add({x0,x1,z0,z1,top,car})},cyl(x,z,r,top,car){this.add({x0:x-r,x1:x+r,z0:z-r,z1:z+r,x,z,r,top,car})},
  top(x,z,car,pad=0){let h=car?land(x,z):Math.max(land(x,z),-13.4);for(const o of this.cell.get(Math.floor(x/24)*4096+Math.floor(z/24))||[])if((!o.car||car)&&x>o.x0-pad&&x<o.x1+pad&&z>o.z0-pad&&z<o.z1+pad&&o.top>h&&(!o.r||(x-o.x)**2+(z-o.z)**2<(o.r+pad)**2))h=o.top;return h}};
let life,vehicles,sunA,sunB,hemi,pools,river,peacocks=[],rings=[],marker;
async function build(){
  await step(8,'Cutting the marble');const taj=buildTaj().mesh(mats,world);await step(30,'Building the Great Gate');buildGate().mesh(mats,world);
  await step(45,'Planting the garden');const L=buildLand(tx,mats,tier);world.add(L.group);scene.add(world);scene.add(makeSky());await step(70,'Waking the birds');
  // what you cannot pass through
  solid.box(-154,154,-58,58,1.28);solid.box(-48.6,48.6,-48.6,53,7);solid.box(-28.5,28.5,-28.5,28.5,38);solid.box(-11.4,11.4,-30,30,44);solid.cyl(0,0,15.5,75);for(const x of[-1,1])for(const z of[-1,1]){solid.cyl(x*17,z*17,7,56);solid.cyl(x*44.5,z*44.5,4.2,50)}
  for(const s of[-1,1]){solid.box(s*134-16,s*134+16,-29,29,23);for(const z of[-18.5,0,18.5])solid.cyl(s*136,z,8,41);solid.box(s*154.5-1.6,s*154.5+1.6,57,371,8);solid.box(Math.min(s*22,s*154),Math.max(s*22,s*154),369.5,372.5,8);solid.cyl(s*154,371,6.5,24);solid.box(s*157-8,s*157+8,194,220,14);solid.cyl(s*157,207,5,26);solid.box(s*126-5,s*126+5,389,521,6.5);for(const z of[-55,55])solid.cyl(s*151,z,5.5,16)}
  solid.box(-23,23,354,390,30);solid.box(-11,11,353,391,36);solid.box(-15,15,192,222,1.6);solid.box(-3.8,3.8,66,192,2.2,true);solid.box(-3.8,3.8,222,348,2.2,true);solid.box(-149,-15,203,211,2.2,true);solid.box(15,149,203,211,2.2,true);
  for(const h of L.houses)solid.cyl(h.x,h.z,Math.max(h.w,h.l)*.56,h.y+h.h);for(const t of L.trees){if(!t.cyp)solid.cyl(t.x,t.z,3.4*t.s,8.5*t.s);solid.cyl(t.x,t.z,.45,3,true)}
  // lights
  sunA=new T.DirectionalLight(0xffffff,3);sunA.castShadow=true;sunA.shadow.mapSize.setScalar(hi?2048:1024);sunB=new T.DirectionalLight(0xffffff,1e-5);sunB.castShadow=true;sunB.shadow.mapSize.setScalar(hi?4096:2048);sunB.shadow.autoUpdate=false;sunB.shadow.normalBias=.35;sunB.shadow.bias=-.0004;
  Object.assign(sunB.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1700});sunA.shadow.normalBias=.06;sunA.shadow.bias=-.0003;scene.add(sunA,sunA.target,sunB,sunB.target);build.head=new T.SpotLight('#ffe8bd',0,70,.5,.7,1.1);scene.add(build.head,build.head.target);hemi=new T.HemisphereLight(0xffffff,0xb08a68,.5);scene.add(hemi);
  const fogU={color:{value:scene.fog.color},dense:{value:.0006}};build.fog=fogU;const sz=hi?[1024,1024]:[512,512],hide=v=>{for(const w of[river,pools])if(w)w.off=v;if(build.tank)build.tank.visible=!v;for(const o of build.kinds.far)o.visible=!v;if(river&&camera.position.z<-45)for(const o of build.kinds.near)o.visible=!v;for(const o of life.crowd)o.visible=!v||hi};
  if(tier){pools=makeWater(L.pools,{size:sz,normal:tx.water,ripple:.055,scale:5,deep:'#1f3d3a',flow:[.012,.02],fogU,active:p=>p.z>48&&p.z<430&&Math.abs(p.x)<190&&p.y<150});river=makeWater(L.river,{size:sz,normal:tx.water,ripple:.12,scale:16,deep:'#5a6a55',flow:[.02,.006],fogU,active:p=>p.z<-52&&p.y<190})}
  else{const no=()=>false;pools=makeWater(L.pools,{size:[8,8],normal:tx.water,ripple:.055,scale:5,deep:'#1f3d3a',flow:[.012,.02],fogU,active:no});river=makeWater(L.river,{size:[8,8],normal:tx.water,ripple:.12,scale:16,deep:'#5a6a55',flow:[.02,.006],fogU,active:no})}
  pools.position.y=.24;river.position.y=-13.4;for(const w of[pools,river]){w.pre=()=>hide(true);w.post=()=>hide(false);scene.add(w)}
  {const b=new T.Mesh(new T.PlaneGeometry(16.4,16.4),river.material);b.rotation.x=-Math.PI/2;b.position.set(0,1.68,207);scene.add(b);build.tank=b}
  vehicles=makeVehicles(mats);for(const v of Object.values(vehicles)){v.visible=false;scene.add(v)}
  life=makeLife(scene,tx,mats,tier?1:0);build.kinds={near:[],far:[]};build.still=[];world.traverse(o=>{if(o.userData.kind)build.kinds[o.userData.kind].push(o);if(o.isMesh&&o.castShadow&&(!hi||o.userData.kind==='far'))build.still.push(o)});
  // things to find
  const PK=[[0,8.7,215.5,180],[-60,.05,120,60],[88,.05,300,220],[-140,1.3,40,120],[112,1.55,-40,300],[30,7.05,44,30],[-20,-13.6,-275,0],[70,.05,430,200],[-100,.05,250,90],[140,.15,345,230]];PK[0][1]=1.55;PK[0][2]=199;PK[6]=[-14,land(-14,-305),-305,0];
  peacocks=PK.map(([x,y,z,a],i)=>{const b=life.peacock();b.position.set(x,y,z);b.rotation.y=a*rad;b.userData.i=i;b.userData.open=S.taj.birds.includes(i)?1:.12;scene.add(b);return b});
  const RG=[[0,34,300],[45,38,215],[95,34,110],[120,46,10],[78,58,-90],[0,52,-130],[-78,60,-90],[-122,48,10],[-95,36,110],[-40,30,200],[0,22,250],[0,82,60]],rg=new T.TorusGeometry(9,.55,14,64),C=new T.CatmullRomCurve3(RG.map(p=>new V3(...p)),true);
  rings=RG.map((p,i)=>{const m=new T.Mesh(rg,new T.MeshStandardMaterial({color:'#ffc02e',emissive:'#ff9500',emissiveIntensity:1.1,metalness:.6,roughness:.25}));m.position.set(...p);m.lookAt(C.getPoint(((i+.02)/12)%1).add(new V3()).lerp(new V3(...RG[(i+1)%12]),.5));m.userData.i=i;scene.add(m);return m});
  marker=new T.Group();{const m=new T.Mesh(new T.CylinderGeometry(5,5,260,32,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:wind},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float a=pow(1.-u.y,1.6)*(.42+.12*sin(u.y*60.-t*5.));gl_FragColor=vec4(vec3(1.,.72,.18)*a,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.position.y=130;marker.add(m);
    const sh=new T.Shape();for(let i=0;i<10;i++){const r=i%2?1.5:3.4,a=i*Math.PI/5;sh.lineTo(Math.sin(a)*r,Math.cos(a)*r)}const st=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:true,bevelSize:.35,bevelThickness:.35,bevelSegments:4}),new T.MeshStandardMaterial({color:'#ffcf3f',emissive:'#ff9d00',emissiveIntensity:.7,metalness:.7,roughness:.25}));st.castShadow=true;marker.add(st);marker.userData.star=st;marker.userData.beam=m;scene.add(marker)}
  if(hi)grass(L);coinsUp();await step(88,'Raising the sun')}

/* short grass around the camera */
function grass(){const n=15000,b=new T.InstancedBufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([-.022,0,0,.022,0,0,-.013,.6,.02,.013,.6,.02,0,1,.07],3));b.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));b.setIndex([0,1,3,0,3,2,2,3,4]);const o=new Float32Array(n*4);for(let i=0;i<o.length;i++)o[i]=Math.random();b.setAttribute('off',new T.InstancedBufferAttribute(o,4));b.instanceCount=n;
  const m=new T.MeshLambertMaterial({color:'#6d9a3a',side:T.DoubleSide}),u={c:{value:new V3()}};m.onBeforeCompile=s=>{s.uniforms.uC=u.c;s.uniforms.uW=wind;s.vertexShader='attribute vec4 off;uniform vec3 uC;uniform float uW;varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec2 w=uC.xz+(fract(off.xy-uC.xz/44.)-.5)*44.;float ax=abs(w.x);float ok=step(10.9,ax)*step(ax,145.6)*step(9.7,abs(w.y-207.))*step(66.4,w.y)*step(w.y,348.6)*step(2.5,abs(ax-78.))*step(2.5,abs(w.y-136.))*step(2.5,abs(w.y-279.));float fade=1.-smoothstep(15.,22.,distance(w,uC.xz));
    float a=off.z*6.283,h=(.1+off.w*.13)*ok*fade;vH=position.y;vec3 q=vec3(position.x*(1.+off.w),position.y*h,position.z);q.x+=sin(uW*2.+w.x*.6+w.y*.4)*.03*position.y;vec3 transformed=vec3(q.x*cos(a)+q.z*sin(a)+w.x,q.y,-q.x*sin(a)+q.z*cos(a)+w.y);`);s.fragmentShader='varying float vH;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.5+.75*vH;')};
  const g=new T.Mesh(b,m);g.frustumCulled=false;g.receiveShadow=true;scene.add(g);grass.on=()=>{g.visible=camera.position.y<16&&Math.abs(camera.position.x)<170&&camera.position.z>40&&camera.position.z<375;u.c.value.copy(P.pos).lerp(camera.position,.35)}}

/* ---------- Time of day ---------- */
const pmrem=new T.PMREMGenerator(renderer);let envRT;
function setTime(k){const t=TIMES[k];S.taj.time=k;save();SU.uTop.value.set(t.top);SU.uMid.value.set(t.mid);SU.uLow.value.set(t.low);SU.uSun.value.set(t.sun);SU.uCloud.value.set(t.cloud);SU.uShade.value.set(t.shade);SU.uNight.value=t.night;SU.uDir.value.copy(dirOf(t.az,t.el));
  scene.fog.color.set(t.fog);scene.fog.density=t.dense;build.fog.dense.value=t.dense;renderer.toneMappingExposure=t.exposure;sunA.color.set(t.sun);sunB.color.set(t.sun);sunA.intensity=t.power;hemi.intensity=t.sky*.5;hemi.color.set(t.mid);hemi.groundColor.set(t.night?'#1a2238':'#c79a72');scene.environmentIntensity=t.sky;
  glow.value.set(t.sun).multiplyScalar(t.night?.02:.13);mats.lamp.emissiveIntensity=t.night?5:.7;mats.tail.emissiveIntensity=t.night?2:.6;mats.lantern.emissiveIntensity=t.night?2.4:k==='sunset'?2:.25;build.head.intensity=t.night?45:0;mats.balloon.emissiveIntensity=t.night?.3:.03;
  const s=new T.Scene();SU.uDisc.value=0;s.add(makeSky());const g=new T.Mesh(new T.CircleGeometry(60,24),new T.MeshBasicMaterial({color:new T.Color(t.night?'#0d1424':'#a58a68').multiplyScalar(t.night?1:.8)}));g.rotation.x=-Math.PI/2;g.position.y=-3;s.add(g);const old=envRT;envRT=pmrem.fromScene(s,.02,.1,200);scene.environment=envRT.texture;old?.dispose();SU.uDisc.value=1;
  // draw the still shadows once
  const d=SU.uDir.value;sunB.target.position.set(0,0,150);sunB.position.copy(sunB.target.position).addScaledVector(d,850);const moving=[...Object.values(vehicles),...life.boats,...life.balloons,marker,...rings],was=moving.map(o=>o.visible);moving.forEach(o=>o.visible=false);for(const o of build.still)o.castShadow=true;sunB.shadow.needsUpdate=true;renderer.compile?.(scene,camera);renderer.setRenderTarget(null);renderer.render(scene,camera);moving.forEach((o,i)=>o.visible=was[i]);for(const o of build.still)o.castShadow=false}

/* ---------- Finish: soft contact shade, glow, film colour ---------- */
let rt,rtA,rt2,bloom,quadA,quadB,quadC;
if(hi){const D=new T.DepthTexture(4,4,T.UnsignedIntType);rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:D});rtA=new T.WebGLRenderTarget(4,4);rt2=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});
  const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',depth=`uniform sampler2D tD;uniform vec2 nf;float eye(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}`;
  quadA=new FullScreenQuad(new T.ShaderMaterial({uniforms:{tD:{value:D},nf:{value:new T.Vector2()},pr:{value:new T.Vector2()},px:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:depth+`uniform vec2 pr,px;varying vec2 vUv;vec3 pos(vec2 u){float z=eye(u);return vec3((u*2.-1.)*pr*z,-z);}
    void main(){vec3 p=pos(vUv);if(-p.z>420.){gl_FragColor=vec4(1.);return;}vec3 dx=pos(vUv+vec2(px.x,0.))-p,dx2=p-pos(vUv-vec2(px.x,0.)),dy=pos(vUv+vec2(0.,px.y))-p,dy2=p-pos(vUv-vec2(0.,px.y));vec3 n=normalize(cross(abs(dx.z)<abs(dx2.z)?dx:dx2,abs(dy.z)<abs(dy2.z)?dy:dy2));
      float R=clamp(-p.z*.05,.5,4.),a=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283,o=0.;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,t=a+float(i)*2.4;vec2 u=vUv+vec2(cos(t),sin(t))*f*R/pr/-p.z*.5;vec3 v=pos(u)-p;float l=length(v);o+=max(0.,dot(v,n)/(l+.001)-.08)*smoothstep(R*1.6,R*.3,l);}
      gl_FragColor=vec4(vec3(clamp(1.-o/14.*1.9,0.,1.)),1.);}`}));
  quadB=new FullScreenQuad(new T.ShaderMaterial({uniforms:{t:{value:rt.texture},a:{value:rtA.texture},px:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:'uniform sampler2D t,a;uniform vec2 px;varying vec2 vUv;void main(){float o=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(a,vUv+(vec2(float(i),float(j))-1.5)*px).x;gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(5.))*mix(vec3(.16,.13,.14),vec3(1.),o/16.),1.);}'}));
  quadC=new FullScreenQuad(new T.ShaderMaterial({uniforms:{t:{value:rt2.texture},uS:{value:new V3(0,0,-1)},uC:SU.uSun},vertexShader:vs,fragmentShader:`uniform sampler2D t;uniform vec3 uS,uC;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;
    if(uS.z>0.){vec2 d=(uS.xy-vUv)/18.;vec2 u=vUv;float s=0.,w=1.;for(int i=0;i<18;i++){u+=d;vec3 q=texture2D(t,clamp(u,0.,1.)).rgb;s+=smoothstep(1.1,3.5,dot(q,vec3(.33)))*w;w*=.93;}c+=uC*s*.022*uS.z;}
    vec2 v=vUv-.5;c*=1.-dot(v,v)*.42;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    float g=dot(gl_FragColor.rgb,vec3(.299,.587,.114));gl_FragColor.rgb=mix(vec3(g),gl_FragColor.rgb,1.12);
    #include <colorspace_fragment>
    }`}));bloom=new UnrealBloomPass(new T.Vector2(4,4),.34,.55,1.05)}
let W=1,H=1,scale=Q.has('s')?+Q.get('s'):hi?Math.min(devicePixelRatio||1,1.5):Math.min(devicePixelRatio||1,tier?1.4:1);
function size(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(scale);renderer.setSize(W,H,false);camera.aspect=W/H;const w=W*scale|0,h=H*scale|0;if(hi){rt.setSize(w,h);rt2.setSize(w,h);rtA.setSize(w>>1,h>>1);bloom.setSize(w,h);quadA.material.uniforms.px.value.set(2/w,2/h);quadB.material.uniforms.px.value.set(2/w,2/h)}if(life)life.points.uniforms.h.value=h}
addEventListener('resize',size);
function draw(){if(!hi){renderer.render(scene,camera);return}renderer.setRenderTarget(rt);renderer.render(scene,camera);const t=Math.tan(camera.fov*rad/2),a=quadA.material.uniforms;a.nf.value.set(camera.near,camera.far);a.pr.value.set(t*camera.aspect,t);renderer.setRenderTarget(rtA);quadA.render(renderer);renderer.setRenderTarget(rt2);quadB.render(renderer);bloom.render(renderer,null,rt2,0,false);
  const s=new V3().copy(camera.position).addScaledVector(SU.uDir.value,1000).project(camera),f=camera.getWorldDirection(new V3()).dot(SU.uDir.value);quadC.material.uniforms.uS.value.set(s.x*.5+.5,s.y*.5+.5,SU.uNight.value?0:clamp((f-.35)*2,0,1));renderer.setRenderTarget(null);quadC.render(renderer)}

/* ---------- Player ---------- */
const RIDES={plane:{name:'Plane',speed:46,turn:46,climb:22,cam:17,up:4.2,look:2.2},car:{name:'Car',speed:26,turn:78,cam:7.6,up:2.5,look:1.1},bike:{name:'Bike',speed:21,turn:92,cam:5.4,up:2,look:1.1}};
const P={pos:new V3(0,62,690),h:0,v:0,vy:0,turn:0,ride:'plane',roll:0,pitch:0,floor:0,boost:0,spin:0,ay:0};const keys={},cam={yaw:0,pitch:0,zoom:1,drag:false,p:new V3(0,70,720),t:new V3(0,60,600),fov:58};
let mode='title',T0=performance.now(),time=0,show=null;
const fwd=(h=P.h)=>new V3(Math.sin(h*rad),0,-Math.cos(h*rad));
function setRide(n){if(n===P.ride)return;const was=P.ride;P.ride=n;P.v=0;P.vy=0;cam.yaw=cam.pitch=0;if(n!=='plane'){const s=safe(P.pos.x,P.pos.z);P.pos.set(s[0],s[2],s[1])}else if(was!=='plane')P.vy=16;drawRides();toast(n==='plane'?'Up you go!':'Down on the ground',n==='plane'?'Use the up and down buttons to climb and dive.':'You can drive through the garden and look at things up close.');chime([520,700])}
// nearest open ground for the car and bike
function safe(x,z){for(let r=0;r<260;r+=5)for(let i=0;i<(r?14:1);i++){const a=i/14*6.283,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,l=land(X,Z),t=solid.top(X,Z,true,2);if(l>-4&&t-l<1.5)return[X,Z,Math.max(t,l)]}return[0,640,land(0,640)]}
function drive(dt){
  const r=RIDES[P.ride],fly=P.ride==='plane',k=mode==='play'?keys:{};P.boost=Math.max(0,P.boost-dt);const top=r.speed*(P.boost?1.7:1)*(1+.08*(S.up?.[P.ride]?.speed||0));
  P.v=ease(P.v,k.fwd?top:k.back?-top*.35:0,fly?1:k.fwd?1.3:2,dt);const steer=(k.right?1:0)-(k.left?1:0);P.turn=ease(P.turn,steer*r.turn*(fly?1:clamp(Math.abs(P.v)/6,.35,1)),5,dt);P.h+=P.turn*dt*(P.v<-1?-1:1);
  const f=fwd(),n=P.pos.clone().addScaledVector(f,P.v*dt);
  const d=Math.hypot(n.x,n.z-100);if(d>1250){const want=Math.atan2(-n.x,n.z-100)/rad,df=((want-P.h+540)%360)-180;P.h+=clamp(df,-60,60)*dt*1.4;if(!drive.told||time-drive.told>12){drive.told=time;toast('The Taj Mahal is behind you','Turning you back.')}}
  if(fly){const lift=(k.up?1:0)-(k.down?1:0);P.vy=ease(P.vy,lift*r.climb,2.2,dt);let fl=-1e9;for(const s of[0,.35,.75,1.2])fl=Math.max(fl,solid.top(n.x+f.x*P.v*s,n.z+f.z*P.v*s,false,3.5)+5-s*3);P.floor=fl;n.y+=P.vy*dt;if(n.y<fl)n.y=ease(n.y,fl,fl-n.y>12?3.4:4.5,dt),P.vy=Math.max(P.vy,0);n.y=Math.min(n.y,420);
    P.pitch=ease(P.pitch,clamp((n.y-P.pos.y)/Math.max(dt,.001)*.9,-24,24),4,dt);P.roll=ease(P.roll,P.turn/r.turn*36,5,dt);n.y+=Math.sin(time*1.3)*.012;P.pos.copy(n)}
  else{const y=P.pos.y,free=(x,z)=>{const t=solid.top(x,z,true,P.ride==='car'?1:.45);return t-y<1.5&&t>-9};let hit=false;
    if(!free(n.x,n.z)){hit=true;if(free(n.x,P.pos.z))n.z=P.pos.z;else if(free(P.pos.x,n.z))n.x=P.pos.x;else{n.x=P.pos.x;n.z=P.pos.z}if(!free(P.pos.x,P.pos.z)){const s=safe(P.pos.x,P.pos.z);n.x=s[0];n.z=s[1]}}
    if(hit){if(Math.abs(P.v)>7)sound.thud();P.v*=Math.exp(-7*dt)}const g=solid.top(n.x,n.z,true),a=solid.top(n.x+f.x*1.5,n.z+f.z*1.5,true),b=solid.top(n.x-f.x*1.5,n.z-f.z*1.5,true);n.y=ease(y,g,g>y?14:9,dt);
    P.pitch=ease(P.pitch,clamp(Math.atan2(clamp(a-b,-1.4,1.4),3)/rad,-20,20)-(k.fwd&&P.v<top*.6?1.6:0),7,dt);P.roll=ease(P.roll,P.ride==='bike'?P.turn/r.turn*30*clamp(Math.abs(P.v)/12,0,1):-P.turn/r.turn*3.5*clamp(P.v/14,0,1),6,dt);P.pos.copy(n);
    if(Math.abs(P.v)>6&&Math.random()<dt*26){const q=life.spark(n.x-f.x*1.7+(Math.random()-.5)*1.4,n.y+.15,n.z-f.z*1.7,(Math.random()-.5)*1.2-f.x,.7+Math.random(),(Math.random()-.5)*1.2-f.z,1.1,.9,TIMES[S.taj.time].night?'#1d2436':'#8f7a62',-.2,1);q.grow=2.4}}
  if(P.boost&&Math.random()<dt*60){const q=life.spark(P.pos.x+(Math.random()-.5)*2,P.pos.y+1,P.pos.z,0,0,0,.7,.7,'#ffb52e',0,0);q.glow=3}
  const o=vehicles[P.ride];for(const v of Object.values(vehicles))v.visible=v===o&&(mode==='play'||mode==='card');o.position.copy(P.pos);{const h=build.head;h.position.copy(P.pos).addScaledVector(f,2.6);h.position.y+=1;h.target.position.copy(P.pos).addScaledVector(f,22);h.target.position.y-=fly?14:.4}life.shy=mode==='play'&&!fly?P.pos:null;o.rotation.set(-P.pitch*rad,Math.PI-P.h*rad,P.roll*rad*(fly?1:1),'YXZ');
  if(o.userData.prop){P.spin+=dt*(14+Math.abs(P.v)*.5);o.userData.prop.rotation.z=P.spin;o.userData.disc.visible=true}for(const[pv,w,front]of o.userData.wheels||[]){w.rotation.x+=P.v*dt/.35;if(front)pv.rotation.y=ease(pv.rotation.y,-steer*.42,8,dt)}}
function look(dt){
  const r=RIDES[P.ride],fly=P.ride==='plane';let want,at;
  if(mode==='title'||mode==='card'&&show){const s=mode==='title'?{c:[0,24,20],r:178,y:20,a:28,w:3.2,span:34}:show;s.t=(s.t??0)+dt;const a=(s.a+Math.sin(s.t*s.w*rad*2)*s.span)*rad;const sr=s.r*(H>W&&s.r<200?1.45:1);at=new V3(...s.c);want=new V3(s.c[0]+Math.sin(a)*sr,s.y+Math.sin(s.t*.12)*s.r*.02,s.c[2]+Math.cos(a)*sr);
    // leave room for the card
    const side=mode==='card'&&W>H?1:0,dir=at.clone().sub(want),rt=new V3(-dir.z,0,dir.x).normalize();at.addScaledVector(rt,side*s.r*.26);if(mode==='card'&&!side)at.y-=s.r*.2;const k=s.t<.1&&mode==='title'?1e3:1.7;cam.p.lerp(want,1-Math.exp(-k*dt));cam.t.lerp(at,1-Math.exp(-k*1.2*dt));cam.fov=ease(cam.fov,W>H?46:62,2,dt)}
  else{if(!cam.drag&&Math.abs(P.v)>2){cam.yaw=ease(cam.yaw,0,1,dt);cam.pitch=ease(cam.pitch,0,.6,dt)}const D=r.cam*cam.zoom*(H>W?1.25:1),h=(P.h+cam.yaw-P.turn*.1)*rad,e=clamp((fly?12:15)+cam.pitch,-14,80)*rad,b=new V3(-Math.sin(h),0,Math.cos(h));let q=1;const c=new V3(P.pos.x,P.pos.y+r.look,P.pos.z);
    if(!fly)for(let i=3;i<=10;i++){const x=c.x+b.x*D*i/10*Math.cos(e),z=c.z+b.z*D*i/10*Math.cos(e),y=c.y+Math.sin(e)*D*i/10;if(solid.top(x,z,false)>y+.2){q=(i-1)/10;break}}look.q=ease(look.q??1,q,q<(look.q??1)?12:2,dt);const L=D*look.q;
    want=c.clone().addScaledVector(b,L*Math.cos(e));want.y+=L*Math.sin(e);const g=solid.top(want.x,want.z,false,fly?1:0);if(fly||g<want.y+3)want.y=Math.max(want.y,Math.min(g,fly?1e9:want.y+3)+.7);at=c.clone().addScaledVector(b,-6);at.y+=(fly?P.pitch*.05:.25)-(H>W?D*.16:H<520?D*.03:0);
    const k=look.jump?1e3:fly?5:9;cam.p.lerp(want,1-Math.exp(-k*dt));cam.t.lerp(at,1-Math.exp(-k*1.6*dt));look.jump=false;cam.fov=ease(cam.fov,(H>W?70:58)+(P.boost?14:clamp(Math.abs(P.v)/r.speed,0,1)*7),3,dt)}
  camera.position.copy(cam.p);if(P.boost&&mode==='play')camera.position.y+=Math.sin(time*50)*.03;camera.up.set(0,1,0);camera.lookAt(cam.t);if(mode==='play'&&fly)camera.rotateZ(-P.roll*rad*.12);camera.fov=cam.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  // the sharp shadow map follows the player
  const f=mode==='play'?P.pos:cam.t,alt=mode==='play'?Math.max(0,P.pos.y-land(P.pos.x,P.pos.z)):30,E=mode==='play'?[34,60,110][alt>70?2:alt>12?1:0]:95,s=sunA.shadow.camera;if(s.right!==E){Object.assign(s,{left:-E,right:E,top:E,bottom:-E,near:10,far:1200});s.updateProjectionMatrix()}
  const c=new V3(f.x,mode==='play'?f.y-Math.min(alt,60)*.5:10,f.z);if(mode==='play')c.addScaledVector(fwd(),E*.45);const g=E*2/sunA.shadow.mapSize.x*4;c.set(Math.round(c.x/g)*g,Math.round(c.y/g)*g,Math.round(c.z/g)*g);sunA.target.position.copy(c);sunA.position.copy(c).addScaledVector(SU.uDir.value,500)}

/* ---------- Coins to collect ---------- */
let coins=[],coinMesh;
function coinsUp(){const g=new T.CylinderGeometry(.62,.62,.15,28);g.rotateX(Math.PI/2);coinMesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:'#ffc83a',emissive:'#ff9d00',emissiveIntensity:.35,metalness:.85,roughness:.24}),80);coinMesh.frustumCulled=false;coinMesh.castShadow=true;scene.add(coinMesh);
  const line=(a,b,n)=>{for(let i=0;i<n;i++)coins.push({p:new V3(...a).lerp(new V3(...b),i/(n-1)),on:true})};for(const s of[-1,1]){line([s*7.4,1.2,90],[s*7.4,1.2,180],8);line([s*7.4,1.2,235],[s*7.4,1.2,335],8);line([s*40,1.2,200.3],[s*130,1.2,200.3],6)}line([0,52,600],[0,50,430],10);line([0,40,320],[0,34,240],6);line([-60,1.2,455],[60,1.2,455],8);line([-60,-6,-190],[60,-6,-190],8)}
const MM=new T.Matrix4(),QQ=new T.Quaternion(),UP=new V3(0,1,0);
function runCoins(){const s=P.ride==='plane'?1.7:1,reach=P.ride==='plane'?9:3.2;coins.forEach((c,i)=>{if(!c.on&&time-c.off>45)c.on=true;const d=c.p.distanceTo(P.pos);if(c.on&&mode==='play'){if(d<reach){c.on=false;c.off=time;earn(5);for(let k=0;k<8;k++){const q=life.spark(c.p.x,c.p.y,c.p.z,(Math.random()-.5)*7,Math.random()*6,(Math.random()-.5)*7,.5,.16,'#ffc83a',6);q.glow=2}}}QQ.setFromAxisAngle(UP,time*2.4+i*.4);const k=c.on&&mode==='play'&&d<420?s:0;MM.compose(new V3(c.p.x,c.p.y+Math.sin(time*2+i*.5)*.12,c.p.z),QQ,new V3(k,k,k));coinMesh.setMatrixAt(i,MM)});coinMesh.count=coins.length;coinMesh.instanceMatrix.needsUpdate=true}
function earn(n){S.coins+=n;$('coins').textContent=S.coins;$('coinpill').classList.remove('pop');void $('coinpill').offsetWidth;$('coinpill').classList.add('pop');sound.coin();save()}

/* ---------- Missions ---------- */
const STOPS=[
  {photo:2,p:[0,46,372],r:34,name:'the Great Gate',show:{c:[0,15,372],r:62,y:15,a:205,w:3,span:16}},
  {photo:0,p:[0,26,262],r:30,name:'the garden',show:{c:[0,22,40],r:172,y:5.2,a:0,w:2.4,span:6}},
  {photo:3,p:[0,24,82],r:26,name:'the marble wall',show:{c:[3,13,28],r:26,y:12,a:18,w:3,span:20}},
  {photo:4,p:[72,40,72],r:28,name:'the tall tower',show:{c:[44.5,30,44.5],r:46,y:18,a:48,w:3,span:24}},
  {photo:1,p:[0,14,-172],r:34,name:'the river',show:{c:[0,22,-10],r:225,y:-6.5,a:184,w:2.4,span:12}}];
let stop=S.taj.stops>=5?5:0,ringN=0,ringT=0;
function target(){if(stop<5)return STOPS[stop];return null}
function goal(){const t=target();marker.visible=!!t&&mode==='play';if(t){marker.position.set(t.p[0],P.ride==='plane'?t.p[1]:Math.max(solid.top(t.p[0],t.p[2],false),0)+(P.ride==='plane'?0:4),t.p[2]);$('mission').textContent=`${stop+1} of 5: go to ${t.name}`}
  else if(S.taj.birds.length<10)$('mission').textContent=`Find the hidden peacocks: ${S.taj.birds.length} of 10`;else $('mission').textContent=ringN?`Rings: ${ringN} of 12`:'Fly through the 12 gold rings'}
function missions(dt){
  const t=target();if(mode!=='play')return;if(t){const d=Math.hypot(P.pos.x-t.p[0],P.pos.z-t.p[2]);if(d<(P.ride==='plane'?t.r:Math.max(24,t.r-4)))return arrive(t)}
  for(const b of peacocks){const u=b.userData,got=S.taj.birds.includes(u.i),d=b.position.distanceTo(P.pos),near=P.ride==='plane'?24:10;if(!got&&d<near){S.taj.birds.push(u.i);earn(20);life.burst(b.position.x,b.position.y+3,b.position.z,'#2ad1c0',36);sound.peacock();const n=S.taj.birds.length;toast(n===10?'You found all 10 peacocks!':`Peacock ${n} of 10`,n===10?'+200 coins':'The peacock is the national bird of India. +20 coins');if(n===10)setTimeout(()=>{earn(180);party()},700);goal()}}
  if(P.ride==='plane')for(const m of rings){const u=m.userData;if(u.i===ringN&&m.position.distanceTo(P.pos)<11){ringN++;if(ringN===1)ringT=time;P.boost=1.6;earn(5);sound.ring(ringN);life.burst(m.position.x,m.position.y,m.position.z,'#ffb52e',30);if(ringN===12){const s=time-ringT,best=S.taj.rings;ringN=0;earn(100);if(!best||s<best)S.taj.rings=Math.round(s*10)/10;save();toast(`All 12 rings in ${s.toFixed(1)} seconds!`,!best||s<best?'A new best time. +100 coins':`Your best is ${best} seconds. +100 coins`);party()}else toast(`Ring ${ringN} of 12`,'Speed boost!');goal()}}}
function animate(dt){marker.visible=mode==='play'&&!!target();marker.userData.star.rotation.y=time*1.4;marker.userData.star.position.y=Math.sin(time*2)*.8;const far=marker.position.distanceTo(P.pos);marker.userData.star.scale.setScalar(clamp(far/70,1,4));marker.userData.beam.visible=far>50;
  for(const m of rings){const on=m.userData.i===ringN;m.material.emissiveIntensity=on?2.2+Math.sin(time*6):.35;m.scale.setScalar(on?1.12:1);m.visible=mode==='play'&&P.ride==='plane'&&(stop>=1)}
  for(const b of peacocks){const u=b.userData,want=S.taj.birds.includes(u.i)?1:.13;u.open=ease(u.open,want,2.5,dt);u.fan.scale.set(u.open,.55+.45*u.open,1);u.fan.rotation.z=Math.sin(time*(u.open>.6?9:1)+u.i)*.02}}
async function arrive(t){mode='card';show={...t.show,t:0};release();const d=DATA.photos[t.photo];chime([660,880,1100,1320]);P.v=0;hud(false);
  card(`<img id="pic" alt=""><div class="txt"><small>Real photo</small><h2></h2><p></p><div class="row"><button id="cSay">Read aloud</button><button class="main" id="cNext">${stop<4?'Keep exploring':'Take the quiz'}</button></div><small class="by"></small></div>`);
  const pic=$('pic');pic.alt=d.alt;pic.src=d.src;pic.onclick=()=>$('card').classList.toggle('big');$('card').querySelector('h2').textContent=d.title;$('card').querySelector('p').textContent=d.fact;credit(d);
  $('cSay').onclick=()=>say(d.title+'. '+d.fact);$('cNext').onclick=()=>{hush();stop++;S.taj.stops=Math.max(S.taj.stops,stop);earn(20);if(stop<5)back();else quiz(0)};$('cNext').focus({preventScroll:true})}
function credit(d){const b=$('card').querySelector('.by'),A=(t,u)=>Object.assign(document.createElement('a'),{textContent:t,href:u,target:'_blank',rel:'noopener'});b.append('Photo: '+d.by+'. ',A('Original',d.page),', ',A(d.licence,d.licenceUrl),', '+d.change+'.')}
function card(h){const c=$('card');c.className='';c.innerHTML=h;c.hidden=false}
function back(){$('card').hidden=true;mode='play';show=null;look.jump=false;hud(true);goal();if(stop<5)toast('Next: '+STOPS[stop].name,'Follow the gold star.')}
function quiz(i){const q=DATA.quiz[i],d=DATA.photos[q.photo];show={...STOPS[[1,4,2][i]].show,t:0};card(`<img id="pic" class="low" alt=""><div class="txt"><small>Question ${i+1} of ${DATA.quiz.length}</small><h2></h2><div id="ans"></div><p id="note" role="status"></p><div class="row"><button class="main" id="cNext" hidden>${i<2?'Next question':'Get your stamp'}</button></div></div>`);$('pic').src=d.src;$('pic').alt=d.alt;$('card').querySelector('h2').textContent=q.ask;let tries=0;
  $('ans').replaceChildren(...q.answers.map((a,n)=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>{if(n!==q.right){tries++;b.disabled=true;b.className='wrong';$('note').textContent='Not quite. '+q.hint;$('note').scrollIntoView({block:'nearest'});sound.thud();return}for(const x of $('ans').children)x.disabled=true;b.className='right';const id='taj'+i,win=S.quiz[id]?0:tries?20:50;S.quiz[id]=1;$('note').textContent='Yes! '+q.why+(win?` +${win} coins`:'');if(win)earn(win);chime([880,1100,1320]);$('cNext').hidden=false;$('cNext').focus({preventScroll:true})};return b}));
  $('cNext').onclick=()=>i<DATA.quiz.length-1?quiz(i+1):stamp()}
function stamp(){const had=S.stamps.includes('taj');if(!had){S.stamps.push('taj');earn(100)}save();show={...STOPS[1].show,t:0};party(9);chime([523,659,784,1047,1319]);card(`<div class="stamp"><svg viewBox="0 0 84 62"><path d="M8 58V24h3v34zM73 58V24h3v34zM18 58V34h13v-6h22v6h13v24H48V44q-6-8-12 0v14zM42 2q1 5 6 9 9 7 4 15H32q-5-8 4-15 5-4 6-9z"/></svg><b>TAJ MAHAL</b><span>India</span></div><div class="txt"><h2>You earned the Taj Mahal stamp!</h2><p>Now explore as you like. Ten peacocks are hiding here, and twelve gold rings are waiting in the sky.</p><div class="row"><button class="main" id="cNext">Explore</button></div></div>`);$('cNext').onclick=back}
function party(n=6){const c=['#ff5a5f','#ffd23f','#3bceac','#4d9de0','#ff8fd8','#ffffff'];for(let i=0;i<n;i++)setTimeout(()=>{const f=mode==='play'?P.pos.clone().addScaledVector(fwd(),70):cam.t.clone();life.burst(f.x+(Math.random()-.5)*90,Math.max(f.y,30)+18+Math.random()*30,f.z+(Math.random()-.5)*40,c[i%6],hi?110:60);sound.boom()},i*420)}

/* ---------- Sound, made in code ---------- */
const sound=(()=>{let a,out,eng,engG,eng2,lp,windG,mus;const on=()=>S.sound&&a;
  const o={start(){if(a){a.resume();return}try{a=new AudioContext()}catch{return}out=a.createGain();out.gain.value=S.sound?.8:0;out.connect(a.destination);eng=a.createOscillator();eng2=a.createOscillator();eng.type='sawtooth';eng2.type='triangle';lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;engG=a.createGain();engG.gain.value=0;eng.connect(lp);eng2.connect(lp);lp.connect(engG);engG.connect(out);eng.start();eng2.start();
      const n=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.97*l+.03*(Math.random()*2-1);d[i]=l*4}o.noise=n;const w=a.createBufferSource();w.buffer=n;w.loop=true;windG=a.createGain();windG.gain.value=0;w.connect(windG);windG.connect(out);w.start();mus=a.createGain();mus.gain.value=S.taj.music?.5:0;mus.connect(out);let k=0;const scale=[0,2,4,7,9,12,14,16],song=[0,2,4,2,5,4,2,1,0,1,2,4,3,2,1,0,4,5,7,5,4,2,4,1,2,1,0,1,2,0];
      setInterval(()=>{if(!on()||document.hidden)return;if(S.taj.music&&mode!=='quiet'){const b=k%song.length,f=196*2**(scale[song[b]]/12);if(Math.random()<.86)o.pluck(f*2,.1,1.6,mus);if(k%4===0)o.pluck(f/2,.09,2.6,mus);if(k%8===4)o.pluck(196*1.5,.05,2.4,mus)}k++;if(Math.random()<.3&&!TIMES[S.taj.time].night&&P.pos.y<60)o.chirp()},430)},
    pluck(f,g,t,to){const s=a.createOscillator(),h=a.createOscillator(),v=a.createGain(),n=a.currentTime;s.type='triangle';h.type='sine';s.frequency.value=f;h.frequency.value=f*2.003;v.gain.setValueAtTime(0,n);v.gain.linearRampToValueAtTime(g,n+.012);v.gain.exponentialRampToValueAtTime(.0005,n+t);s.connect(v);h.connect(v);v.connect(to||out);s.start();h.start();s.stop(n+t);h.stop(n+t)},
    slide(f0,f1,t,g=.08,type='sine',d=0){if(!on())return;const s=a.createOscillator(),v=a.createGain(),n=a.currentTime+d;s.type=type;s.frequency.setValueAtTime(f0,n);s.frequency.exponentialRampToValueAtTime(f1,n+t);v.gain.setValueAtTime(g,n);v.gain.exponentialRampToValueAtTime(.0005,n+t);s.connect(v).connect(out);s.start(n);s.stop(n+t)},
    chirp(){const f=2600+Math.random()*1600;for(let i=0;i<2+Math.random()*3;i++)o.slide(f,f*1.25,.07,.012,'sine',i*.11)},coin(){o.slide(990,1480,.16,.07,'triangle');o.slide(1480,1980,.2,.05,'triangle',.07)},ring(n){o.slide(400+n*50,900+n*70,.35,.1,'triangle')},thud(){o.slide(130,50,.22,.2)},peacock(){o.slide(620,1150,.28,.07,'sawtooth');o.slide(1150,560,.4,.06,'sawtooth',.28)},
    boom(){if(!on())return;const s=a.createBufferSource(),v=a.createGain(),n=a.currentTime;s.buffer=o.noise;s.playbackRate.value=.7;v.gain.setValueAtTime(.4,n);v.gain.exponentialRampToValueAtTime(.001,n+.9);s.connect(v).connect(out);s.start();s.stop(n+1)},
    run(){if(!a)return;const live=mode==='play'&&!document.hidden,v=Math.abs(P.v),n=a.currentTime,b=P.ride==='plane'?62:P.ride==='car'?46:74;eng.frequency.setTargetAtTime(b+v*(P.ride==='plane'?.9:2.1),n,.12);eng2.frequency.setTargetAtTime((b+v*1.2)*1.505,n,.12);lp.frequency.setTargetAtTime(240+v*16,n,.1);engG.gain.setTargetAtTime(live?.045+v*.0009:0,n,.2);windG.gain.setTargetAtTime(live&&P.ride==='plane'?.03+v*.0028:.012,n,.3)},
    set(){if(out){out.gain.value=S.sound?.8:0;mus.gain.value=S.taj.music?.5:0}}};return o})();
const chime=l=>l.forEach((f,i)=>sound.slide(f,f*1.005,.4,.08,'triangle',i*.09)),hush=()=>window.speechSynthesis?.cancel(),say=t=>{hush();if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='en-IN';u.rate=.92;speechSynthesis.speak(u)};

/* ---------- Buttons and screens ---------- */
let tT;function toast(a,b=''){const t=$('toast');t.replaceChildren(Object.assign(document.createElement('b'),{textContent:a}),Object.assign(document.createElement('span'),{textContent:b}));t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,3600)}
const hud=v=>{for(const i of['top','drive','lift','bottom'])$(i).hidden=!v;if(!v)$('toast').hidden=true};
const release=()=>{for(const k in keys)keys[k]=false;document.querySelectorAll('.pad button').forEach(b=>b.classList.remove('on'))};
const MAP={ArrowUp:'fwd',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
addEventListener('keydown',e=>{const k=MAP[e.code];if(k&&mode==='play'&&!document.querySelector('dialog[open]')){keys[k]=true;document.querySelector(`[data-k=${k}]`)?.classList.add('on');e.preventDefault()}});addEventListener('keyup',e=>{const k=MAP[e.code];if(k){keys[k]=false;document.querySelector(`[data-k=${k}]`)?.classList.remove('on')}});addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();hush()}});for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());document.addEventListener('contextmenu',e=>{if(TOUCH&&!e.target.closest('a'))e.preventDefault()});
document.querySelectorAll('.pad button').forEach(b=>{const set=v=>{keys[b.dataset.k]=v;b.classList.toggle('on',v)};b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}set(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(false);b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}};b.onkeyup=()=>set(false);b.onblur=()=>set(false)});
const fing=new Map(),gap=()=>{const[a,b]=[...fing.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1},zoom=f=>cam.zoom=clamp(cam.zoom*f,.55,4);
canvas.onpointerdown=e=>{fing.set(e.pointerId,{x:e.clientX,y:e.clientY});cam.drag=true;try{canvas.setPointerCapture(e.pointerId)}catch{}};canvas.onpointermove=e=>{const f=fing.get(e.pointerId);if(!f||mode!=='play')return;if(fing.size===2){const w=gap();f.x=e.clientX;f.y=e.clientY;return zoom(w/gap())}cam.yaw+=(e.clientX-f.x)*.28;cam.pitch=clamp(cam.pitch+(e.clientY-f.y)*.2,-24,62);f.x=e.clientX;f.y=e.clientY};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{fing.delete(e.pointerId);cam.drag=fing.size>0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
function drawRides(){$('rides').replaceChildren(...Object.entries(RIDES).map(([n,r])=>{const b=document.createElement('button');b.textContent=r.name;b.setAttribute('aria-pressed',n===P.ride);b.onclick=()=>{setRide(n);b.blur();goal()};return b}));$('lift').classList.toggle('ground',P.ride!=='plane')}
const PAINT=[['#c8161d','Red'],['#f2a900','Yellow'],['#0e8f8a','Teal'],['#1f4fd8','Blue'],['#7a2bbf','Purple'],['#ff5fa2','Pink'],['#17191d','Black'],['#d8dde2','Silver']];
function drawMenu(){$('times').replaceChildren(...Object.entries(TIMES).map(([k,t])=>{const b=document.createElement('button');b.textContent=t.name;b.setAttribute('aria-pressed',S.taj.time===k);b.onclick=()=>{setTime(k);drawMenu()};return b}));
  $('paints').replaceChildren(...PAINT.map(([c,n])=>{const own=S.taj.owned.includes(c),b=document.createElement('button');b.className='swatch';b.style.setProperty('--c',c);b.append(Object.assign(document.createElement('i')),own?n:n+', 60 coins');b.setAttribute('aria-pressed',S.taj.paint===c);b.disabled=!own&&S.coins<60;b.onclick=()=>{if(!own){S.coins-=60;S.taj.owned.push(c);$('coins').textContent=S.coins}S.taj.paint=c;mats.paint.color.set(c);save();chime([520,780,1040]);drawMenu()};return b}));
  for(const[id,v]of[['sSound',S.sound],['sMusic',S.taj.music]]){$(id).textContent=v?'On':'Off';$(id).setAttribute('aria-pressed',v)}$('quals').replaceChildren(...[[2,'Best'],[1,'Medium'],[0,'Fast']].map(([q,n])=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',tier===q);b.onclick=()=>{if(q===tier)return;S.taj.quality=q;save();location.reload()};return b}))}
$('sSound').onclick=()=>{S.sound=!S.sound;save();sound.set();drawMenu()};$('sMusic').onclick=()=>{S.taj.music=!S.taj.music;save();sound.set();drawMenu()};$('again').onclick=()=>{$('menu').close();stop=0;P.pos.set(0,62,690);P.h=0;P.v=0;if(P.ride!=='plane'){P.ride='plane';drawRides()}look.jump=true;goal();toast('Tour started','Follow the gold star.')};
$('bMenu').onclick=()=>{release();drawMenu();$('menu').showModal()};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());$('menu').onclick=e=>{if(e.target===$('menu'))$('menu').close()};

/* small map */
const map=$('map').getContext('2d'),base=document.createElement('canvas');base.width=base.height=420;
{const g=base.getContext('2d'),X=x=>(x+420)/2,Z=z=>(z+300)/2,R=(c,x0,x1,z0,z1)=>{g.fillStyle=c;g.fillRect(X(x0),Z(z0),(x1-x0)/2,(z1-z0)/2)};g.fillStyle='#b9a77f';g.fillRect(0,0,420,420);R('#5fa3c7',-420,420,-255,-72);R('#6f9c48',-420,420,-300,-255);R('#7fae55',-420,-160,-60,390);R('#7fae55',160,420,-60,390);R('#b5684e',-156,156,-60,374);R('#69a645',-146,146,67,350);R('#c98f74',-10,10,60,356);R('#c98f74',-146,146,198,216);R('#4ba3d6',-3.5,3.5,66,348);R('#4ba3d6',-146,146,204,210);R('#f7f1e6',-48,48,-48,48);R('#ffffff',-28,28,-28,28);R('#a34f3a',-150,-120,-29,29);R('#a34f3a',120,150,-29,29);R('#a34f3a',-22,22,354,390);R('#c98f74',-120,120,390,520);g.fillStyle='#d9b48f';for(let i=0;i<60;i++)g.fillRect(4+(i%20)*21,410+(i/20|0)*8,14,5)}
function drawMap(){const s=map.canvas.width,z=.36,g=map;g.save();g.clearRect(0,0,s,s);g.beginPath();g.arc(s/2,s/2,s/2-3,0,7);g.clip();g.fillStyle='#b9a77f';g.fillRect(0,0,s,s);g.translate(s/2,s/2);g.rotate(-P.h*rad);g.scale(z,z);g.translate(-P.pos.x,-P.pos.z);g.drawImage(base,-420,-300,840,840);const dot=(x,zz,r,c)=>{const dx=x-P.pos.x,dz=zz-P.pos.z,l=Math.hypot(dx,dz),m=(s/2-14)/z,k=l>m?m/l:1;g.fillStyle='#fff';g.beginPath();g.arc(P.pos.x+dx*k,P.pos.z+dz*k,r+7,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(P.pos.x+dx*k,P.pos.z+dz*k,r,0,7);g.fill()};
  const t=target();if(t)dot(t.p[0],t.p[2],17,'#f29f05');else{let n=null,d0=1e9;for(const b of peacocks)if(!S.taj.birds.includes(b.userData.i)){const d=b.position.distanceTo(P.pos);if(d<d0){d0=d;n=b}}if(n)dot(n.position.x,n.position.z,15,'#1238b8');else{const r=rings[ringN];if(r)dot(r.position.x,r.position.z,15,'#f29f05')}}g.restore();g.save();g.translate(s/2,s/2);g.fillStyle='#e4513a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.stroke();g.fill();g.restore()}

/* ---------- Every frame ---------- */
let frames=0,since=0,n=0,slow=0;
function tick(now){requestAnimationFrame(tick);if(document.hidden||tick.hold)return;const dt=Math.min(.06,Math.max(.001,(now-T0)/1000));T0=now;frame(dt);
  frames++;if(now-since>2500){const fps=frames*1000/(now-since);if(since&&!Q.has('s')&&now-since<4000){if(fps<22&&scale<=.61&&tier&&mode==='play'&&!tick.told){tick.told=1;toast('Running slowly?','Open the menu and choose '+(tier===2?'Medium':'Fast')+' picture quality.')}if(fps<27&&scale>.6){scale=Math.max(.6,scale*.85);size();slow++}else if(fps>56&&!slow&&!hi&&scale<Math.min(devicePixelRatio,1.75)){scale*=1.1;size()}}frames=0;since=now;tick.fps=fps}}
function frame(dt){time+=dt;n++;wind.value=time;SU.uTime.value=time;if(!document.querySelector('dialog[open]')){drive(dt);missions(dt)}animate(dt);runCoins();life.update(dt,time,camera.position,TIMES[S.taj.time].night);look(dt);grass.on?.();sound.run();if(n%3===0&&mode==='play'){drawMap();$('read').textContent=Math.round(Math.abs(P.v)*3.6)+' km/h'}draw()}
(async()=>{await build();size();setTime(Q.get('t')||S.taj.time);await step(100,'Ready');$('coins').textContent=S.coins;drawRides();goal();look(1);$('load').hidden=true;$('title').hidden=false;$('go').focus({preventScroll:true});requestAnimationFrame(tick);
  $('go').onclick=()=>{sound.start();$('title').hidden=true;mode='play';look.jump=true;hud(true);goal();toast(stop<5?'Fly to the gold star':'Welcome back',TOUCH?'Hold the buttons to move. Slide to look around.':'Arrow keys to move, W and S to climb and dive.')}})();
window.world={T,P,S,cam,keys,scene,camera,renderer,STOPS,frame,setTime,setRide,tick,look,solid,get peacocks(){return peacocks},get rings(){return rings},get mode(){return mode},set mode(v){mode=v},get stop(){return stop},set stop(v){stop=v},set show(v){show=v},arrive,quiz,stamp,back,hud,goal};
