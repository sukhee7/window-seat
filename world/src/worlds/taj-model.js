// The Taj Mahal and its buildings at real size. +z is south (the garden), +x is east, y is up. Garden level is 0.
import{Geo,arch,rad}from'../geo.js';
const merlons=(g,mat,F,u0,u1,y,w=.8,h=1)=>{const n=Math.max(1,Math.round((u1-u0)/w)),s=(u1-u0)/n;for(let i=0;i<n;i++){const c=u0+(i+.5)*s,o=[[c-s*.42,y],[c+s*.42,y],[c+s*.42,y+h*.45],[c+s*.2,y+h*.75],[c,y+h],[c-s*.2,y+h*.75],[c-s*.42,y+h*.45]];g.face(mat,F,o,[],.1);g.face(mat,{o:[F.o[0],F.o[1]],a:F.a+180},o.map(([a,b])=>[-a,b]).reverse(),[],.1)}};
const onion=(g,mat,x,z,y,r,h,m=40)=>g.turn(mat,x,z,[[r*.9,0,.7],[r*.985,.06,.85],[r*1.05,.14],[r*1.085,.23],[r*1.07,.33],[r*1.01,.43],[r*.9,.53],[r*.745,.63],[r*.565,.72],[r*.385,.8],[r*.235,.87],[r*.12,.93],[r*.05,.975],[.01,1]].map(([a,t,s])=>[a,y+t*h,s]),m);
const lotus=(g,mat,x,z,y,r,h,n=16)=>{for(const[k,o]of[[1,0],[.8,.5]])for(let i=0;i<n;i++){const a=(i+o)/n*2*Math.PI,s=Math.sin(a),c=Math.cos(a),t=Math.PI/n*1.1,P=(ra,da,yy)=>[x+Math.sin(a+da)*ra,yy,z+Math.cos(a+da)*ra];g.quad(mat,P(r*k*1.02,-t,y+h*(1-k)),P(r*k*1.02,t,y+h*(1-k)),P(r*k*.62,t*.7,y+h*(.55+(1-k))),P(r*k*.62,-t*.7,y+h*(.55+(1-k))))}
  g.turn(mat,x,z,[[r*.72,y+h*.3],[r*.62,y+h*.7],[r*.3,y+h],[r*.12,y+h*1.25]],24)};
const spire=(g,x,z,y,h)=>g.turn('gold',x,z,[[.09,0],[.035,.12],[.1,.2],[.115,.26],[.09,.32],[.03,.4],[.065,.47],[.075,.51],[.05,.56],[.02,.64],[.04,.69],[.02,.74],[.001,1]].map(([a,t])=>[a*h,y+t*h]),16);
// small domed pavilion
export function kiosk(g,col,dome,x,z,y,r,h,m=8){
  for(let i=0;i<8;i++){const t=(i+.5)*Math.PI/4,px=x+Math.sin(t)*r*.84,pz=z+Math.cos(t)*r*.84;g.turn(col,px,pz,[[r*.13,y,.8],[r*.13,y+h*.05],[r*.085,y+h*.09],[r*.07,y+h*.42],[r*.13,y+h*.5,.8]],m);
    const a=i*45,F={o:[x+Math.sin(a*rad)*r*.8,z+Math.cos(a*rad)*r*.8],a},w=r*.64;const o=arch(w*.86,y+h*.1,y+h*.52,0,6),top=y+h*.6;
    g.face(col,F,[[-w/2,y+h*.4],[-w*.43,y+h*.4],...o.slice(2).reverse().filter(p=>p[1]>y+h*.4),[w*.43,y+h*.4],[w/2,y+h*.4],[w/2,top],[-w/2,top]],[],0);g.face(col,{o:F.o,a:a+180},[[-w/2,y+h*.5],[w/2,y+h*.5],[w/2,top],[-w/2,top]],[],.03,{ao:.55})}
  g.turn(col,x,z,[[r*.8,y+h*.57,.45],[r*1.3,y+h*.55,.6],[r*1.32,y+h*.58],[r*.95,y+h*.66],[r*.9,y+h*.72]],m*3);
  onion(g,dome,x,z,y+h*.7,r*.84,r*1.45,m*4);lotus(g,dome,x,z,y+h*.7+r*1.12,r*.42,r*.3,8);spire(g,x,z,y+h*.7+r*1.4,r*.95)}
