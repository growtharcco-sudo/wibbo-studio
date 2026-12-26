// "Can he fit?": foam walls with holes. Star, tall, flat, and one that was only ever made for the duck.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont,cap,stamp} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {phys} from './things.js';
const FPS=30, G0=-2.85, WX=-.28, DX=1.72, S0=.80, APP=2.75, GLASS=10.1, SLIDE=21.0, BACK=21.75;
let R,scene,cam,bg,key,EP,TM,B,T,W,duck,lem,walls=[],bulbs,strip,conf,o=new THREE.Object3D(),c=new THREE.Color();
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const M=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m); q.position.set(x,y,z); q.castShadow=true; q.receiveShadow=true; p.add(q); return q;};
const kf=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]))); return k[k.length-1][1]; };
const poly=(P)=>{const h=new THREE.Path();h.setFromPoints(P.map(q=>new THREE.Vector2(q[0],q[1])));return h;};
const smooth=(P,n=140,t=.5)=>new THREE.CatmullRomCurve3(P.map(q=>V(q[0],q[1],0)),true,'catmullrom',t).getPoints(n).slice(0,-1).map(q=>[q.x,q.y]);
const arch=(x,w,h)=>{const L=[[x-w,.02]];for(let i=0;i<=24;i++){const a=PI-i/24*PI;L.push([x+cos(a)*w,h-w+sin(a)*w]);}L.push([x+w,.02]);return L;};
const HOLE=[
 ()=>{const L=[];for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?1.20:2.08;L.push([WX+cos(a)*r,1.72+sin(a)*r]);}const P=[];for(let i=0;i<10;i++){const a=L[i],b=L[(i+1)%10],z=L[(i+9)%10],k=i%2?.12:.20;for(let j=0;j<=6;j++){const u=j/6,p0=[lerp(a[0],z[0],k),lerp(a[1],z[1],k)],p2=[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];P.push([(1-u)**2*p0[0]+2*u*(1-u)*a[0]+u*u*p2[0],max(.03,(1-u)**2*p0[1]+2*u*(1-u)*a[1]+u*u*p2[1])]);}}return P;},
 ()=>arch(WX,.98,4.75),
 ()=>{const w=1.42,h=1.42,r=.50,L=[[WX-w,.02]];for(let i=0;i<=10;i++){const a=PI-i/10*PI/2;L.push([WX-w+r+cos(a)*r,h-r+sin(a)*r]);}for(let i=0;i<=10;i++){const a=PI/2-i/10*PI/2;L.push([WX+w-r+cos(a)*r,h-r+sin(a)*r]);}L.push([WX+w,.02]);return L;},null];
