// "Freeze Dance": a dance party that stops dead. The dance clock stops while everything is frozen, so even the confetti hangs in the air.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,makeWord,showWord,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
const FPS=30, G0=-1.45, TW=PI*2;
const DAN=[{s:'teal',x:0,z:1.75,S:.80,g:.3},{s:'strawberry',x:-1.42,z:.35,S:.60,g:-.75},{s:'lemon',x:1.42,z:.35,S:.60,g:.8},{s:'jelly',x:-1.75,z:-1.55,S:.60,g:.45},{s:'rainbow',x:0,z:-1.05,S:.60,g:-.4},{s:'blueberry',x:1.75,z:-1.55,S:.60,g:-1.0}];
const COL={groove:['#4a17c9','#5f2be6'],jump:['#e0218a','#f7419f'],spin:['#f26a00','#ff8a1f'],wiggle:['#0a9a6a','#14b57f'],freeze:['#0f6fd0','#2a92f0']}, TIL={groove:['#ff4fc3','#7a3cff','#2fd6ff'],jump:['#ffe14d','#ff4f8f','#ffffff'],spin:['#ffe14d','#ff5a2a','#fff3d0'],wiggle:['#a8ff3a','#19d3a0','#ffffff'],freeze:['#bfe9ff','#7cc8ff','#e9f8ff']};
let R,scene,cam,bg,key,EP,TM,B,T,PT,W=[],duck,tiles,bars,conf,flakes,feather,dust,words={},booth,discs=[],w0,o=new THREE.Object3D(),c=new THREE.Color(),c2=new THREE.Color();
const partAt=t=>PT.findLast(p=>t>=p[1])||PT[0];
const phys=(col,x={})=>new THREE.MeshPhysicalMaterial({color:col,roughness:.25,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.8,...x});
function rbox(w,h,d,r){const s=new THREE.Shape(),x=w/2-r,y=h/2-r; s.absarc(x,y,r,0,PI/2); s.absarc(-x,y,r,PI/2,PI); s.absarc(-x,-y,r,PI,PI*1.5); s.absarc(x,-y,r,PI*1.5,TW); const g=new THREE.ExtrudeGeometry(s,{depth:d-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:4,curveSegments:8}); g.translate(0,0,-(d-.12)/2); return g;}
function build(font){
  ({R,scene,cam,bg,key}=stage());
  // light-up dance floor
  tiles=new THREE.InstancedMesh(rbox(.86,.86,.22,.12),new THREE.MeshPhysicalMaterial({roughness:.28,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.7}),90); tiles.receiveShadow=true; tiles.frustumCulled=false; for(let i=0;i<90;i++) tiles.setColorAt(i,c); scene.add(tiles);
  const base=new THREE.Mesh(rbox(8.6,.5,9.6,.1),phys('#ffc21f',{metalness:.25})); base.position.set(0,G0-.42,-.6); base.receiveShadow=true; scene.add(base);
  // DJ duck behind a booth, equaliser bars around the back
  booth=new THREE.Group(); const bx=new THREE.Mesh(rbox(2.7,1.75,1.0,.22),phys('#7a2bff')); bx.position.y=.9; booth.add(bx); const tp=new THREE.Mesh(rbox(2.95,.16,1.25,.07),phys('#ffc21f',{metalness:.25})); tp.position.y=1.84; booth.add(tp);
  for(const s of [-1,1]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.07,40),phys('#1a1330')); d.position.set(s*.85,1.97,.12); const l=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.09,24),phys(s>0?'#ff2f6d':'#19d3c5')); l.position.x=.03; d.add(l); const k=new THREE.Mesh(new THREE.BoxGeometry(.05,.09,.3),phys('#fff')); k.position.set(0,.01,.24); d.add(k); booth.add(d); discs.push(d);}
  booth.traverse(q=>{q.castShadow=true;q.receiveShadow=true;}); booth.position.set(0,G0,-4.1); scene.add(booth);
  const lab=makeWord(booth,font,'WIBBO','#ffe14d','#ff2f8a',2.2); lab.visible=true; lab.position.set(0,.95,.60); lab.scale.setScalar(lab.userData.f); lab.userData.L.forEach(m=>m.position.x=m.userData.x);
  duck=makeDuck(scene); const hp=new THREE.Group(), hb=new THREE.Mesh(new THREE.TorusGeometry(.44,.05,12,40,PI),phys('#ff2f6d')); hp.add(hb); for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.15,24,18),phys('#ff2f6d')); e.scale.x=.6; e.position.set(s*.43,0,0); hp.add(e);} duck.h.add(hp);
  bars=new THREE.InstancedMesh(rbox(.42,1,.42,.10),new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:.8,envMapIntensity:.6}),18); bars.frustumCulled=false; for(let i=0;i<18;i++) bars.setColorAt(i,c); scene.add(bars);
  DAN.forEach(()=>{const q=makeWibbo(); scene.add(q.group); W.push(q);});
  const st=new THREE.Shape(); for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.62:1.35; i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r);}
  conf=new THREE.InstancedMesh(new THREE.ExtrudeGeometry(st,{depth:.3,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:2}),phys('#fff'),130); conf.frustumCulled=false; for(let i=0;i<130;i++) conf.setColorAt(i,c.setHSL(rnd(i),.95,.6)); scene.add(conf);
  flakes=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshPhysicalMaterial({color:'#e6f7ff',roughness:.1,clearcoat:1,emissive:'#8fd6ff',emissiveIntensity:.5,flatShading:true}),90); flakes.frustumCulled=false; scene.add(flakes);
  dust=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#fff',emissiveIntensity:.2}),60); dust.frustumCulled=false; scene.add(dust);
  // feather
  feather=new THREE.Group(); const fm=new THREE.MeshPhysicalMaterial({color:'#ff5fb0',roughness:.7,side:THREE.DoubleSide,sheen:1}); const q=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,-.62,0),new THREE.Vector3(.16,0,0),new THREE.Vector3(-.05,.62,0)); feather.add(new THREE.Mesh(new THREE.TubeGeometry(q,20,.018,8),phys('#fff'))); for(let i=0;i<17;i++)for(const s of [-1,1]){const u=.18+.80*i/16,p=q.getPoint(u),L=.155*sin(PI*Math.pow(u,.75)*.94+.12)+.035, m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),fm); m.scale.set(L,.036,.018); m.rotation.z=s*.85; m.position.set(p.x+s*L*.62,p.y+L*.70,0); feather.add(m);} feather.traverse(x=>x.castShadow=true); scene.add(feather);
  words.jump=makeWord(scene,font,'JUMP!','#ffe14d','#7a0f6a',3.4,1.3); words.spin=makeWord(scene,font,'SPIN!','#ffffff','#a01f00',3.4,1.3); words.wiggle=makeWord(scene,font,'WIGGLE!','#ffe14d','#045a3c',3.6,1.3); for(let i=0;i<3;i++) words['fz'+i]=makeWord(scene,font,'FREEZE!','#eafaff','#0a4fae',3.7,1.3);
  scene.add(cam); Object.values(words).forEach(g=>cam.add(g));
}
// one dance move at beat b for dancer i; every number is plain, so moves can be blended
function move(m,b,i,D){
  const s1=sin(PI*b), hop=abs(s1), q={x:0,y:0,rz:0,ry:0,sx:1,sy:1,aL:1.3,aR:1.3,open:.25,wide:.46,curve:.22,lidL:.2,ant:.3*s1,j:0,kick:0};
  if(m==='groove'){ q.x=.16*s1; q.rz=-.16*s1; q.y=.20*hop; q.sy=1-.09*(1-hop); q.sx=1+.06*(1-hop); q.aL=1.35+1.0*s1; q.aR=1.35-1.0*s1; q.kick=.5*hop; }
  if(m==='jump'){ const u=abs(cos(PI*b)); q.y=1.25*u; q.sy=lerp(.80,1.10,ease(u*1.6)); q.sx=lerp(1.14,.95,ease(u*1.6)); q.aL=lerp(.5,2.5,u); q.aR=lerp(.5,2.5,u); q.open=lerp(.15,.62,u); q.kick=u; q.rz=.10*u*(i%2?1:-1); q.wide=.52; q.lidL=0; }
  if(m==='spin'){ const k=Math.round(PI*(16-23)/TW)*TW; q.ry=PI*(b-23)+D.g-k; q.y=.16*abs(sin(PI*b)); q.aL=1.75;q.aR=1.75; q.rz=.26*sin(PI*b/2+PI/2*(i%2?1:-1)+PI/2*0+PI*.5)*(i%2?1:-1); q.open=.4; q.kick=.7; q.lidL=0; }
  if(m==='wiggle'){ const v=cos(TW*b+(i%2?PI:0)), v2=cos(TW*b*2); q.rz=.30*v; q.x=-.14*v; q.j=.05; q.sx=1.05+.06*v2; q.sy=.95-.06*v2; q.aL=1.7+.8*v; q.aR=1.7-.8*v; q.open=.45; q.wide=.55; q.curve=.24; q.ant=.8*v; q.lidL=.3; }
  return q;
}
window.render=function(t){
  const loop=T-.5, lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, P=partAt(t), pi=PT.indexOf(P), frozen=P[0]==='freeze', dt=frozen?P[1]:t, beat=dt*2; // the dance clock
  const prev=PT[max(0,pi-1)], mv=frozen?prev[0]:P[0], choo=B.choo.t0+.16, thaw=PT[7][1], hold=PT[6][1], in3=t>=hold&&t<thaw; let shake=0;
  for(const p of PT){ if(p[0]==='freeze'){const u=t-p[1]; if(u>=0) shake=max(shake,.12*exp(-u*10));} }
  if(t>=choo) shake=max(shake,.24*exp(-(t-choo)*5));
  // blend into each new move over the first fifth of a second
  const from=frozen||pi===0?null:(PT[pi-1][0]==='freeze'?PT[pi-2][0]:PT[pi-1][0]), fb=from?(PT[pi-1][0]==='freeze'?PT[pi-1][1]*2:beat):0, k=from?ease(seg(t,P[1],P[1]+.22)):1;
  const fz=frozen?ease(seg(t,P[1],P[1]+.20)):0;
  DAN.forEach((D,i)=>{
    const m=move(mv,beat,i,D), a=from?move(from,fb,i,D):null; if(a){ if(from==='spin') a.ry=Math.atan2(sin(a.ry),cos(a.ry)); for(const n in m) m[n]=lerp(a[n],m[n],k); }
    const p={t:frozen?P[1]:t,a:D.s,b:D.s,wipe:9,lidU:.04,brow:-.14,browY:.05,lx:0,ly:0,pup:.56,rx:0,hat:{},cheek:1,eye:1,S:D.S,...m}; p.aL=m.aL;p.aR=m.aR; let z=D.z, x=D.x+m.x, y=m.y, gz=0, gx=0, slide=0; const hero=i===0;
    if(!frozen&&hero) p.open=max(p.open,0);
    // turn to ice from the feet up, melt again when the music starts
    const iced=frozen&&!(hero&&in3); if(iced){p.b='ice';p.wipe=lerp(-1.4,1.45,seg(t,P[1],P[1]+.20)); if(p.wipe>1.4)p.wipe=9;} else if(!frozen&&pi>0&&PT[pi-1][0]==='freeze'&&!(hero&&pi===7)&&t<P[1]+.3){p.a='ice';p.wipe=lerp(-1.4,1.45,seg(t,P[1],P[1]+.28));}
    if(frozen){ const u=t-P[1]; const jl=.10*ring(u,30,9); p.sy*=1-jl;p.sx*=1+jl*.6; p.eye=1.08; p.pup=.46; p.lidL=0; p.lidU=.02; p.brow=.0; p.browY=.10; if(P[1]===PT[4][1]||P[1]===PT[2][1]) p.lx=.24*sin(t*3.2+i*1.7)*seg(u,.4,.7); }
    if(hero&&in3){ // fights the tickle, then sneezes himself backwards into everybody
      const tick=ease(seg(t,18.7,19.0)), pre=ease(seg(t,B.ah.t0,choo-.06)), g=t-choo; p.brow=lerp(0,-.45,tick); p.lx=0; p.ly=lerp(.1,-.30,tick)*(1-pre); p.wide=lerp(p.wide,.24,tick); p.curve=lerp(p.curve,-.06,tick); p.open=lerp(p.open,.10,tick); p.x=0; x+=.02*sin(t*60)*tick; 
      if(t>=B.ah.t0){const h=.35+.65*pre, ah=max(lip,.25); p.open=ah*.75; p.wide=.40; p.lidU=.62*h; p.lidL=.25*h; p.rx=-.32*h; p.sy=lerp(p.sy,1.12,h); p.sx=lerp(p.sx,.94,h); p.aL=p.aR=lerp(1.4,.6,h); p.rz*=1-h; p.brow=-.5; p.eye=1;}
      if(g>=-.05){ const s=eo(seg(g,-.05,.10)); p.rx=lerp(-.32,.42,s)*(1-ease(seg(g,.15,.45))); p.open=g<.45?.95:.12; p.wide=.5; p.lidU=g<.45?.80:.05; p.lidL=g<.45?.4:0; p.sy=1-.26*ring(g+.02,18,5); p.sx=1+.18*ring(g+.02,18,5); p.rz=0; p.aL=p.aR=g<.5?1.9:.25; p.brow=g<.5?.4:-.4; p.browY=.12; y=.25*sin(PI*seg(g,0,.32)); z=lerp(D.z,-.05,eo(seg(g,0,.38))); if(g>.55){p.lx=.30*sin((g-.55)*7);p.ly=-.1;p.pup=.44;p.curve=-.10;p.wide=.24;} if(g>=.45) p.eye=1.12; } }
    if(!hero&&(in3&&t>=choo+.10||(t>=thaw&&t<thaw+.8))){ // ice statues topple like dominoes, then bounce back up when the music returns
      const d=[0,.03,.07,.26,.05,.32][i], u=t-choo-.10-d, up=t>=thaw?spring(t-thaw-.02*i,11,5):0, f=cl(ei(seg(u,0,.34))*1.0-(u>.34?.16*abs(sin((u-.34)*13))*exp(-(u-.34)*7):0)), ang=1.42*f*(1-up); const dir=[0,-1,1,-1,.35,1][i];
      gx=-ang; gz=-dir*.32*f*(1-up); x+=dir*.12*f*(1-up); y=lerp(y,0,cl(f)); if(t>=thaw) y+=.9*sin(PI*seg(t,thaw,thaw+.45)); if(u>.34&&u<.6) shake=max(shake,.05*exp(-(u-.34)*12)); p.eye=1.14; }
    if(hero&&t>=thaw) z=lerp(-.05,D.z,ease(seg(t,thaw,thaw+.4)));
    const h=1.30*D.S*(.6+.4*p.sy); p.x=x; p.y=G0+h+y*D.S*1.25; p.sz=p.sx; const rz0=p.rz; p.rz=rz0; W[i].pose(p); const GQ=W[i].group; GQ.rotation.set(gx,0,gz); if(gx||gz){ GQ.position.x=x+(-sin(gz))*h*.5; GQ.position.y=G0+h*cos(gx)*cos(gz)+.42*D.S*2.2*abs(sin(gx||gz))+y; z+=sin(gx)*h*.75; } GQ.position.z=z;
  });
  // ---- DJ duck ----
  const bt=abs(sin(PI*beat)), jolt=t>=choo&&t<thaw?ei(seg(t,choo+.25,choo+.65)):0; duck.g.visible=true; duck.g.scale.setScalar(1.35); duck.g.position.set(0,G0+1.62+.14*bt-1.1*jolt*(1),-4.55); duck.g.rotation.set(-.5*jolt,0,.10*sin(PI*beat)); duck.h.rotation.set(-.12+.30*bt,.35*sin(PI*beat/2),0); const qk=t>=choo+.2&&t<choo+.7?1:.15*bt; duck.up.rotation.x=-.4*qk; duck.dn.rotation.x=.45*qk; duck.wl.rotation.z=-.3-.9*bt; duck.wr.rotation.z=.3+.9*(1-bt); if(t>=thaw) duck.g.position.y=lerp(G0+.52,G0+1.62+.14*bt,cl(spring(t-thaw,10,5))); discs.forEach((d,i)=>d.rotation.y=-beat*1.6+(i?.8:0));
  // ---- floor, bars, backdrop ----
  const ca=COL[pi?PT[pi-1][0]:'groove'], cb=COL[P[0]], fl=pi?2*eo(seg(t,P[1],P[1]+.42)):2, u=bg.material.uniforms; u.a1.value.set(ca[0]);u.a2.value.set(ca[1]);u.b1.value.set(cb[0]);u.b2.value.set(cb[1]);u.r.value=fl;u.t.value=dt;u.w0.value=w0;u.c.value.set(0,.0);u.spot.value=(1-fz)*.8;
  const ta=TIL[pi?PT[pi-1][0]:'groove'], tb=TIL[P[0]]; let n=0; for(let iz=0;iz<10;iz++)for(let ix=0;ix<9;ix++){ const x=(ix-4)*.94, z=(iz-6)*.94+.9, d=Math.hypot(x,z-1.2), ph=.5+.5*sin(PI*beat*.5-d*1.25), idx=(ix+iz*2)%3, mk=ease(seg(t,P[1]+d*.05,P[1]+.12+d*.05)); c.set(ta[idx]).lerp(c2.set(tb[idx]),pi?mk:1).lerp(c2.set('#2a1260'),frozen?.05:.46*(1-ph)); tiles.setColorAt(n,c); o.position.set(x,G0-.115+(frozen?0:.05*ph*0),z); o.rotation.set(-PI/2,0,0); o.scale.setScalar(1); o.updateMatrix(); tiles.setMatrixAt(n++,o.matrix);} tiles.instanceMatrix.needsUpdate=true; tiles.instanceColor.needsUpdate=true;
  for(let i=0;i<18;i++){ const a=(i-8.5)/8.5*1.12, fr=beat-floor(beat), e=.55+2.3*(.35+.65*rnd(i+(floor(beat)%52)*7))*exp(-fr*1.5), e0=.55+2.3*(.35+.65*rnd(i+((floor(beat)+51)%52)*7))*exp(-1.5), hh=max(.4,lerp(e0,e,ease(fr*7))); o.position.set(sin(a)*5.2,G0+hh/2,-1.2-cos(a)*4.6); o.rotation.set(0,-a,0); o.scale.set(1,hh,1); o.updateMatrix(); bars.setMatrixAt(i,o.matrix); c.setHSL(((i/18)*.9+dt*.05+.7*ease(seg(t,22.6,T)))%1,.95,.58).lerp(c2.set('#a6e0ff'),.85*(frozen?fz:pi&&PT[pi-1][0]==='freeze'?1-ease(seg(t,P[1],P[1]+.25)):0)); bars.setColorAt(i,c);} bars.instanceMatrix.needsUpdate=true; bars.instanceColor.needsUpdate=true;
  // ---- confetti follows the dance clock (hangs in the air when frozen), ice crystals pop out on every freeze ----
  const ct=dt/T*4; for(let i=0;i<130;i++){const v=(ct*(1+floor(rnd(i)*2))+rnd(i+50))%1; o.position.set((rnd(i+1)-.5)*7+.25*sin(TW*v*2+i),lerp(5.2,G0+.05,v),(rnd(i+2)-.5)*7-.6); if(abs(o.position.x)<1.7&&o.position.z>.3) o.position.z-=3.6; o.rotation.set(TW*v*3+i,TW*v*2,i); o.scale.setScalar((.045+.05*rnd(i+3))*cl(v*10)*cl((1-v)*12)+1e-4); o.updateMatrix(); conf.setMatrixAt(i,o.matrix);} conf.instanceMatrix.needsUpdate=true;
  const fzs=[PT[2],PT[4],PT[6]].findLast(q=>t>=q[1]&&t<q[1]+.9); flakes.visible=!!fzs; if(fzs){const v=t-fzs[1]; for(let i=0;i<90;i++){const a=rnd(i)*TW, r=.6+4.2*rnd(i+9)*eo(v*2); o.position.set(cos(a)*r,G0+.3+3.2*rnd(i+4)*eo(v*2.4)-.8*v*v,.6+sin(a)*r*.8); o.rotation.set(i+v*5,i*2+v*4,0); o.scale.setScalar((.05+.10*rnd(i+6))*cl(v*20)*(1-ease(seg(v,.45,.9)))+1e-4); o.updateMatrix(); flakes.setMatrixAt(i,o.matrix);} flakes.instanceMatrix.needsUpdate=true;}
  // ---- feather, and the sneeze cloud ----
  const f0=18.0; feather.visible=t>=f0&&t<choo+.6; if(feather.visible){const v=ease(seg(t,f0,18.8)), g=max(0,t-choo), ti=t>18.8&&g===0; feather.position.set(lerp(1.9,.80,v)+.10*sin(t*4)*(1-v)+(ti?.09*sin(t*17):0)+g*2,lerp(3.8,G0+1.30*.80+.12,v)+g*7,lerp(2.6,2.85,v)+g*3); feather.rotation.set(0,.3*sin(t*3),lerp(-.7,-1.15,v)+(ti?.25*sin(t*17):.4*sin(t*4))+g*9); feather.scale.setScalar(1.0);}
  dust.visible=t>=choo&&t<choo+.7; if(dust.visible){const v=t-choo; for(let i=0;i<60;i++){const a=rnd(i)*TW,r=(.15+1.5*rnd(i+4))*eo(v*2.6); o.position.set(cos(a)*r,G0+.75+sin(a)*r*.7,2.6+2.3*eo(v*2)*rnd(i+8)); o.rotation.set(0,0,0); o.scale.setScalar((.06+.13*rnd(i+2))*(1-ei(v/.7))+1e-4); o.updateMatrix(); dust.setMatrixAt(i,o.matrix);} dust.instanceMatrix.needsUpdate=true;}
  // ---- 3D words, fixed to the camera ----
  const Wd=(g,a,b,y=2.45)=>{showWord(g,t,a,b); g.position.set(0,y,-13); g.rotation.x=.08;}; Wd(words.jump,PT[1][1],PT[2][1]-.15); Wd(words.spin,PT[3][1],PT[4][1]-.15); Wd(words.wiggle,PT[5][1],PT[6][1]-.15); if(words.wiggle.visible) words.wiggle.userData.L.forEach((m,j)=>{m.rotation.z+=.25*sin(t*14+j);}); Wd(words.fz0,PT[2][1],PT[3][1]-.35); Wd(words.fz1,PT[4][1],B.still.t0-.3); Wd(words.fz2,PT[6][1],18.75);
  // ---- camera: bullet time around the statues ----
  const s1=PT[3][1],e1=PT[4][1],e2=PT[5][1]; let orb=.10*sin(w0*t); orb+=t<s1?0:t<e1?lerp(0,-.62,ease(seg(t,s1+.4,e1))):t<e2?lerp(-.62,.72,ease(seg(t,e1+.1,e2-.15))):lerp(.72,0,ease(seg(t,e2,e2+1.6))); const j=mv==='jump'&&t>=2.5&&t<8?ease(seg(t,2.5,2.9))*(1-ease(seg(t,8,8.4))):0, near=ease(seg(t,18.2,19.6))*(1-ease(seg(t,choo,choo+.25))), low=t>=PT[2][1]&&t<PT[3][1]?ease(seg(t,PT[2][1],PT[2][1]+1.6)):0;
  const Dz=13.9+.5*j-3.6*near+2.3*ease(seg(t,choo+.05,choo+.5))*(1-ease(seg(t,thaw+.2,thaw+1.0)))-.9*ease(seg(t,e1,e1+.4))*(1-ease(seg(t,e2,e2+.5)))-.12*bt*(frozen?0:1), pit=.27-.10*low+.04*near, ly=lerp(.55+.35*j,-.05,near); cam.position.set(Dz*sin(orb)*cos(pit)+shake*sin(t*91),ly+Dz*sin(pit)+shake*cos(t*77),.2+Dz*cos(orb)*cos(pit)); cam.lookAt(0,ly,.2); cam.rotation.z+=frozen?0:.012*sin(PI*beat); cam.updateProjectionMatrix();
  R.render(scene,cam); text(t,loop,choo,thaw,fz);
};
function text(t,loop,choo,thaw,fz){
  const b=id=>EP.beats.find(b=>b.id===id).cap; let g='';
  // frosty edges while frozen
  if(fz>0){ const pr=partAt(t), o2=fz*(1-ease(seg(t,pr[2]-.15,pr[2]))); g+=`<defs><radialGradient id="fr" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#eaf8ff" stop-opacity="0"/><stop offset="1" stop-color="#eaf8ff" stop-opacity=".85"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#fr)" opacity="${o2}"/>`; for(let i=0;i<44;i++){const side=i%4, q=rnd(i)*1, L=(60+150*rnd(i+7))*o2, x=side<2?(side?1080:0):1080*q, y=side<2?1920*q:(side===2?0:1920), a=(side===0?0:side===1?PI:side===2?PI/2:-PI/2)+(rnd(i+3)-.5)*.9; g+=`<path d="M${x-26*sin(a)} ${y+26*cos(a)} L${x+L*cos(a)} ${y+L*sin(a)} L${x+26*sin(a)} ${y-26*cos(a)}Z" fill="#f3fbff" opacity="${.75*o2}"/>`;} }
  g+=cap(b('hook'),t,-1,2.42,185,128)+cap(b('hook'),t,loop-.14,T+1,185,128,.045)+cap(b('still'),t,B.still.t0-.04,PT[5][1]-.1,300,150)+cap(b('choo'),t,B.choo.t0+.08,B.no.t0-.05,330,190)+stamp(t,B.no.t0,thaw+.1,330)+cap(b('ask'),t,B.ask.t0-.04,loop-.16,300,140);
  document.getElementById('s').innerHTML=g;
}
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total;PT=ep.parts;w0=TW*Math.round(T*.13)/T; const font=await loadFont(); build(font); window.ready=true;};
window.loaded=true;
