/* ---------- The other six wonders. Local axes in metres: +z is the way `face` points, +x is 90 degrees to its left on a compass, y is up ---------- */
const rnd=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const turnPt=(a,u,d)=>{const s=Math.sin(a*rad),k=Math.cos(a*rad);return[s*d+k*u,k*d-s*u]}; // u along a wall, d out from the centre
// wall between two ground points with its own height at each end. p,q = [x, top, z]
function seg(g,col,p,q,w,drop,lid=col){
  const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;
  const a=[p[0]+nx,p[1],p[2]+nz],b=[q[0]+nx,q[1],q[2]+nz],c=[q[0]-nx,q[1],q[2]-nz],d=[p[0]-nx,p[1],p[2]-nz],lo=v=>[v[0],v[1]-drop,v[2]];
  g.quad(col,lo(a),lo(b),b,a);g.quad(col,lo(c),lo(d),d,c);g.quad(col,lo(b),lo(c),c,b);g.quad(col,lo(d),lo(a),a,d);g.quad(lid,a,b,c,d);return g}

function colosseum(){
  const g=shape(),A='#dcc7a1',A2='#cbb48b',SH='#8d7552',DK='#4b3b2a',IN='#b79d74',n=80;
  const P=(a,b,t)=>[a*Math.cos(t),b*Math.sin(t)],T=i=>i/n*2*Math.PI;
  const wall=(col,a,b,y0,y1,i)=>{const p=P(a,b,T(i)),q=P(a,b,T(i+1));g.quad(col,[q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]])};
  const lid=(col,a0,b0,a1,b1,y0,y1,i)=>{const p=P(a0,b0,T(i)),q=P(a0,b0,T(i+1)),r=P(a1,b1,T(i+1)),s=P(a1,b1,T(i));g.quad(col,[p[0],y0,p[1]],[q[0],y0,q[1]],[r[0],y1,r[1]],[s[0],y1,s[1]])};
  const bay=(a,b,i,floors)=>{ // arches and half columns on one of the 80 bays
    const p=P(a,b,T(i)),q=P(a,b,T(i+1)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],f=Math.atan2(-(q[1]-p[1]),q[0]-p[0])/rad+180,w=Math.hypot(q[0]-p[0],q[1]-p[1]);
    let ang=f;if(Math.sin(ang*rad)*m[0]+Math.cos(ang*rad)*m[1]<0)ang+=180;
    for(const[y,h]of floors){g.arch(SH,m,ang,.06,w*.66,y+.5,y+h*.78).arch(DK,m,ang,.12,w*.55,y+.5,y+h*.72);g.panel(A2,m,ang,.45,w,y+h-1.2,y+h-.3)}
    g.turn(A2,p[0],p[1],[[.55,0],[.5,floors.at(-1)[0]+floors.at(-1)[1]]],8)};
  for(let i=0;i<n;i++){
    const tall=i>=39&&i<=81||i===0;                      // the outer ring survives on the north side only
    if(tall){
      const broken=i===0?-14:i<41?(i-41)*9:0,H=48.5+broken;
      wall(A,94,78,0,H,i);wall(IN,89.5,73.5,0,H,i);lid(A2,94,78,89.5,73.5,H,H,i);bay(94,78,i,[[0,10.5],[10.5,11.8],[22.3,11.6]].filter(f=>f[0]+f[1]<H));
      if(H>40){const p=P(94,78,T(i)),q=P(94,78,T(i+1)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],an=Math.atan2(m[0]/94/94,m[1]/78/78)/rad;g.panel(A2,m,an,.5,7,33.9,35).panel(A2,m,an,.6,7.2,47.2,48.5);if(i%2)g.panel(DK,m,an,.1,2.2,39,42)}}
    else{wall(A,86,70,0,23,i);wall(IN,82,66,14,23,i);lid(A2,86,70,82,66,23,23,i);bay(86,70,i,[[0,11],[11,11.5]])}
    // seating bowl in broken rings, with passages between
    const rag=(i*7%5)*.5;
    lid(i%2?IN:A2,tall?89.5:82,tall?73.5:66,74,58,tall?31-rag:20-rag,20-rag,i);wall(SH,74,58,12,20-rag,i);
    lid(i%4?A2:DK,74,58,58,43,14-rag,8,i);wall(SH,58,43,4,8,i);lid(i%5?A:IN,58,43,46,31,5,3.4,i);wall(IN,43,28,-4,3.4,i);lid(A,46,31,43,28,3.4,3.4,i)}
  // arena: part floor, part open cellar walls
  for(let k=-11;k<=11;k++){const z=k*2.3,x=43*Math.sqrt(Math.max(0,1-(z/28)**2))-1.5;if(x>3)seg(g,k%2?SH:IN,[-x,1.2,z],[x*.45,1.2,z],1,6)}
  const fl=[];for(let i=-6;i<=6;i++){const t=i/6*1.08;fl.push([42.5*Math.cos(t),27.5*Math.sin(t)])}g.prism('#d8c49a',fl,-3,2.4);
  g.prism('#6d5a42',Array.from({length:40},(_,i)=>P(43,28,i/40*2*Math.PI)),-5,-3.8);
  return g.gltf()}

