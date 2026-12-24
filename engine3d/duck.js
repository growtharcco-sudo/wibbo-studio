// The duck: a 3D toy with a beak that opens and flapping wings.
import * as THREE from 'three';
export function makeDuck(scene){
  const g=new THREE.Group(), y=new THREE.MeshPhysicalMaterial({color:'#ffd21a',roughness:.35,clearcoat:.6}), or=new THREE.MeshPhysicalMaterial({color:'#ff7a10',roughness:.35,clearcoat:.6}), k=new THREE.MeshPhysicalMaterial({color:'#120c1c',roughness:.08,clearcoat:1}), wh=new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false}), S=new THREE.SphereGeometry(1,40,30);
  const add=(p,m,x,Y,z,a,b,c)=>{const q=new THREE.Mesh(S,m); q.position.set(x,Y,z); q.scale.set(a,b,c); q.castShadow=true; p.add(q); return q;};
  add(g,y,0,.44,-.04,.52,.42,.55); const tail=add(g,y,0,.66,-.56,.18,.2,.24); tail.rotation.x=-.6; const h=new THREE.Group(); h.position.set(0,.98,.10); g.add(h); add(h,y,0,0,0,.40,.38,.38);
  const wing=s=>{const w=new THREE.Group(); w.position.set(s*.47,.56,0); add(w,y,s*.06,-.12,0,.12,.27,.32); g.add(w); return w;}; const wl=wing(-1),wr=wing(1);
  for(const s of [-1,1]){add(h,k,s*.17,.08,.325,.085,.11,.05); add(h,wh,s*.17-.025,.125,.375,.03,.035,.014); add(g,or,s*.24,.03,.22,.19,.05,.25); const c=add(h,new THREE.MeshPhysicalMaterial({color:'#ff9a4a',roughness:.6}),s*.29,-.07,.25,.07,.05,.04);}
  const up=new THREE.Group(),dn=new THREE.Group(); up.position.set(0,-.05,.30); dn.position.copy(up.position); h.add(up,dn); add(up,or,0,.02,.14,.20,.055,.19); add(dn,or,0,-.03,.11,.16,.04,.15);
  const tuft=add(h,y,.02,.40,-.02,.06,.14,.06); tuft.rotation.z=-.3; g.visible=false; scene.add(g); return {g,h,up,dn,wl,wr};
}