// arched recess with a carved screen or a dark door behind
function niche(g,F,cx,w,y0,y1,deep,{wall='marble',back='marble',screen='jali',k=.8,door=.62,hole=true}={}){
  const line=arch(w,y0,y1,cx),in1=g.reveal(wall,F,line,0,-deep,k,.98,.52),bw=w*k,by=y0+(y1-y0)*(k+(1-k)*.45),d2=arch(bw*door,y0,y0+(by-y0)*door*1.08,cx);
  const up=hole&&by-y0>9?[arch(bw*door*.72,y0+(by-y0)*.74,y0+(by-y0)*.92,cx,8)]:[];
  g.face(back,F,in1,[d2,...up],-deep,{shade:(u,y)=>.46+.2*Math.max(0,(y1-y)/(y1-y0))});
  for(const o of[d2,...up]){g.reveal(back,F,o,-deep,-deep-w*.09-.25,1,.5,.36);g.face(screen,F,o,[],-deep-w*.09-.25,{ao:.62})}
  return line}
// a wall bay: border, flower corners and recess. Returns the opening to cut from the wall
function bay(g,F,cx,W,y0,y1,w,deep,o={}){
  const band=o.band??.42,ay=y1-band-.55,line=niche(g,F,cx,w,y0,ay,deep,o);if(o.frame!==false)g.frame(o.strip||'band',F,cx-W/2,cx+W/2,y0,y1,band,.07);
  const a0=cx-w/2-.02,a1=cx+w/2+.02,sp=ay-w*.72,top=y1-band;const c=line.slice(2).reverse();// corner flowers sit over the arch
  if(o.flowers!==false)g.face('spandrel',F,[[a0,top],[a0,sp],...c,[a1,sp],[a1,top]],[],.03,{uv:(u,y)=>[(u-a0)/(a1-a0),1-(top-y)/(top-sp)]});return line}

