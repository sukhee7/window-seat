// Shape builder. Sizes in metres; texture positions are in metres too, so stone blocks keep one size everywhere.
import * as T from 'three';
export const rad=Math.PI/180;
export class Geo{
  constructor(){this.parts={}}
  put(mat,p,n,uv,idx,ao=1){const o=this.parts[mat]??={p:[],n:[],u:[],c:[],i:[]},b=o.p.length/3;for(const v of p)o.p.push(v);for(const v of n)o.n.push(v);for(const v of uv)o.u.push(v);
    for(let i=0;i<p.length/3;i++){const a=Array.isArray(ao)?ao[i]:ao;o.c.push(a,a,a)}for(const v of idx)o.i.push(v+b);return this}
  quad(mat,a,b,c,d,ao=1,uv){const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];let l=Math.hypot(...n);
    if(l<1e-9){const e=c.map((v,i)=>v-a[i]);n=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];l=Math.hypot(...n)||1}n=n.map(v=>v/l);
    let t;if(uv)t=uv;else{const f=Math.abs(n[1])>.75,k=Math.hypot(n[0],n[2])||1;t=[a,b,c,d].flatMap(q=>f?[q[0],-q[2]]:[(q[0]*n[2]-q[2]*n[0])/k,q[1]])}
    return this.put(mat,[...a,...b,...c,...d],[...n,...n,...n,...n],t,[0,1,2,0,2,3],ao)}
  // box with optional narrower top (tx,tz) and turn a (degrees)
  box(mat,x,y,z,w,h,l,{tx=1,tz=1,a=0,ao=1,low=ao}={}){const s=Math.sin(a*rad),k=Math.cos(a*rad),c=(i,j,m)=>{const u=i*w/2*(j>0?tx:1),d=m*l/2*(j>0?tz:1);return[x+u*k+d*s,y+j*h/2,z+d*k-u*s]};
    const side=[low,low,ao,ao];this.quad(mat,c(-1,-1,1),c(1,-1,1),c(1,1,1),c(-1,1,1),side).quad(mat,c(1,-1,-1),c(-1,-1,-1),c(-1,1,-1),c(1,1,-1),side).quad(mat,c(1,-1,1),c(1,-1,-1),c(1,1,-1),c(1,1,1),side).quad(mat,c(-1,-1,-1),c(-1,-1,1),c(-1,1,1),c(-1,1,-1),side);
    this.quad(mat,c(-1,1,1),c(1,1,1),c(1,1,-1),c(-1,1,-1),ao);return this.quad(mat,c(-1,-1,-1),c(1,-1,-1),c(1,-1,1),c(-1,-1,1),low*.7)}
  // upright walls over a floor plan [[x,z],...] listed anticlockwise from above, with a flat lid
  prism(mat,plan,y0,y1,{lid=true,ao=1,low=ao}={}){const n=plan.length;plan.forEach((a,i)=>{const b=plan[(i+1)%n];this.quad(mat,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[low,low,ao,ao])});
    if(lid)this.put(mat,plan.flatMap(([x,z])=>[x,y1,z]),plan.flatMap(()=>[0,1,0]),plan.flatMap(([x,z])=>[x,-z]),plan.slice(2).flatMap((_,i)=>[0,i+1,i+2]),ao);return this}
  // turned round shape from [radius, height, shade] rings. ribs = soft vertical folds
  turn(mat,x,z,rings,m=32,{ribs=0,deep=.06}={}){const p=[],n=[],u=[],q=[],c=[],R=Math.max(...rings.map(r=>r[0]));let len=0;
    rings.forEach(([a,y,ao=1],r)=>{const f=rings[Math.max(0,r-1)],v=rings[Math.min(rings.length-1,r+1)],dy=v[1]-f[1],da=v[0]-f[0],l=Math.hypot(dy,da)||1;if(r)len+=Math.hypot(a-rings[r-1][0],y-rings[r-1][1]);
      for(let i=0;i<=m;i++){const t=i/m*2*Math.PI,s=Math.sin(t),k=Math.cos(t),w=ribs?1+deep*Math.abs(Math.sin(t*ribs/2)):1;p.push(x+s*a*w,y,z+k*a*w);n.push(s*dy/l,-da/l,k*dy/l);u.push(t*R,len);c.push(ao);
        if(r&&i){const e=r*(m+1)+i;q.push(e-m-2,e-m-1,e,e-m-2,e,e-1)}}});return this.put(mat,p,n,u,q,c)}
  bar(mat,a,b,t=.1){const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),f=d.map(v=>v/l),e=Math.abs(f[1])>.8?[1,0,0]:[0,1,0],cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    let u=cr(e,f);const k=Math.hypot(...u);u=u.map(v=>v/k);const w=cr(f,u),m=8,p=[],n=[],uv=[],q=[];for(let i=0;i<=m;i++){const g=i/m*2*Math.PI,c=Math.cos(g),s=Math.sin(g),o=u.map((v,j)=>v*c+w[j]*s);for(const[j,z]of[[0,a],[1,b]]){p.push(...z.map((v,h)=>v+o[h]*t/2));n.push(...o);uv.push(i/m*t*3,j*l)}if(i){const h=i*2;q.push(h-2,h,h+1,h-2,h+1,h-1)}}
    return this.put(mat,p,n,uv,q)}
  // smooth skin through rows of points
  surf(mat,rows,ao=1){const m=rows[0].length,p=rows.flat(2),n=new Array(p.length).fill(0),q=[],u=[];
    for(let r=0;r<rows.length;r++)for(let i=0;i<m;i++)u.push(i/(m-1),r/(rows.length-1));
    for(let r=1;r<rows.length;r++)for(let i=1;i<m;i++){const a=(r-1)*m+i-1,b=r*m+i-1,c=r*m+i,d=(r-1)*m+i;q.push(a,b,c,a,c,d);const A=p.slice(a*3,a*3+3),Q=p.slice(c*3,c*3+3),B=p.slice(b*3,b*3+3),D=p.slice(d*3,d*3+3),x=Q.map((v,k)=>v-A[k]),y=D.map((v,k)=>v-B[k]),o=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];for(const v of[a,b,c,d])for(let k=0;k<3;k++)n[v*3+k]+=o[k]}
    for(let r=0;r<rows.length;r++)if(Math.hypot(...[0,1,2].map(k=>p[r*m*3+k]-p[(r*m+m-1)*3+k]))<1e-4)for(let k=0;k<3;k++){const a=r*m*3+k,b=(r*m+m-1)*3+k;n[a]=n[b]=n[a]+n[b]}
    for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return this.put(mat,p,n,u,q,ao)}
  /* Walls. F = {o:[x,z], a:degrees it faces}: u runs to the right as you look at the wall, d comes out of it */
  at(F,u,y,d){const s=Math.sin(F.a*rad),k=Math.cos(F.a*rad);return[F.o[0]+k*u+s*d,y,F.o[1]-s*u+k*d]}
  face(mat,F,outline,holes=[],d=0,{ao=1,uv,shade}={}){const V=l=>l.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(V(outline),holes.map(h=>V([...h].reverse()))),pts=[...outline,...holes.flatMap(h=>[...h].reverse())],s=Math.sin(F.a*rad),k=Math.cos(F.a*rad);
    return this.put(mat,pts.flatMap(([u,y])=>this.at(F,u,y,d)),pts.flatMap(()=>[s,0,k]),pts.flatMap(p=>uv?uv(...p):p),tri.flat(),shade?pts.map(p=>shade(...p)):ao)}
  rect(mat,F,u0,u1,y0,y1,d,o){return this.face(mat,F,[[u0,y0],[u1,y0],[u1,y1],[u0,y1]],[],d,o)}
  // the inside edge of an opening, running back from depth d0 to d1 and narrowing by k
  reveal(mat,F,line,d0,d1,k=1,ao0=1,ao1=.6){const cx=(line[0][0]+line[1][0])/2,y0=line[0][1],sm=line.map(([u,y])=>[cx+(u-cx)*k,y0+(y-y0)*(k+(1-k)*.45)]),n=line.length;let len=0;
    for(let i=1;i<n;i++){const j=(i+1)%n,a=line[i],b=line[j],c=sm[j],e=sm[i],w=Math.hypot(b[0]-a[0],b[1]-a[1]),nn=q=>{const f=line[(q+n-1)%n],g=line[(q+1)%n];let x,y;if(q===1){x=0;y=1;return[-1,0]}if(q===0)return[1,0];x=-(g[1]-f[1]);y=g[0]-f[0];const l=Math.hypot(x,y)||1;return[x/l,y/l]};
      const s=Math.sin(F.a*rad),t=Math.cos(F.a*rad),N=([x,y])=>[t*x,y,-s*x],na=N(nn(i)),nb=N(nn(j));
      this.put(mat,[...this.at(F,...a,d0),...this.at(F,...b,d0),...this.at(F,...c,d1),...this.at(F,...e,d1)],[...na,...nb,...nb,...na],[len,0,len+w,0,len+w,d0-d1,len,d0-d1],[0,1,2,0,2,3],[ao0,ao0,ao1,ao1]);len+=w}
    this.quad(mat,this.at(F,...line[0],d0),this.at(F,...line[1],d0),this.at(F,...sm[1],d1),this.at(F,...sm[0],d1),[ao0*.9,ao0*.9,ao1,ao1]);
    return sm}
  // flat raised frame round a rectangle, using a strip pattern
  frame(mat,F,u0,u1,y0,y1,w,d,bottom=false){const t=d-.12,R=(a,b,c,e,along)=>{const L=along?b-a:e-c;const uv=along?[0,0,L,0,L,1,0,1]:[0,1,0,0,L,0,L,1];this.quad(mat,this.at(F,a,c,d),this.at(F,b,c,d),this.at(F,b,e,d),this.at(F,a,e,d),1,uv.map((v,i)=>i%2?v:v*(1/Math.max(.3,w))*1))};
    R(u0,u1,y1-w,y1,true);R(u0,u0+w,y0,y1-w,false);R(u1-w,u1,y0,y1-w,false);if(bottom)R(u0+w,u1-w,y0,y0+w,true);
    for(const[a,b,c,e]of[[u0,u1,y0,y1]]){this.quad(mat,this.at(F,a,c,t),this.at(F,a,c,d),this.at(F,a,e,d),this.at(F,a,e,t));this.quad(mat,this.at(F,b,c,d),this.at(F,b,c,t),this.at(F,b,e,t),this.at(F,b,e,d));this.quad(mat,this.at(F,a,e,d),this.at(F,b,e,d),this.at(F,b,e,t),this.at(F,a,e,t))}return this}
  mesh(mats,group=new T.Group(),{cast=true,receive=true}={}){for(const[k,o]of Object.entries(this.parts)){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);
      if(!mats[k])throw Error('no material '+k);const m=new T.Mesh(g,mats[k]);m.name=k;m.castShadow=cast&&!mats[k].transparent;m.receiveShadow=receive;group.add(m)}return group}
}
// pointed arch outline, anticlockwise from bottom left
export function arch(w,y0,y1,cx=0,n=12){const sp=y1-w*.72,q=[[cx-w/2,y0],[cx+w/2,y0]],P=t=>[w/2*(1-t**2.15),sp+(y1-sp)*(t*.5+.5*Math.sin(t*Math.PI/2))];
  for(let i=0;i<=n;i++){const[a,b]=P(i/n);q.push([cx+a,b])}for(let i=n-1;i>=0;i--){const[a,b]=P(i/n);q.push([cx-a,b])}return q}