function christ(){
  const g=shape(),S='#e9e6dc',S2='#d6d2c5',ST='#a9a398',DK='#8b8578';
  const ring=(y,x,z,rx,rz,f=0,m=48)=>Array.from({length:m+1},(_,i)=>{const t=i/m*2*Math.PI,k=1+f*Math.sin(t*11)+f*.6*Math.sin(t*5+1);return[x+Math.cos(t)*rx*k,y,z+Math.sin(t)*rz*k]});
  // viewing terrace and pedestal
  g.prism(ST,Array.from({length:28},(_,i)=>[Math.cos(i/14*Math.PI)*15,Math.sin(i/14*Math.PI)*15]),-8,.4);
  g.box(ST,0,-2.6,22,8,6,18);for(let i=0;i<28;i++){const t=i/14*Math.PI,u=(i+1)/14*Math.PI;if(Math.sin((t+u)/2)<.93)seg(g,S2,[Math.cos(t)*14.8,1.5,Math.sin(t)*14.8],[Math.cos(u)*14.8,1.5,Math.sin(u)*14.8],.3,1.2)}
  g.box(DK,0,1,0,8.6,1.4,8.6).box('#4b4a48',0,4.6,0,6.4,6.2,6.4,.94,.94).box(DK,0,7.9,0,6.9,.6,6.9);
  // robe with folds, shoulders, neck
  g.surf(S,[ring(8.1,0,0,3.25,2.7,.05),ring(9,0,.05,3.05,2.5,.05),ring(14,0,.1,2.75,2.2,.045),ring(20,0,.1,2.6,2.05,.035),ring(25,0,.05,2.75,1.95,.025),ring(29,0,0,3.1,1.85,.015),ring(31.2,0,0,3.3,1.7,.008),ring(32.4,0,-.05,2.7,1.45),ring(33,0,-.05,1.35,1.1),ring(33.6,0,.05,.85,.85)]);
  g.surf(S2,[ring(30.6,-1.2,1.05,.9,.75),ring(26,-.4,1.25,.95,.85),ring(20,.6,1.35,1.05,.95),ring(14,1.3,1.4,1,.95),ring(9.4,1.6,1.3,.85,.8)]);
  // head, beard and hair
  g.surf(S,[ring(33.3,0,.35,.35,.4),ring(33.7,0,.45,.75,.8),ring(34.5,0,.4,.98,1.12),ring(35.5,0,.32,1.05,1.2),ring(36.4,0,.2,.95,1.1),ring(37,0,.1,.6,.75),ring(37.25,0,.05,.02,.02)]);
  g.surf(S2,[ring(32.6,0,-.55,1.35,.8),ring(34.5,0,-.45,1.28,1),ring(36,0,-.3,1.2,1.15),ring(37.1,0,-.15,.75,.85),ring(37.45,0,-.1,.02,.02)]);
  g.box(S2,0,35.1,1.55,.24,.75,.3).box(DK,-.4,35.55,1.42,.4,.12,.12).box(DK,.4,35.55,1.42,.4,.12,.12).box(DK,0,34.45,1.46,.5,.09,.1);
  // arms with hanging sleeves, then hands
  for(const e of[-1,1]){const r=(x,y,z,ry,rz,f=0)=>Array.from({length:33},(_,i)=>{const t=i/32*2*Math.PI,k=1+f*Math.sin(t*7+x);return[e*x,y+Math.cos(t)*ry*k-(Math.cos(t)<0?-Math.cos(t)*ry*.35:0),z+Math.sin(t)*rz*k*e]});
    g.surf(S,[r(1.8,30.6,0,1.9,1.5),r(4,30.7,0,1.6,1.25,.04),r(7,30.75,.05,1.45,1.1,.05),r(10,30.8,.1,1.45,1.02,.05),r(11.4,30.8,.1,1.4,.95,.03),r(11.41,30.95,.1,.6,.5),r(12.4,31,.12,.45,.36),r(13.2,31.02,.14,.5,.25),r(14,31.02,.15,.05,.05)])}
  return g.gltf()}

