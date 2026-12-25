// "Balance": ten things on Wibbo's head, up into the clouds. Then one little butterfly lands.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {FOODS} from './foods.js';
import {roundBox} from './fx.js';
import {phys,tree,house} from './things.js';
const FPS=30, G0=-2.9, WS=.80, LAND=14.75, TIP=16.2, FALL=16.75, POP=18.75, PLOP=19.55, OUT=23.7;
let R,scene,cam,bg,key,EP,TM,B,T,W,lem,duck,it=[],bf,bal,clouds=[],stars,conf,trees=[],o=new THREE.Object3D(),c=new THREE.Color(),BASE=[],TOT=0;
const HT=[.44,.78,.82,.66,.56,.78,.88,.95,1.12,1.0];
const REST=[[-1.35,0,2.3,.0],[-.55,0,2.0,.12],[.62,0,1.75,-.10],[1.55,.33,1.3,1.57],[-1.55,0,.7,.16],[.05,0,2.75,0],[-1.05,.0,1.25,-.18],[1.35,.0,2.5,.10],[1.75,0,.1,0],[0,0,0,0]];
const M=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m); q.position.set(x,y,z); q.castShadow=true; q.receiveShadow=true; p.add(q); return q;};
const E=(p,m,x,y,z,a,b,d,s=36)=>{const q=M(p,new THREE.SphereGeometry(1,s,floor(s*.7)),m,x,y,z); q.scale.set(a,b,d); return q;};
const kf=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]))); return k[k.length-1][1]; };
const cyl=(p,m,r1,r2,h,y,s=56)=>M(p,new THREE.CylinderGeometry(r1,r2,h,s),m,0,y,0);
function make(i){ const g=new THREE.Group(), wh=phys('#fff8ea',{roughness:.4});
  if(i===0){const d=M(g,new THREE.TorusGeometry(.52,.25,28,64),phys('#e0a050',{roughness:.6,clearcoat:.2}));d.rotation.x=PI/2;const k=M(g,new THREE.TorusGeometry(.52,.255,28,64),phys('#ff6fb5',{roughness:.15}),0,.05,0);k.rotation.x=PI/2;k.scale.z=.85;for(let j=0;j<34;j++){const a=rnd(j)*PI*2,r=.52+.16*(rnd(j+50)-.5),q=M(g,new THREE.CapsuleGeometry(.018,.06,4,8),phys(['#fff','#ffe14d','#38c6ff','#7a4bff'][j%4]),cos(a)*r,.262-.25*(r-.52)**2*4,sin(a)*r);q.rotation.set(PI/2,0,rnd(j+9)*6);}}
  if(i===1){const bn=phys('#e89a3c',{roughness:.45});E(g,bn,0,.42,0,.72,.38,.72);cyl(g,phys('#7a3a1c',{roughness:.7}),.72,.72,.16,.30);cyl(g,phys('#ff3b30'),.70,.70,.06,.42);const l=M(g,new THREE.TorusGeometry(.66,.07,12,60),phys('#5fd03a'),0,.22,0);l.rotation.x=PI/2;const ch=M(g,new THREE.BoxGeometry(1.12,.04,1.12),phys('#ffcf24'),0,.39,0);ch.rotation.y=.6;cyl(g,bn,.70,.62,.20,.08);for(let j=0;j<22;j++){const a=j*2.4,r=.10+.45*Math.sqrt(j/22);E(g,wh,cos(a)*r,.42+.38*Math.sqrt(max(0,1-(r/.72)**2)),sin(a)*r,.028,.018,.028,10);}}
  if(i===2){M(g,roundBox(1.15,.9,1.15,.08),phys('#7a4bff',{roughness:.25}),0,.45,0);const rb=phys('#ffd21f',{roughness:.2});M(g,new THREE.BoxGeometry(.24,.92,1.19),rb,0,.45,0);M(g,new THREE.BoxGeometry(1.19,.92,.24),rb,0,.45,0);}
  if(i===3){cyl(g,phys('#ff3f5a',{roughness:.25}),.62,.62,.6,.36);cyl(g,wh,.60,.60,.72,.36);for(const y of [.06,.66]){const q=M(g,new THREE.TorusGeometry(.63,.055,14,64),phys('#ffd21f',{metalness:.3}),0,y,0);q.rotation.x=PI/2;}for(let j=0;j<10;j++){const a=j/10*PI*2,q=M(g,new THREE.CylinderGeometry(.022,.022,.62,8),phys('#ffd21f'),cos(a)*.64,.36,sin(a)*.64);q.rotation.z=.24*cos(a+PI/2);q.rotation.x=.24*sin(a+PI/2);}}
  if(i===4){[['#19c2a8',0,.12],['#ff8a1f',.27,-.18]].forEach(([k,y,r])=>{const b=new THREE.Group();M(b,new THREE.BoxGeometry(1.3,.24,.95),phys(k,{roughness:.35}),0,.13,0);M(b,new THREE.BoxGeometry(1.22,.16,.93),wh,.06,.13,.03);b.position.y=y;b.rotation.y=r;g.add(b);});}
  if(i===5){const f=FOODS.jelly();g.add(f);}
  if(i===6){cyl(g,phys('#ffb3d9',{roughness:.3}),.66,.66,.42,.21);cyl(g,phys('#fff3d6',{roughness:.35}),.46,.46,.36,.60);for(let j=0;j<14;j++){const a=j/14*PI*2;E(g,wh,cos(a)*.62,.43,sin(a)*.62,.09,.08,.09,18);}for(let j=0;j<10;j++){const a=j/10*PI*2;E(g,phys('#ff5fa8'),cos(a)*.42,.79,sin(a)*.42,.075,.07,.075,18);}}
  if(i===7){const b=M(g,new THREE.SphereGeometry(.6,48,32,0,PI*2,.72),new THREE.MeshPhysicalMaterial({color:'#dff6ff',transparent:true,opacity:.28,roughness:.03,clearcoat:1,envMapIntensity:1.8,side:THREE.DoubleSide,depthWrite:false}),0,.52,0);b.renderOrder=4;b.castShadow=false;const w=M(g,new THREE.SphereGeometry(.56,40,28,0,PI*2,1.25),new THREE.MeshPhysicalMaterial({color:'#35b8ff',transparent:true,opacity:.24,roughness:.05,depthWrite:false}),0,.52,0);w.renderOrder=3;w.castShadow=false;const rm=M(g,new THREE.TorusGeometry(.395,.035,12,56),wh,0,.97,0);rm.rotation.x=PI/2;cyl(g,phys('#ffd98a'),.30,.24,.10,.05);const f=new THREE.Group(),om=phys('#ff7a1a',{emissive:'#ff6a00',emissiveIntensity:.75});E(f,om,0,0,0,.21,.16,.10,28);const tl=M(f,new THREE.ConeGeometry(.13,.2,20),om,-.24,0,0);tl.rotation.z=-PI/2;tl.scale.z=.35;for(const s of [-1,1]){E(f,wh,.11,.04,s*.07,.05,.05,.04,16);E(f,phys('#1b1140'),.13,.04,s*.10,.028,.030,.02,12);}f.position.set(0,.48,0);g.add(f);g.userData.fish=f;}
  if(i===9){const f=FOODS.icecream();g.add(f);}
  return g; }
