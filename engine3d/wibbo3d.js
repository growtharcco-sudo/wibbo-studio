// Wibbo as a 3D toy: one body with a shader-painted face, a real opening mouth and body skins that wipe up him.
import * as THREE from 'three';
export const SKINS={ // id = pattern number in the shader; limb = arms, feet, antenna; bg = backdrop colours
 teal:{id:0,limb:'#16a394',lid:'#23b8aa',brow:'#0f5a53',bg:['#ffb800','#ffd23f']},
 strawberry:{id:1,limb:'#c4122f',lid:'#d81b3a',brow:'#6d0718',bg:['#ff5fa2','#ff8cc0']},
 lemon:{id:2,limb:'#f5a800',lid:'#f7c600',brow:'#8a5a00',bg:['#7a3cff','#9a68ff']},
 watermelon:{id:3,limb:'#157a35',lid:'#2a9a48',brow:'#0b3d1a',bg:['#ff4d5e','#ff7a80']},
 blueberry:{id:4,limb:'#2a35a8',lid:'#3b4bd0',brow:'#131a5c',bg:['#ff8a1f','#ffab4d']},
 chilli:{id:6,limb:'#c21602',lid:'#e03a0a',brow:'#4d0600',bg:['#3f0f66','#57198a']},
 ice:{id:7,limb:'#3fa9ee',lid:'#7fd0fb',brow:'#0f4f93',bg:['#0a63c9','#1f86ea']},
 cloud:{id:8,limb:'#c9dbff',lid:'#dbe7ff',brow:'#5d78b5',bg:['#ff8fc0','#ffb3d6']},
 jelly:{id:9,limb:'#2fbf3a',lid:'#5fdc4f',brow:'#0f6b1c',bg:['#ff7a00','#ff9d33']},
 galaxy:{id:10,limb:'#6a35e0',lid:'#8a55f5',brow:'#f3d6ff',bg:['#0b0630','#140a48']},
 paintA:{id:11,limb:'#ff8000',lid:'#ff8000',brow:'#33200a',bg:['#fff','#fff']},
 paintB:{id:12,limb:'#ff8000',lid:'#ff8000',brow:'#33200a',bg:['#fff','#fff']},
 rainbow:{id:5,limb:'#ff4fa0',lid:'#ff9a3d',brow:'#3a1a6e',bg:['#4a1fc0','#6433e6']},
};
export const BR=new THREE.Vector3(1.28,1.17,1.12); // body radii
const PAT=`
 uniform vec3 uPA,uPB; uniform float uA,uB,uWipe,uTime,uGlow; uniform vec4 uMouth; uniform float uCurve,uCheek; varying vec3 vP;
 vec3 hsv(float h,float s,float v){vec3 k=abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.;return v*mix(vec3(1.),clamp(k,0.,1.),s);}
 vec3 lin(vec3 c){return pow(c,vec3(2.2));}
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 pat(float id,vec3 p){
  vec3 n=normalize(p/vec3(1.28,1.17,1.12)); float la=acos(clamp(n.y,-1.,1.)), lo=atan(n.x,n.z);
  if(id<.5) return mix(vec3(.10,.70,.65),vec3(.20,.82,.76),smoothstep(-1.,1.1,p.y));
  if(id<1.5){ vec3 c=mix(vec3(.90,.05,.16),vec3(1.,.20,.26),smoothstep(-1.,1.,p.y));
   float R=9.; float r=floor(la/3.14159*R); float m=max(3.,floor(sin((r+.5)/R*3.14159)*15.)); float u=(lo/6.28318+.5)*m+mod(r,2.)*.5;
   vec2 q=vec2(fract(u)-.5,fract(la/3.14159*R)-.5); q.x*=6.28318*sin(la)/m*1.2; q.y*=3.14159/R*1.17; float d=length(q*vec2(1.7,1.))-.052;
   c=mix(c,c*.62,smoothstep(.045,.0,d)); return mix(c,vec3(1.,.86,.35),smoothstep(.008,-.004,d)); }
  if(id<2.5){ vec3 c=mix(vec3(1.,.82,.0),vec3(1.,.95,.12),smoothstep(-1.,1.,p.y)); vec2 g=vec2(lo*7.,la*7.); vec2 f=fract(g)-.5; float h=hash(floor(g)); return c*(1.-.10*smoothstep(.16,.05,length(f+(h-.5)*.4))); }
  if(id<3.5){ float s=sin(lo*7.+.55*sin(la*9.)+.28*sin(la*21.+lo*3.)); vec3 c=mix(vec3(.05,.36,.13),vec3(.36,.78,.30),smoothstep(-.18,.22,s)); return c; }
  if(id<4.5){ vec3 c=mix(vec3(.17,.22,.72),vec3(.36,.46,.98),smoothstep(-1.,1.,p.y)); float b=sin(lo*5.+la*3.)*sin(la*7.-lo*2.); return mix(c,vec3(.62,.70,1.),.16*smoothstep(.1,.9,b)); }
  if(id>10.5){ vec3 pc=id>11.5?uPB:uPA; float dr=sin(lo*7.+sin(la*3.)*1.3)*.5+.5; return mix(pc*.80,mix(pc,vec3(1.),.10),smoothstep(-1.,.8,p.y+.18*dr)); }
  if(id>5.5){
   if(id<6.5){ float f=p.y+.20*sin(lo*6.+uTime*5.)*.6+.12*sin(lo*13.-uTime*8.); vec3 c=mix(vec3(1.,.82,.16),vec3(1.,.42,.04),smoothstep(-.95,-.35,f)); c=mix(c,vec3(.93,.10,.03),smoothstep(-.35,.25,f)); return mix(c,vec3(.72,.03,.03),smoothstep(.3,1.,f)); }
   if(id<7.5){ vec2 g=vec2(lo*2.6,la*3.2); vec2 ip=floor(g),fp=fract(g); float d1=9.,d2=9.; float hh=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j)); vec2 r=b+vec2(hash(ip+b),hash(ip+b+7.3))-fp; float d=dot(r,r); if(d<d1){d2=d1;d1=d;hh=hash(ip+b+3.1);}else if(d<d2)d2=d;} float e=sqrt(d2)-sqrt(d1); vec3 c=mix(vec3(.38,.76,.99),vec3(.72,.92,1.),hh); return mix(vec3(.96,1.,1.),c,smoothstep(.02,.09,e)); }
   if(id<8.5) return mix(vec3(.80,.88,1.),vec3(1.),smoothstep(-1.,.4,p.y));
   if(id<9.5){ vec3 c=mix(vec3(.62,.98,.28),vec3(.16,.80,.26),pow(1.-clamp(n.z,0.,1.),1.3)); c=mix(c,vec3(.85,1.,.45),.5*smoothstep(-.2,-1.1,p.y)); vec2 g=vec2(lo*4.,la*4.+uTime*.25); vec2 f=fract(g)-.5; float h=hash(floor(g)); float d=length(f-(h-.5)*.5); return mix(c,vec3(.92,1.,.75),.75*step(.45,h)*smoothstep(.10+.10*h,.07+.10*h,d)); }
   float a1=sin(lo*2.+la*3.+uTime*.7+1.6*sin(la*2.3-uTime*.4)), a2=sin(lo*3.-la*4.-uTime*.5+1.3*sin(lo*2.+uTime*.3)); vec3 c=mix(vec3(.10,.05,.34),vec3(.42,.12,.78),smoothstep(-.6,.9,a1)); c=mix(c,vec3(1.,.25,.66),.75*smoothstep(.35,1.,a2)); c=mix(c,vec3(.15,.65,1.),.6*smoothstep(.55,1.,-a2));
   vec2 g=vec2(lo*8.,la*9.); vec2 ip=floor(g); float h=hash(ip); vec2 f=fract(g)-.5-(vec2(hash(ip+1.7),h)-.5)*.6; float st=step(.55,h)*smoothstep(.13,.03,length(f)*(1.3-.5*h)); return mix(c,vec3(1.,1.,.92),st);
  }
  float h=p.y*.36+.08*sin(lo*3.+uTime*4.)-uTime*.55; return hsv(floor(fract(h)*7.)/7.,.78,1.);
 }
 vec3 muz(float id){ if(id>10.5) return mix(id>11.5?uPB:uPA,vec3(1.),.55); if(id<.5)return vec3(.66,.97,.91); if(id<1.5)return vec3(1.,.74,.76); if(id<2.5)return vec3(1.,.97,.70); if(id<3.5)return vec3(1.,.40,.44); if(id<4.5)return vec3(.78,.83,1.); if(id<5.5)return vec3(1.); if(id<6.5)return vec3(1.,.86,.45); if(id<7.5)return vec3(.93,.99,1.); if(id<8.5)return vec3(1.,.93,.97); if(id<9.5)return vec3(.93,1.,.72); return vec3(.80,.66,1.); }
 float mouthD(vec3 p){ float x=p.x/uMouth.y; float y=p.y-uMouth.x-uCurve*x*x; float h=y>0.?uMouth.z:uMouth.w; return length(vec2(x,y/max(h,.001)))-1.; }
`;
const Vert=`uniform float uLump,uLumpY,uJ,uTime; varying vec3 vP;`;
export function makeWibbo(){
  const G=new THREE.Group(), body=new THREE.Group(); G.add(body);
  const U={uPA:{value:new THREE.Color()},uPB:{value:new THREE.Color()},uA:{value:0},uB:{value:0},uWipe:{value:9},uTime:{value:0},uGlow:{value:0},uMouth:{value:new THREE.Vector4(-.38,.3,.02,.1)},uCurve:{value:.12},uCheek:{value:1},uLump:{value:0},uLumpY:{value:0},uJ:{value:0}};
  const mat=new THREE.MeshPhysicalMaterial({roughness:.34,clearcoat:.55,clearcoatRoughness:.22,envMapIntensity:.6});
  mat.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+Vert)
     .replace('#include <begin_vertex>',`vec3 transformed=position; vP=position; transformed+=normal*uLump*exp(-pow((position.y-uLumpY)/.34,2.)); transformed+=normal*uJ*(sin(position.y*5.-uTime*19.)*.6+sin(position.x*6.+uTime*15.)*.4)*(1.-.75*smoothstep(.2,.9,position.z));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+PAT)
     .replace('#include <color_fragment>',`
      float md=vP.z>.0?mouthD(vP):9.; if(md<0.) discard;
      float ed=uWipe+.10*sin(vP.x*6.+uTime*20.)+.06*sin(vP.x*13.-uTime*14.);
      float w=smoothstep(.02,-.02,vP.y-ed); vec3 c=mix(pat(uA,vP),pat(uB,vP),w); vec3 mz=mix(muz(uA),muz(uB),w);
      if(vP.z>0.){ float e=length(vec2(vP.x/.80,(vP.y+.46)/.50))-1.; c=mix(c,mz,smoothstep(.025,-.025,e));
        float ck=length(vec2((abs(vP.x)-.93)/.17,(vP.y+.12)/.13))-1.; c=mix(c,vec3(1.,.42,.55),.75*uCheek*smoothstep(.25,-.25,ck)); }
      c=mix(c,c*.32,smoothstep(.055,.015,md*min(uMouth.y,.45))*step(.02,uMouth.w));
      float band=exp(-pow((vP.y-ed)/.09,2.))*step(abs(uWipe),1.9);
      diffuseColor.rgb=lin(c);`)
     .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(1.,.97,.85)*band*1.5+lin(c)*uGlow;`);
  };
  const geo=new THREE.SphereGeometry(1,160,120); geo.scale(BR.x,BR.y,BR.z); geo.computeVertexNormals();
  const skin=new THREE.Mesh(geo,mat); skin.castShadow=true; body.add(skin);
  // mouth cavity, tongue (and a dark inner shell, so nothing shows through when he spins)
  const shell=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#4a0b18',side:THREE.BackSide,toneMapped:false})); shell.scale.setScalar(.985); body.add(shell);
  const CU={uM:{value:new THREE.Matrix4()}}; const clip=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uM:m.userData.uM}); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uM;varying vec3 vB;').replace('#include <begin_vertex>','vec3 transformed=position; vB=(uM*vec4(position,1.)).xyz;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <color_fragment>','if(length(vB/vec3(1.28,1.17,1.12))>.992) discard;');}; m.userData.uM={value:new THREE.Matrix4()}; return m;};
  const cav=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshStandardMaterial({color:'#5c0f1e',roughness:.8,side:THREE.BackSide,envMapIntensity:.25})); clip(cav.material); body.add(cav);
  const tongue=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),new THREE.MeshPhysicalMaterial({color:'#ff5f7e',roughness:.35,clearcoat:.6,envMapIntensity:.6})); clip(tongue.material); body.add(tongue);
  const limbM=new THREE.MeshPhysicalMaterial({roughness:.36,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.7});
  const lidM=limbM.clone(), browM=new THREE.MeshStandardMaterial({roughness:.5});
  const mk=(g,m)=>{const x=new THREE.Mesh(g,m); x.castShadow=true; return x;};
  const S=new THREE.SphereGeometry(1,48,36);
  // arms and feet
  const arm=s=>{const p=new THREE.Group(); p.position.set(s*1.17,-.02,.08); const a=mk(S,limbM); a.scale.set(.25,.46,.24); a.position.y=-.36; p.add(a); body.add(p); return p;};
  const armL=arm(-1),armR=arm(1);
  const foot=s=>{const f=mk(S,limbM); f.scale.set(.40,.20,.46); f.position.set(s*.52,-1.10,.22); G.add(f); return f;}; const fL=foot(-1),fR=foot(1);
  // eyes: glossy balls with a shader pupil, upper and lower lids, brows
  const EU={uLook:{value:new THREE.Vector2()},uPup:{value:.52}};
  const eyeM=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.8});
  eyeM.onBeforeCompile=s=>{Object.assign(s.uniforms,EU); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>','vec3 transformed=position; vE=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vE;uniform vec2 uLook;uniform float uPup;')
     .replace('#include <color_fragment>',`vec3 n=normalize(vE); float up=step(0.,n.z); float d=length(n.xy-uLook); float k=smoothstep(uPup+.015,uPup-.015,d)*up;
       vec3 pc=mix(vec3(.012,.010,.02),vec3(.05,.03,.09),smoothstep(uPup*.6,uPup,d)); diffuseColor.rgb=mix(vec3(.97),pc,k);`)
     .replace('#include <emissivemap_fragment>',`float h1=smoothstep(.17,.15,length(n.xy-uLook-vec2(-.17,.20)))*up, h2=smoothstep(.075,.06,length(n.xy-uLook-vec2(.17,-.19)))*up; totalEmissiveRadiance+=vec3(1.)*(h1+h2*.8);`);};
  const hemi=new THREE.SphereGeometry(1.055,40,24,0,Math.PI*2,0,Math.PI/2);
  const eye=s=>{const e=new THREE.Group(); const b=new THREE.Mesh(S,eyeM); e.add(b); const u=new THREE.Mesh(hemi,lidM), l=new THREE.Mesh(hemi,lidM); u.material=lidM; e.add(u,l);
    const br=mk(new THREE.CapsuleGeometry(.055,.30,8,16),browM); br.rotation.z=Math.PI/2; const bg=new THREE.Group(); bg.add(br); body.add(bg); body.add(e); return {e,u,l,bg,s};};
  lidM.side=THREE.DoubleSide; const eL=eye(-1),eR=eye(1);
  // antenna
  const antM=new THREE.Mesh(new THREE.BufferGeometry(),limbM); antM.castShadow=true; body.add(antM);
  const ballM=new THREE.MeshPhysicalMaterial({color:'#ffb700',roughness:.3,clearcoat:.8,envMapIntensity:.5,emissive:'#ff9a00',emissiveIntensity:.3}); const ball=mk(S,ballM); body.add(ball);
  // hats
  const leafM=new THREE.MeshPhysicalMaterial({color:'#37a83e',roughness:.45,clearcoat:.3,side:THREE.DoubleSide});
  const hats={}; const leaf=(w,l)=>{const g=new THREE.SphereGeometry(1,24,16); g.scale(w,.045,l); g.translate(0,0,l*.9); const p=g.attributes.position; for(let i=0;i<p.count;i++){const z=p.getZ(i); p.setY(i,p.getY(i)-.16*z*z); p.setX(i,p.getX(i)*(1-.45*Math.max(0,z/(2*l)-.35)));} g.computeVertexNormals(); return g;};
  const crown=(n,w,l,m)=>{const h=new THREE.Group(); for(let i=0;i<n;i++){const a=mk(leaf(w,l),m); a.rotation.y=i/n*Math.PI*2+.3; h.add(a);} h.position.y=1.13; h.visible=false; body.add(h); return h;};
  hats.strawberry=crown(7,.20,.42,leafM); hats.lemon=crown(2,.22,.40,leafM);
  hats.watermelon=crown(3,.10,.20,leafM); hats.blueberry=crown(6,.17,.22,new THREE.MeshPhysicalMaterial({color:'#1c2580',roughness:.5,side:THREE.DoubleSide}));
  const c1=new THREE.Color(),c2=new THREE.Color();
  function pose(p){ // p: every value is plain numbers, so any frame can be drawn on its own
    if(p.pa){U.uPA.value.set(p.pa).convertLinearToSRGB();SKINS.paintA.limb=SKINS.paintA.lid=p.pa;} if(p.pb){U.uPB.value.set(p.pb).convertLinearToSRGB();SKINS.paintB.limb=SKINS.paintB.lid=p.pb;}
    U.uTime.value=p.t; U.uA.value=SKINS[p.a].id; U.uB.value=SKINS[p.b].id; U.uWipe.value=p.wipe; U.uGlow.value=p.glow||0; U.uLump.value=p.lump||0; U.uLumpY.value=p.lumpY||0; U.uJ.value=p.j||0; shell.scale.setScalar(p.j?.86:.985);
    const k=THREE.MathUtils.smoothstep(p.wipe,-.6,.8); const mix=(m,f)=>{c1.set(SKINS[p.a][f]);c2.set(SKINS[p.b][f]); m.color.copy(c1.lerp(c2,k)); };
    mix(limbM,'limb');mix(lidM,'lid');mix(browM,'brow'); if(p.b==='rainbow'&&k>.5){limbM.color.setHSL((p.t*.6)%1,.9,.55);lidM.color.setHSL((p.t*.6+.3)%1,.9,.55);}
    // mouth: open 0..1, wide, smile curve
    const o=p.open, wd=p.wide, my=-.40-.05*o; U.uMouth.value.set(my,wd,.02+.50*o,.025+.47*o); U.uCurve.value=p.curve*(1-o*.75); U.uCheek.value=p.cheek??1;
    cav.position.set(0,my-.02*o,.40); cav.scale.set(wd*1.10+.05,.10+.62*o+Math.abs(p.curve),.62); cav.visible=o>.01||p.wide>.05;
    tongue.position.set(0,my-.46*o-.05,.62-.12*o); tongue.scale.set(wd*.62,.05+.17*o,.36); tongue.visible=o>.12; for(const q of [cav,tongue]){q.updateMatrix(); q.material.userData.uM.value.copy(q.matrix);}
    // eyes
    const ey=.36+.20*o, ex=.45; const sc=p.eye||1; for(const q of [eL,eR]){ const x=q.s*ex, z=BR.z*Math.sqrt(Math.max(.05,1-(x/BR.x)**2-(ey/BR.y)**2))-.13; q.e.position.set(x,ey,z); q.e.scale.setScalar(.385*sc); q.e.rotation.set(-.12,q.s*.16,0);
      const up=p.lidU, lo=p.lidL; q.u.rotation.set(-1.75+2.55*up,0,0); q.u.visible=up>.02; q.l.rotation.set(Math.PI+1.75-2.25*lo,0,0); q.l.visible=lo>.02;
      q.bg.position.set(x*1.02,ey+.40*sc+(p.browY||0)*.8,z+.16-(ey-.3)*.75); q.bg.rotation.set(-.35,q.s*.3,q.s*(p.brow||0)); }
    EU.uLook.value.set(p.lx||0,p.ly||0); EU.uPup.value=p.pup||.52;
    armL.rotation.set(p.armF||0,0,-(p.aL)); armR.rotation.set(p.armF||0,0,p.aR);
    // antenna: springy bend
    const b=p.ant||0, A=new THREE.Vector3(0,1.10,0), M=new THREE.Vector3(.05+b*.25,1.48,0), E=new THREE.Vector3(.20+Math.sin(b)*.85,1.20+Math.cos(b)*.66,.04);
    antM.geometry.dispose(); antM.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,M,E),18,.062,12); ball.position.copy(E); ball.scale.setScalar(.21*(1+(p.ballS||0)));
    for(const n in hats){ const h=(p.hat||{})[n]||0; hats[n].visible=h>.01; hats[n].scale.setScalar(Math.max(.001,h)); hats[n].rotation.y=p.hatR||0; }
    body.scale.set(p.sx,p.sy,p.sz??p.sx); body.position.y=-1.12+1.12*p.sy; body.rotation.set(p.rx||0,p.ry||0,p.rz||0);
    G.scale.setScalar(p.S||1); G.position.set(p.x||0,p.y||0,0);
    const lift=Math.max(0,p.kick||0); fL.position.y=fR.position.y=-1.10; fL.rotation.x=lift; fR.rotation.x=lift*.6; fL.position.x=-.52*p.sx; fR.position.x=.52*p.sx;
  }
  return {group:G,body,pose,fL,fR,armL,armR};
}
