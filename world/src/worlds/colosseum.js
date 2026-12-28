// The Colosseum, Rome. +x east, +z south. The long axis of the oval runs east-west here
import{Geo,arch,rad}from'../geo.js';
import{makeGround,groundMat,fuzz}from'../ground.js';
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},E=(x,z,a,b)=>Math.hypot(x/a,z/b);
const riverX=z=>-690+Math.sin(z*.0042+.6)*95+Math.sin(z*.011)*18;let H=null;
const shape=(x,z)=>{const hill=(cx,cz,r,h)=>h*(1-S(r*.45,r,Math.hypot(x-cx,z-cz))),d=Math.abs(x-riverX(z));let y=hill(-330,190,210,24)+hill(160,-330,230,17)+hill(420,150,260,13)+hill(-820,120,420,45)*S(60,170,d)+fuzz(x,z,260)*3*S(150,320,Math.hypot(x,z));y*=S(125,210,Math.hypot(x,z));y*=S(30,110,d);return y-S(46,30,d)*11};
const T=i=>i/80*2*Math.PI,P=(a,b,t)=>[a*Math.cos(t),b*Math.sin(t)];
// the tall outer ring stands only on the north side (z below 0)
const tall=i=>i>=39&&i<=81;
function model(mats,world){
  const g=new Geo(),A='ashlar';
  const strip=(m,a0,b0,y0,a1,b1,y1,i,ao=1)=>{const p=P(a0,b0,T(i)),q=P(a0,b0,T(i+1)),r=P(a1,b1,T(i+1)),s=P(a1,b1,T(i));g.quad(m,[q[0],y0,q[1]],[p[0],y0,p[1]],[s[0],y1,s[1]],[r[0],y1,r[1]],ao)};// faces out / up
  const inner=(m,a,b,y0,y1,i,ao=.8)=>{const p=P(a,b,T(i)),q=P(a,b,T(i+1));g.quad(m,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],ao)};
  const bay=(a,b,i,floors,deep)=>{const p=P(a,b,T(i)),q=P(a,b,T(i+1)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],w=Math.hypot(q[0]-p[0],q[1]-p[1]);let f=Math.atan2(q[1]-p[1],-(q[0]-p[0]))/rad;f=Math.atan2(-(q[1]-p[1]),q[0]-p[0])/rad;if(Math.sin(f*rad)*m[0]+Math.cos(f*rad)*m[1]<0)f+=180;const F={o:m,a:f},gate=i%20===0||i%20===19;
    floors.forEach(([y,h],k)=>{const aw=w*.62,top=y+h*.76,o=round(aw,y+(k?.95:0),top);g.reveal(A,F,o,0,-deep,.96,.95,.4);g.face(A,F,[[-w/2,y],[w/2,y],[w/2,y+h],[-w/2,y+h]],[o],0,{shade:(u,v)=>v<y+.3&&!k?.7:.97});
      if(!gate||k)g.face(k?'dark':'inside',F,round(aw*.96,y,top-.1),[],-deep,{ao:k?1:.55});
      g.box(A,...mid(g,F,0,y+h-1.05,.3),...dims(f,w,.5,.8),{a:f});g.box(A,...mid(g,F,0,y+h-.4,.45),...dims(f,w,.55,1.1),{a:f});if(k)g.box(A,...mid(g,F,0,y+.5,.12),...dims(f,aw,.9,.35),{a:f});
      const c=g.at(F,-w/2,0,.25);g.turn(A,c[0],c[2],[[.85,y],[.85,y+.7],[.62,y+.9],[.56,y+h-2],[.85,y+h-1.5],[.85,y+h-1.2]],10)});return F};
  const mid=(g,F,u,y,d)=>{const p=g.at(F,u,0,d);return[p[0],y,p[2]]},dims=(f,w,h,l)=>[w,h,l];
  function round(w,y0,y1){const r=w/2,c=y1-r,q=[[-r,y0],[r,y0]];for(let k=0;k<=10;k++){const t=k/10*Math.PI;q.push([Math.cos(t)*r,c+Math.sin(t)*r])}return q}
  for(let i=0;i<80;i++){const N=tall(i),rag=(i*7%5)*.7,broken=i===39||i===81-0?-13:i===40?-7:0;
    if(N&&i<80){const fl=[[0,10.6],[10.6,11.8],[22.4,11.6]];bay(94,78,i,fl,5);const top=48.5+broken;if(top>36){const F0=bayTop(i,34,top);}
      inner(A,89.4,73.4,0,Math.max(34,top),i);strip(A,94,78,Math.max(34,top),89.4,73.4,Math.max(34,top),i)}
    if(!N||i===80)bay(86,70,i,[[0,11],[11,11.6]],4.5);
    // walls between corridors, seen from above, and the ruined seating bowl
    const a1=N?89.4:86,b1=N?73.4:70,t=N?30-rag:22.6;strip(A,a1,b1,t,82,66,t-1.2,i,.9);strip('brick',82,66,N?26-rag:20-rag,72,56,17-rag*.6,i,.85);inner('brick',82,66,17,t-1.2,i);
    if(N)inner('brick',80,64,18,29-rag,i,.75);
    for(let k=0;k<5;k++){const a=72-k*3,b=56-k*3,y=16-k*1.9-rag*.4*(4-k)/4;if((i*5+k*3)%11<2){strip('brick',a,b,y-1.6,a-3,b-3,y-2,i,.55);continue}strip(i%7===3?'brick':A,a,b,y,a-3,b-3,y,i,.95-.05*k);inner(A,a-3,b-3,y-1.9,y,i,.7)}
    strip(A,57,41,6.2,45,30,4.4,i);inner('brick',45,30,-6,4.4,i,.7);
    if(i%2===0){const p=P(a1-1,b1-1,T(i)),q=P(73,57,T(i));wallp(g,'brick',p,q,.9,0,N?27-rag:19)}}
  function bayTop(i,y0,y1){const p=P(94,78,T(i)),q=P(94,78,T(i+1)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],w=Math.hypot(q[0]-p[0],q[1]-p[1]);let f=Math.atan2(-(q[1]-p[1]),q[0]-p[0])/rad;if(Math.sin(f*rad)*m[0]+Math.cos(f*rad)*m[1]<0)f+=180;const F={o:m,a:f},ho=i%2?[[-1.1,39],[1.1,39],[1.1,42],[-1.1,42]]:null,big=y1>44;
    g.face(A,F,[[-w/2,y0],[w/2,y0],[w/2,y1],[-w/2,y1]],ho&&big?[ho]:[],0);if(ho&&big){g.reveal(A,F,ho,0,-1.6,1,.9,.4);g.face('dark',F,ho,[],-1.6)}g.box(A,...mid(g,F,0,y0+.5,.35),w,1,1,{a:f});if(big){g.box(A,...mid(g,F,0,y1-.6,.45),w,1.2,1.3,{a:f});for(const u of[-w/3,0,w/3])g.box(A,...mid(g,F,u,44.6,.3),.6,.8,.9,{a:f})}
    const c=g.at(F,-w/2,0,.12);g.box(A,c[0],(y0+y1)/2,c[2],1,y1-y0,.5,{a:f});return F}
  // arena: wooden floor over half, open cellar walls over the other half
  for(let k=-11;k<=11;k++){const z=k*2.35,x=43*Math.sqrt(Math.max(0,1-(z/28)**2))-1.5;if(x<4)continue;for(let q=-x;q<4;q+=7.5)if((k*3+q|0)%5)g.box('brick',q+3.4,-1.6-(k%3?0:.9),z,Math.min(6.6,4-q),6.4,.8,{low:.45})}
  g.box('dark',0,-5.4,0,90,.6,60);{const n=30,pl=[];for(let i=0;i<=n;i++){const t=-Math.PI/2+i/n*Math.PI;pl.push([Math.max(4,44.8*Math.cos(t)),29.8*Math.sin(t)])}pl.push([4,29.8],[4,-29.8]);g.prism('sandfloor',[...pl].reverse(),3.2,4.25)}
  for(let z=-27;z<=27;z+=3)g.box('wood',4,4.75,z,.12,1,.12);g.box('wood',4,5.2,0,.12,.1,55);
  g.box('sandfloor',74,1.9,0,56,.3,7,{});
  g.mesh(mats,world);
  // Arch of Constantine
  const c=new Geo(),R='ashlar',o=[-128,92];{const a=90,X=o[0],Z=o[1],H0=21,w=25.6;for(const s of[1,-1]){const F={o:[X+s*3.7,Z],a:s*90},m=rd(6.5,0,11.5,0),l=rd(3.4,0,7.4,-8.2),r=rd(3.4,0,7.4,8.2);for(const h of[m,l,r])c.reveal(R,F,h,0,-3.7,1,1,.6);c.face(R,F,[[-w/2,0],[w/2,0],[w/2,H0],[-w/2,H0]],[m,l,r],0);
      for(const u of[-11.8,-5,5,11.8]){const p=c.at(F,u,0,1);c.box(R,p[0],1.2,p[2],1.8,2.4,1.8);c.turn(R,p[0],p[2],[[.62,2.4],[.55,3],[.47,10.2],[.8,11],[.85,11.4]],14);c.box(R,p[0],12,p[2],1.6,1.1,1.9)}
      for(const u of[-8.2,8.2])for(const e of[-1.5,1.5]){c.turn('white',...(q=>[q[0],q[2]])(c.at(F,u+e,0,.05)),[[1.15,8.4],[1.2,9.6],[1.15,10.8]],20)}c.box(R,X+s*3.9,12.9,Z,.9,.7,w+.6);c.face('white',F,[[-5.6,14.6],[5.6,14.6],[5.6,19.4],[-5.6,19.4]],[],.08);c.box(R,X+s*3.9,20.6,Z,1,.8,w+.4)}
      for(const s of[-1,1])c.quad(R,[X+s*3.7,0,Z+s*w/2],[X-s*3.7,0,Z+s*w/2],[X-s*3.7,H0,Z+s*w/2],[X+s*3.7,H0,Z+s*w/2]);c.box(R,X,H0-.1,Z,7.4,.3,w);c.mesh(mats,world)}}
