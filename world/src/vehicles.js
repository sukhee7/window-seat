import * as T from 'three';
import{Geo}from'./geo.js';
const hull=(rows,n=4)=>rows.map(([z,b,t,w])=>Array.from({length:49},(_,i)=>{const u=i/48*2*Math.PI,c=Math.cos(u),s=Math.sin(u),q=v=>Math.sign(v)*Math.abs(v)**(2/n);return[w*q(c),(b+t)/2+(t-b)/2*q(s),z]}));
const shut=l=>{const e=r=>r.map((_,i)=>{const n=r.length-1,a=r[i],b=r[(i+(n>>1))%n];return[(a[0]+b[0])/2*0,r[0][1],a[2]]});const mid=r=>{const y=(Math.min(...r.map(p=>p[1]))+Math.max(...r.map(p=>p[1])))/2;return r.map(p=>[0,y,p[2]])};return[mid(l[0]),l[0],...l,l.at(-1),mid(l.at(-1))]};
const foil=(rows,up)=>rows.map(([a,h,z,c,t])=>Array.from({length:29},(_,i)=>{const u=i/28*2*Math.PI,k=(1-Math.cos(u))/2,th=t*Math.sin(u)*(1.25-.75*k)*Math.sqrt(Math.max(.02,1-k*.6)),p=z+c*(.5-k);return up?[th,a,p]:[a,h+th,p]}));
const fine=(rows,k=4)=>{const o=[];for(let i=0;i<rows.length-1;i++)for(let j=0;j<k;j++){const P=d=>rows[Math.min(rows.length-1,Math.max(0,i+d))],t=j/k;o.push(rows[0].map((_,c)=>{const a=P(-1)[c],b=P(0)[c],e=P(1)[c],f=P(2)[c];return .5*(2*b+(e-a)*t+(2*a-5*b+4*e-f)*t*t+(3*b-a-3*e+f)*t**3)}))}o.push(rows.at(-1));return o};
function wheel(mats,r,w,spokes=5){const g=new Geo(),s=[];const ring=(m,list)=>{const p=[],n=[],u=[],q=[],k=28;list.forEach(([a,x],i)=>{const f=list[Math.max(0,i-1)],e=list[Math.min(list.length-1,i+1)],dx=e[1]-f[1],da=e[0]-f[0],l=Math.hypot(dx,da)||1;for(let j=0;j<=k;j++){const t=j/k*2*Math.PI;p.push(x,Math.cos(t)*a,Math.sin(t)*a);n.push(-da/l,Math.cos(t)*dx/l,Math.sin(t)*dx/l);u.push(t,i);if(i&&j){const c=i*(k+1)+j;q.push(c-k-2,c-1,c,c-k-2,c,c-k-1)}}});g.put(m,p,n,u,q)};
  ring('rubber',[[r*.66,-w/2],[r*.9,-w/2],[r*.985,-w*.36],[r,-w*.2],[r,w*.2],[r*.985,w*.36],[r*.9,w/2],[r*.66,w/2]]);ring('chrome',[[r*.68,-w*.5],[r*.62,-w*.36],[r*.6,0],[r*.62,w*.36],[r*.68,w*.5]]);
  for(const e of[-1,1]){for(let i=0;i<spokes;i++){const a=i/spokes*2*Math.PI;g.bar('chrome',[e*w*.34,Math.cos(a)*r*.08,Math.sin(a)*r*.08],[e*w*.42,Math.cos(a)*r*.65,Math.sin(a)*r*.65],r*.17)}g.bar('chrome',[0,0,0],[e*w*.44,0,0],r*.26)}
  g.bar('dark',[-w*.12,0,0],[w*.12,0,0],r*1.1);return g.mesh(mats)}
