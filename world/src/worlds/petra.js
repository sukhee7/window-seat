// Petra, Jordan. A made-up but faithful layout: the narrow Siq, the Treasury, tomb street, theatre, column street and the Monastery on its hill. +x east, +z south
import{Geo,rad}from'../geo.js';
import{makeGround,groundMat,fuzz}from'../ground.js';
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};let H=null;
// ways through the rock: [x, z, half width, floor height]. The last two start and end the walk
const SIQ=[[70,640,60,0],[60,500,34,0],[30,430,9,0],[-14,385,6.5,0],[10,335,6.5,0],[52,292,7,0],[40,240,6.5,0],[-6,205,7,0],[-22,160,6.5,0],[4,118,6.5,0],[2,78,8,0],[0,46,30,0],[0,22,34,0]],
 OUT=[[0,30,32,0],[-60,34,17,0],[-120,10,18,0],[-180,-10,30,0],[-250,-20,44,0],[-330,-40,62,0],[-430,-60,74,0],[-540,-70,80,0],[-660,-60,90,0],[-900,-40,150,0]],
 CLIMB=[[-520,-120,24,0],[-560,-190,13,9],[-530,-260,12,20],[-575,-330,12,31],[-560,-400,14,40],[-600,-450,44,44],[-640,-470,46,44]];
const way=(x,z,L)=>{let b=1e9,y=0;for(let i=1;i<L.length;i++){const[ax,az,aw,ay]=L[i-1],[bx,bz,bw,by]=L[i],dx=bx-ax,dz=bz-az,t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-(aw+(bw-aw)*t);if(d<b){b=d;y=ay+(by-ay)*t}}return[b,y]};
const TH={x:-232,z:26};// theatre bowl, cut into the south cliff
const MON=[-640,-505];// the Monastery front, facing south
const ways=(x,z)=>{const a=way(x,z,SIQ),b=way(x,z,OUT),c=way(x,z,CLIMB);let r=a[0]<b[0]?a:b;return c[0]<r[0]?c:r};
const shape=(x,z)=>{let[d,y]=ways(x,z);let top=58+fuzz(x,z,420)*70+fuzz(x,z,120,1)*36+fuzz(x,z,46)*14;for(const[a,b,k,h]of[[0,-24,1,58],[MON[0],MON[1]-28,1.24,112]]){const q=1-S(.55,1.25,Math.hypot((x-a)/(46*k),(z-b)/(34*k)));top=Math.max(top,top*(1-q)+(h+fuzz(x,z,26)*9)*q)}const n=fuzz(x,z,38,1)*7*S(0,6,d);
  // tomb fronts need a clean cut
  if(Math.abs(x)<17&&z>-13&&z<20)return 0;if(Math.abs(x-MON[0])<27&&z>MON[1]-14&&z<MON[1]+20)return 44;
  const e=Math.hypot(x-TH.x,z-TH.z);if(z>TH.z-30&&e<49){const q=Math.max(0,Math.min(1,(e-17)/31));return z<TH.z?0:q*22}
  if(d<=0){const w=Math.max(0,fuzz(x,z,30)*1.4);return y+w*S(0,-8,d)}
  const wall=y+(Math.max(12,top-y))*(.62*S(0,5.5,d+n*.4)+.23*S(7,16,d+n)+.15*S(18,42,d+n));return wall*(1-S(900,1500,Math.hypot(x+250,z))*.55)};
