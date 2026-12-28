// Christ the Redeemer above Rio de Janeiro, Brazil. Hills, bay and sea are real measured heights. Heights here are metres above the sea. +x east, +z south; the statue looks east
import{Geo,rad}from'../geo.js';
import{makeGround,groundMat,readHeights,fuzz}from'../ground.js';
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},B=704;let H=null,raw=null;
const LOAF=[5650,-250,396,250],URCA=[5000,-60,224,300];// Sugarloaf and its little neighbour
// a gentle road worked out from the real slopes, from the statue down to the lagoon
const R0=[[-40,20],[0,-60],[40,-60],[80,-20],[80,20],[40,100],[-40,140],[-80,140],[-160,100],[-200,60],[-240,-20],[-280,-100],[-320,-180],[-360,-260],[-400,-300],[-480,-340],[-560,-380],[-600,-380],[-640,-340],[-680,-300],[-720,-260],[-800,-220],[-880,-180],[-960,-140],[-1040,-100],[-1080,-60],[-1120,20],[-1080,100],[-1000,60],[-920,60],[-840,60],[-800,100],[-800,140],[-840,220],[-880,300],[-920,380],[-960,460],[-960,540],[-960,620],[-960,700],[-960,740],[-920,820],[-880,900],[-840,980],[-800,1060],[-720,1140],[-640,1220],[-600,1300],[-560,1380],[-520,1460],[-480,1540],[-400,1620],[-320,1700],[-240,1780],[-160,1860],[-80,1940],[0,2020],[80,2100],[120,2140]];
const RD=(()=>{const o=[[-22,6]],n=R0.length,at=i=>R0[Math.min(n-1,Math.max(0,i))],c=(p,q,r,t,u)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-t+u*(3*(q-r)+t-p)));for(let i=0;i<n-1;i++){const m=Math.round(Math.hypot(R0[i+1][0]-R0[i][0],R0[i+1][1]-R0[i][1])/12);for(let j=0;j<m;j++)o.push([0,1].map(k=>c(at(i-1)[k],at(i)[k],at(i+1)[k],at(i+2)[k],j/m)))}o.push(R0[n-1]);for(let k=0;k<8;k++)for(let i=1;i<o.length-1;i++)o[i]=[0,1].map(a=>(o[i-1][a]+o[i][a]*2+o[i+1][a])/4);return o})(),NR=RD.length;let RY=null;
const cells=new Map();RD.forEach((p,i)=>{const a=Math.floor(p[0]/90),b=Math.floor(p[1]/90);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const k=(a+u)*999+b+v;(cells.get(k)??cells.set(k,[]).get(k)).push(i)}});
// nearest road point: [index with fraction, distance], or null when far away
const road=(x,z)=>{const l=cells.get(Math.floor(x/90)*999+Math.floor(z/90));if(!l)return null;let b=null,d=1e9;for(const i of l){if(i>=NR-1)continue;const[ax,az]=RD[i],dx=RD[i+1][0]-ax,dz=RD[i+1][1]-az,t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),e=Math.hypot(x-ax-dx*t,z-az-dz*t);if(e<d){d=e;b=i+t}}return b==null?null:[b,d]};
const roadY=t=>{const i=Math.floor(t),f=t-i;return RY[i]*(1-f)+(RY[Math.min(NR-1,i+1)]??RY[i])*f};
const hgt=(x,z)=>{let h=raw(Math.max(-7450,Math.min(7450,x-150)),Math.max(-7450,Math.min(7450,z)));h=h>-.6?h+2.2:h*1.6-1;return h};
const top=(x,z)=>{const r=Math.hypot(x,z);let y=hgt(x,z);if(y>4)y+=(fuzz(x,z,170)*16+fuzz(x,z,60)*5)*S(60,200,y);return r<420?Math.max(y,B-Math.max(0,r-27)*(.78+fuzz(x,z,90)*.5)):y};
const shape=(x,z)=>{if(Math.hypot(x,z)<25)return B;let y=top(x,z);const n=road(x,z);if(n&&n[1]<48){const k=1-S(7,44,n[1]);y=y*(1-k)+(roadY(n[0])-.1)*k}return y};
const smooth=l=>{for(let k=0;k<30;k++)l=l.map((v,i)=>((l[i-1]??v)+v*2+(l[i+1]??v))/4);return l};
function statue(){const g=new Geo(),M='soap',ring=(y,x,z,rx,rz,f=0,m=64)=>Array.from({length:m+1},(_,i)=>{const t=i/m*2*Math.PI,k=1+f*Math.sin(t*13)+f*.7*Math.sin(t*7+1)+f*.4*Math.sin(t*29);return[x+Math.cos(t)*rx*k,B+y,z+Math.sin(t)*rz*k]});
  g.box('stone2',0,B+.9,0,9.4,1.8,9.4).box('stone2',0,B+1.9,0,8.6,.5,8.6).box('base',0,B+4.9,0,6.6,5.8,6.6,{tx:.94,tz:.94}).box('stone2',0,B+8,0,7,.55,7);g.rect('dark',{o:[0,3.24],a:0},-1,1,B+2.1,B+5.2,.02);
  g.surf(M,[ring(8.2,0,0,3.3,2.75,.06),ring(9,0,.05,3.1,2.55,.06),ring(12,0,.08,2.9,2.35,.055),ring(16,0,.1,2.72,2.18,.05),ring(20,0,.1,2.6,2.05,.045),ring(24,0,.06,2.7,1.98,.035),ring(27,0,.03,2.9,1.9,.025),ring(29.4,0,0,3.15,1.8,.014),ring(31.2,0,0,3.3,1.7,.008),ring(32.3,0,-.05,2.7,1.45),ring(33,0,-.05,1.35,1.1),ring(33.7,0,.05,.85,.85)]);
  // cloak falling across the front, and folds
  g.surf(M,[ring(31.2,-1.5,.95,1.05,.8,.03),ring(28,-.9,1.2,1.05,.9,.05),ring(24,-.1,1.32,1.05,.9,.06),ring(19,.7,1.4,1.1,.95,.07),ring(14,1.35,1.45,1.05,.98,.07),ring(9.2,1.7,1.35,.9,.85,.06),ring(8.4,1.7,1.3,.6,.6)]);
  for(const[x,z,r]of[[-2.1,1.25,.42],[-1.35,1.75,.36],[-.5,2,.32],[2.45,.85,.4]])g.surf(M,[ring(25.6,x*.9,z*.75,r*.3,r*.3,0,14),ring(20,x*.96,z*.9,r*.8,r*.8,.08,14),ring(13,x,z,r,r,.1,14),ring(8.4,x*1.08,z*1.12,r*1.1,r*1.1,.08,14)]);
  // sash
  g.surf(M,[ring(24.9,0,.06,2.78,2.1,.02),ring(24.5,0,.06,2.9,2.24,.02),ring(24,0,.06,2.9,2.24,.02),ring(23.6,0,.06,2.72,2.06,.02)]);
  // head bowed a little: face, beard, hair to the shoulders
  g.surf(M,[ring(33.4,0,.45,.3,.35),ring(33.8,0,.55,.7,.72),ring(34.5,0,.5,.93,1.08),ring(35.4,0,.38,1,1.16),ring(36.3,0,.22,.92,1.08),ring(37,0,.1,.6,.75),ring(37.3,0,.05,.02,.02)]);
  g.surf(M,[ring(31.9,0,-.5,1.55,.8,.05),ring(33,0,-.55,1.42,.86,.06),ring(34.5,0,-.42,1.3,1,.05),ring(36,0,-.26,1.2,1.16,.04),ring(37.15,0,-.12,.76,.86,.03),ring(37.55,0,-.08,.02,.02)]);
  g.surf(M,[ring(32.9,0,1.02,.1,.1,0,16),ring(33.5,0,1.12,.42,.4,.05,16),ring(34.15,0,1.06,.62,.52,.04,16),ring(34.5,0,1,.5,.4,0,16)]);g.box(M,0,35.05+B,1.6,.26,.85,.36,{tx:.6,tz:.4});for(const s of[-1,1]){g.box('shade',s*.4,B+35.42,1.42,.42,.13,.1);g.box(M,s*.4,B+35.6,1.45,.52,.12,.24)}g.box('shade',0,B+34.42,1.56,.46,.07,.08);
  for(const e of[-1,1]){const r=(x,y,z,ry,rz,f=0,dr=.35)=>Array.from({length:49},(_,i)=>{const t=i/48*2*Math.PI,k=1+f*Math.sin(t*7+x*.7);return[e*x,B+y+Math.cos(t)*ry*k-(Math.cos(t)<0?-Math.cos(t)*ry*dr:0),z+Math.sin(t)*rz*k*e]});
    g.surf(M,[r(1.6,30.6,0,2,1.5),r(3,30.65,0,1.75,1.34,.03),r(5,30.7,.02,1.6,1.2,.05,.5),r(7,30.75,.05,1.5,1.1,.055,.6),r(9.2,30.8,.08,1.48,1.05,.05,.65),r(11.2,30.82,.1,1.42,.98,.04,.6),r(11.45,30.82,.1,1.36,.92,.03,.6),r(11.46,30.95,.1,.6,.5)].reverse());g.surf(M,[r(11.2,30.98,.1,.52,.44,0,0),r(12.3,31,.12,.42,.34,0,0),r(12.8,31.02,.13,.5,.24,0,0),r(13.5,31.03,.14,.52,.2,0,0),r(13.75,31.03,.14,.4,.15,0,0),r(13.76,31.03,.14,.02,.02,0,0)].reverse());
    // fingers and thumb
    for(let k=0;k<4;k++)g.bar(M,[e*13.6,B+31.4-k*.24,.14],[e*(14.45-Math.abs(k-1.3)*.13),B+31.44-k*.25,.2],.21);g.bar(M,[e*12.7,B+31.4,.2],[e*13.3,B+31.72,.55],.2)}
  return g}