export function makeVehicles(mats){
  const V={};
  {const g=new Geo(),b=new T.Group();
    g.surf('white',hull(fine([[4.15,.86,1.74,.42],[4,.76,1.82,.57],[3.2,.66,1.95,.66],[2.1,.58,2.12,.74],[1,.55,2.3,.76],[-.6,.58,2.35,.74],[-2.2,.85,2.2,.5],[-3.8,1.25,2.05,.26],[-5.2,1.6,1.98,.08],[-5.25,1.75,1.85,.02]]),2.5));
    g.surf('paint',hull(fine([[4.17,.85,1.75,.43],[4,.745,1.835,.585],[3.2,.645,1.965,.675],[2.7,.62,2.035,.715]]),2.5)).surf('paint',hull(fine([[-3.1,1.07,2.14,.39],[-3.8,1.235,2.065,.275],[-4.5,1.42,2.03,.18]]),2.5));
    for(const s of[-1,1])g.surf('paint',[[2.8,1.42,1.3],[1,1.46,1.34],[-1,1.5,1.4],[-3.4,1.66,1.6]].map(([z,t,m])=>{const w=z>1?.757:z>-1.5?.757:.37;return[[s*(w+.012),t,z],[s*(w+.012),m,z]]}));
    g.surf('glass',hull(fine([[2.15,1.75,2.1,.62],[1.3,1.7,2.78,.68],[.2,1.7,2.86,.69],[-1,1.75,2.76,.62],[-2,1.8,2.3,.4]]),3));
    for(const z of[1.35,.25,-.85])for(const s of[-1,1])g.bar('white',[s*.72,2.02,z],[s*.58,2.8,z-.12],.08);
    g.surf('white',foil([[-5.7,3.05,.45,.5,.02],[-5.6,3.04,.45,1,.07],[-4.6,3,.5,1.35,.1],[-1,2.92,.55,1.6,.13],[1,2.92,.55,1.6,.13],[4.6,3,.5,1.35,.1],[5.6,3.04,.45,1,.07],[5.7,3.05,.45,.5,.02]]));
    for(const s of[-1,1]){g.surf('paint',foil([[s*4.2,2.99,.505,1.43,.115],[s*5.6,3.04,.45,1.04,.085],[s*5.74,3.05,.45,.52,.03]])).bar('chrome',[s*.7,.95,.7],[s*3,2.9,.55],.09).bar('chrome',[s*.7,.95,.35],[s*2.7,2.9,.2],.06).surf('paint',foil([[s*.1,1.95,-4.6,1.15,.06],[s*1.7,1.98,-4.75,.85,.045],[s*1.95,1.99,-4.8,.4,.01]])).bar('white',[s*.5,.75,.8],[s*1.2,.34,.75],.12);
      const w=wheel(mats,.33,.2);w.position.set(s*1.24,.33,.75);b.add(w);const e=new Geo();e.turn(s>0?'green':'tail',0,0,[[.01,-.06],[.07,0],[.01,.07]],10);const l=e.mesh(mats);l.position.set(s*5.75,3.05,.5);b.add(l)}
    g.surf('paint',foil([[1.75,0,-4.4,1.7,.05],[2.3,0,-4.65,1.2,.05],[3.35,0,-4.95,.8,.04],[3.5,0,-5,.4,.01]],true)).bar('white',[0,.8,3.2],[0,.34,3.35],.1);const nw=wheel(mats,.28,.16);nw.position.set(0,.28,3.38);b.add(nw);
    for(const s of[-1,1])g.bar('dark',[s*.42,.78,3.6],[s*.42,.66,3.2],.1);g.box('dark',0,1.02,4.13,.5,.16,.06);
    const p=new T.Group(),pg=new Geo();pg.surf('chrome',hull(fine([[.42,-.01,.01,.01],[.3,-.12,.12,.12],[0,-.24,.24,.24]]),2));for(const s of[-1,1])pg.surf('dark',[.1,.4,.8,1.12,1.18].map((d,i)=>[[-.02,-.09],[.04,-.02],[.02,.09],[-.02,.05],[-.02,-.09]].map(([z,x])=>[x*(i>3?.5:1.2),s*d,z*(s)])));pg.mesh(mats,p);
    const disc=new T.Mesh(new T.CircleGeometry(1.2,40),mats.blur);disc.position.z=.05;p.add(disc);p.position.set(0,1.3,4.2);b.add(p);g.mesh(mats,b);V.plane=b;b.userData={prop:p,disc,wheels:[]}}
  {const g=new Geo(),b=new T.Group(),wh=[];
    g.surf('paint',shut(hull(fine([[2.25,.36,.6,.55],[2.18,.28,.73,.84],[1.8,.24,.81,.93],[.9,.22,.92,.95],[0,.22,.95,.95],[-1,.22,.99,.97],[-1.8,.26,1.01,.95],[-2.15,.32,.96,.86],[-2.22,.42,.86,.7]]),5)));
    g.surf('glass',hull(fine([[1.05,.85,.93,.7],[.35,.85,1.3,.72],[-.2,.85,1.38,.71],[-.9,.85,1.34,.7],[-1.75,.9,1.02,.66]]),3.4)).surf('paint',hull(fine([[.22,1.28,1.375,.52],[-.2,1.3,1.415,.6],[-.75,1.3,1.4,.58],[-1.05,1.24,1.335,.5]]),4));
    for(const s of[-1,1]){g.bar('paint',[s*.69,.92,.98],[s*.58,1.33,.2],.07).bar('paint',[s*.58,1.33,-.9],[s*.68,.98,-1.7],.13).bar('dark',[s*.7,.95,-.3],[s*.6,1.33,-.35],.06).box('paint',s*1.02,1,.62,.2,.13,.18,{tx:.8}).bar('dark',[s*.95,.95,.6],[s*.85,.92,.6],.05);
      g.box('lamp',s*.52,.63,2.2,.46,.1,.16,{tx:.92,tz:.5}).box('tail',s*.58,.82,-2.2,.46,.08,.06).bar('chrome',[s*.6,.36,-2.1],[s*.6,.36,-2.34],.13).box('dark',s*.955,.5,0,.03,.03,2.2);
      for(const z of[1.35,-1.35]){g.bar('dark',[s*.7,.42,z],[s*.965,.42,z],.84);const w=wheel(mats,.36,.25,z>0?5:5);w.position.set(s*.87,.36,z);const pv=new T.Group();pv.position.copy(w.position);w.position.set(0,0,0);pv.add(w);b.add(pv);wh.push([pv,w,z>0])}}
    g.box('dark',0,.4,2.22,1,.16,.06).box('dark',0,.34,-2.2,1.1,.16,.06).box('white',0,.6,-2.225,.5,.13,.02).box('dark',0,.26,0,1.75,.12,3.9).box('white',0,.955,1.3,.22,.012,1.5).box('paint',0,1.14,-2.02,1.6,.05,.34).box('dark',-.6,1.05,-2.02,.06,.16,.12).box('dark',.6,1.05,-2.02,.06,.16,.12);
    g.mesh(mats,b);V.car=b;b.userData={wheels:wh}}
  {const g=new Geo(),b=new T.Group(),wh=[];for(const z of[.72,-.68]){const w=wheel(mats,.34,z>0?.13:.17,7);const pv=new T.Group();pv.position.set(0,.34,z);pv.add(w);b.add(pv);wh.push([pv,w,z>0])}
    g.surf('paint',hull(fine([[.55,.8,.95,.05],[.45,.72,1.04,.15],[.2,.68,1.06,.19],[-.05,.7,.98,.15],[-.2,.74,.88,.08]]),2.5)).surf('paint',hull(fine([[.95,.78,.86,.03],[.8,.68,1.02,.14],[.62,.7,1.12,.17],[.5,.8,1.1,.12]]),2.5)).surf('paint',hull(fine([[-.5,.78,.92,.13],[-.85,.9,1,.1],[-1.05,.99,1.02,.03]]),3)).surf('dark',hull(fine([[-.12,.78,.9,.1],[-.35,.76,.89,.15],[-.62,.8,.95,.13]]),3)).box('chrome',0,.46,.02,.26,.34,.42).box('dark',0,.62,.05,.2,.16,.5).surf('paint',hull(fine([[1.02,.6,.7,.07],[.72,.68,.73,.09],[.45,.6,.68,.07]]),3));
    for(const s of[-1,1])g.bar('chrome',[s*.1,.34,.72],[s*.1,.98,.5],.05).bar('dark',[s*.1,.98,.5],[s*.36,1.02,.4],.05).bar('chrome',[s*.1,.4,-.05],[s*.1,.34,-.68],.07);
    g.bar('chrome',[.17,.32,.15],[.17,.42,-.9],.1).box('lamp',0,.93,.955,.17,.13,.08).box('tail',0,.95,-1.05,.12,.05,.04);
    g.surf('jacket',[[.86,-.38,.17,.13],[1.05,-.32,.19,.13],[1.25,-.18,.22,.14],[1.4,-.06,.2,.12],[1.46,-.02,.08,.08]].map(([y,z,a,c])=>Array.from({length:25},(_,i)=>{const t=i/12*Math.PI;return[Math.cos(t)*a,y,z+Math.sin(t)*c]})));
    g.surf('white',hull(fine([[.2,1.59,1.61,.01],[.16,1.5,1.7,.09],[.06,1.455,1.765,.14],[-.06,1.455,1.765,.14],[-.15,1.5,1.7,.08],[-.18,1.59,1.61,.01]]),2)).surf('glass',hull(fine([[.225,1.58,1.6,.02],[.19,1.53,1.67,.09],[.1,1.53,1.67,.142]]),2.4));
    for(const s of[-1,1])g.bar('jacket',[s*.2,1.36,-.07],[s*.32,1.14,.14],.11).bar('jacket',[s*.32,1.14,.14],[s*.34,1.04,.38],.09).bar('jeans',[s*.12,.92,-.36],[s*.21,.74,.1],.16).bar('jeans',[s*.21,.74,.1],[s*.2,.42,-.2],.12).box('dark',s*.2,.38,-.14,.1,.09,.26);
    g.mesh(mats,b);V.bike=b;b.userData={wheels:wh}}
  {const g=new Geo(),b=new T.Group();
    const H=fine([[-2.9,-.32,.62,.98],[-2,-.36,.64,1.06],[-.6,-.38,.68,1.08],[.9,-.34,.76,.98],[2.1,-.18,.88,.7],[2.9,.12,.98,.34],[3.3,.45,1.02,.06]]).map(([z,b,t,w])=>[z,b,t,w]);
    const sec=([z,b,t,w])=>[[-w*.92,t,z],[-w,t-.12,z],[-w*.97,b+(t-b)*.45,z],[-w*.7,b+(t-b)*.16,z],[0,b,z],[w*.7,b+(t-b)*.16,z],[w*.97,b+(t-b)*.45,z],[w,t-.12,z],[w*.92,t,z]];
    const rows=H.map(sec);g.surf('white',rows.map(r=>r.map(p=>p)));g.surf('paint',H.map(([z,b,t,w])=>[[-w*1.012,t-.1,z],[-w*.985,b+(t-b)*.52,z]]));g.surf('paint',H.map(([z,b,t,w])=>[[w*.985,b+(t-b)*.52,z],[w*1.012,t-.1,z]]));
    g.surf('white',H.filter(h=>h[0]>.55).map(([z,b,t,w])=>[-1,-.5,0,.5,1].map(u=>[u*w*.92,t+.09*(1-u*u),z])));g.surf('paint',H.filter(h=>h[0]>.55).map(([z,b,t,w])=>[-.22,0,.22].map(u=>[u*w,t+.102,z])));
    g.surf('floor',H.filter(h=>h[0]<.75).map(([z,b,t,w])=>[-.92,-.86,0,.86,.92].map((u,i)=>[u*w,i%4?.22:t,z])));g.box('white',0,.32,-2.88,1.9,.75,.1).box('white',0,.5,.72,1.7,.6,.08);
    g.surf('glass',[[.62,.98,.93],[1.12,.72,.72]].map(([y,z,w])=>[-1,-.6,0,.6,1].map(u=>[u*w,y+.02,z-.0+(-u*u*.35)])).map((r,k)=>r.map(p=>[p[0],p[1]+(k?0:.1),p[2]+(k?-.12:.2)])));
    for(const s of[-1,1]){g.box('jacket',s*.45,.42,-.35,.62,.24,.62).box('jacket',s*.45,.78,-.68,.62,.62,.14,{tx:.86});g.bar('chrome',[s*.9,.75,1.05],[s*.35,1.12,2.6],.035).bar('chrome',[s*.9,.75,1.05],[s*.92,1.02,1.2],.035)}g.box('jacket',0,.44,-1.7,1.6,.28,.6).box('jacket',0,.76,-2.02,1.6,.5,.12);
    g.box('dark',0,.82,-3.12,.5,.62,.46,{tx:.8,tz:.8}).box('paint',0,.98,-3.12,.52,.1,.48).box('dark',0,.2,-3.15,.16,.8,.24).bar('chrome',[.45,.95,.42],[.45,1.02,.5],.34);
    // driver in a life jacket
    g.surf('vest',[[.52,-.42,.19,.15],[.75,-.44,.22,.16],[.98,-.45,.23,.15],[1.12,-.45,.12,.1]].map(([y,z,a,c])=>Array.from({length:17},(_,i)=>{const t=i/8*Math.PI;return[.45+Math.cos(t)*a,y,z+Math.sin(t)*c]})));g.surf('skin',hull(fine([[-.33,1.28,1.36,.05],[-.38,1.2,1.44,.1],[-.48,1.2,1.45,.1],[-.55,1.27,1.4,.05]]),2).map(r=>r.map(([x,y,z])=>[x+.45,y,z])));g.surf('paint',hull(fine([[-.28,1.36,1.375,.08],[-.36,1.36,1.46,.11],[-.48,1.35,1.49,.115],[-.57,1.35,1.42,.05]]),2).map(r=>r.map(([x,y,z])=>[x+.45,y,z])));
    for(const s of[-1,1])g.bar('jacket',[.45+s*.2,1.02,-.42],[.45+s*.26,.84,-.12],.1).bar('skin',[.45+s*.26,.84,-.12],[.45+s*.13,.98,.36],.075).bar('jeans',[.45+s*.11,.55,-.35],[.45+s*.13,.5,.1],.15);
    g.bar('chrome',[0,.8,-2.7],[0,2.1,-2.75],.03);g.surf('paint',[[2.08,-2.76],[1.7,-2.76]].map(([y,z])=>[0,.25,.5,.75].map((d,i)=>[Math.sin(i*2)*.05,y,z-d])));
    g.mesh(mats,b);V.boat=b;b.userData={wheels:[]}}
  return V}
