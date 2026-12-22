// "Wibbo Eats" director. Everything is a pure function of time, so frames can be drawn in any order.
import * as THREE from 'three';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {TTFLoader} from './lib/TTFLoader.js';
import {Font} from './lib/FontLoader.js';
import {TextGeometry} from './lib/TextGeometry.js';
import {makeWibbo,SKINS} from './wibbo3d.js';
import {FOODS} from './foods.js';
import {makeFX} from './fx.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), seg=(t,a,b)=>cl((t-a)/(b-a)), ease=x=>{x=cl(x);return x*x*(3-2*x)}, eo=x=>1-Math.pow(1-cl(x),3), ei=x=>Math.pow(cl(x),3);
const lerp=(a,b,u)=>a+(b-a)*u, {sin,cos,PI,abs,exp,max,min}=Math;
const spring=(u,f=20,d=6)=>u<0?0:1-exp(-d*u)*cos(f*u);            // 0 -> 1 with overshoot
const ring=(u,f=22,d=6)=>u<0?0:exp(-d*u)*sin(f*u);                 // wobble that dies out
const rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x);};
const FPS=30, GROUND=-1.45;
const SIZE={watermelon:1.45,blueberry:.56}, BITE={watermelon:1.55,blueberry:.62,strawberry:1.25,chilli:1.25,ice:1.12,cloud:1.25,jelly:1.2}; // body size after a food, size of the food toy
const DROP={strawberry:'#ff2444',lemon:'#ffe02e',watermelon:'#ff4d5e',blueberry:'#5b6dff',chilli:'#ff7a14',ice:'#c8efff',cloud:'#ffffff',jelly:'#7dff4a'};
let FIN={skin:'rainbow',word:'RAINBOW!'}, FX, w0=.82;
let R,scene,cam,W,EP,TM,B,T,ST=[],foods=[],words=[],swirl=[],bg,floor,drops,conf,rings=[],key;