const DUCKH=()=>smooth([[-.42,.05],[.40,.05],[.62,.32],[.86,.62],[.60,.70],[.40,.78],[.44,1.02],[.36,1.30],[.10,1.46],[-.18,1.40],[-.34,1.18],[-.62,1.12],[-.70,.96],[-.38,.86],[-.52,.62],[-.60,.36]],150).map(q=>[DX-.02+q[0]*.92,max(.03,q[1]*1.05)]);
function build(){
  ({R,scene,cam,bg,key}=stage()); key.position.set(-4,9,10);
  const fl=phys('#3b2a9c',{roughness:.35}); M(scene,new THREE.BoxGeometry(6.2,.5,44),fl,0,G0-.25,-14); for(const s of [-1,1]){M(scene,new THREE.BoxGeometry(.24,.34,44),phys('#ffd23d',{roughness:.25}),s*2.95,G0+.10,-14);}
  strip=[];for(let i=0;i<22;i++){const q=M(scene,new THREE.BoxGeometry(5.2,.02,.5),phys(['#ff4f9f','#38c6ff','#ffd23d','#5fe08a'][i%4],{roughness:.35}),0,G0+.012,0);q.castShadow=false;strip.push(q);}
  const pad=M(scene,new THREE.CylinderGeometry(1.25,1.30,.08,64),phys('#ffffff',{roughness:.3}),WX,G0+.03,0);M(scene,new THREE.CylinderGeometry(1.08,1.08,.09,64),phys('#ff3f7f',{roughness:.3}),WX,G0+.035,0);
  const COL=[['#ffb21f','#ff8a1f'],['#38c6ff','#2f8dff'],['#5fe08a','#2fc46a'],['#ff6fb0','#ff3f8f']];
  for(let i=0;i<4;i++){const g=new THREE.Group(),W0=2.42,H=5.35,r=.35,s=new THREE.Shape();s.moveTo(-W0,0);s.lineTo(W0,0);s.lineTo(W0,H-r);s.quadraticCurveTo(W0,H,W0-r,H);s.lineTo(-W0+r,H);s.quadraticCurveTo(-W0,H,-W0,H-r);s.lineTo(-W0,0);if(HOLE[i])s.holes.push(poly(HOLE[i]().reverse()));s.holes.push(poly((i<3?arch(DX,.52,1.20):DUCKH()).reverse()));
    const ge=new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelOffset:-.05,bevelSegments:4,curveSegments:24});ge.translate(0,0,-.275);const mt=new THREE.MeshPhysicalMaterial({roughness:.55,clearcoat:.15});mt.onBeforeCompile=q=>{q.uniforms.ca={value:new THREE.Color(COL[i][0])};q.uniforms.cb={value:new THREE.Color(COL[i][1])};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform vec3 ca,cb;').replace('#include <color_fragment>',`#include <color_fragment>
      float k=(vP.x+vP.y)*.95;float w=fwidth(k)*1.2;float st=smoothstep(.5-w,.5+w,abs(fract(k)-.5)*2.);vec3 cc=mix(ca,cb,st);if(abs(vP.z)<.30&&abs(vP.z)<.255)cc=mix(cc,vec3(1.),.72);diffuseColor.rgb=cc;`);};mt.customProgramCacheKey=()=>'wall'+i;M(g,ge,mt);
    const rim=(P)=>{const cv=new THREE.CatmullRomCurve3(P.map(q=>V(q[0],q[1],0)),false,'catmullrom',.02);const q=M(g,new THREE.TubeGeometry(cv,P.length*3,.055,10,false),phys('#ffffff',{roughness:.3}),0,0,.30);q.castShadow=false;};if(HOLE[i]){const P=HOLE[i]();rim(i===0?[...P,P[0]]:P);}{const P=i<3?arch(DX,.52,1.20):DUCKH();rim(i<3?P:[...P,P[0]]);} scene.add(g);walls.push(g);}
  bulbs=[];for(const s of [-1,1])for(let i=0;i<13;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),new THREE.MeshBasicMaterial({toneMapped:false}));l.position.set(s*2.95,G0+.36,3-i*1.6);scene.add(l);bulbs.push({l,i});}
  W=makeWibbo();scene.add(W.group);duck=makeDuck(scene);duck.g.visible=true;
  conf=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.02,.09),phys('#fff'),110);conf.frustumCulled=false;for(let i=0;i<110;i++)conf.setColorAt(i,c.setHSL(rnd(i),.95,.6));scene.add(conf);
}
window.render=function(t){
  const H=EP.hits, lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, bt=abs(sin(t*PI*2)); let shake=0; const CY=.35;
  // ---- walls ----
  walls.forEach((g,i)=>{const v=t-H[i],vis=v>-APP&&v<1.15;g.visible=vis;if(!vis)return;let z=v<0?-15.5*(1-Math.pow(1+v/APP,1.0)):0,y=0;const rise=eo(seg(v,-APP,-APP+.5));if(i<3){if(v>=0)z=2.0*eo(seg(v,0,.42));y=-6.6*ei(seg(v,.38,1.0));}else{if(v>=0)z=GLASS-.55?lerp(0,6.4,eo(seg(v,0,.34))):0;y=-9.5*ei(seg(v,.42,1.05));}g.position.set(0,G0+.02+y-6*(1-rise),z);g.rotation.x=v<0?.03*sin(v*9):0;});
  // ---- moving floor, bulbs ----
  const run=H.some(h=>t>h-APP&&t<h)?1:0; strip.forEach((q,i)=>{const L=22*1.6,u=((i*1.6+t*L/T*4)%L);q.position.z=4.5-L+u;}); const ch=floor(t*5);bulbs.forEach(({l,i})=>l.material.color.set((i+ch)%4===0?'#fffbe0':(run?'#ff5a2a':'#ff9d1e')));
  // ---- Wibbo ----
  const p={t,a:'teal',b:'teal',wipe:9,open:.24,wide:.48,curve:.22,lidU:.04,lidL:.10,brow:-.10,browY:.04,lx:0,ly:.04,pup:.56,aL:.8,aR:.8,ant:.12*sin(t*PI*4),sx:1,sy:1,S:S0,rz:0,rx:0,ry:0,hat:{},cheek:1,eye:1}; let x=WX,z=0,y=0,hop=.09*bt; for(const m of [1.3,6.2,10.7,23.6]) if(t>m&&t<m+.15) p.lidU=max(p.lidU,sin(PI*seg(t,m,m+.15)));
  const hold=(a,h)=>ease(seg(t,a,a+.28))*(1-ease(seg(t,h+.42,h+.62))), A=hold(B.p1.t0+.55,H[0]), Q=hold(B.p2.t0+.45,H[1]), F=hold(B.p3.t0+.45,H[2]); const near=h=>seg(t,h-1.3,h)*(t<h+.05?1:0);
  if(A>0){p.aL=p.aR=lerp(.8,1.95,A);p.kick=.9*A;p.sy=1+.06*A+.10*ring(t-B.p1.t0-.75,17,6)*(t>B.p1.t0+.75?1:0);p.open=.45;p.wide=.55;p.lidL=.2;hop*=1-A;}
  if(Q>0){p.sy=lerp(1,1.62,Q)+.10*ring(t-B.p2.t0-.7,15,5)*(t>B.p2.t0+.7?1:0);p.sx=lerp(1,.68,Q);p.aL=p.aR=lerp(.8,2.95,Q);p.open=.16;p.wide=.30;p.ly=.25;p.lidL=.18;hop*=1-Q;}
  if(F>0){p.rx=-.30*F;p.sy=lerp(1,.46,F)+.05*ring(t-B.p3.t0-.7,17,6)*(t>B.p3.t0+.7?1:0);p.sx=lerp(1,1.22,F);p.aL=p.aR=lerp(.8,1.55,F);p.open=.10;p.wide=.50;p.lidL=.25;p.ant=1.1*F;hop*=1-F;}
  for(const h of H.slice(0,3)){const n=near(h);if(n>0){p.eye=1+.12*n;p.pup=lerp(.56,.46,n);x+=.012*sin(t*62)*n;}const v=t-h-.5;if(v>0&&v<1.15){p.open=max(.5,lip*.85);p.wide=.56;p.lidL=.35;p.curve=.26;p.aL=p.aR=2.3+.4*sin(t*PI*6);hop=.55*sin(PI*seg(v,0,.42))+.30*sin(PI*seg(v,.45,.8));p.rz=.10*sin(t*9);}}
  // the fourth wall was never for him
  const h4=H[3]; if(t>=B.p4.t0&&t<h4){const u=t-B.p4.t0;p.ry=t<16.2?0:.0;p.lx=.12*sin(u*3);p.open=.14;p.wide=.28;p.brow=-.30;p.rz=.06*sin(u*4);if(t>16.05&&t<17.05){const k=floor((t-16.05)/.25)%4;const f=.9;if(k===0){p.aL=p.aR=1.95;p.kick=.8;}else if(k===1){p.sy=1.45;p.sx=.74;p.aL=p.aR=2.9;}else if(k===2){p.sy=.55;p.sx=1.18;}else{p.aL=2.6;p.aR=.5;p.rz=.3;}p.lx=.2;hop=0;}if(t>=17.0){p.eye=1.18;p.pup=.38;p.open=max(.40,lip*.85);p.wide=.46;p.curve=-.10;p.brow=-.46;p.browY=.13;p.lidL=0;p.aL=p.aR=2.5+.2*sin(t*24);p.lx=0;x+=.025*sin(t*64);hop=.05*abs(sin(t*22));}}
  let glass=0; if(t>=h4&&t<BACK-.02){const v=t-h4,f=eo(seg(v,0,.34)),sl=t<19.0?0:1.05*Math.pow(seg(t,19.0,SLIDE+.15),1.6)*1.9;glass=f;z=lerp(0,GLASS,f);const camY=.62;const cy=lerp(G0+1.3*S0,camY-.18-sl,f);p.S=lerp(S0,.62,f);p.sx=lerp(1,1.20,f)+.10*ring(v-.32,20,5)*(v>.32?1:0);p.sy=lerp(1,1.0,f)-.08*ring(v-.32,20,5)*(v>.32?1:0);p.aL=2.35;p.aR=2.1;p.eye=1.16;p.pup=.34;p.lx=.10*sin(t*2.2);p.ly=-.05;p.open=.34;p.wide=.62;p.curve=-.02;p.brow=-.36;p.lidL=.0;p.rz=.16*f-.10*seg(t,19,SLIDE);p.kick=.5;x=lerp(WX,.02,f);y=cy;hop=0;p.ant=.5;p.sz=.34;if(t>=SLIDE+.3)y-=9*(t-SLIDE-.3)**2*2;p.x=x;p.y=y;W.pose(p);W.group.position.z=z;W.group.visible=y>-3.2;}
  else { if(t>=BACK-.02){const v=t-BACK,f=seg(v,-.02,.42);y=6.5*(1-f*f);const w=v-.42;if(w<0){p.sy=1.14;p.sx=.93;p.aL=p.aR=2.7;p.open=.5;}else{p.sy=1-.24*ring(w,17,5);p.sx=2-p.sy;if(w<.9){p.lx=.12*cos(t*11);p.ly=.12*sin(t*11);p.lidU=.15;p.lidL=.2;p.open=.14;p.wide=.3;}else{p.open=.45;p.wide=.54;p.lidL=.3;const k=1-ease(seg(t,25.2,25.9)),cy=floor((t-23.05)/.62)%3,u=((t-23.05)/.62)%1,e=min(1,sin(PI*u)*1.7)*k;if(cy===0){p.aL=p.aR=lerp(.8,1.95,e);p.kick=.8*e;p.sy=1+.06*e;}else if(cy===1){p.sy=lerp(1,1.45,e);p.sx=lerp(1,.76,e);p.aL=p.aR=lerp(.8,2.9,e);}else{p.sy=lerp(1,.52,e);p.sx=lerp(1,1.18,e);p.aL=p.aR=lerp(.8,1.5,e);}hop*=1-e;}}if(w<0||w>.9)0;p.open=lerp(p.open,.24,ease(seg(t,25.3,25.95)));p.lidL=lerp(p.lidL,.10,ease(seg(t,25.3,25.95)));p.wide=lerp(p.wide,.48,ease(seg(t,25.3,25.95)));}
    p.sz=min(1.05,p.sx);p.x=x;p.y=y+G0+.07+1.3*S0*(1+(p.sy-1)*(p.sy>1?.20:.62))+hop;W.pose(p);W.group.position.z=z;W.group.visible=true;if(t>=BACK+.40)shake=max(shake,.07*exp(-(t-BACK-.4)*8)); }
  if(t>=h4+.05)shake=max(shake,.12*exp(-(t-h4-.05)*6)*(t<h4+1?1:0));
  // ---- the duck always fits ----
  { const g=duck.g,n4=t>=16&&t<h4+1.2,ch=H.some((h,i)=>i<3&&t>h+.5&&t<h+1.7)||t>19.2&&t<21.6;let y1=G0+.03+.04*bt+(ch?.22*bt:0);g.position.set(DX,y1,0);g.scale.setScalar(.66);g.rotation.set(0,n4?.95:-.45,0);const w=ch?1.2*bt:n4?.0:.1,b=ch?bt:0;duck.wl.rotation.z=-.15-w;duck.wr.rotation.z=.15+w;duck.up.rotation.x=-.45*b;duck.dn.rotation.x=.5*b;duck.h.rotation.set(t>h4&&t<21.5?-.15:-.12,.1*sin(t*2),.05*sin(t*3)); }
  // ---- confetti for each fit ----
  { const j=H.slice(0,3).findLastIndex(h=>t>=h+.45),v=j>=0?t-H[j]-.45:9;conf.visible=v<1.6;if(conf.visible){for(let i=0;i<110;i++){const s=i%2?1:-1,e=1-exp(-v*3.2),a=.6+1.2*rnd(i);o.position.set(s*2.6-s*cos(a)*3.2*rnd(i+3)*e,G0+.4+sin(a)*5.4*rnd(i+6)*e-1.5*v*v,.8+1.8*rnd(i+9));o.rotation.set(v*6+i,v*5,i);o.scale.setScalar(cl(v*12)*(1-ei(v/1.6))+1e-3);o.updateMatrix();conf.setMatrixAt(i,o.matrix);}conf.instanceMatrix.needsUpdate=true;} }
  // ---- colours, camera ----
  { const P=[['#6a3df0','#7a4cff'],['#ff5f9f','#ff74ad'],['#ff9a1f','#ffaa35'],['#12a7c9','#1fb6d8'],['#6a3df0','#7a4cff']],sw=[H[0]+.45,H[1]+.45,H[2]+.45,BACK];let i=0;sw.forEach(q=>{if(t>=q)i++;});const A1=P[max(0,i-1)],Q1=P[i],r=i?eo(seg(t,sw[i-1],sw[i-1]+.7))*1.9:9,g=bg.material.uniforms;g.a1.value.set(A1[0]);g.a2.value.set(A1[1]);g.b1.value.set(Q1[0]);g.b2.value.set(Q1[1]);g.r.value=r;g.t.value=t;g.w0.value=2*PI*3/T; }
  const zi=kf(t,[[1.8,0],[4.4,.55],[4.9,.55],[5.5,0],[6.8,0],[9.0,.45],[9.5,.45],[10.1,0],[11.2,0],[13.4,.6],[13.9,.6],[14.5,0],[16.2,0],[18.0,.5],[18.2,.5],[18.35,0]]),fy=t<6?-.9:t<10.5?-.3:t<15?-1.6:-1.0; cam.position.set(.12*sin(2*PI*t/T*2)+shake*sin(t*91),lerp(.62,fy+.9,zi)+shake*cos(t*77),14.7-2.4*zi);cam.lookAt(0,lerp(.12,fy+.55,zi),0);cam.updateProjectionMatrix();
  R.render(scene,cam); text(t);
};
function icon(t,k,a,b){ if(t<a||t>b)return ''; const s=spring(t-a,16,7)*(1-ei(seg(t,b-.18,b)))*(1+.05*sin(t*PI*4)); return `<g transform="translate(150,520) scale(${s})"><circle r="104" fill="#1b1140"/><circle r="90" fill="#fff"/>${k}</g>`; }
const man=(d)=>`<g stroke="#ff3f7f" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none">${d}</g>`;
function text(t){ const b=id=>EP.beats.find(b=>b.id===id).cap,H=EP.hits; let g='';
  g+=cap(b('hook'),t,-1,B.p1.t0-.1,225,200)+cap(b('hook'),t,T-.55,T+1,225,200,.05); for(const [k,e,z,y] of [['p1',4.95,150,250],['y1',6.55,230,250],['p2',9.55,190,250],['y2',10.95,230,250],['p3',13.95,190,250],['y3',15.2,215,250],['p4',17.02,180,225],['oh',18.2,215,250],['ask',T-.6,150,225]]) g+=cap(b(k),t,B[k].t0-.04,e,y,z);
  g+=cap('SPLAT!',t,H[3]+.30,B.no.t0-.06,250,205)+stamp(t,B.no.t0,21.2,270);
  g+=icon(t,man('<circle cx="0" cy="-48" r="15" fill="#ff3f7f"/><path d="M0 -26 V12 M-50 -34 L0 -14 L50 -34 M-38 58 L0 12 L38 58"/>'),B.p1.t0+.3,H[0]+.1)+icon(t,man('<circle cx="0" cy="-34" r="15" fill="#ff3f7f"/><path d="M0 -10 V26 M-16 -66 L-13 -22 L0 -6 L13 -22 L16 -66 M-9 66 L0 26 L9 66"/>'),B.p2.t0+.3,H[1]+.1)+icon(t,man('<circle cx="-46" cy="24" r="15" fill="#ff3f7f"/><path d="M-22 30 H28 M28 30 L62 38 M-14 34 L-26 50 M4 34 L-6 50"/>'),B.p3.t0+.3,H[2]+.1);
  document.getElementById('s').innerHTML=g; }
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total; await loadFont(); build(); window.ready=true;};
window.loaded=true;
