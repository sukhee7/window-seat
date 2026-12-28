// Ground made from a height rule, drawn with four blended surfaces: grass, forest, rock and sand. Vehicles use exactly the heights that are drawn
import * as T from 'three';
import{noise}from'./textures.js';
export function readHeights({n,s,h}){const b=atob(h),a=new Int16Array(n*n);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i*2)|b.charCodeAt(i*2+1)<<8;const R=(n-1)*s/2,at=(i,j)=>a[Math.min(n-1,Math.max(0,j))*n+Math.min(n-1,Math.max(0,i))]/10;
  const cub=(p,q,r,t,u)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-t+u*(3*(q-r)+t-p)));
  return(x,z)=>{const u=(x+R)/s,v=(z+R)/s,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,row=k=>cub(at(i-1,k),at(i,k),at(i+1,k),at(i+2,k),f);return cub(row(j-1),row(j),row(j+1),row(j+2),g)}}
const N=256,n1=noise(N,4,5,91),n2=noise(N,8,5,17);
export const fuzz=(x,z,s,k=0)=>{const a=k?n2:n1,u=((x/s%1)+1)%1*N,v=((z/s%1)+1)%1*N,i=u|0,j=v|0,f=u-i,g=v-j,i1=(i+1)%N,j1=(j+1)%N;return(a[j*N+i]*(1-f)+a[j*N+i1]*f)*(1-g)+(a[j1*N+i]*(1-f)+a[j1*N+i1]*f)*g-.5};
// f(x,z) height; paint(x,z,y,slope) -> [grass, forest, rock, sand] weights, or 5th value = brightness
export function makeGround({f,paint,inner,step,reach,cx=0,cz=0,grow=1.09},mat,group){
  const ax=(()=>{const a=[];for(let v=0;v<=inner+.01;v+=step)a.push(v);let d=step;while(a.at(-1)<reach){d*=grow;a.push(a.at(-1)+d)}return[...a.slice(1).reverse().map(v=>-v),...a]})(),n=ax.length,mid=(n-1)/2,m=Math.round(inner/step),H=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=f(ax[i]+cx,ax[j]+cz);
  const find=v=>{const k=Math.abs(v);if(k<inner)return Math.floor(v/step)+mid;let lo=0,hi=n-2;while(lo<hi){const c=lo+hi+1>>1;if(ax[c]<=v)lo=c;else hi=c-1}return lo};
  const height=(x,z)=>{x-=cx;z-=cz;const i=Math.min(n-2,Math.max(0,find(x))),j=Math.min(n-2,Math.max(0,find(z))),u=Math.min(1,Math.max(0,(x-ax[i])/(ax[i+1]-ax[i]))),v=Math.min(1,Math.max(0,(z-ax[j])/(ax[j+1]-ax[j]))),a=H[j*n+i],d=H[(j+1)*n+i+1];return v>u?a+(H[(j+1)*n+i]-a)*v+(d-H[(j+1)*n+i])*u:a+(H[j*n+i+1]-a)*u+(d-H[j*n+i+1])*v};
  const p=new Float32Array(n*n*3),no=new Float32Array(n*n*3),sp=new Float32Array(n*n*4),c=new Float32Array(n*n*3),u=new Float32Array(n*n*2);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,x=ax[i]+cx,z=ax[j]+cz,i0=Math.max(0,i-1),i1=Math.min(n-1,i+1),j0=Math.max(0,j-1),j1=Math.min(n-1,j+1),dx=(H[j*n+i1]-H[j*n+i0])/(ax[i1]-ax[i0]),dz=(H[j1*n+i]-H[j0*n+i])/(ax[j1]-ax[j0]),l=Math.hypot(dx,dz,1);
    p.set([x,H[k],z],k*3);no.set([-dx/l,1/l,-dz/l],k*3);u.set([x,-z],k*2);const w=paint(x,z,H[k],Math.hypot(dx,dz)),t=w[0]+w[1]+w[2]+w[3]||1,b=w[4]??1;sp.set([w[0]/t,w[1]/t,w[2]/t,w[3]/t],k*4);c.set([b,b,b],k*3)}
  const A={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(no,3),splat:new T.BufferAttribute(sp,4),color:new T.BufferAttribute(c,3),uv:new T.BufferAttribute(u,2)},tile=Math.ceil((n-1)/6);
  for(let a=0;a<n-1;a+=tile)for(let b=0;b<n-1;b+=tile){const q=[],box=new T.Box3(),v=new T.Vector3();for(let j=a+1;j<=Math.min(n-1,a+tile);j++)for(let i=b+1;i<=Math.min(n-1,b+tile);i++){const e=j*n+i;q.push(e-n-1,e-1,e,e-n-1,e,e-n);box.expandByPoint(v.fromArray(p,e*3));box.expandByPoint(v.fromArray(p,(e-n-1)*3))}
    const g=new T.BufferGeometry();for(const[k,o]of Object.entries(A))g.setAttribute(k,o);g.setIndex(q);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());const me=new T.Mesh(g,mat);me.receiveShadow=me.castShadow=true;me.userData.kind='ground';group.add(me)}
  return height}
