// Taj Mahal, India
import * as T from 'three';
import{Geo,rad}from'../geo.js';
import{buildTaj,buildGate,kiosk}from'./taj-model.js';
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const bankN=x=>-250+Math.sin(x*.004+1)*34+Math.sin(x*.013)*9,bankS=x=>Math.abs(x)<158?-59:-78+Math.sin(x*.006)*16-S(158,420,Math.abs(x))*18;
// height of the open land (without buildings)
function land(x,z){
  if(z>-52)return S(420,1500,Math.hypot(x,z-150))*3;
  const n=bankN(x),s=bankS(x),down=S(s+34,s-4,z),up=S(n+10,n-40,z);const inner=Math.abs(x)<156&&z>-60?0:down;
  return -16.5*inner*(1-up)+up*-1+Math.sin(x*.02+z*.03)*.5*up}
const inPath=(x,z)=>{const ax=Math.abs(x);return ax<10.5||ax>146||Math.abs(z-207)<9.5||z<66||z>350||Math.abs(ax-78)<3||Math.abs(z-136)<3||Math.abs(z-279)<3};


export default{key:'taj',name:'Taj Mahal',country:'India',blurb:'Fly over the river, drive through the garden and race a speedboat past the Taj Mahal.',
  icon:'M8 58V24h3v34zM73 58V24h3v34zM18 58V34h13v-6h22v6h13v24H48V44q-6-8-12 0v14zM42 2q1 5 6 9 9 7 4 15H32q-5-8 4-15 5-4 6-9z',
  start:[0,62,690,0],centre:[0,100],radius:1250,map:430,shadow:[0,150,330],dusty:'#a58a68',
  title:{c:[0,24,20],r:178,y:20,a:28,w:3.2,span:34},
  animal:{kind:'peacock',one:'Peacock',many:'peacocks',fact:'The peacock is the national bird of India.'},
  stops:[
  {photo:2,p:[0,46,372],r:34,name:'the Great Gate',show:{c:[0,15,372],r:62,y:15,a:205,w:3,span:16}},
  {photo:0,p:[0,26,262],r:30,name:'the garden',show:{c:[0,22,40],r:172,y:5.2,a:0,w:2.4,span:6}},
  {photo:3,p:[0,24,82],r:26,name:'the marble wall',show:{c:[3,13,28],r:26,y:12,a:18,w:3,span:20}},
  {photo:4,p:[72,40,72],r:28,name:'the tall tower',show:{c:[44.5,30,44.5],r:46,y:18,a:48,w:3,span:24}},
  {photo:1,p:[0,14,-172],r:34,dock:[100,-52],name:'the river',show:{c:[0,22,-10],r:225,y:-6.5,a:184,w:2.4,span:12}}],
  animals:[[0,1.55,199,180],[-60,.05,120,60],[88,.05,300,220],[-140,1.3,40,120],[112,1.55,-40,300],[30,7.05,44,30],[-14,null,-305,0],[70,.05,430,200],[-100,.05,250,90],[140,.15,345,230]],
  rings:[[0,34,300],[45,38,215],[95,34,110],[120,46,10],[78,58,-90],[0,52,-130],[-78,60,-90],[-122,48,10],[-95,36,110],[-40,30,200],[0,22,250],[0,82,60]],
  coins:[...[-1,1].flatMap(s=>[[[s*7.4,1.2,90],[s*7.4,1.2,180],8],[[s*7.4,1.2,235],[s*7.4,1.2,335],8],[[s*40,1.2,200.3],[s*130,1.2,200.3],6]]),[[0,52,600],[0,50,430],10],[[0,40,320],[0,34,240],6],[[-60,1.2,455],[60,1.2,455],8],[[-90,-12.2,-150],[130,-12.2,-150],12],[[-300,-12.2,-160],[-160,-12.2,-150],8]],
  land,water:(x,z)=>land(x,z)<-13.6?-13.4:null,boat:[60,-120,270],
  lawn:'step(10.9,ax)*step(ax,145.6)*step(9.7,abs(w.y-207.))*step(66.4,w.y)*step(w.y,348.6)*step(2.5,abs(ax-78.))*step(2.5,abs(w.y-136.))*step(2.5,abs(w.y-279.))',lawnNear:p=>Math.abs(p.x)<170&&p.z>40&&p.z<375,
  life:{people:(i,r)=>{const k=i%5;return k<2?{x:(r()<.5?-1:1)*(5.4+r()*3.6),z:70+r()*270,dx:0,dz:1,lo:70,hi:345}:k===2?{x:-130+r()*260,z:59.5+r()*5,dx:1,dz:0,lo:-140,hi:140}:k===3?{x:-110+r()*220,z:399+r()*110,dx:1,dz:0,lo:-112,hi:112}:{x:-44+r()*88,z:33+r()*12,dx:1,dz:0,lo:-42,hi:42}},
    flocks:[[46,'#3fae3a',.55,(i,r)=>{const k=i%3;return{cx:[-60,70,0][k],cz:[150,240,-10][k],r:46+k*16+r()*14,h:[26,34,64][k]+r()*9,b:4,w:[.17,-.14,.11][k],p:i*.05+r()*.5}}],[26,'#ffffff',.8,(i,r)=>({cx:-120+(i%2)*260,cz:-170,r:70+r()*30,h:10+r()*10,b:3,w:.09*(i%2?1:-1),p:i*.06+r()*.4})]],
    balloons:[[-150,120,110],[190,160,60],[-260,90,300],[90,185,-260],[300,130,340]],kites:[0,48,545],boats:[[-120,-13.35,-105,3],[60,-13.35,-190,-2.4],[190,-13.35,-98,2],[-320,-13.35,-120,2.6],[350,-13.35,-200,-2]],
    buffalo:[[-190,-104,.4],[-196,-101,2],[-184,-100,4],[205,-106,1],[212,-103,3.4],[199,-101,5]],jets:[...Array.from({length:10},(_,i)=>[0,78+i*12]),...Array.from({length:10},(_,i)=>[0,230+i*12])]},
  async build({tx,mats,tier,world,solid,step,flora:F,addWater}){
  await step(8,'Cutting the marble');buildTaj().mesh(mats,world);await step(30,'Building the Great Gate');buildGate().mesh(mats,world);await step(45,'Planting the garden');
  const g=world,geo=new Geo(),r=F.r;
  // ground sheet, finer near the middle
  {const n=tier?200:120,p=[],u=[],c=[],q=[];const f=t=>Math.sign(t)*(Math.abs(t)**1.9)*3400+t*200;
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=f(i/n*2-1),z=f(j/n*2-1)-40,y=land(x,z)-(Math.abs(x)<153&&z>-57&&z<392?.35:.02);p.push(x,y,z);u.push(x,-z);
      const wet=S(-9,-15,y),k=1-wet*.45,v=.86+.24*Math.sin(x*.011+Math.sin(z*.008)*2)*Math.sin(z*.013);c.push(k*v,k*v*(1-wet*.04),k*v*(1-wet*.12));if(i&&j){const e=j*(n+1)+i;q.push(e-n-2,e-1,e,e-n-2,e,e-n-1)}}
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(q);b.computeVertexNormals();const m=new T.Mesh(b,mats.soil);m.receiveShadow=true;world.add(m)}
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


  /* plants */
  const cyp=[],big=[],far=[],bushes=[],beds=[],palms=[],T1=F.at;
  for(const s of[-1,1]){for(const[z0,z1]of[[72,192],[224,346]])for(let z=z0;z<z1;z+=7.4){cyp.push({...T1(s*13.4,z,.82+r()*.16,.1),w:.9});if(tier||z%2<1)beds.push(T1(s*11.4,z+3.6,.8,.2),T1(s*11.4,z+1.4,.75,.2),T1(s*11.4,z+5.4,.75,.2))}
    for(let i=0;i<(tier?150:80);i++){const x=22+r()*122,z=72+r()*276;if(inPath(x,z)||x<24)continue;const o=T1(s*x,z,.62+r()*.62,0);if(big.every(b=>Math.hypot(b.x-o.x,b.z-o.z)>9.5))big.push(o)}
    for(let i=0;i<(tier?240:110);i++){const x=18+r()*126,z=70+r()*280;if(!inPath(x,z))bushes.push(T1(s*x,z,.6+r()*.7,0))}
    for(const z of[128,144,271,287])for(let x=24;x<140;x+=9)if(Math.abs(x-78)>5)beds.push(T1(s*x,z,1,0),T1(s*(x+2),z,.9,0))}
  const D=tier?1:.5;F.scatter(420*D,[-560,-170,-60,390],.8,1.5,far,(x,z)=>x<-172);F.scatter(420*D,[172,560,-60,390],.8,1.5,far);F.scatter(300*D,[-520,520,-640,-285],.8,1.5,far,(x,z)=>Math.abs(x)>150||z<-470);
  for(let x=-140;x<=140;x+=14)for(let z=-460;z<=-300;z+=14)if(Math.abs(x)>12&&r()>.25)far.push(T1(x+r()*3,z+r()*3,.6+r()*.3));
  F.scatter(1300*D,[-1900,1900,-1700,1900],1,1.9,far,(x,z)=>Math.abs(x)>560||z<-640||z>1300);F.scatter(46,[-300,300,390,900],.9,1.3,palms,(x,z)=>Math.abs(x)>18);for(const s of[-1,1])for(let z=392;z<520;z+=16)palms.push(T1(s*16,z,1,0));for(const s of[-1,1])for(let x=30;x<120;x+=22)for(const z of[410,436,474,500])big.push(T1(s*x,z,.8+r()*.3,0));
  F.cypress(cyp);F.tree(big);F.far(far);F.bush(bushes);F.bed(beds);F.palm(palms);
  /* town: flat-roofed houses along lanes */
  const houses=[];const add=(x,z,w,l,h,a)=>houses.push({x,z,w,l,h,a,y:land(x,z)});
  for(let i=-26;i<26;i++)for(let j=0;j<(tier?34:22);j++){const x=i*21+(r()-.5)*5+(j%2)*7,z=536+j*20+(r()-.5)*5;if(Math.abs(x)<13||r()<.14||(i%7===0))continue;add(x,z,11+r()*8,10+r()*7,6.4*(1+(r()*2.4|0)*.5),(r()-.5)*.12)}
  for(const s of[-1,1])for(let i=0;i<(tier?150:80);i++){const x=s*(620+r()*900),z=-40+r()*1100;add(x,z,12+r()*12,10+r()*10,3.2*(1+(r()*4|0)),r())}
  for(let i=0;i<(tier?90:50);i++){const x=(r()-.5)*2400,z=-760-r()*800;add(x,z,10+r()*12,10+r()*10,3.2*(1+(r()*3|0)),r())}
  F.houses(houses);
  /* water */
  addWater([[-3.3,3.3,67,191.6],[-3.3,3.3,222.4,347],[-148,-15.4,204,210],[15.4,148,204,210]],.24,{ripple:.055,scale:5,deep:'#1f3d3a',flow:[.012,.02],near:p=>p.z>48&&p.z<430&&Math.abs(p.x)<190&&p.y<150});
  addWater([[-2600,2600,-330,-50]],-13.4,{ripple:.12,scale:16,deep:'#5a6a55',flow:[.02,.006],near:p=>p.z<-52&&p.y<190,plain:true});addWater([[-8.2,8.2,198.8,215.2]],1.68,{ripple:.055,scale:5,deep:'#1f3d3a',flow:[.012,.02]});
  solid.box(-154,154,-58,58,1.28);solid.box(-48.6,48.6,-48.6,53,7);solid.box(-28.5,28.5,-28.5,28.5,38);solid.box(-11.4,11.4,-30,30,44);solid.cyl(0,0,15.5,75);for(const x of[-1,1])for(const z of[-1,1]){solid.cyl(x*17,z*17,7,56);solid.cyl(x*44.5,z*44.5,4.2,50)}
  for(const s of[-1,1]){solid.box(s*134-16,s*134+16,-29,29,23);for(const z of[-18.5,0,18.5])solid.cyl(s*136,z,8,41);solid.box(s*154.5-1.6,s*154.5+1.6,57,371,8);solid.box(Math.min(s*22,s*154),Math.max(s*22,s*154),369.5,372.5,8);solid.cyl(s*154,371,6.5,24);solid.box(s*157-8,s*157+8,194,220,14);solid.cyl(s*157,207,5,26);solid.box(s*126-5,s*126+5,389,521,6.5);for(const z of[-55,55])solid.cyl(s*151,z,5.5,16)}
  solid.box(-23,23,354,390,30);solid.box(-11,11,353,391,36);solid.box(-15,15,192,222,1.6);solid.box(-3.8,3.8,66,192,2.2,true);solid.box(-3.8,3.8,222,348,2.2,true);solid.box(-149,-15,203,211,2.2,true);solid.box(15,149,203,211,2.2,true);
  for(const h of houses)solid.cyl(h.x,h.z,Math.max(h.w,h.l)*.56,h.y+h.h);for(const t of big)solid.tree(t);for(const t of cyp)solid.cyl(t.x,t.z,.45,3,true)}};
