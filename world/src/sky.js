// Sky, sun, clouds, stars and the four times of day
import * as T from 'three';
const C=h=>new T.Color(h);
export const TIMES={
  morning:{name:'Morning',az:118,el:24,top:'#3f7fc4',mid:'#a9cbe6',low:'#ffe0bd',sun:'#ffdcae',power:3.5,sky:.62,fog:'#dcd7d2',dense:.00062,cloud:'#fff3e6',shade:'#a9b4cc',exposure:1.02,night:0},
  day:{name:'Midday',az:150,el:56,top:'#1f64b8',mid:'#7fb6e6',low:'#d8e9f4',sun:'#fff6e6',power:3.7,sky:.7,fog:'#c9dcea',dense:.00045,cloud:'#ffffff',shade:'#b4c3d6',exposure:.92,night:0},
  sunset:{name:'Sunset',az:248,el:11,top:'#35508f',mid:'#d98e7d',low:'#ffb066',sun:'#ffad66',power:3.7,sky:.55,fog:'#eab693',dense:.0007,cloud:'#ffc9a0',shade:'#8a6c8f',exposure:1.05,night:0},
  night:{name:'Moonlight',az:152,el:44,top:'#050b22',mid:'#122450',low:'#2b4274',sun:'#a9c4ff',power:1.25,sky:.34,fog:'#1b2c52',dense:.0007,cloud:'#5a6f9e',shade:'#16213f',exposure:1.25,night:1}};
const COMMON=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
uniform vec3 uTop,uMid,uLow,uSun,uDir,uCloud,uShade;uniform float uTime,uNight;
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(uLow,uMid,smoothstep(0.,.2,h));c=mix(c,uTop,smoothstep(.1,.75,h));float s=max(dot(d,uDir),0.);
  c+=uSun*(pow(s,6.)*.16*(1.-uNight*.6)+pow(s,48.)*.3*(1.-uNight*.7));return c;}`;
export const skyUniforms={uTop:{value:C(0)},uMid:{value:C(0)},uLow:{value:C(0)},uSun:{value:C(0)},uDir:{value:new T.Vector3(0,1,0)},uCloud:{value:C(0)},uShade:{value:C(0)},uTime:{value:0},uNight:{value:0},uDisc:{value:1}};
export function makeSky(){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyUniforms,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:COMMON+`varying vec3 vD;uniform float uDisc;void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=dot(d,uDir);
    if(d.y>0.){if(uNight>.5){vec2 g=vec2(atan(d.x,d.z)*90.,d.y*130.);vec2 i=floor(g);float r=h21(i);vec2 o=fract(g)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6;c+=step(.93,r)*smoothstep(.12,0.,length(o))*(.6+.4*sin(uTime*2.+r*90.))*smoothstep(.02,.3,d.y)*1.6;
        float md=length(d-uDir);vec2 q=d.xy*60.;c=mix(c,vec3(1.35,1.32,1.2)*(.78+.3*fbm(q)),smoothstep(.036,.033,md)*uDisc);}
      else c+=uSun*smoothstep(.99955,.9998,s)*14.*uDisc;
      vec2 p=d.xz/(d.y+.09)*1.05+uTime*.004;float n=fbm(p*1.15),m2=fbm(p*1.15+uDir.xz*.16);float a=smoothstep(.5,.78,n)*smoothstep(.015,.22,d.y);
      float lit=clamp(.55+(n-m2)*3.2,0.,1.);vec3 k=mix(uShade,uCloud,lit)+uSun*pow(max(s,0.),10.)*.45*(1.-a*.6);c=mix(c,k,a*.92);
      float hi=smoothstep(.5,.9,fbm(p*vec2(.5,2.2)+9.))*smoothstep(.1,.5,d.y);c=mix(c,uCloud,hi*.22);}
    else c=mix(uLow,uLow*.8,smoothstep(0.,-.3,d.y));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const s=new T.Mesh(new T.SphereGeometry(1,48,32),m);s.frustumCulled=false;s.renderOrder=-10;return s}
export const SKYGLSL=COMMON;
export const dirOf=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e))};