function build(){
  R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true}); R.setPixelRatio(1); R.setSize(1080,1920,false);
  R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.NeutralToneMapping; R.toneMappingExposure=.93;
  scene=new THREE.Scene(); cam=new THREE.PerspectiveCamera(32,1080/1920,.1,100);
  scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.5;
  key=new THREE.DirectionalLight('#fff4e0',2.6); key.position.set(-4,8,7); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-5,right:5,top:7,bottom:-4,near:1,far:24}); key.shadow.radius=7; key.shadow.bias=-.0006; key.shadow.normalBias=.03; scene.add(key);
  scene.add(new THREE.HemisphereLight('#ffffff','#ffd0a0',.45)); const rim=new THREE.DirectionalLight('#ffffff',2.2); rim.position.set(5,4,-6); scene.add(rim); const rim2=new THREE.DirectionalLight('#ffe0ff',1.4); rim2.position.set(-6,3,-5); scene.add(rim2);
  // backdrop: sunburst + dots, and a liquid flood of the next colour from Wibbo outwards
  bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a1:{value:new THREE.Color()},a2:{value:new THREE.Color()},b1:{value:new THREE.Color()},b2:{value:new THREE.Color()},r:{value:0},t:{value:0},c:{value:new THREE.Vector2(0,-.12)},w0:{value:.82},sa:{value:0},sb:{value:0}},
   vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.999,1.);}',
   fragmentShader:`varying vec2 u;uniform vec3 a1,a2,b1,b2;uniform float r,t,w0,sa,sb;uniform vec2 c;
    vec3 hsv(float h){vec3 k=abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.;return pow(mix(vec3(1.),clamp(k,0.,1.),.62),vec3(2.2));}
    float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 stars(vec3 k,vec2 p){float n1=sin(p.x*3.+1.7*sin(p.y*2.4+t*.25)+t*.2),n2=sin(p.y*3.6-1.4*sin(p.x*3.1-t*.2));k+=vec3(.16,.02,.26)*smoothstep(-.1,1.,n1)+vec3(.0,.10,.30)*smoothstep(.1,1.,n2)+vec3(.30,.03,.16)*smoothstep(.55,1.,n1*n2);
      for(int i=0;i<3;i++){float s=9.+float(i)*8.;vec2 q=p*s+vec2(t*(.10+.12*float(i)),float(i)*7.);vec2 ip=floor(q);float h=H(ip);vec2 f=fract(q)-.5-(vec2(H(ip+3.1),H(ip+9.7))-.5)*.7;float b=step(.62,h);float d=length(f);float c1=max(0.,1.-abs(f.x)*34.)*max(0.,1.-abs(f.y)*4.)+max(0.,1.-abs(f.y)*34.)*max(0.,1.-abs(f.x)*4.);k+=b*(smoothstep(.10,.0,d)+.6*c1*step(.86,h))*(.65+.35*sin(t*2.5+h*40.))*mix(vec3(1.),vec3(.7,.85,1.),H(ip+1.));}return k;}
    vec3 burst(vec3 A,vec3 Bc,vec2 p){float an=atan(p.x,p.y),d=length(p);float s=sin(an*14.+t*w0);vec3 k=mix(A,Bc,smoothstep(-.06,.06,s));k=mix(k,mix(A,Bc,1.25),smoothstep(1.1,.0,d)*.55);
      vec2 g=vec2(p.x+.10*mod(floor(p.y/.10),2.)*.5,p.y)/.10;vec2 f=fract(g)-.5;float ds=.34*smoothstep(.75,1.9,d);k=mix(k,A*.88,smoothstep(ds+.03,ds-.03,length(f))*step(.01,ds));return k;}
    void main(){vec2 p=(u-c)*vec2(.5625,1.);float an=atan(p.x,p.y);float R=r*(1.+.07*sin(an*7.+t*9.)+.05*sin(an*13.-t*7.));float d=length(p);
      vec3 k=burst(a1,a2,p);vec3 n=burst(b1,b2,p); if(sa>.5)k=stars(k,p); if(sb>.5)n=stars(n,p);
      float m=smoothstep(.006,-.006,d-R);k=mix(k,n,m);k=mix(k,vec3(1.),smoothstep(.055,.0,abs(d-R-.03))*step(.01,r)*step(r,1.95));gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
    }`})); bg.renderOrder=-10; bg.frustumCulled=false; scene.add(bg);
  // toy stage
  const pr=[[0,0],[1.72,0],[1.82,-.03],[1.90,-.10],[1.93,-.20],[1.93,-.42],[1.88,-.53],[1.78,-.58],[0,-.58]].map(p=>new THREE.Vector2(...p));
  floor=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(1).length?pr:pr,96),new THREE.MeshPhysicalMaterial({roughness:.45,clearcoat:.4,envMapIntensity:.6,side:THREE.DoubleSide})); floor.position.y=GROUND; floor.receiveShadow=true; scene.add(floor);
  W=makeWibbo(); scene.add(W.group);
  EP.foods.forEach((f,i)=>{const g=FOODS[f.food](); g.visible=false; scene.add(g); foods.push(g);});
  for(let i=0;i<22;i++){const g=FOODS[EP.foods[i%4].food](); g.visible=false; scene.add(g); swirl.push(g);}
  const sm=new THREE.SphereGeometry(1,16,12); drops=new THREE.InstancedMesh(sm,new THREE.MeshPhysicalMaterial({roughness:.12,clearcoat:1}),44); drops.castShadow=true; drops.frustumCulled=false; scene.add(drops);
  FX=makeFX(scene,W); FIN=EP.finale||FIN;
  const star=new THREE.Shape(); for(let i=0;i<10;i++){const a=i*PI/5+PI/2, r=i%2?.62:1.35; i?star.lineTo(cos(a)*r,sin(a)*r):star.moveTo(cos(a)*r,sin(a)*r);}
  const cg=FIN.skin==='galaxy'?new THREE.ExtrudeGeometry(star,{depth:.3,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:3}):new THREE.TorusGeometry(1,.45,10,18); conf=new THREE.InstancedMesh(cg,new THREE.MeshPhysicalMaterial({roughness:.25,clearcoat:.8}),190); conf.castShadow=false; conf.frustumCulled=false; for(let i=0;i<190;i++) conf.setColorAt(i,new THREE.Color().setHSL(rnd(i),.92,.58)); scene.add(conf); for(let i=0;i<44;i++) drops.setColorAt(i,new THREE.Color('#fff'));
}
function makeWord(font,str,front,side){
  const g=new THREE.Group(), L=[], size=1; let x=0; const F=font.data, sc=size/F.resolution;
  const mf=new THREE.MeshPhysicalMaterial({color:front,roughness:.22,clearcoat:1,emissive:front,emissiveIntensity:.42}), ms=new THREE.MeshPhysicalMaterial({color:side,roughness:.4,clearcoat:.4});
  for(const ch of str){const geo=new TextGeometry(ch,{font,size,depth:.30,curveSegments:10,bevelEnabled:true,bevelThickness:.07,bevelSize:.045,bevelSegments:5}); geo.computeBoundingBox(); const bb=geo.boundingBox, w=bb.max.x-bb.min.x; geo.translate(-(bb.min.x+bb.max.x)/2,-size*.36,-.15); const m=new THREE.Mesh(geo,[mf,ms]); m.castShadow=true; m.userData.x=x+w/2; x+=w+.05; g.add(m); L.push(m);}
  const fit=min(1.25,3.55/x); L.forEach(m=>m.userData.x-=x/2); g.scale.setScalar(fit); g.userData.L=L; g.visible=false; scene.add(g); return g;
}
function timeline(){
  B=TM.beats; T=TM.total; w0=2*PI*Math.round(T*.13)/T; const n=EP.foods.length;
  for(let i=0;i<n;i++){const g=B['g'+i].t0; ST.push({i,q:B['q'+i].t0,qe:B['q'+i].t1,g,bite:g+.24,tr:g+.36,c:B['c'+i].t0,r:B['r'+i].t0,re:B['r'+i].t1,end:i+1<n?B['q'+(i+1)].t0:B.all.t0,skin:EP.foods[i].skin});}
}
const sm=(t,a,b,h=.12)=>ease(seg(t,a-h,a))*(1-ease(seg(t,b,b+h))); // on between a and b
const COL=n=>SKINS[n].bg;