// tint: {grass,forest,rock,sand} colours multiply the drawn surfaces. bands: layered rock like Petra
export function groundMat(tx,{grass='#ffffff',forest='#ffffff',rock='#ffffff',sand='#ffffff',bands=0,scale=1,soft=0,lift=1}={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,envMapIntensity:.8});const U={tG:{value:tx.grass.map},tF:{value:tx.forest.map},tR:{value:tx.rock.map},tS:{value:tx.soil.map},cG:{value:new T.Color(grass)},cF:{value:new T.Color(forest)},cR:{value:new T.Color(rock)},cS:{value:new T.Color(sand).multiplyScalar(lift)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec4 splat;varying vec4 vS;varying vec3 vP,vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=splat;vP=position;vN=normal;');
    s.fragmentShader='uniform sampler2D tG,tF,tR,tS;uniform vec3 cG,cF,cR,cS;varying vec4 vS;varying vec3 vP,vN;float gBump;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 q=vP*${(1/scale).toFixed(3)};vec2 u=vec2(q.x,-q.z);vec3 a=abs(vN);a=pow(a,vec3(4.));a/=a.x+a.y+a.z;vec3 g=texture2D(tG,u/7.).rgb;g=mix(g,texture2D(tG,u/61.).rgb,.4)*cG;vec3 f=texture2D(tF,u/38.).rgb*mix(.7,1.25,texture2D(tF,u/171.).g*1.6)*cF;
      vec3 r=texture2D(tR,q.zy/17.).rgb*a.x+texture2D(tR,u/17.).rgb*a.y+texture2D(tR,q.xy/17.).rgb*a.z;r*=.55+.9*(texture2D(tR,q.zy/83.).r*a.x+texture2D(tR,u/83.).r*a.y+texture2D(tR,q.xy/83.).r*a.z);
      ${soft?`r=mix(vec3(${bands?'.72':'.5'}),r,${(1-soft).toFixed(2)});`:''}
      ${bands?`float w=q.y*.16+texture2D(tR,(u+q.y)/140.).r*${soft>.6?2:4}.+texture2D(tR,(q.xy+q.zy)/43.).r*${soft>.6?.4:.9};vec3 b=mix(vec3(.88,.52,.38),vec3(.97,.7,.53),.5+.5*sin(w*3.1));b=mix(b,vec3(.72,.33,.28),smoothstep(.55,1.,sin(w*1.7+1.))*.75);b=mix(b,vec3(.95,.83,.68),smoothstep(.7,1.,sin(w*2.3+4.))*.7);r=r*b*1.35;`:''}
      r*=cR;vec3 d=texture2D(tS,u/24.).rgb;d=mix(d,texture2D(tS,u/5.).rgb,.45)*cS;vec4 w4=vS;w4*=.35+vec4(g.g,f.g*1.2,r.r,d.r);w4=pow(w4,vec4(1.8));w4/=w4.x+w4.y+w4.z+w4.w;diffuseColor.rgb*=g*w4.x+f*w4.y+r*w4.z+d*w4.w;gBump=dot(texture2D(tF,u/38.).rgb,vec3(.33))*w4.y*3.5+dot(r,vec3(.33))*w4.z*${(1.6*(1-soft)*(bands?.8:1)).toFixed(2)}+(g.g*w4.x+d.r*w4.w)*.12;}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float fade=1./(1.+length(vViewPosition)*.0016);vec2 h=vec2(dFdx(gBump),dFdy(gBump))*fade;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(h.x*r1+h.y*r2);normal=normalize(abs(det)*normal-clamp(gr,-abs(det)*1.4,abs(det)*1.4));}`)};
  return m}
