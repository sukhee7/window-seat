// Water with a real mirror image, ripples and sun sparkle
import * as T from 'three';
import{Reflector}from'three/addons/objects/Reflector.js';
import{SKYGLSL,skyUniforms}from'./sky.js';
export function makeWater(geo,{size,normal,ripple,scale,deep,flow,fogU,active}){
  const shader={name:'Water',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uDeep:{value:new T.Color(deep)},uMirror:{value:1}},
    vertexShader:`uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:SKYGLSL+`uniform sampler2D tDiffuse,uNorm;uniform vec3 uDeep,uFog,color;uniform float uMirror,uDense,uRip,uScale;uniform vec2 uFlow;varying vec4 vU;varying vec3 vW;
    void main(){vec3 v=cameraPosition-vW;float dist=length(v);v/=dist;vec2 p=vW.xz/uScale;vec2 a=texture2D(uNorm,p+uFlow*uTime).xy-.5,b=texture2D(uNorm,p*2.3-uFlow.yx*uTime*1.3+.4).xy-.5,e=texture2D(uNorm,p*.21+uFlow*uTime*.3).xy-.5;
      vec2 r=(a+b*.6+e*.8)*uRip;float calm=1./(1.+dist*.006);vec3 n=normalize(vec3(r.x,1.,-r.y));vec2 uv=vU.xy/vU.w+r*.16*calm;
      vec3 R=reflect(-v,n);R.y=abs(R.y);vec3 m=mix(skyBase(normalize(R)),texture2D(tDiffuse,uv).rgb,uMirror);
      float f=.05+.95*pow(1.-max(dot(n,v),0.),4.);f=mix(f,1.,.12);vec3 body=uDeep*(.35+.65*max(uDir.y,0.))*(1.-uNight*.75);
      vec3 c=mix(body,m,clamp(f+.18*uMirror,0.,1.));vec3 h=normalize(v+uDir);vec3 n2=normalize(vec3(r.x*1.6,1.,-r.y*1.6));c+=uSun*pow(max(dot(n2,h),0.),420.)*7.;
      c=mix(c,uFog,1.-exp(-uDense*uDense*dist*dist));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`};
  const w=new Reflector(geo,{textureWidth:size[0],textureHeight:size[1],shader,multisample:0,clipBias:.02});
  Object.assign(w.material.uniforms,skyUniforms,{uNorm:{value:normal},uRip:{value:ripple},uScale:{value:scale},uFlow:{value:new T.Vector2(...flow)},uFog:fogU.color,uDense:fogU.dense});
  const mirror=w.onBeforeRender;let inside=false;w.skip=0;w.tick=0;
  w.onBeforeRender=function(r,s,c){if(w.off||c.userData.mirror)return;const on=active(c.position);w.material.uniforms.uMirror.value=on?1:0;if(!on||inside)return;inside=true;w.tick++;w.pre?.();mirror.call(w,r,s,c);w.post?.();inside=false};
  w.rotation.x=-Math.PI/2;w.updateMatrixWorld();w.receiveShadow=false;return w}
