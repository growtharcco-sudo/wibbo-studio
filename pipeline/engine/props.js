// Props, icons and text blocks. Drawn exactly as in the first two Wibbo episodes.
// Every icon is centred on (0,0) and fits inside about 240 x 240, so it sits in a thought bubble or callout.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=cl(x);return x*x*(3-2*x)};
const eob=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const lerp=(a,b,u)=>a+(b-a)*u, seg=(t,a,b)=>cl((t-a)/(b-a));
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
const NAVY='#1d2b53', YEL='#ffd23f', TEAL='#2ec4b6', PINK='#ff7b9c', ORANGE='#ff8a3d', RED='#e63946', BLUE='#4d96ff', GREEN='#3fa34d';

function duck(p){ // local origin = body centre
  const fl=p.flap||0, bl=p.blink?0.12:1;
  return `<g>
   <ellipse cx="-118" cy="55" rx="34" ry="62" fill="#ffc21a" transform="rotate(${20+fl},-100,20)"/><ellipse cx="118" cy="55" rx="34" ry="62" fill="#ffc21a" transform="rotate(${-20-fl},100,20)"/>
   <ellipse cx="0" cy="70" rx="125" ry="108" fill="#ffd93b"/>
   <path d="M-12 -168 Q-30 -210 -2 -200 Q0 -232 22 -200 Q46 -206 26 -166Z" fill="#ffc21a"/>
   <circle cx="0" cy="-80" r="92" fill="#ffd93b"/>
   <ellipse cx="-34" cy="-98" rx="14" ry="${18*bl}" fill="#1d2b53"/><ellipse cx="34" cy="-98" rx="14" ry="${18*bl}" fill="#1d2b53"/>
   ${p.blink?'':'<circle cx="-38" cy="-104" r="5" fill="#fff"/><circle cx="30" cy="-104" r="5" fill="#fff"/>'}
   <ellipse cx="0" cy="-54" rx="44" ry="${22+10*(p.open||0)}" fill="#ff8a3d"/><path d="M-40 -54 Q0 -40 40 -54" fill="none" stroke="#d96a1f" stroke-width="5" stroke-linecap="round"/>
   <circle cx="-64" cy="-58" r="14" fill="#ff9aa8" opacity=".6"/><circle cx="64" cy="-58" r="14" fill="#ff9aa8" opacity=".6"/>
  </g>`;
}
function foot(w){return `<g transform="rotate(${w})"><rect x="-10" y="-8" width="20" height="80" rx="10" fill="#ff8a3d"/><path d="M0 60 L-46 104 Q-22 96 -14 112 Q0 98 14 112 Q22 96 46 104 Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="10" stroke-linejoin="round"/></g>`}
function tuft(){return `<path d="M-30 6 Q-56 -70 -12 -44 Q-4 -104 22 -44 Q62 -66 34 6Z" fill="#ffd93b" stroke="#ffc21a" stroke-width="6" stroke-linejoin="round"/>`}
function star(x,y,r,rot,col='#fff'){return `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M0 ${-r} L${r*0.22} ${-r*0.22} L${r} 0 L${r*0.22} ${r*0.22} L0 ${r} L${-r*0.22} ${r*0.22} L${-r} 0 L${-r*0.22} ${-r*0.22}Z" fill="${col}"/></g>`}

