// "Remember": four tubes, four friends. Watch who pops up, then say the order. In the last round Wibbo pops out of all of them.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {makeLion,makeCat} from './animals.js';
import {roundBox} from './fx.js';
import {phys} from './things.js';
const FPS=30, UP=.46;
const TB={duck:{x:-1.14,y:.42,z:-1.15,c:'#ffd23d',d:'#f0a800'},cat:{x:1.14,y:.42,z:-1.15,c:'#ff7ab8',d:'#e0458f'},lion:{x:-1.14,y:-2.02,z:1.0,c:'#ff8a3c',d:'#e05e12'},wibbo:{x:1.14,y:-2.02,z:1.0,c:'#8a63ff',d:'#6238e0'}}, KEYS=['duck','cat','lion','wibbo'];
let R,scene,cam,bg,key,EP,TM,B,T,tube={},duck,cat,L,W4=[],conf,o=new THREE.Object3D(),c=new THREE.Color(),bulbs=[];
const M=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m); q.position.set(x,y,z); q.castShadow=true; q.receiveShadow=true; p.add(q); return q;};
const kf=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]))); return k[k.length-1][1]; };
function build(){
  ({R,scene,cam,bg,key}=stage()); key.position.set(-4,10,10); const wh=phys('#ffffff',{roughness:.3});
  M(scene,new THREE.BoxGeometry(14,2,5),phys('#3fcf8e',{roughness:.45}),0,-5.0,1.4); M(scene,roundBox(6.4,2.6,2.4,.14),phys('#38b0ff',{roughness:.4}),0,-2.55,-1.35);
  for(let i=0;i<12;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),new THREE.MeshBasicMaterial({toneMapped:false}));l.position.set((i-5.5)*.47,-1.42,-.12);scene.add(l);bulbs.push(l);}
  KEYS.forEach(k=>{const q=TB[k],g=new THREE.Group(),m=phys(q.c,{roughness:.18,side:THREE.DoubleSide}),H=1.95;M(g,new THREE.CylinderGeometry(.98,.92,H,64,1,true),m,0,-H/2,0);const rm=M(g,new THREE.TorusGeometry(1.0,.13,20,72),m,0,0,0);rm.rotation.x=PI/2;const st=M(g,new THREE.CylinderGeometry(.985,.965,.22,64,1,true),wh,0,-.62,0);const st2=M(g,new THREE.CylinderGeometry(.965,.95,.22,64,1,true),wh,0,-1.12,0);const dk=M(g,new THREE.CircleGeometry(.95,56),new THREE.MeshBasicMaterial({color:q.d}),0,-.42,0);dk.rotation.x=-PI/2;dk.material.color.multiplyScalar(.45);g.position.set(q.x,q.y,q.z);scene.add(g);tube[k]={g,dk};});
  duck=makeDuck(scene);duck.g.visible=true;cat=makeCat(scene);cat.hm.visible=false;L=makeLion(scene);for(const ch of [...L.G.children])if(ch!==L.H)ch.visible=false;
  for(let i=0;i<4;i++){const w=makeWibbo();scene.add(w.group);W4.push(w);}
  conf=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.02,.09),phys('#fff'),120);conf.frustumCulled=false;for(let i=0;i<120;i++)conf.setColorAt(i,c.setHSL(rnd(i),.95,.6));scene.add(conf);
}
// how far out of its tube each friend is at time t
function pops(t){ const P={duck:[],cat:[],lion:[],wibbo:[]}; EP.rounds.forEach(r=>{r.order.forEach((k,i)=>{P[k].push([r.show[i],r.show[i]+(r.show.length>3?.42:.56)]);if(r.ans.length)P[k].push([r.ans[i],r.end-.25]);});}); const O={};KEYS.forEach(k=>{let u=0,v=-9;P[k].forEach(([a,b])=>{if(t>=a-.04&&t<b+.25){u=spring(t-a+.04,17,9.5)*(1-ei(seg(t,b,b+.22)));v=t-a;}});O[k]={u,v};});return O; }
window.render=function(t){
  const O=pops(t), lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, bt=abs(sin(t*PI*2)); let shake=0; const rd=EP.rounds, k3=t>=19.4;
  const all=KEYS.map(k=>O[k].v).filter(v=>v>=0&&v<.5); all.forEach(v=>shake=max(shake,.022*exp(-v*9)));
  const joy=rd.slice(0,2).some(r=>t>=r.ans[r.ans.length-1]+.45&&t<r.end);
  // intro and outro: a little peek so the start is never empty
  const peek=(i)=>{const a=ease(seg(t,25.1+.09*i,25.55+.09*i)),b=1-ease(seg(t,1.15+.07*i,1.45+.07*i));return t>20?a:b;}; KEYS.forEach((k,i)=>{const p=peek(i)*.72;if(p>O[k].u){O[k]={u:p,v:9,pk:1};}});
  KEYS.forEach(k=>{const q=tube[k],v=O[k].v,cz=EP.crazy.find(z=>z[0]===k),vv=cz&&t>=cz[1]?t-cz[1]:v;const s=vv>=0&&vv<1.2?.10*ring(vv,18,6):0;const as=t>=B.t1.t0&&rd.some(r=>r.ask.some(a=>t>=a&&t<a+.35))?.03*sin(PI*((t*1.667)%1)):0;q.g.scale.set(1+s,1-s+as,1+s);});
  const H=1.9;
  // ---- duck ----
  { const q=TB.duck,p=O.duck,g=duck.g;g.visible=p.u>.01&&!(k3&&t<24.7);g.scale.setScalar(1.12);g.position.set(q.x,q.y-.30-H*(1-p.u)+(joy?.12*bt:0),q.z);g.rotation.set(0,joy?.3*sin(t*5):0,0);const h=p.v>=0&&p.v<.5?1:joy?bt:0;duck.up.rotation.x=-.55*h;duck.dn.rotation.x=.6*h;const w=h*1.4+(p.pk?.2:0);duck.wl.rotation.z=-.15-w;duck.wr.rotation.z=.15+w;duck.h.rotation.set(-.05,p.pk?.2*sin(t*2):0,.05*sin(t*6)); }
  // ---- kitty ----
  { const q=TB.cat,p=O.cat,g=cat.g;g.visible=p.u>.01&&!(k3&&t<24.7);g.scale.setScalar(1.38);g.position.set(q.x,q.y-.35-H*(1-p.u)+(joy?.12*bt:0),q.z-.05);g.rotation.y=joy?.25*sin(t*5+1):0;const h=p.v>=0&&p.v<.5?1:joy?bt:0;cat.mo.scale.y=.016+.085*h;cat.h.rotation.set(-.06,0,.08*sin(t*5));cat.arm.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.2+1.2*h));cat.ey.forEach(e=>e.scale.setScalar(joy?.95:1.05)); }
  // ---- lion ----
  { const q=TB.lion,p=O.lion;L.G.visible=p.u>.01&&!(k3&&t<24.7);L.G.scale.setScalar(.62);L.G.position.set(q.x,q.y+.42-1.9*(1-p.u)+(joy?.10*bt:0),q.z-.02);L.H.position.set(0,.25,0);const h=p.v>=0&&p.v<.5?.8:joy?.35+.3*bt:0;L.H.rotation.set(-.08*h,0,.06*sin(t*5));const mo=h;L.cav.visible=mo>.03;L.cav.scale.y=.04+.42*mo;L.cav.scale.x=.24+.18*mo;L.cav.position.y=-.46-.22*mo;L.jaw.position.y=-.50-.52*mo;L.tng.visible=mo>.15;L.tng.position.y=-.50-.42*mo;L.tng.scale.y=.05+.1*mo;L.teeth.forEach(z=>z.visible=mo>.45);L.bub.visible=false;L.eyes.forEach(e=>{e.lid.rotation.x=-.70;e.arc.visible=false;e.pu.visible=true;e.pu.position.set(0,.01,0);e.br.position.y=.66;e.br.rotation.z=PI/2-e.s*.12;}); }
  // ---- Wibbo: one, or far too many ----
  W4.forEach((w,i)=>{ const k=['lion','cat','duck','wibbo'][i],q=TB[k],cz=EP.crazy[i],crazy=k3&&t>=cz[1]-.04&&t<24.75; const only=i===3&&!crazy; const u=crazy?spring(t-cz[1]+.04,16,9)*(1-ei(seg(t,24.3+.05*i,24.62+.05*i))):only?O.wibbo.u:0; w.group.visible=u>.01; if(u<=.01)return; const v=crazy?t-cz[1]:O.wibbo.v,S=.60,p={t:t+i*.4,a:'teal',b:'teal',wipe:9,open:.24,wide:.48,curve:.24,lidU:.04,lidL:.15,brow:-.10,browY:.04,lx:0,ly:.04,pup:.56,aL:1.6,aR:1.6,ant:.18*sin(t*9+i),sx:1,sy:1+.08*(v>=0&&v<.3?1:0),S,rz:.05*sin(t*5+i),rx:0,ry:0,hat:{},cheek:1,eye:1}; let y=q.y+.55-H*(1-u);
    if(v>=0&&v<.55||joy){p.open=max(.42,lip*.9);p.wide=.56;p.lidL=.3;p.aL=p.aR=2.4+.3*sin(t*17);} if(joy)y+=.12*bt;
    if(crazy){const n=t>=B.no.t0-.05&&t<22.35;if(!n&&t<B.no.t0){p.open=max(.40,lip*.9);p.wide=.56;p.lidL=.28;p.aL=2.2+.6*sin(t*14+i*2);p.aR=2.2-.6*sin(t*14+i*2);y+=.10*abs(sin(t*8+i));}else if(n){p.open=.10;p.wide=.24;p.curve=-.02;p.brow=-.38;p.browY=.12;p.lidL=0;p.eye=1.12;p.pup=.44;p.aL=p.aR=.9;const s=sin((t-21)*7);p.lx=(i%2?-.24:.24)*(i===3?1:1);p.ly=i<1||i===3?.14:-.14;p.lx*=.6+.4*s;}else{p.open=.45;p.wide=.54;p.lidL=.3;p.aL=1.5+.9*sin(t*PI*2+i*PI/2);p.aR=1.5-.9*sin(t*PI*2+i*PI/2);y+=.10*abs(sin(t*PI*2+i*PI/2));}}
    {const n=ease(seg(u,.45,.95));p.aL=lerp(3.0,p.aL,n);p.aR=lerp(3.0,p.aR,n);} p.x=q.x;p.y=y;p.sz=p.sx;w.pose(p);w.group.position.z=q.z; });
  const ch=floor(t*4);bulbs.forEach((l,i)=>l.material.color.set((i+ch)%3===0?'#fffbe0':'#ffb04a'));
  { const w=rd.slice(0,2).map(r=>t-r.ans[r.ans.length-1]-.45).find(v=>v>=0&&v<1.8);conf.visible=w!==undefined;if(conf.visible){for(let i=0;i<120;i++){const a=rnd(i)*PI*2,s=(1+2.8*rnd(i+3))*(1-exp(-w*3));o.position.set(cos(a)*s*.85,-.4+sin(a)*s*1.2+.8*(1-exp(-w*4))-.9*w*w,2.0+1.6*rnd(i+11));o.rotation.set(w*5+i,w*4,i);o.scale.setScalar(cl(w*12)*(1-ei(w/1.8))+1e-3);o.updateMatrix();conf.setMatrixAt(i,o.matrix);}conf.instanceMatrix.needsUpdate=true;} }
  { const P=[['#ff9ac8','#ffabd2'],['#7ad7ff','#92dfff'],['#ffc94a','#ffd362'],['#ff9ac8','#ffabd2']],sw=[7.85,16.1,24.7];let i=0;sw.forEach(q=>{if(t>=q)i++;});const A=P[max(0,i-1)],Q=P[i],r=i?eo(seg(t,sw[i-1],sw[i-1]+.7))*1.9:9,g=bg.material.uniforms;g.a1.value.set(A[0]);g.a2.value.set(A[1]);g.b1.value.set(Q[0]);g.b2.value.set(Q[1]);g.r.value=r;g.t.value=t;g.w0.value=2*PI*3/T; }
  if(t>19.5&&t<20.9)shake=max(shake,.025);
  const zi=kf(t,[[1.4,0],[3.0,.35],[3.8,0],[8.0,0],[10,.35],[10.8,0],[16.2,0],[18.4,.4],[19.2,0],[20.9,0],[21.2,.35],[22.4,0]]);cam.position.set(.12*sin(2*PI*t/T*2)+shake*sin(t*91),1.55+shake*cos(t*77),14.9-1.1*zi);cam.lookAt(0,.34-.10*zi,0);cam.updateProjectionMatrix();
  R.render(scene,cam); text(t);
};
const FACE={
 duck:`<circle r="42" fill="#ffd21a"/><ellipse cy="13" rx="21" ry="10" fill="#ff7a10"/><circle cx="-15" cy="-9" r="7" fill="#1b1140"/><circle cx="15" cy="-9" r="7" fill="#1b1140"/>`,
 cat:`<path d="M-36 -14 L-34 -50 L-10 -34 Z M36 -14 L34 -50 L10 -34 Z" fill="#ff9a3c"/><circle r="38" fill="#ff9a3c"/><ellipse cy="15" rx="19" ry="12" fill="#fff3df"/><circle cx="-14" cy="-6" r="7" fill="#1b1140"/><circle cx="14" cy="-6" r="7" fill="#1b1140"/><path d="M-6 7 h12 l-6 8z" fill="#ff6f8f"/>`,
 lion:`<circle r="48" fill="#c2481d"/><circle r="33" fill="#ffb52e"/><ellipse cy="13" rx="17" ry="11" fill="#ffe6b0"/><circle cx="-12" cy="-6" r="6.5" fill="#1b1140"/><circle cx="12" cy="-6" r="6.5" fill="#1b1140"/><ellipse cy="7" rx="7" ry="5" fill="#3a1a18"/>`,
 wibbo:`<path d="M0 -36 q4 -12 8 -16" stroke="#16a394" stroke-width="6" fill="none"/><circle cx="10" cy="-55" r="9" fill="#ff9a2e"/><circle r="40" fill="#25c2ae"/><circle cx="-15" cy="-8" r="13" fill="#fff"/><circle cx="15" cy="-8" r="13" fill="#fff"/><circle cx="-13" cy="-7" r="6.5" fill="#1b1140"/><circle cx="13" cy="-7" r="6.5" fill="#1b1140"/><path d="M-14 13 q14 15 28 0z" fill="#8a1530"/>`};
