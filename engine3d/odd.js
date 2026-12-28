// "Find the odd one": a crowd on steps. A lemon among the ducks, one sleeper at the party, and Wibbo in a sea of friends.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {FOODS} from './foods.js';
import {phys} from './things.js';
const FPS=30, G0=-3.55, RH=1.17, RZ=1.02, NR=5, NC=4, DX=1.13, GOAL=[13,6,14];
let R,scene,cam,bg,key,EP,TM,B,T,ws=[],ducks=[],ice,bulbs=[],conf,o=new THREE.Object3D(),c=new THREE.Color(),HOT=[540,960];
const M=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m); q.position.set(x,y,z); q.castShadow=true; q.receiveShadow=true; p.add(q); return q;};
const kf=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]))); return k[k.length-1][1]; };
const spot=i=>{const r=floor(i/NC),k=i%NC;return [(k-1.5)*DX+(r%2?.16:-.16),G0+r*RH,-r*RZ,r,k];};
const LOOK2=['strawberry','lemon','blueberry','watermelon','lemon','strawberry','ice','cloud','blueberry','jelly'], LOOK3=['jelly','ice','blueberry','jelly','watermelon','ice','cloud','jelly','ice','jelly'];
function build(){
  ({R,scene,cam,bg,key}=stage()); key.position.set(-4,9,11); const CL=['#ff5f9f','#ff9a3c','#ffd23d','#4fd07a','#3fb6ff'];
  for(let r=0;r<NR;r++){const m=phys(CL[r],{roughness:.35}),y=G0+r*RH;M(scene,new THREE.BoxGeometry(9,2.4,RZ),m,0,y-1.2,-r*RZ);const e=M(scene,new THREE.BoxGeometry(9,.09,.10),phys('#ffffff',{roughness:.3}),0,y-.02,-r*RZ+RZ/2);for(let i=0;i<11;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.055,14,10),new THREE.MeshBasicMaterial({toneMapped:false}));l.position.set((i-5)*.62,y-.32,-r*RZ+RZ/2+.03);scene.add(l);bulbs.push({l,i:i+r*2});}}
  for(let i=0;i<NR*NC;i++){const w=makeWibbo();scene.add(w.group);ws.push(w);if(i!==GOAL[0])ducks.push({d:makeDuck(scene),i});}
  ice=new THREE.Group();ice.add(FOODS.icecream());scene.add(ice);
  conf=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.02,.09),phys('#fff'),130);conf.frustumCulled=false;for(let i=0;i<130;i++)conf.setColorAt(i,c.setHSL(rnd(i),.95,.6));scene.add(conf);
}
window.render=function(t0){
  const RD=EP.rounds, SW=[7.0,14.4,24.95], k=t0<SW[0]?0:t0<SW[1]?1:t0<SW[2]?2:0, wrap=t0>=SW[2], t=wrap?t0-T:t0, bt=abs(sin(t0*PI*2)); let shake=0;
  const RV=RD[k][1], rv=t-RV, found=rv>=0, G=GOAL[k];
  // everyone drops into the steps and the next crowd pops up, row by row
  const sink=(r)=>{let s=0;SW.forEach(q=>{const a=q-.52+.055*r,b=q+.02+.055*r;s=max(s,ei(seg(t0,a,a+.26))*(1-(t0>=b?spring(t0-b,15,6.5):0)));});return s;};
  const show=(r)=>{let q=k;SW.forEach((x,i)=>{if(t0>=x-.24+.055*r&&t0<x+.02+.055*r)q=-1;});return q;};
  // ---- ducks ----
  ducks.forEach(({d,i})=>{const g=d.g,[x,y,z,r]=spot(i),on=k===0&&show(r)===0;g.visible=on;if(!on)return;const ph=rnd(i)*6,beat=abs(sin(t0*PI*2+(r%2)*PI/2)),s=sink(r),lk=found?1:0,[gx,gy]=spot(G),dir=Math.sign(gx-x)||0;g.scale.setScalar(.74);g.position.set(x,y+(found?.03:.13*beat)-1.35*s,z);g.rotation.set(0,lk?dir*.75*ease(seg(rv,.05+.02*r,.35)):.22*sin(t0*PI+ph*.2),found?0:.07*sin(t0*PI*2+(r%2)*PI));const qk=!found&&((t0*1.3+rnd(i+40)*3)%3)<.35?1:0;d.up.rotation.x=-.45*(qk||(lk&&rv<1.1?.9:0));d.dn.rotation.x=.55*(qk||(lk&&rv<1.1?.9:0));const w=found?(rv<1.2?1.2:.1):.55*beat;d.wl.rotation.z=-.15-w;d.wr.rotation.z=.15+w;d.h.rotation.set(-.06,0,.08*sin(t0*3+ph));});
  // ---- the ball friends ----
  ice.visible=false;
  ws.forEach((w,i)=>{ const [x,y,z,r]=spot(i),goal=i===G,sh=show(r),on=sh===k&&(k>0||goal); w.group.visible=on; if(!on)return; const s=sink(r),S=k===0?.37:.415,ph=rnd(i+7)*6,beat=abs(sin(t0*PI*2+(r%2)*PI/2)); let skin=k===0?'lemon':k===1?(goal?'jelly':LOOK2[(i*3+r)%10]):(goal?'teal':LOOK3[(i*3+r)%10]); if(k===1&&!goal&&skin==='jelly')skin='ice';
    const p={t:t0+ph,a:skin,b:skin,wipe:9,open:.30,wide:.50,curve:.24,lidU:.04,lidL:.20,brow:-.10,browY:.04,lx:.08*sin(t0*1.3+ph),ly:.04,pup:.56,aL:1.5+.8*sin(t0*PI*2+r),aR:1.5-.8*sin(t0*PI*2+r),ant:.16*sin(t0*PI*4+ph),sx:1,sy:1-.05*beat,S,rz:.09*sin(t0*PI*2+(r%2)*PI),rx:0,ry:.12*sin(t0+ph),hat:{},cheek:1,eye:1}; let yy=y+.02+1.3*S+.13*beat,zz=z,xx=x; if(((t0+ph*.7)%4.7)<.12&&!(goal&&found)&&!found)p.lidU=.98;
    if(found&&!goal){const [gx,gy]=spot(G),e=ease(seg(rv,.05+.02*r,.35));p.lx=.30*cl((gx-x)/1.4,-1,1)*e;p.ly=.24*cl((gy-y)/2,-1,1)*e;p.ry=.55*cl((gx-x)/1.6,-1,1)*e;p.rz=0;yy=y+.02+1.3*S+(k===1&&rv<.7?.22*abs(sin(rv*13)):0);p.open=rv<1.3?.45:.24;p.wide=rv<1.3?.32:.5;p.aL=p.aR=rv<1.3?2.3:1.0;p.sy=1;if(k===2&&t0>21.6){p.aL=p.aR=2.1+.4*sin(t0*PI*4+i);p.open=.5;p.wide=.54;yy+=.16*beat;}}
    if(goal&&k===0){ if(!found){p.open=.10;p.wide=.24;p.lidL=.05;p.brow=-.34;p.aL=p.aR=.8+.35*beat;p.lx=.18*sin(t0*2.2);p.pup=.50;p.ry=0;} else {p.S=S*(1+.32*spring(rv,14,6));yy=y+.02+1.3*p.S+.30*abs(sin(PI*seg(rv,0,.4)));zz=z+.42*eo(seg(rv,0,.3));p.lx=0;p.ry=0;p.rz=0;if(t0<B.qk.t0-.05){p.eye=1.16;p.pup=.40;p.open=.12;p.wide=.24;p.curve=-.02;p.brow=-.42;p.browY=.12;p.lidL=0;p.aL=p.aR=1.0;}else{p.open=.42;p.wide=.30;p.brow=-.2;p.aL=p.aR=1.5+.9*abs(sin(t0*13));p.lidL=.25;}} }
    if(goal&&k===1){ const wk=ease(seg(t0,12.35,12.5)); if(!found||wk<1){p.lidU=1;p.lidL=0;p.open=.09+.05*sin(t0*3);p.wide=.20;p.curve=.10;p.aL=p.aR=.45;p.rz=.30;p.ry=0;p.sy=.95+.03*sin(t0*3);p.ant=.8;yy=y+.02+1.3*S-.05;p.brow=0;} if(found){p.S=S*(1+.32*spring(rv,14,6));yy=y+.02+1.3*p.S+(wk>0?.42*abs(sin((t0-12.4)*9))*exp(-(t0-12.4)*2.6):0);zz=z+.42*eo(seg(rv,0,.3));} if(wk>=1){p.eye=lerp(1.20,1.02,seg(t0,12.8,13.4));p.pup=lerp(.34,.52,seg(t0,12.8,13.4));p.open=.5;p.wide=t0<13.2?.36:.54;p.aL=p.aR=t0<13.2?2.7:1.9+.4*sin(t0*13);p.lidL=t0<13.2?0:.3;p.lx=0;p.ry=0;p.rz=0;} }
    if(goal&&k===2){ const lick=.5+.5*sin(t0*7); p.ry=0;p.rz=.05*sin(t0*3.5); if(!found){p.aR=1.9;p.aL=.7;p.open=.18+.16*lick;p.wide=.32;p.lidU=.10;p.lidL=.38;p.lx=.16;p.ly=-.02;yy=y+.02+1.3*S+.04*beat;p.sy=1;} else {p.S=S*(1+.40*spring(rv,14,6));yy=y+.02+1.3*p.S+.30*abs(sin(PI*seg(rv,0,.4)));zz=z+.48*eo(seg(rv,0,.3));p.aR=1.9;p.aL=.8;if(t0<21.5){p.eye=1.14;p.pup=.42;p.open=.10;p.wide=.24;p.curve=-.02;p.brow=-.38;p.browY=.12;p.lidL=0;p.lx=.12*sin(rv*5);p.lidU=.04;}else{p.open=.5;p.wide=.56;p.lidL=.36;p.aL=2.2+.4*sin(t0*PI*4);p.lx=0;yy+=.14*beat;}}
      const f=p.S/S;ice.visible=true;ice.scale.setScalar(.40*f);ice.position.set(xx+.60*f*S/.415+(found?0:-.05*lick),yy+.17*f-1.35*s,zz+.36*f);ice.rotation.z=.18+(found?0:.12*lick); }
    p.x=xx;p.y=yy-1.35*s;p.sz=p.sx;w.pose(p);w.group.position.z=zz; });
  // ---- lights, confetti ----
  const ch=floor(t0*4);bulbs.forEach(({l,i})=>l.material.color.set((i+ch)%3===0?'#fffbe0':'#ffb04a'));
  { conf.visible=rv>=0&&rv<1.7;const [gx,gy,gz]=spot(G);if(conf.visible){for(let i=0;i<130;i++){const a=rnd(i)*PI*2,s=(.8+2.6*rnd(i+3))*(1-exp(-rv*3.4));o.position.set(gx+cos(a)*s,gy+.6+sin(a)*s-1.0*rv*rv,gz+1.0+1.8*rnd(i+11));o.rotation.set(rv*5+i,rv*4,i);o.scale.setScalar(cl(rv*12)*(1-ei(rv/1.7))+1e-3);o.updateMatrix();conf.setMatrixAt(i,o.matrix);}conf.instanceMatrix.needsUpdate=true;} if(rv>=0)shake=.05*exp(-rv*8); }
  { const P=[['#7a3df0','#8a4eff'],['#1f3fae','#2a4fc8'],['#ff9a1f','#ffab3d'],['#7a3df0','#8a4eff']];let i=0;SW.forEach(q=>{if(t0>=q-.1)i++;});const A=P[max(0,i-1)],Q=P[i],r=i?eo(seg(t0,SW[i-1]-.1,SW[i-1]+.6))*1.9:9,g=bg.material.uniforms;g.a1.value.set(A[0]);g.a2.value.set(A[1]);g.b1.value.set(Q[0]);g.b2.value.set(Q[1]);g.r.value=r;g.t.value=t0;g.w0.value=2*PI*3/T; }
  // ---- camera: slow push while you search, dive to the answer ----
  const E=RD.map((q,i)=>ease(seg(t0,q[1]+.05,q[1]+.75))*(1-ease(seg(t0,[6.35,13.75,21.5][i],[6.9,14.3,22.2][i])))), zi=max(...E), [gx,gy,gz]=spot(G), srch=found?0:.35*seg(t,RD[k][0]+.5,RV); const Y0=.28, tx=gx*.80, ty=gy+.75; cam.position.set(lerp(.10*sin(2*PI*t0/T*2),tx,zi)+shake*sin(t0*91),lerp(Y0+.9,ty+.55,zi)+shake*cos(t0*77),lerp(15.2-srch*.6,gz+7.4,zi));cam.lookAt(lerp(0,tx,zi),lerp(Y0-.28,ty+.12,zi),lerp(-1.4,gz,zi));cam.updateProjectionMatrix();cam.updateMatrixWorld();
  { const v=new THREE.Vector3(gx,gy+.62,gz+.4).project(cam);HOT=[540+v.x*540,960-v.y*960]; const f=.415*(k===2?1.40:1.32),c0=new THREE.Vector3(gx,gy+1.25*f,gz+.45).project(cam),e0=new THREE.Vector3(gx+f*1.95,gy+1.25*f,gz+.45).project(cam); HOT=[540+c0.x*540,960-c0.y*960,abs(e0.x-c0.x)*540]; }
  R.render(scene,cam); text(t0,k,rv);
};
function timer(t,k,rv){ const [a,b]=EP.rounds[k],st=b-3; if(t<st-.05||rv>=0||t>=24.9)return ''; const n=Math.ceil(b-t),u=(b-t)%1||1,p=1+.28*exp(-(1-u)*9),c=n===1?'#ff2f4d':n===2?'#ff9a1f':'#19c26b',s=spring(t-st+.05,16,7),L=2*PI*74; return `<g transform="translate(975,470) scale(${s*p*.66})"><circle r="98" fill="#1b1140"/><circle r="74" fill="none" stroke="#3a2d72" stroke-width="22"/><circle r="74" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${L*(b-t)/3} ${L}" transform="rotate(-90)"/><text y="34" font-family="Titan" font-size="96" text-anchor="middle" fill="#fff">${n}</text></g>`; }
function ringMark(t,k,rv){ if(rv<0||rv>1.55)return ''; const L=2*PI*190,u=eo(seg(rv,.05,.45)),o=1-seg(rv,1.25,1.55),z=HOT[2]/190; return `<g transform="translate(${HOT[0]},${HOT[1]}) rotate(-110) scale(${z},${z*.98})" opacity="${o}"><ellipse rx="190" ry="180" fill="none" stroke="#1b1140" stroke-width="${34/z}" stroke-dasharray="${L*u} ${L*1.2}" stroke-linecap="round"/><ellipse rx="190" ry="180" fill="none" stroke="#ffe14d" stroke-width="${19/z}" stroke-dasharray="${L*u} ${L*1.2}" stroke-linecap="round"/></g>`; }
function score(t){ let n=EP.rounds.filter(q=>t>=q[1]).length; if(t>24.8)n=0; let g=''; for(let i=0;i<3;i++){const on=i<n,v=on?t-EP.rounds[i][1]:0,s=on?1+.5*max(0,ring(v,15,6)):1; const P=[];for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,r=j%2?17:39;P.push(`${cos(a)*r},${sin(a)*r}`);} g+=`<g transform="translate(${74+92*i},470) scale(${s})"><polygon points="${P.join(' ')}" fill="${on?'#ffe14d':'#ffffff55'}" stroke="#1b1140" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/></g>`;} return g; }
function zz(t,k,rv){ if(k!==1||rv<0||t>12.45)return ''; let g='';for(let i=0;i<2;i++){const u=(rv*1.2+i*.5)%1;g+=`<text x="${HOT[0]+HOT[2]*.6+90*u}" y="${HOT[1]-HOT[2]*.7-110*u}" font-family="Titan" font-size="${60+50*u}" fill="#fff" stroke="#1b1140" stroke-width="14" paint-order="stroke" stroke-linejoin="round" opacity="${sin(PI*u)}">Z</text>`;}return g; }
function text(t,k,rv){ const b=id=>EP.beats.find(b=>b.id===id).cap; let g=ringMark(t,k,rv)+timer(t,k,rv)+score(t)+zz(t,k,rv);
  g+=cap(b('q1'),t,-1,4.85,225,170)+cap(b('q1'),t,T-.62,T+1,225,170,.05); for(const [q,e,z,y] of [['a1',6.02,155,250],['qk',7.1,205,250],['q2',11.95,175,225],['a2',14.3,175,250],['q3',19.25,180,225],['ask',T-.68,165,225]]) g+=cap(b(q),t,B[q].t0-.04,e,y,z);
  g+=stamp(t,B.no.t0,21.7,270); document.getElementById('s').innerHTML=g; }
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total; await loadFont(); build(); window.ready=true;};
window.loaded=true;