const sTurn=(x,y,z)=>[z,y,-x];// the statue is modelled facing south, then turned to face east
export default{key:'christ',name:'Christ the Redeemer',country:'Brazil',blurb:'Circle the giant statue above Rio, take the mountain road and speed across the lagoon.',
  icon:'M37 58V27H6v-6h31q-2-3-2-6a6 6 0 0 1 12 0q0 3-2 6h33v6H47v31zM30 60h24v3H30z',
  start:[720,770,420,-62],centre:[1500,900],radius:5600,map:6000,zoom:.075,fast:2.3,far:13000,haze:.27,ceiling:1050,shadow:[0,0,420,640],dusty:'#7f9468',mapSide:'#2b6d86',
  title:{c:[0,B+18,0],r:74,y:B+26,a:62,w:2.6,span:34},
  animal:{kind:'toucan',one:'Toucan',many:'toucans',fact:'Toucans live in the rainforest on this mountain.'},
  stops:[{photo:0,p:[58,B+26,0],r:34,ground:[18,0],gr:9,groundY:B,name:'the giant statue',show:{c:[0,B+20,0],r:58,y:B+16,a:88,w:2.8,span:26}},
    {photo:1,p:[-54,B+30,10],r:34,ground:[-17,-4],gr:8,groundY:B,name:'how it was built',show:{c:[0,B+16,0],r:52,y:B+22,a:236,w:2.8,span:24}},
    {photo:2,p:[14,B+38,44],r:30,ground:[2,19],gr:8,groundY:B,name:'the giant hand',show:{c:[0,B+31,-12],r:17,y:B+33,a:74,w:2.8,span:20}},
    {photo:3,p:[-230,B+60,120],r:60,tall:140,ground:[-200,60],gr:14,name:'the mountain top',show:{c:[0,B-10,0],r:250,y:B+60,a:262,w:2.6,span:30}},
    {photo:4,p:[-120,46,2470],r:70,tall:120,ground:[96,2116],dock:[96,2116],boat:true,name:'the lagoon view',show:{c:[...LOAF.slice(0,1),130,LOAF[1]],r:1500,y:330,a:238,w:2.4,span:14}}],
  animals:[[-12,null,18,40],[13,null,-17,140],[78,null,14,90],[-88,null,134,200],[-330,null,-204,30],[-690,null,-292,250],[-1106,null,30,90],[-806,null,132,180],[-954,null,640,90],[60,null,2072,60]],
  rings:[[90,B+34,60],[60,B+30,-70],[-70,B+34,-60],[-60,B+30,70],[120,B+10,260],[260,560,700],[300,380,1200],[280,200,1750],[-60,60,2350],[500,120,2750],[1900,190,2300],[2600,260,1300]],
  coins:[[[20,B+1.2,-10],[20,B+1.2,10],5]],
  land:(x,z)=>H?H(x,z):0,water:(x,z)=>H&&H(x,z)<-.5&&Math.hypot(x-1500,z-900)<7400?0:null,boat:[-60,2380,200],home:[-18,12],
  road:(x,z)=>{if(Math.hypot(x,z)<26)return null;let b=0,d=1e9;for(let i=4;i<NR-3;i++){const e=(RD[i][0]-x)**2+(RD[i][1]-z)**2;if(e<d){d=e;b=i}}if(d>420**2&&z>900)return null;const n=RD[b+1],p=RD[b];return[...p,Math.atan2(n[0]-p[0],-(n[1]-p[1]))/rad]},
  roadCoins:()=>{const o=[];for(let i=14;i<NR-20;i+=46)for(let j=0;j<8;j++)o.push([RD[i+j][0],RY[i+j]+1.2,RD[i+j][1]]);return o},
  life:{people:(i,r)=>{const a=r()*6.283,q=11+r()*11;return i%5<3?{x:Math.cos(a)*q,z:Math.sin(a)*q,dx:1,dz:0,lo:Math.cos(a)*q-2,hi:Math.cos(a)*q+2}:{x:60+r()*260,z:2150+r()*16,dx:1,dz:0,lo:40,hi:340}},
    flocks:[[26,'#26262c',1,(i,r)=>({cx:[60,-60][i%2],cz:[80,-40][i%2],r:90+r()*60,h:B+10+r()*50,b:8,w:.13*(i%2?1:-1),p:i*.05+r()*.4})],[30,'#ffffff',.9,(i,r)=>({cx:-150,cz:2550,r:120+r()*80,h:16+r()*20,b:4,w:.12,p:i*.05+r()*.4})]],balloons:[[280,B+30,-160],[420,B-20,380],[900,520,1300],[560,240,2300]],boats:[[-250,0,2700,2.2,40,110],[-40,0,2620,-1.8,160,90],[-330,0,2420,2,100,60]]},
  async build({tx,mats,tier,world,solid,step,flora:F,addWater,std,T}){
    raw=readHeights(window.HEIGHTS.christ);{const b=window.HEIGHTS.christ.base,r=raw;raw=(x,z)=>r(x,z)+b}
    RY=smooth(RD.map(([x,z])=>Math.max(3.4,top(x,z))));for(let i=0;i<6;i++)RY[i]=B-(i>3?(i-3)*.6:0);
    await step(12,'Raising the mountains');const grow=tier?1.032:1.05,paint=(x,z,y,sl)=>{if(Math.hypot(x,z)<27)return[0,0,0,1,1.1];const n=road(x,z),k=fuzz(x,z,130);if(y<4.3&&sl<.35)return[0,0,0,1,y<0?.55:1.28];if(y<34&&sl<.3)return[.9+k,.6,0,.45,.95];return[.12,1,S(.95,1.5,sl+k*.5)*2.4,n&&n[1]<9?.7:0,.94]};
    H=makeGround({f:shape,paint,inner:tier?760:720,step:tier?9:18,reach:9400,grow},groundMat(tx,{grass:'#c2d08a',forest:'#a6cc7a',rock:'#cfc8bd',sand:'#fff0d2',lift:1.35}),world);
    solid.fn(-7000,7000,-7000,7000,()=>-1e9);
    await step(32,'Building the statue');mats.stone2=std(tx.pale,{color:'#cfc9bd'});mats.base=std(tx.pale,{color:'#5a5754'});mats.shade=std(null,{color:'#a5a295'});mats.soap.map=tx.pale.map;mats.soap.normalMap=tx.pale.normalMap;mats.soap.normalScale=new T.Vector2(.25,.25);mats.soap.color.set('#f4f1e6');const sg=new T.Group();statue().mesh(mats,sg);sg.rotation.y=Math.PI/2;world.add(sg);
    solid.box(-4.7,4.7,-4.7,4.7,B+37.5);solid.box(-2.4,2.4,-15,15,B+33.4,false).hollow=true;
    const g=new Geo();g.turn('stone2',0,0,[[26.2,B-14,.6],[25.4,B-.05]],64);for(let i=0;i<72;i++){const a=i*5,s=Math.sin(a*rad)*24.6,c=Math.cos(a*rad)*24.6;if(a>255&&a<300)continue;g.box('stone2',s,B+.55,c,2.16,1.1,.4,{a});if(i%3===0)g.box('stone2',s,B+.75,c,.55,1.5,.6,{a})}{const n=64,p=[],q=[];for(let i=0;i<n;i++){const t=i/n*2*Math.PI;p.push([Math.cos(t)*25.2,Math.sin(t)*25.2])}g.prism('floor2',[...p].reverse(),B-.1,B+.04)}mats.floor2=std(tx.pale,{color:'#d6cdbb'});
    for(let i=0;i<4;i++)g.box('stone2',0,B+.1+i*.2,0,12.6-i*.9,.2+i*.02,12.6-i*.9);solid.fn(-26,26,-26,26,(x,z)=>{const r=Math.hypot(x,z),a=(Math.atan2(x,z)/rad+360)%360;return r>24.2&&r<25.2&&!(a>250&&a<306)?B+1.2:-1e9},true);
    // the mountain road: dark surface, white edge lines and a low wall on the outer side
    mats.tar=std(tx.pale,{color:'#5d5c5f'});const off=(i,u)=>{const a=RD[Math.max(0,i-1)],b=RD[Math.min(NR-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[RD[i][0]-(b[1]-a[1])/l*u,RD[i][1]+(b[0]-a[0])/l*u]};const up=(p,i,e)=>[p[0],Math.max(RY[i],H(...p))+e,p[1]];
    for(let i=2;i<NR-1;i++){const j=i+1,q=(m,u,v,e)=>g.quad(m,up(off(i,v),i,e),up(off(j,v),j,e),up(off(j,u),j,e),up(off(i,u),i,e));q('tar',-4.4,0,.14);q('tar',0,4.4,.14);q('white',-4.2,-3.95,.19);q('white',3.95,4.2,.19);if(i%2)q('gold2',-.12,.12,.19);if(RY[i]>30)for(const s of[-1,1]){const p=off(i,s*5.3),w=off(i,s*14);if(H(...w)<RY[i]-2.5&&i%2)g.box('stone2',p[0],RY[i]+.4,p[1],.35,1,9,{a:Math.atan2(RD[j][0]-RD[i][0],RD[j][1]-RD[i][1])/rad})}}mats.gold2=std(null,{color:'#f3c53a'});
    solid.path(RD.map((p,i)=>[p[0],RY[i]+.14,p[1]]).filter((_,i)=>i%2===0||i===NR-1),4.6,true);
    // landing stage at the lagoon
    for(let i=0;i<12;i++)g.box('wood',34-i*2.6,1.1,2118+i*1.6,3.2,.2,4,{a:32});
    // Sugarloaf and the little hill beside it, bare rock with green feet
    const gm2=groundMat(tx,{forest:'#a6cc7a',rock:'#b9b2a8',scale:2.4});for(const[X,Z,h,w]of[LOAF,URCA]){const m=64,n=30,p=[],no=[],sp=[],c=[],u=[],q=[];const R=t=>Math.pow(1-Math.pow(t,h>300?3.2:2.6),1/2.2)*w;for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const a=i/m*2*Math.PI,t=j/n,r=Math.max(.5,R(t))*(1+fuzz(Math.cos(a)*200+X,Math.sin(a)*200+t*300,260)*.3),y=-20+t*(h+20);p.push(X+Math.cos(a)*r*(h>300?.86:1.25),y+fuzz(a*60,t*90,60)*8,Z+Math.sin(a)*r);sp.push(0,t<.3||t>.95||fuzz(a*40,t*200,60)>.12?1:0,1,0);c.push(1,1,1);u.push(i,j);if(i&&j){const e=j*(m+1)+i;q.push(e-m-2,e,e-m-1,e-m-2,e-1,e)}}const b=new T.BufferGeometry();for(const[k,a,s]of[['position',p,3],['splat',sp,4],['color',c,3],['uv',u,2]])b.setAttribute(k,new T.Float32BufferAttribute(a,s));b.setIndex(q);b.computeVertexNormals();const o=new T.Mesh(b,gm2);o.castShadow=o.receiveShadow=true;world.add(o);solid.fn(X-w*1.4,X+w*1.4,Z-w*1.3,Z+w*1.3,(x,z)=>{const d=Math.hypot((x-X)/(h>300?.86:1.25),z-Z)/(w*1.1);return d<1?h*Math.pow(1-Math.pow(d,2.2),1/3)+4:-1e9})}
    // cable car line from the small hill to the big one
    g.bar('dark',[URCA[0],226,URCA[1]],[LOAF[0],392,LOAF[1]],.5);g.box('gold2',(URCA[0]+LOAF[0])/2,303,(URCA[1]+LOAF[1])/2,6,6,9);for(const[a,b,c]of[[URCA[0],226,URCA[1]],[LOAF[0],395,LOAF[1]]])g.box('white',a,b+3,c,34,9,24);
    g.mesh(mats,world);
    await step(50,'Building Rio');const hs=[],fav=[],r=F.r,G=62,rng2=6200;for(let x=-5200;x<6400;x+=G)for(let z=-5600;z<6400;z+=G){const X=x+(r()-.5)*34+Math.sin(z*.004)*26,Z=z+(r()-.5)*34+Math.sin(x*.005)*24,y=H(X,Z);if(y<4.6||y>58)continue;const sl=Math.abs(H(X+16,Z)-y)+Math.abs(H(X,Z+16)-y),n=road(X,Z);if(n&&n[1]<24||Math.hypot(X-150,Z-2160)<70||sl>9)continue;const shore=[[70,0],[-70,0],[0,70],[0,-70]].some(([a,b])=>H(X+a,Z+b)<.5);if(shore&&r()<.6||r()<(tier?.12:.5))continue;hs.push({x:X,z:Z,y,w:20+r()*16,l:18+r()*14,h:(z>3000?30:16)+r()*r()*48,a:(X<900?.25:.7)+(r()-.5)*.1,base:9})}
    for(const[X0,Z0,q]of[[-880,-340,170],[1130,560,210],[900,-420,200],[-1500,900,200],[1700,2300,190]])for(let i=0;i<(tier?170:70);i++){const a=r()*6.283,d=Math.sqrt(r())*q,X=X0+Math.cos(a)*d,Z=Z0+Math.sin(a)*d,y=H(X,Z),n=road(X,Z);if(y<8||n&&n[1]<16)continue;fav.push({x:X,z:Z,y,w:7+r()*5,l:7+r()*5,h:4+r()*6,a:r(),base:7})}
    F.houses(hs,{style:'tower',cols:['#f4f1ea','#e9e4da','#d9e0e4','#f1dfc8','#cfd6d8','#e8d0bb','#fbfaf6'],size:1300});F.houses(fav,{cols:['#e2725b','#f2b134','#4fa3a5','#e8d8bf','#c65f4a','#7fb685','#f08a5d','#6f9fd8'],size:900});for(const h of[...hs,...fav])solid.turned(h.x,h.z,h.w+1,h.l+1,h.a,h.y+h.h);
    await step(62,'Growing the rainforest');const near=[],far=[],pal=[];const ok=(x,z,m)=>{const n=road(x,z);return(!n||n[1]>m)&&Math.hypot(x,z)>40};F.scatter(tier?620:260,[-460,330,-520,330],.8,1.5,near,(x,z,y)=>ok(x,z,12)&&y>300);F.scatter(tier?5200:1900,[-1700,1400,-1500,1700],1.3,2.5,far,(x,z,y)=>y>62&&ok(x,z,15)&&!(Math.abs(x)<300&&Math.abs(z)<300&&r()<.4));F.scatter(tier?3000:900,[-5200,5000,-5200,5600],2.4,4.4,far,(x,z,y)=>y>75&&Math.max(Math.abs(x),Math.abs(z))>1300);
    F.scatter(tier?1500:400,[-3000,5000,-4000,5000],1.1,1.9,far,(x,z,y)=>y>5&&y<62&&ok(x,z,12)&&Math.hypot(x-150,z-2160)>70);
    for(let i=0;i<150;i++){const a=i/150*6.283;for(let q=150;q<900;q+=8){const x=-150+Math.cos(a)*q,z=2600+Math.sin(a)*q;if(H(x,z)>1.6){const X=x+Math.cos(a)*9,Z=z+Math.sin(a)*9;if(!road(X,Z)||road(X,Z)[1]>9)pal.push(F.at(X,Z,.9+r()*.4));break}}}for(let i=0;i<120;i++){const x=1800+i*24;for(let z=4600;z>2200;z-=10)if(H(x,z)>2.4){pal.push(F.at(x,z-14,1+r()*.4));break}}
    const low=t=>({...t,y:t.y-1.2});F.tree(near.map(low),{hue:.01});F.wood(far.map(t=>({...t,y:t.y-3})),{hue:.012});F.palm(pal);for(const t of near)solid.cyl(t.x,t.z,3*t.s,t.y+8*t.s,false),solid.cyl(t.x,t.z,.6,t.y+3,true);
    addWater([[-9500,12500,-9500,12500]],0,{ripple:.14,scale:26,deep:'#0f4a5c',flow:[.006,.008],near:p=>p.y<70&&Math.hypot(p.x+150,p.z-2580)<700,plain:true})}};
