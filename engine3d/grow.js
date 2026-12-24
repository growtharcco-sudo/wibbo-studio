// "How big can Wibbo grow?": one continuous zoom in true scale, from a strawberry to the Moon. C = metres per screen unit; everything is drawn at size/C.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {FOODS} from './foods.js';
import {giraffe,tower,everest,moon,tree,house,phys} from './things.js';
const FPS=30, GY=-1.75, RE=6.371e6, FIT={strawberry:2.75,duck:2.75,giraffe:3.1,tower:3.35,everest:2.7,moon:2.25}, W1=2.47; // W1: Wibbo's height without antenna at size 1
// sky by scale: log10(C), top colour, bottom colour, ground colour, stars
const SKY=[[-2.1,'#ff9fc8','#ffd0e6','#ff3f78',0],[-.7,'#38b8ff','#a5e8ff','#2fae2a',0],[.25,'#ff9a3d','#ffd27a','#dd8f1e',0],[1.95,'#3f8bff','#a9d4ff','#4aae35',0],[3.6,'#2f6df0','#a8d2ff','#3f9f58',0],[4.9,'#1b2f9a','#5aa2ff','#2f8f6a',.35],[6.2,'#0a0530','#2a1470','#3f8fe0',1]];
let R,scene,cam,bg,key,EP,TM,B,T,th=[],W,ground,gU,earth,trees=[],houses=[],clouds=[],conf,puff,crumbs,L=Math.log10,TH,o=new THREE.Object3D(),c=new THREE.Color(),c2=new THREE.Color();
const lg=(a,b,u)=>Math.pow(10,lerp(L(a),L(b),u));
function build(font){
  ({R,scene,cam,bg,key}=stage()); scene.remove(bg);
  bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},st:{value:0},t:{value:0},z:{value:0},sp:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.999,1.);}',
   fragmentShader:`varying vec2 u;uniform vec3 a,b;uniform float st,t,z,sp; float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec2 p=u*vec2(.5625,1.)-vec2(0.,-.12); float d=length(p),an=atan(p.x,p.y); vec3 k=mix(b,a,smoothstep(-.35,.95,u.y)); k=mix(k,mix(k,vec3(1.),.16),smoothstep(-.06,.06,sin(an*16.+t*.5))*(1.-st)*smoothstep(1.4,.2,d));
     if(st>.01){ float n1=sin(p.x*3.+1.7*sin(p.y*2.4)),n2=sin(p.y*3.6-1.4*sin(p.x*3.1)); k+=st*(vec3(.20,.03,.30)*smoothstep(-.1,1.,n1)+vec3(0.,.10,.30)*smoothstep(.1,1.,n2)); for(int i=0;i<3;i++){float s=9.+float(i)*8.; vec2 q=p*s+float(i)*7.; vec2 ip=floor(q); float h=H(ip); vec2 f=fract(q)-.5-(vec2(H(ip+3.1),H(ip+9.7))-.5)*.7; float l=length(f), cr=max(0.,1.-abs(f.x)*34.)*max(0.,1.-abs(f.y)*4.)+max(0.,1.-abs(f.y)*34.)*max(0.,1.-abs(f.x)*4.); k+=st*step(.62,h)*(smoothstep(.10,0.,l)+.6*cr*step(.86,h))*(.7+.3*sin(t*2.5+h*40.)); } }
     float sl=smoothstep(.72,1.,sin(an*46.+sin(an*17.)*3.))*smoothstep(.25,.9,d); float mv=smoothstep(.3,.7,fract(d*1.6-z*1.3+H(vec2(floor(an*14.),1.)))); k=mix(k,vec3(1.),sl*mv*sp*.75); gl_FragColor=vec4(k,1.);
     #include <colorspace_fragment>
    }`})); bg.renderOrder=-10; bg.frustumCulled=false; scene.add(bg);
  // ground whose pattern keeps zooming for ever
  gU={C:{value:1},g:{value:new THREE.Color()},ck:{value:0}}; const gm=new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.15}); gm.onBeforeCompile=s=>{Object.assign(s.uniforms,{gC:gU.C,gG:gU.g,gK:gU.ck}); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>','vec3 transformed=position; vG=position.xy;'); s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec2 vG;uniform float gC,gK;uniform vec3 gG; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`float l=log2(gC)/2.+40.; float f=fract(l); float s0=pow(4.,-f); float r=length(vG-vec2(0.,.3)); float a=0.; vec2 m=vG*s0; a+=vn(m*.9)*(1.-f)*.0+ .5*(vn(m*3.6)*f+vn(m*14.4)*(1.-f))+.5*(vn(m*1.8+7.)*f+vn(m*7.2+7.)*(1.-f));
      vec2 q=vG*1.15; float ch=abs(step(.5,fract(q.x*.5))-step(.5,fract(q.y*.5))); vec3 k=mix(gG*.66,mix(gG,vec3(1.),.05),smoothstep(.35,.65,a)); k=mix(k,mix(gG,vec3(1.),ch*.75),gK); diffuseColor.rgb=k;`);};
  ground=new THREE.Mesh(new THREE.CircleGeometry(60,80),gm); ground.rotation.x=-PI/2; ground.position.y=GY; ground.receiveShadow=true; scene.add(ground);
  // the Earth itself, in true proportion to the Moon
  const em=new THREE.MeshStandardMaterial({roughness:.55,envMapIntensity:.5}); em.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','vec3 transformed=position; vQ=normalize(position);'); s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vQ; float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);} float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <color_fragment>',`vec3 q=vQ*2.6+3.; float n=.55*n3(q)+.28*n3(q*2.1)+.17*n3(q*4.7); vec3 k=mix(vec3(.02,.20,.72),vec3(.05,.42,.95),smoothstep(.3,.5,n)); k=mix(k,mix(vec3(.16,.62,.20),vec3(.62,.72,.25),smoothstep(.58,.75,n)),smoothstep(.505,.525,n)); float cl1=.6*n3(vQ*5.+11.)+.4*n3(vQ*11.+4.); k=mix(k,vec3(1.),.85*smoothstep(.56,.68,cl1)); diffuseColor.rgb=k;`).replace('#include <emissivemap_fragment>','float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5); totalEmissiveRadiance+=vec3(.25,.6,1.)*fr*.9;');};
  earth=new THREE.Mesh(new THREE.SphereGeometry(1,256,192),em); earth.receiveShadow=true; earth.visible=false; scene.add(earth);
  // the things
  EP.things.forEach(q=>{let g,h=1,base=0; if(q.k==='strawberry'){g=FOODS.strawberry(); const b=new THREE.Box3().setFromObject(g); h=b.max.y-b.min.y; base=-b.min.y;} else if(q.k==='duck'){const d=makeDuck(scene); d.g.visible=true; g=d.g; q.duck=d; h=1.42;} else g={giraffe,tower,everest,moon}[q.k](); const G=new THREE.Group(); G.add(g); g.scale.setScalar(1/h); g.position.y=base/h; if(q.k==='moon') g.position.y=.5; scene.add(G); th.push({...q,G,g});});
  for(let i=0;i<15;i++){const g=tree(); scene.add(g); trees.push(g);} for(let i=0;i<46;i++){const g=house(i); scene.add(g); houses.push(g);}
  const cm=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#dbe8ff',emissiveIntensity:.3}); for(let i=0;i<7;i++){const g=new THREE.Group(); for(const [x,y,r] of [[0,.1,.42],[-.45,0,.30],[.46,0,.32],[.12,-.05,.36]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),cm); m.position.set(x,y,0); g.add(m);} scene.add(g); clouds.push(g);}
  W=makeWibbo(); scene.add(W.group);
  puff=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),cm,60); puff.frustumCulled=false; scene.add(puff);
  crumbs=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1),phys('#ffcf6b'),50); crumbs.frustumCulled=false; scene.add(crumbs);
}
function timeline(){ TH=EP.things.map((q,i)=>({m:q.m,C:q.m/FIT[q.k]})); }
// metres: Wibbo's height, and metres per screen unit
function sizes(t){
  const loop=T; let h=TH[0].m*.33, C=TH[0].C, z=0; const F=[.92,.92,.86,.80,.95,1.95];
  for(let i=0;i<6;i++){ const g=B['g'+i]; if(t>=g.t0){ const u=seg(t,g.t0,g.t0+.5), st=(ease(cl(u*3))+ease(cl(u*3-1))+ease(cl(u*3-2)))/3, from=i?TH[i-1].m*F[i-1]:TH[0].m*.33; h=lg(from,TH[i].m*F[i],st+.06*sin(PI*3*u)*(u<1?1:0)*0); }
    if(i&&t>=B['z'+i].t0){ const q=B['z'+i], u=seg(t,q.t0,q.t1+.12); C=lg(TH[i-1].C,TH[i].C,ease(u)); z=sin(PI*u); } }
  if(t>=B.g5.t0){ const u=ease(seg(t,B.g5.t0+.1,B.g5.t1)); C=lg(TH[5].C,TH[5].C*1.32,u); }
  if(t>=B.fly.t0){ const u=ease(seg(t,B.fly.t0,B.fly.t1)); C=lg(TH[5].C*1.32,TH[0].C,u); z=-sin(PI*u); h=lg(TH[5].m*F[5],TH[0].m*.33,u); }
  return {h,C,z};
}
window.render=function(t){
  const {h,C,z}=sizes(t), lC=L(C), lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, bt=abs(sin(t*PI*2)); let shake=0;
  // ---- the world at this scale ----
  let i=0; while(i<SKY.length-2&&lC>SKY[i+1][0]) i++; const a=SKY[i],b=SKY[i+1],k=ease(seg(lC,a[0],b[0])), u=bg.material.uniforms; u.a.value.set(a[1]).lerp(c.set(b[1]),k); u.b.value.set(a[2]).lerp(c.set(b[2]),k); u.st.value=lerp(a[4],b[4],k); u.t.value=t; u.z.value=lC*1.2; u.sp.value=min(1,abs(z)*1.2); gU.g.value.set(a[3]).lerp(c.set(b[3]),k); gU.C.value=C; gU.ck.value=1-ease(seg(lC,-1.75,-1.35));
  const sph=C>4e4; ground.visible=!sph; earth.visible=sph; if(sph){const r=RE/C; earth.scale.setScalar(r); earth.position.set(0,GY-r,0); earth.rotation.set(.9,.15*t*.2+2.2,.3);}
  // ---- things in true scale, side by side ----
  const biteT=B.bite.t0, grab=ease(seg(t,B.yum.t0-.05,B.bite.t0))*(t<B.fly.t0?1:0);
  th.forEach((q,j)=>{ const s=q.m/C, vis=s<9&&s>.012; q.G.visible=vis; if(!vis) return; const X={strawberry:1.12,duck:1.05,giraffe:.95,tower:1.0,everest:.95,moon:1.12}[q.k]/FIT[q.k]; q.G.scale.setScalar(s); q.G.position.set(X*s,GY,-.10*s-(q.k==='everest'?.35*s:0)); if(q.k!=='moon') q.G.position.y+=.045*bt*(s>1&&(q.k==='duck'||q.k==='strawberry')?1:0);
    if(q.k==='strawberry') q.g.rotation.y=t*1.2; if(q.k==='duck'){const d=q.duck, tk=t>=B.n1.t0&&t<B.n1.t1+.2?abs(sin(t*18)):0; d.up.rotation.x=-.4*tk;d.dn.rotation.x=.45*tk;d.wl.rotation.z=-.2-.5*bt;d.wr.rotation.z=.2+.5*bt;d.h.rotation.set(-.15,-.55,.08*sin(t*5)); d.g.rotation.y=-.25;}
    if(q.k==='giraffe'){q.g.userData.neck.rotation.z=.07*sin(t*3); q.g.userData.head.rotation.z=.12*sin(t*4+1); q.g.rotation.y=PI-.25;}
    if(q.k==='moon'){ q.g.rotation.set(.1,-.35+.05*t*(1-grab),0); const bo=.06*sin(t*3); q.G.position.y+=.55*s*.2+bo; if(grab>0){ const w=.86; q.G.position.x=lerp(q.G.position.x,.80,grab); q.G.position.y=lerp(q.G.position.y,GY+1.62,grab); q.G.position.z=lerp(q.G.position.z,2.35,grab); q.G.scale.setScalar(lerp(s,s*.88,grab)); q.g.rotation.y=lerp(q.g.rotation.y,0,grab); q.g.rotation.x=.1*(1-grab);} q.g.userData.bite.value=t>=biteT+.10&&t<B.fly.t1?spring(t-biteT-.10,30,12):0; }
  });
  trees.forEach((g,j)=>{const s=(5+4*rnd(j))/C, a=j*2.4, r=(9+22*rnd(j+40))/C; g.visible=s<4&&s>.02; g.scale.setScalar(s); g.position.set(cos(a)*r*1.1,GY,-abs(sin(a))*r-7/C);});
  houses.forEach((g,j)=>{const s=(26+18*rnd(j))/C, a=j*2.4, r=(150+430*Math.sqrt(j/46))/C; g.visible=s<4&&s>.012; g.scale.setScalar(s); g.position.set(cos(a)*r,GY,sin(a)*r*.8-130/C); if(abs(g.position.x)<1.9&&g.position.z>-.6&&s>.1) g.visible=false; });
  clouds.forEach((g,j)=>{const H=j<4?[1500,2100,1300,2500][j]:[5200,6900,5900][j-4], S=j<4?700:1500, s=S*(.7+.6*rnd(j))/C; g.visible=s<3&&s>.03&&C<3e4; g.scale.setScalar(s); g.position.set((rnd(j+3)-.5)*(j<4?9000:15000)/C+.2*sin(t+j),GY+H/C,-(j<4?2600:4200)/C);});
  // ---- Wibbo ----
  const S=h/C/W1, x=-min(1.02,.10+1.02*S); let y=0,px=x,rot=0,pz=.35*S,sq=0; const p={t,a:'teal',b:'teal',wipe:9,open:.2,wide:.46,curve:.22,lidU:.04,lidL:0,brow:-.12,browY:.03,lx:.18,ly:.08,pup:.56,aL:.6,aR:.6,ant:.10*sin(t*PI*4),sx:1,sy:1,S:max(.004,S),rz:0,rx:0,ry:.18,hat:{},cheek:1,eye:1};
  for(const q of [1.0,6.3,11.2,16.1]) if(t>q&&t<q+.16) p.lidU=max(p.lidU,sin(PI*seg(t,q,q+.16)));
  let bounce=.10*bt*S;
  for(let j=0;j<6;j++){ const g=B['g'+j], n=B['b'+j]; if(t>=n.t0-.1&&t<g.t0){const v=ease(seg(t,n.t0-.1,n.t0+.12)); p.open=max(.25,lip*.7); p.aL=p.aR=lerp(.6,2.2,v); p.browY=.08; p.ly=.25*v; p.lx=.05; const an=ease(seg(t,g.t0-.14,g.t0)); sq=-.16*an; p.aL=p.aR=lerp(p.aL,.4,an);}
    if(t>=g.t0&&t<g.t0+1.1){const v=t-g.t0; for(let m=0;m<3;m++) sq+=.17*ring(v-m*.165,24,8); p.open=.55*(1-ease(seg(v,.5,.9)))+.18; p.wide=.52; p.aL=p.aR=1.5+.5*sin(v*22)*exp(-v*3); p.eye=1.08; p.pup=.60; shake=max(shake,(.02+.022*j)*exp(-max(0,v-.33)*6)*(v>.02?1:0)); p.glow=.10*exp(-v*4);} }
  if(t>=B.yum.t0&&t<B.fly.t0){ const v=ease(seg(t,B.yum.t0,B.yum.t0+.3)); p.ry=lerp(.18,.42,v); p.aR=lerp(p.aR,1.75,v); p.aL=lerp(p.aL,.9,v); p.open=max(.18,lip*.62); p.lidL=.35; p.lx=.30; p.ly=-.05; const bi=seg(t,biteT-.12,biteT+.02); if(t>=biteT-.12&&t<biteT+.14){p.open=lerp(.2,1.0,ease(bi))*(t>=biteT+.08?.15:1); p.wide=.62; px+=.16*sin(PI*seg(t,biteT-.12,biteT+.3));} if(t>=biteT+.14){const m=sin((t-biteT)*26); p.open=.06+.07*(m>0?m:0); p.wide=.42+.05*m; p.sx=1+.03*m; p.cheek=1.6; p.lidL=.5;}
    if(t>=B.no.t0-.04){p.lidL=0;p.pup=.38;p.eye=1.14;p.brow=-.42;p.browY=.12;p.open=.06;p.wide=.22;p.curve=-.08;p.lx=.0;p.ly=.05;p.aL=.5;p.aR=lerp(1.75,.7,seg(t,B.no.t0,B.no.t0+.2));}
    if(t>=B.hic.t0){const v=t-B.hic.t0; for(const m of [0,.24]) {sq+=.20*ring(v-m,26,9);} y+=.16*max(0,sin(PI*cl(v/.18)))+.16*max(0,sin(PI*cl((v-.24)/.18))); p.sx=1.0+.14*seg(v,.2,.55); p.sy=1+.05*seg(v,.2,.55); p.cheek=2; p.wide=.16; p.open=.05; } }
  if(t>=B.fly.t0&&t<B.fly.t1){ // lets go like a balloon and shrinks through every size again
    const v=seg(t,B.fly.t0,B.fly.t1), e=t-B.fly.t0, fade=1-ease(seg(v,.80,1)), on=ease(seg(v,0,.10)); p.S=lerp(p.S,lerp(.62,.30,v),on*fade+0); px=lerp(x,1.25*sin(e*6.1)*(1-.3*v),on*fade); y=lerp(0,2.0+1.25*sin(e*8.3+.6),on*fade); pz=lerp(pz,1.6+.9*cos(e*6.1),on*fade); rot=(sin(e*9.7)*1.5+e*7.0)*fade*on; p.open=.42; p.wide=.22; p.curve=0; p.eye=1.12; p.pup=.42; p.aL=p.aR=2.1+.6*sin(e*50); p.sx=1+.10*sin(e*60);p.sy=1-.10*sin(e*60); bounce=0; p.lx=p.ly=0; if(fade<=0) rot=0; }
  if(t>=B.fly.t1){ const v=t-B.fly.t1; sq+=-.36*ring(v,17,5); p.aL=p.aR=1.6*(1-ease(seg(v,.6,1.1)))+.6; p.open=.28; p.lidL=v<.7?.4:0; if(v<.7){p.lx=.25*sin(v*18);p.ly=.25*cos(v*18);} }
  if(t<B.b0.t0-.1||t>=B.ask.t0){ p.open=max(p.open,.26); p.aR=.6+1.3*(.5+.5*sin(t*PI*4))*(t<B.b0.t0-.1?1-ease(seg(t,B.b0.t0-.4,B.b0.t0-.1)):ease(seg(t,B.ask.t0+.5,T-.05))); }
  p.sy*=1+sq-(1-bt)*.03; p.sx*=1-sq*.55+(1-bt)*.02; p.sz=p.sx; p.x=px; p.y=GY+1.30*p.S+bounce+y; p.ant+=.8*sq; p.kick=.3*bt; W.group.visible=p.S>.012; W.pose(p); W.group.position.z=pz; W.group.rotation.z=rot;
  // ---- puffs from the balloon, moon crumbs ----
  puff.visible=t>=B.fly.t0&&t<B.fly.t1+.4; if(puff.visible){for(let j=0;j<60;j++){const b0=B.fly.t0+j/60*(B.fly.t1-B.fly.t0)*.92, v=t-b0; if(v<0||v>.42){o.position.set(0,99,0);o.scale.setScalar(1e-4);} else {const e=b0-B.fly.t0, q=seg(b0,B.fly.t0,B.fly.t1); o.position.set(1.25*sin(e*6.1)*(1-.3*q)+.4*(rnd(j)-.5),GY+.6+2.0+1.25*sin(e*8.3+.6)+.4*(rnd(j+5)-.5),1.2+.9*cos(e*6.1)); o.scale.setScalar((.08+.17*rnd(j+2)+.25*v)*(1-ei(v/.42))+1e-4);} o.rotation.set(0,0,0); o.updateMatrix(); puff.setMatrixAt(j,o.matrix);} puff.instanceMatrix.needsUpdate=true;}
  crumbs.visible=t>=biteT+.08&&t<biteT+1.0; if(crumbs.visible){const v=t-biteT-.08; for(let j=0;j<50;j++){const a=rnd(j)*PI*2,r=(1+2.6*rnd(j+3))*v; o.position.set(-.05+cos(a)*r,GY+1.6+sin(a)*r+1.2*v-4.2*v*v,2.7+rnd(j+8)*v*2); o.rotation.set(v*9+j,v*7,j); o.scale.setScalar((.03+.07*rnd(j+6))*(1-ei(seg(v,.5,.92)))+1e-4); o.updateMatrix(); crumbs.setMatrixAt(j,o.matrix);} crumbs.instanceMatrix.needsUpdate=true; shake=max(shake,.09*exp(-v*8));}
  // ---- camera ----
  const near=ease(seg(t,B.yum.t0,B.bite.t0))*(1-ease(seg(t,B.fly.t0-.1,B.fly.t0+.3))), D=13.9-.9*near+.5*abs(z), pit=.13, ly=.18+.12*near; cam.position.set(.10*sin(2*PI*t/T)+shake*sin(t*91),ly+D*sin(pit)+shake*cos(t*77),D*cos(pit)); cam.lookAt(0,ly,0); cam.rotation.z+=.05*z*sin(t*3)*(t>=B.fly.t0?1:0); cam.updateProjectionMatrix();
  R.render(scene,cam); text(t,h,C,S,px,z);
};
function text(t,h,C,S,px,z){
  const b=id=>EP.beats.find(b=>b.id===id).cap; let g='';
  g+=cap(b('hook'),t,-1,B.b0.t0-.02,280,150)+cap(b('yum'),t,B.yum.t0-.04,B.no.t0-.06,280,150)+stamp(t,B.no.t0,B.fly.t0+.05,310)+cap(b('ask'),t,B.ask.t0-.04,T-.62,280,150)+cap(b('hook'),t,T-.60,T+1,280,150,.05);
  // name and real size of each thing
  for(let i=0;i<6;i++){ const q=EP.things[i], a=i?B['n'+i].t0-.06:B.b0.t0-.02, e=i<5?B['z'+(i+1)].t0+.05:B.yum.t0-.06; if(t<a||t>=e) continue; const s=spring(t-a,17,7)*(1-ei(seg(t,e-.12,e))), W2=(ctx.font='112px Titan',ctx.measureText(q.tag).width), fs=min(112,112*900/W2); g+=`<g transform="translate(540,250) scale(${s})" font-family="Titan" text-anchor="middle" stroke-linejoin="round"><text y="8" font-size="${fs}" stroke="#1b1140" stroke-width="28" fill="#1b1140">${q.tag}</text><text font-size="${fs}" stroke="#1b1140" stroke-width="20" fill="#1b1140">${q.tag}</text><text font-size="${fs}" fill="#ffe14d">${q.tag}</text>`; if(q.size){const v=spring(t-a-.22,17,7); g+=`<g transform="translate(0,104) scale(${v})"><rect x="-265" y="-58" width="530" height="96" rx="48" fill="#ff2f7e" stroke="#fff" stroke-width="8"/><text y="12" font-size="62" fill="#fff">${q.size}</text></g>`;} g+='</g>'; }
  // arrow that finds him while he is tiny
  const tiny=(1-seg(S,.10,.17))*(z<.35&&t<B.fly.t0?1:0); if(tiny>.05){ const v=new THREE.Vector3(px,GY+S*2.6,0).project(cam), x=540+v.x*540, y=960-v.y*960-28-20*abs(sin(t*PI*2)); g+=`<g transform="translate(${max(150,x)},${y}) scale(${tiny})"><path d="M0 0 L-44 -58 L-17 -58 L-17 -120 L17 -120 L17 -58 L44 -58Z" fill="#ffe14d" stroke="#1b1140" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/><text y="-142" font-family="Titan" font-size="60" text-anchor="middle" fill="#fff" stroke="#1b1140" stroke-width="18" stroke-linejoin="round" paint-order="stroke">Wibbo!</text></g>`; }
  document.getElementById('s').innerHTML=g;
}
const ctx=document.createElement('canvas').getContext('2d');
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total; const font=await loadFont(); build(font); timeline(); window.ready=true;};
window.loaded=true;