// ---- toothbrush kit (episode 2) ----
function brush(x,y,rot,blob){ // origin = bristle head centre, handle extends along +x
  return `<g transform="translate(${x},${y}) rotate(${rot})">
   <rect x="30" y="-14" width="250" height="28" rx="14" fill="#4d96ff"/><rect x="40" y="-14" width="230" height="9" rx="4.5" fill="#fff" opacity=".35"/>
   <rect x="-48" y="-18" width="86" height="36" rx="14" fill="#4d96ff"/>
   <g>${[-36,-22,-8,6,20].map(bx=>`<rect x="${bx}" y="-52" width="11" height="36" rx="4" fill="#fff"/><rect x="${bx}" y="-52" width="11" height="12" rx="4" fill="#9be7ff"/>`).join('')}</g>
   ${blob||''}</g>`;
}
function paste(r){ // soft-serve pile above the bristles; r = size
  if(r<=1) return '';
  if(r<22) return `<g transform="translate(-6,-60)"><circle r="${r}" fill="#e9fff6"/><circle r="${r*0.62}" cx="${-r*0.2}" cy="${-r*0.2}" fill="#7fe0c4"/></g>`;
  let g=`<g transform="translate(-6,-50)">`;
  for(const [k,dy] of [[1,0],[0.78,-0.55],[0.56,-1.0],[0.34,-1.36]]){g+=`<ellipse cx="0" cy="${dy*r}" rx="${r*k}" ry="${r*k*0.55}" fill="#e9fff6"/><path d="M${-r*k*0.9} ${dy*r} Q0 ${dy*r+r*k*0.35} ${r*k*0.9} ${dy*r}" fill="none" stroke="#7fe0c4" stroke-width="${Math.max(6,r*k*0.18)}" stroke-linecap="round"/>`;}
  g+=`<path d="M-6 ${-1.36*r-r*0.3} q10 ${-r*0.25} 22 ${-r*0.05}" fill="none" stroke="#e9fff6" stroke-width="${r*0.14}" stroke-linecap="round"/>`;
  return g+`</g>`;
}
function tube(x,y,rot,sq){return `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M-70 -34 L60 -24 Q74 0 60 24 L-70 34 Z" fill="#fff" transform="scale(1,${1-0.35*sq})"/><rect x="-74" y="-36" width="14" height="72" rx="4" fill="#e63946"/><rect x="60" y="-14" width="28" height="28" rx="6" fill="#4d96ff"/><path d="M-40 -10 L30 -8" stroke="#4d96ff" stroke-width="10" stroke-linecap="round"/><path d="M-40 10 L20 9" stroke="#e63946" stroke-width="8" stroke-linecap="round"/></g>`}

// ---- the mystery egg (episode 1) ----
const EGG="M0 -280 C 150 -280 220 -60 220 60 C 220 205 122 280 0 280 C -122 280 -220 205 -220 60 C -220 -60 -150 -280 0 -280Z";
const ZIG=[[-260,-20],[-170,-70],[-110,-5],[-50,-65],[10,-5],[70,-65],[130,-5],[190,-60],[260,-20]];
function eggBody(){
  return `<path d="${EGG}" fill="#fff4dc"/>
   <g clip-path="url(#eggc)"><ellipse cx="-90" cy="-120" rx="48" ry="40" fill="#2ec4b6"/><ellipse cx="110" cy="-30" rx="40" ry="34" fill="#ff7b9c"/><ellipse cx="-120" cy="90" rx="36" ry="30" fill="#ffd23f"/>
   <ellipse cx="60" cy="170" rx="50" ry="40" fill="#2ec4b6"/><ellipse cx="40" cy="-210" rx="30" ry="26" fill="#ffd23f"/><ellipse cx="180" cy="110" rx="34" ry="30" fill="#ff7b9c"/>
   <path d="M-220 60 C-220 205 -122 280 0 280 C60 280 110 262 150 228 C60 250 -120 220 -160 20Z" fill="#f1dcb4" opacity=".55"/></g>
   <ellipse cx="-80" cy="-170" rx="34" ry="60" fill="#fff" opacity=".7" transform="rotate(24,-80,-170)"/>`;
}
const EGG_DEFS=`<clipPath id="eggc"><path d="${EGG}"/></clipPath>
   <clipPath id="topc"><path d="M-300 -400 L300 -400 L${ZIG.slice().reverse().map(q=>q.join(' ')).join(' L')} Z"/></clipPath>
   <clipPath id="botc"><path d="M-300 400 L300 400 L${ZIG.slice().reverse().map(q=>q.join(' ')).join(' L')} Z"/></clipPath>`;