function slots(t){ let g=''; EP.rounds.forEach((r,ri)=>{const st=[B.t1.t0+.35,B.t2.t0+.15,B.t3.t0+.1][ri],en=ri<2?r.end-.1:19.55; const n=r.order.length; let k=0; if(ri===2&&t>=B.ask.t0+.25&&t<24.75)k=spring(t-B.ask.t0-.25,16,7)*(1-ei(seg(t,24.5,24.75))); else if(t>=st&&t<en)k=spring(t-st,16,7)*(1-ei(seg(t,en-.2,en))); if(k<=0)return; const w=140,yy=478; for(let i=0;i<n;i++){const x=540+(i-(n-1)/2)*w,a=r.ans[i],sh=a!==undefined&&t>=a,q=r.ask[i],pu=q!==undefined&&t>=q&&t<q+.55?sin(PI*(t-q)/.55):0,first=ri===2&&t>=B.ask.t0&&i===0?.5+.5*sin(t*7):0,s=k*.92*(1+.22*pu+.12*first+(sh?.35*max(0,ring(t-a,15,6)):0)); g+=`<g transform="translate(${x},${yy}) scale(${s})"><circle r="68" fill="#1b1140"/><circle r="57" fill="${sh?'#ffffff':pu>.05||first>.5?'#ffe14d':'#ffffff'}"/>`+(sh?`<g transform="scale(.93) translate(0,3)">${FACE[r.order[i]]}</g>`:`<text y="29" font-family="Titan" font-size="82" text-anchor="middle" fill="#7a4bff">?</text>`)+`</g>`;} }); return g; }
function text(t){ const b=id=>EP.beats.find(b=>b.id===id).cap,r=EP.rounds; let g=slots(t);
  g+=cap(b('hook'),t,-1,1.55,225,170)+cap(b('hook'),t,T-.6,T+1,225,170,.05)+cap('WATCH!',t,1.65,3.2,250,200)+cap(b('t1'),t,B.t1.t0-.04,r[0].ans[0]-.05,215,150)+cap(b('y1'),t,B.y1.t0-.04,r[0].end,250,230)+cap('WATCH!',t,8.0,10.42,250,200)+cap(b('t2'),t,B.t2.t0-.04,r[1].ans[0]-.05,250,165)+cap(b('y2'),t,B.y2.t0-.04,r[1].end,250,150)+cap('FASTER!',t,16.25,18.62,250,195)+cap(b('t3'),t,B.t3.t0-.04,19.48,250,165)+cap(b('me3'),t,19.56,B.no.t0-.06,250,145)+stamp(t,B.no.t0,22.3,270)+cap(b('ask'),t,B.ask.t0-.04,T-.68,215,140);
  document.getElementById('s').innerHTML=g; }
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total; await loadFont(); build(); window.ready=true;};
window.loaded=true;
