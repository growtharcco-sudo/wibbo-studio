// Marble-run physics for "Wibbo Race". Tries many starts and keeps an exciting, honest race. node race_sim.mjs out.json [tries]
import fs from 'fs';
const R=.42, HW=2.2, G=11, FIN=-47, H=1/480, FPS=30;
let s0=1; const rnd=()=>{s0=(s0*16807)%2147483647; return s0/2147483647;};
export const track=()=>{ const seg=[],peg=[],spin=[];
  const S=(x1,y1,x2,y2,r=.13,e=.25,k='ramp')=>seg.push({x1,y1,x2,y2,r,e,k}), P=(x,y,r=.17,e=.5,k='peg')=>peg.push({x,y,r,e,k});
  S(-HW-.13,4,-HW-.13,FIN-3,.13,.35,'wall'); S(HW+.13,4,HW+.13,FIN-3,.13,.35,'wall');
  for(let i=0;i<6;i++){const y=-2.2-i*1.45; if(i%2)P(0,y),P(-HW,y,.32),P(HW,y,.32); else P(-.75,y),P(.75,y);}
  let y=-11.4; for(let i=0;i<4;i++){const d=i%2?-1:1; S(-d*HW,y,d*.85,y-1.45); y-=2.5;}          // zigzag slides
  spin.push({x:0,y:-23.0,L:1.18,n:2,w:3.1,r:.13},{x:0,y:-25.9,L:1.18,n:2,w:-3.6,r:.13});            // windmills
  S(-HW,-28.0,-.95,-29.7); S(HW,-28.0,.95,-29.7);                                                    // funnel
  P(0,-31.9,.50,1.15,'bump'); P(-2.2,-33.7,.60,1.15,'bump'); P(2.2,-33.7,.60,1.15,'bump'); P(0,-35.8,.42,1.15,'bump');
  S(-HW,-37.2,.80,-38.8); S(HW,-39.8,-.80,-41.4);
  P(-.8,-43.2),P(.8,-43.2),P(0,-44.7,.20);
  S(-3,FIN-2.6,3,FIN-2.6,.2,.3,'floor');
  return {seg,peg,spin,R,HW,FIN}; };