export function buildTaj(){
  const g=new Geo(),B=7,h=28.5,c=20,W=31,M='marble';
  // river terrace and white platform
  g.box('red',0,-6.2,0,308,14.8,116,{low:.8});g.box('paving',0,1.24,0,307,.08,115);
  for(const s of[-1,1])for(let i=-18;i<=18;i++){const F={o:[i*8.3,s*58],a:s>0?0:180};if(s>0&&Math.abs(i)<1)continue;const y0=s>0?-.4:-13,y1=s>0?1:0;g.frame('pale',F,-3.4,3.4,y0+.3,y1-.1,.16,.07,true)}
  for(const a of[0,90,180,270]){const F={o:[Math.sin(a*rad)*48,Math.cos(a*rad)*48],a},holes=[];
    for(let i=-8;i<=8;i++)if(i||a){const o=arch(4,1.7,B-1.2,i*5.4);g.reveal(M,F,o,0,-.45,.96,1,.75);g.face(M,F,arch(3.84,1.7,B-1.36,i*5.4),[],-.45,{ao:.78});holes.push(o)}
    g.face(M,F,[[-48,1.2],[48,1.2],[48,B-.55],[-48,B-.55]],holes,0,{shade:(u,y)=>y<1.5?.72:1})}
  g.box(M,0,B-.28,0,97.6,.56,97.6);g.prism('floor',[[-48.6,48.6],[48.6,48.6],[48.6,-48.6],[-48.6,-48.6]],B-.05,B+.02);
  for(const a of[0,90,180,270]){const F={o:[Math.sin(a*rad)*48.5,Math.cos(a*rad)*48.5],a};for(let i=-24;i<24;i++)g.face('jali',F,[[i*2+.1,B+.1],[i*2+1.9,B+.1],[i*2+1.9,B+.85],[i*2+.1,B+.85]],[],0);g.box(M,...(p=>[p[0],B+.95,p[2]])(g.at(F,0,0,0)),a%180?.22:97,.16,a%180?97:.22)}
  // front stair block
  g.box(M,0,3.9,50.6,11,5.4,5.2);for(const s of[-1,1])for(let i=0;i<14;i++)g.box(M,s*(6+i*.42),1.2+(B-1.2)*(1-i/14)/2,50.4,.44,(B-1.2)*(1-i/14),3.4,{low:.8});
  // main building: a 57 m square with cut corners
  const base=1.9;
  for(const a of[0,90,180,270]){const F={o:[Math.sin(a*rad)*h,Math.cos(a*rad)*h],a},P={o:[Math.sin(a*rad)*(h+1.4),Math.cos(a*rad)*(h+1.4)],a};
    // tall central gateway
    const gate=arch(14,B+.05,W-.9),y2=W+5.8;niche(g,P,0,14,B+.05,W-.9,7.4,{k:.74,door:.56});
    g.face(M,P,[[-11.4,B],[11.4,B],[11.4,y2],[-11.4,y2]],[gate],0,{shade:(u,y)=>y<B+.4?.8:1});
    g.frame('band',P,-10.5,10.5,B+base,y2-1.1,1.15,.12);g.frame('band',P,-8.3,8.3,B+base,W+1.35,.72,.09);
    {const ay=W-.9,sp=ay-14*.72,t=W+.6,ln=arch(14,B,ay).slice(2).reverse();g.face('spandrel',P,[[-7.02,t],[-7.02,sp],...ln,[7.02,sp],[7.02,t]],[],.04,{uv:(u,y)=>[(u+7.02)/14.04,1-(t-y)/(t-sp)]})}
    for(const s of[-1,1]){g.quad(M,g.at(P,s*11.4,B,s>0?0:-7),g.at(P,s*11.4,B,s>0?-7:0),g.at(P,s*11.4,y2,s>0?-7:0),g.at(P,s*11.4,y2,s>0?0:-7));g.face('panel',P,[[s*9.25-1.15,B+.1],[s*9.25+1.15,B+.1],[s*9.25+1.15,B+1.75],[s*9.25-1.15,B+1.75]],[],.06,{uv:(u,y)=>[(u-s*9.25)/2.3+.5,(y-B-.1)/1.65]});
      const q=g.at(P,s*11.4,0,0);g.turn(M,q[0],q[2],[[.62,B],[.62,B+1],[.42,B+1.3],[.42,y2+1.4],[.78,y2+1.7],[.5,y2+2.4],[.55,y2+3],[.3,y2+3.8],[.02,y2+5.2]],12)}
    g.quad(M,g.at(P,-11.4,y2,0),g.at(P,11.4,y2,0),g.at(P,11.4,y2,-7),g.at(P,-11.4,y2,-7));g.quad(M,g.at(P,11.4,W,-7),g.at(P,-11.4,W,-7),g.at(P,-11.4,y2,-7),g.at(P,11.4,y2,-7),.9);
    merlons(g,M,P,-11.2,11.2,y2,.95,1.15);
    // two floors of recesses on each side
    for(const s of[-1,1]){const u0=s>0?11.4:-c,u1=s>0?c:-11.4,cx=s*15.7,holes=[bay(g,F,cx,7.7,B+base,B+12.1,6,3.4,{}),bay(g,F,cx,7.7,B+12.9,W-.9,6,3.4,{})];
      g.face(M,F,[[u0,B],[u1,B],[u1,W],[u0,W]],holes,0,{shade:(u,y)=>y<B+.4?.8:1});
      for(let k=-1;k<=1;k++)g.face('panel',F,[[cx+k*2.5-1.15,B+.1],[cx+k*2.5+1.15,B+.1],[cx+k*2.5+1.15,B+1.72],[cx+k*2.5-1.15,B+1.72]],[],.05,{uv:(u,y)=>[(u-cx-k*2.5)/2.3+.5,(y-B-.1)/1.62]});
      g.box(M,...(q=>[q[0],W+.3,q[2]])(g.at(F,(u0+u1)/2,0,0)),a%180?1.2:u1-u0+.6,.6,a%180?u1-u0+.6:1.2,{low:.7});merlons(g,M,F,u0,u1,W+.6)}
    // cut corner
    const q=(h+c)/2,D={o:[Math.sin((a+45)*rad)*q*Math.SQRT2,Math.cos((a+45)*rad)*q*Math.SQRT2],a:a+45},w=(h-c)*Math.SQRT2/2;
    const H=[bay(g,D,0,9.8,B+base,B+12.1,7,3.6,{}),bay(g,D,0,9.8,B+12.9,W-.9,7,3.6,{})];g.face(M,D,[[-w,B],[w,B],[w,W],[-w,W]],H,0,{shade:(u,y)=>y<B+.4?.8:1});
    for(let k=-1;k<=1;k++)g.face('panel',D,[[k*3.2-1.4,B+.1],[k*3.2+1.4,B+.1],[k*3.2+1.4,B+1.72],[k*3.2-1.4,B+1.72]],[],.05,{uv:(u,y)=>[(u-k*3.2)/2.8+.5,(y-B-.1)/1.62]});
    {const m=g.at(D,0,0,0);g.box(M,m[0],W+.3,m[2],w*2+.4,.6,1.2,{a:a+45,low:.7})}merlons(g,M,D,-w,w,W+.6);
    for(const p of[[h,c],[c,h]]){const e=[p[0],p[1]],s=Math.sin(a*rad),k=Math.cos(a*rad),x=k*e[0]+s*e[1],z=-s*e[0]+k*e[1];g.turn(M,x,z,[[.55,B],[.55,B+1],[.38,B+1.3],[.38,W+2.6],[.7,W+2.9],[.45,W+3.5],[.28,W+4.2],[.02,W+5.6]],12)}}
  {const pl=[[c,h],[h,c],[h,-c],[c,-h],[-c,-h],[-h,-c],[-h,c],[-c,h]];g.put(M,pl.flatMap(([x,z])=>[x,W+.02,z]),pl.flatMap(()=>[0,1,0]),pl.flat(),pl.slice(2).flatMap((_,i)=>[0,i+1,i+2]),.9)}
  // drum, great dome, lotus crown and gold spire
  g.turn(M,0,0,[[15,W,.6],[15,W+1.2],[14.35,W+1.5,.85],[14.35,W+8.4],[14.9,W+8.7,.85],[15.1,W+9.6],[14.7,W+10],[14.1,W+10.3,.8]],96);
  {const n=96,p=[],nn=[],u=[],q=[];for(const[r,y,v]of[[14.42,W+6.6,0],[14.42,W+8.2,1]])for(let i=0;i<=n;i++){const t=i/n*2*Math.PI;p.push(Math.sin(t)*r,y,Math.cos(t)*r);nn.push(Math.sin(t),0,Math.cos(t));u.push(t*r/1.6,v);if(v&&i){const e=n+1+i;q.push(e-n-2,e-n-1,e,e-n-2,e,e-1)}}g.put('band',p,nn,u,q)}
  for(let i=0;i<48;i++){const t=(i+.5)/48*2*Math.PI,F={o:[Math.sin(t)*14.36,Math.cos(t)*14.36],a:t/rad};g.face('jali',F,arch(.95,W+2,W+5.6,0,6),[],.05,{ao:.8})}
  onion(g,M,0,0,W+10.2,14.2,25.6,120);lotus(g,M,0,0,W+29.2,6.2,4.2,20);spire(g,0,0,W+33.6,9.6);
  for(const x of[-17,17])for(const z of[-17,17]){g.turn(M,x,z,[[5.8,W],[5.8,W+1.4],[5.4,W+1.6]],8*3);kiosk(g,M,M,x,z,W+1.6,5.2,10.4,10)}
  // four towers
  for(const x of[-44.5,44.5])for(const z of[-44.5,44.5]){const lx=x*1.004,lz=z*1.004,J='marbleJoint';
    g.turn(M,x,z,[[4,B,.7],[4,B+1.6],[3.5,B+1.9]],24);g.turn(J,x,z,[[3.05,B+1.9],[2.72,B+11]],28);g.turn(J,x,z,[[2.62,B+12.4],[2.4,B+21]],28);g.turn(J,lx,lz,[[2.32,B+22.4],[2.12,B+30.6]],28);
    for(const[y,r]of[[B+11,2.75],[B+21,2.45],[B+30.6,2.2]]){g.turn(M,x,z,[[r,y-1.3,.8],[r*1.12,y-.9,.7],[r*1.5,y,.75],[r*1.55,y+.12],[r*1.55,y+.3],[r,y+.32]],28);g.turn('jali',x,z,[[r*1.5,y+.3],[r*1.5,y+1.15]],28);g.turn(M,x,z,[[r*1.45,y+1.15],[r*1.55,y+1.15],[r*1.55,y+1.3],[r*1.45,y+1.3],[r*1.45,y+.3]],28);
      for(let i=0;i<14;i++){const t=i/14*2*Math.PI;g.bar(M,[x+Math.sin(t)*r,y-1.3,z+Math.cos(t)*r],[x+Math.sin(t)*r*1.45,y-.02,z+Math.cos(t)*r*1.45],.2)}}
    kiosk(g,M,M,lx,lz,B+31,2.5,6.2)}
  // red mosque (west) and its twin (east)
  for(const e of[-1,1]){const x0=e*134,a=e<0?90:270,F={o:[x0-e*13,0],a},P={o:[x0-e*15.5,0],a},R='red';
    g.box('paving',x0-e*10,1.5,0,54,.6,74);
    const w1=arch(12,1.8,20.6);niche(g,P,0,12,1.8,20.6,8,{wall:R,back:R,k:.78,screen:'jali'});g.face(R,P,[[-9,1.8],[9,1.8],[9,26.5],[-9,26.5]],[w1]);g.frame('white',P,-8.2,8.2,1.8,25.6,.55,.12);g.frame('white',P,-6.9,6.9,1.8,22.4,.3,.1);
    for(const s of[-1,1])g.quad(R,g.at(P,s*9,1.8,s>0?0:-7),g.at(P,s*9,1.8,s>0?-7:0),g.at(P,s*9,26.5,s>0?-7:0),g.at(P,s*9,26.5,s>0?0:-7));g.quad(R,g.at(P,-9,26.5,0),g.at(P,9,26.5,0),g.at(P,9,26.5,-7),g.at(P,-9,26.5,-7));merlons(g,'white',P,-9,9,26.5,1.1,1.2);g.quad(R,g.at(P,9,20,-7),g.at(P,-9,20,-7),g.at(P,-9,26.5,-7),g.at(P,9,26.5,-7));
    for(const s of[-1,1]){const u0=s>0?9:-28.5,u1=s>0?28.5:-9,H=[13.9,23.4].map(u=>bay(g,F,s*u,8.6,1.8,17.6,7.2,6,{wall:R,back:R,strip:'white',band:.32,flowers:false}));g.face(R,F,[[u0,1.8],[u1,1.8],[u1,21],[u0,21]],H);g.frame('white',F,u0+.3,u1-.3,18.4,20.4,.22,.08,true);merlons(g,'white',F,u0,u1,21.5,1,1.1)}
    g.box(R,x0+e*3,11.4,0,20,19.2,57,{low:.8});g.box(R,x0,21.25,0,27,.5,58);
    for(const[z,q]of[[0,7.6],[-18.5,6],[18.5,6]]){g.turn(M,x0+e*2,z,[[q*1.02,21.4,.7],[q*1.02,24.6],[q*1.08,24.8],[q,25.1]],40);onion(g,M,x0+e*2,z,25,q,q*1.65,48);lotus(g,M,x0+e*2,z,25+q*1.28,q*.44,q*.3,12);spire(g,x0+e*2,z,25+q*1.58,4)}
    for(const x of[x0-12,x0+12])for(const z of[-27.5,27.5]){g.turn(R,x,z,[[2.3,1.8],[2.1,21.5],[2.6,21.8]],8);kiosk(g,R,M,x,z,21.8,2.4,6)}
    // washing pool in front
    g.box(M,x0-e*32,1.6,0,14,.7,14)}
  for(const x of[-151,151])for(const z of[-55,55]){g.turn('red',x,z,[[6,-13],[5.6,1.2],[6,1.4]],8);kiosk(g,'red',M,x,z,1.3,4.6,12)}
  return g}

