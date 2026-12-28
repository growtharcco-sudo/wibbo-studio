// Shared parts for new 3D episode types: renderer, lights, sunburst backdrop with colour floods, 3D words, captions.
import * as THREE from 'three';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {TTFLoader} from './lib/TTFLoader.js';
import {Font} from './lib/FontLoader.js';
import {TextGeometry} from './lib/TextGeometry.js';
export const {sin,cos,PI,abs,exp,max,min,floor,round,sqrt}=Math;
export const cl=(x,a=0,b=1)=>max(a,min(b,x)), seg=(t,a,b)=>cl((t-a)/(b-a)), ease=x=>{x=cl(x);return x*x*(3-2*x)}, eo=x=>1-Math.pow(1-cl(x),3), ei=x=>Math.pow(cl(x),3), lerp=(a,b,u)=>a+(b-a)*u;
export const spring=(u,f=20,d=6)=>u<=0?0:1-exp(-d*u)*cos(f*u), ring=(u,f=22,d=6)=>u<0?0:exp(-d*u)*sin(f*u), rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453; return x-floor(x);};
export function stage(){
  const CV=document.getElementById('c'),VW=CV.width,VH=CV.height; const R=new THREE.WebGLRenderer({canvas:CV,antialias:true,preserveDrawingBuffer:true}); R.setPixelRatio(1); R.setSize(VW,VH,false);
  R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.NeutralToneMapping; R.toneMappingExposure=.95;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(32,VW/VH,.1,100);
  scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.5;
  const key=new THREE.DirectionalLight('#fff4e0',2.7); key.position.set(-4,9,7); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-5,right:5,top:7,bottom:-5,near:1,far:26}); key.shadow.radius=7; key.shadow.bias=-.0006; key.shadow.normalBias=.03; scene.add(key);
  scene.add(new THREE.HemisphereLight('#ffffff','#ffd0a0',.5)); const rim=new THREE.DirectionalLight('#ffffff',2.2); rim.position.set(5,4,-6); scene.add(rim); const rim2=new THREE.DirectionalLight('#ffe0ff',1.4); rim2.position.set(-6,3,-5); scene.add(rim2);
  const C=()=>({value:new THREE.Color()});
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a1:C(),a2:C(),b1:C(),b2:C(),r:{value:0},t:{value:0},w0:{value:.8},spot:{value:0},c:{value:new THREE.Vector2(0,.10)}},
   vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.999,1.);}',
   fragmentShader:`varying vec2 u;uniform vec3 a1,a2,b1,b2;uniform float r,t,w0,spot;uniform vec2 c;
    vec3 burst(vec3 A,vec3 B,vec2 p){float an=atan(p.x,p.y),d=length(p);float s=sin(an*16.+t*w0);vec3 k=mix(A,B,smoothstep(-.06,.06,s));k=mix(k,B*1.15,smoothstep(.75,.0,d)*.6);
      vec2 q=p*7.; vec2 ip=floor(q); vec2 f=fract(q)-.5; float a=atan(f.x,f.y)+t*w0*.5+ip.x; float st=.17*(1.+.42*cos(a*5.)); k=mix(k,mix(A,vec3(1.),.22),smoothstep(st+.02,st-.02,length(f))*smoothstep(.75,1.15,d)); return k;}
    void main(){vec2 p=(u-c)*vec2(.5625,1.);float an=atan(p.x,p.y);float R=r*(1.+.07*sin(an*7.+t*9.)+.05*sin(an*13.-t*7.));float d=length(p);
      vec3 k=mix(burst(a1,a2,p),burst(b1,b2,p),smoothstep(.006,-.006,d-R));k=mix(k,vec3(1.),smoothstep(.055,.0,abs(d-R-.03))*step(.01,r)*step(r,1.95));
      vec2 L=vec2(u.x*.5625,u.y-1.15); float g=0.; for(int i=0;i<3;i++){float a0=(float(i)-1.)*.42+.30*sin(t*w0*2.+float(i)*2.1); float aa=atan(L.x,-L.y)-a0; g+=smoothstep(.13,.04,abs(aa));} k+=vec3(.55,.45,1.)*g*.35*spot; gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
    }`})); bg.renderOrder=-10; bg.frustumCulled=false; scene.add(bg);
  return {R,scene,cam,bg,key};
}
export const loadFont=async()=>{await document.fonts.load('100px Titan'); return new Font(new TTFLoader().parse(await (await fetch('TitanOne.ttf')).arrayBuffer()));};
export function makeWord(scene,font,str,front,side,width=3.55,cap=1.25){
  const g=new THREE.Group(), L=[]; let x=0;
  const mf=new THREE.MeshPhysicalMaterial({color:front,roughness:.22,clearcoat:1,emissive:front,emissiveIntensity:.42}), ms=new THREE.MeshPhysicalMaterial({color:side,roughness:.4,clearcoat:.4});
  for(const ch of str){ if(ch===' '){x+=.38;continue;} const geo=new TextGeometry(ch,{font,size:1,depth:.30,curveSegments:10,bevelEnabled:true,bevelThickness:.07,bevelSize:.045,bevelSegments:5}); geo.computeBoundingBox(); const bb=geo.boundingBox, w=bb.max.x-bb.min.x; geo.translate(-(bb.min.x+bb.max.x)/2,-.36,-.15); const m=new THREE.Mesh(geo,[mf,ms]); m.castShadow=true; m.userData.x=x+w/2; x+=w+.05; g.add(m); L.push(m);}
  L.forEach(m=>m.userData.x-=x/2); g.userData={L,f:min(cap,width/x)}; g.visible=false; scene.add(g); return g;
}
export function showWord(g,t,t0,t1){ g.visible=t>=t0&&t<t1+.3; if(!g.visible)return; g.scale.setScalar(g.userData.f); g.userData.L.forEach((m,j)=>{const e=spring(seg(t,t0+j*.04,t0+j*.04+1),17,6.5), x=ei(seg(t,t1+j*.015,t1+.2+j*.015)); m.position.set(m.userData.x,lerp(-1.6,0,e)+.06*sin(t*PI*4-j*.8)+x*4,0); m.rotation.set(lerp(-1.6,0,e),.18*sin(t*3+j),.06*sin(t*PI*2+j)); m.scale.setScalar(max(.001,min(1.2,e)));}); }
const ctx=document.createElement('canvas').getContext('2d'), big=w=>/^[A-Z0-9?!']{2,}$/.test(w)||/^\d/.test(w)||w==='STOPS...';
export function cap(s,t,t0,t1,y=290,fs=122,gap=.07){ // pops in word by word; UPPERCASE words are yellow
  if(t<t0||t>=t1)return ''; const lines=s.split('|'), sz=(w,f)=>{const q=big(w)?f*1.12:f*.86; ctx.font=`${q}px Titan`; return [q,ctx.measureText(w).width];}; let n=0,g='';
  for(const l of lines){let w=0; for(const q of l.split(' ')){const [f,m]=sz(q,fs); w+=m+f*.26;} fs=min(fs,fs*960/w);}
  g+=`<g transform="translate(540,${y}) scale(${1-ei(seg(t,t1-.12,t1))})" font-family="Titan" text-anchor="middle" stroke-linejoin="round">`;
  lines.forEach((l,i)=>{let W=0; const ws=l.split(' ').map(w=>{const [f,q]=sz(w,fs), r={w,f,q,x:W}; W+=q+f*.26; return r;}); W-=ws.at(-1).f*.26; for(const r of ws){const u=t0<0?9:t-t0-n*gap; n++; if(u<0)continue; const e=spring(min(u,1),20,8); g+=`<g transform="translate(${-W/2+r.x+r.q/2},${i*fs*1.12}) scale(${e}) rotate(${(1-min(1,e))*-14})" font-size="${r.f}"><text y="9" stroke="#1b1140" stroke-width="26" fill="#1b1140">${r.w}</text><text stroke="#1b1140" stroke-width="20" fill="#1b1140">${r.w}</text><text fill="${big(r.w)?'#ffe14d':'#fff'}">${r.w}</text></g>`;}});
  return g+'</g>';
}
export function stamp(t,t0,t1,y=330){ if(t<t0||t>t1)return ''; const u=t-t0, s=lerp(3.4,1,ease(u/.13))*(1+.05*ring(u-.13,34,7)), o=1-ease(seg(t,t1-.2,t1)), two=(a)=>`<text ${a}>NO,</text><text y="180" ${a}>WIBBO!</text>`; return `<g transform="translate(540,${y}) rotate(-7) scale(${s})" opacity="${o*cl(u*12)}" font-family="Titan" text-anchor="middle" stroke-linejoin="round" font-size="178"><g transform="translate(0,10)">${two('stroke="#5a0010" stroke-width="58" fill="#5a0010"')}</g>${two('stroke="#fff" stroke-width="40" fill="#fff"')}${two('fill="#ff2340"')}</g>`; }