// ---- icon library (thought bubbles, callouts, things Wibbo holds) ----
const ICONS={
 carrot:()=>`<g><path d="M-8 -70 Q-40 -120 -24 -70Z M0 -72 Q0 -135 14 -72Z M10 -70 Q48 -116 26 -66Z" fill="#3fa34d" stroke="#3fa34d" stroke-width="10" stroke-linejoin="round"/><path d="M-42 -66 L42 -66 Q36 20 0 96 Q-36 20 -42 -66Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="12" stroke-linejoin="round"/><path d="M-20 -30 L6 -30 M-6 6 L20 6 M-12 40 L8 40" stroke="#d96a1f" stroke-width="7" stroke-linecap="round"/></g>`,
 bus:()=>`<g><rect x="-110" y="-62" width="220" height="112" rx="26" fill="#ffd23f"/><rect x="-92" y="-44" width="52" height="42" rx="8" fill="#cfefff"/><rect x="-28" y="-44" width="52" height="42" rx="8" fill="#cfefff"/><rect x="36" y="-44" width="56" height="42" rx="8" fill="#cfefff"/><rect x="-110" y="12" width="220" height="12" fill="#1d2b53"/><circle cx="-60" cy="54" r="26" fill="#2b2d42"/><circle cx="60" cy="54" r="26" fill="#2b2d42"/><circle cx="-60" cy="54" r="10" fill="#cbd3df"/><circle cx="60" cy="54" r="10" fill="#cbd3df"/></g>`,
 duck:()=>`<g transform="translate(0,20) scale(.5)">${duck({})}</g>`,
 pea:()=>`<g transform="scale(2.6)"><circle r="22" fill="#7cc95a"/><circle cx="-7" cy="-7" r="7" fill="#b9ec9a"/></g>`,
 egg:()=>`<g transform="scale(.36)">${eggBody()}</g>`,
 toothbrush:()=>`<g transform="translate(-62,40) rotate(-35) scale(.62)">${brush(0,0,0,paste(13))}</g>`,
 toothpaste:()=>`<g transform="scale(1.5)">${tube(0,0,-20,0)}</g>`,
 apple:()=>`<g><path d="M0 -62 Q4 -96 22 -108" fill="none" stroke="#7a4a22" stroke-width="10" stroke-linecap="round"/><path d="M8 -80 Q46 -110 66 -76 Q34 -64 8 -80Z" fill="#3fa34d"/><path d="M0 -58 C-40 -84 -96 -60 -92 0 C-88 60 -44 96 0 80 C44 96 88 60 92 0 C96 -60 40 -84 0 -58Z" fill="#e63946"/><ellipse cx="-46" cy="-24" rx="14" ry="26" fill="#fff" opacity=".45" transform="rotate(20,-46,-24)"/></g>`,
 banana:()=>`<g><path d="M-96 -40 Q-80 70 30 74 Q96 70 104 30 Q40 44 -10 20 Q-60 -4 -74 -54Z" fill="#ffd23f" stroke="#e6b400" stroke-width="8" stroke-linejoin="round"/><path d="M-96 -40 L-84 -62" stroke="#7a4a22" stroke-width="12" stroke-linecap="round"/><path d="M-60 0 Q-20 50 60 52" fill="none" stroke="#e6b400" stroke-width="6" stroke-linecap="round"/></g>`,
 ball:()=>`<g><circle r="92" fill="#ff7b9c"/><path d="M-92 0 Q0 -40 92 0" fill="none" stroke="#fff" stroke-width="16"/><path d="M-80 46 Q0 10 80 46" fill="none" stroke="#ffd23f" stroke-width="16"/><ellipse cx="-36" cy="-52" rx="20" ry="12" fill="#fff" opacity=".5" transform="rotate(-25,-36,-52)"/></g>`,
 sun:()=>`<g>${[...Array(10)].map((_,i)=>{const a=i*PI/5;return `<path d="M${70*cos(a-0.12)} ${70*sin(a-0.12)} L${108*cos(a)} ${108*sin(a)} L${70*cos(a+0.12)} ${70*sin(a+0.12)}Z" fill="#ffb21a"/>`}).join('')}<circle r="66" fill="#ffd23f"/><circle cx="-22" cy="-10" r="8" fill="#1d2b53"/><circle cx="22" cy="-10" r="8" fill="#1d2b53"/><path d="M-22 18 Q0 36 22 18" fill="none" stroke="#1d2b53" stroke-width="7" stroke-linecap="round"/></g>`,
 moon:()=>`<g><path d="M30 -96 A100 100 0 1 0 30 96 A78 78 0 1 1 30 -96Z" fill="#ffe680"/><circle cx="-40" cy="-20" r="12" fill="#f5d24a"/><circle cx="-22" cy="40" r="8" fill="#f5d24a"/></g>`,
 star:()=>`<g><path d="M0 -100 L29 -40 L95 -31 L47 15 L59 81 L0 50 L-59 81 L-47 15 L-95 -31 L-29 -40Z" fill="#ffd23f" stroke="#ffb21a" stroke-width="10" stroke-linejoin="round"/></g>`,
 heart:()=>`<g><path d="M0 84 C-70 30 -100 0 -100 -40 C-100 -80 -50 -96 0 -50 C50 -96 100 -80 100 -40 C100 0 70 30 0 84Z" fill="#ff5c7c"/><ellipse cx="-50" cy="-44" rx="16" ry="10" fill="#fff" opacity=".5" transform="rotate(-30,-50,-44)"/></g>`,
 fish:()=>`<g><path d="M60 0 L112 -46 L104 0 L112 46Z" fill="#ff8a3d"/><ellipse cx="-10" cy="0" rx="86" ry="56" fill="#4d96ff"/><circle cx="-50" cy="-12" r="12" fill="#fff"/><circle cx="-52" cy="-12" r="6" fill="#1d2b53"/><path d="M-10 -40 Q10 0 -10 40" fill="none" stroke="#9be7ff" stroke-width="8" stroke-linecap="round"/></g>`,
 cookie:()=>`<g><circle r="90" fill="#d9a066"/><circle r="90" fill="none" stroke="#b97f45" stroke-width="10"/>${[[-30,-40],[30,-26],[-44,22],[18,30],[50,-2],[-6,-6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="#5a3416"/>`).join('')}</g>`,
 cup:()=>`<g><path d="M-70 -70 L70 -70 L56 90 L-56 90Z" fill="#9be7ff"/><path d="M-62 -20 L62 -20 L56 90 L-56 90Z" fill="#4d96ff"/><rect x="-80" y="-84" width="160" height="20" rx="10" fill="#fff"/></g>`,
 soap:()=>`<g><rect x="-90" y="-50" width="180" height="100" rx="40" fill="#ff9ab4"/><rect x="-70" y="-36" width="140" height="22" rx="11" fill="#fff" opacity=".45"/><circle cx="64" cy="-74" r="22" fill="#fff" opacity=".85"/><circle cx="28" cy="-92" r="14" fill="#fff" opacity=".85"/></g>`,
 sock:()=>`<g><path d="M-30 -96 L40 -96 L40 30 Q40 86 -10 92 L-80 92 Q-110 92 -110 64 Q-110 36 -80 34 L-30 30Z" fill="#ff7b9c"/><rect x="-30" y="-96" width="70" height="26" fill="#fff"/><path d="M-30 -40 L40 -40" stroke="#ffd23f" stroke-width="14"/></g>`,
 shoe:()=>`<g><path d="M-100 40 L-100 -40 Q-60 -50 -40 -10 L40 10 Q100 20 104 50 L104 66 L-100 66Z" fill="#e63946"/><rect x="-104" y="56" width="212" height="22" rx="10" fill="#fff"/><path d="M-50 -14 L-20 -26 M-34 0 L-4 -12" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`,
 book:()=>`<g><path d="M0 -60 Q-50 -86 -104 -70 L-104 80 Q-50 64 0 90 Q50 64 104 80 L104 -70 Q50 -86 0 -60Z" fill="#4d96ff"/><path d="M0 -60 Q-46 -76 -92 -62 L-92 70 Q-46 58 0 78Z" fill="#fff"/><path d="M0 -60 Q46 -76 92 -62 L92 70 Q46 58 0 78Z" fill="#f2f6ff"/><path d="M0 -60 L0 78" stroke="#1d2b53" stroke-width="5"/></g>`,
 car:()=>`<g><path d="M-110 30 L-110 -6 Q-104 -20 -80 -24 L-50 -66 L44 -66 L80 -24 Q110 -20 110 0 L110 30Z" fill="#e63946"/><path d="M-40 -56 L-6 -56 L-6 -24 L-62 -24Z M6 -56 L38 -56 L66 -24 L6 -24Z" fill="#cfefff"/><circle cx="-60" cy="34" r="26" fill="#2b2d42"/><circle cx="60" cy="34" r="26" fill="#2b2d42"/><circle cx="-60" cy="34" r="10" fill="#cbd3df"/><circle cx="60" cy="34" r="10" fill="#cbd3df"/></g>`,
 tree:()=>`<g><rect x="-16" y="20" width="32" height="80" rx="8" fill="#8a5a2b"/><circle cx="0" cy="-40" r="66" fill="#3fa34d"/><circle cx="-50" cy="0" r="46" fill="#4fae3f"/><circle cx="50" cy="0" r="46" fill="#4fae3f"/><circle cx="-24" cy="-60" r="10" fill="#e63946"/><circle cx="30" cy="-20" r="10" fill="#e63946"/></g>`,
 flower:()=>`<g><path d="M0 20 L0 104" stroke="#3fa34d" stroke-width="12" stroke-linecap="round"/><path d="M0 70 Q40 40 56 60 Q34 84 0 74Z" fill="#3fa34d"/>${[0,72,144,216,288].map(a=>`<circle cx="${42*cos((a-90)*PI/180)}" cy="${-30+42*sin((a-90)*PI/180)}" r="32" fill="#ff7b9c"/>`).join('')}<circle cy="-30" r="24" fill="#ffd23f"/></g>`,
 cake:()=>`<g><rect x="-90" y="-10" width="180" height="90" rx="14" fill="#ffb6c8"/><path d="M-90 10 Q-60 34 -30 10 Q0 34 30 10 Q60 34 90 10 L90 -10 L-90 -10Z" fill="#fff"/><rect x="-6" y="-70" width="12" height="60" rx="5" fill="#4d96ff"/><path d="M0 -96 Q14 -80 0 -70 Q-14 -80 0 -96Z" fill="#ffb21a"/><rect x="-100" y="78" width="200" height="14" rx="7" fill="#cbd3df"/></g>`,
 penguin:()=>`<g><ellipse cx="-36" cy="96" rx="30" ry="12" fill="#ff8a3d"/><ellipse cx="36" cy="96" rx="30" ry="12" fill="#ff8a3d"/><path d="M-62 -30 Q-104 20 -84 70 Q-70 40 -58 20Z M62 -30 Q104 20 84 70 Q70 40 58 20Z" fill="#2b2d42"/><ellipse cx="0" cy="10" rx="70" ry="92" fill="#2b2d42"/><ellipse cx="0" cy="26" rx="48" ry="72" fill="#fff"/><ellipse cx="-44" cy="-36" rx="16" ry="12" fill="#ffd23f"/><ellipse cx="44" cy="-36" rx="16" ry="12" fill="#ffd23f"/><ellipse cx="-22" cy="-52" rx="13" ry="15" fill="#fff"/><ellipse cx="22" cy="-52" rx="13" ry="15" fill="#fff"/><circle cx="-20" cy="-50" r="7" fill="#1d2b53"/><circle cx="20" cy="-50" r="7" fill="#1d2b53"/><path d="M-14 -30 L14 -30 L0 -12Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="6" stroke-linejoin="round"/></g>`,
 turtle:()=>`<g><ellipse cx="-62" cy="56" rx="24" ry="16" fill="#7cc95a"/><ellipse cx="62" cy="56" rx="24" ry="16" fill="#7cc95a"/><ellipse cx="-70" cy="-6" rx="24" ry="16" fill="#7cc95a"/><ellipse cx="70" cy="-6" rx="24" ry="16" fill="#7cc95a" transform="rotate(0)"/><circle cx="104" cy="-34" r="32" fill="#7cc95a"/><circle cx="114" cy="-42" r="8" fill="#1d2b53"/><path d="M104 -18 Q118 -12 128 -22" fill="none" stroke="#1d2b53" stroke-width="5" stroke-linecap="round"/><path d="M-96 40 Q-96 -76 0 -76 Q96 -76 96 40Z" fill="#3fa34d"/><path d="M-40 -58 L40 -58 L58 -6 L0 26 L-58 -6Z" fill="#2e8a3c"/><path d="M-100 40 L100 40" stroke="#2e8a3c" stroke-width="12" stroke-linecap="round"/></g>`,
 chick:()=>`<g><path d="M-20 92 L-20 108 M-34 108 L-6 108 M20 92 L20 108 M6 108 L34 108" stroke="#ff8a3d" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="34" rx="82" ry="64" fill="#ffd23f"/><path d="M-74 30 Q-104 10 -96 -10 Q-70 6 -60 14Z" fill="#ffc300"/><circle cx="0" cy="-46" r="54" fill="#ffd23f"/><path d="M-8 -100 Q0 -126 8 -100 Q18 -118 20 -96" fill="none" stroke="#ffc300" stroke-width="8" stroke-linecap="round"/><circle cx="-20" cy="-54" r="9" fill="#1d2b53"/><circle cx="20" cy="-54" r="9" fill="#1d2b53"/><circle cx="-17" cy="-57" r="3" fill="#fff"/><circle cx="23" cy="-57" r="3" fill="#fff"/><path d="M-14 -36 L14 -36 L0 -18Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-36" cy="-30" rx="10" ry="6" fill="#ff9fb2"/><ellipse cx="36" cy="-30" rx="10" ry="6" fill="#ff9fb2"/></g>`,
 ostrich:()=>`<g><path d="M-18 60 L-26 110 M18 60 L26 110" stroke="#f4a8a0" stroke-width="12" stroke-linecap="round"/><path d="M-40 110 L-12 110 M12 110 L40 110" stroke="#f4a8a0" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="30" rx="86" ry="52" fill="#3b3b4f"/><path d="M-80 10 Q-120 -20 -108 30 Q-96 50 -70 40Z" fill="#fff"/><path d="M-40 40 Q0 66 40 40" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M40 0 Q52 -60 40 -96" fill="none" stroke="#f4a8a0" stroke-width="18" stroke-linecap="round"/><circle cx="44" cy="-104" r="26" fill="#f4a8a0"/><circle cx="52" cy="-110" r="7" fill="#1d2b53"/><circle cx="54" cy="-112" r="2.5" fill="#fff"/><path d="M64 -100 L92 -96 L64 -90Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="5" stroke-linejoin="round"/><path d="M34 -128 Q40 -140 46 -128 Q52 -140 56 -126" fill="none" stroke="#3b3b4f" stroke-width="6" stroke-linecap="round"/></g>`,
 tissue:()=>`<g><rect x="-96" y="-10" width="192" height="100" rx="16" fill="#4d96ff"/><rect x="-96" y="-10" width="192" height="24" rx="12" fill="#9be7ff"/><path d="M-40 4 Q-60 -60 -20 -96 Q0 -70 10 -100 Q30 -60 50 -86 Q66 -40 40 4Z" fill="#fff" stroke="#d8e6f5" stroke-width="6" stroke-linejoin="round"/><circle cx="-40" cy="50" r="12" fill="#fff" opacity=".6"/><circle cx="0" cy="50" r="12" fill="#fff" opacity=".6"/><circle cx="40" cy="50" r="12" fill="#fff" opacity=".6"/></g>`,
 crocodile:()=>`<g><path d="M-60 30 Q-110 40 -128 4 Q-96 22 -64 0Z" fill="#5cb85c"/><ellipse cx="-34" cy="62" rx="18" ry="22" fill="#4a9e4a"/><ellipse cx="30" cy="62" rx="18" ry="22" fill="#4a9e4a"/><ellipse cx="-10" cy="20" rx="74" ry="46" fill="#5cb85c"/><ellipse cx="-10" cy="40" rx="54" ry="22" fill="#c8e88a"/><path d="M-60 -16 L-48 -34 L-36 -20 L-24 -38 L-12 -22 L0 -40 L12 -24" fill="#4a9e4a" stroke="#4a9e4a" stroke-width="6" stroke-linejoin="round"/><circle cx="62" cy="-6" r="40" fill="#5cb85c"/><rect x="60" y="-22" width="70" height="40" rx="20" fill="#5cb85c"/><circle cx="118" cy="-14" r="4" fill="#2e6b2e"/><path d="M74 12 Q100 24 124 10" fill="none" stroke="#2e6b2e" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="-44" r="18" fill="#5cb85c"/><circle cx="80" cy="-44" r="18" fill="#5cb85c"/><circle cx="48" cy="-46" r="11" fill="#fff"/><circle cx="80" cy="-46" r="11" fill="#fff"/><circle cx="51" cy="-46" r="6" fill="#1d2b53"/><circle cx="83" cy="-46" r="6" fill="#1d2b53"/><ellipse cx="96" cy="-14" rx="9" ry="5" fill="#ff9fb2" opacity=".8"/></g>`,
 platypus:()=>`<g><ellipse cx="-104" cy="26" rx="38" ry="22" fill="#6b4226"/><path d="M-120 18 L-88 18 M-120 34 L-88 34" stroke="#55331d" stroke-width="4"/><ellipse cx="-40" cy="62" rx="22" ry="12" fill="#3b3b4f"/><ellipse cx="34" cy="62" rx="22" ry="12" fill="#3b3b4f"/><ellipse cx="-6" cy="20" rx="78" ry="46" fill="#9c6a3f"/><ellipse cx="-6" cy="36" rx="56" ry="22" fill="#c08a5a"/><circle cx="56" cy="-2" r="36" fill="#9c6a3f"/><ellipse cx="112" cy="6" rx="38" ry="20" fill="#3b3b4f"/><path d="M84 10 Q112 20 140 8" fill="none" stroke="#2a2a3a" stroke-width="4" stroke-linecap="round"/><circle cx="122" cy="-2" r="3.5" fill="#2a2a3a"/><circle cx="58" cy="-14" r="9" fill="#1d2b53"/><circle cx="61" cy="-17" r="3" fill="#fff"/><ellipse cx="44" cy="10" rx="10" ry="6" fill="#ff9fb2" opacity=".8"/></g>`,
 comb:()=>`<g transform="rotate(-12)"><rect x="-110" y="-56" width="220" height="44" rx="20" fill="#ff7b9c"/>${[...Array(11)].map((_,i)=>`<rect x="${-100+i*19}" y="-24" width="11" height="${i%2?62:72}" rx="5.5" fill="#ff7b9c"/>`).join('')}<rect x="-96" y="-48" width="120" height="10" rx="5" fill="#fff" opacity=".5"/></g>`,
 flamingo:()=>`<g><path d="M0 52 L0 118 M0 118 L-22 118 M0 118 L20 118" stroke="#e8577a" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M0 74 L-30 58 L-12 44" stroke="#e8577a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-78 10 L-118 -6 L-104 26Z" fill="#ff6f91"/><ellipse cx="-14" cy="20" rx="72" ry="44" fill="#ff8fab"/><ellipse cx="-24" cy="12" rx="46" ry="26" fill="#ff6f91"/><path d="M46 6 Q86 -34 56 -66 Q26 -96 54 -116" fill="none" stroke="#ff8fab" stroke-width="20" stroke-linecap="round"/><circle cx="62" cy="-118" r="24" fill="#ff8fab"/><circle cx="66" cy="-124" r="6" fill="#1d2b53"/><circle cx="68" cy="-126" r="2" fill="#fff"/><path d="M80 -128 Q112 -122 104 -94 L96 -96 Q98 -112 80 -108Z" fill="#fff"/><path d="M104 -94 L96 -96 Q100 -104 100 -110 Q108 -106 104 -94Z" fill="#1d2b53"/><ellipse cx="52" cy="-108" rx="8" ry="5" fill="#ff4f7b" opacity=".6"/></g>`,
 flamingochick:()=>`<g><path d="M-18 84 L-18 112 M-32 112 L-4 112 M18 84 L18 112 M4 112 L32 112" stroke="#f4a8b8" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="34" rx="80" ry="62" fill="#c4c4d2"/><path d="M-72 28 Q-104 6 -94 -12 Q-70 4 -58 12Z" fill="#b0b0c2"/><path d="M-40 70 Q-30 84 -20 70 Q-10 84 0 70 Q10 84 20 70 Q30 84 40 70" fill="none" stroke="#b0b0c2" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-46" r="52" fill="#d6d6e2"/><path d="M-10 -98 Q-2 -124 6 -98 Q16 -116 20 -94" fill="none" stroke="#b0b0c2" stroke-width="8" stroke-linecap="round"/><circle cx="-18" cy="-54" r="9" fill="#1d2b53"/><circle cx="18" cy="-54" r="9" fill="#1d2b53"/><circle cx="-15" cy="-57" r="3" fill="#fff"/><circle cx="21" cy="-57" r="3" fill="#fff"/><path d="M-6 -36 L34 -32 L-6 -24Z" fill="#7a7a8c" stroke="#7a7a8c" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-36" cy="-34" rx="10" ry="6" fill="#ff9fb2" opacity=".8"/><ellipse cx="40" cy="-40" rx="9" ry="6" fill="#ff9fb2" opacity=".8"/></g>`,
 owl:()=>`<g><path d="M-64 -70 L-58 -116 L-26 -84Z M64 -70 L58 -116 L26 -84Z" fill="#8a6545"/><ellipse cx="-80" cy="30" rx="26" ry="58" fill="#8a6545"/><ellipse cx="80" cy="30" rx="26" ry="58" fill="#8a6545"/><ellipse cx="0" cy="10" rx="84" ry="100" fill="#a9825f"/><ellipse cx="0" cy="44" rx="54" ry="62" fill="#f1e3c8"/><path d="M-22 26 l8 8 l8 -8 M6 26 l8 8 l8 -8 M-8 56 l8 8 l8 -8 M-28 80 l8 8 l8 -8 M14 80 l8 8 l8 -8" fill="none" stroke="#c9a87e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-34" cy="-38" r="34" fill="#f1e3c8"/><circle cx="34" cy="-38" r="34" fill="#f1e3c8"/><circle cx="-34" cy="-38" r="24" fill="#fff"/><circle cx="34" cy="-38" r="24" fill="#fff"/><circle cx="-31" cy="-38" r="13" fill="#1d2b53"/><circle cx="31" cy="-38" r="13" fill="#1d2b53"/><circle cx="-27" cy="-42" r="4" fill="#fff"/><circle cx="35" cy="-42" r="4" fill="#fff"/><path d="M-12 -14 L12 -14 L0 6Z" fill="#ff8a3d" stroke="#ff8a3d" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-24" cy="110" rx="18" ry="9" fill="#ff8a3d"/><ellipse cx="24" cy="110" rx="18" ry="9" fill="#ff8a3d"/></g>`,
 timer:()=>`<g transform="scale(.8)"><circle r="120" fill="#fff" stroke="#1d2b53" stroke-width="12"/><path d="M0 0 L0 -100 A100 100 0 0 1 100 0 Z" fill="#2ec4b6"/><circle r="14" fill="#1d2b53"/><rect x="-28" y="-150" width="56" height="26" rx="8" fill="#1d2b53"/></g>`,
};
function icon(name){return (ICONS[name]||ICONS.star)()}

