// Plants and houses shared by every world. Everything is grouped into tiles so the parts behind you are not drawn
import * as T from 'three';
import{Geo}from'./geo.js';
import{rng}from'./textures.js';
export const toGeo=o=>{const b=new T.BufferGeometry();for(const[k,a,n]of[['position','p',3],['normal','n',3],['uv','u',2],['color','c',3]])b.setAttribute(k,new T.Float32BufferAttribute(o[a],n));b.setIndex(o.i);return b};
const c01=v=>Math.min(1,Math.max(0,v));
export function makeFlora({group,mats,tier,ground,seed=42}){
  const r=rng(seed),N=[.45,.62,1][tier],G=1/Math.sqrt(N)*.96,F={r};
  const cards=(n,place,w,h)=>{const o={p:[],n:[],u:[],c:[],i:[]};for(let i=0;i<n;i++){const{x,y,z,nx,ny,nz,s=1,shade=1}=place(i),a=r()*6.283,t=(r()-.5)*1.3,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t),b=o.p.length/3;
      for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=e*w*s/2,Y=f*h*s/2;o.p.push(x+X*ca+Y*st*sa,y+Y*ct,z-X*sa+Y*st*ca);o.n.push(nx,ny,nz);o.u.push((e+1)/2,(f+1)/2);o.c.push(shade,shade,shade)}o.i.push(b,b+1,b+2,b,b+2,b+3)}return toGeo(o)};
  const ball=(cy,rx,ry)=>()=>{const a=r()*6.283,e=Math.asin(r()*1.75-.75),k=.62+.38*Math.cbrt(r()),nx=Math.cos(e)*Math.sin(a),ny=Math.sin(e),nz=Math.cos(e)*Math.cos(a);const lump=1+.16*Math.sin(a*3+1)+.12*Math.sin(e*5);return{x:nx*rx*k*lump,y:cy+ny*ry*k,z:nz*rx*k*lump,nx:nx*.8,ny:ny*.7+.45,nz:nz*.8,s:.8+r()*.5,shade:.5+.5*k*(.62+.38*(ny+1)/2)*1.12}};
  const clump=(b,cy,wide,tall)=>i=>{const[X,Y,Z,rx,ry]=b[i%b.length],o=ball(0,rx,ry)();o.nx=(o.x+X)/wide;o.nz=(o.z+Z)/wide;o.ny=(o.y+Y-cy)/tall+.35;const l=Math.hypot(o.nx,o.ny,o.nz)||1;o.nx/=l;o.ny/=l;o.nz/=l;o.shade*=.72+.4*c01((o.y+Y-cy+2)/6);o.x+=X;o.y+=Y;o.z+=Z;return o};
  const lobes=()=>{const b=[[0,8.2,0,2.9,2.4]];for(let i=0;i<6;i++){const a=i*1.05+r()*.5,d=2.3+r()*1.1;b.push([Math.sin(a)*d,6+r()*1.7,Math.cos(a)*d,2+r()*.7,1.6+r()*.5])}return clump(b,6,4.6,3.4)};
  const cone=(h,w,lean=.72)=>()=>{const t=r()**1.25,a=r()*6.283,k=w*Math.sin(Math.min(1,(t+.06)*4)*1.57)*(1-t)**lean;return{x:Math.sin(a)*k*.82,y:.5+t*h,z:Math.cos(a)*k*.82,nx:Math.sin(a),ny:.35,nz:Math.cos(a),s:.55+.75*(1-t),shade:.66+.4*t}};
  const trunk=(h,w,arms=4,top=1.15)=>{const t=new Geo();t.turn('bark',0,0,[[w*1.6,-.8],[w,.5],[w*.8,h*.6],[w*.5,h]],7);for(let i=0;i<arms;i++){const a=i*6.3/arms+.4;t.bar('bark',[0,h*.6,0],[Math.sin(a)*h*.45,h*top,Math.cos(a)*h*.45],w*.8)}return toGeo(t.parts.bark)};
  const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),K=new T.Color();
  const tiles=(all,size)=>{const g={};for(const t of all)(g[Math.floor((t.x+55)/size)+','+Math.floor(t.z/size)]??=[]).push(t);return Object.values(g)};
  F.plant=(all,parts,{cast=true,kind='near',hue=0}={})=>{for(const list of tiles(all,kind==='far'?520:110))for(const[b,m,tint]of parts){const im=new T.InstancedMesh(b,m,list.length);
      list.forEach((t,i)=>{Q.setFromAxisAngle(Y,t.a);M.compose(new T.Vector3(t.x,t.y,t.z),Q,new T.Vector3(t.s*(t.w??1),t.s,t.s*(t.w??1)));im.setMatrixAt(i,M);if(tint)im.setColorAt(i,K.setHSL(.24+hue+(t.h-.5)*.07,.16+t.h*.12,.8+t.h*.14))});im.castShadow=cast;im.receiveShadow=true;im.computeBoundingSphere();im.userData.kind=kind;group.add(im)}};
  F.at=(x,z,s=1,y)=>({x,z,y:y??ground(x,z),s,a:r()*6.283,h:r(),w:.85+r()*.4});
  F.scatter=(n,[x0,x1,z0,z1],min,max,list,ok=()=>true,low=-4)=>{for(let i=0,k=0;i<n&&k<n*9;k++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0),y=ground(x,z);if(y<low||!ok(x,z,y))continue;list.push(F.at(x,z,min+r()*(max-min),y));i++}return list};
  F.cypress=l=>F.plant(l,[[cards(150*N|0,cone(8.6,1.12),1.5*G,1.9*G),mats.needle,1],[trunk(2,.14),mats.bark]]);
  F.tree=(l,o)=>{for(const k of[0,1,2])F.plant(l.filter((_,i)=>i%3===k),[[cards(240*N|0,lobes(),2.1*G,2.1*G),mats.leaf,1],[trunk(5.2,.3),mats.bark]],o)};
  F.far=(l,o={})=>F.plant(l,[[cards(56*N|0,ball(7,4.6,4),4.2*G,4.2*G),mats.leaf,1]],{kind:'far',...o});
  F.wood=(l,o={})=>F.plant(l,[[cards(30*N+6|0,ball(5.4,3.7,4.4),4.4*G,4.4*G),mats.leaf,1]],{kind:'far',...o});// thick forest: few, big leaf cards
  F.bush=(l,o)=>F.plant(l,[[cards(30,ball(.55,.75,.6),.95,.95),mats.leaf,1]],o);
  F.bed=l=>F.plant(l,[[cards(9,()=>({x:(r()-.5)*1.1,y:.36,z:(r()-.5)*1.1,nx:0,ny:1,nz:0}),.95,.75),mats.bloom]],{cast:false});
  F.fir=(l,o={})=>F.plant(l,[[cards(110*N|0,cone(10.5,2.5,.95),2.3*G,2*G),mats.needle,1],[trunk(4,.2,0),mats.bark]],{hue:.05,...o});
  // umbrella pine: tall bare trunk, wide flat crown. The tree of Rome
  F.pine=(l,o={})=>{const b=[[0,12.6,0,3.4,1.3]];for(let i=0;i<7;i++){const a=i*.9;b.push([Math.sin(a)*3.6,11.6+r()*.7,Math.cos(a)*3.6,2.3,1.1])}F.plant(l,[[cards(230*N|0,clump(b,11,6,2.4),1.9*G,1.5*G),mats.needle,1],[trunk(9.4,.34,6,1.22),mats.bark]],{hue:.02,...o})};
  const fronds=(n,len,y0,drop,w)=>{const o={p:[],n:[],u:[],c:[],i:[]};for(let i=0;i<n;i++){const a=i*2.4,up=.6-i*1.35/n;const L=[];for(let k=0;k<=5;k++){const t=k/5,d=t*len;L.push([Math.sin(a)*d,y0+up*d-t*t*drop,Math.cos(a)*d])}const v=[Math.cos(a)*w,0,-Math.sin(a)*w];
      for(let k=0;k<=5;k++)for(const e of[-1,1]){o.p.push(L[k][0]+v[0]*e,L[k][1]-.22,L[k][2]+v[2]*e);o.n.push(Math.sin(a)*.3,1,Math.cos(a)*.3);o.u.push(k/5,(e+1)/2);o.c.push(1,1,1);if(k&&e>0){const b=o.p.length/3-1;o.i.push(b-3,b-1,b,b-3,b,b-2)}}}return toGeo(o)};
  F.palm=(l,o={})=>{const t=new Geo();t.turn('bark',0,0,[[.34,-.6],[.24,1],[.2,9.5]],8);F.plant(l,[[fronds(18,4.1,9.4,3.1,.95),mats.palm],[toGeo(t.parts.bark),mats.bark]],{kind:'far',...o})};
  F.agave=(l,o={})=>F.plant(l,[[fronds(9,1.1,.15,.35,.16),mats.palm]],o);
  // houses. style: flat (roof terraces), tile (sloping clay roofs), tower (city blocks)
  F.houses=(list,{style='flat',cols=['#f1e4cf','#e8c9a4','#d9a98a','#c9d8dc','#f3efe6','#e6b8a6','#d7cfa8','#bcd0c0'],tank=style==='flat',size=700}={})=>{const b=new Geo();b.box('plaster',0,.5,0,1,1,1);if(style==='tile'){const e=.56,q=(m,...a)=>b.quad(m,...a);q('roofs',[-e,1,e],[e,1,e],[.2,1.24,0],[-.2,1.24,0]);q('roofs',[e,1,-e],[-e,1,-e],[-.2,1.24,0],[.2,1.24,0]);q('roofs',[e,1,e],[e,1,-e],[.2,1.24,0],[.2,1.24,0]);q('roofs',[-e,1,-e],[-e,1,e],[-.2,1.24,0],[-.2,1.24,0]);q('roofs',[-e,1,-e],[e,1,-e],[e,1,e],[-e,1,e])}else b.box('pale',0,1.012,0,1.03,.024,1.03);
    for(const part of tiles(list,size)){for(const[k,o]of Object.entries(b.parts)){const im=new T.InstancedMesh(toGeo(o),mats[k==='plaster'?(style==='tower'?'tower':'house'):k==='roofs'?'tile':'roof'],part.length);part.forEach((h,i)=>{Q.setFromAxisAngle(Y,h.a||0);M.compose(new T.Vector3(h.x,h.y-(h.base??.3),h.z),Q,new T.Vector3(h.w,h.h+(h.base??.3),h.l));im.setMatrixAt(i,M);if(k!=='roofs')im.setColorAt(i,K.set(cols[(i*7+h.w*10|0)%cols.length]))});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();im.userData.kind='far';group.add(im)}
      if(tank){const wt=new Geo();wt.turn('dark',0,0,[[.7,0],[.75,.1],[.72,1.2],[.3,1.5],[.02,1.52]],8);const im=new T.InstancedMesh(toGeo(wt.parts.dark),mats.tank,part.length);part.forEach((h,i)=>im.setMatrixAt(i,M.makeTranslation(h.x+h.w*.25,h.y+h.h,h.z-h.l*.2)));im.computeBoundingSphere();im.userData.kind='far';group.add(im)}}};
  return F}
