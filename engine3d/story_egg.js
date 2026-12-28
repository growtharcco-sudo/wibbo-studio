// "Whose Egg Is This?" scene 1: Wibbo finds a lost egg, keeps it warm, and asks Duck. Wide 16:9, film-style shots.
import * as THREE from 'three';
import {sin,cos,PI,abs,exp,max,min,floor,cl,seg,ease,eo,ei,lerp,spring,ring,rnd,stage,loadFont} from './core.js';
import {makeWibbo} from './wibbo3d.js';
import {makeDuck} from './duck.js';
import {phys} from './things.js';
import {V,M,E,meadow,egg,scarf,wagon,butterfly} from './meadow.js';
const FPS=30,S=.55,G=1.3*S,EX=4.95,EZ=.35,H=1.15; let R,scene,cam,bg,key,EP,TM,B,T,W,duck,world,eg,sc,wg,nest,flies=[],hearts;
const kf=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0]))); return k[k.length-1][1]; };
const lin=(t,k)=>{ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++) if(t<k[i][0]) return lerp(k[i-1][1],k[i][1],(t-k[i-1][0])/(k[i][0]-k[i-1][0])); return k[k.length-1][1]; };
// shots: start, camera from, look from, camera to, look to
const SH=[
 [0,   [-3.4,5.2,15],[-3.4,6.6,0],[-3.4,2.7,13],[-3.4,2.5,0]],
 [3.6, [-6.4,1.7,8.6],[-6.6,1.15,0],[-4.6,1.6,8.4],[-4.4,1.10,0]],
 [7.6, [-2.7,1.45,5.4],[-2.75,.98,-.4],[-2.65,1.40,4.8],[-2.65,1.0,-.4]],
 [10.2,[1.2,2.3,11.0],[1.6,1.9,-.5],[2.9,1.9,8.8],[3.2,1.45,-.4]],
 [14.2,[4.7,1.05,5.6],[3.95,.86,0],[4.6,1.0,5.0],[3.95,.88,0]],
 [16.7,[5.5,1.0,4.6],[5.45,.70,.3],[5.4,.80,3.9],[5.35,.64,.3]],
 [19.4,[4.1,1.35,6.3],[4.1,1.0,.2],[4.1,1.25,5.9],[4.1,.98,.2]],
 [24.8,[4.0,2.0,9.6],[4.2,1.7,-.4],[4.0,2.2,10.6],[4.2,1.9,-.4]],
 [27.7,[4.55,1.05,4.6],[4.35,.72,.2],[4.55,1.0,4.1],[4.38,.74,.2]],
 [31.0,[4.4,1.2,5.4],[4.35,.72,.2],[4.5,1.05,4.6],[4.4,.74,.2]],
 [35.0,[4.0,1.0,4.3],[4.1,.82,.1],[4.0,1.0,3.9],[4.1,.84,.1]],
 [37.5,[8.4,1.9,9.0],[8.0,1.25,0],[10.4,1.7,8.6],[10.0,1.15,0]],
 [40.2,[12.6,1.5,6.9],[12.4,.92,0],[12.6,1.4,6.3],[12.5,.90,0]],
 [43.1,[11.5,1.35,6.6],[11.6,1.1,.1],[11.5,1.45,6.6],[11.6,1.28,.1]],
 [47.1,[11.6,1.2,6.1],[11.75,.92,.2],[11.6,1.15,5.7],[11.75,.92,.2]],
 [51.1,[12.6,1.0,4.6],[12.35,.86,0],[12.6,1.0,4.2],[12.35,.88,0]],
 [53.8,[11.6,1.35,6.4],[11.6,1.0,.1],[11.6,1.15,4.9],[11.55,.98,.1]] ];