function build(){
  ({R,scene,cam,bg,key}=stage()); key.position.set(-4,9,9);
  const sk=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShaderMaterial({toneMapped:false,vertexShader:'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying float y;void main(){vec3 k=mix(vec3(1.,.90,.62),vec3(.35,.78,.98),smoothstep(-8.,5.,y));k=mix(k,vec3(.20,.46,.95),smoothstep(5.,17.,y));k=mix(k,vec3(.20,.12,.55),smoothstep(15.,30.,y));gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}`})); sk.position.z=-26; scene.add(sk);
  M(scene,new THREE.CylinderGeometry(18,18,.3,90),phys('#63c950',{roughness:.75,clearcoat:.05}),0,G0-.15,0); const cc=M(scene,new THREE.CylinderGeometry(2.6,2.7,.12,80),phys('#ffd98a',{roughness:.6}),0,G0+.0,.9);cc.castShadow=false; for(const [x,z,r,k] of [[-7,-12,6,'#4db042'],[7,-14,7,'#42a03a'],[0,-17,6,'#58b848']]){const q=M(scene,new THREE.SphereGeometry(r,48,30),phys(k,{roughness:.8,clearcoat:0}),x,G0-1.6,z);q.scale.y=.55;}
  for(const [x,z,s] of [[-3.1,-3.4,2.6],[3.4,-4.2,3.0],[-5.2,-7,3.4],[5.6,-8,3.6]]){const q=tree();q.scale.setScalar(s);q.position.set(x,G0,z);scene.add(q);trees.push(q);} for(let i=0;i<4;i++){const h=house(i);h.position.set([-1.9,1.9,-.4,3.6][i],G0,[-6.5,-7,-9,-9.5][i]);h.scale.setScalar(1.5);scene.add(h);}
  for(const [x,y,z,s] of [[-1.9,3.7,-3,1.6],[2.0,2.6,-5,1.9],[-2.8,7.0,-4,2.2],[2.3,8.6,-3,1.7],[-1.7,10.4,-4,1.8],[1.5,11.6,-6,2.4],[-3.8,13,-7,2.6],[3.6,5.2,-7,2.2],[-4.4,4.6,-9,2.6]]){const f=FOODS.cloud(),g=new THREE.Group();f.scale.multiplyScalar(s);g.add(f);g.position.set(x,y,z);scene.add(g);clouds.push({g,x,y});}
  { const RC=['#ff4b5c','#ff9a2e','#ffe14d','#4bd66a','#38b6ff','#8a5cff']; RC.forEach((k,i)=>{const q=new THREE.Mesh(new THREE.TorusGeometry(6.6-i*.30,.155,14,90,PI),new THREE.MeshBasicMaterial({color:k,toneMapped:false,transparent:true,opacity:.75})); q.position.set(0,-.6,-14); scene.add(q);}); }
  // balloon with a friend
  bal=new THREE.Group(); for(let i=0;i<12;i++){const q=M(bal,new THREE.SphereGeometry(.95,8,36,i*PI/6,PI/6),phys(i%2?'#ff4f7a':'#fff3d6',{roughness:.25}),0,1.75,0);q.scale.y=1.12;} M(bal,new THREE.CylinderGeometry(.40,.34,.40,28),phys('#b8713a',{roughness:.8,clearcoat:0}),0,-.02,0);M(bal,new THREE.TorusGeometry(.40,.045,12,36),phys('#d98f50'),0,.18,0).rotation.x=PI/2;for(const s of [-1,1])for(const z of [-1,1]){const q=M(bal,new THREE.CylinderGeometry(.014,.014,.85,6),phys('#fff'),s*.36,.56,z*.24);q.rotation.z=-s*.22;}scene.add(bal);
  for(let i=0;i<10;i++){ const g=new THREE.Group(); if(i===8){duck=makeDuck(scene);duck.g.visible=true;scene.remove(duck.g);const q=new THREE.Group();q.add(duck.g);g.add(q);} else g.add(make(i)); const bb=new THREE.Box3().setFromObject(g),h=bb.max.y-bb.min.y,k=HT[i]/h; const inn=g.children[0]; inn.scale.multiplyScalar(k);inn.position.y=-bb.min.y*k; scene.add(g); it.push(g); BASE.push(TOT); TOT+=HT[i]-(i===9?.0:.03); }
  bf=new THREE.Group(); {const m=phys('#ff5fc0',{side:THREE.DoubleSide,roughness:.25}),m2=phys('#ffe14d',{side:THREE.DoubleSide}),dk=phys('#3a1a48');bf.userData.w=[-1,1].map(s=>{const a=new THREE.Group();E(a,m,s*.30,.16,0,.30,.25,.025,28);E(a,m,s*.24,-.18,0,.22,.19,.025,28);E(a,m2,s*.32,.17,.02,.13,.11,.022,20);E(a,m2,s*.25,-.18,.02,.08,.07,.022,18);bf.add(a);return a;});E(bf,dk,0,0,0,.05,.26,.05,18);E(bf,dk,0,.28,.0,.085,.085,.085,20);for(const s of [-1,1]){E(bf,phys('#fff'),s*.035,.30,.07,.028,.032,.02,12);E(bf,dk,s*.035,.30,.088,.014,.018,.01,10);const q=M(bf,new THREE.CylinderGeometry(.008,.008,.2,6),dk,s*.05,.42,0);q.rotation.z=-s*.4;E(bf,m2,s*.09,.51,0,.022,.022,.022,10);}} scene.add(bf);
  W=makeWibbo();scene.add(W.group);lem=makeWibbo();scene.add(lem.group);
  conf=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9),phys('#fff'),90);conf.frustumCulled=false;scene.add(conf);
}
window.render=function(t){
  const D=EP.drops, lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, bt=abs(sin(t*PI*2)); let shake=0;
  let n=0; D.forEach(d=>{if(t>=d)n++;}); const last=n?t-D[n-1]:-9, standing=t<FALL;
  // ---- how the tower sways ----
  const amp=min(1,n/10)*(t<12.9?1:1-ease(seg(t,12.9,13.6))*.85), bump=t>=LAND?.9*ring(t-LAND,7,1.3):0, lean=t>=TIP-.6?ei(seg(t,TIP-.6,FALL))*1.0:0; const off=h=>h*.055*amp*sin(t*2.6-h*.30)+.0075*h*h*bump+.045*h*h*lean, tilt=h=>-(off(h+.05)-off(h-.05))*10;
  // ---- Wibbo ----
  const p={t,a:'teal',b:'teal',wipe:9,open:.22,wide:.48,curve:.22,lidU:.04,lidL:.10,brow:-.12,browY:.04,lx:0,ly:.10,pup:.56,aL:.75,aR:.75,ant:0,sx:1,sy:1,S:WS,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1}; let x=0,y=G0+.05+1.3*WS,z=0;
  for(const m of [1.3,23.3]) if(t>m&&t<m+.15) p.lidU=max(p.lidU,sin(PI*seg(t,m,m+.15)));
  if(t<D[0]-.4){y+=.10*bt;p.aL=p.aR=1.0+.3*sin(t*PI*2);p.ly=.05;p.open=.35;}
  if(n&&standing){const sq=last<.8?.16*ring(last,19,6.5):0;p.sy=1-.03*min(1,n/6)-sq;p.sx=1+(1-p.sy)*.6;p.ly=.36;p.lx=.10*sin(t*2.6);p.aL=2.65+.12*sin(t*5);p.aR=2.65-.12*sin(t*5);p.open=.10;p.wide=.34;p.brow=n>5?-.25:.05;p.lidL=n>5?.22:.12;x=.10*amp*sin(t*2.6);p.rz=-.05*amp*sin(t*2.6);p.kick=n>4?.25*sin(t*9):0; if(t>=10.3&&t<12.2){p.open=max(.35,lip*.8);p.wide=.56;p.lidL=.3;p.curve=.26;p.brow=.1;} if(t>=TIP-.6){p.open=max(.35,lip*.8);p.wide=.42;p.curve=-.12;p.brow=-.45;p.browY=.12;p.lidL=0;p.eye=1.14;p.pup=.42;x+=.35*lean;}}
  const headY=y+1.10*WS*p.sy, crash=t>=FALL&&t<POP;
  if(crash){const v=t-FALL;p.aL=p.aR=1.4;p.eye=1.12;p.pup=.42;p.open=.4;p.wide=.4;p.curve=-.1;p.brow=-.4;p.ly=.35;const d=ease(seg(v,.25,.55));p.sy=1-.38*d;p.sx=1+.14*d;y-=.42*d;if(v>.5){p.lidU=.5;p.lidL=.6;p.open=.05;}x=.35*(1-d);}
  if(t>=POP){const v=t-POP,k=eo(seg(v,0,.3));y=lerp(y-.42,y,k)+.55*sin(PI*seg(v,.0,.42));p.sy=lerp(.62,1,k)+.14*ring(v-.42,18,6);p.sx=2-p.sy;p.aL=p.aR=.6;p.open=.10;p.wide=.30;p.curve=-.06;p.brow=-.36;p.lx=.22*sin(v*7);p.ly=-.1;
    if(t>=PLOP-.3)p.ly=.35,p.lx=0; if(t>=PLOP){const w=t-PLOP;p.sy=1-.22*ring(w,18,6);p.sx=2-p.sy;p.eye=1+.14*(1-seg(w,.2,.5));if(t>=B.tada.t0-.1){p.open=max(.35,lip*.85);p.wide=.56;p.curve=.26;p.lidL=.35;p.brow=.05;p.aL=2.1+.35*sin(t*PI*4);p.aR=2.1-.35*sin(t*PI*4);y+=.12*bt*(1-seg(t,24.6,25));p.ly=.05;}} const e=ease(seg(t,25.2,T-.08)); p.aL=lerp(p.aL,1.0+.3*sin(t*PI*2),e);p.aR=lerp(p.aR,1.0+.3*sin(t*PI*2),e);p.lidL=lerp(p.lidL,.10,e);p.curve=lerp(p.curve,.22,e);p.wide=lerp(p.wide,.48,e);y+=.10*bt*e;p.brow=lerp(p.brow,-.12,e);}
  p.x=x;p.y=y;p.sz=p.sx;W.pose(p);W.group.position.z=z;
  const hy=y+1.10*WS*p.sy;
  // ---- the ten things ----
  it.forEach((g,i)=>{ const d=D[i]; g.visible=t>=d-.42&&t<OUT+1.7; if(!g.visible)return; g.scale.set(1,1,1); g.rotation.set(0,0,0); const h=BASE[i]; if(standing){ let yy=hy+h; const f=seg(t,d-.42,d); if(t<d) yy+=6.0*(1-f*f); let sq=0; for(let j=i;j<n;j++){const v=t-D[j]-(j-i)*.025; if(v>0&&v<.9) sq+=(j===i?.24:.12*exp(-(j-i)*.25))*ring(v,20,6.5);} g.scale.set(1+sq*.5,1-sq,1+sq*.5); const cmp=0; g.position.set(x+off(h),yy-sq*.2,z); g.rotation.z=tilt(h+.3); g.rotation.y=[.0,.5,.35,0,.1,0,.4,.2,-.25,0][i]; }
    else { const w=t-FALL, st=.02+.035*(9-i), v=max(0,w-st), x0=.35*(1-0)+off(h), y0=hyF+h, r=REST[i]; if(i===9){ // the ice cream takes the long way down
        const up=PLOP-FALL; g.visible=t>=PLOP-.55||w<.45; if(w<.45){g.position.set(x0+1.0*v,y0+4*v,0);g.rotation.z=-v*6;} else if(t<PLOP){const f=seg(t,PLOP-.55,PLOP);g.position.set(0,hy+7*(1-f*f),0);} else {const sq=.25*ring(t-PLOP,20,6);g.scale.set(1+sq*.5,1-sq,1+sq*.5);const u=t-24.35; g.position.set(x,hy-.06+(u>0?max(0,9.5*u*1.6):0),0);g.rotation.z=.10*sin(t*PI*2)*(u>0?0:1);if(u>.75)g.visible=false;} return; }
      const gr=17, ty=G0+.06+r[1], tf=Math.sqrt(2*max(.1,y0-ty)/gr), k=min(1,v/(tf*1.25)); let yy=v<tf?y0-.5*gr*v*v:ty+.55*abs(sin((v-tf)*7.5))*exp(-(v-tf)*3.4); let xx=lerp(x0,r[0],eo(k)*.55+k*.45), zz=lerp(0,r[2],k), rz=lerp(0,r[3]+(i%2?-1:1)*PI*2*(i>3?1:0),ease(k)); if(i===8){const q=seg(v,0,1.7);yy=lerp(y0,ty,ease(q))+.2*sin(v*14)*(1-q);xx=lerp(x0,r[0],q)+.5*sin(q*PI*2)*(1-q);zz=lerp(0,r[2],q);rz=.2*sin(v*9)*(1-q);}
      if(t>=POP&&t<POP+.7&&i!==8) yy+=.40*sin(PI*seg(t,POP+.02*(i%3),POP+.4))*exp(-abs(r[0])*.5); if(t>=OUT){const u=max(0,t-OUT-.06*i), s=r[0]<0?-1:1; xx+=s*(3.2*u*u*1.6+1.0*u);yy+=.32*abs(sin(u*8));rz-=s*u*(i===4||i===2||i===8?0:4);} g.position.set(xx,yy,zz); g.rotation.set(0,i===8?-.6*seg(t,FALL,FALL+1.5):.2*i,rz); }
    if(i===7) g.children[0].userData.fish.rotation.y=t*1.8; });
  { const fl=t>=FALL&&t<FALL+1.8, sc=t>=TIP-.5&&t<TIP+.6||fl; duck.wl.rotation.z=-.15-(fl?1.2*abs(sin(t*18)):sc?.9*bt:0);duck.wr.rotation.z=.15+(fl?1.2*abs(sin(t*18)):sc?.9*bt:0);const q=sc?bt:t>20&&t<22?.6*bt:0;duck.up.rotation.x=-.45*q;duck.dn.rotation.x=.5*q;duck.h.rotation.set(-.1+(t>LAND-1&&t<TIP?-.35:0),.1*sin(t*2),.06*sin(t*3)); }
  // ---- butterfly ----
  { const u=seg(t,12.7,LAND), hT=BASE[9]+HT[9], tx=x+off(hT)*1, ty=hy+hT+.26; bf.visible=t>12.6&&t<18.2; if(bf.visible){ const a=u*PI*3.0; let q=[tx+2.2*(1-u)*cos(a)+0*u, ty+1.6*(1-u)**1.3+.25*sin(t*5)*(1-u), .9*(1-u)+.12]; if(t>=LAND) q=[tx,ty,.12]; if(t>=FALL-.1){const v=t-FALL+.1;q=[bfx+1.3*v+.2*sin(v*9),bfy+1.9*v,.4+v*.6];} bf.position.set(...q); bf.scale.setScalar(.80); bf.rotation.set(-.25,.25*sin(t*2),t<LAND?.2*sin(t*4):tilt(hT)); const fw=t<LAND||t>FALL-.1?(.15+1.05*abs(sin(t*15))):.25+.25*sin(t*3); bf.userData.w.forEach((w,j)=>w.rotation.y=(j?-1:1)*fw); } }
  // ---- balloon friend, clouds, trees ----
  { const bx=1.60+.18*sin(t*.8),by=4.7+.30*sin(t*1.1); bal.position.set(bx,by,-2.2);bal.rotation.z=.05*sin(t*.9); const l={t,a:'lemon',b:'lemon',wipe:9,open:.4,wide:.48,curve:.22,lidU:.04,lidL:.2,brow:-.12,browY:.04,lx:-.2,ly:.1,pup:.56,aL:2.3+.4*sin(t*9),aR:1.2,ant:.2*sin(t*4),sx:1,sy:1,S:.27,rz:0,rx:0,ry:-.3,hat:{},cheek:1,eye:1}; if(t>TIP-.5&&t<19){l.open=.5;l.wide=.32;l.curve=-.1;l.brow=-.4;l.aL=l.aR=2.4;l.eye=1.12;} l.x=bx;l.y=by+.42;l.sz=1;lem.pose(l);lem.group.position.z=-2.2; }
  clouds.forEach((q,i)=>q.g.position.x=q.x+.35*sin(2*PI*t/T*(1+i%2)+i*1.7)); trees.forEach((q,i)=>q.rotation.z=.02*sin(2*PI*t/T*4+i));
  // ---- dust when it lands ----
  { const v=t-FALL-.55; conf.visible=v>0&&v<1.3; if(conf.visible){for(let i=0;i<90;i++){const a=rnd(i)*PI*2,e=1-exp(-v*3.2),r=(.8+2.0*rnd(i+4))*e;o.position.set(cos(a)*r,G0+.15+.9*rnd(i+8)*e,1.0+sin(a)*r*.7);o.scale.setScalar((.10+.20*rnd(i+2))*cl(v*12)*(1-ei(v/1.3))+1e-3);o.rotation.set(0,0,0);o.updateMatrix();conf.setMatrixAt(i,o.matrix);}conf.instanceMatrix.needsUpdate=true;} }
  if(n&&last<.6&&standing) shake=.03*exp(-last*9); if(t>=FALL+.5) shake=max(shake,.13*exp(-(t-FALL-.5)*3.2)*(t<19?1:0)); if(t>=PLOP) shake=max(shake,.04*exp(-(t-PLOP)*8));
  // ---- camera climbs with the tower ----
  let H=0; D.forEach((d,i)=>H+=(HT[i]-.03)*ease(seg(t,d-.75,d+.15))); const topY=G0+2.0*WS+H+.3, follow=max(0,topY-.55); const hi=G0+2.0*WS+TOT; const cy=t<9.9?follow:kf(t,[[9.9,follow],[11.0,2.35],[12.6,2.35],[13.7,hi-.35],[15.75,hi-.45],[16.35,2.6],[FALL+.15,2.4],[17.75,0]]), d=kf(t,[[1.6,13.2],[3.0,14.2],[5.0,14.0],[9.8,14.0],[11.0,25.0],[12.6,25.0],[13.7,11.6],[15.75,11.2],[16.35,24.0],[FALL+.15,23.5],[17.75,14.7],[24.6,14.7],[26,13.2]]);
  cam.position.set(.18*sin(2*PI*t/T*2)+shake*sin(t*91),cy+.45+shake*cos(t*77),d); cam.lookAt(0,cy+.15,0); cam.updateProjectionMatrix(); key.position.set(-4,9+cy,9); if(key.target){key.target.position.set(0,cy*.9,0);key.target.updateMatrixWorld();}
  bg.visible=false; R.render(scene,cam); text(t,n,last);
};
let hyF=0,bfx=0,bfy=0;
const TT=(s,x,y,f,sz,k=1)=>`<g transform="translate(${x},${y}) scale(${k})" font-family="Titan" text-anchor="middle" stroke-linejoin="round" font-size="${sz}"><text y="9" stroke="#1b1140" stroke-width="34" fill="#1b1140">${s}</text><text stroke="#1b1140" stroke-width="28" fill="#1b1140">${s}</text><text fill="${f}">${s}</text></g>`;
function text(t,n,last){ const b=id=>EP.beats.find(b=>b.id===id).cap; let g='';
  g+=cap(b('hook'),t,-1,EP.drops[0]-.12,225,140)+cap(b('hook'),t,T-.6,T+1,225,140,.05);
  if(n&&t<10.55) g+=TT(n,n>9?850:880,420,['#ffe14d','#ff8ac4','#7ff0ff','#a8ff6a','#ffb04d'][n%5],330,(.25+.75*spring(last+.03,17,6)));
  g+=cap(b('tall'),t,B.tall.t0-.04,12.25,225,190)+cap(b('dont'),t,B.dont.t0-.04,14.3,225,140)+cap('...',t,LAND+.05,B.uh.t0-.06,250,260)+cap(b('uh'),t,B.uh.t0-.04,FALL+.1,225,205)+cap('CRASH!',t,FALL+.45,B.no.t0-.06,225,205)+stamp(t,B.no.t0,19.3,270)+cap(b('tada'),t,B.tada.t0-.04,B.ask.t0-.08,225,165)+cap(b('ask'),t,B.ask.t0-.04,T-.66,225,150);
  document.getElementById('s').innerHTML=g; }
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total; await loadFont(); build(); hyF=G0+.05+1.3*WS+1.10*WS*.97; bfx=.35+.4+.045*(BASE[9]+1)**2; bfy=hyF+BASE[9]+HT[9]; window.ready=true;};
window.loaded=true;
