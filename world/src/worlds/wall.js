// The Great Wall at Mutianyu, China. The hills are real measured heights and the line of the wall was traced from a satellite picture. +x east, +z south
import{Geo,rad}from'../geo.js';
import{makeGround,groundMat,readHeights,fuzz}from'../ground.js';
const LINE=[[-522,833],[-473,766],[-427,715],[-471,687],[-482,605],[-473,533],[-413,482],[-358,420],[-300,391],[-271,296],[-240,196],[-191,133],[-162,67],[-104,33],[-53,-9],[0,0],[29,-67],[69,-149],[102,-240],[96,-313],[129,-376],[156,-431],[155,-540],[196,-613],[278,-689]].map(([e,n])=>[e,-n]);
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};let H=null;
// points about 5 m apart along a smooth line
const PTS=(()=>{const o=[],n=LINE.length,at=i=>LINE[Math.min(n-1,Math.max(0,i))],c=(p,q,r,t,u)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-t+u*(3*(q-r)+t-p)));for(let i=0;i<n-1;i++){const m=Math.round(Math.hypot(LINE[i+1][0]-LINE[i][0],LINE[i+1][1]-LINE[i][1])/5);for(let j=0;j<m;j++)o.push([0,1].map(k=>c(at(i-1)[k],at(i)[k],at(i+1)[k],at(i+2)[k],j/m)))}o.push(LINE[n-1]);
  for(let k=0;k<6;k++)for(let i=1;i<o.length-1;i++)o[i]=[0,1].map(a=>(o[i-1][a]+o[i][a]*2+o[i+1][a])/4);return o})(),NP=PTS.length;