function chichen(){
  const g=shape(),A='#d5ccb2',B='#c2b799',C2='#a99d80',DK='#4a4336',n=9,H=24;
  for(let i=0;i<n;i++){const h0=27.65-i*2.05,y0=i*H/n,y1=y0+H/n,w=h0*2;
    g.box(i?B:B,0,(y0+y1)/2-(i?0:1),0,w,H/n+(i?0:2),w,1-.5/w,1-.5/w);g.box(A,0,y1-.2,0,w-.1,.42,w-.1);
    for(const a of[0,90,180,270]){const c=turnPt(a,0,h0-.12),k=Math.floor((h0-5.6)/3);for(const s of[-1,1])for(let j=0;j<k;j++)g.panel(j%2?A:C2,c,a,.1,2.1,y0+.45,y1-(j%2?.5:.75),s*(6.8+j*3))}}
  for(const a of[0,90,180,270]){
    const steps=46,P=(u,y,d)=>{const p=turnPt(a,u,d);return[p[0],y,p[1]]};
    for(let i=0;i<steps;i++){const y0=i*H/steps,y1=y0+H/steps,d=33.2-i*23.4/steps,e=d-23.4/steps;
      g.quad(B,P(-4,y0,d),P(4,y0,d),P(4,y1,d),P(-4,y1,d));g.quad(A,P(-4,y1,d),P(4,y1,d),P(4,y1,e),P(-4,y1,e))}
    for(const s of[-1,1]){const x0=s*4,x1=s*5.1,lo=Math.min(x0,x1),hi=Math.max(x0,x1);
      g.quad(A,P(lo,.9,33.9),P(hi,.9,33.9),P(hi,H+.7,9.8),P(lo,H+.7,9.8));g.quad(C2,P(hi,-1,33.9),P(hi,-1,9.8),P(hi,H+.7,9.8),P(hi,.9,33.9));g.quad(C2,P(lo,-1,9.8),P(lo,-1,33.9),P(lo,.9,33.9),P(lo,H+.7,9.8));g.quad(B,P(lo,-1,33.9),P(hi,-1,33.9),P(hi,.9,33.9),P(lo,.9,33.9));
      if(a===180){const h=turnPt(a,s*4.55,35);g.box(A,h[0],.75,h[1],1.5,1.5,2.6,.8,.8).box(DK,h[0],.65,h[1]-1.15,1.2,.35,.5)}}} // snake heads on the north stair
  // temple on top
  g.box(A,0,H+.4,0,17.5,.8,17.5).box(B,0,H+3,0,13.4,4.6,13.4).box(A,0,H+5.4,0,14.2,.5,14.2).box(B,0,H+6.1,0,13.2,1.1,13.2).box(A,0,H+6.8,0,13.8,.35,13.8);
  for(const a of[0,90,270])g.panel(DK,turnPt(a,0,6.7),a,.06,1.9,H+.8,H+3.9);
  for(const u of[-2.4,0,2.4])g.panel(DK,turnPt(180,0,6.7),180,.06,1.7,H+.8,H+4,u);
  return g.gltf()}

