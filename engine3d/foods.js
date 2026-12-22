// Toy foods. Each is about 1 unit across, centred on (0,0,0).
import * as THREE from 'three';
const phys=(c,r=.3,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.8,...o});
const M=(g,m)=>{const x=new THREE.Mesh(g,m); x.castShadow=true; return x;};
const lathe=(pts,seg=64)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(60).map(v=>{v.x=Math.max(v.x,0);return v;}),seg);
const leafG=(w,l)=>{const g=new THREE.SphereGeometry(1,20,14); g.scale(w,.02,l); g.translate(0,0,l*.9); const p=g.attributes.position; for(let i=0;i<p.count;i++){const z=p.getZ(i); p.setY(i,p.getY(i)-.35*z*z);} g.computeVertexNormals(); return g;};
const green=phys('#3aae42',.45,{side:THREE.DoubleSide});
export const FOODS={
 strawberry(){const g=new THREE.Group(), prof=[[0,-.56],[.16,-.50],[.36,-.18],[.45,.14],[.36,.36],[.15,.43],[0,.42]]; const L=lathe(prof); g.add(M(L,phys('#f0162f',.22)));
   const cv=new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))), seed=new THREE.SphereGeometry(1,10,8); seed.scale(.022,.036,.014); const im=new THREE.InstancedMesh(seed,phys('#ffd84d',.35),90); const o=new THREE.Object3D(); let k=0;
   for(let r=0;r<8;r++){const q=cv.getPoint(.12+r*.095), n=Math.max(4,Math.round(q.x*26)); for(let i=0;i<n&&k<90;i++){const a=(i+(r%2)*.5)/n*Math.PI*2; o.position.set(q.x*Math.sin(a)*1.005,q.y,q.x*Math.cos(a)*1.005); o.lookAt(q.x*Math.sin(a)*3,q.y+(r<3?-.5:.2),q.x*Math.cos(a)*3); o.updateMatrix(); im.setMatrixAt(k++,o.matrix);}} im.count=k; g.add(im);
   for(let i=0;i<7;i++){const l=M(leafG(.10,.20),green); l.position.y=.43; l.rotation.y=i/7*Math.PI*2; g.add(l);} const st=M(new THREE.CapsuleGeometry(.035,.14,6,12),green); st.position.y=.52; g.add(st); return g;},
 lemon(){const g=new THREE.Group(); const b=M(lathe([[0,-.60],[.07,-.57],[.12,-.48],[.33,-.28],[.41,0],[.33,.28],[.12,.47],[.06,.55],[0,.57]]),phys('#ffd60a',.32)); b.rotation.z=1.15; g.add(b); const l=M(leafG(.12,.24),green); l.position.set(-.46,.24,0); l.rotation.set(-.6,.8,0); g.add(l); return g;},
 watermelon(){const c=document.createElement('canvas'); c.width=1024;c.height=512; const x=c.getContext('2d'); x.fillStyle='#63c64f'; x.fillRect(0,0,1024,512); x.fillStyle='#125c26'; for(let i=0;i<9;i++){const X=i/9*1024+57; x.beginPath(); for(let y=0;y<=512;y+=8) x.lineTo(X+18*Math.sin(y*.05+i)+9*Math.sin(y*.13)+26,y); for(let y=512;y>=0;y-=8) x.lineTo(X+14*Math.sin(y*.05+i+.6)-9*Math.sin(y*.11)-26,y); x.fill();}
   const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; const g=new THREE.Group(); const s=new THREE.SphereGeometry(.52,64,48); s.scale(1,1.1,1); const b=M(s,phys('#ffffff',.2,{map:t})); b.rotation.z=.9; g.add(b); const st=M(new THREE.TorusGeometry(.10,.03,10,20,3.6),green); st.position.set(-.50,.42,0); g.add(st); return g;},
 blueberry(){const g=new THREE.Group(); g.add(M(new THREE.SphereGeometry(.40,48,36),phys('#4457de',.42,{sheen:1,sheenColor:new THREE.Color('#b9c6ff'),sheenRoughness:.4}))); for(let i=0;i<6;i++){const l=M(leafG(.09,.11),phys('#1d2680',.5,{side:THREE.DoubleSide})); l.position.y=.37; l.rotation.set(-.55,i/6*Math.PI*2,0,'YXZ'); g.add(l);} return g;},
};
