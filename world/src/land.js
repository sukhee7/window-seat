// Ground, garden, trees, river and town
import * as T from 'three';
import{Geo,rad}from'./geo.js';
import{kiosk}from'./taj.js';
import{rng}from'./textures.js';
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const bankN=x=>-250+Math.sin(x*.004+1)*34+Math.sin(x*.013)*9,bankS=x=>Math.abs(x)<158?-59:-78+Math.sin(x*.006)*16-S(158,420,Math.abs(x))*18;
// height of the open land (without buildings)
export function land(x,z){
  if(z>-52)return S(420,1500,Math.hypot(x,z-150))*3;
  const n=bankN(x),s=bankS(x),down=S(s+34,s-4,z),up=S(n+10,n-40,z);const inner=Math.abs(x)<156&&z>-60?0:down;
  return -16.5*inner*(1-up)+up*-1+Math.sin(x*.02+z*.03)*.5*up}
const inPath=(x,z)=>{const ax=Math.abs(x);return ax<10.5||ax>146||Math.abs(z-207)<9.5||z<66||z>350||Math.abs(ax-78)<3||Math.abs(z-136)<3||Math.abs(z-279)<3};

export function buildLand(tx,mats,tier){
  const g=new T.Group(),geo=new Geo(),r=rng(42);
  // ground sheet, finer near the middle
  {const n=tier?200:120,p=[],u=[],c=[],q=[];const f=t=>Math.sign(t)*(Math.abs(t)**1.9)*3400+t*200;
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=f(i/n*2-1),z=f(j/n*2-1)-40,y=land(x,z)-(Math.abs(x)<153&&z>-57&&z<392?.35:.02);p.push(x,y,z);u.push(x,-z);
      const wet=S(-9,-15,y),k=1-wet*.45,v=.86+.24*Math.sin(x*.011+Math.sin(z*.008)*2)*Math.sin(z*.013);c.push(k*v,k*v*(1-wet*.04),k*v*(1-wet*.12));if(i&&j){const e=j*(n+1)+i;q.push(e-n-2,e-1,e,e-n-2,e,e-n-1)}}
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(q);b.computeVertexNormals();const m=new T.Mesh(b,mats.soil);m.receiveShadow=true;g.add(m)}
  // garden: lawns, paths, pools
  geo.box('grass',0,-.3,204,306,.6,296);
  const slab=(m,x,z,w,l,h=.12)=>geo.box(m,x,h/2-.05,z,w,h+.1,l);
  for(const s of[-1,1]){slab('paving',s*7.4,132.5,6.2,133);slab('paving',s*7.4,281,6.2,134);slab('pale',s*3.75,132,1,132,.34);slab('pale',s*3.75,281.5,1,133,.34);
    for(const z of[200.3,213.7])slab('paving',s*80,z,139,5.2,.125);for(const z of[203.5,210.5])slab('pale',s*79.5,z,137,.9,.34);
    slab('paving',s*149,204,6,294);slab('paving',s*78,132,4.4,136);slab('paving',s*78,281,4.4,134);for(const z of[136,279])slab('paving',s*79,z,136,4.4,.13);
    // star beds beside the pool
    for(const[z0,z1]of[[70,194],[220,346]])for(let z=z0;z<z1;z+=6.2)geo.box('hedge',s*11.4,.12,z+3,.5,.36,5.2)}
  slab('paving',0,62,306,8,.14);slab('paving',0,353,306,8,.14);
  // raised marble pool in the centre
  geo.box('marble',0,.7,207,30,1.5,30,{low:.75});geo.box('marble',0,1.48,207,18,.5,.8);for(const s of[-1,1]){geo.box('marble',0,1.62,207+s*8.6,18,.5,.9);geo.box('marble',s*8.6,1.62,207,.9,.5,18);geo.box('marble',s*16.4,.45,207,3,.9,5);geo.box('marble',0,.45,207+s*16.4,5,.9,3)}
  // walls with small towers
  for(const s of[-1,1]){geo.box('red',s*154.5,3.2,214,3,7.4,314,{low:.8});for(let z=62;z<370;z+=2.2)geo.box('red',s*154.5,7.4,z,.7,1.1,1.3,{tz:.55});for(let z=74;z<366;z+=9)geo.frame('white',{o:[s*153,z],a:-s*90},-3.7,3.7,1.1,5.9,.2,.06,true);
    geo.box('red',s*88,3.2,371,134,7.4,3,{low:.8});for(let x=22;x<154;x+=2.2)geo.box('red',s*x,7.4,371,1.3,1.1,.7,{tx:.55});for(let x=32;x<150;x+=9)geo.frame('white',{o:[s*x,369.5],a:180},-3.7,3.7,1.1,5.9,.2,.06,true);
    geo.turn('red',s*154,371,[[6.4,0,.8],[6,9.6],[6.8,10]],8);kiosk(geo,'red','marble',s*154,371,10,5,12);
    geo.box('red',s*157,6,207,16,12.4,26,{low:.8});geo.frame('white',{o:[s*149,207],a:-s*90},-11,11,.6,11.6,.35,.08);kiosk(geo,'red','marble',s*157,207,12.2,5,12)}
  // forecourt outside the gate
  slab('paving',0,455,250,132,.1);for(const s of[-1,1]){geo.box('red',s*126,3,455,10,6.4,132,{low:.8});for(let z=394;z<518;z+=6){const F={o:[s*121,z+3],a:-s*90};geo.frame('white',F,-2.8,2.8,.2,5.7,.18,.06);geo.rect('dark',F,-2.1,2.1,.1,4.8,.03,{ao:.8})}}
  // lanterns along the paths, lit in the evening
  const lamp=(x,z,y=.1)=>{geo.turn('dark',x,z,[[.2,y],[.16,y+.2],[.05,y+.35],[.045,y+2.3],[.16,y+2.4],[.17,y+2.45]],8);geo.turn('lantern',x,z,[[.13,y+2.45],[.2,y+2.62],[.17,y+2.9],[.08,y+3]],8);geo.turn('dark',x,z,[[.21,y+2.98],[.1,y+3.15],[.01,y+3.35]],8)};
  for(const s of[-1,1]){for(let z=76;z<350;z+=17)if(Math.abs(z-207)>14)lamp(s*10.1,z);for(let x=24;x<146;x+=20)for(const z of[197,217])lamp(s*x,z);for(let z=396;z<520;z+=20)lamp(s*22,z,.05);for(let x=60;x<146;x+=22)lamp(s*x,62.5,.15);for(let i=0;i<5;i++)lamp(s*(50+i*18),-50,1.28);lamp(s*25,360,.4);lamp(s*14,-46,7);lamp(s*14,46,7);lamp(s*34,46,7);lamp(s*34,-46,7)}
  geo.mesh(mats,g);

  /* water */
  const flat=l=>{const s=l.map(([x0,x1,z0,z1])=>{const b=new T.PlaneGeometry(x1-x0,z1-z0,1,1);b.translate((x0+x1)/2,-(z0+z1)/2,0);return b});const p=[],n=[],u=[],q=[];for(const b of s){const o=p.length/3;p.push(...b.attributes.position.array);n.push(...b.attributes.normal.array);u.push(...b.attributes.uv.array);q.push(...[...b.index.array].map(i=>i+o))}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(n,3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setIndex(q);return b};
  const pools=flat([[-3.3,3.3,67,191.6],[-3.3,3.3,222.4,347],[-148,-15.4,204,210],[15.4,148,204,210]]),river=flat([[-2600,2600,-330,-50]]);

  /* trees and plants */
  const cards=(n,place,w,h)=>{const p=[],nn=[],u=[],q=[],c=[];for(let i=0;i<n;i++){const{x,y,z,nx,ny,nz,s=1,shade=1}=place(i),a=r()*6.283,t=(r()-.5)*1.3,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t),b=p.length/3;
      for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=e*w*s/2,Y=f*h*s/2;p.push(x+X*ca+Y*st*sa,y+Y*ct,z-X*sa+Y*st*ca);nn.push(nx,ny,nz);u.push((e+1)/2,(f+1)/2);c.push(shade,shade,shade)}q.push(b,b+1,b+2,b,b+2,b+3)}
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(nn,3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(q);return b};
  const ball=(cy,rx,ry)=>()=>{const a=r()*6.283,e=Math.asin(r()*1.75-.75),k=.62+.38*Math.cbrt(r()),nx=Math.cos(e)*Math.sin(a),ny=Math.sin(e),nz=Math.cos(e)*Math.cos(a);const lump=1+.16*Math.sin(a*3+1)+.12*Math.sin(e*5);return{x:nx*rx*k*lump,y:cy+ny*ry*k,z:nz*rx*k*lump,nx:nx*.8,ny:ny*.7+.45,nz:nz*.8,s:.8+r()*.5,shade:.5+.5*k*(.62+.38*(ny+1)/2)*1.12}};
  const lobes=(n)=>{const b=[[0,8.2,0,2.9,2.4]];for(let i=0;i<6;i++){const a=i*1.05+r()*.5,d=2.3+r()*1.1;b.push([Math.sin(a)*d,6+r()*1.7,Math.cos(a)*d,2+r()*.7,1.6+r()*.5])}return i=>{const[X,Y,Z,rx,ry]=b[i%b.length],o=ball(0,rx,ry)();o.nx=(o.x+X)/4.6;o.nz=(o.z+Z)/4.6;o.ny=(o.y+Y-6)/3.4+.35;const l=Math.hypot(o.nx,o.ny,o.nz)||1;o.nx/=l;o.ny/=l;o.nz/=l;o.shade*=.72+.4*clamp01((o.y+Y-4)/6);o.x+=X;o.y+=Y;o.z+=Z;return o}},clamp01=v=>Math.min(1,Math.max(0,v));
  const cone=(h,w)=>()=>{const t=r()**1.25,a=r()*6.283,k=w*Math.sin(Math.min(1,(t+.06)*4)*1.57)*(1-t)**.72;return{x:Math.sin(a)*k*.82,y:.5+t*h,z:Math.cos(a)*k*.82,nx:Math.sin(a),ny:.35,nz:Math.cos(a),s:.55+.75*(1-t),shade:.66+.4*t}};
  const trunk=(h,w)=>{const t=new Geo();t.turn('bark',0,0,[[w*1.6,-.4],[w,.5],[w*.8,h*.6],[w*.5,h]],7);for(let i=0;i<4;i++){const a=i*1.6+.4;t.bar('bark',[0,h*.6,0],[Math.sin(a)*h*.45,h*1.15,Math.cos(a)*h*.45],w*.8)}const o=t.parts.bark,b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(o.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));b.setAttribute('color',new T.Float32BufferAttribute(o.c,3));b.setIndex(o.i);return b};
  const plant=(all,parts,cast=true,kind='near')=>{const size=kind==='far'?520:110,groups={};for(const t of all)(groups[Math.floor((t.x+55)/size)+','+Math.floor(t.z/size)]??=[]).push(t);for(const list of Object.values(groups))plantOne(list,parts,cast,kind)};
  const plantOne=(list,parts,cast,kind)=>{const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),K=new T.Color();for(const[b,m,tint]of parts){const im=new T.InstancedMesh(b,m,list.length);list.forEach((t,i)=>{Q.setFromAxisAngle(Y,t.a);M.compose(new T.Vector3(t.x,t.y,t.z),Q,new T.Vector3(t.s*(t.w??1),t.s,t.s*(t.w??1)));im.setMatrixAt(i,M);if(tint)im.setColorAt(i,K.setHSL(.24+(t.h-.5)*.07,.16+t.h*.12,.8+t.h*.14))});im.castShadow=cast;im.receiveShadow=true;im.computeBoundingSphere();im.userData.kind=kind;g.add(im)}};
  const T1=(x,z,s,y)=>({x,z,y:y??land(x,z),s,a:r()*6.283,h:r(),w:.85+r()*.4});
  const cyp=[],big=[],far=[],bushes=[],beds=[],palms=[];
  for(const s of[-1,1]){for(const[z0,z1]of[[72,192],[224,346]])for(let z=z0;z<z1;z+=7.4){cyp.push({...T1(s*13.4,z,.82+r()*.16,.1),w:.9});if(tier||z%2<1)beds.push(T1(s*11.4,z+3.6,.8,.2),T1(s*11.4,z+1.4,.75,.2),T1(s*11.4,z+5.4,.75,.2))}
    for(let i=0;i<(tier?150:80);i++){const x=22+r()*122,z=72+r()*276;if(inPath(x,z)||x<24)continue;const o=T1(s*x,z,.62+r()*.62,0);if(big.every(b=>Math.hypot(b.x-o.x,b.z-o.z)>9.5))big.push(o)}
    for(let i=0;i<(tier?240:110);i++){const x=18+r()*126,z=70+r()*280;if(!inPath(x,z))bushes.push(T1(s*x,z,.6+r()*.7,0))}
    for(const z of[128,144,271,287])for(let x=24;x<140;x+=9)if(Math.abs(x-78)>5)beds.push(T1(s*x,z,1,0),T1(s*(x+2),z,.9,0))}
  const place=(n,box,min,max,list,ok=()=>true)=>{for(let i=0,k=0;i<n&&k<n*9;k++){const x=box[0]+r()*(box[1]-box[0]),z=box[2]+r()*(box[3]-box[2]),y=land(x,z);if(y<-4||!ok(x,z))continue;list.push(T1(x,z,min+r()*(max-min),y));i++}};
  const D=tier?1:.5;place(420*D,[-560,-170,-60,390],.8,1.5,far,(x,z)=>x<-172);place(420*D,[172,560,-60,390],.8,1.5,far);place(300*D,[-520,520,-640,-285],.8,1.5,far,(x,z)=>Math.abs(x)>150||z<-470);
  for(let x=-140;x<=140;x+=14)for(let z=-460;z<=-300;z+=14)if(Math.abs(x)>12&&r()>.25)far.push(T1(x+r()*3,z+r()*3,.6+r()*.3));
  place(1300*D,[-1900,1900,-1700,1900],1,1.9,far,(x,z)=>Math.abs(x)>560||z<-640||z>1300);place(46,[-300,300,390,900],.9,1.3,palms,(x,z)=>Math.abs(x)>18);for(const s of[-1,1])for(let z=392;z<520;z+=16)palms.push(T1(s*16,z,1,0));for(const s of[-1,1])for(let x=30;x<120;x+=22)for(const z of[410,436,474,500])big.push(T1(s*x,z,.8+r()*.3,0));
  const N=[.45,.62,1][tier],G=1/Math.sqrt(N)*.96;
  plant(cyp,[[cards(150*N|0,cone(8.6,1.12),1.5*G,1.9*G),mats.needle,1],[trunk(2,.14),mats.bark]]);for(const k of[0,1,2])plant(big.filter((_,i)=>i%3===k),[[cards(240*N|0,lobes(),2.1*G,2.1*G),mats.leaf,1],[trunk(5.2,.3),mats.bark]]);
  plant(far,[[cards(56*N|0,ball(7,4.6,4),4.2*G,4.2*G),mats.leaf,1]],true,'far');plant(bushes,[[cards(30,ball(.55,.75,.6),.95,.95),mats.leaf,1]]);plant(beds,[[cards(9,()=>({x:(r()-.5)*1.1,y:.36,z:(r()-.5)*1.1,nx:0,ny:1,nz:0}),.95,.75),mats.bloom]],false);
  {const p=[],nn=[],u=[],q=[],c=[];for(let i=0;i<18;i++){const a=i*2.4,up=.6-i*.075;let L=[];for(let k=0;k<=5;k++){const t=k/5,d=t*4.1;L.push([Math.sin(a)*d,9.4+up*d-t*t*3.1,Math.cos(a)*d])}const w=[Math.cos(a)*.95,0,-Math.sin(a)*.95];for(let k=0;k<=5;k++)for(const e of[-1,1]){p.push(L[k][0]+w[0]*e,L[k][1]-.22,L[k][2]+w[2]*e);nn.push(Math.sin(a)*.3,1,Math.cos(a)*.3);u.push(k/5,(e+1)/2);c.push(1,1,1);if(k&&e>0){const b=p.length/3-1;q.push(b-3,b-1,b,b-3,b,b-2)}}}
   const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(nn,3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(q);const t=new Geo();t.turn('bark',0,0,[[.34,-.3],[.24,1],[.2,9.5]],8);const o=t.parts.bark,k=new T.BufferGeometry();k.setAttribute('position',new T.Float32BufferAttribute(o.p,3));k.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));k.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));k.setAttribute('color',new T.Float32BufferAttribute(o.c,3));k.setIndex(o.i);plant(palms,[[b,mats.palm],[k,mats.bark]],true,'far')}

  /* town: flat-roofed houses along lanes */
  const houses=[],roofs=[];const add=(x,z,w,l,h,a)=>houses.push({x,z,w,l,h,a,y:land(x,z)});
  for(let i=-26;i<26;i++)for(let j=0;j<(tier?34:22);j++){const x=i*21+(r()-.5)*5+(j%2)*7,z=536+j*20+(r()-.5)*5;if(Math.abs(x)<13||r()<.14||(i%7===0))continue;add(x,z,11+r()*8,10+r()*7,6.4*(1+(r()*2.4|0)*.5),(r()-.5)*.12)}
  for(const s of[-1,1])for(let i=0;i<(tier?150:80);i++){const x=s*(620+r()*900),z=-40+r()*1100;add(x,z,12+r()*12,10+r()*10,3.2*(1+(r()*4|0)),r())}
  for(let i=0;i<(tier?90:50);i++){const x=(r()-.5)*2400,z=-760-r()*800;add(x,z,10+r()*12,10+r()*10,3.2*(1+(r()*3|0)),r())}
  {const b=new Geo();b.box('plaster',0,.5,0,1,1,1);b.box('pale',0,1.03,0,1.04,.06,1.04);const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),K=new T.Color(),cols=['#f1e4cf','#e8c9a4','#d9a98a','#c9d8dc','#f3efe6','#e6b8a6','#d7cfa8','#bcd0c0'];
   for(const[k,o]of Object.entries(b.parts)){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));q.setAttribute('color',new T.Float32BufferAttribute(o.c,3));q.setIndex(o.i);const im=new T.InstancedMesh(q,mats[k==='plaster'?'house':'roof'],houses.length);houses.forEach((h,i)=>{Q.setFromAxisAngle(Y,h.a);M.compose(new T.Vector3(h.x,h.y-.3,h.z),Q,new T.Vector3(h.w,h.h+.3,h.l));im.setMatrixAt(i,M);im.setColorAt(i,K.set(cols[(i*7)%cols.length]))});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();im.userData.kind='far';g.add(im)}
   const wt=new Geo();wt.turn('dark',0,0,[[.7,0],[.75,.1],[.72,1.2],[.3,1.5],[.02,1.52]],12);const o=wt.parts.dark,q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));q.setAttribute('color',new T.Float32BufferAttribute(o.c,3));q.setIndex(o.i);const im=new T.InstancedMesh(q,mats.tank,houses.length);houses.forEach((h,i)=>im.setMatrixAt(i,M.makeTranslation(h.x+h.w*.25,h.y+h.h,h.z-h.l*.2)));im.userData.kind='far';g.add(im)}
  return{group:g,pools,river,trees:[...big,...cyp.map(c=>({...c,cyp:1}))],houses,inPath}}