const rd=(w,y0,y1,cx)=>{const r=w/2,c=y1-r,q=[[cx-r,y0],[cx+r,y0]];for(let k=0;k<=12;k++){const t=k/12*Math.PI;q.push([cx+Math.cos(t)*r,c+Math.sin(t)*r])}return q};
export function wallp(g,m,p,q,w,y0,y1,y2=y1){const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2,A=[p[0]+nx,p[1]+nz],B=[q[0]+nx,q[1]+nz],C=[q[0]-nx,q[1]-nz],D=[p[0]-nx,p[1]-nz],v=(k,y)=>[k[0],y,k[1]];g.quad(m,v(A,y0),v(B,y0),v(B,y2),v(A,y1),[.6,.6,1,1]).quad(m,v(C,y0),v(D,y0),v(D,y1),v(C,y2),[.6,.6,1,1]).quad(m,v(A,y1),v(B,y2),v(C,y2),v(D,y1)).quad(m,v(B,y0),v(C,y0),v(C,y2),v(B,y2)).quad(m,v(D,y0),v(A,y0),v(A,y1),v(D,y1))}
const road=[[-20,130,560,130],[-300,-125,520,-125]];
export default{key:'colosseum',name:'Colosseum',country:'Italy',blurb:'Drive under the arches, stand in the arena and race a speedboat down the river Tiber.',
  icon:'M4 58V22q20-14 46-12l6 10 20 6v32zM12 54h7V44q-3-5-7 0zM26 54h7V43q-3-5-7 0zM40 54h7V43q-3-5-7 0zM54 54h7V44q-3-5-7 0zM13 36h6v-7q-3-4-6 0zM27 35h6v-8q-3-4-6 0zM41 35h6v-8q-3-4-6 0z',
  start:[260,85,-420,212],centre:[-150,0],radius:1150,map:900,zoom:.3,shadow:[0,0,330],dusty:'#a8967c',mapSide:'#8f8f78',
  title:{c:[0,20,0],r:205,y:34,a:215,w:3,span:34},
  animal:{kind:'cat',one:'Cat',many:'cats',fact:'Rome is famous for the cats that live among its old ruins.'},
  stops:[{photo:0,p:[95,34,-150],r:36,ground:[82,-122],name:'the outer wall',show:{c:[0,20,0],r:170,y:26,a:208,w:3,span:18}},
    {photo:1,p:[0,95,0],r:46,only:'plane',tall:60,name:'the view from the sky',show:{c:[0,5,0],r:150,y:150,a:200,w:3,span:26}},
    {photo:3,p:[-112,24,-40],r:32,ground:[-116,-30],name:'the arches',show:{c:[-60,16,-62],r:52,y:12,a:-118,w:3,span:14}},
    {photo:4,p:[24,34,0],r:30,ground:[24,0],gr:14,name:'the seats',show:{c:[-50,18,-22],r:92,y:26,a:62,w:3,span:16}},
    {photo:2,p:[0,30,14],r:30,ground:[14,14],gr:11,name:'the arena',show:{c:[-14,-2,0],r:44,y:24,a:78,w:3,span:22}}],
  animals:[[20,null,-20,30],[-110,null,80,60],[96,null,-90,200],[-60,null,150,10],[150,null,30,270],[-200,null,40,90],[-330,null,190,100],[40,null,-190,0],[-560,null,60,80],[60,null,115,180]],
  rings:[[170,40,-170],[60,34,-190],[-70,36,-170],[-160,30,-60],[-150,34,80],[-40,40,150],[80,46,130],[150,60,20],[60,70,-20],[-40,62,0],[-190,58,40],[-420,40,20]],
  coins:[[[120,1.2,0],[60,1.2,0],7],[[38,5.4,-12],[38,5.4,12],5],[[-120,1.2,-20],[-120,1.2,70],8],[[40,1.2,-125],[-120,1.2,-125],10],[[200,60,-330],[120,42,-190],8],[[-690,-7,-160],[-660,-7,180],16],[[-190,1.2,20],[-300,1.2,0],7]],coinsLow:0,
  land:(x,z)=>H?H(x,z):0,water:(x,z)=>Math.abs(x-riverX(z))<40&&Math.abs(z)<1500?-7.5:null,boat:[-690,40,0],home:[130,-20],
  life:{people:(i,r)=>{const k=i%4;return k===0?{x:112+r()*10,z:-60+r()*120,dx:0,dz:1,lo:-110,hi:110}:k===1?{x:-60+r()*120,z:-(98+r()*12),dx:1,dz:0,lo:-120,hi:120}:k===2?{x:-122+r()*10,z:-50+r()*100,dx:0,dz:1,lo:-70,hi:75}:{x:-50+r()*140,z:100+r()*14,dx:1,dz:0,lo:-90,hi:130}},
    flocks:[[34,'#e8e8ec',.55,(i,r)=>({cx:[20,-60][i%2],cz:[-20,60][i%2],r:80+r()*30,h:52+r()*14,b:5,w:.15*(i%2?-1:1),p:i*.05+r()*.4})]],balloons:[[-220,140,-160],[230,120,130],[60,190,260],[-420,160,120]],boats:[[-690,-7.4,-120,2.4,0,60],[-672,-7.4,180,-2,10,60]]},
  async build({tx,mats,tier,world,solid,step,flora:F,addWater,std}){
    mats.dome=std(null,{color:'#8c99a0',roughness:.55});mats.sandfloor=std(tx.soil,{color:'#efd9ad'});mats.inside=std(null,{color:'#5a4a38'});await step(10,'Cutting the stone');model(mats,world);await step(32,'Laying out Rome');
    const near=(x,z)=>Math.hypot(x,z)<150,streets=(x,z)=>{const u=((x+z*.12)%84+84)%84,v=((z-x*.1)%72+72)%72;return Math.min(Math.abs(u-6),Math.abs(v-6))};
    H=makeGround({f:shape,paint:(x,z,y,sl)=>{const d=Math.abs(x-riverX(z)),h=Math.hypot(x+330,z-190),pal=h<200||Math.hypot(x-160,z+330)<150;if(E(x,z,98,82)<1)return[0,0,0,1,.9];if(d<52)return[.3,0,.4,.4,y<-6?.6:.9];if(pal||d<75)return[1,.15,0,.25+Math.max(0,fuzz(x,z,40))*2,1];if(Math.hypot(x,z)<165)return[.12+Math.max(0,fuzz(x,z,30)),0,0,1,1.05];return[.55+fuzz(x,z,60)*2,0,0,1,.95]},inner:760,step:tier?8:13,reach:3600},groundMat(tx,{sand:'#efe4d2',grass:'#dfe0b0',rock:'#d8c8b0'}),world);
    // paved ring and roads
    const g=new Geo(),pave=(x0,z0,x1,z1,w)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/9),dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;for(let i=0;i<n;i++){const q=[i/n,(i+1)/n].map(t=>[x0+dx*t,z0+dz*t]),y=(a,b)=>H(a,b)+.12;const c=[[q[0][0]+nx,q[0][1]+nz],[q[1][0]+nx,q[1][1]+nz],[q[1][0]-nx,q[1][1]-nz],[q[0][0]-nx,q[0][1]-nz]];g.quad('cobble',...c.map(([a,b])=>[a,y(a,b),b]))}};
    mats.cobble=std(tx.pale,{color:'#b5ada2'});mats.ashlar.color.set('#f6dfb8');for(let i=0;i<80;i++){const a=P(97,81,T(i)),b=P(97,81,T(i+1)),c=P(150,134,T(i+1)),d=P(150,134,T(i));g.quad('cobble',[b[0],.1,b[1]],[a[0],.1,a[1]],[d[0],.1,d[1]],[c[0],.1,c[1]])}
    pave(-112,20,-640,-6,12);pave(118,-20,620,-70,13);pave(-30,-106,-330,-420,16);pave(-100,96,-150,520,12);pave(30,104,190,560,11);
    // bridges over the Tiber
    for(const z of[-6,-330,340]){const x=riverX(z),R='ashlar';for(const s of[-1,1]){const F={o:[x,z+s*6],a:s>0?0:180},ho=[-27,0,27].map(c=>rd(19,-11,-1.6,c));for(const o of ho)g.reveal(R,F,o,0,-12,1,.9,.5);g.face(R,F,[[-48,-12],[48,-12],[48,1.4],[-48,1.4]],ho,0);g.box(R,x,1.7,z+s*5.8,96,.9,.4)}g.box('cobble',x,.2,z,96,.3,11.4);solid.box(x-48,x+48,z-6,z+6,.4)}
    // the city: warm houses with clay roofs
    const hs=[],r=F.r;for(let i=-14;i<16;i++)for(let j=-16;j<16;j++){const x=i*42+(r()-.5)*5,z=j*36+(r()-.5)*5,d=Math.abs(x-riverX(z));if(streets(x,z)<15||near(x,z)||Math.hypot(x+330,z-190)<205||Math.hypot(x-160,z+330)<165||d<78||Math.hypot(x+128,z-92)<60||onRoad(x,z,24)||r()<.06)continue;hs.push({x,z,w:20+r()*13,l:17+r()*10,h:9+(r()*4|0)*3.2,a:(r()-.5)*.1+.1,y:H(x,z),base:3})}
    function onRoad(x,z,w){return[[-112,20,-640,-6],[118,-20,620,-70],[-30,-106,-330,-420],[-100,96,-150,520],[30,104,190,560]].some(([a,b,c,d])=>{const X=c-a,Z=d-b,t=Math.min(1,Math.max(0,((x-a)*X+(z-b)*Z)/(X*X+Z*Z)));return Math.hypot(x-a-X*t,z-b-Z*t)<w})}
    for(let i=0;i<(tier?900:420);i++){const a=r()*6.283,q=700+r()*1500,x=Math.cos(a)*q-150,z=Math.sin(a)*q;if(Math.abs(x-riverX(z))<80)continue;hs.push({x,z,w:22+r()*20,l:20+r()*16,h:9+(r()*4|0)*3.2,a:r(),y:H(x,z),base:4})}
    F.houses(hs,{style:'tile',cols:['#f0c890','#e9b27a','#e6a06e','#f4dcb0','#dd9464','#f1e2c4','#d98f70','#eec7a0']});for(const h of hs)solid.turned(h.x,h.z,h.w+1,h.l+1,h.a,h.y+h.h*1.15);
    // churches with domes on the skyline
    for(const[x,z,k]of[[-980,-260,2.4],[-420,-330,1],[330,-300,.9],[-520,360,1.1]]){const y=H(x,z),c=(a)=>a*k;g.box('ashlar',x,y+c(9),z,c(34),c(20),c(26));g.turn('ashlar',x,z,[[c(9.5),y+c(18)],[c(9.5),y+c(28)],[c(10.2),y+c(28.6)]],28);g.turn('dome',x,z,[[c(9.8),y+c(28.6)],[c(9.5),y+c(33)],[c(7.6),y+c(37.5)],[c(4.2),y+c(40.5)],[c(1.8),y+c(41.3)]],28,{ribs:16,deep:.02});g.turn('ashlar',x,z,[[c(1.8),y+c(41)],[c(1.7),y+c(44.5)],[c(.2),y+c(47.5)]],12);solid.cyl(x,z,c(19),y+c(47))}
    // ruins on the Palatine hill
    for(let i=0;i<46;i++){const a=i*2.4,q=30+i*2.6,x=-320+Math.cos(a)*q,z=190+Math.sin(a)*q*.8,y=H(x,z);if(i%3)wallp(g,'brick',[x,z],[x+Math.cos(i)*(8+i%5*3),z+Math.sin(i)*(8+i%4*3)],1.6,y-4,y+3+i%6*1.6,y+2+i%4*2);else g.turn('ashlar',x,z,[[.8,y-1],[.8,y+.5],[.55,y+.8],[.48,y+6+i%4],[.8,y+6.6+i%4]],12)}
    for(let i=0;i<8;i++){const x=-165-i*5,z=52;g.turn('ashlar',x,z,[[.9,0],[.9,.6],[.62,.9],[.52,9],[.9,9.8]],14);solid.cyl(x,z,1,10)}g.box('ashlar',-182.5,10.4,52,38,1.2,2);
    g.mesh(mats,world);
    // umbrella pines, cypresses and shade trees
    const pine=[],cyp=[],tr=[],bu=[];F.scatter(tier?330:140,[-560,560,-520,520],.9,1.5,pine,(x,z)=>Math.hypot(x,z)>135&&!onRoad(x,z,10)&&(Math.hypot(x+330,z-190)<205||Math.hypot(x-160,z+330)<160||(streets(x,z)<7))&&Math.abs(x-riverX(z))>52);for(const a of[20,48,75,110,140,250,285,330])pine.push(F.at(Math.cos(a*rad)*142,Math.sin(a*rad)*128,1.15));F.scatter(60,[-520,-160,30,360],.9,1.3,cyp,(x,z)=>Math.hypot(x+330,z-190)<190);
    for(let z=-900;z<900;z+=17)for(const s of[-1,1])if(![-6,-330,340].some(b=>Math.abs(z-b)<16))tr.push(F.at(riverX(z)+s*(56+r()*4),z,.9+r()*.3));F.scatter(tier?260:120,[-560,500,-520,520],.6,1.3,bu,(x,z)=>Math.hypot(x+330,z-190)<205||Math.hypot(x-160,z+330)<165);
    F.pine(pine);F.cypress(cyp);F.tree(tr);F.bush(bu);for(const t of[...pine])solid.cyl(t.x,t.z,.6,t.y+5,true),solid.cyl(t.x,t.z,5,t.y+13*t.s,false);for(const t of tr)solid.tree(t);for(const t of cyp)solid.cyl(t.x,t.z,.5,t.y+3,true);
    addWater([[-960,-480,-1500,1500]],-7.5,{ripple:.1,scale:13,deep:'#4c5a40',flow:[.004,.02],near:p=>Math.abs(p.x-riverX(p.z))<130&&p.y<90,plain:true});
    // solids: rings with ways in at the four main gates, and the arena floor
    const gate=(x,z)=>(Math.abs(z)<4.2&&x>0)||(Math.abs(x)<0);
    solid.fn(-96,96,-80,80,(x,z)=>{const n=z<4,o=E(x,z,n?95:87,n?79:71);if(o>1)return-1e9;if(E(x,z,45,30)<1)return x>3.6?4.25:-1e9;if(gate(x,z))return x>46?Math.min(4.25,Math.max(.1,(100-x)*.09)):4.25;return 60},true);
    const bowl=(x,z)=>{const n=z<4;if(E(x,z,95,79)<1&&E(x,z,82,66)>1&&n)return 49;const e=E(x,z,87,71);if(e>1)return-1e9;return E(x,z,45,30)<1?4.3:5+18*Math.max(0,(e-.52)/.48)};solid.fn(-96,96,-80,80,bowl,false).hollow=true;solid.fn(-96,96,-80,80,(x,z)=>gate(x,z)&&x>44?1:bowl(x,z),'cam');
    solid.fn(-134,-122,79,105,(x,z)=>Math.abs(z-92)<3?-1e9:12,true);solid.box(-133,-123,79,105,22,false).hollow=true}};