function build(){
  ({R,scene,cam,bg,key}=stage()); bg.visible=false; key.color.set('#fff0d2'); key.shadow.mapSize.set(3072,3072); Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-7,near:1,far:40}); key.shadow.camera.updateProjectionMatrix(); scene.add(key.target);
  world=meadow(scene); eg=egg(H,'#fff1d8','#7fc8f2'); scene.add(eg); sc=scarf(); scene.add(sc); wg=wagon(); scene.add(wg);
  nest=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.018,.34,3,5),phys('#8fce52',{roughness:.9,clearcoat:0}),170);{const o=new THREE.Object3D();for(let i=0;i<170;i++){const a=rnd(i)*PI*2,r=.36+.20*rnd(i+3);o.position.set(EX+cos(a)*r,.05+.10*rnd(i+5),EZ+sin(a)*r);o.rotation.set((rnd(i+1)-.5)*1.2,a,PI/2+(rnd(i+2)-.5)*1.1);o.updateMatrix();nest.setMatrixAt(i,o.matrix);}}nest.castShadow=nest.receiveShadow=true;scene.add(nest);
  flies=['#ff8fc0','#ffd23d','#8fb8ff'].map(k=>{const b=butterfly(k);scene.add(b);return b;}); W=makeWibbo(); scene.add(W.group); duck=makeDuck(scene); duck.g.visible=true;
}
// where Wibbo stands, and how far he has walked
const WX=[[3.6,-8.6],[7.3,-3.35],[10.2,-3.35],[10.21,-1.6],[13.5,3.35],[19.4,3.35],[20.0,3.62],[22.5,3.62],[22.8,3.30],[27.7,3.30],[27.71,3.68],[37.5,3.68],[37.51,6.4],[40.2,10.9],[40.21,11.9],[40.9,13.05],[99,13.05]];
window.render=function(t){
  const lip=TM.lips[min(TM.lips.length-1,Math.round(t*FPS))]||0, x=lin(t,WX), x2=lin(t+.05,WX), v=abs(x2-x)<.5?(x2-x)/.05:0, wk=cl(abs(v)/1.2), ph=x*3.6; world.tick(t);
  let sh=SH[0],e=T; for(let i=0;i<SH.length;i++) if(t>=SH[i][0]){sh=SH[i];e=SH[i+1]?SH[i+1][0]:T;} const u=sh[0]===0?ease(seg(t,.0,2.6)):lerp(seg(t,sh[0],e),ease(seg(t,sh[0],e)),.5), mix=(a,b)=>a.map((q,i)=>lerp(q,b[i],u)), cp=mix(sh[1],sh[3]),cl0=mix(sh[2],sh[4]); cam.fov=30; cam.position.set(cp[0]+.02*sin(t*.9),cp[1]+.015*sin(t*1.2),cp[2]); cam.lookAt(...cl0); cam.updateProjectionMatrix(); key.target.position.set(cl0[0],0,0); key.position.set(cl0[0]-6,11,9);
  // ---- Wibbo ----
  const talk=B.w1&&['w1','w2','w3','w4','w5','w6','w7','w8'].some(k=>t>=B[k].t0-.05&&t<B[k].t1+.1);
  const p={t,a:'teal',b:'teal',wipe:9,open:.10,wide:.42,curve:.22,lidU:.04,lidL:.12,brow:-.10,browY:.02,lx:.05,ly:0,pup:.56,aL:.55,aR:.55,ant:.10*sin(t*3)+.16*wk*sin(ph*2),sx:1,sy:1+.012*sin(t*2.6),S,rz:.05*wk*sin(ph),rx:0,ry:0,hat:{},cheek:1,eye:1}; let turn=wk>.02?1.05:.25, y=G+.05*wk*abs(sin(ph)), z=t>27.7&&t<37.5?.05:.15;
  for(const m of [1.9,5.2,8.9,12.3,15.9,21.0,25.6,29.6,30.4,34.2,36.4,38.6,42.3,44.6,46.0,48.4,50.4,52.8,55.6,56.9]) if(t>m&&t<m+.16) p.lidU=max(p.lidU,sin(PI*seg(t,m,m+.16)));
  if(t>3.6&&t<7.4){p.lidL=.26;p.open=.22;p.wide=.5;p.lx=.1;}
  if(t>=7.3&&t<10.2){turn=lerp(1.05,.62,ease(seg(t,7.3,7.8)));p.aR=1.9+.45*sin(t*11)*seg(t,7.8,8.0);p.lx=.22;p.ly=.06;p.lidL=.28;p.rz=.05*sin(t*3);}
  if(t>=12.6&&t<14.2){p.lx=.28;p.ly=-.12;p.lidL=.05;p.eye=1.05;}
  if(t>=13.5&&t<19.4){turn=.78;p.lx=.20;p.ly=-.18;p.lidL=.02;p.eye=1.0+.10*spring(seg(t,14.2,15),16,6);p.pup=.50;p.brow=-.30;p.browY=.12;p.wide=.30;p.curve=.05;p.rz=-.09*ease(seg(t,15.4,16));}
  if(t>=19.4&&t<21.7){turn=.80;p.lx=.24;p.ly=-.12;p.lidL=.30;p.aR=1.6+.5*sin(t*11);p.rx=.10;}
  if(t>=21.7&&t<24.8){const j=t-22.45;turn=.72;p.lx=.24;p.ly=-.14;p.eye=1.10;p.pup=.42;p.lidL=0;p.brow=-.34;p.browY=.16;p.wide=.34;p.curve=.0;if(j>0){y+=.55*max(0,sin(PI*cl(j/.42)));p.aL=p.aR=lerp(.55,2.3,cl(j*9))-1.2*ease(seg(t,23.6,24.4));p.sy=1-.16*ring(j-.42,18,6);p.sx=2-p.sy;}}
  if(t>=24.8&&t<27.7){const q=sin((t-24.8)*2.0);turn=.1+.75*q;p.lx=.22*q;p.ly=.02;p.brow=.02;p.curve=-.02;p.wide=.30;p.aR=1.75+.12*sin(t*5);p.rz=.04*q;}
  if(t>=27.7&&t<31){turn=.85;p.lx=.22;p.ly=-.16;p.brow=.24;p.browY=.06;p.lidU=max(p.lidU,.18);p.wide=.36;p.curve=.08;p.aR=1.42+.14*sin(t*5);p.rz=-.10;}
  if(t>=31&&t<35){turn=lerp(.3,.82,ease(seg(t,31.2,31.8)));p.lx=.20;p.ly=-.12;p.lidL=.34;p.wide=.5;p.curve=.26;p.aL=.7;p.aR=lerp(.7,2.3,ease(seg(t,31.5,32.0)))-.95*ease(seg(t,32.3,32.9));p.open=.2*seg(t,33,33.3);}
  if(t>=35&&t<37.5){turn=.34;p.lx=.16;p.ly=-.08;p.lidL=.26;p.wide=.46;p.aL=1.1+.2*sin(t*4);p.aR=1.5+.12*sin(t*4);p.brow=.05;}
  if(t>=37.5&&t<40.2){p.lidL=.30;p.open=.25;p.wide=.52;p.lx=.05;}
  if(t>=40.2&&t<43.1){turn=lerp(1.05,.70,ease(seg(t,40.7,41.1)));p.lx=.20;p.aR=1.6+.25*sin(t*8);p.lidL=.22;}
  if(t>=43.1&&t<51.1){turn=lerp(.7,-.62,ease(seg(t,43.1,43.6)));p.lx=-.18;p.ly=-.04;p.wide=.36;p.curve=.12;if(t>47.0){p.brow=.14;p.curve=-.02;}}
  if(t>=51.1&&t<53.8){turn=-.05+.35*sin((t-51.1)*1.5);p.lx=.15*sin((t-51.1)*1.8);p.ly=.12;p.brow=-.22;p.browY=.10;p.lidL=0;p.aL=p.aR=1.15+.25*ease(seg(t,52.3,52.8));p.rz=.10*ease(seg(t,51.4,52.0));p.wide=.34;p.curve=.04;}
  if(t>=53.8){turn=-.18;p.lx=.03;p.ly=.02;p.aL=.8;p.aR=1.9+.12*sin(t*4);p.rz=-.08*sin(t*1.6);p.lidL=.22;p.wide=.46;}
  if(talk){p.open=.06+.58*lip;p.wide=lerp(p.wide,.40,.5);} p.open=min(p.open,.62);
  p.x=x;p.y=y;p.sz=p.sx;W.pose(p);W.group.position.z=z;W.group.rotation.y=turn; const f=(F,o)=>{F.position.z=.22+.42*wk*sin(ph+o);F.position.y=-1.10+.26*wk*max(0,cos(ph+o));F.rotation.x=-.35*wk*sin(ph+o);};f(W.fL,0);f(W.fR,PI); W.group.visible=t>3.55;
  // ---- wagon rolls behind him; he leaves it by the path while he looks at the egg ----
  { const cut=t>=37.5, lx=cut?1.75:1.72, gx=t<13.6?x-lx:cut?min(x-lx,11.3):1.63, gz=.15; wg.visible=t>3.55; wg.position.set(gx,.012*wk*abs(sin(ph*2)),gz); const {wh,hd}=wg.userData; wh.forEach(q=>q.rotation.z=-gx/.21); const held=(t<13.6||cut&&t<41.2), a=[.72,.45,0], b=held?[x-gx-.52,.62+.05*wk*sin(ph),.10]:[1.42,.10,0], d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); hd.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); hd.scale.y=d; hd.quaternion.setFromUnitVectors(V(0,1,0),V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()); if(held)W.armL.rotation.z=-1.05; }
  // ---- egg ----
  let ep, er=0, WO=[[21.65,.20],[22.15,.13],[29.55,.05],[33.2,.09],[55.7,.12],[56.3,.12]]; { for(const [a,k] of WO) er+=k*ring(t-a,19,4.2); if(t>28.2&&t<32.2) er+=.018*sin(t*46)*(seg(t,28.2,28.6)-seg(t,31.8,32.2)); const cart=t>=37.5; ep=cart?[wg.position.x,.50+.02*wk*abs(sin(ph*2)),.15]:[EX,.045,EZ]; if(cart)er+=.03*wk*sin(ph*2); const du=seg(t,45.2,45.7)*(1-seg(t,46.7,46.9)); er+=.09*sin((t-45.6)*9)*du*seg(t,45.6,45.8); eg.position.set(...ep); eg.rotation.set(0,cart?.2:0,er); const pop=abs(er)*.10; eg.scale.set(1+pop,1-pop,1+pop); }
  // ---- scarf: around Wibbo, then a gift for the egg ----
  { const k=ease(seg(t,31.95,32.6)), wy=y-.84*S*p.sy, a=V(x,wy,z), b=V(ep[0],ep[1]+.40*H,ep[2]), q=a.clone().lerp(b,k); q.y+=.62*sin(PI*k); sc.visible=t>3.55; sc.position.copy(q); sc.scale.setScalar(lerp(1.0,.94,k)); sc.rotation.set(0,lerp(turn,-.35,k),lerp(p.rz*.6,er,k)+.5*sin(PI*k)); sc.userData.tl.rotation.z=.12+.14*sin(t*3)*.5+.35*wk*(1-k)*sin(ph)-.3*ring(t-32.6,16,5); if(k>=1){sc.position.x+=-er*.40*H;} }
  // ---- duck ----
  { const g=duck.g; let dx=14.75,dy=.02,dz=.45,ry=-.75,rz=0,w=.15,bk=0,hx=0,hz=0,hy=0; const EGX=11.3; if(t>41.7&&t<43.1){hz=.15*sin(t*4);bk=.4*abs(sin(t*9))*(1-seg(t,42.2,42.4));} if(t>=43.1){ dx=lin(t,[[43.1,12.35],[43.9,12.12],[44.5,10.62],[45.2,10.62]]); dz=lin(t,[[43.1,1.0],[45,1.0]]); const s=t<44.5?1:0; dy=.02+.05*s*abs(sin(t*13)); rz=.10*s*sin(t*13); ry=t<43.9?-1.0:t<44.5?-1.3:.65; hx=t>44.5?.10:-.05; hz=t>44.5?.30*sin((t-44.5)*7):0; }
    if(t>=45.2){const j=seg(t,45.2,45.65);dx=lerp(10.62,EGX,j)-er*1.0;dy=lerp(.02,.50+H-.05,j)+.45*sin(PI*j);dz=lerp(1.0,.15,j);ry=lerp(.65,0,j);w=1.3*abs(sin(t*14));rz=er*1.4;hz=-er*2;bk=.35;} if(t>=46.7){const j=seg(t,46.7,47.1);dx=lerp(EGX,10.15,j);dy=lerp(.50+H-.05,.02,j*j)+.25*sin(PI*j)*(1-j);dz=lerp(.15,.85,j);w=1.4;rz=.5*sin(PI*j);ry=.45*j;} if(t>=47.1){dx=10.15;dy=.02-.0;dz=.85;ry=.45;w=.15;rz=0;const q=t-47.1;hy=q<1.5?.55*sin(q*9)*(1-seg(q,1.0,1.5)):0;bk=q<.7?.7*abs(sin(q*9)):0;hx=q>1.8?-.35*ease(seg(q,1.8,2.3)):0;ry=q>1.8?lerp(.45,.9,ease(seg(q,1.8,2.3))):.45;if(t>=51.1){dx=10.25;ry=.3;hx=-.08;hz=.12*sin(t*2);} if(t>=53.8){hz=.2*sin(t*1.6);}}
    g.visible=t>37.4; g.position.set(dx,dy,dz); g.scale.set(.58,.58*(1-.14*ring(t-47.1,18,6)*(t>47.1?1:0)),.58); g.rotation.set(0,ry,rz); duck.h.rotation.set(hx,hy,hz); duck.up.rotation.x=-.45*bk; duck.dn.rotation.x=.5*bk; duck.wl.rotation.z=-w; duck.wr.rotation.z=w; }
  // ---- friendly flowers and butterflies ----
  world.flowers.forEach((q,i)=>{const hi=ease(seg(t,8.0,8.5))*(1-ease(seg(t,10,10.4)));q.g.rotation.z=.05*sin(t*1.8+i)+.16*hi*sin(t*7+i*1.4);q.hd.rotation.set(0,-.35*hi,.05*sin(t*2.2+i*2)+.14*hi*sin(t*7+i));q.g.scale.setScalar(1+.05*hi*abs(sin(t*7+i)));});
  flies.forEach((b,i)=>{const cx=cl0[0]+[-1.9,2.3,.8][i],s=t*.8+i*2.1;b.position.set(cx+.8*sin(s),1.7+.5*sin(s*1.7)+.25*i,-.9+.6*cos(s*1.1));b.rotation.set(-.4,.6*cos(s),.2*sin(s*2));b.scale.setScalar(.95);b.userData.w.forEach((q,j)=>q.rotation.y=(j?-1:1)*(.2+1.0*abs(sin(t*13+i))));});
  if(t>=16.7&&t<19.4) W.group.visible=sc.visible=wg.visible=false; // the egg has this shot to itself
  R.render(scene,cam); text(t);
};
const word=(s,x,y,f,fill,side,t,a,b)=>{ if(t<a||t>=b)return '';let g='',ctx=word.c||(word.c=document.createElement('canvas').getContext('2d'));ctx.font=`${f}px Titan`;let w=0;const L=[...s].map(c=>{const q=ctx.measureText(c).width;const o=w;w+=q;return [c,o+q/2];});L.forEach(([c,o],i)=>{if(c===' ')return;const k=spring(seg(t,a+i*.035,a+i*.035+1.1),13,6)*(1-ei(seg(t,b-.35,b))),yy=y+4*sin(t*2.4+i*.6);g+=`<g transform="translate(${x-w/2+o} ${yy}) scale(${max(0,k)})" font-family="Titan" font-size="${f}" text-anchor="middle"><text y="${f*.36+f*.06}" fill="${side}" stroke="${side}" stroke-width="${f*.20}" stroke-linejoin="round">${c}</text><text y="${f*.36}" fill="${fill}" stroke="#fff" stroke-width="${f*.09}" stroke-linejoin="round" paint-order="stroke">${c}</text></g>`;});return g; };
function text(t){ let g=word('Whose Egg',960,330,190,'#ff4a5e','#3a2f5c',t,.45,3.55)+word('Is This?',960,560,190,'#ff9d1f','#3a2f5c',t,.75,3.55)+word('egg',1420,330,170,'#ff4a5e','#3a2f5c',t,B.n3.t0+.45,19.3)+word('What do you think?',960,150,118,'#ff4a5e','#3a2f5c',t,B.n8.t0+.35,57.2);
  const f=max(1-ease(seg(t,0,.5)),ease(seg(t,57.2,57.9))); if(f>0) g+=`<rect width="1920" height="1080" fill="#fff6e2" opacity="${f}"/>`; document.getElementById('s').innerHTML=g; }
window.setData=async(ep,tm)=>{EP=ep;TM=tm;B=tm.beats;T=tm.total;await loadFont();build();window.ready=true;};
window.loaded=true;
