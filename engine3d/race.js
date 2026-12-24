// "Wibbo Race": four Wibbos roll down a giant marble run. Movement comes from the baked physics in episodes3d/*_race.json; this file only draws it.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,makeWord,showWord,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
const FPS=30, HEX=['#ff2a45','#ffd91a','#3f6bff','#35d13f'], SB=.345, SLOW=15.85, SK=.42, SD=1.2; // slow motion just before the line
const SEC=[['#5a2be0','#6c3df2'],['#ff5fae','#ff7cc0'],['#12b5d8','#2cc8ea'],['#ff8a1f','#ffa03d'],['#5a2be0','#6c3df2'],['#e0338f','#ee4ba2']];
let R,scene,cam,bg,key,EP,TM,B,T,D,GO,FINI,WN,racers=[],host,pegs=[],spins=[],gateL,gateR,words={},conf,smoke,flame,crown,camY=[],rank=[],lights,w0,o=new THREE.Object3D(),c=new THREE.Color();
const raceT=t=>{const u=t-GO; return u<SLOW?max(0,u):u<SLOW+SD?SLOW+(u-SLOW)*SK:u-SD*(1-SK);}, vidT=r=>GO+(r<SLOW?r:r<SLOW+SD*SK?SLOW+(r-SLOW)/SK:r+SD*(1-SK));
const phys=(col,x={})=>new THREE.MeshPhysicalMaterial({color:col,roughness:.24,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.8,...x});
const mesh=(g,m,sh=true)=>{const q=new THREE.Mesh(g,m); q.castShadow=sh; q.receiveShadow=true; scene.add(q); return q;};
const canvas=(w,h,f)=>{const k=document.createElement('canvas'); k.width=w;k.height=h; f(k.getContext('2d')); const t=new THREE.CanvasTexture(k); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t;};
const star5=(x,cx,cy,r)=>{x.beginPath(); for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.48:r; x.lineTo(cx+cos(a)*q,cy+sin(a)*q);} x.closePath(); x.fill();};
function at(rt,i){ const F=D.frames, f=cl(rt*FPS,0,F.length-1.001), k=floor(f), u=f-k, a=F[k][i], b=F[k+1][i]; return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),a:lerp(a[2],b[2],u)}; }
function build(font){
  ({R,scene,cam,bg,key}=stage()); scene.add(key.target); const FIN=D.track.FIN, HW=D.track.HW;
  // coloured back board, one colour per part of the track
  SEC.forEach((s,i)=>{const h=9, top=5-i*h; const tx=canvas(512,1024,x=>{x.fillStyle=s[0];x.fillRect(0,0,512,1024);x.fillStyle=s[1]; for(let k=-2;k<10;k++){x.beginPath();const y=k*128;x.moveTo(0,y);x.lineTo(256,y+128);x.lineTo(512,y);x.lineTo(512,y+64);x.lineTo(256,y+192);x.lineTo(0,y+64);x.fill();} x.fillStyle='rgba(255,255,255,.20)'; for(let k=0;k<7;k++) star5(x,60+390*rnd(i*9+k),70+k*140,20+16*rnd(k+i));}); const m=mesh(new THREE.PlaneGeometry(HW*2+1.2,h),new THREE.MeshPhysicalMaterial({map:tx,roughness:.5,clearcoat:.35,envMapIntensity:.4}),false); m.position.set(0,top-h/2,-.52);});
  const cane=canvas(64,256,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,256);x.fillStyle='#ff2f5a';for(let k=-1;k<5;k++){x.beginPath();x.moveTo(0,k*64);x.lineTo(64,k*64+32);x.lineTo(64,k*64+64);x.lineTo(0,k*64+32);x.fill();}}); cane.repeat.set(2,26);
  for(const s of [-1,1]){const w=mesh(new THREE.CylinderGeometry(.20,.20,58,28,1),phys('#fff',{map:cane})); w.position.set(s*(HW+.16),-23,.12);}
  const goldM=phys('#ffc21f',{metalness:.25,envMapIntensity:1.1});
  const plank=(x1,y1,x2,y2,r,m,dz=.52)=>{const L=Math.hypot(x2-x1,y2-y1), q=mesh(new THREE.CapsuleGeometry(r,L,10,28),m); q.position.set((x1+x2)/2,(y1+y2)/2,0); q.rotation.z=Math.atan2(y2-y1,x2-x1)-PI/2; q.scale.z=dz/r; return q;};
  const RC=['#ffe14d','#ff9d1e','#ffffff','#7dff5a']; let n=0; for(const s of D.track.seg) if(s.k==='ramp'){ plank(s.x1,s.y1,s.x2,s.y2,s.r,phys(RC[n++%4])); }
  D.track.peg.forEach((g,i)=>{const G=new THREE.Group(), bump=g.k==='bump', col=bump?['#ff2f6d','#ffd21a','#19d3c5'][i%3]:['#fff','#ffe14d','#6cf0ff'][i%3], m=phys(col,{emissive:col,emissiveIntensity:.15}); const cy=new THREE.Mesh(new THREE.CylinderGeometry(g.r,g.r,.9,40),m); cy.rotation.x=PI/2; G.add(cy); const cp=new THREE.Mesh(new THREE.SphereGeometry(g.r,36,20),bump?phys('#fff'):m); cp.scale.z=.45; cp.position.z=.45; G.add(cp); if(bump){const rg=new THREE.Mesh(new THREE.TorusGeometry(g.r*.96,.07,14,48),goldM); rg.position.z=.42; G.add(rg);} G.traverse(q=>{q.castShadow=true;}); G.position.set(g.x,g.y,0); scene.add(G); pegs.push({G,m,g,hits:D.events.filter(e=>(e[2]==='peg'||e[2]==='bump')&&e[4]===i).map(e=>e[0])});});
  D.track.spin.forEach((s,i)=>{const G=new THREE.Group(); G.position.set(s.x,s.y,0); for(let k=0;k<s.n;k++){const q=new THREE.Mesh(new THREE.CapsuleGeometry(s.r,s.L*2,10,24),phys(i?['#ff2f6d','#fff'][k]:['#ffe14d','#19d3c5'][k])); q.rotation.z=k*PI/s.n-PI/2; q.scale.z=3.2; q.castShadow=true; G.add(q);} const h=new THREE.Mesh(new THREE.SphereGeometry(.26,32,24),goldM); h.position.z=.40; G.add(h); scene.add(G); spins.push({G,s,ph:D.phase[i]});});
  // gate, finish line, ground
  gateL=plank(-HW,-.56,0,-.56,.12,phys('#ff2f5a'),.5); gateR=plank(0,-.56,HW,-.56,.12,phys('#ff2f5a'),.5);
  const chk=(nx,ny)=>canvas(nx*32,ny*32,x=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.fillStyle=(i+j)%2?'#15101f':'#fff';x.fillRect(i*32,j*32,32,32);}});
  const fl=mesh(new THREE.PlaneGeometry(HW*2,.9),new THREE.MeshPhysicalMaterial({map:chk(12,2.0|0),roughness:.4,clearcoat:.5}),false); fl.position.set(0,FIN,-.50);
  const gr=mesh(new THREE.BoxGeometry(9,1.6,5),phys('#ffe9a8',{roughness:.45})); gr.position.set(0,FIN-2.6+.2-.8,1.6); const ge=mesh(new THREE.BoxGeometry(9.02,.34,.04),new THREE.MeshPhysicalMaterial({map:chk(26,1),roughness:.4})); ge.position.set(0,FIN-2.6+.03,4.11);
  for(let i=0;i<4;i++){const W=makeWibbo(); scene.add(W.group); racers.push(W);} host=makeWibbo(); scene.add(host.group);
  EP.names.forEach((s,i)=>{words[i]=makeWord(scene,font,s,HEX[i],'#fff',i===0?1.8:2.9,1.0);}); words.fin=makeWord(scene,font,'FINISH','#ffffff','#e0338f',3.3); ['3','2','1','GO!'].forEach((s,i)=>words['n'+i]=makeWord(scene,font,s,'#ffe14d','#6a1fd0',3.4,i<3?1.35:1.25));
  const st=new THREE.Shape(); for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.62:1.35; i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r);}
  conf=new THREE.InstancedMesh(new THREE.ExtrudeGeometry(st,{depth:.3,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:2}),phys('#fff'),150); for(let i=0;i<150;i++) conf.setColorAt(i,c.setHSL(rnd(i),.95,.58)); conf.frustumCulled=false; scene.add(conf);
  smoke=new THREE.InstancedMesh(new THREE.SphereGeometry(1,18,14),new THREE.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#fff',emissiveIntensity:.15}),60); smoke.frustumCulled=false; scene.add(smoke);
  flame=new THREE.Group(); [['#ff5a0c',.34,1.5],['#ffd02a',.21,1.05],['#fff7cf',.11,.6]].forEach(([q,r,h],i)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,24),new THREE.MeshBasicMaterial({color:q,toneMapped:false})); m.position.set(0,h/2,i*.30); flame.add(m);}); scene.add(flame);
  crown=new THREE.Group(); const cr=new THREE.Mesh(new THREE.CylinderGeometry(.42,.36,.26,40,1,true),goldM); goldM.side=THREE.DoubleSide; crown.add(cr); for(let i=0;i<6;i++){const a=i/6*PI*2, p=new THREE.Mesh(new THREE.ConeGeometry(.12,.32,20),goldM); p.position.set(sin(a)*.38,.26,cos(a)*.38); crown.add(p); const j=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),phys(HEX[i%4])); j.position.set(sin(a)*.42,.44,cos(a)*.42); crown.add(j);} crown.traverse(q=>q.castShadow=true); scene.add(crown);
}
function timeline(){
  B=TM.beats; T=TM.total; GO=B.go.t0; w0=2*PI*Math.round(T*.13)/T; WN=D.fin.indexOf(min(...D.fin)); FINI=vidT(D.fin[WN]);
  const F=D.frames, n=F.length, tg=F.map(f=>{const y=f.map(p=>p[1]).sort((a,b)=>a-b); return max(D.track.FIN+.75, y[0]*.62+(y[1]+y[2]+y[3])/3*.38-.5);}); // follow the leaders, smoothed both ways
  const G=[]; for(let i=-20;i<=20;i++) G.push(exp(-i*i/130)); const S=G.reduce((a,b)=>a+b); camY=tg.map((_,i)=>G.reduce((a,g,k)=>a+g*tg[cl(i+k-20,0,n-1)],0)/S);
  const rk=F.map((f,i)=>{const o=[0,1,2,3].sort((a,b)=>(D.fin[a]<i/FPS||D.fin[b]<i/FPS)?D.fin[a]-D.fin[b]:f[a][1]-f[b][1]); const r=[]; o.forEach((k,j)=>r[k]=j); return r;}); rank=rk.map((_,i)=>[0,1,2,3].map(k=>{let a=0,m=0; for(let j=-7;j<=7;j++){const q=rk[cl(i+j,0,n-1)][k]; a+=q; m++;} return a/m;}));
}
const base=t=>({t,wipe:9,open:0,wide:.36,curve:.20,lidU:.04,lidL:0,brow:-.12,browY:.04,lx:0,ly:0,pup:.56,aL:.5,aR:.5,ant:.08*sin(t*PI*4),sx:1,sy:1,S:SB,x:0,y:0,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1});
window.render=function(t){
  const loop=T-.75, FIN=D.track.FIN, gnd=FIN-2.4, rt=raceT(t), bt=abs(sin(t*PI*2)), lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0; let shake=0;
  const back=t>=loop, w=ease(seg(t,loop,T-.06)), fi=min(D.frames.length-1,floor(rt*FPS)); let cy=t<GO?camY[0]:camY[fi]; if(!back&&t>FINI) cy=lerp(cy,FIN+.75,ease(seg(t,FINI,FINI+.8))); if(back) cy=lerp(FIN+.75,camY[0],w);
  const atTop=t<GO||(back&&cy>-20), hero=back?0:spring(t-B.win.t0+.12,12,5.2);
  // ---- racers ----
  racers.forEach((W,i)=>{ const p=base(t), q=atTop?{x:(i-1.5)*1.0,y:0,a:0}:at(rt,i); p.a=p.b=EP.racers[i]; let z=0, rot=q.a, px=q.x, py=q.y; W.group.visible=abs(py-cy)<7;
    if(atTop){ const nm=B[EP.names[i].toLowerCase()], me=t>=nm.t0-.05&&t<nm.t0+.55&&!back, h=me?abs(sin((t-nm.t0+.05)/.6*PI)):0; const jit=t<GO&&!back?ease(seg(t,B.cd.t0,GO)):0; py+=.10*abs(sin(t*PI*2+i*.0))*(1-jit)*(t<B.red.t0-.1||t>B.green.t1+.2||back?1:0)+.62*h; z=.7*h; p.S=SB*(1+.30*h); p.aL=p.aR=.6+1.6*max(h,(1-jit)*(.45+.3*sin(t*PI*4+i))); p.open=max(.22,.55*h); p.wide=.48; p.lx=.1*sin(t*2+i); px+=.02*sin(t*70+i*2)*jit; p.ly=-.25*jit; p.pup=.56-.10*jit; p.sy=1-.08*jit;p.sx=1+.05*jit; if(t>=B.cd.t0) p.open=.12; }
    else { const r=rank[fi][i], first=r<.6; let sq=0; for(const e of D.events) if((e[1]===i||(e[2]==='ball'&&e[4]===i))&&rt>=e[0]&&rt<e[0]+.3) sq=max(sq,min(1,e[3]/6)*exp(-(rt-e[0])*12)); p.sy=1-.16*sq;p.sx=1+.10*sq; p.lidU=max(p.lidU,.75*sq); p.open=first?.34:r>2.5?.30:.18; p.wide=first?.5:.34; p.curve=first?.24:r>2.5?-.04:.16; p.aL=p.aR=.75+.5*sin(t*14+i); p.brow=r>2.5?.0:-.12; p.eye=1.06; const rr=((rot+PI)%(2*PI)+2*PI)%(2*PI)-PI; p.lx=-.16*sin(rr); p.ly=-.16*cos(rr); if(q.y<gnd+1.2){p.aL=p.aR=.6;} }
    if(i===WN&&hero>0){ px=lerp(px,0,hero); py=lerp(py,gnd+1.3*.82+.22*bt,hero); z=2.0*hero; const rr=Math.atan2(sin(rot),cos(rot)); rot=rr*(1-cl(hero)); p.S=lerp(SB,.82,hero); p.open=.45; p.wide=.55; p.curve=.24; p.lidL=.35; p.aL=2.2+.4*sin(t*PI*4); p.aR=2.2-.4*sin(t*PI*4); p.rz=.08*sin(t*PI*2); p.lx=p.ly=0; p.ry=PI*2*ease(seg(t,B.win.t0-.05,B.win.t0+.6)); crown.visible=true; crown.position.set(px+.0,py+1.17*.82+.12+2.5*(1-eo(seg(t,B.win.t0+.25,B.win.t0+.6))),z); crown.scale.setScalar(.95); crown.rotation.y=t*1.5; crown.rotation.z=.08*sin(t*PI*2); }
    else if(i!==WN&&hero>0&&!atTop){ const s=[-1.55,1.55,0,1.0][i]; const k=cl(hero); px=lerp(px,[-1.66,1.70,0,-1.38][i],k); py=lerp(py,gnd+.42+[0,0,0,.35][i]+.25*abs(sin(t*PI*2+i)),k); z=lerp(0,[1.9,1.9,0,.1][i],k); if(i===3) px=lerp(px,1.0,k*0); rot=Math.atan2(sin(rot),cos(rot))*(1-k); p.aL=p.aR=1.9+.4*sin(t*PI*4+i); p.open=.3;p.curve=.22;p.wide=.46;p.lx=p.ly=0; }
    if(!(i===WN&&hero>0)&&i===WN) crown.visible=false;
    p.x=px;p.y=py; W.pose(p); W.group.position.z=z; W.group.rotation.z=rot; });
  // ---- teal Wibbo cheats with a rocket ----
  { const p=base(t); p.a=p.b='teal'; const c0=FINI-1.15, land=FINI+.10, on=t>=c0&&!back; host.group.visible=on; flame.visible=false; smoke.visible=on&&t<land+1.0; if(on){ const u=seg(t,c0,land), X=1.25; p.S=.62; let y=lerp(FIN+8.5,gnd+.62*1.3,Math.pow(u,1.25)), z=1.7; p.x=X+.10*sin(t*9)*(1-u); p.rx=0; let rot=0; if(u<1){ rot=PI; p.aL=p.aR=.25; p.open=.75; p.wide=.6; p.curve=.2; p.ly=-.1; flame.visible=true; flame.position.set(p.x,y+.62*1.15,z-.1); flame.scale.set(1.15,1.15*(1+.18*sin(t*70)),1.15); shake=max(shake,.03); rot=PI*(1-ease(seg(u,.80,1))); }
      else { const v=t-land, sad=ease(seg(t,B.no.t0,B.no.t0+.15)); p.sy=1-.30*ring(v,16,5); p.sx=1+.2*ring(v,16,5); y+=.25*bt*(1-sad); shake=max(shake,.16*exp(-v*8)); p.open=max(.2*(1-sad),lip*.6); p.wide=lerp(.5,.24,sad); p.curve=lerp(.24,-.16,sad); p.aL=p.aR=lerp(2.1+.4*sin(t*PI*4),.12,sad); p.brow=lerp(-.12,-.40,sad); p.ly=-.25*sad; p.lx=-.2*sad; const hp=ease(seg(t,B.win.t0+.3,B.win.t0+.6)); if(hp>0){p.x=lerp(X,1.32,hp); z=lerp(1.7,.0,hp); p.S=lerp(.62,.56,hp); y=gnd+1.3*p.S+.18*bt*hp; p.curve=lerp(p.curve,.22,hp);p.open=.25*hp;p.wide=.45;p.aL=p.aR=lerp(.12,1.9+.4*sin(t*PI*4),hp);p.brow=-.12;p.ly=.1;p.lx=-.2;} }
      p.y=y; host.pose(p); host.group.position.z=z; host.group.rotation.z=rot;
      for(let i=0;i<60;i++){const born=c0+i/60*(land-c0), v=t-born, bu=seg(born,c0,land); if(v<0||v>.75){o.scale.setScalar(1e-4);o.position.set(0,99,0);} else {o.position.set(1.25+.3*(rnd(i)-.5)*(1+3*v),lerp(FIN+8.5,gnd+.8,Math.pow(bu,1.25))+1.5+.5*v,1.5+.3*(rnd(i+7)-.5)); o.scale.setScalar((.12+.22*rnd(i+3)+.25*v)*(1-ei(v/.75))+1e-4);} o.rotation.set(0,0,0);o.updateMatrix();smoke.setMatrixAt(i,o.matrix);} smoke.instanceMatrix.needsUpdate=true; } }
  if(t<B.win.t0-.12||back) crown.visible=false;
  // ---- moving parts of the track ----
  const srt=t<GO?t-GO:back?t-T-GO+0:rt; spins.forEach(s=>{s.G.rotation.z=s.ph+s.s.w*(atTop?0:rt);});
  pegs.forEach(({G,m,g,hits})=>{let h=0; if(!atTop) for(const e of hits) if(rt>=e&&rt<e+.4) h=max(h,exp(-(rt-e)*9)); G.scale.set(1+.28*h,1+.28*h,1+.15*h); m.emissiveIntensity=.12+.9*h; G.visible=abs(g.y-cy)<8;});
  const go=back?0:eo(seg(t,GO-.02,GO+.16)); gateL.position.x=-1.1-2.6*go; gateR.position.x=1.1+2.6*go;
  // ---- stars, words ----
  conf.visible=t>=B.win.t0&&t<loop; if(conf.visible){const q=t-B.win.t0; for(let i=0;i<150;i++){const a=rnd(i)*PI*2,v=1.2+4.2*rnd(i+400),up=3+7*rnd(i+200),d=1-exp(-q*2.4); o.position.set(cos(a)*v*d*.62,gnd+1+up*d*.75-.95*q*q*(.5+rnd(i+3)),1.6+sin(a)*v*d*.7); o.rotation.set(q*6*rnd(i+1)+i,q*5*rnd(i+2),i); o.scale.setScalar((.06+.07*rnd(i+30))*cl(q*12)*(1-ease(seg(q,1.2,2.0)))+1e-4); o.updateMatrix(); conf.setMatrixAt(i,o.matrix);} conf.instanceMatrix.needsUpdate=true;}
  for(let i=0;i<4;i++){const nm=B[EP.names[i].toLowerCase()]; showWord(words[i],back?-9:t,nm.t0-.03,(i<3?B[EP.names[i+1].toLowerCase()].t0-.12:nm.t1-.05)); words[i].position.set(0,1.75,1.0);}
  const cd=(B.cd.t1-B.cd.t0); for(let i=0;i<4;i++){const a=i<3?B.cd.t0+cd*[0,.36,.70][i]-.03:GO-.04, b=i<3?B.cd.t0+cd*[.30,.64,1.0][i]:GO+.6; showWord(words['n'+i],back?-9:t,a,b-.05); words['n'+i].position.set(0,(i<3?1.9:cy+2.4),1.4);}
  words.fin.visible=!atTop; words.fin.scale.setScalar(words.fin.userData.f); words.fin.position.set(0,FIN+1.25,-.25); words.fin.userData.L.forEach((m,j)=>{m.position.set(m.userData.x,.06*sin(t*PI*4-j*.7),0);});
  // ---- camera ----
  const hit=D.events.filter(e=>e[2]==='bump'&&rt>=e[0]&&rt<e[0]+.3&&e[3]>3).reduce((a,e)=>max(a,.05*exp(-(rt-e[0])*12)),0); if(!atTop) shake=max(shake,hit); if(t>=B.no.t0&&t<B.no.t0+.5) shake=max(shake,.10*exp(-(t-B.no.t0)*9)); if(t>=GO&&t<GO+.4) shake=max(shake,.06*exp(-(t-GO)*8));
  const zoom=lerp(0,1,1-ease(seg(t,B.cd.t0,GO+.6)))+(back?w:0), slow=ease(seg(t,vidT(SLOW)-.2,vidT(SLOW)+.2))*(1-ease(seg(t,FINI+.1,FINI+.5))), Dz=15.3-1.6*min(1,zoom)-1.3*slow, sway=back?0:.55*sin((t-GO)*.55)*ease(seg(t,GO,GO+2))*(1-ease(seg(t,FINI-.5,FINI+.5)));
  cam.position.set(sway*2.2+shake*sin(t*91),cy+3.1+.25*zoom+shake*cos(t*77),Dz); cam.lookAt(sway*.2,cy+.35*min(1,zoom),0); cam.rotation.z+=.03*sway; cam.updateProjectionMatrix();
  key.position.set(-4,cy+9,8); key.target.position.set(0,cy,0);
  const u=bg.material.uniforms; u.a1.value.set('#3a16b8');u.a2.value.set('#4a22d0');u.b1.value.set('#3a16b8');u.b2.value.set('#4a22d0');u.r.value=2;u.t.value=t;u.w0.value=w0;
  R.render(scene,cam); text(t,loop,rt,atTop,w);
};
function text(t,loop,rt,atTop,w){
  const b=id=>EP.beats.find(b=>b.id===id).cap; let g='';
  g+=cap(b('hook'),t,-1,B.red.t0-.1,300,132)+cap(b('hook'),t,loop+.12,T+1,300,132,.05);
  for(let i=1;i<7;i++){const q=B['c'+i], nx=i<6?B['c'+(i+1)].t0-.06:FINI-.25; g+=cap(b('c'+i).replace('|',' '),t,q.t0-.04,min(q.t1+.55,nx),340,112);}
  g+=cap(b('whee'),t,B.whee.t0-.04,B.no.t0-.02,340,160)+stamp(t,B.no.t0,B.win.t0-.05,360)+cap(b('win'),t,B.win.t0,B.ask.t0-.08,300,170)+cap(b('ask'),t,B.ask.t0-.04,loop,300,130);
  // live places: 1st to 4th
  const vis=spring(t-GO-.5,12,6)*(1-ease(seg(t,B.whee.t0-.3,B.whee.t0))); if(vis>.01&&t<loop){const rk=rank[min(rank.length-1,floor(rt*FPS))]; g+=`<g transform="translate(540,${lerp(-150,168,vis)})" font-family="Titan" text-anchor="middle"><rect x="-330" y="-66" width="660" height="132" rx="66" fill="#1b1140" opacity=".88"/>`; [0,1,2,3].map(i=>[i,rk[i]]).sort((a,b)=>b[1]-a[1]).forEach(([i,r])=>{const x=(r-1.5)*156, s=1+.18*cl(1-r), hop=-18*sin(PI*(r%1)); g+=`<g transform="translate(${x},${hop}) scale(${s})"><circle r="54" fill="#fff"/><circle r="47" fill="${HEX[i]}"/><circle cx="-17" cy="-8" r="13" fill="#fff"/><circle cx="17" cy="-8" r="13" fill="#fff"/><circle cx="-16" cy="-7" r="7.5" fill="#15101f"/><circle cx="18" cy="-7" r="7.5" fill="#15101f"/><path d="M-15 14 Q0 ${r<.6?32:r>2.5?8:22} 15 14" stroke="#15101f" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;}); g+=`<g fill="#fff" font-size="40" stroke="#1b1140" stroke-width="12" paint-order="stroke">${[1,2,3,4].map((n,i)=>`<text x="${(i-1.5)*156+44}" y="62">${n}</text>`).join('')}</g></g>`;}
  // speed lines: gate opens, rocket, and the whip back to the start
  const k=max(t>=loop?sin(PI*seg(t,loop,T-.1)):0,.8*sin(PI*seg(t,FINI-1.1,FINI+.1))); if(k>.02) for(let i=0;i<34;i++){const x=1080*rnd(i+floor(t*30)*3), y=1920*rnd(i*3+floor(t*30)), h=300+500*rnd(i+5); const wd=5+9*rnd(i+8); g+=`<rect x="${x}" y="${y-h/2}" width="${wd}" height="${h}" rx="${wd/2}" fill="#fff" opacity="${.55*k}"/>`;}
  g=g.replace(/fill="#ffe14d">(RED|YELLOW|BLUE|GREEN)(!?)</g,(m,n,e)=>`fill="${{RED:'#ff4a5e',YELLOW:'#ffe14d',BLUE:'#5b9bff',GREEN:'#4fe05a'}[n]}">${n}${e}<`);
  document.getElementById('s').innerHTML=g;
}
window.setData=async(ep,tm)=>{EP=ep;TM=tm; const id=ep.track.match(/^\d+/)[0]; D=await (await fetch(`track_${id}.json`)).json(); const font=await loadFont(); build(font); timeline(); window.ready=true;};
window.loaded=true;