function bubble(x,y,s,inner){return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-70" cy="205" r="16" fill="#fff"/><circle cx="-40" cy="165" r="26" fill="#fff"/><ellipse cx="20" cy="20" rx="175" ry="150" fill="#fff"/><g transform="translate(20,20)">${inner}</g></g>`}
function caption(text,u,big,y,fsBig,col){
  if(!text||u<0)return'';
  const pop=u<0.12?lerp(0.3,1.1,ease(u/0.12)):u<0.2?lerp(1.1,1,(u-0.12)/0.08):1;
  const lines=text.split('|'), fs=big?fsBig:96;
  return `<g transform="translate(540,${y}) scale(${pop})" font-family="Poppins" font-weight="700" font-size="${fs}" text-anchor="middle" stroke-linejoin="round">`+
   lines.map((l,i)=>{const yy=(i-(lines.length-1)/2)*fs*1.14+fs*0.35;
     return `<text y="${yy}" stroke="#1d2b53" stroke-width="24" fill="#1d2b53">${l}</text><text y="${yy}" fill="${col||(big?'#ffd23f':'#fff')}">${l}</text>`}).join('')+`</g>`;
}
function stamp(t,t0,y){ // NO, WIBBO! slam
  if(t<t0||t>t0+1.25) return ''; const u=seg(t,t0,t0+0.18); const s=lerp(3.2,1,ease(u))*(1+0.04*sin((t-t0)*40)*Math.exp(-(t-t0)*6));
  const o=1-ease(seg(t,t0+1.0,t0+1.25));
  return `<g transform="translate(540,${y}) rotate(-7) scale(${s})" opacity="${o*cl(u*3)}" font-family="Poppins" font-weight="700" font-size="140" text-anchor="middle" stroke-linejoin="round">
    <text y="50" stroke="#fff" stroke-width="40" fill="#fff">NO, WIBBO!</text><text y="50" stroke="#7a0f1e" stroke-width="16" fill="#e63946">NO, WIBBO!</text></g>`;
}
function popword(text,x,y,u){ // "Quack!" style sound word floating up
  return `<g transform="translate(${x},${y-60*u}) rotate(12) scale(${eob(u*3)})" opacity="${1-ease(seg(u,0.75,1))}" font-family="Poppins" font-weight="700" font-size="92" text-anchor="middle"><text stroke="#1d2b53" stroke-width="20" stroke-linejoin="round" fill="#1d2b53">${text}</text><text fill="#ffd23f">${text}</text></g>`;
}
function digit(n,u,y){
  return `<g transform="translate(540,${y}) scale(${eob(u*2.2)})" opacity="${1-ease(seg(u,0.7,1))}" font-family="Poppins" font-weight="700" font-size="300" text-anchor="middle"><text y="105" stroke="#1d2b53" stroke-width="32" stroke-linejoin="round" fill="#1d2b53">${n}</text><text y="105" fill="#ffd23f">${n}</text></g>`;
}
function timerDial(x,y,sc,u){
  return `<g transform="translate(${x},${y}) scale(${sc})"><circle r="120" fill="#fff" stroke="#1d2b53" stroke-width="12"/><path d="M0 0 L0 -100 A100 100 0 ${u>0.5?1:0} 1 ${100*sin(2*PI*Math.min(u,0.9999))} ${-100*cos(2*PI*Math.min(u,0.9999))} Z" fill="#2ec4b6"/><circle r="14" fill="#1d2b53"/><rect x="-28" y="-150" width="56" height="26" rx="8" fill="#1d2b53"/></g>`;
}
function callout(name,x,y,sc){ // white circle with an icon and a dotted tail (the pea comparison)
  const k=name==='pea'?1/2.6:0.72;
  return `<g transform="translate(${x},${y}) scale(${sc})"><circle r="${name==='pea'?60:110}" fill="#fff" stroke="#1d2b53" stroke-width="8"/><g transform="scale(${k})">${icon(name)}</g><path d="M${name==='pea'?-62:-100} 40 Q-110 70 -130 110" fill="none" stroke="#1d2b53" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 16"/></g>`;
}