function petra(){
  const g=shape(),R=rnd(77),A='#dba27b',L='#e9bb97',SH='#a8674a',DK='#371d17',band=['#c18763','#b97c59','#c68e6a','#b27453','#bd8260'];
  // sandstone cliff around the carved front
  const W=95,H=66,nx=46,ny=24,z=[],noise=Array.from({length:9},()=>[R()*.09+.03,R()*.16+.05,R()*6.3,R()*3+1]);
  for(let j=0;j<=ny;j++){z.push([]);for(let i=0;i<=nx;i++){const x=(i/nx-.5)*W*2,y=j/ny*H-4;let d=0;for(const[a,b,c,k]of noise)d+=Math.sin(x*a+y*b*.5+c)*k*.42+Math.sin(x*a*3.1+c*2)*k*.16;
    let v=3+d+R()*1.1-Math.max(0,y-44)*.7-Math.max(0,Math.abs(x)-20)*-.09;if(Math.abs(x)<17&&y<45)v=Math.max(v,3.6);z[j].push([x,y,v])}}
  // soft layers: each band of rock is one smooth strip, left out where the front is carved
  const strip=(j0,j1,i0,i1,c)=>g.surf(c,z.slice(j0,j1+1).map(row=>row.slice(i0,i1+1)));
  const left=z[0].findIndex(p=>p[0]>-15.5),right=z[0].findIndex(p=>p[0]>14.5),top=z.findIndex(r=>r[0][1]>43);
  for(let j=0;j<ny;j+=2){const c=band[(j/2)%5],e=Math.min(j+2,ny);if(j<top){strip(j,e,0,left,c);strip(j,e,right,nx,c)}else strip(j,e,0,nx,c)}
  g.box(band[1],0,H/2-10,-24,W*2,H+4,44,.9,.6);
  // frame of the cut, back wall, floor
  g.box(band[0],-15.7,20,-1,3.2,47,9).box(band[2],15.7,20,-1,3.2,47,9).box(band[3],0,43.8,-1,34,3.4,9);
  g.box('#e3c09a',0,-3.95,42,112,8,118,.42,.5);
  g.box(SH,0,20,-4.4,30,46,2).box(A,0,-1.4,1,29,3.4,9);
  const col=(x,zz,y0,y1,r)=>g.turn(L,x,zz,[[r*1.35,y0],[r*1.3,y0+.5],[r,y0+.7],[r*.88,y1-1.6],[r*1.05,y1-1.4],[r*1.45,y1-.2],[r*1.5,y1]],18);
  // lower storey: six columns, beam, pediment
  g.box(A,-9.7,7,-1.9,7.4,13,3).box(A,9.7,7,-1.9,7.4,13,3).box(DK,0,6.4,-3.3,11,12,.4).box('#1f0f0b',0,5,-3,4.6,8.6,.3).box(L,-2.7,5,-2.8,.6,9.2,.5).box(L,2.7,5,-2.8,.6,9.2,.5).box(L,0,9.7,-2.8,6.4,.8,.6);
  for(const x of[-11.8,-7.4,-2.9,2.9,7.4,11.8])col(x,.9,.3,13.2,.82);
  for(const s of[-1,1])g.box(SH,s*9.6,6.2,-.3,2.5,5.4,.2).box(L,s*9.6,3.2,-.1,2.8,.5,.6);
  g.box(L,0,14,-.6,27,1.5,5.6).box(A,0,15.1,-.6,27.6,.8,6.2);
  const ped=(x0,x1,xp,y,h,zf,c)=>{g.quad(c,[x0,y,zf],[x1,y,zf],[xp,y+h,zf],[xp,y+h,zf]);seg(g,L,[x0,y+.5,zf-1],[xp,y+h+.5,zf-1],2.6,.9);seg(g,L,[xp,y+h+.5,zf-1],[x1,y+.5,zf-1],2.6,.9)};
  ped(-8.6,8.6,0,15.5,3.4,1.9,A);g.box(A,0,17.2,-1.6,27,3.4,3.4);
  // upper storey: round temple between two broken pediments
  g.box(A,0,20.2,-.9,27,1.6,5);
  for(const s of[-1,1]){g.box(SH,s*9.2,26,-2.4,8.2,10.4,2);for(const u of[5.9,12.2])col(s*u,.3,21,31.4,.66);g.box(L,s*9.1,32,-.8,8.4,1.3,4.4);
    ped(s>0?4.9:-13.3,s>0?13.3:-4.9,s*4.9,32.6,3.6,1.35,A);g.box(A,s*9.1,23.6,-.9,2.2,4.6,1.4).box(L,s*9.1,26.6,-.9,1.3,1.8,1.1)}
  g.turn(A,0,-.6,[[3,21],[3,31.4]],28);for(const t of[-62,-21,21,62])col(Math.sin(t*rad)*3.35,-.6+Math.cos(t*rad)*3.35,21,31.4,.55);
  g.turn(L,0,-.6,[[4.1,31.4],[4.3,32],[4.2,32.8],[4.4,33.2],[3.9,33.5],[2,35.3],[.7,36.6],[.7,37.2]],28).turn(L,0,-.6,[[.5,37],[1.1,37.6],[1.35,38.6],[1.1,39.5],[.45,40],[.6,40.4],[.1,40.9]],20);
  for(let i=0;i<5;i++)g.box(L,0,-.2-i*.35,6+i*.7,12+i,.4,1.6);
  return g.gltf()}