// The Great Gate at the south end of the garden
export function buildGate(){
  const g=new Geo(),R='red',Z=372,w=20,d=16;g.box('paving',0,.2,Z,56,.5,46);
  for(const a of[0,180]){const s=a?-1:1,F={o:[0,Z+s*d],a},P={o:[0,Z+s*(d+2.2)],a};
    const o=arch(12.4,.4,20.4);niche(g,P,0,12.4,.4,20.4,7,{wall:R,back:R,k:.78,screen:'dark',door:.6});g.face(R,P,[[-10.8,.4],[10.8,.4],[10.8,28],[-10.8,28]],[o]);
    g.frame('white',P,-10,10,.4,27.2,.5,.14);g.frame('band',P,-8.9,8.9,.4,25.6,1.35,.11);g.frame('white',P,-7.2,7.2,.4,22.6,.35,.1);
    {const ay=20.4,sp=ay-12.4*.72,t=22.2,ln=arch(12.4,.4,ay).slice(2).reverse();g.face('white',P,[[-6.4,t],[-6.4,sp],...ln,[6.4,sp],[6.4,t]],[],.04);g.face('spandrel',P,[[-6.4,t],[-6.4,sp],...ln,[6.4,sp],[6.4,t]],[],.08,{uv:(u,y)=>[(u+6.4)/12.8,1-(t-y)/(t-sp)]})}
    for(const q of[-1,1])g.quad(R,g.at(P,q*10.8,.4,q>0?0:-9),g.at(P,q*10.8,.4,q>0?-9:0),g.at(P,q*10.8,28,q>0?-9:0),g.at(P,q*10.8,28,q>0?0:-9));g.quad('paving',g.at(P,-10.8,28,0),g.at(P,10.8,28,0),g.at(P,10.8,28,-9),g.at(P,-10.8,28,-9));g.quad(R,g.at(P,10.8,20,-9),g.at(P,-10.8,20,-9),g.at(P,-10.8,28,-9),g.at(P,10.8,28,-9));
    for(let i=-5;i<=5;i++)kiosk(g,R,'marble',i*1.88,Z+s*(d+.9),28,.86,3,6);
    for(const q of[-1,1]){const u0=q>0?10.8:-w,u1=q>0?w:-10.8,cx=q*14.6,H=[bay(g,F,cx,6.6,.4,11.4,5.2,2.8,{wall:R,back:R,strip:'white',band:.3,flowers:false}),bay(g,F,cx,6.6,12.2,23,5.2,2.8,{wall:R,back:R,strip:'white',band:.3,flowers:false})];g.face(R,F,[[u0,.4],[u1,.4],[u1,24.6],[u0,24.6]],H);merlons(g,'white',F,u0,u1,24.9,.9,1)}}
  for(const a of[90,270]){const F={o:[Math.sin(a*rad)*w,Z],a},H=[-9,0,9].flatMap(u=>[bay(g,F,u,7,.4,11.4,5.4,2.4,{wall:R,back:R,strip:'white',band:.3,flowers:false}),bay(g,F,u,7,12.2,23,5.4,2.4,{wall:R,back:R,strip:'white',band:.3,flowers:false})]);g.face(R,F,[[-d,.4],[d,.4],[d,24.6],[-d,24.6]],H);merlons(g,'white',F,-d,d,24.9,.9,1)}
  g.box('paving',0,24.7,Z,41,.4,33);
  for(const x of[-w,w])for(const z of[-d,d]){g.turn(R,x,Z+z,[[2.9,.4,.8],[2.7,24.8],[3.3,25.2],[3.3,25.8]],8);g.turn('white',x,Z+z,[[2.8,16],[2.95,16.2],[2.8,16.4]],8);kiosk(g,R,'marble',x,Z+z,25.8,2.9,7)}
  return g}
