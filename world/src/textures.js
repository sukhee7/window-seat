// Every surface is drawn here in code: no downloaded pictures, no licences to track.
import * as T from 'three';
export const rng=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// repeating cloudy noise, 0 to 1
export function noise(n,cells,oct=4,seed=7){
  const out=new Float32Array(n*n);let amp=1,sum=0;const r=rng(seed);
  for(let o=0;o<oct;o++){const c=cells<<o,g=Float32Array.from({length:c*c},r);
    for(let y=0;y<n;y++){const v=y/n*c,j=v|0,fy=S(0,1,v-j),j1=(j+1)%c;for(let x=0;x<n;x++){const u=x/n*c,i=u|0,fx=S(0,1,u-i),i1=(i+1)%c;
      out[y*n+x]+=amp*((g[j*c+i]*(1-fx)+g[j*c+i1]*fx)*(1-fy)+(g[j1*c+i]*(1-fx)+g[j1*c+i1]*fx)*fy)}}
    sum+=amp;amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=sum;return out}
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function tex(c,srgb,size,aniso=8){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;
  if(size)t.repeat.set(1/size[0],1/(size[1]??size[0]));return t}
// draw colour and height per pixel -> colour map and bump direction map. f(x,y,i) returns [r,g,b,height]
function surface(n,f,size,strength=2){
  const c=canvas(n),g=c.getContext('2d'),im=g.createImageData(n,n),h=new Float32Array(n*n);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const p=f(x/n,y/n,i);im.data.set([p[0],p[1],p[2],255],i*4);h[i]=p[3]}
  g.putImageData(im,0,0);
  const d=canvas(n),k=d.getContext('2d'),m=k.createImageData(n,n);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*strength,dy=(h[((y+n-1)%n)*n+x]-h[((y+1)%n)*n+x])*strength,l=Math.hypot(dx,dy,1);
    m.data.set([(-dx/l*.5+.5)*255,(-dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i*4)}
  k.putImageData(m,0,0);return{map:tex(c,true,size),normalMap:tex(d,false,size)}}
// distance to the joints of a block wall: rows of blocks, each row shifted by half
function blocks(x,y,cols,rows,wx,wy){const r=y*rows|0,u=x*cols+(r%2)*.5,c=Math.floor(u),fx=u-c,fy=y*rows-r;const j=Math.min(Math.min(fx,1-fx)/cols/wx,Math.min(fy,1-fy)/rows/wy);return[S(.4,1,j),(c%cols)*31+r*57]}
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function makeTextures(N){
  const A=noise(N,4,6,11),B=noise(N,8,5,23),C=noise(N,48,3,5),rnd=k=>{const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
  const marble=(size,joint,tint)=>surface(N,(x,y,i)=>{const[j,id]=blocks(x,y,4,8,.0028,.0028),v=1-S(0,.035,Math.abs(A[i]-.5+(B[i]-.5)*.35)),t=rnd(id)-.5;
    let c=[246+t*9,241+t*9,231+t*11];c=mixc(c,[205,203,200],v*.32);c=mixc(c,[232,220,200],S(.5,.8,B[i])*.4);c=mixc(tint,c,joint+(1-joint)*j);return[...c,j*.5+C[i]*.05]},size,2.2);
  const stone=(base,dark,size,cols,rows,depth=.7)=>surface(N,(x,y,i)=>{const[j,id]=blocks(x,y,cols,rows,.004,.004),t=(rnd(id)-.5)*26;
    let c=mixc(base,dark,S(.35,.75,A[i])*.55).map(v=>v+t+(C[i]-.5)*26);c=mixc(c,dark.map(v=>v*.62),(1-j)*depth);return[...c,j*.9+C[i]*.35+B[i]*.3]},size,2.4);
  const t={
    marble:marble([6.4,6.4],.82,[150,140,128]),
    marbleJoint:marble([4.8,4.8],.1,[92,86,84]),
    red:stone([176,104,82],[140,76,60],[6,6],4,8),
    paving:stone([190,134,108],[154,102,82],[5,5],4,4,.6),
    pale:stone([222,206,176],[190,168,136],[5,5],4,4,.5),
    grass:surface(N,(x,y,i)=>{const v=C[i],w=A[i];let c=mixc([84,106,40],[134,152,72],v*.95);c=mixc(c,[164,160,92],S(.45,.75,w)*.6);return[...c,v]},[7,7],1.6),
    soil:surface(N,(x,y,i)=>{let c=mixc([176,154,116],[134,112,80],A[i]);c=mixc(c,[118,126,66],S(.5,.66,B[i])*.7);return[...c.map(v=>v+(C[i]-.5)*22),C[i]]},[24,24],1.4),
    plaster:surface(N>>1,(x,y)=>{const i=(y*N|0)*N+(x*N|0);const wx=(x*2)%1,wy=(y*2)%1,win=wx>.32&&wx<.68&&wy>.3&&wy<.78,fr=wx>.27&&wx<.73&&wy>.25&&wy<.83,l=wy<.06;let c=[232,224,212].map(v=>v-A[i]*34+(C[i]-.5)*12);if(fr)c=c.map(v=>v*.86);if(win)c=[52,58,64];if(l)c=c.map(v=>v*.8);return[...c,win?0:l?1.3:fr?1.15:1]},[7,6.4],3),
    rock:surface(N,(x,y,i)=>{const a=Math.abs(A[i]-.5)*2,b=Math.abs(B[(i*3+77)%(N*N)]-.5)*0,cr=S(.0,.05,Math.abs(A[i]-.47))*S(0,.06,Math.abs(B[i]-.53)),v=.5+(B[i]-.5)*1.2+(C[i]-.5)*.5;let c=[214,208,200].map(q=>q*(.62+.42*v)*(.68+.32*cr));return[...c,v*1.6+cr*.9]},[17,17],2),
    forest:surface(N,(x,y,i)=>{let m=9;const gx=x*14,gy=y*14;for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const X=Math.floor(gx)+q,Y=Math.floor(gy)+w,id=((X+14)%14)*31+((Y+14)%14)*17,dx=X+.15+.7*rnd(id+3)-gx,dy=Y+.15+.7*rnd(id+9)-gy;m=Math.min(m,Math.hypot(dx,dy)/(.62+.4*rnd(id+1)))}const v=Math.max(0,1-m*m),k=v*.75+C[i]*.35;return[...mixc([22,36,14],[104,128,52],Math.min(1,k)),v*2+C[i]*.5]},[38,38],2.4),
    ashlar:stone([222,212,190],[186,172,146],[5,5],4,8,.75),
    rubble:surface(N,(x,y,i)=>{let m=9,m2=9,best=0;const gx=x*7,gy=y*11;for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const X=Math.floor(gx)+q,Y=Math.floor(gy)+w,id=((X+7)%7)*31+((Y+11)%11)*17,d=Math.hypot(X+.2+.6*rnd(id+3)-gx,Y+.2+.6*rnd(id+9)-gy);if(d<m){m2=m;m=d;best=id}else if(d<m2)m2=d}const j=S(.02,.13,m2-m),t=(rnd(best)-.5)*46;let c=mixc([206,198,180],[160,152,136],S(.4,.7,A[i])*.5).map(v=>v+t+(C[i]-.5)*30);return[...mixc([96,86,68],c,j),j*1.1+C[i]*.4]},[5,5],2.4),
    brick:stone([188,164,136],[150,124,98],[3,3],6,18,.6),
    thatch:surface(N>>1,(x,y)=>{const i=(y*N|0)*N+((x*6%1)*N|0),v=C[i]*.7+B[i]*.3+((y*6)%1)*.2;return[...mixc([112,88,46],[196,166,98],v),v]},[3,3],3),
    tile:surface(N>>1,(x,y)=>{const u=(x*10)%1,v=(y*10)%1,i=(y*N|0)*N+(x*N|0),h=Math.sin(u*Math.PI),id=(x*10|0)*7+(y*10|0)*13;return[...mixc([128,62,40],[206,120,82],h*.7+rnd(id)*.35).map(k=>k*(v<.12?.65:1)+(C[i]-.5)*20),h+(1-v)*.4]},[.32,.32],2.4),
    bark:surface(N>>2,(x,y)=>{const i=(y*N|0)*N+((x*4%1)*N|0),v=C[i]*.6+B[i]*.4;return[...mixc([70,54,40],[132,110,86],v),v]},[1.2,2],3)};
  // moving water: only a direction map
  {const n=256,h=new Float32Array(n*n),r=rng(3),w=Array.from({length:26},()=>{const a=r()*6.283,k=2+r()*12;return[Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),r()*6.283,1/(1.5+k)]});
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const[a,b,p,m]of w)h[y*n+x]+=Math.sin((x/n*a+y/n*b)*6.283+p)*m;
   t.water=surface(n,(x,y,i)=>[0,0,0,h[i]],null,2.2).normalMap}
  // inlaid flower band. Dark stems and red and green stones on white
  const flower=(g,x,y,s,petal,mid)=>{for(let i=0;i<6;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/3);g.fillStyle=petal;g.beginPath();g.ellipse(0,-s*.62,s*.3,s*.5,0,0,7);g.fill();g.restore()}g.fillStyle=mid;g.beginPath();g.arc(x,y,s*.27,0,7);g.fill()};
  const leaf=(g,x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.5,-s*.4,s*1.1,0);g.quadraticCurveTo(s*.5,s*.4,0,0);g.fill();g.restore()};
  {const c=canvas(512,128),g=c.getContext('2d');g.fillStyle='#f4eee2';g.fillRect(0,0,512,128);g.fillStyle='#2d3a36';for(const y of[4,118])g.fillRect(0,y,512,6);g.fillStyle='#b8863a';for(const y of[13,112])g.fillRect(0,y,512,3);
   g.lineWidth=4;g.strokeStyle='#3d5a43';g.beginPath();for(let x=0;x<=512;x+=4)g.lineTo(x,64+Math.sin(x/512*4*Math.PI)*26);g.stroke();
   for(let i=0;i<4;i++){const x=64+i*128,y=i%2?38:90;flower(g,x,i%2?84:44,17,i%2?'#b03a2e':'#c8702c','#e3b04b');leaf(g,x-50,64+(i%2?-20:20)*0,i%2?.8:-.8,30,'#4d7a52');leaf(g,x+38,64,i%2?2.4:-2.4,30,'#4d7a52');flower(g,x,y,8,'#33566b','#d8c27a')}
   t.band=tex(c,true,[4,1])}
  // flowers round an arch, on a clear background
  {const c=canvas(512,512),g=c.getContext('2d');g.lineCap='round';
   for(const m of[1,-1]){g.save();g.translate(256,0);g.scale(m,1);g.strokeStyle='#6d7a68';g.lineWidth=6;g.beginPath();g.moveTo(240,500);g.bezierCurveTo(130,330,250,210,130,120);g.bezierCurveTo(90,70,40,90,40,40);g.stroke();g.lineWidth=5;
     for(const[x,y,a]of[[205,400,-2.6],[190,300,-.4],[205,220,-2.4],[160,150,-.3],[95,90,-2.2],[215,455,-.6]]){g.beginPath();g.arc(x+Math.cos(a)*30,y+Math.sin(a)*30,26,a+3.1,a+6.9);g.stroke();flower(g,x+Math.cos(a)*30,y+Math.sin(a)*30,17,'#b9604a','#d9b25a');leaf(g,x,y,a+1.3,34,'#5c8060');leaf(g,x,y,a-1.6,30,'#5c8060')}g.restore()}
   t.spandrel=tex(c,true);t.spandrel.wrapS=t.spandrel.wrapT=T.ClampToEdgeWrapping}
  // carved flower panel for the low walls
  {const c=canvas(512,512),g=c.getContext('2d');g.fillStyle='#f3ede1';g.fillRect(0,0,512,512);g.strokeStyle='#33463f';g.lineWidth=8;g.strokeRect(18,18,476,476);g.strokeStyle='#b8863a';g.lineWidth=4;g.strokeRect(34,34,444,444);
   for(const[x,h,s,p]of[[256,330,36,'#b53b2d'],[150,240,27,'#c9742e'],[362,240,27,'#c9742e'],[95,150,20,'#3a5f7a'],[417,150,20,'#3a5f7a']]){g.strokeStyle='#4d7453';g.lineWidth=7;g.beginPath();g.moveTo(256,460);g.quadraticCurveTo(x,420,x,460-h+20);g.stroke();for(let i=1;i<4;i++){const y=460-h*i/4.4,q=x+(256-x)*(1-i/4)**2;leaf(g,q,y,-.6,s*1.3,'#5b8a5e');leaf(g,q,y,3.74,s*1.3,'#5b8a5e')}flower(g,x,460-h,s,p,'#e2b14c')}
   t.panel=tex(c,true)}
  // carved stone screen
  {const c=canvas(256,256),g=c.getContext('2d');g.fillStyle='#241f1b';g.fillRect(0,0,256,256);g.strokeStyle='#d8cdba';g.lineWidth=13;for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){const x=i*64+(j%2?32:0),y=j*56;g.beginPath();for(let k=0;k<=6;k++){const a=k*Math.PI/3+Math.PI/6;g.lineTo(x+Math.cos(a)*32,y+Math.sin(a)*32)}g.stroke()}
   t.jali=tex(c,true,[1.1,1.1])}
  // leaves on a clear background
  const leaves=(n,make)=>{const c=canvas(n),g=c.getContext('2d');make(g,n);const im=g.getImageData(0,0,n,n),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=58;d[i+1]=88;d[i+2]=34}g.putImageData(im,0,0);const x=tex(c,true);x.wrapS=x.wrapT=T.ClampToEdgeWrapping;return x};
  const q=rng(99),green=(a,b)=>{const k=q();return`rgb(${a[0]+(b[0]-a[0])*k|0},${a[1]+(b[1]-a[1])*k|0},${a[2]+(b[2]-a[2])*k|0})`};
  t.leaf=leaves(512,(g,n)=>{for(let i=0;i<210;i++){const a=q()*6.283,r=Math.sqrt(q())*n*.4;leaf(g,n/2+Math.cos(a)*r,n/2+Math.sin(a)*r,a+(q()-.5)*2,30+q()*30,green([52,84,26],[132,164,62]))}});
  t.needle=leaves(512,(g,n)=>{for(let i=0;i<420;i++){const a=q()*6.283,r=Math.sqrt(q())*n*.36;leaf(g,n/2+Math.cos(a)*r,n/2+Math.sin(a)*r+20,-Math.PI/2+(q()-.5)*1.3,26+q()*34,green([30,58,28],[84,116,50]))}});
  t.bloom=leaves(256,(g,n)=>{for(let i=0;i<26;i++){const x=20+q()*216,y=60+q()*120;g.strokeStyle='#4d7a34';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(128+(x-128)*.6,256);g.stroke()}for(let i=0;i<34;i++)leaf(g,20+q()*216,130+q()*110,-Math.PI/2+(q()-.5)*2,30,green([50,96,34],[110,150,60]));for(let i=0;i<24;i++)flower(g,24+q()*208,40+q()*130,15+q()*6,['#ffffff','#fff2f2','#ffe9ee'][i%3],'#ffd34d')});
  t.palm=leaves(256,(g,n)=>{g.strokeStyle='#6b8a3a';g.lineWidth=6;g.beginPath();g.moveTo(0,128);g.lineTo(250,128);g.stroke();for(let x=16;x<246;x+=7)for(const s of[-1,1]){const l=108*Math.sin(Math.min(1,(256-x)/150)*1.57)*(x<50?x/50:1);g.strokeStyle=green([58,92,34],[128,156,66]);g.lineWidth=5;g.beginPath();g.moveTo(x,128);g.lineTo(x+26,128+s*l);g.stroke()}});
  // peacock tail
  {const c=canvas(1024,512),g=c.getContext('2d');for(let row=5;row>=1;row--){const R=130+row*66;const m=7+row*3;for(let i=0;i<=m;i++){const a=Math.PI+(i+(row%2)*.5)/(m+.5)*Math.PI,x=512+Math.cos(a)*R,y=505+Math.sin(a)*R;g.strokeStyle='#2f6b45';g.lineWidth=22;g.beginPath();g.moveTo(512,505);g.lineTo(x,y);g.stroke();
      for(const[s,k]of[[38,'#3f8f4e'],[30,'#b8872f'],[22,'#1fa7a0'],[13,'#1b2f8f']]){g.fillStyle=k;g.beginPath();g.ellipse(x,y,s*.8,s,a+Math.PI/2,0,7);g.fill()}}}
   t.tail=tex(c,true);t.tail.wrapS=t.tail.wrapT=T.ClampToEdgeWrapping}
  {const c=canvas(64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.3,'#ffffffaa');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);t.dot=tex(c,true)}
  return t}