// the famous carved front. k = size, plain = the Monastery
function front(g,g2,o,k,y,plain){const C='carve',D='dark',F={o,a:0},b=(m,u,h,d,w,hh,l,q={})=>{const p=g.at(F,u*k,y+h*k,d*k);g.box(m,...p,w*k,hh*k,l*k,q)},col=(u,d,y0,y1,r,m=22)=>{const p=g.at(F,u*k,0,d*k),Y=h=>y+h*k,R=r*k,h=y1-y0;g.turn(C,p[0],p[2],[[R*1.42,Y(y0)],[R*1.42,Y(y0+.35)],[R*1.15,Y(y0+.5)],[R*1.25,Y(y0+.75)],[R,Y(y0+.95)],[R*.9,Y(y1-1.75)],[R*1.05,Y(y1-1.65)],[R*1.12,Y(y1-1.2)],[R*1.35,Y(y1-.5)],[R*1.5,Y(y1-.3)]],m);b(C,u,y1-.14,d,r*3.1,.32,r*3.1)};
  const w=plain?14.6:12.9;
  b(C,0,-.5,.2,w*2+1.5,1.3,7);for(let i=0;i<5;i++)b(C,0,-.02-i*.28,3.6+i*.55,7+i*.8,.3,1.2);
  // back wall with the great door
  const hole=(u,h0,ww,h1)=>[[u-ww/2,h0],[u+ww/2,h0],[u+ww/2,h1],[u-ww/2,h1]].map(([a,c])=>[a*k,y+c*k]),door=hole(0,.2,plain?3.6:4,plain?9.6:9.2),dF={o:[o[0],o[1]-(plain?-.2:2.6)*k],a:0};
  g.reveal(C,dF,door,0,-3*k,.98,1,.45);g.face(D,dF,door,[],-3*k);g.face(C,dF,[[-w*k,y],[w*k,y],[w*k,y+(plain?20:14)*k],[-w*k,y+(plain?20:14)*k]],[door],0,{shade:(u,v)=>plain?1:.78});
  for(const s of[-1,1]){b(C,s*(plain?2.4:2.6),4.9,plain?.35:-2.4,.7,9.6,.5);b(C,s*(plain?2.9:3.1),4.9,plain?.25:-2.5,.4,9.8,.3)}b(C,0,plain?10.2:9.75,plain?.45:-2.3,plain?6.6:7,.7,.7);{const p=(u,h,d)=>g.at(F,u*k,y+h*k,d*k);if(plain)g.face(C,{o:g.at(F,0,0,.7*k).filter((_,i)=>i!==1),a:0},[[-3.4*k,y+10.6*k],[3.4*k,y+10.6*k],[0,y+12.4*k]])}
  if(!plain){b(C,-9.9,7,-1.4,6,13.4,3.2);b(C,9.9,7,-1.4,6,13.4,3.2);for(const s of[-1,1]){b(D,s*6.98,5,-2,.1,6,1.6);b(C,s*9.65,6.3,.25,2.6,5.8,.35,{low:.7});g.turn(C,...(p=>[p[0],p[2]])(g.at(F,s*9.65*k,0,.6*k)),[[.7,3.7],[.75,4.6],[.5,6.4],[.62,7.4],[.45,8.2],[.3,8.5],[.34,8.9],[.02,9.3]].map(([r,h])=>[r*k,y+h*k]),12);b(C,s*9.65,3.3,.4,3,.5,.9)}}
  const us=plain?[-13.2,-9.6,-6.2,-3.8,3.8,6.2,9.6,13.2]:[-11.8,-7.4,-2.9,2.9,7.4,11.8];for(const u of us)col(u,plain?.6:1.1,.2,plain?13:13.2,.84);
  if(plain)for(const s of[-1,1]){b(D,s*7.9,5.8,.3,1.9,4.4,.1);b(C,s*7.9,8.6,.5,2.6,.5,.7);b(C,s*7.9,3.3,.5,2.6,.4,.7)}
  b(C,0,13.75,-.4,w*2+.6,.9,plain?4:5.6);b(C,0,14.5,-.4,w*2+.2,.7,plain?3.7:5.3);b(C,0,15.15,-.4,w*2+1.4,.6,plain?4.9:6.4);
  if(!plain)for(let i=-13;i<=13;i++)b(C,i*.95,14.5,2.32,.42,.5,.25);
  const ped=(u0,u1,up,y0,h,d,c)=>{const f=q=>[g.at(F,0,0,q*k)[0],g.at(F,0,0,q*k)[2]],line=[[u0*k,y+y0*k],[u1*k,y+y0*k],[up*k,y+(y0+h)*k]],cr=(u0-up)*0;let L=line;if(Math.sign((u1-u0)*(1))<0)L=[line[1],line[0],line[2]];g.face(C,{o:f(d-.6),a:0},L);const edge=(a,za,b2,zb)=>{const n=7;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,A=[a+(b2-a)*t0,za+(zb-za)*t0],B=[a+(b2-a)*t1,za+(zb-za)*t1],q=(p,up2,dd)=>g.at(F,p[0]*k,y+(p[1]+up2)*k,dd*k);const lo=B[0]>A[0]?[A,B]:[B,A];g.quad(C,q(lo[0],-.1,d+.4),q(lo[1],-.1,d+.4),q(lo[1],.75,d+.4),q(lo[0],.75,d+.4)).quad(C,q(lo[0],.75,d+.4),q(lo[1],.75,d+.4),q(lo[1],.75,d-2.6),q(lo[0],.75,d-2.6)).quad(C,q(lo[1],-.1,d+.4),q(lo[0],-.1,d+.4),q(lo[0],-.1,d-1),q(lo[1],-.1,d-1),.6)}};
    if(Math.abs(u0-up)>.05)edge(u0,y0,up,y0+h);if(Math.abs(u1-up)>.05)edge(up,y0+h,u1,y0);b(C,(u0+u1)/2,y0-.1,d-1,Math.abs(u1-u0)+.6,.5,3.4)};
  if(!plain)ped(-8.7,8.7,0,15.9,3.2,2.2);b(C,0,17.6,-2.2,w*2,4.6,3.6);b(C,0,20.1,-.7,w*2+.6,.8,5.2);
  // upper floor: round temple between two half gables
  const uy=20.5,ut=plain?31:31.2;for(const s of[-1,1]){b(C,s*9.2,(uy+ut)/2,-2.6,plain?8.8:8,ut-uy,2.6);for(const u of plain?[5.4,13.1]:[5.9,12.2])col(s*u,.2,uy,ut,.66,18);b(C,s*9.1,ut+.5,-.8,plain?10:8.6,.8,4.6);b(C,s*9.1,ut+1.05,-.8,plain?10.6:9.2,.4,5.2);
    ped(s>0?4.7:-13.6,s>0?13.6:-4.7,s*4.7,ut+1.5,3.4,1.7);if(plain){b(D,s*9.1,25.4,-1.25,2.2,5.6,.1);b(C,s*9.1,28.6,-1.1,3,.5,.6)}else{b(C,s*9.1,uy+1.5,-.9,3,1.4,1.4);const p=g.at(F,s*9.1*k,0,-.8*k);g.turn(C,p[0],p[2],[[.55,uy+2.2],[.68,uy+3.2],[.42,uy+5],[.55,uy+6],[.36,uy+6.8],[.3,uy+7.3],[.02,uy+7.8]].map(([r,h])=>[r*k,y+h*k]),12)}
    if(plain){col(s*14.2,-.2,uy,ut,.6,14)}}
  const c=g.at(F,0,0,-.4*k),R=(l,m=36)=>g.turn(C,c[0],c[2],l.map(([r,h,a])=>[r*k,y+h*k,a]),m);R([[3.05,uy,.7],[3.05,ut]]);for(const t of[-64,-22,22,64])col(Math.sin(t*rad)*3.5,-.4+Math.cos(t*rad)*3.5,uy,ut,.56,16);
  if(plain){const p=(u,h,d)=>0;b(D,0,25.2,2.62,1.8,5.4,.1)}else{b(C,0,uy+1.6,2.85,1.5,1.3,.7);const p=g.at(F,0,0,2.95*k);g.turn(C,p[0],p[2],[[.6,uy+2.2],[.72,uy+3.4],[.42,uy+5.2],[.58,uy+6.2],[.34,uy+7],[.32,uy+7.6],[.02,uy+8.2]].map(([r,h])=>[r*k,y+h*k]),12)}
  R([[4.2,ut],[4.5,ut+.5],[4.35,ut+1.2],[4.7,ut+1.7],[4.6,ut+2.1],[3.9,ut+2.5],[2.6,ut+4.3],[1.3,ut+5.5],[.85,ut+6],[1,ut+6.4],[.6,ut+6.6]]);R([[.5,ut+6.5],[1.1,ut+7],[1.45,ut+8.2],[1.15,ut+9.2],[.5,ut+9.7],[.75,ut+10.1],[.12,ut+10.7]],20);
  // rock around the cut, made of the same stone as the cliff
  const W=w+1.4,rk=(u,h,d,ww,hh,l,q)=>{const p=g2.at(F,u*k,y+h*k,d*k);g2.box('rock',...p,ww*k,hh*k,l*k,q)};rk(0,17.5,-7.5,W*2+3,57,7,{tx:.96});return W}
