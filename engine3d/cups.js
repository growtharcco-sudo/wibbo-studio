// "Where's Wibbo?" cup-shuffle game. Pure function of time. Wibbo really is where the shuffle takes him; in level 3 he really escapes on screen.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,makeWord,showWord,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {FOODS} from './foods.js';
const G0=-1.45, FPS=30, V=(x,z)=>({x,z});
const S3=[V(-1.45,.30),V(0,.95),V(1.45,.30)], S5=[V(-1.50,.85),V(0,1.55),V(1.50,.85),V(-.86,-.85),V(.86,-.85)];
const BG=[['#5b1fe0','#7a3df5'],['#ff6a00','#ff8f1f'],['#120a45','#1f1268'],['#ff3f8e','#ff6cab']];
// a step moves cups between slots: [duration, [[from,to],...], hop]
const CY=[[0,3],[3,4],[4,2],[2,1],[1,0]], sw=(a,b)=>[[a,b],[b,a]];
const L1=[[1,sw(0,1)],[1,sw(0,2)],[1,sw(0,1)]], L2=[sw(1,2),sw(0,1),sw(0,2),sw(1,2),sw(0,2),sw(0,1),sw(1,2)].map((p,i)=>[1,p,i===2||i===5]);
const L3=[[1.3,CY],[1.2,CY],[1,sw(0,2)],[1,[...sw(0,1),...sw(3,2)]],[1.2,CY],[1,[...sw(2,0),...sw(3,4)],1],[1,[...sw(0,1),...sw(2,3)]],[.9,sw(0,2),1],[.9,sw(3,4)]];
const HOME=1; // Wibbo's cup starts in slot 1
let R,scene,cam,bg,W,EP,TM,B,T,cups=[],duck,foods=[],digits=[],lv=[],table,bulbs,conf,dust,texs,gold,steps,w0;
const o=new THREE.Object3D(), col=new THREE.Color();
function stripes(a,b){const c=document.createElement('canvas'); c.width=1024;c.height=64; const x=c.getContext('2d'); for(let i=0;i<12;i++){x.fillStyle=i%2?a:b; x.fillRect(i*1024/12,0,1024/12+1,64);} const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.anisotropy=8; return t;}
function makeCup(){
  const g=new THREE.Group(), tilt=new THREE.Group(); g.add(tilt);
  const m=new THREE.MeshPhysicalMaterial({roughness:.22,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.8,map:texs[0]}), inn=new THREE.MeshStandardMaterial({color:'#5a2030',roughness:.8,side:THREE.BackSide});
  const pts=[[.80,.10],[.76,.5],[.70,1.0],[.635,1.5],[.60,1.62],[.52,1.70],[.40,1.735],[0,1.74]].map(p=>new THREE.Vector2(...p)), geo=new THREE.LatheGeometry(pts,72); geo.computeVertexNormals();
  const body=new THREE.Mesh(geo,m); body.castShadow=true; body.receiveShadow=true; m.side=THREE.DoubleSide; tilt.add(body);
  const i2=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p.x*.965,p.y*.985)),48),inn); i2.material.side=THREE.DoubleSide; tilt.add(i2);
  const tor=(r,y,w)=>{const q=new THREE.Mesh(new THREE.TorusGeometry(r,w,16,72),gold); q.rotation.x=PI/2; q.position.y=y; q.castShadow=true; tilt.add(q);}; tor(.80,.09,.085); tor(.625,1.52,.05);
  const k=new THREE.Mesh(new THREE.SphereGeometry(.15,32,24),gold); k.position.y=1.84; k.castShadow=true; tilt.add(k);
  scene.add(g); return {g,tilt,m};
}
function makeDuck(){
  const g=new THREE.Group(), y=new THREE.MeshPhysicalMaterial({color:'#ffd21a',roughness:.35,clearcoat:.6}), or=new THREE.MeshPhysicalMaterial({color:'#ff7a10',roughness:.35,clearcoat:.6}), k=new THREE.MeshPhysicalMaterial({color:'#120c1c',roughness:.08,clearcoat:1}), wh=new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false}), S=new THREE.SphereGeometry(1,40,30);
  const add=(p,m,x,Y,z,a,b,c)=>{const q=new THREE.Mesh(S,m); q.position.set(x,Y,z); q.scale.set(a,b,c); q.castShadow=true; p.add(q); return q;};
  add(g,y,0,.44,-.04,.52,.42,.55); const tail=add(g,y,0,.66,-.56,.18,.2,.24); tail.rotation.x=-.6; const h=new THREE.Group(); h.position.set(0,.98,.10); g.add(h); add(h,y,0,0,0,.40,.38,.38);
  const wing=s=>{const w=new THREE.Group(); w.position.set(s*.47,.56,0); add(w,y,s*.06,-.12,0,.12,.27,.32); g.add(w); return w;}; const wl=wing(-1),wr=wing(1);
  for(const s of [-1,1]){add(h,k,s*.17,.08,.325,.085,.11,.05); add(h,wh,s*.17-.025,.125,.375,.03,.035,.014); add(g,or,s*.24,.03,.22,.19,.05,.25); const c=add(h,new THREE.MeshPhysicalMaterial({color:'#ff9a4a',roughness:.6}),s*.29,-.07,.25,.07,.05,.04);}
  const up=new THREE.Group(),dn=new THREE.Group(); up.position.set(0,-.05,.30); dn.position.copy(up.position); h.add(up,dn); add(up,or,0,.02,.14,.20,.055,.19); add(dn,or,0,-.03,.11,.16,.04,.15);
  const tuft=add(h,y,.02,.40,-.02,.06,.14,.06); tuft.rotation.z=-.3; g.visible=false; scene.add(g); return {g,h,up,dn,wl,wr};
}
function build(font){
  ({R,scene,cam,bg}=stage());
  gold=new THREE.MeshPhysicalMaterial({color:'#ffc21f',roughness:.24,metalness:.25,clearcoat:1,envMapIntensity:1.1});
  texs=[stripes('#ff2440','#fff6ea'),stripes('#1557ff','#fff6ea'),stripes('#8a2bff','#ffcf24')];
  // table: glossy top with a star, golden rim, running lights
  const c=document.createElement('canvas'); c.width=c.height=1024; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,1024,1024); x.translate(512,512); x.fillStyle='#e2e2e6'; for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(0,0);x.arc(0,0,512,i*PI/12,(i+1)*PI/12);x.fill();} x.strokeStyle='#ffc93a'; x.lineWidth=16; x.beginPath(); x.arc(0,0,440,0,PI*2); x.stroke();
  const tt=new THREE.CanvasTexture(c); tt.colorSpace=THREE.SRGBColorSpace; tt.anisotropy=8;
  table=new THREE.Group(); const top=new THREE.Mesh(new THREE.CircleGeometry(2.95,96),new THREE.MeshPhysicalMaterial({map:tt,roughness:.32,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.6})); top.rotation.x=-PI/2; top.receiveShadow=true; table.add(top); table.userData.top=top;
  const r1=new THREE.Mesh(new THREE.TorusGeometry(2.97,.13,20,120),gold); r1.rotation.x=PI/2; r1.position.y=-.03; table.add(r1);
  const side=new THREE.Mesh(new THREE.CylinderGeometry(2.92,2.55,1.0,96,1,true),new THREE.MeshPhysicalMaterial({roughness:.35,clearcoat:.7})); side.position.y=-.6; table.add(side); table.userData.side=side; table.position.set(0,G0,.35); scene.add(table);
  bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.095,20,16),new THREE.MeshBasicMaterial({toneMapped:false}),44); bulbs.frustumCulled=false; for(let i=0;i<44;i++){const a=i/44*PI*2; o.position.set(sin(a)*2.86,G0-.36,.35+cos(a)*2.86); o.updateMatrix(); bulbs.setMatrixAt(i,o.matrix); bulbs.setColorAt(i,col);} scene.add(bulbs);
  W=makeWibbo(); scene.add(W.group); for(let i=0;i<5;i++) cups.push(makeCup()); duck=makeDuck();
  for(const f of ['strawberry','icecream','watermelon','jelly']){const g=FOODS[f](); g.visible=false; scene.add(g); foods.push(g);}
  digits=['1','2','3'].map(s=>makeWord(scene,font,s,'#ffe14d','#6a1fd0',9,1.05));
  lv=[['LEVEL 1','#ffffff','#3a0fa0',3.4],['LEVEL 2','#ffffff','#a83200',3.4],['IMPOSSIBLE!','#ffe14d','#c4007a',3.7]].map(a=>makeWord(scene,font,a[0],a[1],a[2],a[3]));
  const st=new THREE.Shape(); for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.62:1.35; i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r);}
  conf=new THREE.InstancedMesh(new THREE.ExtrudeGeometry(st,{depth:.3,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:2}),new THREE.MeshPhysicalMaterial({roughness:.25,clearcoat:.8}),130); conf.frustumCulled=false; for(let i=0;i<130;i++) conf.setColorAt(i,new THREE.Color().setHSL(rnd(i),.95,.58)); scene.add(conf);
  dust=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial({color:'#fff',roughness:1,transparent:true,opacity:.9}),40); dust.frustumCulled=false; scene.add(dust);
}
function timeline(){
  B=TM.beats; T=TM.total; w0=2*PI*Math.round(T*.13)/T; const slot=[0,1,2,3,4]; steps=[];
  [[L1,B.s1],[L2,B.s2],[L3,B.s3]].forEach(([L,b],lvl)=>{const sum=L.reduce((a,s)=>a+s[0],0); let t=b.t0; for(const [d,mv,hop] of L){const t1=t+d/sum*(b.t1-b.t0), from=slot.slice(); for(let c=0;c<5;c++){const m=mv.find(m=>m[0]===from[c]); if(m) slot[c]=m[1];} steps.push({t0:t,t1,from,to:slot.slice(),hop,lvl}); t=t1;}});
}
const slotPos=(s,k)=>{const a=S3[s]||S5[s],b=S5[s]; return {x:lerp(a.x,b.x,k),z:lerp(a.z,b.z,k)};};
// where cup c stands at time t (before lifting)
function cupAt(c,t){
  const k=ease(seg(t,B.n3.t0,B.n3.t1)); let last=null; for(const s of steps){ if(t>=s.t0) last=s; }
  if(!last) return {...slotPos(c,k),y:0,slot:c};
  const a=slotPos(last.from[c],k), b=slotPos(last.to[c],k), u=seg(t,last.t0,last.t1), e=ease(u); if(last.from[c]===last.to[c]) return {...a,y:0,slot:last.to[c]};
  const dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz)||1, arc=sin(PI*e)*min(1.0,.36*L+.25), hop=last.hop&&last.from[c]<last.to[c]?1.55*sin(PI*e):0;
  return {x:lerp(a.x,b.x,e)-dz/L*arc*(hop?0:1),z:lerp(a.z,b.z,e)+dx/L*arc*(hop?0:1),y:hop,slot:u>.5?last.to[c]:last.from[c]};
}
// all cups together, gently pushed apart so they never pass through each other
function cupsAt(t){ const P=[0,1,2,3,4].map(c=>cupAt(c,t)), n=t<B.d3.t0?3:5; const D=1.56;
  for(let k=0;k<14;k++) for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){const a=P[i],b=P[j]; let dx=b.x-a.x,dz=b.z-a.z; const d=Math.hypot(dx,dz)||1e-3, need=D*(1-ease(abs(a.y-b.y)/1.5)); if(d<need){const m=(need-d)/2*.8/d; const wa=a.y>.4?.2:1,wb=b.y>.4?.2:1; a.x-=dx*m*wa;a.z-=dz*m*wa;b.x+=dx*m*wb;b.z+=dz*m*wb;}}
  return P; }
