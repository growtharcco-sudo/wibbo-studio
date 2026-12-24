// "Wibbo Band": six curtains, six players. Each opens on its own bar and adds one loop. Patterns come from the episode file, so picture and sound always match.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,makeWord,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {phys} from './things.js';
const FPS=30, G0=-3.05, CW=2.08, CH=1.62, Y0=-1.62, ST=.125; // floor, cubby width and height, bottom of the cabinet, one sixteenth
let R,scene,cam,bg,key,EP,TM,B,T,W,pl=[],btn,conf,smoke,cab,bulbs,o=new THREE.Object3D(),c=new THREE.Color(),c2=new THREE.Color();
const M=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m); q.position.set(x,y,z); q.castShadow=true; q.receiveShadow=true; p.add(q); return q;};
const canvas=(w,h,f)=>{const k=document.createElement('canvas'); k.width=w;k.height=h; f(k.getContext('2d')); const t=new THREE.CanvasTexture(k); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;};
function rbox(w,h,d,r=.08){const s=new THREE.Shape(),x=w/2-r,y=h/2-r; s.absarc(x,y,r,0,PI/2); s.absarc(-x,y,r,PI/2,PI); s.absarc(-x,-y,r,PI,PI*1.5); s.absarc(x,-y,r,PI*1.5,PI*2); const b=.04,g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:8}); g.translate(0,0,-(d-2*b)/2); return g;}
const pos=i=>[(i%2?1:-1)*CW/2, Y0+(2-floor(i/2))*CH]; // top row first
function build(font){
  ({R,scene,cam,bg,key}=stage()); key.position.set(-3,7,11); const gold=phys('#ffc21f',{metalness:.25,envMapIntensity:1.1});
  const fl=new THREE.Mesh(new THREE.CircleGeometry(9,80),phys('#7a4bff',{roughness:.3})); fl.rotation.x=-PI/2; fl.position.set(0,G0,0); fl.receiveShadow=true; scene.add(fl);
  // the stage cabinet
  cab=new THREE.Group(); scene.add(cab); const wood=phys('#ff4f8f',{roughness:.3}); const H=CH*3, WW=CW*2;
  for(const x of [-WW/2-.09,0,WW/2+.09]) M(cab,rbox(.18,H+.2,1.7),x===0?wood:gold,x,Y0+H/2,0); for(let r=0;r<=3;r++) M(cab,rbox(WW+.36,.16,1.7),r===0||r===3?gold:wood,0,Y0+r*CH,0); M(cab,rbox(WW+.7,.5,2.0,.1),wood,0,Y0-.30,0); for(const x of [-1.7,1.7]) M(cab,new THREE.CylinderGeometry(.22,.16,Y0-.5-G0,24),gold,x,(Y0-.5+G0)/2,0);
  bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,18,12),new THREE.MeshBasicMaterial({toneMapped:false}),40); let n=0; const PB=[]; for(let i=0;i<14;i++){PB.push([-WW/2-.09,Y0+H*(i+.5)/14]);PB.push([WW/2+.09,Y0+H*(i+.5)/14]);} for(let i=0;i<12;i++) PB.push([-WW/2+WW*(i+.5)/12,Y0+H+.0]); PB.forEach(([x,y])=>{o.position.set(x,y,.87); o.updateMatrix(); bulbs.setMatrixAt(n,o.matrix); bulbs.setColorAt(n++,c);}); bulbs.frustumCulled=false; cab.add(bulbs);
  const curtainT=canvas(256,64,x=>{const g=x.createLinearGradient(0,0,256,0); for(let i=0;i<=8;i++){g.addColorStop(i/8,i%2?'#ff3355':'#a30d2c');} x.fillStyle=g; x.fillRect(0,0,256,64);});
  EP.band.forEach((b,i)=>{ const [x,y]=pos(i), g=new THREE.Group(); g.position.set(x,y,0); cab.add(g); const back=M(g,new THREE.PlaneGeometry(CW-.12,CH-.1),new THREE.MeshStandardMaterial({color:b.col,roughness:.6,emissive:b.col,emissiveIntensity:.25}),0,CH/2,-.78); back.castShadow=false;
    // burst rays painted behind each player
    const ray=new THREE.Mesh(new THREE.PlaneGeometry(CW-.12,CH-.1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t;void main(){float a=atan(v.x*1.25,v.y);gl_FragColor=vec4(1.,1.,1.,.26*smoothstep(-.08,.08,sin(a*9.+t*1.5)));}'})); ray.position.set(0,CH/2,-.77); g.add(ray);
    const L=[],cg=new THREE.PlaneGeometry(1,1,40,1); for(const s of [-1,1]){const q=M(g,cg.clone(),new THREE.MeshPhysicalMaterial({map:curtainT,roughness:.55,side:THREE.DoubleSide,sheen:1,sheenColor:new THREE.Color('#ff8aa0')}),0,CH/2,.80); L.push([q,s]);} const val=M(g,rbox(CW-.12,.22,.12,.05),phys('#ffb21f'),0,CH-.18,.86);
    const qm=makeWord(g,font,'?','#ffe14d','#8a0f2c',9,.75); qm.visible=true; qm.position.set(0,CH/2-.05,.95); qm.scale.setScalar(.75); qm.userData.L[0].position.x=0;
    let ch; if(b.skin==='duck'){ const d=makeDuck(g); d.g.visible=true; const gl=new THREE.Group(); for(const s of [-1,1]){const q=M(gl,new THREE.SphereGeometry(.13,28,18),phys('#15101f',{roughness:.05}),s*.17,0,0); q.scale.set(1.05,.85,.4);} M(gl,new THREE.BoxGeometry(.14,.035,.04),phys('#15101f'),0,.02,.02); gl.position.set(0,.09,.36); d.h.add(gl); ch={duck:d,gl}; }
    else { const w=makeWibbo(); g.add(w.group); ch={w}; }
    // instruments
    const pr=new THREE.Group(); g.add(pr); if(i===0){ const dr=M(pr,new THREE.CylinderGeometry(.34,.30,.34,36),phys('#ffffff'),0,.25,.50); for(const yy of [.42,.08]){const t=M(pr,new THREE.TorusGeometry(.34-(yy<.2?.03:0),.04,12,40),gold,0,yy,.50); t.rotation.x=PI/2;} }
    if(i===3) [-.62,-.31,0,.31,.62].forEach((bx,j)=>{const bl=new THREE.Group(); const ge=new THREE.LatheGeometry([[0,.20],[.07,.19],[.10,.10],[.115,.02],[.155,-.05]].map(q=>new THREE.Vector2(...q)),28); M(bl,ge,phys(['#ff4f6d','#ffb21f','#ffe14d','#2fa8ff','#a45bff'][j],{metalness:.2,side:THREE.DoubleSide})); M(bl,new THREE.SphereGeometry(.035,12,10),gold,0,-.07,0); bl.position.set(bx,.12,.62); pr.add(bl);});
    if(i===4){ M(pr,new THREE.CylinderGeometry(.03,.03,.62,12),phys('#d8d8e6',{metalness:.5}),0,.31,.66); M(pr,new THREE.SphereGeometry(.11,24,18),phys('#2a2140',{roughness:.5}),0,.66,.66); }
    if(i===2){ for(const s of [-1,1]){const sp=M(pr,rbox(.36,.62,.3,.05),phys('#2a2160'),s*.80,.39,-.30); for(const [yy,r] of [[.50,.10],[.28,.14]]){const k=M(pr,new THREE.CylinderGeometry(r,r,.05,28),phys('#ffe14d'),s*.80,yy,-.13); k.rotation.x=PI/2; k.userData.cone=1;}} }
    pl.push({b,i,g,back,ray,L,val,qm,ch,pr,x,y});
  });
  // the forbidden button
  btn=new THREE.Group(); btn.position.set(1.22,G0,2.25); M(btn,new THREE.CylinderGeometry(.62,.72,.62,44),phys('#2a2160'),0,.31,0); const rr=M(btn,new THREE.TorusGeometry(.56,.07,14,48),gold,0,.63,0); rr.rotation.x=PI/2; const cp=new THREE.Group(); btn.add(cp); const dm=M(cp,new THREE.SphereGeometry(.48,44,24,0,PI*2,0,PI/2),phys('#ff1f3d',{emissive:'#ff1f3d',emissiveIntensity:.25}),0,.64,0); dm.scale.y=.75; btn.userData={cp,dm}; const sgT=canvas(512,256,x=>{x.fillStyle='#ffe14d';x.beginPath();x.roundRect(0,0,512,256,50);x.fill();x.fillStyle='#1b1140';x.font='92px Titan';x.textAlign='center';x.fillText("DON'T",256,108);x.fillText('PRESS!',256,206);}); const sg=M(btn,new THREE.PlaneGeometry(.98,.49),new THREE.MeshStandardMaterial({map:sgT,transparent:true,roughness:.6}),0,.32,.76); sg.rotation.x=-.12; sg.castShadow=false; scene.add(btn);
  W=makeWibbo(); scene.add(W.group);
  const s5=new THREE.Shape(); for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.62:1.35; i?s5.lineTo(cos(a)*r,sin(a)*r):s5.moveTo(cos(a)*r,sin(a)*r);} conf=new THREE.InstancedMesh(new THREE.ExtrudeGeometry(s5,{depth:.3,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:2}),phys('#fff'),130); conf.frustumCulled=false; for(let i=0;i<130;i++) conf.setColorAt(i,c.setHSL(rnd(i),.95,.6)); scene.add(conf);
  smoke=new THREE.InstancedMesh(new THREE.SphereGeometry(1,18,14),new THREE.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#fff',emissiveIntensity:.18}),70); smoke.frustumCulled=false; scene.add(smoke);
}
// every hit of player i as [time, step index]; in turbo the loop runs twice as fast
let HITS=[]; function timeline(){ B=TM.beats;T=TM.total; HITS=EP.band.map(b=>{const h=[]; for(let t0=b.bar*2;t0<EP.hush-.01;t0+=2) b.steps.forEach((s,j)=>h.push([t0+s*ST,j])); for(let t0=EP.press;t0<EP.crash-.01;t0+=1) b.steps.forEach((s,j)=>h.push([t0+s*ST/2,j])); return h;}); }
const last=(i,t)=>HITS[i].findLast(h=>t>=h[0])||[-9,0];
window.render=function(t){
  const lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, bt=abs(sin(t*PI*2)), turbo=ease(seg(t,EP.press,EP.press+.12))*(1-ease(seg(t,EP.crash-.02,EP.crash+.10))), tb=t>=EP.press&&t<EP.crash, party=ease(seg(t,EP.all,EP.all+.2))*(1-ease(seg(t,EP.hush-.05,EP.hush+.1))), hush=t>=EP.hush&&t<EP.press, off=t>=EP.crash, cr=t-EP.crash; let shake=0;
  if(turbo>0) shake=max(shake,.05*turbo); if(cr>=0) shake=max(shake,.28*exp(-cr*6)); const pz=t-EP.press; if(pz>=0) shake=max(shake,.16*exp(-pz*7));
  // ---- players ----
  pl.forEach(q=>{ const {b,i}=q, on=b.bar*2, open=t<on-.02?0:off?1-eo(seg(cr,.10+i*.05,.42+i*.05)):spring(t-on+.06,13,6.5), live=t>=on-.05&&cr<.5, [h0,hi]=last(i,t), v=t-h0, hit=exp(-v*(tb?16:9))*(v<2&&!hush&&!off?1:0), nb=t-on;
    const op=cl(open,0,1.08); q.L.forEach(([m,s])=>{const w=lerp((CW-.12)/2,.15,cl(open)), wob=1+.05*sin(t*9+i)*(1-cl(open)); m.scale.set(w*1.0,(CH-.12),1); m.position.x=s*((CW-.12)/2-w/2); const p=m.geometry.attributes.position; for(let k=0;k<p.count;k++) p.setZ(k,.07*sin((p.getX(k)+.5)*PI*8)+0); p.needsUpdate=true; m.rotation.y=.0;});
    q.qm.visible=op<.45; q.qm.scale.setScalar(.75*(1-seg(op,.1,.45))*(1+.07*sin(t*PI*2+i*1.1))); q.qm.rotation.z=.12*sin(t*PI*2+i); const near=t>on-.45&&t<on; if(near) q.qm.rotation.z=.3*sin(t*40);
    q.back.material.emissiveIntensity=.22+.14*hit; q.ray.material.uniforms.t.value=t*(i%2?1:-1); q.ch.w&&(q.ch.w.group.visible=op>.02); q.pr.visible=op>.02; q.g.position.set(q.x+(tb?.04*sin(t*50+i*2):0),q.y,0);
    const drop=seg(nb,0,.35), slp=hush?1:0;
    if(q.ch.w){ const S=.46, p={t,a:b.skin,b:b.skin,wipe:9,open:.08+.70*hit,wide:.42,curve:.20,lidU:.04,lidL:.18*(1-hit),brow:-.12,browY:.03+.09*hit,lx:0,ly:0,pup:.56,aL:.7,aR:.7,ant:.35*sin(t*PI*2+i),sx:1,sy:1,S,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1+.10*hit}; let y=.10*bt;
      const sq=hit*(hi%2?1:-1); p.sy=1+.16*hit*(i===2?-1:1); p.sx=1-.09*hit*(i===2?-1.4:1);
      if(i===0){p.aL=1.9-1.6*(hi%2?hit:0)-.5;p.aR=1.9-1.6*(hi%2?0:hit)-.5;p.rx=.16*hit;p.wide=.46;} if(i===1){p.aL=p.aR=1.75-.35*hit; y=.16*hit; p.sx*=1; p.wide=.5;p.curve=.25;} if(i===2){p.wide=.30;p.curve=0;p.rz=.13*sin(t*PI*2);p.aL=p.aR=.3;p.browY=-.03;p.brow=.18;p.open=.06+.62*hit;} if(i===3){p.rz=.24*sin(t*PI*2);p.aL=1.2+.9*(hi%2?hit:0);p.aR=1.2+.9*(hi%2?0:hit);p.wide=.36;y=.18*hit;} if(i===4){p.wide=.34;p.curve=.02;p.lidU=.35+.3*hit;p.rx=-.16*hit;p.aL=p.aR=1.0+.9*hit;p.open=.10+.85*exp(-v*(tb?9:4.5))*(v<2&&!hush&&!off?1:0);p.rz=.10*sin(t*PI);}
      if(nb<.6&&nb>-.05){ y+=.45*sin(PI*seg(nb,0,.36)); p.aL=p.aR=2.3; p.open=.6*(1-seg(nb,.35,.6)); }
      if(party>0){ y+=.16*bt*party; p.rz+=.12*sin(t*PI*2+i*PI)*party; }
      if(hush){ const lk=ease(seg(t,EP.hush,EP.hush+.25)); p.open=.14;p.wide=.26;p.curve=-.02;p.pup=lerp(.56,.42,lk);p.eye=1.10;p.lidL=0;p.lidU=.02;p.brow=-.36;p.browY=.10;p.lx=(i%2?-.06:.20)*lk;p.ly=-.30*lk;p.aL=p.aR=.35;y=0;p.rz=0;p.sx=p.sy=1; if(i===4)p.rx=0; }
      if(tb){ const w=t*PI*4+i; p.eye=1.2;p.pup=.36+.08*sin(t*30+i);p.lidL=p.lidU=0; p.sy*=1+.12*sin(w*2);p.sx*=1-.10*sin(w*2); p.rz+=.30*sin(w); p.aL=1.6+1.0*sin(w*2);p.aR=1.6-1.0*sin(w*2); y+=.13*abs(sin(w)); if(i===3||i===1) p.ry=PI*2*((t-EP.press)*1.0%1); p.j=.05; }
      if(cr>=0){ p.open=.2;p.wide=.24;p.curve=-.1;p.lidU=.55;p.pup=.4;p.rz=.35*(i%2?1:-1)*eo(seg(cr,0,.2));p.aL=p.aR=.1;y=0; }
      p.x=0;p.y=.08+1.30*S*(.65+.35*p.sy)+y*.6; p.sz=p.sx; q.ch.w.pose(p); q.ch.w.group.position.z=-.08; }
    else { const d=q.ch.duck; d.g.visible=op>.02; let y=.08+.14*hit+(nb<.6&&nb>-.05?.35*sin(PI*seg(nb,0,.36)):0)+.10*bt*party; const w=t*PI*4; d.g.scale.set(.80*(1+.06*hit),.80*(1-.10*hit+(tb?.12*sin(w*2):0)),.80); d.g.position.set(0,y,-.05); d.g.rotation.set(0,tb?PI*2*((t-EP.press)*1%1):.15*sin(t*PI),tb?.25*sin(w):0); d.up.rotation.x=-.5*hit; d.dn.rotation.x=.6*hit; d.wl.rotation.z=-.15-1.0*hit-.7*bt*max(party,turbo); d.wr.rotation.z=.15+1.0*hit+.7*bt*max(party,turbo); d.h.rotation.set(.10*sin(t*PI*4)*(1-(hush?1:0)),hush?-.3:0,.12*sin(t*PI*2)*(hush?0:1)); q.ch.gl.position.y=.09+(nb<1.0&&nb>0?.8*(1-eo(seg(nb,.35,.75))):0)+(hush?-.10*ease(seg(t,EP.hush,EP.hush+.2)):0); if(cr>=0){d.g.rotation.z=.4*eo(seg(cr,0,.2));q.ch.gl.rotation.z=.5;} else q.ch.gl.rotation.z=0; }
    if(i===3) q.pr.children.forEach((bl,j)=>{const act=hi%5===j; bl.rotation.z=act?.55*sin(v*26)*exp(-v*5)*(hit>0?1:0):0; bl.position.y=.12+(act?.12*hit:0);}); if(i===0) q.pr.scale.set(1+.07*hit,1-.10*hit,1+.07*hit); if(i===2) q.pr.children.forEach(k=>{if(k.userData.cone) k.scale.setScalar(1+.28*hit);});
  });
  // ---- lights ----
  const ph=floor(t*(tb?6:4)); for(let i=0;i<40;i++){const on=(i+ph)%4===0; bulbs.setColorAt(i,c.set(on?'#fff9d0':'#ff9d1e'));} bulbs.instanceColor.needsUpdate=true; cab.scale.set(1+.012*bt*party+(tb?.02*sin(t*PI*8):0),1-.010*bt*party+(tb?-.02*sin(t*PI*8):0),1); cab.rotation.z=tb?.03*sin(t*PI*4):0; cab.position.y=0;
  // ---- Wibbo the conductor, and the button he should not touch ----
  const pr=t>=EP.press-.02&&t<EP.crash+.9?1-ease(seg(cr,.5,.9)):0; btn.userData.cp.position.y=-.26*(cl((t-EP.press+.02)*20))*pr; btn.userData.dm.material.emissiveIntensity=.22+.16*sin(t*PI*2)*(hush||t<2?1:.6); btn.scale.setScalar(1+.05*bt*(hush?1:0));
  const p={t,a:'teal',b:'teal',wipe:9,open:.22,wide:.48,curve:.22,lidU:.04,lidL:.1,brow:-.12,browY:.04,lx:0,ly:.10,pup:.56,aL:1.2,aR:1.2,ant:.2*sin(t*PI*4),sx:1,sy:1,S:.62,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1}; let x=-.55,y=.18*bt,z=2.35;
  for(const m of [.9,5.2,9.3,13.0,16.6,25.4]) if(t>m&&t<m+.15) p.lidU=max(p.lidU,sin(PI*seg(t,m,m+.15)));
  if(t<EP.hush||t>25.2){ const sw=sin(t*PI*2); p.aL=1.5+.95*sw;p.aR=1.5-.95*sw;p.rz=-.12*sw; const nx=EP.band.find(b=>t>b.bar*2-.5&&t<b.bar*2+.35); if(nx){const k=EP.band.indexOf(nx); const s=k%2?1:-1; p.ry=.45*s;p.lx=.18*s;p.ly=.30;p[s>0?'aR':'aL']=2.7;p.rz=-.14*s;p.open=.5;} else {p.lx=.10*sin(t*2.0); if((t>6.9&&t<7.4)||(t>10.7&&t<11.3)||(t>16.9&&t<17.7)){p.lx=.30;p.ly=-.08;p.lidL=.35;p.ry=.3;p.open=.1;}} if(party>0){y=.42*bt;p.open=.55;p.aL=p.aR=2.3+.4*sin(t*PI*8);p.ry=.5*sin(t*PI);} }
  if(hush){ const u=t-EP.hush, k=ease(seg(u,.55,1.35)); y=.10*abs(sin(t*9))*(k>0&&k<1?1:0); x=lerp(-.55,-.10,k); p.ry=lerp(0,.75,ease(seg(u,.1,.4))); p.lx=.28;p.ly=-.12; const a=p.lidL=.45; p.lidU=.25;p.open=.10;p.wide=.42;p.curve=.26;p.brow=.22; p.aL=.4; p.aR=lerp(.5,2.2,ease(seg(u,1.2,1.7))); p.rz=lerp(0,.16,seg(u,1.5,1.85)); if(t>=B.ooh.t0&&t<B.ooh.t1){p.open=max(.12,lip*.6);y=.05*abs(sin(t*34));} const d=ei(seg(u,1.82,2.0)); p.aR=lerp(p.aR,1.05,d); p.rz=lerp(p.rz,-.30,d); x+=.22*d; }
  if(tb){ const e=t-EP.press; if(e<.45){p.ry=.6;p.aR=1.05;p.rz=-.30+.2*seg(e,.2,.45);x=.12;p.open=.6;y=0;p.lx=.2;p.ly=.1;} else {const w=t*PI*4; x=lerp(.12,-.55,ease(seg(e,.45,.8))); p.eye=1.2;p.pup=.40;p.lidL=0;p.lidU=0;p.open=.65+.2*sin(t*25);p.wide=.55;p.aL=1.7+1.0*sin(w*2);p.aR=1.7-1.0*sin(w*2);p.rz=.26*sin(w);p.sy=1+.10*sin(w*2);p.sx=1-.08*sin(w*2);y=.35*abs(sin(w));p.ry=e>2?PI*2*ease(seg((e-2)%1,0,1)):0;p.j=.04;} }
  if(cr>=0&&t<=25.2){ p.ry=0;p.lx=.22*sin(cr*13)*(1-seg(cr,.5,.8));p.ly=.2*cos(cr*13)*(1-seg(cr,.5,.8));y=0;p.sy=1-.22*ring(cr,16,4);p.sx=1+.14*ring(cr,16,4);p.aL=p.aR=lerp(.4,1.7,ease(seg(t,B.oops.t0-.1,B.oops.t0+.1)));p.open=max(.12,lip*.6);p.wide=.34;p.curve=lerp(-.05,.18,seg(cr,.5,.8));p.brow=-.4;p.browY=.10;p.rz=.08*sin(cr*9)*exp(-cr*2);p.lidU=.05; }
  p.x=x;p.y=G0+1.30*p.S*(.6+.4*p.sy)+y*.8; p.sz=p.sx; p.kick=.4*bt; W.pose(p); W.group.position.z=z;
  // ---- stars and smoke ----
  const BU=[...EP.band.map((b,i)=>[b.bar*2,pos(i)[0],pos(i)[1]+CH/2,.8,.42]),[EP.all,0,1,2,1],[EP.all+2,0,1,2,1],[EP.press,1.2,-2,1.4,.7]].filter(q=>t>=q[0]&&t<q[0]+q[3]).at(-1); conf.visible=!!BU; if(BU){const v=(t-BU[0]), big=BU[4]; for(let i=0;i<130;i++){const a=rnd(i)*PI*2,e=1-exp(-v*4),r=((big<.5?1.7:.2)+(.8+3.6*rnd(i+3))*e)*big*(big<.5?1.25:1); o.position.set(BU[1]+cos(a)*r,BU[2]+sin(a)*r-1.4*v*v,1.3+2.2*rnd(i+6)*e*big); o.rotation.set(v*6+i,v*5,i); o.scale.setScalar((.05+.07*rnd(i+8))*(i/130<(big<.5?.32:big+.1)?1:0)*cl(v*20)*(1-ei(v/BU[3]))+1e-4); o.updateMatrix(); conf.setMatrixAt(i,o.matrix);} conf.instanceMatrix.needsUpdate=true;}
  smoke.visible=cr>=0&&cr<1.2; if(smoke.visible) {for(let i=0;i<70;i++){const v=cr-rnd(i+2)*.15; if(v<0){o.scale.setScalar(1e-4);} else {const a=rnd(i)*PI*2,r=(.5+2.6*rnd(i+4))*eo(v*1.8); o.position.set(cos(a)*r*.9,.9+sin(a)*r*1.1+.8*v,1.4+1.0*rnd(i+5)); o.scale.setScalar((.18+.42*rnd(i+6))*cl(v*12)*(1-ei(seg(v,.25,1.0)))+1e-4);} o.rotation.set(0,0,0); o.updateMatrix(); smoke.setMatrixAt(i,o.matrix);} smoke.instanceMatrix.needsUpdate=true;}
  // ---- camera and backdrop ----
  const act=EP.band.findIndex(b=>t>=b.bar*2-.35&&t<b.bar*2+1.15), hs=ease(seg(t,EP.hush+.1,EP.hush+.7))*(1-ease(seg(t,EP.press,EP.press+.25))); let fx=0,fy=0,zm=0; EP.band.forEach((b,i)=>{const k=ease(seg(t,b.bar*2-.40,b.bar*2+.05))*(1-ease(seg(t,b.bar*2+.95,b.bar*2+1.5))); const [X,Y]=pos(i); fx+=X*.26*k; fy+=(Y+CH/2-.55)*.20*k; zm+=1.5*k;}); fx+=.35*hs; fy-=1.35*hs; zm+=4.0*hs;
  const D=15.2-zm+.5*turbo-.15*bt*party, yaw=.10*sin(2*PI*t/T*2)+.16*sin(t*PI)*turbo, pit=.03; cam.position.set(fx+D*sin(yaw)+shake*sin(t*91),.30+fy+D*sin(pit)+shake*cos(t*77),D*cos(yaw)); cam.lookAt(fx,.30+fy,0); cam.rotation.z+=.05*sin(t*PI*2)*turbo+.012*sin(t*PI*2)*party; cam.updateProjectionMatrix();
  const BG=[['#2b1390','#3a1cae'],['#0f8fd6','#27a9ee'],['#e8330f','#ff5a24']], FL=[[EP.all,0,1],[EP.hush,1,0],[EP.press,0,2],[EP.crash,2,0]]; let ca=0,cb=0,flv=2; for(const [m,q,r] of FL) if(t>=m){ca=q;cb=r;flv=2*eo(seg(t,m,m+.45));} const u=bg.material.uniforms; u.a1.value.set(BG[ca][0]);u.a2.value.set(BG[ca][1]);u.b1.value.set(BG[cb][0]);u.b2.value.set(BG[cb][1]);u.r.value=flv;u.t.value=t;u.w0.value=2*PI*3/T;u.spot.value=.8*(1-turbo);
  R.render(scene,cam); text(t,tb,cr,hush);
};
const V=new THREE.Vector3();
function text(t,tb,cr,hush){
  const b=id=>EP.beats.find(b=>b.id===id).cap; let g='';
  // sound words jump out of whoever is playing
  if(!hush&&cr<0) HITS.forEach((H,i)=>{const b=EP.band[i]; for(const [h0,j] of H.filter(h=>t>=h[0]&&t<h[0]+(tb?.22:.46))){const v=(t-h0)/(tb?.22:.46), [X,Y]=pos(i); V.set(X+(X>0?.35:-.35)*(j%2?1:.3),Y+CH*.80+.55*v,1.0).project(cam); const x=540+V.x*540,y=960-V.y*960, s=spring(v*.6,22,8)*(1-ei(seg(v,.6,1)))*(i===0||i===5?1:.9), solo=t<b.bar*2+1.9?1.25:.92; g+=`<g transform="translate(${cl(x,150,930)},${y}) rotate(${(rnd(j+i*5)-.5)*26}) scale(${s*solo})"><text font-family="Titan" font-size="84" text-anchor="middle" stroke-linejoin="round" paint-order="stroke" stroke="#1b1140" stroke-width="22" fill="${b.col}">${b.word}${i===0||i===5?'!':''}</text></g>`;} });
  g+=cap(b('hook'),t,-1,1.52,250,165)+cap(b('hook'),t,T-.66,T+1,250,165,.06);
  for(let i=0;i<6;i++){const q=B['b'+i], a=i===5?11.62:q.t0-.03; g+=cap(b('b'+i),t,a,EP.band[i].bar*2+.80,205,165);}
  g+=cap(b('allb'),t,B.allb.t0-.04,EP.all+1.0,205,140)+cap(b('dont'),t,B.dont.t0-.04,EP.press-.04,215,150)+stamp(t,B.no.t0,B.no.t0+1.5,280)+cap(b('oops'),t,B.oops.t0-.04,T-.70,270,200);
  if(t>EP.press+1.8&&t<EP.crash) g+=cap('TOO FAST!',t,EP.press+1.8,EP.crash,240,170);
  document.getElementById('s').innerHTML=g;
}
window.setData=async(ep,tm)=>{EP=ep;TM=tm; const font=await loadFont(); build(font); timeline(); window.ready=true;};
window.loaded=true;