// Great Wall: this line was traced from the satellite picture of the real wall at Mutianyu. [east, north] of the site
const WALL=[[-522,833],[-473,766],[-427,715],[-471,687],[-482,605],[-473,533],[-413,482],[-358,420],[-300,391],[-271,296],[-240,196],[-191,133],[-162,67],[-104,33],[-53,-9],[0,0],[29,-67],[69,-149],[102,-240],[96,-313],[129,-376],[156,-431],[155,-540],[196,-613],[278,-689]];
async function wall(s){
  const g=shape(),A='#cdbb96',B='#b9a57f',TOP='#d8caa9',DK='#4a3f2f',path=[];
  for(let i=0;i<WALL.length-1;i++){const[a,b]=[WALL[i],WALL[i+1]],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/9);for(let j=0;j<m;j++)path.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m])}
  let y=await Promise.all(path.map(([e,n])=>s.up(e,n)));
  for(let k=0;k<3;k++)y=y.map((v,i)=>((y[i-1]??v)+v*2+(y[i+1]??v))/4);
  const p=path.map(([e,n],i)=>[e,y[i]+6.5,-n]);
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
    const over=[b[0]+dx*.06,b[1]+(b[1]-a[1])*.06,b[2]+dz*.06];seg(g,i%2?A:B,a,over,6.4,16,TOP);
    for(const e of[-1,1]){const at=(t,up)=>[a[0]+dx*t+nx*e*3,a[1]+(b[1]-a[1])*t+up,a[2]+dz*t+nz*e*3];seg(g,A,at(0,.9),at(1,.9),.5,1.2);for(const t of[.04,.37,.7])seg(g,TOP,at(t,1.8),at(t+.2,1.8),.5,1)}}
  // watchtowers
  for(let i=6;i<p.length-2;i+=14){const c=p[i],q=p[i+1],a=Math.atan2(q[0]-c[0],q[2]-c[2])/rad,b=c[1]-9,t=c[1]+7,sq=r=>[[r,r],[-r,r],[-r,-r],[r,-r]].map(([u,d])=>{const v=turnPt(a,u,d);return[c[0]+v[0],c[2]+v[1]]});
    g.prism(B,sq(5.6),b-6,t).prism(TOP,sq(5.9),t,t+.5);
    for(const f of[0,90,180,270]){const v=turnPt(a+f,0,5.6),w=[c[0]+v[0],c[2]+v[1]];for(const u of f%180?[-3.2,0,3.2]:[-3.4,3.4])g.arch(DK,w,a+f,.08,1.3,t-4.4,t-1.6,u);if(!(f%180))g.arch(DK,w,a+f,.08,1.9,c[1]+.1,c[1]+3.2);
      for(let k=-2;k<=2;k++){const m=turnPt(a+f,k*2.3-.65,5.6),o=turnPt(a+f,k*2.3+.65,5.6);seg(g,TOP,[c[0]+m[0],t+1.9,c[2]+m[1]],[c[0]+o[0],t+1.9,c[2]+o[1]],.5,1.6)}}
    if(i%28===6){const h=q2=>sq(q2);g.prism(A,h(3.2),t+.4,t+3.4);const r=h(4.2),top=[c[0],t+6.4,c[2]];r.forEach((m,k)=>{const o=r[(k+1)%4];g.quad('#6d675f',[o[0],t+3.2,o[1]],[m[0],t+3.2,m[1]],top,top)})}}
  return g.gltf()}