window.render=function(t){
  const boom=B.boom.t0, wh=B.whirl.t0, whe=B.whirl.t1, loop=T-.55;
  const lip=TM.lips[Math.min(TM.lips.length-1,Math.round(t*FPS))]||0;
  // ---- which skin ----
  let a='teal',b='teal',wipe=9,flood=2,ba='teal',bb='teal';
  for(const s of ST) if(t>=s.tr){a=s.i?ST[s.i-1].skin:'teal'; b=s.skin; wipe=lerp(-1.4,1.45,ease(seg(t,s.tr,s.tr+.34))); if(wipe>1.4) wipe=9; ba=a; bb=b; flood=2*eo(seg(t,s.tr+.02,s.tr+.55));}
  if(t>=boom){a=ba=ST.at(-1).skin;b=bb=FIN.skin;wipe=9;flood=2*eo(seg(t,boom,boom+.4));}
  if(t>=loop){a=FIN.skin;b='teal';wipe=lerp(-1.4,1.45,ease(seg(t,loop,loop+.36))); if(wipe>1.4) wipe=9; ba=FIN.skin;bb='teal';flood=2*eo(seg(t,loop,loop+.45));}
  const p={t,a,b,wipe,open:0,wide:.34,curve:.14,lidU:.06,lidL:0,brow:.05,browY:0,lx:0,ly:0,pup:.52,aL:.35,aR:.35,ant:.05+.10*sin(t*PI*2),sx:1,sy:1,S:1,x:0,y:0,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1};
  // beat bounce (120 bpm)
  const bt=abs(sin(t*PI*2)); let bounce=.05, sq=0;
  // blinks
  for(const bl of [.95,3.3,6.9,10.7,14.9,20.6,21.5]) if(t>bl&&t<bl+.16) p.lidU=max(p.lidU,sin(PI*seg(t,bl,bl+.16)));
  // ---- eat steps ----
  let camZ=12.6, camY=.95, look=.50, shake=0, roll=0, fx=0, fly=0, gulpAt=null;
  for(const s of ST){
    const f=foods[s.i], big=BITE[s.skin]||1.05, prev=s.i?ST[s.i-1].skin:'teal', pS=SIZE[prev]||1; f.visible=false;
    const inn=s.i===0?-1:s.q-.1, side=s.i%2?1:-1;
    if((t>=inn&&t<s.bite)||(s.i===0&&t>=loop+.05)){ f.visible=true; let hx=side*(s.skin==='watermelon'?.72:.80),hy=s.skin==='watermelon'?-.98:-1.12,hz=2.75;
      const tt=s.i===0&&t>=loop?t-T:t; const u=s.i===0?(t>=loop?eo(seg(t,loop+.05,T-.05)):1):spring(seg(tt,inn,inn+.7)*.7,11,6);
      let x=lerp(side*3.4,hx,u), y=lerp(2.6,hy,u)+.10*sin(tt*PI*2), z=lerp(3.4,hz,u), k=big;
      const g=ei(seg(tt,s.g+.02,s.bite)); const an=sin(PI*seg(tt,s.g-.16,s.g+.06)); y-=.16*an; k*=1-.10*an; y+=1.15*sin(PI*g)*(1-g*.3); 
      const MS=pS; x=lerp(x,0,g); y=lerp(y,GROUND+1.30*MS-.42*MS,g); z=lerp(z,.55,g); k=lerp(k,min(big,.95),g);
      f.position.set(x,y,z); f.scale.setScalar(k*(s.i===0||u>.02?1:.01)); f.rotation.set(.25+.25*sin(tt*2.1),tt*1.6+s.i,.22*sin(tt*PI*2)+(1-u)*side*3); p.lx=lerp(.05,x*.24,1-g); p.ly=lerp(.0,-.30*u+.25*(1-u),1-g); if(t<s.g) p.rz=-side*.07*u;
      if(s.i===0&&t>=loop){} }
    const wq=ease(seg(t,s.i===0?-1:s.q+.12,s.i===0?-.5:s.q+.45)); const live=t>=s.q-.1&&t<s.end+(s.i===3?99:0);
    if(t>=s.q-.1&&t<s.tr){ // see the food, mouth opens wide
      const o=(s.skin==='watermelon'?1.05:.80); p.open=wq*o*(1+.05*sin(t*PI*4)); p.wide=lerp(.34,s.skin==='watermelon'?.80:.62,wq); p.curve=.16; p.browY=.10*wq; p.pup=lerp(.52,.64,wq); p.eye=1+.08*wq; p.aL=p.aR=lerp(.35,1.55+.18*sin(t*PI*4),wq); p.lidU=min(p.lidU,1);
      const an=sin(PI*seg(t,s.g-.18,s.g+.10)); sq-=.10*an; p.open+=.12*an;
      if(t>=s.bite){const c=1-ease(seg(t,s.bite,s.bite+.05)); p.open*=c; p.wide=lerp(.30,p.wide,c); p.lidL=.62*(1-c); p.lidU=.35*(1-c); p.eye=1;}
      camZ=lerp(12.6,11.9,wq);
    }
    if(t>=s.bite&&t<s.bite+.42){const u=seg(t,s.bite,s.bite+.32); p.lump=.30*sin(PI*u); p.lumpY=lerp(.1,-.75,u); sq+=.13*ring(t-s.bite,26,8); gulpAt=t-s.bite; }
    if(t>=s.tr&&t<s.tr+1.2){const u=t-s.tr; sq+=-.22*ring(u,17,4.2); shake=max(shake,.09*exp(-u*9)); camZ-=1.5*exp(-u*5); roll+=.05*side*exp(-u*4)*cos(u*16);}
    if(t>=s.tr) for(const h of [s.skin]) p.hat[h]=t<(s.i<3?ST[s.i+1].tr:boom)?spring(seg(t,s.tr+.26,s.tr+1.26),19,6):0;
    // reactions
    if(t>=s.tr+.1&&t<s.end-.1){const u=t-s.tr-.1, on=ease(seg(t,s.tr+.1,s.tr+.3))*(1-ease(seg(t,s.end-.25,s.end-.1))); const talk=lip;
      p.lidU=lerp(p.lidU,.05,on); p.lidL=lerp(p.lidL,0,on);
      if(s.skin==='strawberry'){p.curve=.22;p.wide=.42;p.open=max(.22*on,talk*.45);p.lidL=.38*on;p.aL=.35+1.9*on+.3*sin(t*PI*4)*on;p.aR=.35+1.9*on-.3*sin(t*PI*4)*on;p.rz=.09*sin(t*PI*2)*on;bounce=.05+.16*on;}
      if(s.skin==='lemon'){const h=on*ease(seg(t,s.r-.12,s.r+.05)); p.curve=lerp(.16,-.16,h);p.wide=lerp(.42,.22,h);p.open=max(.18*on*(1-h),talk*.32);p.lidU=lerp(.05,.66,h);p.lidL=lerp(0,.62,h);p.brow=lerp(.05,-.42,h);p.browY=-.10*h;p.sx=1-.10*h+.03*sin(t*70)*h;p.sy=1+.09*h;p.rz=.05*sin(t*64)*h;p.aL=p.aR=.35+.5*h+.2*sin(t*60)*h;p.ant=.5*sin(t*48)*h;}
      if(s.skin==='watermelon'){const g=spring(seg(t,s.tr+.12,s.tr+1.32)*1.2,13,4.5); p.S=lerp(1,1.45,g); p.sx=1+.10*g; p.curve=.2;p.wide=.5;p.open=max(.25*on,talk*.55);p.aL=.9+.25*sin(t*PI*2);p.aR=p.aL;p.eye=1.05;}
      if(s.skin==='blueberry'){const g=spring(seg(t,s.tr+.12,s.tr+1.12),17,5.5); p.S=lerp(1.45,.56,g); p.pup=.66;p.eye=lerp(1,1.22,g);p.curve=.14;p.wide=.3;p.open=max(.10*on,talk*.42);p.browY=.12*g;p.brow=.30*g;p.aL=p.aR=.5+.3*sin(t*PI*4);bounce=.05+.30*on;}
    }
    if(t>=s.tr+.1&&t<s.end-.1){const u=t-s.tr-.1, on=ease(seg(t,s.tr+.1,s.tr+.3))*(1-ease(seg(t,s.end-.25,s.end-.1))), fireAt=(B['z'+s.i]||{t0:s.re}).t0, talk=lip;
      if(s.skin==='chilli'){const h=on*ease(seg(t,fireAt-.14,fireAt+.10)), an=sin(PI*seg(t,fireAt-.34,fireAt+.02)); p.curve=lerp(.10,.02,h); p.wide=lerp(.40,.46,h); p.open=max(.16*on,talk*.55,h*(.86+.05*sin(t*31))); p.eye=1+.12*on; p.pup=lerp(.44,.36,h); p.brow=-.34*h; p.browY=.10*on*(1-h); p.lidU=.10*h; p.aL=lerp(.6+.9*on+.5*sin(t*22)*on,1.9,h); p.aR=lerp(.6+.9*on-.5*sin(t*22)*on,1.9,h); p.ry=.62*h; p.rx=-.16*an+.05*h; sq+=.10*an; p.x=-.42*h; bounce=.05+.14*on*(1-h); shake=max(shake,.035*h); camZ+=.75*h; p.cheek=1+.4*on;}
      if(s.skin==='ice'){const fz=ease(seg(t,fireAt-.02,fireAt+.22)), sh=on*(1-fz); p.curve=lerp(.10,-.10,on); p.wide=.30; p.open=max(.10*on,talk*.40)*(1-fz)+.16*fz; p.eye=1+.12*on; p.pup=lerp(.50,.34,on); p.brow=.34*on; p.browY=.08*on; p.aL=p.aR=lerp(.35,.12,on); p.x=.035*sin(t*66)*sh; p.rz=.035*sin(t*59)*sh; p.ant=.3*sin(t*50)*sh+.25*fz; bounce=.05*(1-fz); camZ+=.95*fz; p.lidU=fz>.5?.04:p.lidU; if(fz>.5&&t>fireAt+.45) p.lx=.30*sin((t-fireAt-.45)*9);}
      if(s.skin==='jelly'){const q=t*PI*4, a=on*.15; p.sx=1+a*sin(q*1.5); p.sy=1-a*sin(q*1.5); p.j=.10*on; p.rz=.16*sin(q*.75)*on; p.curve=.20; p.wide=.46; p.open=max(.22*on,talk*.5); p.aL=1.0+.8*sin(q*1.5)*on; p.aR=1.0-.8*sin(q*1.5)*on; p.lidL=.25*on; bounce=.05+.34*on; p.ant=.5*sin(q*1.5)*on;}
      if(s.skin==='cloud'){p.curve=.22; p.wide=.42; p.open=max(.24*on,talk*.5); p.lidL=.34*on; p.aL=p.aR=1.35+.55*sin(t*PI*4)*on; p.rz=.13*sin(t*PI*1.5)*on; bounce=.0;}
    }
    if(s.skin==='cloud'&&t>=s.tr){const f=spring(seg(t,s.tr+.18,s.tr+1.38)*1.2,8,4)*(1-ease(seg(t,s.end-.08,s.end+.22))); fly=.80*f; camZ+=1.5*f; look+=.55*f; camY-=.35*f; p.kick=.0;}
    if(t>=s.q-.1&&t<s.tr+.12){p.S=pS; if(prev==='watermelon') p.sx=1.10;}
  }
  if(p.S>1.02) {const k=seg(p.S,1,1.45); camZ+=1.9*k; look+=.35*k; camY+=.2*k;}
  if(p.S<.98){const k=1-seg(p.S,.56,1); camZ-=1.5*k; look-=.10*k; camY-=.1*k;}
  {const is=ST.find(s=>s.skin==='ice'); if(is&&t>=is.end-.1){const u=t-is.end+.1; shake=max(shake,.12*exp(-u*8)); sq+=-.16*ring(u,18,5);}}
  // ---- greedy finale ----
  if(t>=B.all.t0-.35&&t<boom){ const g=spring(seg(t,B.all.t0-.35,B.all.t0+.65),15,5.5); const lS=SIZE[ST.at(-1).skin]||1; p.S=lerp(lS,1,g); const k=lS<1?1-cl(g):0; camZ=12.6-1.5*k; look=.50-.10*k; camY=.95-.1*k; if(t<wh){p.open=max(.12,lip*.6);p.wide=.5;p.curve=.2;p.brow=-.28;p.aL=1.7;p.aR=1.7+.4*sin(t*PI*4);p.eye=1.05;p.pup=.6;} }
  if(t>=B.no.t0&&t<wh){const u=t-B.no.t0; sq+=-.20*ring(u,22,6); shake=max(shake,.10*exp(-u*9)); p.pup=.36; p.browY=.12; p.open=.10; p.wide=.2; p.lx=.0; p.ly=.22;}
  swirl.forEach((g,i)=>{g.visible=false; const t0=wh+.02+i/22*.72, t1=t0+.52; if(t>=t0-.35&&t<t1){const u=seg(t,t0-.35,t1), v=ei(u), an=i*2.4+u*9.5, r=lerp(4.4,.05,ease(u)); g.visible=true; g.position.set(cos(an)*r*.72,lerp(1.4,-.45,v)+sin(an)*r*.85,lerp(3.0,.7,v)); g.scale.setScalar(lerp(.95,.42,v)); g.rotation.set(t*7+i,t*5,i);}});
  if(t>=wh&&t<whe+.02){const o=ease(seg(t,wh,wh+.18))*(1-ease(seg(t,whe-.08,whe))); p.open=1.05*o; p.wide=lerp(.4,.78,o); p.eye=1.1; p.lidU=.0; p.pup=.62; p.aL=p.aR=1.9+.3*sin(t*30); p.sx=1+.16*seg(t,wh,whe)+.02*sin(t*46); p.sy=1+.05*seg(t,wh,whe)-.02*sin(t*46); camZ=lerp(12.6,11.6,seg(t,wh,whe)); shake=max(shake,.03); roll+=.05*sin(t*9);}
  if(t>=whe&&t<boom){const u=seg(t,whe,boom), q=t*52; p.sx=1.16+.20*u+.05*sin(q)*u; p.sy=1.05+.02*u-.05*sin(q*1.1)*u; p.x=.05*sin(t*83)*u; p.rz=.05*sin(t*61)*u; p.wide=.16; p.curve=-.06; p.lidU=.12; p.pup=.40-.08*u; p.eye=1.12+.10*u; p.brow=.34; p.browY=.12; p.aL=p.aR=.9+.5*sin(q*.7); shake=max(shake,.02+.05*u); camZ=lerp(11.6,10.4,ease(u)); p.ant=.6*sin(t*40); p.glow=.22*u;
    const seq=ST.map(s=>s.skin); const k=min(3,Math.floor(u*2.999)+1); /* never more than 3 colour changes a second: photosensitivity */ p.a=p.b=seq[k]; p.wipe=9; p.hat={}; }
  if(t>=boom){ const u=t-boom, d=1-ease(seg(t,loop-.05,loop+.25)); sq+=-.34*ring(u,15,3.6); shake=max(shake,.22*exp(-u*6)); camZ=lerp(12.8,12.6,1)-2.4*exp(-u*4); roll+=.08*exp(-u*4)*cos(u*18); p.hat={};
    p.open=lerp(.30,1.0*exp(-u*3.2)+.24,d); p.wide=.55; p.curve=.24; p.lidL=.42*d*seg(u,.4,.6); p.aL=.35+(1.9+.45*sin(t*PI*4))*d; p.aR=.35+(1.9-.45*sin(t*PI*4))*d; p.rz=.14*sin(t*PI*2)*d; bounce=lerp(.05,.24,d);
    if(FIN.skin==='galaxy'){const f=ease(seg(u,.1,.7))*d; fly=.42*f; bounce=.05; p.rz=.12*sin(t*2.6)*d; camZ+=1.0*f; look+=.25*f; }
    if(u<.75) p.ry=PI*2*ease(seg(u,.12,.72));
    if(t>=B.ask.t0&&t<loop){ foods.forEach((g,i)=>{const e=spring(seg(t,B.ask.t0-.1+i*.09,B.ask.t0+.9+i*.09),14,5.5)*(1-ei(seg(t,loop-.25,loop))); if(e<=.01)return; g.visible=true; const X=[-1.22,-.42,.42,1.22][i], pick=.16*max(0,sin((t-B.ask.t0)*PI*2-i*PI/2)); g.position.set(X*1.02,lerp(-4,-1.22+pick,e),2.9); g.scale.setScalar([.66,.62,.70,.66][i]*(1+pick*.6)); g.rotation.set(.2,t*1.8+i,.12*sin(t*5+i));}); p.lx=.18*sin(t*4); p.ly=-.22; camY+=.0; }
    if(t>=loop){const w=ease(seg(t,loop+.1,T-.02)); p.open=lerp(p.open,.80,w); p.wide=lerp(.55,.62,w); p.curve=lerp(.24,.16,w); p.lidL=0; p.browY=.10*w; p.pup=lerp(.52,.64,w); p.eye=1+.08*w; p.aL=p.aR=lerp(p.aL,1.55,w); p.ly=lerp(-.2,.05,w); camZ=lerp(12.6,11.9,w); sq+=-.12*ring(t-loop,18,6);}
  }
  // ---- finish the pose ----
  p.y=GROUND+1.30*p.S+bounce*bt*(p.S>1?1:1.2)+fly+(fly?.10*sin(t*PI*2)*fly:0); const land=(1-bt)*(bounce>.1?.07:.018); p.sy*=1-land+sq; p.sx*=1+land*.7-sq*.55; p.sz=p.sx; p.kick=fly>.05?.5+.5*sin(t*14):bounce>.1?.5*bt:0;
  p.ant+=.45*sq*3+.12*sin(t*PI*4); if(gulpAt!==null) p.browY+=.03;
  W.pose(p);
  const cs=ST.find(s=>s.skin==='chilli'), is=ST.find(s=>s.skin==='ice'), zf=s=>(B['z'+s.i]||{t0:s.re,t1:s.end});
  FX(t,p,{fire:cs?t-zf(cs).t0:-1,fireLen:cs?zf(cs).t1-zf(cs).t0-.05:0,ice:is&&t>=zf(is).t0-.04?cl(eo(seg(t,zf(is).t0-.04,zf(is).t0+.26))):0,iceT:is?t-zf(is).t0:0,shatter:is&&t>=is.end-.10?t-is.end+.10:-1,
    galaxy:FIN.skin==='galaxy'&&t>=boom?spring(seg(t,boom+.12,boom+1.12),12,5)*(1-ease(seg(t,loop-.05,loop+.2))):0});
  // ---- backdrop, stage ----
  const u=bg.material.uniforms; u.a1.value.set(COL(ba)[0]);u.a2.value.set(COL(ba)[1]);u.b1.value.set(COL(bb)[0]);u.b2.value.set(COL(bb)[1]);u.r.value=flood;u.t.value=t;u.w0.value=w0;u.sa.value=ba==='galaxy'?1:0;u.sb.value=bb==='galaxy'?1:0;
  floor.material.color.set(COL(ba)[1]).lerp(new THREE.Color(COL(bb)[1]),seg(flood,.1,.5)).lerp(new THREE.Color('#fff'),.12); if(t>=boom&&FIN.skin==='galaxy') floor.material.color.lerp(new THREE.Color('#6a45d8'),.75*(1-ease(seg(t,loop,loop+.3))));
  // ---- splash drops and confetti ----
  const o=new THREE.Object3D(); let s=ST.findLast(s=>t>=s.tr&&t<s.tr+1.1); drops.visible=!!s; if(s){const q=t-s.tr, c=new THREE.Color(DROP[s.skin]); for(let i=0;i<44;i++){const an=rnd(i+s.i*50)*PI*2, v=2.6+3.4*rnd(i+9), up=2.2+4.2*rnd(i+77); o.position.set(cos(an)*v*q,-.1+up*q-5.2*q*q,sin(an)*v*q*.8+.7); o.scale.setScalar((.05+.13*rnd(i+5))*(1-ei(seg(q,.5,1.1)))+1e-4); o.updateMatrix(); drops.setMatrixAt(i,o.matrix); drops.setColorAt(i,i%6===5?new THREE.Color('#fff'):c);} drops.instanceMatrix.needsUpdate=true; drops.instanceColor.needsUpdate=true;}
  conf.visible=t>=boom&&t<loop+.3; if(conf.visible){const q=t-boom; for(let i=0;i<190;i++){const an=rnd(i)*PI*2, v=1.2+4.2*rnd(i+400), up=3+7*rnd(i+200), dr=1-exp(-q*2.4); o.position.set(cos(an)*v*dr*.62,-.4+up*dr*.72-.95*q*q*.9*(.5+rnd(i+3)),sin(an)*v*dr*.75+1.2*rnd(i+8)-.6); o.rotation.set(q*6*rnd(i+1)+i,q*5*rnd(i+2),i); o.scale.setScalar((.06+.07*rnd(i+30))*cl(q*12)*(1-ease(seg(t,B.rain.t0+(FIN.skin==='galaxy'?.55:1.2),B.rain.t0+1.9)))+1e-4); o.updateMatrix(); conf.setMatrixAt(i,o.matrix);} conf.instanceMatrix.needsUpdate=true;}
  // ---- big 3D colour words, behind his antenna ----
  words.forEach((g,i)=>{const t0=i<4?ST[i].c+.02:B.rain.t0+.02, t1=i<4?ST[i].end-.22:B.ask.t0-.2; g.visible=t>=t0&&t<t1+.25; if(!g.visible)return; const L=g.userData.L; const sk=i<4?ST[i].skin:'', tiny=sk==='blueberry', hu=sk==='watermelon'; g.position.set(0,(hu?4.02:tiny?2.1:sk==='cloud'?3.75:sk==='chilli'?2.95:2.80),(hu?-1.2:-.55)); const base=g.userData.f; g.scale.setScalar(base*(tiny?.94:hu?1.05:1)); L.forEach((m,j)=>{const e=spring(seg(t,t0+j*.045,t0+j*.045+1),17,6.5), x=ei(seg(t,t1+j*.02,t1+.2+j*.02)); m.position.set(m.userData.x,lerp(-1.6,0,e)+.07*sin(t*PI*4-j*.8)+x*4,lerp(1.5,0,cl(e))); m.rotation.set(lerp(-1.6,0,e),.18*sin(t*3+j),.07*sin(t*PI*2+j)); m.scale.setScalar(max(.001,min(1.2,e)));}); if(i===4&&FIN.skin==='galaxy') {g.position.set(0,2.72,2.3); g.scale.setScalar(base*.80);} if(i===4) L.forEach((m,j)=>{m.material[0].color.setHSL((j/8-t*.5+10)%1,1,.5);m.material[0].emissive.copy(m.material[0].color);m.material[0].emissiveIntensity=.55;}); });
  // ---- camera ----
  cam.position.set(shake*sin(t*91)+.10*sin(t*w0),camY+shake*cos(t*77),camZ); cam.lookAt(shake*.5*sin(t*83),look,0); cam.rotation.z+=roll; cam.updateProjectionMatrix();
  R.render(scene,cam); text(t);
};
function text(t){ const loop=T-.55; // captions and the NO, WIBBO! stamp
  let g=''; const cap=(s,t0,t1,y=300,fs=118,gap=.075)=>{ if(t<t0||t>=t1)return; const lines=s.split('|'); let n=0; for(const l of lines){let w=0; for(const q of l.split(' ')){const f=/^[A-Z?!']{2,}$/.test(q)?fs*1.12:fs*.86; ctx.font=`${f}px Titan`; w+=ctx.measureText(q).width+f*.26;} fs=min(fs,fs*960/w);} const x=1-ei(seg(t,t1-.12,t1)); g+=`<g transform="translate(540,${y}) scale(${x})" font-family="Titan" text-anchor="middle" stroke-linejoin="round">`; lines.forEach((l,i)=>{const wd=l.split(' '); let W=0; const ws=wd.map(w=>{const k=/^[A-Z?!']{2,}$/.test(w); const f=k?fs*1.12:fs*.86; ctx.font=`${f}px Titan`; const q=ctx.measureText(w).width; const r={w,k,f,q,x:W}; W+=q+f*.26; return r;}); W-=ws.at(-1).f*.26; for(const r of ws){const u=t0===0?9:t-t0-n*gap; n++; if(u<0)continue; const e=gap<.05?eo(u/.2):spring(min(u,1),20,8); g+=`<g transform="translate(${-W/2+r.x+r.q/2},${i*fs*1.12}) scale(${e}) rotate(${(1-min(1,e))*-14})" font-size="${r.f}"><text y="9" stroke="#1b1140" stroke-width="26" fill="#1b1140">${r.w}</text><text stroke="#1b1140" stroke-width="20" fill="#1b1140">${r.w}</text><text fill="${r.k?'#ffe14d':'#fff'}">${r.w}</text></g>`;}}); g+='</g>';};
  for(const s of ST) cap(EP.beats.find(b=>b.id==='q'+s.i).cap,s.i?s.q-.05:0,s.tr+.02,s.i&&ST[s.i-1].skin==='watermelon'?200:s.skin==='watermelon'?270:290);
  cap(EP.beats.find(b=>b.id==='q0').cap,loop+.02,T+1,290,118,.05*.9); cap(EP.beats.find(b=>b.id==='all').cap,B.all.t0-.05,B.no.t0,290); cap(EP.beats.find(b=>b.id==='ask').cap,B.ask.t0-.05,T-.6,270);
  const n0=B.no.t0; if(t>=n0&&t<B.whirl.t0+.35){const u=t-n0, s=lerp(3.4,1,ease(u/.13))*(1+.05*ring(u-.13,34,7)), o=1-ease(seg(t,B.whirl.t0+.1,B.whirl.t0+.35)); g+=`<g transform="translate(540,330) rotate(-7) scale(${s})" opacity="${o*cl(u*12)}" font-family="Titan" text-anchor="middle" stroke-linejoin="round" font-size="178"><text y="10" stroke="#5a0010" stroke-width="58" fill="#5a0010">NO,</text><text y="190" stroke="#5a0010" stroke-width="58" fill="#5a0010">WIBBO!</text><text stroke="#fff" stroke-width="40" fill="#fff">NO,</text><text y="180" stroke="#fff" stroke-width="40" fill="#fff">WIBBO!</text><text fill="#ff2340">NO,</text><text y="180" fill="#ff2340">WIBBO!</text></g>`;}
  // speed lines on every gulp and a flash on the big burst
  for(const s of ST){const u=seg(t,s.g+.04,s.bite+.10); if(u>0&&u<1) for(let i=0;i<30;i++){const a=i/30*PI*2+rnd(i+s.i)*.2, r0=lerp(1250,640,u)+rnd(i)*160, r1=r0+560; const w=.012+.014*rnd(i+4); g+=`<path d="M${540+r0*cos(a)} ${1080+r0*sin(a)} L${540+r1*cos(a-w)} ${1080+r1*sin(a-w)} L${540+r1*cos(a+w)} ${1080+r1*sin(a+w)}Z" fill="#fff" opacity="${.85*sin(PI*u)}"/>`;}}
  const f=t-B.boom.t0; if(f>=0&&f<.3) g+=`<rect width="1080" height="1920" fill="#fff" opacity="${.65*(1-f/.3)}"/>`;
  document.getElementById('s').innerHTML=g;
}
const ctx=document.createElement('canvas').getContext('2d');
window.setData=async(ep,tm)=>{EP=ep;TM=tm; await document.fonts.load('100px Titan'); const font=new Font(new TTFLoader().parse(await (await fetch('TitanOne.ttf')).arrayBuffer())); build(); timeline();
  EP.foods.forEach(f=>{const w=makeWord(font,f.word,'#ffffff',SKINS[f.skin].brow); w.userData.f=w.scale.x; words.push(w);}); const r=makeWord(font,FIN.word,'#ffffff',FIN.skin==='galaxy'?'#2a0f6e':'#3a1a6e'); r.userData.f=r.scale.x; const base=r.userData.L[0].material; r.userData.L.forEach(m=>m.material=[base[0].clone(),base[1]]); words.push(r); window.ready=true;};
window.loaded=true;