const hold=(t,a,b,d0=.22,d1=.16)=>eo(seg(t,a,a+d0))*(1-ei(seg(t,b-d1,b)));  // up at a, slammed down at b
window.render=function(t){
  const loop=T-.6, esc=steps.find(s=>s.lvl===2&&steps.indexOf(s)===steps.findIndex(q=>q.lvl===2)+3).t0-.02, escE=esc+.50, bang=B.fall.t0+.34, lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0;
  const lvl=t<B.n2.t0?0:t<B.n3.t0?1:t<B.boo.t0?2:3;
  let shake=0,roll=0,push=0,orbit=0,sq=0; const slam=(t0,a=.10)=>{const u=t-t0; if(u>=0){shake=max(shake,a*exp(-u*9));}};
  const P=cupsAt(t), P0=cupsAt(t-1/60);
  const wc=P[HOME], tN=[B.d1.t1,B.d2.t1,B.d3.t1]; for(const x of tN) slam(x-.02,.13);
  // ---- Wibbo ----
  const p={t,a:'teal',b:'teal',wipe:9,open:0,wide:.36,curve:.18,lidU:.05,lidL:0,brow:-.16,browY:.05,lx:0,ly:0,pup:.54,aL:.35,aR:.35,ant:.08*sin(t*PI*4),sx:1,sy:1,S:.46,x:0,y:0,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1};
  const bt=abs(sin(t*PI*2)); let vis=true, z=0, flip=0, bob=0, hv=0, lift=0;
  for(const bl of [1.1,8.3,15.5,25.3,28.1]) if(t>bl&&t<bl+.16) p.lidU=max(p.lidU,sin(PI*seg(t,bl,bl+.16)));
  const happy=(k=1)=>{p.open=max(.20,lip*.62);p.wide=.50;p.curve=.22;p.aL=.35+(1.9+.4*sin(t*PI*4))*k;p.aR=.35+(1.9-.4*sin(t*PI*4))*k;p.lidL=.25*k;p.rz=.10*sin(t*PI*2)*k;bob=.16;};
  if(t<B.d1.t1||t>=loop){ // start pose, also the last frames so it loops
    const q=t>=loop?ease(seg(t,loop+.12,T-.03)):1, d=t>=loop?0:seg(t,B.d1.t0,B.d1.t1-.06); happy(1-d); p.S=lerp(.95,.62,q); p.S=lerp(p.S,.46,ease(d*1.4)); p.x=0; z=lerp(1.35,S3[1].z,q); lift=t>=loop?1:1-ei(seg(t,B.d1.t1-.17,B.d1.t1-.02)); p.ly=.12; if(d>0){p.aL=p.aR=lerp(1.6,.12,ease(d*1.6)); p.pup=.40;p.ly=.4;p.open=.12;p.wide=.2;bob*=1-d;} hv=1;
    if(t>=B.d1.t1-.04&&t<loop) vis=false;
  } else {
    vis=false; const REV=[[B.v1.t0,B.d2.t1,0],[B.v2.t0,B.d3.t1,1]];
    for(const [r0,r1] of REV) if(t>=r0&&t<r1){ const u=t-r0, dn=ease(seg(t,r1-.42,r1-.14)), g=spring(u-.06,15,5.5)*(1-dn); lift=hold(t,r0,r1); vis=t<r1-.03; happy(1-dn); p.S=lerp(.46,.86,g); p.x=lerp(wc.x,wc.x*.50,g); z=lerp(wc.z,1.75,g); if(u<.6){p.ry=PI*2*ease(seg(u,.05,.55));} sq+=-.20*ring(u-.1,16,5); push=max(push,.9*g); slam(r0,.09); if(dn>0){p.open=.08;p.ly=.35*dn;p.aL=p.aR=.12+.3*(1-dn);bob*=1-dn;} }
    if(t>=esc&&t<escE){ // the secret escape: up and away while the front cups cross
      const u=seg(t,esc,escE), c=cupsAt(esc)[HOME]; vis=true; p.x=lerp(c.x,1.75,u); z=lerp(c.z,-2.2,u); p.S=.42; hv=2; p.y=G0+.6+8.6*Math.pow(u,1.25); p.sy=1.18; p.sx=.9; p.aL=p.aR=2.5; p.open=.35; p.lx=-.2; p.ly=-.2; p.rz=-.15; }
    if(t>=B.boo.t0-.30&&t<B.fall.t0+.34){ // hangs upside down from the top of the screen
      const e=spring(seg(t,B.boo.t0-.30,B.boo.t0+.9),13,5.2), f=seg(t,B.fall.t0,B.fall.t0+.34); vis=true; flip=PI*(1-ease(f)); happy(1); p.S=lerp(.98,.95,f); p.aL=p.aR=2.2+.4*sin(t*PI*4); p.rz=.10*sin(t*PI*1.5)*(1-f); bob=0; hv=2; p.x=0; z=lerp(3.1,1.35,f); p.y=lerp(5.8,3.02,e); p.y=lerp(p.y,G0+1.30*.95,ei(f)); p.eye=1.06; p.ly=-.05; }
    if(t>=bang){const u=t-bang; vis=true; happy(1); p.S=.95; p.x=0; z=1.35; sq+=-.30*ring(u,15,4); p.lidL=.45; p.lx=.14*sin(t*3); }
  }
  if(t>=bang) slam(bang,.20);
  p.sy*=1+sq-(1-bt)*(bob>.1?.06:.01); p.sx*=1-sq*.55+(1-bt)*(bob>.1?.04:0); p.sz=p.sx; if(hv!==2) p.y=G0+1.30*p.S+bob*bt*p.S*1.2; p.kick=bob>.1?.5*bt:0; p.ant+=.9*sq;
  W.group.visible=vis; if(vis){W.pose(p); W.group.position.z=z; W.group.rotation.z=flip;}
  // ---- cups ----
  const l3=t>=B.n3.t0;
  cups.forEach((c,i)=>{ const q={...P[i]}, v=(P[i].x-P0[i].x)*60, vz=(P[i].z-P0[i].z)*60; let y=q.y, rz=cl(-v*.035,-.30,.30), rx=cl(vz*.03,-.25,.25), S=1, on=true, ry=q.x*1.3+q.z*.8;
    if(t<B.d1.t1&&i===HOME||t>=loop){ }
    if(i===HOME&&t<loop){ const up=t<B.d1.t1?lift*2.05+.10*sin(t*PI*2)*lift:lift*3.3; y+=up; rz+=t<B.d1.t1?.13*sin(t*PI*2)*lift+.0:-.5*lift; if(t<B.d1.t1)rx-=.22*lift; if(t>=B.v1.t0&&t<B.d2.t1||t>=B.v2.t0&&t<B.d3.t1){q.z-=.9*lift; ry+=lift*5;}
      const e=seg(t,esc-.04,escE); if(e>0&&e<1){const k=sin(PI*cl(e*1.6)); y+=.75*k; rx-=.55*k;} // tilts open for the escape
      const k3=t>=B.v3.t0?spring(t-B.v3.t0,13,6):0; if(t<B.fall.t0+1) {y+=2.3*k3; rx-=.35*k3; q.z-=.7*k3;} }
    if(i>=3){ const d0=B.d3.t0-.05+(i-3)*.12, f=seg(t,d0,d0+.26); on=t>=d0&&t<loop; y+=6*(1-ei(f)*1); if(f>=1) y=P[i].y; slam(d0+.26,.08); }
    if(l3&&i!==HOME&&t>=B.n4.t0){ const k=spring(t-B.n4.t0-.06*i,13,6); y+=1.75*k; rx-=.30*k; q.z-=.35*k; }
    if(t>=B.v1.t0&&t<B.d2.t1||t>=B.v2.t0&&t<B.d3.t1){ if(i!==HOME&&i<3){const s=i===HOME?0:lift; q.z-=.55*s; q.x+=(q.x>=wc.x?.16:-.16)*s; y+=.14*abs(sin(t*PI*2+i))*s; rz+=.08*sin(t*PI*2+i)*s;} }
    if(t>=bang&&t<loop){ const u=t-bang, a=i/5*PI*2+.6; q.x+=sin(a)*9*u; q.z-=2*u; y+=(5+2*rnd(i))*u-3*u*u; rz+=u*7*(i%2?1:-1); rx+=u*5; on=u<1.1; }
    if(t>=loop) on=i<3; if(t>=loop&&i<3){ const f=ei(seg(t,loop+.06+i*.05,loop+.40+i*.05)); q.x=S3[i].x;q.z=S3[i].z; ry=q.x*1.3+q.z*.8; rz=0;rx=0; y=6*(1-f); if(i===HOME){y=lerp(6,2.05+.10*sin(t*PI*2),eo(seg(t,loop+.1,T-.04))); rz=.13*sin(t*PI*2); rx=-.22;} }
    // little squash when a cup lands
    let s=0; for(const x of tN) if(i===HOME) s+=-.14*ring(t-x+.02,24,8); if(i>=3) s+=-.16*ring(t-(B.d3.t0+.21+(i-3)*.12),24,8); if(t>=loop&&i!==HOME) s+=-.10*ring(t-(loop+.40+i*.05),24,9);
    for(const a of [[B.a1,B.k1],[B.a2,B.k2],[B.a3,B.k3]]) if(t>=a[1].t0&&t<a[1].t1&&i<(l3?5:3)) rz+=.05*sin(t*38+i*2)*sin(PI*seg(t,a[1].t0,a[1].t1)); // nervous wobble while kids think
    c.g.visible=on; c.g.position.set(q.x,G0+y,q.z); c.tilt.rotation.set(rx,ry,rz,'ZXY'); c.tilt.scale.set(1-s*.5,1+s,1-s*.5); c.m.map=texs[t>=loop?0:min(2,lvl)];
  });
  // colour change of the cups happens inside a spin-hop
  // ---- duck and what the other cups were hiding ----
  const dp=P[HOME], dv=t>=B.v3.t0-.02&&t<bang+.8; duck.g.visible=dv; if(dv){const u=t-B.v3.t0, g=spring(u-.04,14,5.5), q=lip, tq=t>=B.v3.t0&&t<B.v3.t1+.05?abs(sin((t-B.v3.t0)*PI/(B.v3.t1-B.v3.t0)*2)):0, f=max(0,t-bang); duck.g.scale.setScalar(lerp(.8,1.22,g)); duck.g.position.set(dp.x+f*5,G0+.12*bt+f*7-f*f*8,dp.z+.35*g-f*2); duck.g.rotation.set(f*6,.18*sin(t*4),0); duck.up.rotation.x=-.45*tq; duck.dn.rotation.x=.5*tq; duck.wl.rotation.z=-.9*tq-.1; duck.wr.rotation.z=.9*tq+.1; duck.h.rotation.set(-.12*tq,0,.14*sin(t*5)); if(t>=B.n4.t0) duck.h.rotation.x-=.45*ease(seg(t,B.boo.t0-.2,B.boo.t0)); }
  const oth=[0,2,3,4]; foods.forEach((g,i)=>{const q=P[oth[i]], u=t-B.n4.t0-.06*oth[i], f=max(0,t-bang); g.visible=u>0&&f<.8; if(!g.visible)return; g.position.set(q.x-f*6*(i%2?1:-1),G0+.72+.10*bt+f*7-f*f*8,q.z+.2); g.scale.setScalar([.70,.78,.62,.80][i]*max(.01,spring(u,15,6))); g.rotation.set(.15+f*5,t*2+i,0);});
  // ---- numbers over the cups ----
  digits.forEach((g,i)=>{ g.visible=false; for(const [a,v,n,e] of [[B.a1,B.v1,2,B.n2.t0],[B.a2,B.v2,0,B.n3.t0]]){ const t0=a.t0+(a.t1-a.t0)*[0,.30,.62][i], t1=i===n?v.t0+.10:v.t0-.02; if(t<t0||t>t1+.2) continue; const k=spring(t-t0,17,6.5)*(1-ei(seg(t,t1,t1+.2))); g.visible=true; const q=S3[i], m=g.userData.L[0]; m.position.set(0,0,0); g.position.set(q.x*1.02,G0+2.38+.10*sin(t*PI*4-i),q.z+.1); g.rotation.set(-.25,.35*sin(t*3+i),0); g.scale.setScalar(max(.001,k)*g.userData.f*(t>=v.t0?1.5:1)); } });
  // ---- backdrop, table, lights ----
  const FL=[[B.n2.t0,0,1],[B.n3.t0,1,2],[B.boo.t0-.3,2,3],[loop,3,0]]; let ca=0,cb=0,fl=2; for(const [x,a,b] of FL) if(t>=x){ca=a;cb=b;fl=2*eo(seg(t,x,x+.5));}
  const u=bg.material.uniforms; u.a1.value.set(BG[ca][0]);u.a2.value.set(BG[ca][1]);u.b1.value.set(BG[cb][0]);u.b2.value.set(BG[cb][1]);u.r.value=fl;u.t.value=t;u.w0.value=w0;u.spot.value=ease(seg(t,B.n3.t0,B.n3.t0+.5))*(1-ease(seg(t,B.boo.t0-.3,B.boo.t0)));
  const TC=['#ffffff','#fff2d8','#c9b8ff','#ffffff'], SC=['#ff3f8e','#7a2bff','#ff2d8a','#7a2bff']; const mk=seg(fl,.1,.6); table.userData.top.material.color.set(TC[ca]).lerp(col.set(TC[cb]),mk); table.userData.side.material.color.set(SC[ca]).lerp(col.set(SC[cb]),mk);
  for(let i=0;i<44;i++){const on=((i-floor(t*6))%4+4)%4===0; bulbs.setColorAt(i,col.set(on?'#fff7c0':'#ff9d1e'));} bulbs.instanceColor.needsUpdate=true;
  // ---- star bursts and dust puffs ----
  const BU=[[B.v1.t0,.6],[B.v2.t0,.6],[bang,1]].filter(q=>t>=q[0]&&t<q[0]+1.35).at(-1); conf.visible=!!BU; if(BU){const q=t-BU[0], w=BU[1]===1?{x:0,z:1.2}:cupAt(HOME,BU[0]); for(let i=0;i<130;i++){const a=rnd(i)*PI*2, v=1.2+4.2*rnd(i+400), up=3+7*rnd(i+200), d=1-exp(-q*2.4), far=v*d*.62+.5*d; let zz=w.z+sin(a)*far*1.2-.8*d; o.position.set(w.x+cos(a)*far,G0+.6+up*d*.66-.95*q*q*(.5+rnd(i+3)),zz); o.rotation.set(q*6*rnd(i+1)+i,q*5*rnd(i+2),i); o.scale.setScalar((.05+.06*rnd(i+30))*(i/130<BU[1]?1:0)*cl(q*12)*(1-ease(seg(q,.8,1.35)))+1e-4); o.updateMatrix(); conf.setMatrixAt(i,o.matrix);} conf.instanceMatrix.needsUpdate=true;}
  const DU=[...tN.map(x=>[x-.02,cupAt(HOME,x)]),[B.d3.t0+.21,S5[3]],[bang,V(0,1.35)]].filter(q=>t>=q[0]&&t<q[0]+.45).at(-1); dust.visible=!!DU; if(DU){const q=(t-DU[0])/.45; for(let i=0;i<40;i++){const a=i/40*PI*2+rnd(i), r=.75+1.0*eo(q)*(.6+.6*rnd(i+5)); o.position.set(DU[1].x+cos(a)*r,G0+.08+.30*eo(q)*rnd(i+9),DU[1].z+sin(a)*r); o.rotation.set(0,0,0); o.scale.setScalar((.07+.10*rnd(i+2))*(1-ei(q))+1e-4); o.updateMatrix(); dust.setMatrixAt(i,o.matrix);} dust.instanceMatrix.needsUpdate=true;}
  // ---- level signs ----
  [[B.s1.t0-.05,B.a1.t0-.22],[B.s2.t0-.05,B.a2.t0-.2],[B.s3.t0-.05,B.a3.t0-.2]].forEach(([a,b],i)=>{showWord(lv[i],t,a,b); lv[i].position.set(i===2?.03*sin(t*60):0,2.62,-13); lv[i].rotation.set(.12,0,0);});
  // ---- camera: gets wilder with every level ----
  const s2=sin(PI*seg(t,B.s2.t0,B.s2.t1)), s3=sin(PI*seg(t,B.s3.t0,B.s3.t1)); orbit=.16*s2*sin((t-B.s2.t0)*3.2)+.42*s3*sin((t-B.s3.t0)*3.0); roll=.03*s2*sin(t*4)+.06*s3*sin(t*3.4); push+=.5*sin(PI*seg(t,B.s1.t0,B.s1.t1)); const th=max(sin(PI*seg(t,B.k1.t0,B.k1.t1+.05)),sin(PI*seg(t,B.k2.t0,B.k2.t1+.05)),sin(PI*seg(t,B.k3.t0,B.k3.t1+.05))); push+=.8*th; push+=1.0*ease(seg(t,B.v3.t0,B.v3.t0+.3))*(1-ease(seg(t,B.n4.t0-.1,B.n4.t0+.2)));
  const st0=(t<loop?1-ease(seg(t,B.d1.t0,B.d1.t1)):ease(seg(t,loop+.1,T-.03))); push+=1.1*st0;
  const D=14.6-push, pit=.40+.10*s3, ly=.55+.1*st0; cam.position.set(D*sin(orbit)*cos(pit)+shake*sin(t*91)+.06*sin(t*w0),ly+D*sin(pit)+shake*cos(t*77),.35+D*cos(orbit)*cos(pit)); cam.lookAt(shake*.5*sin(t*83),ly,.35); cam.rotation.z+=roll; cam.updateProjectionMatrix();
  R.render(scene,cam); text(t,loop,bang);
};
function text(t,loop,bang){
  const b=id=>EP.beats.find(b=>b.id===id).cap, H=id=>B[id].t0-.04; let g='';
  g+=cap(b('hook'),t,-1,B.d1.t1-.05)+cap(b('hook'),t,loop+.02,T+1,290,122,.05);
  for(const i of [1,2]) g+=cap(b('a'+i),t,H('a'+i),B['v'+i].t0,300,150,.24)+cap(b('h'+i),t,H('h'+i),H('n'+(i+1)),280)+cap(b('n'+(i+1)),t,H('n'+(i+1)),B['d'+(i+1)].t1,290);
  g+=cap(b('a3'),t,H('a3'),B.v3.t0,290,140)+cap(b('v3'),t,H('v3'),H('n4'),270,150)+cap(b('n4'),t,H('n4'),B.boo.t0-.28,270,130)+cap(b('ask'),t,H('ask'),loop,270,110);
  g+=stamp(t,B.no.t0,B.fall.t0+.3,1290);
  for(const k of ['k1','k2','k3']){const q=B[k]; if(t>=q.t0-.1&&t<q.t1){const u=seg(t,q.t0,q.t1), s=spring(t-q.t0+.1,18,7), y=k==='k3'?600:470, a=PI*2*(1-u), r=62; g+=`<g transform="translate(540,${y}) scale(${s*(1+.06*abs(sin(t*PI*4)))})"><circle r="84" fill="#1b1140"/><circle r="70" fill="#fff"/><path d="M0 0 L0 ${-r} A${r} ${r} 0 ${a>PI?1:0} 0 ${-r*sin(a)} ${-r*cos(a)}Z" fill="${u>.6?'#ff2350':'#19c26b'}"/></g>`;}}
  const f=t-bang; if(f>=0&&f<.25) g+=`<rect width="1080" height="1920" fill="#fff" opacity="${.5*(1-f/.25)}"/>`;
  document.getElementById('s').innerHTML=g;
}
window.setData=async(ep,tm)=>{EP=ep;TM=tm; const font=await loadFont(); build(font); timeline(); scene.add(cam); lv.forEach(g=>cam.add(g)); window.ready=true;};
window.loaded=true;