// Machu Picchu: building areas traced from the satellite picture, filled with roofless stone houses that follow the slope
const px=l=>l.map(([x,y])=>[(x-556)*1.163,(579-y)*1.163]);
const TOWN=[[[528,487],[572,494],[606,556],[612,628],[588,622],[558,574],[533,522]],[[548,640],[582,632],[603,690],[562,737],[545,702]],[[492,574],[520,600],[546,648],[530,660],[502,618]]].map(px);
async function machu(s){
  const g=shape(),R=rnd(41),ST=['#c4bba8','#b3a994','#d0c8b6','#a69b86'],DK='#4a453b',GR='#6f8f4a',GR2='#7fa055',TH='#a48d5c',ax=147;
  const inside=(poly,x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[d,e]=poly[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
  const w2=(e,n)=>[e,-n];
  const house=async(e,n,a,l,w,h,roof)=>{const y=await s.up(e,n)+.7,c=w2(e,n),P=(u,d,up)=>{const v=turnPt(a,u,d);return[c[0]+v[0],y+up,c[1]+v[1]]},col=ST[R()*4|0],t=.75;
    for(const d of[-w/2,w/2])seg(g,col,P(-l/2,d,h),P(l/2,d,h),t,h+4);
    for(const u of[-l/2,l/2]){seg(g,col,P(u,-w/2,h),P(u,0,h+w*.3),t,h+4);seg(g,col,P(u,0,h+w*.3),P(u,w/2,h),t,h+4)}
    for(const f of[0,180]){const v=turnPt(a+f,0,w/2+t/2),m=[c[0]+v[0],c[1]+v[1]];for(const u of l>8?[-2.4,2.4]:[0])g.panel(DK,m,a+f,.06,1.15,y+.1,y+1.75,u)}
    if(roof){for(const d of[-1,1])g.quad(TH,P(-l/2-.7,d*(w/2+.9),h-.3),P(l/2+.7,d*(w/2+.9),h-.3),P(l/2+.7,0,h+w*.42),P(-l/2-.7,0,h+w*.42))}};
  const jobs=[];
  TOWN.forEach((poly,k)=>{for(let r=-16;r<=16;r++)for(let q=-24;q<=24;q++){const u=q*15.5+(r%2)*6+R()*3,d=r*11+R()*1.5,v=turnPt(ax,d,u),cx=poly.reduce((a,b)=>a+b[0],0)/poly.length,cy=poly.reduce((a,b)=>a+b[1],0)/poly.length,e=cx+v[0],n=cy+v[1];
    if(inside(poly,e,n)&&R()>.13)jobs.push(house(e,n,90-ax+180+(R()-.5)*5+(R()>.82?90:0),9+R()*4.5,5.4+R()*1.6,1.5+R()*1.1,k===1&&R()>.84))}});
  // farming terraces: steps of stone wall with grass on top
  const strip=async(pts,k)=>{const y=await Promise.all(pts.map(([e,n])=>s.up(e,n)));for(let i=0;i<pts.length-1;i++){const a=w2(...pts[i]),b=w2(...pts[i+1]);seg(g,ST[k%4],[a[0],y[i]+1.7,a[1]],[b[0],y[i+1]+1.7,b[1]],1,6);
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*7,nz=dx/l*7,s2=k.side||1;g.quad(k%2?GR:GR2,[a[0],y[i]+1.6,a[1]],[b[0],y[i+1]+1.6,b[1]],[b[0]+nx*TS,y[i+1]+2,b[1]+nz*TS],[a[0]+nx*TS,y[i]+2,a[1]+nz*TS])}};
  let TS=1;
  const rows=(x0,y0,x1,y1,dx,dy,m)=>{for(let k=0;k<m;k++){const pts=[];for(let i=0;i<=10;i++)pts.push([x0+(x1-x0)*i/10+dx*k,y0+(y1-y0)*i/10+dy*k]);jobs.push(strip(px(pts),k))}};
  rows(596,742,668,676,5,5.5,9);rows(560,800,640,900,7,-5,8);rows(618,520,640,640,6.5,0,3);
  await Promise.all(jobs);
  // the high sun temple hill and the round tower
  const y=await s.up(-49,-38);for(let i=0;i<4;i++)g.box(ST[i],-49,y+i*2.2,38,24-i*5,4.4,20-i*4);g.box(ST[2],-49,y+9.6,38,1.2,2.2,1.4);
  return g.gltf()}

/* Real position, height above sea of the model's ground, direction the front faces, and how the ground around it is shaped (e = metres east, n = metres north) */
const fade=(d,a,b)=>{const t=clamp((d-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a*(1-t)+b*t;
const SITES={
 taj:{name:'Taj Mahal',country:'India',lat:27.17501,lon:78.0421,h:163,face:180,build:taj,reach:1200,
  ground:(e,n,h)=>mix(163,h,fade(Math.hypot(Math.max(0,Math.abs(e)-170),Math.max(0,n-62,-n-420)),0,130)),
  view:{head:-22,pitch:-13,range:300,min:90,max:520,aim:32},from:{brg:180,back:1500,up:-10},arrive:360,
  tip:'Did you notice? All four sides look the same.',icon:'M8 58V24h3v34zM73 58V24h3v34zM18 58V34h13v-6h22v6h13v24H48V44q-6-8-12 0v14zM42 2q1 5 6 9 9 7 4 15H32q-5-8 4-15 5-4 6-9z'},
 wall:{name:'Great Wall of China',country:'China',lat:40.44063,lon:116.56011,h:null,gamma:1.25,face:180,build:wall,reach:1200,ground:(e,n,h)=>h,
  view:{head:-28,pitch:-14,range:330,min:60,max:900,aim:20},from:{brg:140,back:1900,up:150},arrive:520,
  tip:'See how the wall follows the tops of the hills? From up here, guards could see a long way.',icon:'M2 58V40h5v-5h5v5h8V22h4v-5h5v5h5v-5h5v5h4v18h9v-5h5v5h8V28h4v-4h4v4h5v30zM28 40v-8h7v8z'},
 petra:{name:'Petra',country:'Jordan',lat:30.32228,lon:35.45146,h:985,face:60,build:petra,reach:600,
  ground:(e,n,h)=>{const d=e*.866+n*.5,u=Math.abs(-e*.5+n*.866),o=Math.hypot(Math.max(0,u-64),Math.max(0,d-110,-d-4));return mix(985,Math.max(h,d<0?990:h),fade(o,0,60))},
  view:{head:240,pitch:-3,range:84,min:36,max:130,aim:15,limit:48},from:{brg:60,back:1500,up:230},arrive:380,
  tip:'Nobody stacked blocks to make this. It was cut straight into the cliff, starting from the top.',icon:'M10 58V34h64v24h-6V38h-6v20h-5V38h-9v20H36V38h-9v20h-5V38h-6v20zM8 32l34-9 34 9zM16 21V8l14 6v7zM68 21V8l-14 6v7zM34 21V10q8-9 16 0v11z'},
 colosseum:{name:'Colosseum',country:'Italy',lat:41.89022,lon:12.49237,h:29,face:202,build:colosseum,reach:600,
  ground:(e,n,h)=>mix(29,h,fade(Math.hypot(e,n),125,210)),
  view:{head:165,pitch:-24,range:290,min:120,max:480,aim:22},from:{brg:330,back:1500,up:130},arrive:360,
  tip:'One side is taller than the other. Earthquakes knocked part of the outer wall down.',icon:'M4 58V22q20-14 46-12l6 10 20 6v32zM12 54h7V44q-3-5-7 0zM26 54h7V43q-3-5-7 0zM40 54h7V43q-3-5-7 0zM54 54h7V44q-3-5-7 0zM13 36h6v-7q-3-4-6 0zM27 35h6v-8q-3-4-6 0zM41 35h6v-8q-3-4-6 0z',even:1},
 christ:{name:'Christ the Redeemer',country:'Brazil',lat:-22.95193,lon:-43.21047,h:704,face:90,build:christ,reach:900,
  ground:(e,n,h)=>{const d=Math.hypot(Math.max(0,e-14,-e-60),n);return Math.max(h>703?703:h,701.5-Math.max(0,d-46)*.95)},
  view:{head:292,pitch:-4,range:78,min:34,max:420,aim:27},from:{brg:90,back:1700,up:40},arrive:330,
  tip:'His arms are stretched wide, about 28 metres from hand to hand.',icon:'M38 58l1-30L6 24v-4l31-3q-1-3-1-7 0-8 6-8t6 8q0 4-1 7l31 3v4l-33 4 1 30z'},
 machu:{name:'Machu Picchu',country:'Peru',lat:-13.1631,lon:-72.545,h:null,gamma:1.25,face:180,build:machu,reach:900,ground:(e,n,h)=>h,
  view:{head:-14,pitch:-20,range:380,min:80,max:700,aim:6},from:{brg:65,back:1700,up:130},arrive:420,
  tip:'The town sits on a ridge between two mountains, with steep drops on both sides.',icon:'M2 58l20-26 8 8L48 4l14 26 8-6 12 34zM18 58h12v-9l-6-5-6 5zM34 58h14V48l-7-6-7 6zM52 58h12v-9l-6-5-6 5z',even:1},
 chichen:{name:'Chichen Itza',country:'Mexico',lat:20.68295,lon:-88.56864,h:33,face:201,build:chichen,reach:600,
  ground:(e,n,h)=>mix(33,Math.min(h,40),fade(Math.hypot(e,n),120,220)),
  view:{head:232,pitch:-15,range:115,min:50,max:300,aim:14},from:{brg:20,back:1500,up:90},arrive:300,
  tip:'There are stairs on all four sides. Look for the stone snake heads at the bottom of one of them.',icon:'M2 58v-7h7v-7h7v-7h7v-7h7v-7h4V10h16v13h4v7h7v7h7v7h7v7h7v7zM37 58h10V24H37z',even:1}};
const TOUR=Object.keys(SITES);
for(const[id,s]of Object.entries(SITES)){s.id=id;s.fact='';s.big=0;
  s.up=async(e,n)=>await elevation(s.lat+n/111320,s.lon+e/(111320*Math.cos(s.lat*rad)))-s.h}
function level(lat,lon,h){for(const s of Object.values(SITES)){const n=(lat-s.lat)*111320;if(Math.abs(n)>s.reach)continue;const e=(lon-s.lon)*111320*Math.cos(lat*rad);if(Math.abs(e)<s.reach)h=s.ground(e,n,h)}return h}
// build a wonder's model the first time it is needed
async function raise(s){
  if(s.model||s.busy)return s.busy;
  return s.busy=(async()=>{s.h??=await elevation(s.lat,s.lon);
    const m=await C.Model.fromGltfAsync({url:URL.createObjectURL(new Blob([JSON.stringify(await s.build(s))],{type:'model/gltf+json'}))});
    C.Transforms.headingPitchRollToFixedFrame(C.Cartesian3.fromDegrees(s.lon,s.lat,s.h),new C.HeadingPitchRoll((s.face-90)*rad,0,0),C.Ellipsoid.WGS84,C.Transforms.eastNorthUpToFixedFrame,m.modelMatrix);
    s.model=scene.primitives.add(m)})()}