function sim(seed,rec){ s0=seed; for(let i=0;i<5;i++)rnd(); const T=track(), N=4, b=[]; const ph=[rnd()*6,rnd()*6];
  for(let i=0;i<N;i++) b.push({x:(i-1.5)*1.0,y:0,vx:(rnd()-.5)*.9,vy:0,a:0,w:0,fin:0,stuck:0});
  const F=[],ev=[]; let t=0, lead=-1, chg=0, last=[0,0,0,0];
  const hit=(p,nx,ny,pen,e,svx,svy,kind,ref)=>{ p.x+=nx*pen;p.y+=ny*pen; const vx=p.vx-svx,vy=p.vy-svy, vn=vx*nx+vy*ny; if(vn<0){const tx=-ny,ty=nx, vt=vx*tx+vy*ty-0, e2=kind==='bump'?Math.min(6,Math.max(e,3.2/-vn)):-vn>.8?e:0; const jn=-(1+e2)*vn; p.vx+=jn*nx;p.vy+=jn*ny; const slip=vt+p.w*R*-1; const jt=Math.max(-.25*jn,Math.min(.25*jn,-slip/3)); p.vx+=jt*tx;p.vy+=jt*ty; p.w+=-jt*2/R*-1*-1; p.w+=(vt/R-p.w)*.06; if(-vn>1.3&&rec) ev.push([+t.toFixed(3),b.indexOf(p),kind,+(-vn).toFixed(2),ref]); } };
  while(t<30){ 
    for(const p of b){ p.vy-=G*H; p.vx*=1-.05*H; p.vy*=1-.30*H; p.x+=p.vx*H;p.y+=p.vy*H;p.a+=p.w*H; }
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const p=b[i],q=b[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy); if(d<2*R&&d>0){const nx=dx/d,ny=dy/d,pen=(2*R-d)/2; p.x-=nx*pen;p.y-=ny*pen;q.x+=nx*pen;q.y+=ny*pen; const v=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny; if(v<0){const J=-.75*v; p.vx-=J*nx;p.vy-=J*ny;q.vx+=J*nx;q.vy+=J*ny; if(-v>1.5&&rec)ev.push([+t.toFixed(3),i,'ball',+(-v).toFixed(2),j]);}}}
    const cap=(p,x1,y1,x2,y2,r,e,sv,k,ref)=>{const dx=x2-x1,dy=y2-y1,u=Math.max(0,Math.min(1,((p.x-x1)*dx+(p.y-y1)*dy)/(dx*dx+dy*dy))),cx=x1+dx*u,cy=y1+dy*u,ex=p.x-cx,ey=p.y-cy,d=Math.hypot(ex,ey); if(d<R+r&&d>1e-6){const [a,c]=sv?sv(cx,cy):[0,0]; hit(p,ex/d,ey/d,R+r-d,e,a,c,k,ref);}};
    for(const p of b){ T.seg.forEach((s,i)=>{ if(Math.min(s.y1,s.y2)-1>p.y||Math.max(s.y1,s.y2)+1<p.y)return; cap(p,s.x1,s.y1,s.x2,s.y2,s.r,s.e,null,s.k,i);}); T.peg.forEach((g,i)=>{const ex=p.x-g.x,ey=p.y-g.y,d=Math.hypot(ex,ey); if(d<R+g.r) hit(p,ex/d,ey/d,R+g.r-d,g.e,0,0,g.k,i);});
      T.spin.forEach((g,i)=>{ if(Math.abs(p.y-g.y)>2)return; for(let k=0;k<g.n;k++){const a=ph[i]+g.w*t+k*Math.PI/g.n,c=Math.cos(a)*g.L,s=Math.sin(a)*g.L; cap(p,g.x-c,g.y-s,g.x+c,g.y+s,g.r,.35,(x,y)=>[-g.w*(y-g.y),g.w*(x-g.x)],'spin',i);}});
      if(!p.fin&&p.y<FIN) p.fin=t; }
    const f=Math.floor(t*FPS+1e-9); if(F.length<=f){ F.push(b.map(p=>[+p.x.toFixed(3),+p.y.toFixed(3),+p.a.toFixed(3)])); const o=b.map((p,i)=>i).sort((i,j)=>b[i].y-b[j].y); if(o[0]!==lead&&b[o[1]].y-b[o[0]].y>.35&&!b[o[0]].fin){ if(lead>=0)chg++; lead=o[0]; }}
    t+=H; if(b.every(p=>p.fin)&&t>Math.max(...b.map(p=>p.fin))+2.2) break; }
  const fin=b.map(p=>p.fin); return {fin,chg,F,ev,ph,T}; }
if(process.argv[2]){ let best=null; const n=+process.argv[3]||400, tm=[]; for(let s=1;s<=n;s++){ const r=sim(s*7919%99991+3), o=[...r.fin].sort((a,b)=>a-b); if(r.fin.some(x=>!x)) {tm.push('X');continue;} tm.push(o[0]); const gap=o[1]-o[0]; const sc=r.chg*1.2-Math.abs(o[0]-14)*1.1-Math.abs(gap-.28)*4-Math.max(0,o[3]-o[0]-2.6)*1.5; if(!best||sc>best.sc) best={sc,seed:s*7919%99991+3}; }
  const ok=tm.filter(x=>x!=='X').sort((a,b)=>a-b); console.log('all finished',ok.length,'of',n,'first place time min/med/max',ok[0],ok[ok.length>>1],ok.at(-1)); const r=sim(best.seed,1); console.log(best,r.fin,'lead changes',r.chg);
  fs.writeFileSync(process.argv[2],JSON.stringify({seed:best.seed,fps:FPS,track:r.T,phase:r.ph,fin:r.fin,frames:r.F,events:r.ev})); 
  let L=-1; r.F.forEach((f,i)=>{const o=[0,1,2,3].sort((a,b)=>f[a][1]-f[b][1]); if(i%15===0) console.log((i/30).toFixed(1),o.join(''),f.map(p=>p[1].toFixed(1)).join(' '));}); }