const TOWERS=[4,34,62,92,120,150,177,205,235,262,290,316,NP-5].filter((v,i,a)=>v<NP-4||i===a.length-1),W=3.7;// W = half the width of the road on top
let Y=null;const near=(x,z)=>{let b=0,d=1e9;for(let i=0;i<NP;i++){const e=(PTS[i][0]-x)**2+(PTS[i][1]-z)**2;if(e<d){d=e;b=i}}return[b,Math.sqrt(d)]};
const dir=i=>{const a=PTS[Math.max(0,i-1)],b=PTS[Math.min(NP-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},side=(i,u)=>{const d=dir(i);return[PTS[i][0]-d[1]*u,PTS[i][1]+d[0]*u]};
const head=i=>{const d=dir(i);return Math.atan2(d[0],-d[1])/rad};
const P=(i,u=0)=>[...side(i,u)],mid=k=>TOWERS[k];
const T5=TOWERS[5],T7=TOWERS[7],SIG=TOWERS[9];
export default{key:'wall',name:'Great Wall',country:'China',blurb:'Drive along the top of the wall, through its watchtowers, and soar over the green mountains.',
  icon:'M2 60q10-16 22-14 10 2 16-10 6-10 18-8 14 2 22-14v14q-8 12-22 11-10-1-15 8-7 14-20 12-10-1-17 12zM16 47V33h-2v-6h4v3h4v-3h4v3h4v-3h4v6h-2v13zM54 29V15h-2V9h4v3h4V9h4v3h4V9h4v6h-2v13z',
  start:[330,190,560,-40],centre:[-120,-60],radius:1250,map:1000,zoom:.3,shadow:[-120,-60,900],dusty:'#7f8f63',mapSide:'#4f6f38',haze:.95,ceiling:640,
  title:{c:[-60,35,-20],r:190,y:52,a:140,w:2.6,span:26},
  animal:{kind:'panda',one:'Panda',many:'pandas',fact:'Real wild pandas live far away, in bamboo forests in the south-west of China.'},
  stops:[],animals:[],rings:[],coins:[],
  land:(x,z)=>H?H(x,z):0,road:(x,z)=>{let[i]=near(x,z);i=Math.min(NP-8,Math.max(7,i));return[...PTS[i],head(i)]},home:[0,0],
  life:{people:(i,r)=>{const k=8+(r()*(NP-16)|0),d=dir(k),X=Math.abs(d[0])>Math.abs(d[1]),p=P(k,(r()<.5?-1:1)*(1.8+r()*1.2));return{x:p[0],z:p[1],dx:X?1:0,dz:X?0:1,lo:(X?p[0]:p[1])-1.6,hi:(X?p[0]:p[1])+1.6}},
    flocks:[[40,'#f5f5f0',.7,(i,r)=>({cx:[-160,60,-380][i%3],cz:[-120,120,-480][i%3],r:70+r()*40,h:150+r()*50,b:6,w:.13*(i%2?1:-1),p:i*.05+r()*.4})]],balloons:[[-260,210,60],[180,190,-120],[60,230,380],[-520,250,-240]],
    tick(dt,t,L,cam,night){const s=this.smoke;if(!s)return;this.lamps[0].emissiveIntensity=this.lamps[1].emissiveIntensity;s.k=(s.k||0)+dt*9;while(s.k>1){s.k--;const q=L.spark(s.x+(Math.random()-.5),s.y,s.z+(Math.random()-.5),.9+Math.random()*.8,3.6+Math.random()*1.4,-.4,5.5,2.6,night?'#30333c':'#6e6a68',-.12,.12);q.grow=2.6;const f=L.spark(s.x+(Math.random()-.5)*1.2,s.y-1,s.z+(Math.random()-.5)*1.2,0,2.6,0,.6,1.5,'#ff8a1f',0);f.glow=4}}},
  async build({tx,mats,tier,world,solid,step,flora:F,std}){
    const raw=readHeights(window.HEIGHTS.wall),R=1480,hgt=(x,z)=>raw(Math.max(-R,Math.min(R,x)),Math.max(-R,Math.min(R,z)));
    // height of the road on top: follows the ridge, soft, and level inside each tower
    Y=PTS.map(([x,z])=>hgt(x,z)+7);for(let k=0;k<26;k++)Y=Y.map((v,i)=>((Y[i-1]??v)+v*2+(Y[i+1]??v))/4);for(let i=0;i<NP;i++){for(const t of TOWERS){const k=1-S(1.5,6,Math.abs(i-t));if(k)Y[i]=Y[i]*(1-k)+Y[t]*k}}
    const y0=Y.slice();for(let i=1;i<NP-1;i++)if(!TOWERS.some(t=>Math.abs(t-i)<2))Y[i]=(y0[i-1]+2*y0[i]+y0[i+1])/4;
    const T3=(i,up,u=0)=>{const p=P(i,u);return[p[0],Y[i]+up,p[1]]},g2=i=>P(i);
    const st=(photo,i,name,show,r=30)=>{const p=T3(i,24);return{photo,p,r,tall:70,ground:g2(i),groundY:Y[i],gr:11,name,show}};
    this.stops.push(st(0,64,'the long wall',{c:T3(70,6),r:95,y:Y[70]+34,a:200,w:2.6,span:26}),st(2,106,'the road on top',{c:T3(118,3),r:58,y:Y[106]+13,a:Math.round(180-head(112)+12),w:2.6,span:10}),st(3,T5,'the watchtower',{c:T3(T5,3),r:34,y:Y[T5]+11,a:60,w:2.6,span:22}),{...st(1,T7+12,'the mountain view',{c:T3(T7,0),r:240,y:Y[T7]+95,a:35,w:2.6,span:26}),p:T3(T7+12,48),r:42},st(4,SIG-9,'the smoke signals',{c:T3(SIG,9),r:62,y:Y[SIG]+20,a:125,w:2.6,span:24}));
    [[14,1],[48,-1],[80,1],[100,-1],[134,1],[163,-1],[190,1],[220,-1],[250,1],[300,-1]].forEach(([i,s])=>{const k=Math.min(i,NP-9),p=T3(k,.02,s*2.7);this.animals.push([p[0],p[1],p[2],180-head(k)+s*-90+180])});
    for(let i=0;i<12;i++){const k=Math.min(NP-6,12+i*Math.floor((NP-24)/11)),p=T3(k,24+i%3*7,(i%2?1:-1)*(8+i%4*7));this.rings.push(p)}
    for(let k=20;k<NP-30;k+=44)for(let j=0;j<9;j++)this.coins.push([T3(k+j,1.2),T3(k+j,1.2),1]);
    await step(12,'Shaping the mountains');
    H=makeGround({f:(x,z)=>{let y=hgt(x,z)+fuzz(x,z,90)*5;const[i,d]=near(x,z);if(d<60){const k=1-S(6,56,d);y=y*(1-k)+(Y[i]-6.4)*k;if(d<9)y=Math.min(y,Y[i]-4.6)}const o=Math.max(Math.abs(x),Math.abs(z));return y+S(1400,2600,o)*(60+fuzz(x,z,900)*420)},
      paint:(x,z,y,sl)=>{const d=near(x,z)[1],k=fuzz(x,z,60,1);return d<13?[1,.1,.1,.5+k,.95]:[Math.max(0,k*1.6),1,S(.95,1.4,sl)*1.4+Math.max(0,fuzz(x,z,140)-.2)*3,0,.92]},inner:1080,step:tier?9:14,reach:4600,cx:-120,cz:-60},groundMat(tx,{grass:'#c4d68a',forest:'#b9d484',rock:'#d9d2c4',sand:'#dcc9a4'}),world);
    await step(34,'Laying the bricks');mats.brick.color.set('#c9d2cc');mats.slab=std(tx.pale,{color:'#c9c0ae'});const g=new Geo(),v=(i,u,up)=>T3(i,up,u),q=(m,a,b,c,d,ao)=>g.quad(m,a,b,c,d,ao);
    const inT=i=>TOWERS.some(t=>i>=t-1&&i<t+1);
    for(let i=0;i<NP-1;i++){const j=i+1;q('slab',v(i,W,0),v(j,W,0),v(j,-W,0),v(i,-W,0),.95);for(const s of[-1,1]){const o=s*(W+.55),b=s*(W+1.5),n=s*W,f=(...a)=>s>0?a:[a[1],a[0],a[3],a[2]];q('brick',...f(v(j,b,-9.5),v(i,b,-9.5),v(i,o,.2),v(j,o,.2)),[.55,.55,1,1]);if(inT(i))continue;
        q('ashlar',...f(v(j,o+s*.12,-.25),v(i,o+s*.12,-.25),v(i,o+s*.12,.2),v(j,o+s*.12,.2)));q('brick',...f(v(j,o,.2),v(i,o,.2),v(i,o,1.15),v(j,o,1.15)));q('brick',...f(v(i,n,0),v(j,n,0),v(j,n,1.15),v(i,n,1.15)),[.7,.7,1,1]);q('ashlar',...f(v(j,o,1.15),v(i,o,1.15),v(i,n,1.15),v(j,n,1.15)));
        // teeth along the edge
        const a=v(i,s*(W+.27),1.15),c=v(j,s*(W+.27),1.15),h=Math.atan2(c[2]-a[2],-(c[0]-a[0]))/rad+180;for(const t of[.25,.75]){const x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t,z=a[2]+(c[2]-a[2])*t;g.box('brick',x,y+.36,z,1.5,.85,.55,{a:h}).box('ashlar',x,y+.82,z,1.6,.12,.66,{a:h})}}}
    // watchtowers: two open arches for the road, small windows, teeth on the roof
    const arc=(w,a,b,c=0)=>{const r=w/2,k=b-r,o=[[c-r,a],[c+r,a]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;o.push([c+Math.cos(t)*r,k+Math.sin(t)*r])}return o};
    TOWERS.forEach((t,n)=>{const c=PTS[t],b=Y[t],a0=180-head(t),B='brick',D=6.2,U=6.6,top=9.6;for(const f of[0,180]){const s=Math.sin((a0+f)*rad),k=Math.cos((a0+f)*rad),Fm={o:[c[0]+s*D,c[1]+k*D],a:a0+f},Fi={o:[c[0]+s*(D-1.6),c[1]+k*(D-1.6)],a:a0+f+180},ho=arc(W*2-.4,b,b+6.6);g.reveal(B,Fm,ho,0,-1.6,1,.95,.75);g.face(B,Fm,[[-U,b-10],[U,b-10],[U,b+top],[-U,b+top]],[ho],0,{shade:(u,y)=>y<b-6?.6:1});g.face(B,Fi,[[-U+1.2,b],[U-1.2,b],[U-1.2,b+7.4],[-U+1.2,b+7.4]],[ho],0,{ao:.62});for(const u of[-W-.05,W+.05])g.box('ashlar',...g.at(Fm,u,b+1.6,.12),.7,3.2,.4,{a:a0})}
      for(const f of[90,270]){const s=Math.sin((a0+f)*rad),k=Math.cos((a0+f)*rad),Fm={o:[c[0]+s*U,c[1]+k*U],a:a0+f},Fi={o:[c[0]+s*(U-1.4),c[1]+k*(U-1.4)],a:a0+f+180},ho=[-3.6,0,3.6].map(u=>arc(1.5,b+2.4,b+5,u));for(const h of ho)g.reveal(B,Fm,h,0,-1.4,1,1,.7);g.face(B,Fm,[[-D,b-10],[D,b-10],[D,b+top],[-D,b+top]],ho,0,{shade:(u,y)=>y<b-6?.6:1});g.face(B,Fi,[[-D+1.6,b],[D-1.6,b],[D-1.6,b+7.4],[-D+1.6,b+7.4]],ho.map(h=>h),0,{ao:.62})}
      g.box('ashlar',c[0],b+7.7,c[1],U*2+.5,.45,D*2+.5,{a:a0}).box('slab',c[0],b+8.3,c[1],U*2-.1,.9,D*2-.1,{a:a0});g.box('dark',c[0],b+7.42,c[1],U*2-2.4,.1,D*2-2.4,{a:a0});
      for(const f of[0,90,180,270]){const L=f%180?D:U,E=f%180?U:D,s=Math.sin((a0+f)*rad),k=Math.cos((a0+f)*rad),Fm={o:[c[0]+s*E,c[1]+k*E],a:a0+f};for(let u=-L+.8;u<=L-.7;u+=2.05)g.box(B,...g.at(Fm,u,b+top+.55,-.35),1.25,1.2,.7,{a:a0+f});g.box(B,...g.at(Fm,0,b+top-.45,-.35),L*2,.95,.7,{a:a0+f})}
      if(n%3===1||t===SIG-60){const x=c[0],z=c[1];g.box(B,x,b+10.6,z,7,3.6,5.6,{a:a0});const Fx={o:[x,z],a:a0},p=(u,y,d)=>g.at(Fx,u,y,d);for(const e of[-1,1]){const A=[p(-4.4*e,b+12.3,3.8*e),p(4.4*e,b+12.3,3.8*e),p(3.4*e,b+14.6,0),p(-3.4*e,b+14.6,0)];q('tile',...A);q('brick',p(-3.5*e,b+12.3,0),p(-3.5*e,b+12.3,0),p(-3.5*e,b+14.4,0),p(-3.5*e,b+14.4,0))}g.box('ashlar',x,b+14.65,z,7.2,.3,.5,{a:a0});for(const e of[0,180])g.rect('dark',{o:[x+Math.sin((a0+e)*rad)*2.82,z+Math.cos((a0+e)*rad)*2.82],a:a0+e},-.8,.8,b+9.1,b+11.4,.03)}
      solid.turned(c[0],c[1],U*2,D*2,a0*rad,b+(n%3===1?14.6:top+1.1),false).hollow=true});
    // signal fire
    {const c=PTS[SIG],b=Y[SIG]+9;g.turn('rubble',c[0],c[1],[[2.2,b-.3],[1.9,b+1.6],[1.5,b+1.7]],14);for(let i=0;i<7;i++)g.bar('wood',[c[0]+Math.cos(i)*1.3,b+1.4,c[1]+Math.sin(i)*1.3],[c[0]-Math.cos(i)*.3,b+3,c[1]-Math.sin(i)*.3],.22);this.life.smoke={x:c[0],y:b+3.4,z:c[1]}}
    // red lanterns and flags at the towers
    TOWERS.forEach((t,n)=>{for(const f of[0,180])for(const s of[-1,1]){const a=180-head(t)+f,Fm={o:[PTS[t][0]+Math.sin(a*rad)*6.6,PTS[t][1]+Math.cos(a*rad)*6.6],a},p=g.at(Fm,s*4.6,Y[t]+4.3,.3);g.turn('lant',p[0],p[2],[[.08,p[1]-.62],[.34,p[1]-.5],[.5,p[1]-.1],[.34,p[1]+.3],[.08,p[1]+.42]],12);g.bar('gold',[p[0],p[1]-.6,p[2]],[p[0],p[1]-1.1,p[2]],.07);g.bar('wood',[p[0],p[1]+.4,p[2]],g.at(Fm,s*4.6,p[1]+.9,-.4),.06)}if(n%2===0){const p=[PTS[t][0],Y[t]+9.6,PTS[t][1]],s=side(t,5.6);g.bar('wood',[s[0],p[1],s[1]],[s[0],p[1]+6.5,s[1]],.12);{g.quad('awning',[s[0],p[1]+4.2,s[1]+.02],[s[0]+2.6,p[1]+4.5,s[1]+.5],[s[0]+2.6,p[1]+6,s[1]+.5],[s[0],p[1]+6.4,s[1]+.02])}}});
    mats.lant=mats.lantern.clone();mats.lant.color.set('#e4281c');mats.lant.emissive.set('#ff2a10');this.life.lamps=[mats.lant,mats.lantern];
    g.mesh(mats,world);
    const X=[-900,860],Z=[-1100,1000];
    solid.path(PTS.map((p,i)=>[p[0],Y[i],p[1]]),W-.25);solid.path(PTS.map((p,i)=>[p[0],Y[i]+2,p[1]]),W+.9,false);
    await step(50,'Planting the forest');const tr=[],fir=[],far=[],bu=[],r=F.r,d=(x,z)=>near(x,z)[1];
    F.scatter(tier?900:380,[-640,420,-960,820],.8,1.35,tr,(x,z)=>{const q=d(x,z);return q>12&&q<44&&r()<.8},-999);F.scatter(tier?420:170,[-640,420,-960,820],.8,1.5,fir,(x,z)=>{const q=d(x,z);return q>13&&q<70},-999);F.scatter(tier?6200:2300,[X[0],X[1],Z[0],Z[1]],1.15,2,far,(x,z)=>d(x,z)>40,-999);F.scatter(tier?1500:600,[-2100,1900,-2100,2000],1.9,3,far,(x,z)=>x<X[0]||x>X[1]||z<Z[0]||z>Z[1],-999);F.scatter(tier?700:200,[-640,420,-960,820],.8,1.7,bu,(x,z)=>{const q=d(x,z);return q>8&&q<30},-999);
    const tw=(t,s=1)=>({...t,y:t.y-.6*s});F.tree(tr.map(t=>tw(t)),{hue:-.01});F.fir(fir.map(t=>tw(t)));F.wood(far.map(t=>tw(t,2)),{hue:-.015});F.bush(bu);
    for(const t of[...tr,...fir])solid.cyl(t.x,t.z,3*t.s,t.y+9*t.s,false)}};