const st=(o)=>o;
export default{key:'petra',name:'Petra',country:'Jordan',blurb:'Drive through a secret canyon to a palace carved in pink rock, and meet the camels.',
  icon:'M6 58v-4h72v4zM10 52V36h5v16zM22 52V36h5v16zM57 52V36h5v16zM69 52V36h5v16zM35 52V38h14v14zM6 34v-4h72v4zM12 28l12-8v8zM72 28l-12-8v8zM33 28V17h18v11zM30 15q12-13 24 0zM40 5h4v4h-4z',
  start:[70,104,760,0],centre:[-270,60],radius:900,map:900,zoom:.34,shadow:[-250,20,620],dusty:'#c98a66',mapSide:'#b8775a',haze:.95,ceiling:330,
  times:{morning:{az:150,el:48},day:{az:172,el:58}},
  title:{c:[0,19,0],r:66,y:16,a:-8,w:2.6,span:20},
  animal:{kind:'camel',one:'Camel',many:'camels',fact:'Camels carried spices and silk through Petra long ago.'},
  stops:[{photo:1,p:[40,84,262],r:34,ground:[47,268],gr:9,tall:70,name:'the secret canyon',show:{c:[44,12,262],r:46,y:10,a:12,w:2.4,span:6}},
    {photo:0,p:[0,38,40],r:32,ground:[0,30],gr:13,name:'the Treasury',show:{c:[0,19,0],r:56,y:14,a:0,w:2.8,span:22}},
    {photo:4,p:[-88,42,28],r:28,ground:[-92,22],gr:13,name:'the coloured rock',show:{c:[-96,22,-14],r:44,y:16,a:10,w:2.8,span:18}},
    {photo:2,p:[-232,36,4],r:32,ground:[-232,2],gr:14,name:'the theatre',show:{c:[-232,8,38],r:72,y:32,a:180,w:2.8,span:24}},
    {photo:3,p:[-640,92,-452],r:36,ground:[-636,-462],gr:16,name:'the Monastery',show:{c:[-640,64,-505],r:80,y:58,a:8,w:2.6,span:24}}],
  animals:[[-19,null,24,130],[22,null,34,230],[56,null,520,200],[-150,null,14,80],[-262,null,-34,20],[-352,null,-6,100],[-470,null,-92,60],[-560,null,-20,180],[-545,null,-255,150],[-614,null,-462,90]],
  rings:[[60,60,560],[20,88,440],[30,92,330],[10,92,210],[0,60,96],[-60,44,34],[-150,46,0],[-240,44,-12],[-360,48,-50],[-480,56,-90],[-556,76,-260],[-600,92,-400]],
  coins:[[[52,1.2,480],[30,1.2,432],5],[[-14,1.2,385],[10,1.2,335],6],[[50,1.2,286],[40,1.2,240],5],[[-20,1.2,166],[4,1.2,118],5],[[-120,1.2,10],[-230,1.2,-14],10],[[-340,1.2,-44],[-470,1.2,-62],12],[[-558,1.2,-192],[-534,1.2,-256],6]],coinsLow:1,
  land:(x,z)=>H?H(x,z):0,home:[0,34],
  life:{people:(i,r)=>{const k=i%4;return k===0?{x:-26+r()*52,z:18+r()*30,dx:1,dz:0,lo:-26,hi:26}:k===1?{x:-330-r()*200,z:-46-r()*44,dx:1,dz:0,lo:-540,hi:-320}:k===2?{x:-262+r()*60,z:-20+r()*40,dx:1,dz:0,lo:-275,hi:-195}:{x:-650+r()*50,z:-486+r()*36,dx:1,dz:0,lo:-664,hi:-600}},
    flocks:[[26,'#2d2a30',.75,(i,r)=>({cx:[0,-260][i%2],cz:[70,0][i%2],r:60+r()*50,h:84+r()*24,b:6,w:.14*(i%2?1:-1),p:i*.05+r()*.4})]],balloons:[[-90,150,-120],[170,170,240],[-330,140,170],[-520,190,-260],[60,180,520]]},
  async build({tx,mats,tier,world,solid,step,flora:F,std,T}){
    await step(12,'Cutting the canyon');const gm=groundMat(tx,{rock:'#ffdcc4',sand:'#ffcfa2',lift:1.75,grass:'#d8c48c',forest:'#c9b47c',bands:1,soft:.55}),cm=groundMat(tx,{rock:'#ffe2cc',bands:1,scale:.62,soft:.86});
    H=makeGround({f:shape,paint:(x,z,y,sl)=>{const d=ways(x,z)[0],flat=1-S(.35,.9,sl);return[flat*Math.max(0,fuzz(x,z,50))*.35*(d>10?1:.3),0,1-flat+(d>4?.45:0),flat,1-.28*(d<1&&d>-9&&z>70&&z<440?1:0)]},inner:700,step:tier?5:8,reach:3400,cx:-300,cz:40,grow:1.12},gm,world);
    await step(34,'Carving the Treasury');const g=new Geo(),c2=new Geo();front(g,c2,[0,-2],1,0,false);front(g,c2,[MON[0],MON[1]-2],1.24,44,true);
    // tomb fronts along the street, with stepped tops
    const tomb=(x,z,a,w,h,y=0)=>{const Fm={o:[x,z],a},C='carve',b=(u,yy,d,ww,hh,l)=>g.box(C,...g.at(Fm,u,y+yy,d),ww,hh,l,{a});const ho=[[-w*.13,y+.3],[w*.13,y+.3],[w*.13,y+h*.42],[-w*.13,y+h*.42]];g.reveal(C,Fm,ho,0,-2,1,1,.4);g.face('dark',Fm,ho,[],-2);g.face(C,Fm,[[-w/2,y-1],[w/2,y-1],[w/2,y+h],[-w/2,y+h]],[ho],0);for(const s of[-1,1]){g.quad(C,...(q=>s>0?q:[q[1],q[0],q[3],q[2]])([g.at(Fm,s*w/2,y-1,0),g.at(Fm,s*w/2,y-1,-14),g.at(Fm,s*w/2,y+h,-14),g.at(Fm,s*w/2,y+h,0)]),.8);b(s*w*.44,h*.4,.2,w*.09,h*.8,.5);b(s*w*.18,h*.22,.15,w*.05,h*.44,.35)}b(0,h*.82,.3,w*1.03,.7,.9);b(0,h*.46,.2,w*.46,.5,.6);b(0,h+.1,-6.4,w*1.06,.8,14.4);for(const s of[-1,1])for(let i=0;i<4;i++)b(s*(w*.44-i*w*.105),h+.9+i*1.05,-1.2,w*.105,1.1+0*i,2.6),i<3&&b(s*(w*.44-(i+1)*w*.105),h+.9+i*1.05,-1.2,w*.105,1.1,2.6);solid.turned(...g.at(Fm,0,0,-7).filter((_,i)=>i!==1),w,13.6,a*rad,y+h+4)};
    [[-134,-13,8,11,15],[-149,-20,14,10,13],[-166,-33,8,13,18],[-186,-41,6,11,14],[-206,-52,6,14,20],[-228,-62,4,12,15],[-250,-66,2,15,22],[-276,-74,2,12,16],[-298,-84,8,15,19]].forEach(a=>tomb(...a));[[-128,36,186,11,14],[-150,31,190,12,17],[-172,26,184,10,13]].forEach(a=>tomb(...a));[[-380,-124,8,20,26],[-412,-130,4,24,32],[-444,-136,4,18,24]].forEach(a=>tomb(...a));
    // theatre: rows of seats in a half circle, looking north
    for(let k=0;k<17;k++){const r=17+k*1.82,y=k*1.29,n=40,p=(i,q)=>{const t=i/n*Math.PI;return[TH.x+Math.cos(t)*q,TH.z+Math.sin(t)*q]};for(let i=0;i<n;i++){const a=p(i,r),b=p(i+1,r),c=p(i+1,r+1.95),d=p(i,r+1.95);g.quad('carve',[a[0],y-.6,a[1]],[b[0],y-.6,b[1]],[b[0],y+1.05,b[1]],[a[0],y+1.05,a[1]].map(v=>v),[.6,.6,1,1]);if(i%8!==4)g.quad('carve',[b[0],y+1.05,b[1]],[a[0],y+1.05,a[1]],[d[0],y+1.05,d[1]],[c[0],y+1.05,c[1]])}}
    for(let i=0;i<7;i++){const x=TH.x-15+i*5;g.box('carve',x,.6,TH.z-7,4.4,1.6,1.6);if(i%2)g.turn('carve',x,TH.z-7,[[.55,1.3],[.5,1.6],[.42,4.6+i%3],[.6,5+i%3]],12)}
    solid.fn(TH.x-50,TH.x+50,TH.z,TH.z+50,(x,z)=>{const e=Math.hypot(x-TH.x,z-TH.z);return e>17&&e<49?(e-17)*.71+1:-1e9});
    // the column street
    for(let x=-352;x>-520;x-=1){}const road=(x)=>-52-(x+340)*-.075;for(let i=0;i<34;i++){const x=-344-i*5.4,z=road(x);g.quad('slabs',[x-5.5,.16,road(x-5.5)+5],[x,.16,z+5],[x,.16,z-5],[x-5.5,.16,road(x-5.5)-5],.95)}
    for(let i=0;i<18;i++)for(const s of[-1,1]){const x=-350-i*10,z=road(x)+s*8,h=(i*7+s*3)%5<2?2.6:(i*5+s)%7===0?4.4:7.6,b=0;g.box('carve',x,.4,z,1.7,.9,1.7);g.turn('carve',x,z,[[.72,.8],[.66,1.2],[.56,h-.7],...(h>7?[[.8,h-.3],[.95,h]]:[[.5,h-.4]])],14);solid.cyl(x,z,.9,h,true);if(h>7&&i%4===1&&s<0)g.box('carve',x-5,h+.4,road(x-5)+s*8,11.6,.8,1.4)}
    // great arch and the old temple at the end of the street
    {const x=-545,z=road(-545);for(const s of[-1,0,1]){const Fm={o:[x+3,z],a:90},w=s?3.4:5,h=s?6.6:9.4,u=s*7.4}const Fa=[90,270],ho=[[-2.7,2.7,8.6],[-9.6,-6,6],[6,9.6,6]].map(([a,b,t])=>{const r=(b-a)/2,q=[[a,0],[b,0]];for(let i=0;i<=8;i++){const e=i/8*Math.PI;q.push([(a+b)/2+Math.cos(e)*r,t-r+Math.sin(e)*r])}return q});for(const a of Fa){const Fm={o:[x+(a===90?2:-2),z],a};for(const h of ho)g.reveal('carve',Fm,h,0,-2,1,1,.6);g.face('carve',Fm,[[-12,-.5],[12,-.5],[12,8],[5,8.4],[4,11],[-4,11],[-5,9],[-12,7.6]],ho)}g.box('carve',x,11.2,z,4.6,.6,8.6).box('carve',x,7.9,z+8.6,4.4,.5,7).box('carve',x,7.7,z-8.6,4.4,.5,7);for(const s of[-1,1])g.box('carve',x,3.7,z+s*12,4,8,.4);for(const[u,w]of[[-10.9,2.4],[-4.35,3],[4.35,3],[10.9,2.4]])solid.box(x-2,x+2,z+u-w/2,z+u+w/2,10,true);solid.box(x-2,x+2,z-12,z+12,11.6,false).hollow=true;
      const X=-606,Z=-104;g.box('carve',X,1.2,Z,34,2.4,34);for(const[a,b,w,l,h]of[[0,-14,28,3,21],[-13,0,3,28,18],[13,0,3,28,14],[0,2,24,2.4,16]])g.box('carve',X+a,2.4+h/2,Z+b,w,h,l);for(const u of[-9,-3,3,9])g.turn('carve',X+u,Z+13,[[1.3,2.4],[1.2,3],[1,5+Math.abs(u)%4*2]],14);solid.box(X-17,X+17,Z-17,Z+17,21)}
    mats.carve=cm;mats.slabs=std(tx.pale,{color:'#e2b392'});mats.rock2=gm;
    // both stone materials read a four-way mix: all rock here
    const rocky=grp=>grp.traverse(o=>{if(o.isMesh&&(o.name==='carve'||o.name==='rock')){const n=o.geometry.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a[i*4+2]=1;o.geometry.setAttribute('splat',new T.BufferAttribute(a,4))}});
    rocky(g.mesh({...mats,rock:gm},world));rocky(c2.mesh({...mats,rock:gm},world));solid.box(-15,15,-14,.6,42);solid.box(MON[0]-20,MON[0]+20,MON[1]-16,MON[1]+1.4,97);
    // lanterns and tents
    await step(52,'Lighting the lanterns');const p=new Geo(),lamp=(x,z)=>{const y=H(x,z);p.box('lantern',x,y+.32,z,.34,.5,.34,{tx:.8,tz:.8});p.box('dark',x,y+.62,z,.4,.08,.4)};const L=[...SIQ.slice(1),...OUT.slice(1,9)];for(let i=1;i<L.length;i++){const[a,b,w]=L[i-1],[c,d,w2]=L[i],n=Math.max(1,Math.hypot(c-a,d-b)/9|0),l=Math.hypot(c-a,d-b)||1;for(let k=0;k<n;k++){const t=k/n,W=Math.min(12,(w+(w2-w)*t)-1.6),s=k%2?1:-1;lamp(a+(c-a)*t-(d-b)/l*W*s,b+(d-b)*t+(c-a)/l*W*s)}}for(let i=0;i<90;i++)lamp(-22+(i%15)*3.1,9+(i/15|0)*2.2);
    const tent=(x,z,a,c)=>{const y=H(x,z),Fm={o:[x,z],a},q=(u,h,d)=>g3.at(Fm,u,y+h,d);g3.quad(c,q(-4,2.2,3),q(4,2.2,3),q(4,3.2,0),q(-4,3.2,0)).quad(c,q(4,2.2,-3),q(-4,2.2,-3),q(-4,3.2,0),q(4,3.2,0));for(const u of[-4,0,4])for(const d of[-3,3])g3.bar('wood',q(u,-.2,d),q(u,2.3,d),.1);g3.quad(c,q(4,0,-3),q(-4,0,-3),q(-4,2.2,-3),q(4,2.2,-3),.8);g3.box('rug',...q(0,.08,.4),7,.12,4.6,{a});g3.box('wood',...q(-1.6,.5,-1.4),3,.8,1,{a});for(let i=0;i<5;i++)g3.box(['gold','beak','sky','pink','leafy'][i],...q(-2.8+i*.6,1.05,-1.4),.32,.4,.32,{a,tx:.7,tz:.7});solid.turned(x,z,8.4,6.4,a*rad,y+3.2)},g3=p;tent(-27,38,120,'cloth2');tent(27,16,250,'awning');tent(-100,24,170,'goat');tent(-330,4,190,'cloth2');tent(-390,0,185,'awning');tent(-450,-2,180,'goat');tent(-660,-440,140,'cloth2');tent(90,500,220,'cloth2');tent(20,540,150,'goat');p.mesh(mats,world);
    // a few hardy trees and bushes
    const tr=[],bu=[],pal=[],r=F.r;F.scatter(tier?60:30,[-900,-280,-150,40],.55,.9,tr,(x,z)=>ways(x,z)[0]<-24&&Math.abs(z-road(x))>16&&Math.hypot(x+606,z+104)>32&&Math.hypot(x+545,z-road(-545))>18);F.scatter(tier?420:160,[-900,200,-560,660],.5,1.3,bu,(x,z)=>{const d=ways(x,z)[0];return d>-60&&d<-3||d>30});for(const[x,z]of[[95,560],[110,600],[30,590],[-700,-30],[-720,-60],[-690,-10]])pal.push(F.at(x,z,1));
    F.tree(tr,{hue:-.03});F.bush(bu,{hue:-.05});F.palm(pal);for(const t of tr)solid.tree(t);
    for(const[x,z,s]of[[-36,26,2.2],[40,470,3],[-140,-2,1.6],[-300,-10,2.4],[-575,-150,2]]){}}};
