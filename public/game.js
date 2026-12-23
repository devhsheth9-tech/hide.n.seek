// hide.n.seek: the game in the browser. Rules shared with the party server are in rules.js.
import * as R0 from './rules.js';
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const card=$('card'),cv=$('cv');
let D0={names:['',''],snd:true,hideBest:0,seekBest:0},ac=null;
try{D0={...D0,...JSON.parse(localStorage.getItem('count45')||'{}')}}catch{}
const save=()=>{try{localStorage.setItem('count45',JSON.stringify(D0))}catch{}};
const beep=(h,d=.08,v=.12,pan=0)=>{if(!D0.snd||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);let n=o.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;n=n.connect(p)}n.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
document.addEventListener('click',()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext);ac.resume()}catch{}},true);
const sndUI=()=>{$('snd').textContent=D0.snd?'Sound on':'Sound off'};$('snd').onclick=()=>{D0.snd=!D0.snd;save();sndUI()};sndUI();
let rend=null;
try{rend=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch{}
if(!rend)card.innerHTML='<h1>hide.n.seek</h1><p class="lead">A free 3D hide n seek game you play in your browser. Run, duck behind something and stay quiet while the seeker counts to 45. Make an online party with friends, hide alone or seek alone.</p><p class="lead"><a href="/how-to-play">How to play</a></p><p class="lead">The 3D graphics didn\'t start in this browser. Check your connection and reload, or try another browser.</p>';
else{
const T=THREE,COUNT=R0.COUNT,SEEK=R0.SEEK_ALONE;
rend.shadowMap.enabled=true;rend.shadowMap.autoUpdate=false;rend.shadowMap.type=T.PCFSoftShadowMap;rend.outputEncoding=T.sRGBEncoding;
const cam=new T.PerspectiveCamera(65,1,.08,160);
let seed=1;const r=(a=1,b=0)=>{seed=seed*16807%2147483647;return b+(a-b)*(seed/2147483647)},pk=a=>a[r(a.length)|0];

/* ---- building: every prop is baked into one mesh, and leaves behind colliders ----
   A collider is a box {x,z,w,d} (half sizes) or a circle {x,z,r}, from height y to h. soft: you can stand inside it. */
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
const TP={b:flat(new T.BoxGeometry(1,1,1)),c:flat(new T.CylinderGeometry(1,1,1,10)),n:flat(new T.ConeGeometry(1,1,8)),r:flat(new T.ConeGeometry(1,1,4,1)),s:flat(new T.IcosahedronGeometry(1,1))};
let pos,nor,col,CO,HF; // geometry being built, colliders, half size of the arena
const M=new T.Matrix4,Q=new T.Quaternion,Eu=new T.Euler,v3=new T.Vector3,nm=new T.Matrix3,cc=new T.Color;
const CH=20;let chunks;const chunk=(x,z)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH),c=chunks[k]=chunks[k]||[[],[],[]];pos=c[0];nor=c[1];col=c[2]};
const put=(t,c,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>{chunk(x,z);const g=TP[t];M.compose(new T.Vector3(x,y,z),Q.setFromEuler(Eu.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));nm.getNormalMatrix(M);cc.set(c).convertSRGBToLinear();const p=g.attributes.position,n=g.attributes.normal,j=r(1.08,.92);
  for(let i=0;i<p.count;i++){v3.fromBufferAttribute(p,i).applyMatrix4(M);pos.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor.push(v3.x,v3.y,v3.z);col.push(cc.r*j,cc.g*j,cc.b*j)}};
const bx=(c,x,y,z,w,h,d,ry=0)=>put('b',c,x,y+h/2,z,w,h,d,ry),cy=(c,x,y,z,a,h)=>put('c',c,x,y+h/2,z,a,h,a),cn=(c,x,y,z,a,h)=>put('n',c,x,y+h/2,z,a,h,a,r(3)),sp=(c,x,y,z,a,b=a)=>put('s',c,x,y,z,a,b,a,r(3));
const box=(x,z,w,d,h,y=0,soft)=>CO.push({x,z,w:w/2,d:d/2,h,y,soft}),cir=(x,z,a,h,soft)=>CO.push({x,z,r:a,h,y:0,soft});
const BR=['#ff5d5d','#ffd83d','#3f8efc','#3fb68b','#ff9fc0','#a66bff','#ff9a3d'];
/* q turns a prop by a quarter; w,d are swapped with it */
const PR={
tree(x,z){const g=pk(['#2f8f55','#3fa35a','#267a4b']);cy('#6d4a30',x,0,z,.5,5);sp(g,x,5.6,z,2.4,1.9);sp(g,x+1.2,5,z+.8,1.6,1.3);sp(g,x-1.1,5.1,z-.7,1.7,1.4);cir(x,z,.55,5)},
bush(x,z){const g=pk(['#4fb257','#6cbf4c','#3a9a52']);sp(g,x,.8,z,1.35,1.15);sp(g,x+.9,.6,z+.4,.95,.85);sp(g,x-.8,.65,z-.5,1,.9);[0,1,2].forEach(()=>sp(pk(['#ff5d8f','#ffd83d','#fff']),x+r(1,-1),1.6+r(.2,-.2),z+r(1,-1),.13));cir(x,z,1.35,1.75,1)},
rock(x,z){const c=pk(['#8b9490','#a3aaa2','#77807d']),h=r(2.3,1.3);sp(c,x,h*.35,z,1.5,h*.68);sp(c,x+1,.4,z+.5,.75,.65);cir(x,z,1.45,h)},
ruin(x,z,q){const w=q?.9:4.4,d=q?4.4:.9;bx('#c2b48f',x,0,z,w,2,d);for(let i=-1.6;i<2;i+=1.6)bx('#d2c5a2',x+(q?0:i),2,z+(q?i:0),.95,r(.9,.2),.95);bx('#6cbf4c',x+(q?.1:1),1.9,z+(q?1:.1),1,.18,1);box(x,z,w,d,2.1)},
log(x,z,q){put('c','#7c5535',x,.65,z,.65,4.2,.65,0,q?Math.PI/2:0,q?0:Math.PI/2);box(x,z,q?1.3:4.2,q?4.2:1.3,1.3)},
totem(x,z){['#e08e45','#3fb68b','#e8584f'].forEach((c,i)=>{cy(c,x,i*1.15,z,.8,1.1);sp('#fff',x-.3,i*1.15+.7,z+.72,.17);sp('#fff',x+.3,i*1.15+.7,z+.72,.17)});cir(x,z,.85,3.4)},
house(x,z){const c=pk(['#d9534f','#e08e45','#4a7fb5','#7b5ea7','#d6b36a']);bx(c,x,0,z,4,3,4);put('r','#f8fcff',x,4.1,z,3.5,2.3,3.5,Math.PI/4);bx('#8a4b3a',x+1.1,3.2,z+.6,.6,2,.6);for(const s of[1,-1]){bx('#5b3a2e',x,0,z+2*s,.9,1.8,.12);for(const k of[-1.25,1.25]){bx('#ffe38a',x+k,1.3,z+2*s,.8,.8,.12);bx('#ffe38a',x+2*s,1.3,z+k,.12,.8,.8)}}box(x,z,4,4,5)},
pine(x,z){const g=pk(['#2f7d5f','#246650','#3f9170']);cy('#5b3a2e',x,0,z,.3,.8);[0,1.2,2.4].forEach(i=>{cn(g,x,.5+i,z,1.8-i*.42,2);cn('#fff',x,1.72+i,z,.78-i*.17,.8)});cir(x,z,1.25,3,1)},
snowman(x,z){sp('#fff',x,.75,z,1,.9);sp('#fff',x,1.9,z,.7);sp('#fff',x,2.75,z,.48);cy(pk(BR),x,2.25,z,.6,.22);cy('#0c302d',x,3.1,z,.4,.5);put('n','#ff8a3d',x,2.75,z+.65,.1,.5,.1,0,Math.PI/2);cir(x,z,.95,3.2)},
fence(x,z,q){for(let i=-2;i<=2;i+=.5)bx('#a8784f',x+(q?0:i),0,z+(q?i:0),q?.18:.4,1.35,q?.4:.18);bx('#8a5f3c',x,.8,z,q?.26:4.6,.2,q?4.6:.26);bx('#fff',x,1.35,z,q?.3:4.5,.12,q?4.5:.3);box(x,z,q?.5:4.5,q?4.5:.5,1.4)},
logs(x,z,q){for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)put('c','#8a5f3c',x+(q?0:(i-1.5+j/2)*.8),.4+j*.7,z+(q?(i-1.5+j/2)*.8:0),.4,2.2,.4,0,q?0:Math.PI/2,q?Math.PI/2:0);box(x,z,q?2.2:3.2,q?3.2:2.2,1.8)},
blocks(x,z){const a=r(2.2,1.6);bx(pk(BR),x,0,z,a,a,a);bx('#fff6e0',x,a*.25,z,a+.06,a*.5,a*.5);bx('#fff6e0',x,a*.25,z,a*.5,a*.5,a+.06);if(r()<.6)bx(pk(BR),x+.15,a,z-.1,a*.75,a*.75,a*.75);box(x,z,a,a,a*1.5)},
ball(x,z){const c=pk(BR);sp(c,x,1.3,z,1.35);cy('#fff',x,1.18,z,1.36,.25);cir(x,z,1.3,2.5)},
book(x,z,q){const c=pk(BR);bx(c,x,0,z,q?.9:3,3.2,q?3:.9);bx('#fffdf2',x+(q?0:.12),.12,z+(q?.12:0),q?.66:3,3.14,q?3:.66);bx('#ffd83d',x,2.2,z,q?.96:2,.3,q?2:.96);box(x,z,q?.9:3,q?3:.9,3.2)},
car(x,z,q){const c=pk(BR),f=(a,b)=>q?[x+b,z+a]:[x+a,z+b];bx(c,x,.4,z,q?2:4,1,q?4:2);{const[a,b]=f(-.2,0);bx('#d8f3ff',a,1.4,b,q?1.7:2.1,.8,q?2.1:1.7);bx(c,a,2.2,b,q?1.8:2.2,.15,q?2.2:1.8)}for(const i of[-1.2,1.2])for(const k of[-1,1]){const[a,b]=f(i,k);put('c','#26343a',a,.5,b,.5,.35,.5,0,q?0:Math.PI/2,q?Math.PI/2:0)}box(x,z,q?2.1:4,q?4:2.1,2.2)},
teddy(x,z){const b=pk(['#a8673c','#caa27c','#e8d2b5']);sp(b,x,1.1,z,1.15,1.2);sp(b,x,2.75,z,.85);sp(b,x-.65,3.45,z,.32);sp(b,x+.65,3.45,z,.32);sp('#fff3df',x,2.6,z+.7,.35);sp('#26343a',x-.3,2.95,z+.75,.1);sp('#26343a',x+.3,2.95,z+.75,.1);sp(b,x-.7,.4,z+1,.45);sp(b,x+.7,.4,z+1,.45);cir(x,z,1.2,3.4)},
tent(x,z){const c=pk(BR);put('r',c,x,1.4,z,2.1,2.8,2.1,Math.PI/4);put('r','#fff6e0',x,2.5,z,.52,.8,.52,Math.PI/4);cir(x,z,1.35,2.3,1)},
stall(x,z,q){const c=pk(['#e8384f','#1f9d8b','#f08a24','#3f6fd1']),w=q?1.3:3.8,d=q?3.8:1.3;bx('#b57a45',x,0,z,w,1.25,d);for(const a of[-1,1])for(const b of[-1,1])bx('#7a4c2b',x+a*(w/2-.1),1.2,z+b*(d/2-.1),.14,1.7,.14);for(let i=0;i<6;i++)bx(i%2?'#fff6e0':c,x+(q?0:-1.75+i*.7),2.8,z+(q?-1.75+i*.7:0),q?2:.7,.2,q?.7:2);const f=pk(['#e23b3b','#ff9a2e','#f7c531','#7f4fb8','#57b85f']);for(let i=0;i<9;i++)sp(f,x+(q?r(.45,-.45):-1.5+i*.37),1.42,z+(q?-1.5+i*.37:r(.45,-.45)),.24);box(x,z,w,d,1.5)},
crates(x,z){bx('#c98a4b',x,0,z,1.6,1.5,1.6,0);bx('#a56d38',x,.6,z,1.66,.25,1.66);if(r()<.7){bx('#d79a5a',x+.1,1.5,z,1.2,1.1,1.2,.3);box(x,z,1.6,1.6,2.5)}else box(x,z,1.6,1.6,1.5)},
barrel(x,z){for(const[a,b]of[[0,0],[1.3,.3],[.4,1.25]]){cy('#9a5f35',x+a,0,z+b,.62,1.5);cy('#4b5a5c',x+a,.35,z+b,.65,.14);cy('#4b5a5c',x+a,1.05,z+b,.65,.14);cir(x+a,z+b,.64,1.5)}},
hay(x,z){sp('#e8c04e',x,.7,z,1.7,1.25);sp('#f3d36b',x+.6,.6,z-.6,1.1,.95);sp('#d9ad3c',x-.7,.5,z+.6,1,.8);cir(x,z,1.45,1.7,1)},
coral(x,z){const c=pk(['#ff6f61','#ff9e6b','#e0529c','#8f5bd6','#ffc145']);for(let i=0;i<6;i++){const a=i*1.05,h=r(3,1.5);put('c',c,x+Math.cos(a)*.6,h/2,z+Math.sin(a)*.6,.27,h,.27,0,Math.sin(a)*.22,-Math.cos(a)*.22);sp(c,x+Math.cos(a)*(.6+h*.2),h,z+Math.sin(a)*(.6+h*.2),.42)}cir(x,z,1.1,2)},
brain(x,z){const c=pk(['#ff9e6b','#e0529c','#3fb68b']);sp(c,x,.7,z,1.6,1.25);cir(x,z,1.5,1.7)},
kelp(x,z){for(let i=0;i<13;i++){const a=r(6.3),d=r(1.2),h=r(4.2,2.3);put('b',pk(['#2f9e6e','#4cbf7a','#1f7f62']),x+Math.cos(a)*d,h/2,z+Math.sin(a)*d,.38,h,.12,a,r(.16,-.16),r(.16,-.16))}cir(x,z,1.25,2.8,1)},
wreck(x,z,q){const w=q?2.2:5,d=q?5:2.2;bx('#6d4a30',x,0,z,w,1.7,d,0);bx('#8a5f3c',x,1.7,z,w+.4,.25,d+.4);cy('#5a3b28',x,1.8,z,.18,3.6);bx('#f3e9d0',x+(q?0:.9),3.4,z+(q?.9:0),q?.1:1.7,1.4,q?1.7:.1);box(x,z,w,d,2)},
chest(x,z,q){const w=q?1.2:2,d=q?2:1.2;bx('#8a5230',x,0,z,w,1,d);bx('#a5673c',x,1,z,w,.45,d);bx('#ffd83d',x,0,z,q?1.26:.3,1.5,q?.3:1.26);box(x,z,w,d,1.5)},
sofa(x,z,q){const c=OWN(),w=q?1.9:4.4,d=q?4.4:1.9;bx(c,x,0,z,w,.8,d);bx(c,x-(q?.7:0),.8,z-(q?0:.7),q?.5:4.4,1.1,q?4.4:.5);for(const s of[-1,1])bx(c,x+(q?0:s*2),.8,z+(q?s*2:0),q?1.9:.45,.45,q?.45:1.9);box(x,z,w,d,1.9)},
table(x,z,q){const c=OWN(),w=q?2.2:4,d=q?4:2.2;bx(c,x,1.6,z,w,.18,d);for(const a of[-1,1])for(const b of[-1,1]){bx(c,x+a*(w/2-.15),0,z+b*(d/2-.15),.2,1.6,.2)}const e=OWN();bx(e,x,.75,z,w-.05,.85,.05);bx(e,x,.75,z,.05,.85,d-.05);CO.push({x,z,w:w/2,d:d/2,h:1.8,y:.75,soft:1})},
shelf(x,z,q){const c=OWN(),w=q?1:3.6,d=q?3.6:1;bx(c,x,0,z,w,3.8,d);for(let j=0;j<3;j++)for(let i=0;i<7;i++)bx(OWN(),x+(q?0:-1.45+i*.48),.35+j*1.15,z+(q?-1.45+i*.48:0),q?1.12:.38,r(.95,.6),q?.38:1.12);box(x,z,w,d,3.8)},
bed(x,z,q){const w=q?3:4.6,d=q?4.6:3;bx('#a8784f',x,0,z,w,.6,d);bx('#fffdf2',x,.6,z,w-.1,.4,d-.1);bx(OWN(),x+(q?0:.7),.65,z+(q?.7:0),q?3.1:3.2,.45,q?3.2:3.1);bx('#8a5f3c',x-(q?0:2.3),0,z-(q?2.3:0),q?3:.25,2,q?.25:3);box(x,z,w,d,1.25)},
plant(x,z){cy(OWN(),x,0,z,.8,1);for(let i=0;i<8;i++)put('s',pk(['#3fa35a','#4fb257','#2f8f55']),x+Math.cos(i*.8)*.65,1.6+i%3*.45,z+Math.sin(i*.8)*.65,.6,.75,.3,i);cir(x,z,.95,2.4)},
boxes(x,z){bx('#d1a36a',x,0,z,1.7,1.3,1.7);bx('#f0e0bd',x,.02,z,.35,1.32,1.74);bx('#c4935a',x+.1,1.3,z,1.2,.9,1.2,.35);box(x,z,1.7,1.7,2.1)},
wash(x,z){for(const s of[-1.2,1.2])bx('#e6eef0',x+s,0,z,.1,2.4,.1);bx('#e6eef0',x,2.3,z,2.5,.1,.1);for(let i=0;i<3;i++)bx(OWN(),x-.8+i*.8,.35,z,.74,1.95,.12);sp(OWN(),x,.35,z+.3,.9,.5);cir(x,z,1.1,2.3,1)}};
Object.assign(PR,{
/* three walls and a roof, open at the front: walk in and hide */
hut(x,z,q){const[c1,c2]=SETS[curKey].hut,o=r()<.5?1:-1,f=(a,b,w,d)=>q?[x+b*o,z+a,d,w]:[x+a,z+b*o,w,d];
  for(const[a,b,w,d]of[[0,-1.6,3.6,.3],[-1.65,0,.3,3.4],[1.65,0,.3,3.4]]){const[u,v,W,D]=f(a,b,w,d);bx(c1,u,0,v,W,2.4,D);box(u,v,W,D,2.4)}
  put('r',c2,x,3.05,z,2.75,1.3,2.75,Math.PI/4);const[u,v,W,D]=f(0,1.7,3.6,.2);bx(c2,u,2.15,v,W,.35,D);CO.push({x,z,w:1.8,d:1.8,h:2.9,y:2.3})},
/* three platforms to jump up */
steps(x,z,q){const[c1,c2]=SETS[curKey].hut;[.95,1.9,2.85].forEach((h,i)=>{const u=x+(q?0:-1.5+i*1.5),v=z+(q?-1.5+i*1.5:0);bx(c1,u,0,v,1.5,h-.15,1.5);bx(c2,u,h-.15,v,1.56,.15,1.56);box(u,v,1.5,1.5,h)})},
fern(x,z){for(let i=0;i<16;i++){const a=r(6.3),d=r(1.25);put('n',pk(['#7ccf5a','#5fb84f','#94d968','#4aa548']),x+Math.cos(a)*d,.8,z+Math.sin(a)*d,.2,r(1.9,1.3),.2,a,r(.3,-.3),r(.3,-.3))}cir(x,z,1.25,1.5,1)},
stump(x,z){cy('#7c5535',x,0,z,1,1.15);cy('#d9b27c',x,1.15,z,.85,.06);for(const a of[0,2.1,4.2])cy('#6d4a30',x+Math.cos(a)*1,0,z+Math.sin(a)*1,.3,.45);cir(x,z,1.05,1.2)},
bank(x,z,q){for(let i=-1.6;i<=1.6;i+=.8)sp('#ffffff',x+(q?0:i),.45,z+(q?i:0),.85,r(1.15,.85));box(x,z,q?1.3:4.4,q?4.4:1.3,1.3)},
igloo(x,z){sp('#eaf5fc',x,.55,z,1.9,1.75);cy('#cfe4f2',x,.0,z+1.6,.65,1.1);cir(x,z,1.75,2.1,1)},
cups(x,z){const c=pk(BR);cy(c,x,0,z,1.05,2.1);cy('#fff6e0',x,2,z,1.12,.18);cy(pk(BR),x,2.18,z,.8,.9);cir(x,z,1.1,3)},
duckie(x,z){sp('#ffd83d',x,.85,z,1.35,.95);sp('#ffd83d',x,2.05,z+.55,.72);put('n','#ff8a3d',x,2,z+1.4,.25,.6,.25,0,Math.PI/2);for(const s of[-1,1])sp('#26343a',x+s*.38,2.25,z+1.08,.11);cir(x,z,1.35,2.5)},
rugs(x,z,q){for(const s of[-1.7,1.7])cy('#7a4c2b',x+(q?0:s),0,z+(q?s:0),.09,2.5);bx('#7a4c2b',x,2.45,z,q?.1:3.6,.1,q?3.6:.1);for(let i=0;i<3;i++)bx(pk(['#c0392b','#1f9d8b','#e0a030','#7f4fb8']),x+(q?0:-1.1+i*1.1),.2,z+(q?-1.1+i*1.1:0),q?.1:1,2.2,q?1:.1);CO.push({x,z,w:q?.45:1.7,d:q?1.7:.45,h:2.4,y:0,soft:1})},
cart(x,z,q){const w=q?1.7:3,d=q?3:1.7;bx('#b5733c',x,.6,z,w,.9,d);for(const s of[-1,1])put('c','#5b3a2e',x+(q?s*.95:.2),.6,z+(q?.2:s*.95),.6,.15,.6,0,q?0:Math.PI/2,q?Math.PI/2:0);const f=pk(['#e23b3b','#57b85f','#ff9a2e']);for(let i=0;i<10;i++)sp(f,x+r(w/2-.3,.3-w/2),1.6,z+r(d/2-.3,.3-d/2),.33);box(x,z,w+.2,d+.2,1.8)},
clam(x,z){for(const s of[0,1])put('s',s?'#f3b6c9':'#e58fae',x,s?1.5:.35,z-(s?.5:0),1.5,.45,1.25,0,s?-.8:0);sp('#fffdf2',x,.95,z+.2,.38);cir(x,z,1.4,1.7)},
weed(x,z){for(let i=0;i<18;i++){const a=r(6.3),d=r(1.4);put('n',pk(['#d9446b','#e86f8d','#b83a6b']),x+Math.cos(a)*d,.9,z+Math.sin(a)*d,.16,r(2.1,1.4),.16,a,r(.25,-.25),r(.25,-.25))}cir(x,z,1.35,1.6,1)},
wardrobe(x,z,q){const c=OWN(),w=q?1.5:2.8,d=q?2.8:1.5;bx(c,x,0,z,w,4,d);bx('#fffdf2',x,.3,z,q?1.56:.08,3.4,q?.08:1.56);for(const s of[-.25,.25])bx('#ffd83d',x+(q?0:s),1.8,z+(q?s:0),q?1.7:.1,.4,q?.1:1.7);box(x,z,w,d,4)},
bag(x,z){const c=OWN();sp(c,x,.6,z,1.35,.95);sp(c,x,1.25,z-.3,.85,.75);cir(x,z,1.2,1.6,1)}});
let ownCols=['#d98e63','#4a7fb5','#e9dcc3','#7b5ea7','#3fb68b'];const OWN=()=>pk(ownCols);
const SETS={
jungle:{n:'Jungle',sky:'#a8e6cf',gr:'#5fae57',edge:['s','#2c7d4c'],hut:['#a8784f','#6cbf4c'],p:'bush hut fern tree bush ruin tree fern log bush rock tree fern totem stump steps'},
snow:{n:'Winter town',sky:'#bcdcf5',gr:'#f1f7fc',edge:['n','#ffffff'],hut:['#8a5f3c','#f8fcff'],p:'house pine igloo hut pine bank snowman pine fence igloo logs bank steps'},
toys:{n:'Toy room',sky:'#ffe0c2',gr:'#e8a86f',edge:['b','#f4845f'],hut:['#3f8efc','#ffd83d'],p:'blocks tent hut book ball tent cups car teddy tent duckie book blocks steps'},
market:{n:'Fruit market',sky:'#ffe7ad',gr:'#d9a86c',edge:['b','#b5633a'],hut:['#c98a4b','#1f9d8b'],p:'stall hay hut crates rugs stall barrel hay cart rugs crates hay steps'},
reef:{n:'Coral reef',sky:'#48b4dc',gr:'#ecd19a',edge:['s','#2a7fa8'],hut:['#7f97a3','#e0529c'],p:'coral kelp hut brain weed kelp wreck clam kelp weed chest rock steps',fog:1},
own:{n:'Our place',sky:'#dfe9ea',gr:'#b98a5e',half:20,hut:['#fffdf2','#ff9fc0'],p:'sofa table shelf bag bed wardrobe wash plant boxes bag hut wash steps'}};
const KEYS=Object.keys(SETS);
const photos=[];let scene,sun,ppl,sid,curKey='',N,grid,open;
function build(k,mini){
  const s=SETS[k];curKey=k;HF=s.half||(mini?20:R0.HALF);chunks={};CO=[];const big=(HF*HF)/400;seed=KEYS.indexOf(k)*7919+4211;
  if(scene)scene.traverse(o=>{if(o.isMesh&&!o.userData.keep){o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose()}});
  scene=new T.Scene;const sky=new T.Color(s.sky);scene.background=sky;scene.fog=new T.Fog(scene.background,s.fog?10:30,s.fog?48:95);
  scene.add(new T.HemisphereLight('#ffffff','#b9a58c',.72));sun=new T.DirectionalLight('#fff4dc',.75);sun.position.set(32,60,22);sun.castShadow=true;const sm=mini?1024:keyed?4096:2048;sun.shadow.mapSize.set(sm,sm);const sc=sun.shadow.camera;sc.left=sc.bottom=-HF-4;sc.right=sc.top=HF+4;sc.far=160;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun);
  bx(k==='own'&&photos[0]?photos[0].floor:s.gr,0,-1,0,HF*2+(s.half?0:60),1,HF*2+(s.half?0:60));
  /* home base */
  cy('#ffd83d',0,0,0,1.5,.12);cy('#fffdf2',0,0,0,.28,3);bx('#ff5d5d',.75,2.1,0,1.3,.8,.1);cir(0,0,.3,3);
  const list=s.p.split(' '),used=[[0,0,3.2]],n=s.half?26*big*2.4:74*big,RAD={bush:1.55,fern:1.45,stump:1.4,rock:1.75,igloo:1.95,snowman:1.3,barrel:1.6,cups:1.4,duckie:1.6,crates:1.3,hay:1.75,weed:1.5,kelp:1.4,coral:1.4,clam:1.65,chest:1.35,blocks:1.5,ball:1.6,teddy:1.55,tent:1.6,tree:1.2,pine:1.5,totem:1.2,plant:1.2,boxes:1.3,bag:1.45,wash:1.5};
  for(let i=0;i<n;i++)for(let t=0;t<90;t++){const x=r(HF-2.6,2.6-HF),z=r(HF-2.6,2.6-HF),R=RAD[list[i%list.length]]||2.35;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+R))continue;used.push([x,z,R]);PR[list[i%list.length]](x,z,r()<.5?1:0);break}
  /* and a last pass of low cover in the gaps that are left */
  const low=list.filter(k=>RAD[k]&&RAD[k]<1.6);for(let i=0;i<500*big;i++){const x=r(HF-2,2-HF),z=r(HF-2,2-HF),k=low[i%low.length];if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+RAD[k]+.35))continue;used.push([x,z,RAD[k]]);PR[k](x,z,0)}
  chunks.g=null;delete chunks.g;
  if(s.edge)for(let i=-HF;i<=HF;i+=4)for(const[a,b]of[[i,-HF-2.4],[i,HF+2.4],[-HF-2.4,i],[HF+2.4,i]]){const h=r(4.6,2.6);if(s.edge[0]==='b')bx(s.edge[1],a,0,b,4,2.8,4);else put(s.edge[0],s.edge[1],a,h*.3,b,3,h,3,r(3))}
  if(!s.half&&k!=='toys'&&!s.fog)for(let i=0;i<10;i++){const a=r(6.3),d=HF+r(30,18),y=r(26,16);for(let j=0;j<3;j++)sp('#ffffff',Math.cos(a)*d+j*3-3,y+(j%2),Math.sin(a)*d,3,1.6)}
  const mt=new T.MeshLambertMaterial({vertexColors:true});
  for(const c of Object.values(chunks)){const g=new T.BufferGeometry;['position','normal','color'].forEach((n,i)=>g.setAttribute(n,new T.Float32BufferAttribute(c[i],3)));const m=new T.Mesh(g,mt);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
  chunks=null;pos=nor=col=null;rend.shadowMap.needsUpdate=true; // the scenery never moves, so its shadows are drawn once
  if(s.half)for(let i=0;i<4;i++){let mt;const ph=photos.length&&photos[i%photos.length];if(ph){const tx=new T.CanvasTexture(ph.c);tx.encoding=T.sRGBEncoding;mt=new T.MeshBasicMaterial({map:tx,fog:false})}else mt=new T.MeshLambertMaterial({color:['#f2c6a0','#a9d3cb','#f2dca0','#c9b8dd'][i]});
    const w=new T.Mesh(new T.PlaneGeometry(HF*2,HF),mt),a=i*Math.PI/2;w.position.set(-Math.sin(a)*HF,HF/2,-Math.cos(a)*HF);w.rotation.y=a;scene.add(w)}
  N=HF*2;grid=new Uint8Array(N*N);for(let i=0;i<N*N;i++)grid[i]=hit(i%N+.5-HF,(i/N|0)+.5-HF,.46)?1:0;
  open=new Uint8Array(N*N);const q=[cell({x:0,z:1.5})];open[q[0]]=1;for(const c of q)for(const d of[1,-1,N,-N]){const e=c+d;if(e<0||e>=N*N||open[e]||grid[e]||d===1&&e%N===0||d===-1&&c%N===0)continue;open[e]=1;q.push(e)}
  ppl=[];sid=null;
}
/* ---- space: collisions, sight lines, paths ---- */
const solid=c=>!c.soft&&c.y<1.3;
const near=(c,x,z)=>{if(c.r)return[c.x,c.z,Math.hypot(x-c.x,z-c.z)-c.r];const a=Math.max(c.x-c.w,Math.min(c.x+c.w,x)),b=Math.max(c.z-c.d,Math.min(c.z+c.d,z));return[a,b,Math.hypot(x-a,z-b)]};
const blocks=(p,c)=>!c.soft&&(p.y||0)<c.h-.2&&(p.y||0)+1.4>c.y;
const hit=(x,z,R)=>CO.some(c=>solid(c)&&near(c,x,z)[2]<R);
const walk=(p,dx,dz)=>{p.x+=dx;p.z+=dz;for(const c of CO){if(Math.abs(p.x-c.x)>5||Math.abs(p.z-c.z)>5||!blocks(p,c))continue;const n=near(c,p.x,p.z),R=.42;if(n[2]>=R)continue;
    if(c.r){const l=Math.hypot(p.x-c.x,p.z-c.z)||1;p.x=c.x+(p.x-c.x)/l*(c.r+R);p.z=c.z+(p.z-c.z)/l*(c.r+R)}
    else if(n[2]>1e-4){p.x=n[0]+(p.x-n[0])/n[2]*R;p.z=n[1]+(p.z-n[1])/n[2]*R}
    else{const a=c.w-Math.abs(p.x-c.x),b=c.d-Math.abs(p.z-c.z);a<b?p.x=c.x+Math.sign(p.x-c.x||1)*(c.w+R):p.z=c.z+Math.sign(p.z-c.z||1)*(c.d+R)}}
  const L=HF-.6;p.x=Math.max(-L,Math.min(L,p.x));p.z=Math.max(-L,Math.min(L,p.z))};
/* p falls, lands on the highest thing under its feet, and bumps its head on roofs */
const gravity=(p,dt)=>{p.y=p.y||0;p.vy=(p.vy||0)-19*dt;p.y+=p.vy*dt;let fl=0;for(const c of CO){if(c.soft||Math.abs(p.x-c.x)>4||Math.abs(p.z-c.z)>4)continue;const d=near(c,p.x,p.z)[2];if(d<.15&&c.h<=p.y+.3+Math.max(0,-p.vy*dt))fl=Math.max(fl,c.h);if(d<.2&&c.y>p.y&&p.y+1.5>c.y&&p.vy>0){p.y=c.y-1.5;p.vy=0}}
  p.air=p.y>fl+.02;if(p.y<=fl){p.y=fl;p.vy=0;p.air=false;p.gt=.1}else p.gt=(p.gt||0)-dt;p.fl=fl};
const clear=(a,ay,b,by,close)=>{const dx=b.x-a.x,dz=b.z-a.z,x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z);for(const c of CO){const cw=c.r||c.w,cd=c.r||c.d;if(c.x+cw<x0||c.x-cw>x1||c.z+cd<z0||c.z-cd>z1||c.soft&&close)continue;let t0=0,t1=1;
    if(c.r){const fx=a.x-c.x,fz=a.z-c.z,A=dx*dx+dz*dz,B=2*(fx*dx+fz*dz),q=B*B-4*A*(fx*fx+fz*fz-c.r*c.r);if(q<=0||!A)continue;const s=Math.sqrt(q);t0=Math.max(0,(-B-s)/2/A);t1=Math.min(1,(-B+s)/2/A)}
    else{for(const[o,d,l,h]of[[a.x,dx,c.x-c.w,c.x+c.w],[a.z,dz,c.z-c.d,c.z+c.d]]){if(Math.abs(d)<1e-6){if(o<l||o>h)t1=-1;continue}const u=(l-o)/d,v=(h-o)/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}}
    if(t0>=t1)continue;const y0=ay+(by-ay)*t0,y1=ay+(by-ay)*t1;if(Math.min(y0,y1)<c.h&&Math.max(y0,y1)>c.y)return false}return true};
const tall=p=>(p.duck?.85:1.6)+(p.big?.8:0);
const sees=(a,ay,p)=>{const d=Math.hypot(a.x-p.x,a.z-p.z)<2.6,h=tall(p),y=p.y||0;ay+=a.y||0;return clear(a,ay,p,y+h*.9,d)||clear(a,ay,p,y+h*.5,d)};
const cell=p=>Math.max(0,Math.min(N-1,Math.floor(p.x+HF)))+N*Math.max(0,Math.min(N-1,Math.floor(p.z+HF))),mid=i=>({x:i%N+.5-HF,z:(i/N|0)+.5-HF});
const path=(a,b)=>{const s=cell(b),e=cell(a),pr=new Int32Array(N*N).fill(-1),q=[s];pr[s]=s;for(let i=0;i<q.length&&pr[e]<0;i++){const c=q[i],x=c%N;for(const[d,ok]of[[1,x<N-1],[-1,x>0],[N,c<N*N-N],[-N,c>=N]])if(ok&&pr[c+d]<0&&(!grid[c+d]||c+d===e)){pr[c+d]=c;q.push(c+d)}}if(pr[e]<0)return[];const o=[];let c=e;while(c!==s){c=pr[c];o.push(mid(c))}return o};
const spots=(n,gap)=>{const o=[];const all=[...open.keys()].filter(i=>open[i]),pickd=[];for(let i=0;i<Math.min(all.length,1300);i++){const j=i+Math.random()*(all.length-i)|0;[all[i],all[j]]=[all[j],all[i]];pickd.push(all[i])}const c=pickd.map(i=>{const p=mid(i);let s=Math.random()*1.6;if(Math.hypot(p.x,p.z)<5)s-=9;if(CO.some(c=>c.soft&&near(c,p.x,p.z)[2]<-.5))s+=2.2;for(const d of[1,-1,N,-N])if(grid[i+d])s+=.8;if(!clear({x:0,z:.8},1.5,p,.8))s+=1.2;return[s,p]}).sort((a,b)=>b[0]-a[0]);
  for(const[,p]of c){if(o.length>=n)break;if(o.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>gap))o.push(p)}return o};
/* ---- people ---- */
const PC=['#ff5d5d','#3f8efc','#ffd83d','#a66bff','#ff9a3d','#3fd0a0','#ff8fc0','#f4f7f7'];
const lab=t=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='700 36px Fredoka,sans-serif';const w=Math.min(250,x.measureText(t).width+30);x.fillStyle='#0c302d';x.fillRect(128-w/2,4,w,54);x.fillStyle='#fff';x.textAlign='center';x.fillText(t,128,44,236);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,fog:false}));s.scale.set(3,.75,1);s.position.y=2.5;s.visible=false;return s};
const pin=c=>{const k=document.createElement('canvas');k.width=96;k.height=128;const x=k.getContext('2d');x.fillStyle=c;x.strokeStyle='#0c302d';x.lineWidth=8;x.lineJoin='round';x.beginPath();x.moveTo(28,8);x.lineTo(68,8);x.lineTo(68,58);x.lineTo(90,58);x.lineTo(48,118);x.lineTo(6,58);x.lineTo(28,58);x.closePath();x.fill();x.stroke();const tx=new T.CanvasTexture(k);tx.encoding=T.sRGBEncoding;return new T.SpriteMaterial({map:tx,depthTest:false,fog:false,sizeAttenuation:false})};
const PIN={red:pin('#ff5d5d'),sun:pin('#ffd83d')};
const person=(name,ci,x,z)=>{const g=new T.Group,b=new T.Group;g.add(b);const mt=c=>new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear()}),c=PC[ci%8],add=(gm,cl,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(gm,mt(cl));m.position.set(x,y,z);m.scale.set(sx,sy,sz);b.add(m);return m};
  const hd=new T.Group;hd.position.y=1;b.add(hd);const top=(...a)=>{const m=add(...a);m.position.y-=1;hd.add(m);return m};
  const S=new T.SphereGeometry(1,14,10),B=new T.CylinderGeometry(.8,1,1,12);
  add(B,c,0,.68,0,.32,.62,.32);top(S,'#f2c39b',0,1.27,0,.36,.34,.35);top(S,c,0,1.42,.03,.38,.25,.38);top(B,c,0,1.4,-.3,.24,.06,.24);
  for(const s of[-1,1]){top(S,'#fff',s*.13,1.27,-.31,.085,.1,.06);top(S,'#0c302d',s*.13,1.27,-.365,.045,.055,.03)}
  const L=[-1,1].map(s=>add(B,'#33505a',s*.15,.2,0,.12,.4,.12)),A=[-1,1].map(s=>add(S,'#f2c39b',s*.42,.72,-.04,.11,.24,.11));
  const bl=new T.Mesh(new T.CircleGeometry(.5,14),new T.MeshBasicMaterial({color:'#0c302d',transparent:true,opacity:.28,depthWrite:false}));bl.rotation.x=-Math.PI/2;g.add(bl);
  const vest=add(B,'#ff8a1f',0,.74,0,.36,.3,.36);vest.visible=false;const l=lab(name);g.add(l);const bk=new T.Sprite(PIN.red);bk.scale.set(.075,.1,1);bk.position.y=3.1;bk.visible=false;bk.renderOrder=9;g.add(bk);const p={x,z,y:0,name,ci,hd,bk,bl,vest,cu:null,frz:0,an:{},duck:false,yaw:0,g,b,L,A,l,ph:0,mv:0,out:false,way:[]};g.position.set(x,0,z);scene.add(g);ppl.push(p);return p};
const anim=(p,dt)=>{p.g.position.set(p.x,p.y||0,p.z);p.bl.position.y=.05-(p.y||0)+(p.fl??(p.y||0));p.g.rotation.y=p.yaw;const s=p.duck?.58:1;p.b.scale.y+=(s-p.b.scale.y)*Math.min(1,dt*14);const hs=p.big?2.3:1;p.hd.scale.setScalar(p.hd.scale.x+(hs-p.hd.scale.x)*Math.min(1,dt*8));p.ph+=dt*p.mv*2.6;const w=p.air?.7:p.mv>.2?Math.sin(p.ph)*.75:0;p.L[0].rotation.x=w;p.L[1].rotation.x=-w;p.L.forEach((m,i)=>m.position.z=(i?-1:1)*-w*.14);
  if(p.cover){p.A.forEach((m,i)=>m.position.set((i?1:-1)*.16,1.28,-.4))}else p.A.forEach((m,i)=>m.position.set((i?1:-1)*.42,.72,(i?1:-1)*w*.2-.04));
  if(p.jump>0){p.jump-=dt;p.b.position.y=Math.abs(Math.sin(p.jump*9))*.8}else p.b.position.y=0};
const follow=(p,v,dt)=>{const w=p.way[0];if(!w){p.mv=0;return false}const dx=w.x-p.x,dz=w.z-p.z,d=Math.hypot(dx,dz);if(d<.28){p.way.shift();return true}const o=[p.x,p.z];walk(p,dx/d*Math.min(d,v*dt),dz/d*Math.min(d,v*dt));turn(p,Math.atan2(-dx,-dz),dt*9);p.mv=v;
  if(Math.hypot(p.x-o[0],p.z-o[1])<v*dt*.2){if((p.st=(p.st||0)+dt)>.5){p.way=[];p.st=0}}else p.st=0;return true};
const turn=(p,a,k)=>{let d=(a-p.yaw+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;p.yaw+=(d-Math.PI)*Math.min(1,k)};
/* ---- game state ---- */
let S={v:'home'},me=null,yaw=0,pit=-.2,joy=[0,0],keys={},orb=0,noteT=0;
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const NM=i=>esc(S.names[i]);
const PLAY={hide:1,hunted:1,seek:1,ohide:1,oseek:1};
const seeking=()=>S.v==='seek'||S.v==='oseek'&&S.role!=='hider'; // role is hider, seeker, or helper once caught
const say=t=>$('say').textContent=t||'';
/* effects on the person holding this device: name -> seconds left */
let fx={},popT=0,fogWas=null;
const FX={...R0.POWERS,...R0.CURSES,frozen:{n:'Frozen',d:"The seeker's freeze blaster got you"},swap:{n:'Caught!',d:'Get ready to help seek',t:R0.SWAP}};
const pop=(t,d,c)=>{$('pop').className=c;$('pop').innerHTML=`<b>${esc(t)}</b><span>${esc(d)}</span>`;$('pop').hidden=false;popT=2.6};
const fog=on=>{if(!scene||!!fogWas===on)return;if(on){fogWas=[scene,scene.fog.near,scene.fog.far,scene.fog.color.getHex()];scene.background=new T.Color('#c4cbc9');scene.fog.color.set('#c4cbc9');scene.fog.near=1;scene.fog.far=9}else{const[s,a,b,c]=fogWas;fogWas=null;s.fog.near=a;s.fog.far=b;s.fog.color.setHex(c);s.background=new T.Color(c)}};
const fxOn=(k,t)=>{if(!k){pop('Lucky!','Nothing bad this time','good');beep(740,.12);return}const e=FX[k],good=e.good===true;fx[k]=t??e.t;pop(e.n+(good?'!':''),e.d,good?'good':'bad');good?[520,660,880].forEach((f,i)=>setTimeout(()=>beep(f,.12,.16),i*80)):[330,247].forEach((f,i)=>setTimeout(()=>beep(f,.18,.16),i*130));if(k==='fog')fog(true);if(k==='knees'&&me&&me.duck)duck();fxUI()};
const fxUI=()=>{$('fx').innerHTML=Object.keys(fx).map(k=>`<span class="${FX[k].good?'good':'bad'}">${FX[k].n} ${Math.ceil(fx[k])}</span>`).join('')};
const fxStep=dt=>{let c=false;for(const k in fx){const a=Math.ceil(fx[k]);fx[k]-=dt;if(fx[k]<=0){delete fx[k];if(k==='fog')fog(false);c=true}else if(Math.ceil(fx[k])!==a)c=true}if(c)fxUI();if(popT>0&&(popT-=dt)<=0)$('pop').hidden=true};
function fxClear(){fx={};fog(false);popT=0;$('pop').hidden=true;$('edge').hidden=true;$('fx').innerHTML=''}
const stuck=()=>!!(fx.gum||fx.frozen||fx.swap);
/* sprint: 4 seconds of it, then get your breath back */
let run=false,sta=1,rest=0,puffed=false;
const sprinting=()=>run&&!puffed&&!stuck()&&!!me;
const staStep=(dt,moving)=>{if(sprinting()&&moving){sta-=dt/4;rest=.8;if(sta<=0){sta=0;puffed=true;setRun(false);say('Out of breath')}}else if((rest-=dt)<=0){sta=Math.min(1,sta+dt/7);if(puffed&&sta>.3)puffed=false}const b=$('sta').firstElementChild.style;b.width=sta*100+'%';b.background=puffed?'#ff5d5d':sta<.35?'#ff9a3d':'#5fd07f'};
const setRun=v=>{if(v&&puffed){say('Catch your breath first');v=false}run=v;$('run').setAttribute('aria-pressed',v)};
const speed=()=>stuck()?0:(me.duck?(sprinting()?3.9:2.2):sprinting()?8.2:5.2)*(fx.heavy?.5:1)*(fx.boots?1.45:1)*(fx.lead?.45:1);
let wl=null;const awake=on=>{try{if(on&&!wl&&navigator.wakeLock){wl='…';navigator.wakeLock.request('screen').then(x=>{wl=x;x.addEventListener('release',()=>wl=null)}).catch(()=>wl=null)}else if(!on&&wl&&wl.release){wl.release();wl=null}}catch{}};
/* the keep-moving warning. marked comes from the server in a party */
const nag=(an,marked)=>{$('edge').hidden=!marked;me.mark=marked;const n=Math.ceil(R0.STILL-an.t);if(marked){if(!S.wm){S.wm=1;say('Marked! Move away');beep(240,.3,.2)}}else{if(S.wm){S.wm=0;S.wn=0;say('Mark gone. Keep moving')}else if(an.t>2.5&&n!==S.wn){S.wn=n;say(`Keep moving! Marked in ${n}`)}else if(an.t<1&&S.wn){S.wn=0;say('')}}};
const crossed=(n,was)=>Math.floor((SEEK-S.left)/n)>Math.floor((SEEK-was)/n);
/* markers over people: red for marked, yellow for glowing, squeaking or seen with X-ray */
const pins=()=>{for(const p of ppl){const on=seeking()&&!p.out&&p.g.visible,sh=p.shine||fx.xray;p.bk.visible=on&&!!(p.mark||sh)||p===me&&PLAY[S.v]===1&&!!(p.mark||fx.glow||fx.squeak);p.bk.material=p.mark?PIN.red:PIN.sun}};
const num=(t,l)=>{$('num').hidden=t==null;if(t!=null){$('num').textContent=t;$('num').classList.toggle('low',!!l)}};
const html=(h,b)=>{card.innerHTML=h;card.scrollTop=0;for(const k in b||{})if($(k))$(k).onclick=b[k]};
let keyed=matchMedia('(hover:hover) and (pointer:fine)').matches;
const ctl=()=>{const p=!!PLAY[S.v];document.body.classList.toggle('keyed',keyed);$('stick').hidden=!p||keyed;$('keys').hidden=!p||!keyed;
  $('keys').innerHTML=[['W A S D','run'],['Shift','hold to sprint'],['Space','jump'],['Mouse',document.pointerLockElement?'look, Esc to free it':'click the game, then look'],...(seeking()?[['Click','catch']]:[['C','duck or stand']]),...(S.v==='hide'?[['Enter',"I'm hidden"]]:[])].map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('')};
const setKeyed=k=>{if(k!==keyed){keyed=k;ctl()}};
const mode=()=>{const p=!!PLAY[S.v];card.hidden=p;$('act').hidden=!p;ctl();if(!p&&document.pointerLockElement)document.exitPointerLock();$('dot').hidden=!seeking();$('hm').hidden=S.v==='home';$('duck').hidden=seeking();$('snd').hidden=p;if(!p){num(null);say('');fxClear();awake(false)}else awake(true);
  $('sta').hidden=$('run').hidden=$('jump').hidden=!p;if(!p||S.v==='hide'||S.v==='ohide'||S.v==='seek'){sta=1;puffed=false}run=false;$('run').setAttribute('aria-pressed',false);$('main').hidden=!seeking()&&S.v!=='hide';$('main').textContent=seeking()?'Catch':"I'm hidden";keys={};joy=[0,0];stickUI()};
const go=o=>{Object.assign(S,o);mode();if(VIEW[S.v])VIEW[S.v]()};
const world=k=>{if(curKey!==k||k==='own')build(k);else{ppl.forEach(p=>scene.remove(p.g));ppl=[];sid=null}me=null};
const label=k=>SETS[k].n;
const thumbs={};const thumb=()=>{if(thumbs.jungle)return;cam.clearViewOffset();const keep=curKey;rend.setPixelRatio(1);rend.setSize(260,195,false);cam.aspect=4/3;cam.updateProjectionMatrix();for(const k of KEYS)if(k!=='own'){build(k,true);cam.position.set(10,11,16);cam.lookAt(0,0,-1);rend.shadowMap.needsUpdate=true;rend.render(scene,cam);thumbs[k]=cv.toDataURL('image/jpeg',.8)}curKey='';world(keep);size()};
const CAMI='<svg viewBox="0 0 100 75" aria-hidden="true"><rect width="100" height="75" fill="#ffd83d"/><rect x="16" y="22" width="68" height="42" rx="7" fill="#0c302d"/><rect x="36" y="13" width="28" height="13" rx="4" fill="#0c302d"/><circle cx="50" cy="43" r="14" fill="#fffdf2"/><circle cx="50" cy="43" r="8" fill="#14b8a8"/></svg>';
const tiles=(v,ks=KEYS,on)=>{thumb();return`<div class="sets">${ks.map(k=>`<button data-k="${k}"${on?` aria-pressed="${on===k}"`:''}>${k==='own'?CAMI:`<img alt="" src="${thumbs[k]}">`}${label(k)}${v?`<em>${v[k]?esc(v[k].join(', ')):''}</em>`:''}</button>`).join('')}</div>`};
const each=f=>card.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>f(b.dataset.k));
const VIEW={
online(){const code=S.code||'';
  html(`<h1>Party with friends</h1><p class="lead">Everyone plays on their own phone, iPad or laptop. 2 to 8 players.</p><div class="nm one"><input type="text" id="nn" maxlength="12" autocomplete="off" placeholder="Your nickname" aria-label="Your nickname" value="${esc(D0.nick||'')}"></div><div class="row">${code?'':'<button class="go" id="mk">Create a party</button></div><p class="lead">Or join a friend with their code:</p><div class="row">'}<input type="text" id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Party code" aria-label="Party code" value="${esc(code)}"><button id="jn"${code?' class="go"':''}>Join</button></div><p class="lead" id="err" role="alert">${esc(S.err||'')}</p>`,
  {async mk(){if(!nick())return;$('mk').disabled=true;try{const q=await fetch('/api/party',{method:'POST'});if(!q.ok)throw 0;join((await q.json()).code)}catch{if($('mk')){$('mk').disabled=false;$('err').textContent="Couldn't create a party. Check your connection and try again."}}},
   jn(){if(!nick())return;const c=$('cd').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==5)return $('err').textContent='A party code has 5 letters.';join(c)}})},
joining(){html(`<h1>${net&&!net.quiet?`Joining ${esc(net.code)}…`:'Getting a game ready…'}</h1><p class="lead">This takes a moment.</p>`)},
lobby(){const m=net.room,i=m.ps.find(p=>p.id===net.id)||{},host=m.host===net.id,run=m.ph!=='lobby',v={};for(const p of m.ps)if(p.vote)(v[p.vote]=v[p.vote]||[]).push(p.n);const n=m.ps.filter(p=>p.on).length,h=m.ps.find(p=>p.id===m.host);
  const bots=m.ps.filter(p=>p.bot).length,list=`<p class="lead">${m.ps.map(p=>`<span class="who${p.on?'':' off'}">${esc(bn(p))}${p.id===net.id?' (you)':''}</span>`).join(' ')}</p>`,vote=`<p class="lead">Vote for a setting:</p>${tiles(v,R0.SETTINGS,i.vote||'-')}`;
  if(m.pub)html(`<h1>${run?'A game is running':'Finding players'}</h1><p class="lead">${run?"You'll join the next one.":`Starts in <b id="cdn">${toGo()}</b>. Bots fill any empty places.`}</p>${list}${run?'':vote+(n<2?'<div class="row"><button class="go" id="nw">Start now with bots</button></div>':'')}`,{nw:()=>send({t:'now'})});
  else html(`<div class="code"><span>Party code</span><b>${esc(m.code)}</b><button id="iv">Invite friends</button></div>${m.note?`<p class="lead"><b>${esc(m.note)}</b></p>`:''}${list}${run?'<p class="lead">A game is running. You\'ll join the next one.</p>':`${host?`<div class="row"><button id="bp"${m.ps.length>7?' disabled':''}>Add a bot</button>${bots?'<button id="bm">Remove a bot</button>':''}</div>`:''}${vote}<div class="row">${host?`<button class="go" id="st"${n<2?' disabled':''}>${n<2?'Add a friend or a bot':`Start with ${n} players`}</button>`:`<span>Waiting for ${esc(h?h.n:'the host')} to start</span>`}</div>`}`,
  {st:()=>send({t:'start'}),iv:invite,bp:()=>send({t:'bot',n:1}),bm:()=>send({t:'bot',n:-1})});each(k=>send({t:'vote',set:k}))},
ocount(){ppl.forEach(p=>p.g.visible=false);html(`<h1>You're the seeker</h1><p class="lead">${net.room.tie?'It was a tie, so we drew ':'Playing in '}${label(net.room.set)}. Everyone is hiding while you count to 45. Then you have ${R0.SEEK_PARTY} seconds to find ${net.room.ps.filter(p=>p.play).length-1}. You get a power every 20 seconds, good or bad. Everyone you catch helps you seek.</p>`)},
oend(){const m=net.room,left=S.cs.filter(c=>!c.out).length;ppl.forEach(p=>{p.g.visible=true;p.l.visible=true;p.mv=0;p.bk.visible=false});
  html(`<h1>${m.note?esc(m.note):left?`${left} stayed hidden`:'Everyone was found'}</h1><div style="margin-top:8px">${oboard(m,1)}</div><div class="row">${m.pub?`<span>Next up in <b id="cdn">${toGo()}</b></span>`:m.host===net.id?`<button class="go" id="nx">${m.rd+1<m.of?'Next round':'Who won?'}</button>`:`<span>Waiting for ${esc((m.ps.find(p=>p.id===m.host)||{}).n||'the host')}</span>`}</div>`,{nx:()=>send({t:'next'})})},
owin(){const ps=net.room.ps.filter(p=>p.play),mx=Math.max(...ps.map(p=>p.sc)),w=ps.filter(p=>p.sc===mx);html(`<h1>${w.map(p=>esc(bn(p))).join(' and ')} ${w.length>1?'win':'wins'}</h1><div style="margin-top:8px">${oboard(net.room)}</div><div class="row">${net.room.pub?`<span>New game in <b id="cdn">${toGo()}</b></span>`:net.room.host===net.id?'<button class="go" id="lb">Play again</button>':'<span>Waiting for the host</span>'}</div>`,{lb:()=>send({t:'lobby'})})},
home(){if(curKey!=='jungle')world('jungle');else world('jungle');
  html(`<h1>hide.n.seek</h1><p class="lead">The 3D hide n seek game. Run, duck behind something and stay quiet while the seeker counts to 45. <a href="/how-to-play">How to play</a></p><div class="menu"><button class="go" id="q">Play with random people</button><button class="go" id="o">Party with friends</button><button id="bt">Play with bots</button><button id="a">Share one screen</button><button id="b">Hide alone</button><button id="c">Seek alone</button></div>${D0.hideBest||D0.seekBest?`<p class="lead">${[D0.hideBest&&`Longest hide: ${D0.hideBest} s`,D0.seekBest&&`Best hunt: all found with ${D0.seekBest} s left`].filter(Boolean).join('. ')}.</p>`:''}`,
  {q:()=>quick('/api/quick',{quiet:1}),bt:()=>quick('/api/party',{quiet:1,bots:4}),o:()=>{S={v:'online'};go({})},a:()=>{S={v:'setup'};go({})},b:()=>{S={v:'pick',solo:'hide'};go({})},c:()=>{S={v:'pick',solo:'seek'};go({})}})},
setup(){const read=()=>{D0.names=[...card.querySelectorAll('.nm input')].map(e=>e.value);save()};
  html(`<h1>Who's playing?</h1><p class="lead">2 to 8 people, one screen.</p>${D0.names.map((n,i)=>`<div class="nm"><input type="text" id="pl-${i}" maxlength="12" autocomplete="off" placeholder="Player ${i+1}" aria-label="Name of player ${i+1}" value="${esc(n)}">${D0.names.length>2?`<button data-x="${i}" aria-label="Remove player ${i+1}">×</button>`:''}</div>`).join('')}<div class="row">${D0.names.length<8?'<button id="ad">Add a player</button>':''}<button class="go" id="st">Vote for a setting</button></div>`,
  {ad(){read();D0.names.push('');save();go({});$('pl-'+(D0.names.length-1)).focus()},st(){read();fresh(D0.names.map((n,i)=>n.trim()||'Player '+(i+1)))}});
  card.oninput=()=>{if(S.v==='setup')read()};card.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{read();D0.names.splice(+b.dataset.x,1);save();go({})})},
pick(){html(`<h1>Where to?</h1><p class="lead">${S.solo==='hide'?`Hide before the count reaches 45, then last ${SEEK} seconds. Keep moving: stay in one place for 5 seconds and you get marked. She gets a power every 20 seconds, and you might get something bad every 15.`:`Five of them are hiding. You have ${SEEK} seconds. They keep moving, and anyone you catch helps you seek. You get a good or bad power every 20 seconds.`}</p>${tiles()}`);each(k=>{S.set=k;k==='own'?go({v:'scan'}):solo()})},
vote(){html(`<h1>${NM(S.vi)}, where should we play?</h1><p class="lead">Vote ${S.vi+1} of ${S.names.length}. Tap one, then ${keyed?'swap seats':'pass it on'}.</p>${tiles(S.vt)}`);
  each(k=>{(S.vt[k]=S.vt[k]||[]).push(S.names[S.vi]);if(++S.vi<S.names.length)return go({});const mx=Math.max(...Object.values(S.vt).map(a=>a.length)),w=Object.keys(S.vt).filter(k=>S.vt[k].length===mx),set=w[Math.random()*w.length|0];go({v:set==='own'?'scan':'ready',set,tie:w.length>1})})},
scan(){world('own');const n=photos.length;
  html(`<h1>${n?`${n} of 4 walls done`:'Scan your room'}</h1><p class="lead">Stand in the middle and take a sideways photo of each wall. ${keyed?'Take them on a phone or iPad, then choose them here. ':''}They become the walls of a 3D room, and the furniture takes its colours from them.${n&&n<4?' You can start now and the photos will repeat.':''}</p>${n?`<div class="ph">${photos.map((p,i)=>`<img alt="Wall ${i+1}" src="${p.u}">`).join('')}</div>`:''}<div class="row">${n<4?`${keyed?'':`<label class="btn ${n?'':'go'}">Photograph wall ${n+1}<input type="file" id="p1" accept="image/*" capture="environment"></label>`}<label class="btn">Choose photos<input type="file" id="p2" accept="image/*" multiple></label>`:''}${n?'<button class="go" id="ok">Play in this room</button><button id="re">Start again</button>':''}</div><p class="lead" id="err" role="alert"></p>`,
  {ok:()=>S.solo?solo():go({v:'ready'}),re:()=>{photos.length=0;go({})}});
  for(const i of['p1','p2'])if($(i))$(i).onchange=async e=>{let bad=0;for(const f of[...e.target.files].slice(0,4-photos.length))try{photos.push(await readPhoto(f))}catch{bad=1}if(photos.length){ownCols=photos.flatMap(p=>p.cols)}go({});if(bad)$('err').textContent="One photo wouldn't open. Try another."}},
ready(){world(S.set);const s=S.ord[S.rd];S.sk=s;S.hs=S.names.map((_,i)=>(s+1+i)%S.names.length).slice(0,-1);S.hi=0;S.cs=[];
  html(`<h1>${NM(s)} is the seeker</h1><p class="lead">${S.tie?`It was a tie, so we drew ${label(S.set)}.`:`We're playing in ${label(S.set)}.`} ${NM(s)}, turn around and count to 45 out loud${S.hs.length>1?', once for each person hiding':''}. No peeking.</p><div class="row"><button class="go" id="k">${NM(S.hs[0])} hides first</button></div>`,{k:()=>go({v:'turn'})})},
turn(){world(S.set);const p=S.hs[S.hi];html(`<h1>${NM(p)}, get ready to run</h1><p class="lead">${keyed?'W A S D or the arrow keys run, and the mouse looks around.':'Left thumb moves, right thumb looks around.'} Bushes and other soft things can be stood in. Everyone else, look away.</p><div class="row"><button class="go" id="k">Start the count</button></div>`,{k:()=>{me=person(S.names[p],p,0,3.7);me.yaw=yaw=Math.PI;pit=-.25;go({v:'hide',t:0,sec:-1})}})},
found(){world(S.set);S.pool=null;S.cs=S.cs.map(c=>Object.assign(person(S.names[c.p],c.p,c.x,c.z),{duck:c.duck,yaw:c.yaw,p:c.p,y:c.y}));ppl.forEach(p=>p.g.visible=false);
  html(`<h1>45! Ready or not</h1><p class="lead">Over to ${NM(S.sk)}. ${S.cs.length} hiding, ${SEEK} seconds. You get a good or bad power every 20 seconds. Walk up and touch them, or get close, aim the dot and ${keyed?'click':'press Catch'}.</p><div class="row"><button class="go" id="k">Here I come</button></div>`,{k:()=>{ppl.forEach(p=>p.g.visible=true);seekGo()}})},
end(){ppl.forEach(p=>{p.g.visible=true;p.l.visible=true;p.mv=0});const left=S.cs.filter(c=>!c.out).length;
  if(S.solo==='seek')return html(`<h1>${left?`${5-left} of 5 found`:`All five, with ${Math.ceil(S.left)} s left`}</h1><p class="lead">${left?'Look around: the labels show where they were.':'Nobody hides from you.'}</p>${AG}`,again);
  if(S.solo)return html(`<h1>${S.win?'You were never found':`Caught after ${S.sur} seconds`}</h1><p class="lead">${S.win?`You lasted all ${SEEK} seconds.`:`Your longest is ${D0.hideBest} seconds.`}</p>${AG}`,again);
  const last=S.rd+1>=S.names.length;html(`<h1>${left?`${left} stayed hidden`:`${NM(S.sk)} found everyone`}</h1><div style="margin-top:8px">${board(1)}</div><div class="row">${last?'<button class="go" id="w">Who won?</button>':'<button class="go" id="x">Next round, same setting</button><button id="y">Vote again</button>'}</div>`,
  {w:()=>go({v:'win'}),x:()=>go({v:'ready',rd:S.rd+1,tie:false}),y:()=>go({v:'vote',rd:S.rd+1,vt:{},vi:0})})},
win(){const mx=Math.max(...S.sc),w=S.names.filter((_,i)=>S.sc[i]===mx);html(`<h1>${w.map(esc).join(' and ')} ${w.length>1?'win':'wins'}</h1><div style="margin-top:8px">${board()}</div><div class="row"><button class="go" id="a">Play again</button><button id="b">Change players</button></div>`,{a:()=>fresh(S.names),b:()=>{S={v:'setup'};go({})}})}};
const AG='<div class="row"><button class="go" id="ag">Again</button><button id="ot">Another setting</button></div>',again={ag:()=>solo(),ot:()=>go({v:'pick'})};
const board=d=>[...S.names.keys()].sort((a,b)=>S.sc[b]-S.sc[a]).map(i=>`<div class="sc"><span>${NM(i)}</span><span>${S.sc[i]}</span>${d?`<small>${S.log[i]}</small>`:''}</div>`).join('');
/* ---- online party: the server keeps time, marks, powers and scores; each device moves its own player ---- */
let net=null;
const bn=p=>p.n+(p.bot?' (bot)':'');
document.addEventListener('visibilitychange',()=>send({t:'hid',v:document.hidden}));
const toGo=()=>net&&net.at?Math.max(0,Math.ceil((net.at-performance.now())/1000)):0;
const nick=()=>{const n=$('nn').value.trim();if(!n){$('err').textContent='Type a nickname first.';$('nn').focus();return false}D0.nick=n;save();return true};
const oboard=(m,d)=>m.ps.filter(p=>p.play).sort((a,b)=>b.sc-a.sc).map(p=>`<div class="sc"><span>${esc(bn(p))}${p.id===net.id?' (you)':''}</span><span>${p.sc}</span>${d?`<small>${esc(p.log)}</small>`:''}</div>`).join('');
const send=m=>{if(net&&net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m))};
async function invite(){const u=`${location.origin}/#join-${net.code}`,b=$('iv');try{if(!keyed&&navigator.share)await navigator.share({title:'hide.n.seek',text:`Join my hide.n.seek party: ${net.code}`,url:u});else{await navigator.clipboard.writeText(u);b.textContent='Link copied'}}catch(e){if(e&&e.name!=='AbortError'&&$('iv'))b.textContent=`Tell them: ${net.code}`}}
const pkey=()=>{let k;try{k=sessionStorage.getItem('pkey')}catch{}if(!k){k=crypto.randomUUID();try{sessionStorage.setItem('pkey',k)}catch{}}return k};
const quick=async(path,o)=>{S={v:'joining'};go({});try{const q=await fetch(path,{method:'POST'});if(!q.ok)throw 0;const c=(await q.json()).code;if(S.v==='joining')join(c,o)}catch{if(S.v==='joining'){S={v:'online',err:"Couldn't connect. Check your connection and try again."};go({})}}};
function join(code,o){leave();net={code,id:0,room:null,k:'',tries:0,...o};S={v:'joining'};go({});dial()}
function dial(){const n=net,ws=n.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/party/${n.code}`);
  ws.onopen=()=>ws.send(JSON.stringify({t:'hi',key:pkey(),name:D0.nick||(n.quiet?'You':'Player')}));
  ws.onmessage=e=>{if(net!==n)return;let m;try{m=JSON.parse(e.data)}catch{return}n.tries=0;heard(m)};
  ws.onclose=e=>{if(net!==n||n.ws!==ws)return;if(e.code>=4000)return lost(e.code===4001?'You opened this party somewhere else.':n.why||'That party has closed.');if(++n.tries>6)return lost(n.room?'The connection was lost.':"Couldn't reach that party. Check the code.");if(PLAY[S.v])say('Reconnecting…');setTimeout(()=>{if(net===n)dial()},1200)}}
const lost=why=>{const code=net.code;net=null;S={v:'online',err:why,code:why.includes('closed')||why.includes('No party')?'':code};go({})};
function leave(){if(!net)return;const n=net;net=null;try{if(n.ws.readyState===1)n.ws.send('{"t":"bye"}');n.ws.close()}catch{}}
function heard(m){const n=net;
  if(m.t==='no')n.why=m.why;
  else if(m.t==='you'){n.id=m.id;if(n.bots){send({t:'bot',n:n.bots});n.bots=0}if($('say').textContent==='Reconnecting…')say('')}
  else if(m.t==='room'){n.room=m;n.at=m.wait?performance.now()+m.wait:0;if(S.cs&&S.v[0]==='o')for(const c of S.cs.filter(c=>c.id&&!m.ps.some(p=>p.id===c.id))){S.cs.splice(S.cs.indexOf(c),1);ppl=ppl.filter(p=>p!==c);scene.remove(c.g);if(PLAY[S.v])say(`${c.name} left the party`)}const mine=m.ps.find(p=>p.id===n.id),k=mine&&mine.play?m.ph+m.rd:'lobby';if(k!==n.k){n.k=k;enter(mine&&mine.play?m.ph:'lobby')}else if(['lobby','oend','owin'].includes(S.v))VIEW[S.v]()}
  else if(m.t==='tick'){S.left=m.left;for(const[id,x,z,y,d,mv,f,h]of m.ps){const p=ppl.find(q=>q.id===id);if(!p)continue;p.mark=!!(f&1);p.shine=!!(f&4);p.big=!!(f&8);
      if(id===n.id){if(!n.placed){n.placed=1;if(me){me.x=x;me.z=z;if(S.role==='hider')me.yaw=yaw=y}}if(f&2)caught(p);continue}
      p.net=[x,z,y,mv,h||0];if(p.bot&&n.room.drv===n.id){if(f&2)tagged(p);if(p.met)continue}p.duck=!!d;if(!p.met){p.met=1;p.x=x;p.z=z;p.yaw=y}if(f&2)tagged(p)}}
  else if(m.t==='fx'){if(PLAY[S.v]&&!(me&&me.out))fxOn(m.k,m.s)}
  else if(m.t==='bfx'){const p=ppl.find(q=>q.id===m.id);if(p)p.fx[m.k]=m.s}
  else if(m.t==='power'){if(S.role==='hider'&&S.v==='oseek')say(`Seeker got: ${R0.POWERS[m.k].n}`)}
  else if(m.t==='found'){const p=ppl.find(q=>q.id===m.id);if(!p)return;if(m.id===n.id)caught(p);else tagged(p,m.by)}}
/* whoever is caught joins the seekers */
const turned=p=>{Object.assign(p,{out:true,jump:1,duck:false,big:false,mark:false,shine:false,cu:null,fx:{},frz:R0.SWAP,way:[],on:null});p.vest.visible=true};
const tagged=(p,by)=>{if(p.out)return;turned(p);p.l.visible=seeking();beep(780,.2,.2);const k=S.cs.filter(q=>!q.out).length,b=ppl.find(q=>q.id===by);if(S.v==='oseek')say(`${by===net.id?'You':b?b.name:'The seeker'} found ${p.name}! ${k?`${k} left. ${p.name} is seeking now`:''}`)};
const caught=p=>{if(p.out)return;turned(p);S.role='helper';fxClear();S.wm=S.wn=0;pit=0;mode();p.g.visible=false;for(const q of ppl)q.l.visible=q!==p&&q.vest.visible;fxOn('swap');say('Now help find the others')};
function enter(ph){const m=net.room;
  if(ph==='lobby'){if(curKey!=='jungle')world('jungle');else{ppl.forEach(p=>scene.remove(p.g));ppl=[];me=null}S={v:'lobby'};return go({})}
  if(ph==='end'||ph==='win'){if(ph==='end')beep(990,.5,.2);me=null;S.cs=S.cs||[];return go({v:'o'+ph})}
  if(net.rd!==m.rd||ph==='hide'||!S.cs){net.rd=m.rd;net.placed=0;world(m.set);S={v:'',role:m.sk===net.id?'seeker':'hider',left:ph==='hide'?COUNT:R0.SEEK_PARTY,sec:-1,an:{},cs:[]};
    m.ps.filter(p=>p.play).forEach((p,i)=>{const q=person(bn(p),i,0,0);q.id=p.id;q.bot=p.bot;q.fx={};if(p.id!==m.sk)S.cs.push(q)})}
  {const hs=m.ps.filter(p=>p.play&&p.id!==m.sk);if(ph==='hide')for(const b of ppl)if(b.bot){const i=hs.findIndex(h=>h.id===b.id),a=i/hs.length*6.283;b.x=i<0?0:Math.sin(a)*3.7;b.z=i<0?1.2:Math.cos(a)*3.7;b.yaw=i<0?0:a+Math.PI;b.idle=Math.random();if(m.drv===net.id)b.met=1}}
  ppl.forEach(b=>{if(b.bot&&ph==='seek')b.idle=Math.random()*3});
  const own=ppl.find(p=>p.id===net.id),sk=ppl.find(p=>p.id===m.sk);S.sec=-1;S.wm=S.wn=0;S.an={};
  ppl.forEach(p=>{p.g.visible=true;p.l.visible=S.role==='hider'&&p!==own;p.cover=p===sk&&ph==='hide';p.vest.visible=p===sk||p.out});
  if(S.role==='seeker'){own.g.visible=false;if(ph==='hide')return go({v:'ocount'});me={x:0,z:1.2,yaw:0,duck:false,mv:0};yaw=Math.PI;pit=0;beep(880,.6,.2);go({v:'oseek'});return say(`${S.cs.length} hiding`)}
  if(!me){me=own;me.x=me.x||0;me.z=me.z||3.7;pit=-.25}
  go({v:ph==='hide'?'ohide':'oseek'});say(ph==='hide'?`Run! ${sk?sk.name:'The seeker'} is counting`:'Ready or not! Keep moving');if(ph!=='hide')beep(880,.6,.2)}
function netStep(dt){driveBots(dt);S.left=Math.max(0,S.left-dt);const h=S.v!=='oseek',s=h?Math.min(COUNT,Math.floor(COUNT-S.left)):Math.ceil(S.left);if(s!==S.sec){S.sec=s;num(s,h?s>=35:s<=10);if(h?s>0:s<=10)beep(h&&s<35?440:660)}
  for(const p of ppl){if(p===me||!p.net||p.bot&&net.room.drv===net.id)continue;const k=Math.min(1,dt*11),far=Math.hypot(p.net[0]-p.x,p.net[1]-p.z)>6;p.x+=(p.net[0]-p.x)*(far?1:k);p.z+=(p.net[1]-p.z)*(far?1:k);turn(p,p.net[2],k);p.y=(p.y||0)+(p.net[4]-(p.y||0))*Math.min(1,k*1.4);p.mv=p.net[3]}
  if(!me)return;
  if(S.v==='oseek'){if(S.role==='hider'){if(!me.out){R0.stay(S.an,me,dt,stuck());nag(S.an,!!me.mark)}}
    else if(!fx.butter&&!fx.swap&&(net.tt=(net.tt||0)-dt)<=0){const c=S.cs.find(c=>!c.out&&Math.hypot(c.x-me.x,c.z-me.z)<1.25);if(c){net.tt=.3;send({t:'catch',id:c.id})}}}
  if((net.pt=(net.pt||0)-dt)<=0&&net.placed){net.pt=.12;const y=S.role==='hider'?me.yaw:yaw,q=[me.x.toFixed(2),me.z.toFixed(2),y.toFixed(1),me.duck,me.mv.toFixed(0),(me.y||0).toFixed(1)].join();if(q!==net.pq||(net.pn=(net.pn||0)+1)>8){net.pq=q;net.pn=0;send({t:'pos',x:me.x,z:me.z,y:y%6.2832,d:me.duck,m:me.mv,h:me.y||0})}}}
function fresh(names){S={v:'vote',names,sc:names.map(()=>0),ord:shuf(names.keys()),rd:0,vt:{},vi:0};go({})}
const readPhoto=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image;i.onerror=()=>{URL.revokeObjectURL(u);no()};i.onload=()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const s=Math.max(1024/i.width,512/i.height),x=c.getContext('2d');x.drawImage(i,(1024-i.width*s)/2,(512-i.height*s)/2,i.width*s,i.height*s);URL.revokeObjectURL(u);
  const t=document.createElement('canvas');t.width=4;t.height=4;const y=t.getContext('2d');y.drawImage(c,0,0,4,4);const d=y.getImageData(0,0,4,4).data,h=k=>'#'+[0,1,2].map(j=>d[k*4+j].toString(16).padStart(2,'0')).join('');ok({c,u:c.toDataURL('image/jpeg',.6),cols:[4,5,6,7,8,9,10,11].map(h),floor:h(13),wall:h(1)})};i.src=u});
function solo(){world(S.set);S.cs=[];
  if(S.solo==='seek'){const q=shuf(['Mango','Biscuit','Noodle','Pepper','Waffle','Peanut']);spots(5,5).forEach((p,i)=>{const b=person(q[i],i+1,p.x,p.z);b.duck=Math.random()<.6;b.yaw=Math.random()*6;S.cs.push(b)});S.pool=spots(170,3);seekGo()}
  else{me=person('You',0,0,3.7);me.yaw=yaw=Math.PI;pit=-.25;sid=person('Seeker',2,0,1.1);sid.yaw=0;sid.cover=true;sid.vest.visible=true;go({v:'hide',t:0,sec:-1})}}
function seekGo(){me={x:0,z:2,yaw:0,duck:false,mv:0};yaw=Math.PI;pit=0;noteT=12;S.pool=S.pool||spots(170,3);go({v:'seek',left:SEEK,sec:-1});say(`${S.cs.length} hiding`)}
function hid(){ // this hider is done, or the count ran out
  beep(560,.2);
  if(S.solo){if(S.t<COUNT){say('Hidden. Still counting…');$('main').hidden=true;return}return hunt()}
  S.cs.push({p:S.hs[S.hi],x:me.x,z:me.z,y:me.fl||0,duck:me.duck,yaw:me.yaw});go(++S.hi<S.hs.length?{v:'turn'}:{v:'found'})}
function hunt(){beep(880,.6,.2);sid.cover=false;S.pool=spots(170,3);S.sp={};S.an={};S.wm=S.wn=0;S.look=0;S.seen=0;go({v:'hunted',left:SEEK,sec:-1});say('Ready or not, here she comes')}
function finish(win){S.left=Math.max(0,S.left);const left=S.cs.filter(c=>!c.out).length;
  if(S.solo==='hide'){S.win=win;S.sur=Math.floor(SEEK-S.left);D0.hideBest=Math.max(D0.hideBest,S.sur);save()}
  else if(S.solo){if(!left){D0.seekBest=Math.max(D0.seekBest,Math.ceil(S.left));save()}}
  else{const got=S.cs.length-left-S.cs.reduce((n,c)=>n+(c.finds||0),0),b=got+(left?0:2);S.log={};S.sc[S.sk]+=b;S.log[S.sk]=`Seeker, found ${got} of ${S.cs.length}, +${b}`;for(const c of S.cs){S.sc[c.p]+=c.out?c.finds:3;S.log[c.p]=!c.out?'Never found, +3':c.finds?`Found, then helped find ${c.finds}, +${c.finds}`:'Found'}}
  beep(win===false||left&&S.solo==='seek'?200:990,.5,.2);if(S.solo!=='hide')me=null;go({v:'end'})}
const eye=()=>({x:me.x,z:me.z,y:me.y||0});
let hop=0;const jump=()=>{if(me&&PLAY[S.v]){if(stuck())return say("You're stuck");hop=.15}};
/* bots. foe is the seeker, or null while the count is running */
const hideAI=(c,foe,dt,heavy,knees)=>{
  const d=foe?Math.hypot(c.x-foe.x,c.z-foe.z):99,seen=d<9&&sees(foe,1.5,c);
  if(seen&&!(c.scare>0)){c.scare=6;c.burst=1.8;c.idle=0;if(c.way.length&&Math.hypot(c.way[c.way.length-1].x-foe.x,c.way[c.way.length-1].z-foe.z)<8)c.way=[]}
  c.scare=(c.scare||0)-dt;c.burst=(c.burst||0)-dt;
  if(c.way.length){c.duck=false;follow(c,(c.burst>0?7.2:4.7)*(heavy?.5:1),dt);if(!c.way.length)c.duck=!knees&&Math.random()<.6;return}
  c.mv=0;c.idle=(c.idle??Math.random()*3)-dt;if(knees)c.duck=false;if(c.idle>0)return;
  c.idle=foe?2+Math.random()*4.5:99; // once hidden, wait for the seeker to start
  const E=foe||{x:0,z:0},ok=shuf(S.pool).filter(p=>{const d=Math.hypot(p.x-c.x,p.z-c.z);return(foe?d>3.5&&d<16:d>5)&&Math.hypot(p.x-E.x,p.z-E.z)>(foe?6:8)}).slice(0,5);
  const to=ok.sort((p,q)=>(clear(E,1.5,p,1)?1:0)-(clear(E,1.5,q,1)?1:0))[0];if(to)c.way=path(c,to)};
/* b hunts everyone in S.cs. fx is what the last power did to it */
const seekAI=(b,fx,dt,got)=>{const vm=(fx.boots?1.3:1)*(fx.lead?.45:1)*(fx.dizzy?.5:1)*(fx.slow?.65:1),alive=S.cs.filter(c=>!c.out);let t=null,td=1e9;
  if(!fx.dizzy)for(const c of alive){const d=Math.hypot(c.x-b.x,c.z-b.z),a=Math.atan2(-(c.x-b.x),-(c.z-b.z)),f=Math.abs(Math.atan2(Math.sin(a-b.yaw),Math.cos(a-b.yaw)));if(d<td&&d<(fx.fog?4:fx.slow?8:12)&&(f<1.05||d<1.8)&&sees(b,1.5,c)){t=c;td=d}}
  if(t){b.on=t;b.memo=1.5}else if((b.memo=(b.memo||0)-dt)<=0||b.on&&b.on.out)b.on=null;
  b.re=(b.re||0)-dt;
  if(b.on){if(b.re<=0||!b.way.length){b.re=.35;b.way=t&&td<3?[{x:t.x,z:t.z}]:path(b,b.on)}follow(b,5.4*vm,dt);if(t&&td<(fx.net?4:t.y>.8?3:1.3)&&!fx.butter)got(t);return}
  const clue=!fx.dizzy&&alive.filter(c=>(c.mark||c.shine)&&(!fx.slow||Math.hypot(c.x-b.x,c.z-b.z)<18)||fx.xray||c.mv>6&&Math.hypot(c.x-b.x,c.z-b.z)<9).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];
  if(clue&&b.re<=0){b.re=1.5;b.way=path(b,clue)}
  if(b.way.length)return follow(b,4.6*vm,dt);
  b.mv=0;b.yaw+=dt*3.2;if((b.lookT=(b.lookT||0)-dt)<=0){b.lookT=1.1;const h=!fx.slow&&Math.random()<.45&&alive.length?shuf(alive)[0]:null,near_=h?S.pool.filter(p=>Math.hypot(p.x-h.x,p.z-h.z)<13):[];const p=shuf(near_.length?near_:S.pool).slice(0,8).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z)).find(p=>Math.hypot(p.x-b.x,p.z-b.z)>4);if(p)b.way=path(b,p)}};
/* the driver's device moves the party's bots and reports where they are */
const driveBots=dt=>{const m=net.room;if(m.drv!==net.id)return;const bots=ppl.filter(p=>p.bot);if(!bots.length)return;if(!S.pool)S.pool=spots(170,3);
  const sk=ppl.find(p=>p.id===m.sk),foe=S.v==='oseek';
  /* bots run from the nearest seeker or helper */
  const foes=foe?[S.role==='seeker'?me:sk,...S.cs.filter(c=>c.out)].filter(Boolean):[],near_=b=>foes.reduce((m,f)=>!m||Math.hypot(f.x-b.x,f.z-b.z)<Math.hypot(m.x-b.x,m.z-b.z)?f:m,null);
  for(const b of bots){const grabs=t=>{if((b.ct=(b.ct||0)-dt)<=0){b.ct=.3;send({t:'catch',id:t.id,by:b.id})}};
    if(b.out){if(S.v==='oseek'){if(b.frz>0){b.frz-=dt;b.mv=0}else seekAI(b,{slow:1},dt,grabs)}continue}
    for(const k in b.fx)if((b.fx[k]-=dt)<=0)delete b.fx[k];const f=b.fx;
    if(b.id===m.sk){if(S.v!=='oseek')continue;seekAI(b,f,dt,grabs)}
    else if(f.gum||f.frozen)b.mv=0;else hideAI(b,near_(b),dt,f.heavy,f.knees)}
  if((net.bt=(net.bt||0)-dt)<=0){net.bt=.12;send({t:'bp',b:bots.map(b=>[b.id,+b.x.toFixed(2),+b.z.toFixed(2),+(b.yaw%6.2832).toFixed(1),b.duck?1:0,+b.mv.toFixed(1)])})}};
const giggle=c=>{const a=Math.atan2(c.x-me.x,-(c.z-me.z))+yaw,p=Math.sin(a);[700,880,700,940].forEach((f,i)=>setTimeout(()=>beep(f,.09,.16,p),i*90));say(`A giggle ${Math.abs(p)<.4?(Math.cos(a)>0?'ahead of you':'behind you'):p>0?'to your right':'to your left'}`)};
function tag(c,by){if(c.out)return;turned(c);c.l.visible=true;c.finds=0;if(by)by.finds++;beep(780,.2,.2);const n=S.cs.filter(q=>!q.out).length;say(`${by?by.name+' found':'Found'} ${c.name}! ${n?n+' left':''}`);if(!n)setTimeout(()=>{if(S.v==='seek')finish()},900)}
function shoot(sx,sy){if(fx.swap)return;if(fx.butter){say('Butter gloves! They slipped away');return beep(170,.08,.08)}let b=null,bd=1e9,far=false;const reach=fx.net?R0.NET_REACH:R0.REACH;for(const c of S.cs){if(c.out)continue;const d=Math.hypot(c.x-me.x,c.z-me.z);if(d>16||!sees(eye(),1.5,c))continue;v3.set(c.x,(c.y||0)+tall(c)*.55,c.z).project(cam);if(v3.z>1)continue;const px=(v3.x+1)/2*innerWidth,py=(1-v3.y)/2*innerHeight,q=Math.hypot(px-sx,py-sy);if(q<Math.max(44,innerHeight*.9/d)&&q<bd){if(d>reach){far=true;continue}b=c;bd=q}}if(b)S.v==='oseek'?send({t:'catch',id:b.id}):tag(b);else{beep(170,.08,.08);if(far)say('Too far away. Get closer')}}
/* ---- each frame ---- */
function step(dt){
  if(net&&net.at&&$('cdn'))$('cdn').textContent=toGo();
  if(PLAY[S.v])fxStep(dt);
  if(PLAY[S.v]&&me){
    const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ky=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);let x=joy[0]+kx,y=joy[1]+ky;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
    const v=speed();if(fx.dizzy){x=-x;y=-y}const dx=(Math.cos(yaw)*x-Math.sin(yaw)*y),dz=(-Math.sin(yaw)*x-Math.cos(yaw)*y);
    hop-=dt;if(hop>0&&me.gt>0&&!stuck()){hop=0;me.gt=0;me.vy=7.5;beep(420,.08,.06)}gravity(me,dt);
    if(l>.08){walk(me,dx*v*dt,dz*v*dt);me.mv=v*Math.min(1,l);if(!seeking())turn(me,Math.atan2(-dx,-dz),dt*12)}else{me.mv=0;if(run&&!keyed&&(S.idle=(S.idle||0)+dt)>.5){S.idle=0;setRun(false)}}if(l>.08)S.idle=0;staStep(dt,l>.08)}
  if(S.v==='hide'){S.t+=dt;const s=Math.min(COUNT,S.t|0);if(s!==S.sec){S.sec=s;num(s,s>=35);if(s)beep(s>=35?660:440);if(s>=COUNT)return S.solo?hunt():hid()}}
  if(S.v==='ohide'||S.v==='oseek'||S.v==='ocount')netStep(dt);
  const was=S.left;
  if(S.v==='seek'||S.v==='hunted'){S.left-=dt;const s=Math.max(0,Math.ceil(S.left));if(s!==S.sec){S.sec=s;num(s,s<=10);if(s<=10)beep(600)}if(S.left<=0)return finish(true)}
  if(S.v==='seek'){
    if(crossed(R0.POWER_EVERY,was)){const k=R0.rollPower();fxOn(k);if(k==='freeze')for(const c of S.cs)if(Math.hypot(c.x-me.x,c.z-me.z)<R0.FREEZE_R)c.frz=R0.POWERS.freeze.t}
    if(crossed(R0.CURSE_EVERY,was))for(const c of S.cs){const k=R0.rollCurse();c.cu=k&&!c.out?{k,t:R0.CURSES[k].t}:null;if(k==='squeak'&&!c.out)giggle(c)}
    for(const c of S.cs){if(c.out){if(c.frz>0){c.frz-=dt;c.mv=0}else seekAI(c,{slow:1},dt,t=>tag(t,c));continue}
      if(c.cu&&(c.cu.t-=dt)<=0)c.cu=null;c.frz=Math.max(0,c.frz-dt);const k=c.cu&&c.cu.k,st=c.frz>0||k==='gum';c.big=k==='head';c.shine=k==='glow'||k==='squeak';if(k==='knees')c.duck=false;
      if(!fx.butter&&Math.hypot(c.x-me.x,c.z-me.z)<1.25){tag(c);continue}
      if(!S.solo)continue; // on a shared screen the hiders have put the phone down, so they stay where they are
      c.mark=R0.stay(c.an,c,dt,st);if(st){c.mv=0;continue}
      hideAI(c,S.cs.filter(q=>q.out).reduce((m,q)=>Math.hypot(q.x-c.x,q.z-c.z)<Math.hypot(m.x-c.x,m.z-c.z)?q:m,me),dt,k==='heavy',k==='knees')}
    if((noteT-=dt)<0){noteT=11;const h=S.cs.filter(c=>!c.out);if(h.length)giggle(h[Math.random()*h.length|0])}}
  if(S.v==='hunted'){const sp=S.sp;for(const k in sp)if((sp[k]-=dt)<=0)delete sp[k];
    if(crossed(R0.POWER_EVERY,was)){const k=R0.rollPower();sp[k]=R0.POWERS[k].t;say(`She got: ${R0.POWERS[k].n}`);if(k==='freeze'&&Math.hypot(me.x-sid.x,me.z-sid.z)<R0.FREEZE_R)fxOn('frozen',R0.POWERS.freeze.t)}
    if(crossed(R0.CURSE_EVERY,was))fxOn(R0.rollCurse());
    me.big=!!fx.head;nag(S.an,R0.stay(S.an,me,dt,stuck()));
    const vm=(sp.boots?1.25:1)*(sp.lead?.5:1)*(sp.dizzy?.5:1);
    if((me.mark||fx.glow||fx.squeak||sp.xray)&&!sp.dizzy&&!S.seen&&(S.re=(S.re||0)-dt)<=0){S.re=1.5;sid.way=path(sid,me)}
    const d=Math.hypot(me.x-sid.x,me.z-sid.z),a=Math.atan2(-(me.x-sid.x),-(me.z-sid.z));let f=Math.abs(Math.atan2(Math.sin(a-sid.yaw),Math.cos(a-sid.yaw)));
    const vis=!sp.dizzy&&d<(sp.fog?4:9)&&(f<1||d<1.8)&&sees(sid,1.5,me);
    if(vis){if(!S.seen){beep(300,.3,.25);say('She sees you. Run!')}S.seen=1.5}else if(S.seen>0&&(S.seen-=dt)<=0){S.seen=0;say('You lost her. Hide!')}
    if(S.seen>0){S.re=(S.re||0)-dt;if(S.re<=0||!sid.way.length){S.re=.35;sid.way=vis&&d<3?[{x:me.x,z:me.z}]:path(sid,me)}follow(sid,4.5*vm,dt);if(d<(sp.net?4:me.y>.8?3:1.15)&&vis&&!sp.butter)return finish(false)}
    else{if(d<(me.mv>6?7:3.5)&&me.mv>3&&!S.heard){S.heard=5;say('She heard you running');sid.way=path(sid,{x:me.x+Math.random()*4-2,z:me.z+Math.random()*4-2})}if(S.heard>0&&(S.heard-=dt)<0)S.heard=0;
      if(sid.way.length)follow(sid,3.7*vm,dt);else{sid.mv=0;S.look-=dt;sid.yaw+=dt*3.2;if(S.look<=0){S.look=1.3;S.pool.sort((p,q)=>Math.hypot(p.x-sid.x,p.z-sid.z)*(.6+Math.random())-Math.hypot(q.x-sid.x,q.z-sid.z)*(.6+Math.random()));let t=S.pool.shift();if(Math.random()<.18){const n=shuf(S.pool).find(p=>Math.hypot(p.x-me.x,p.z-me.z)<13);if(n)t=n}if(!S.pool.length)S.pool=spots(170,3);if(t)sid.way=path(sid,t)}}}}
  pins();for(const p of ppl)anim(p,dt)}
function view(dt){
  if(PLAY[S.v]&&me){const cp=Math.cos(pit);
    if(seeking()){cam.position.set(me.x,1.5+(me.y||0)+Math.sin(performance.now()/95)*.035*Math.min(1,me.mv),me.z);cam.rotation.set(pit,yaw,fx.dizzy&&!still?Math.sin(performance.now()/300)*.16:0,'YXZ')}
    else{const ty=(me.duck?1:1.55)+(me.y||0),bx=Math.sin(yaw)*cp,by=-Math.sin(pit),bz=Math.cos(yaw)*cp;let L=0;for(;L<5.2;L+=.2){const x=me.x+bx*L,y=ty+by*L+.2,z=me.z+bz*L;if(Math.abs(x)>HF-.4&&SETS[curKey].half||Math.abs(z)>HF-.4&&SETS[curKey].half||y<.35||CO.some(c=>!c.soft&&y<c.h+.15&&y>c.y&&near(c,x,z)[2]<.2))break}L=Math.max(.9,L-.2);
      cam.position.set(me.x+bx*L,Math.max(.4,ty+by*L+.2),me.z+bz*L);cam.rotation.set(pit,yaw,0,'YXZ')}}
  else{if(S.v==='end'||S.v==='oend')for(const p of ppl)p.l.scale.set(6.5,1.6,1);orb+=dt*.09;const up=S.v==='end'||S.v==='win'||S.v==='oend'||S.v==='owin',R=up?(SETS[curKey].half?20:38):SETS[curKey].half?14:19,wide=innerWidth>innerHeight;cam.position.set(Math.sin(orb)*R,up?(SETS[curKey].half?22:36):SETS[curKey].half?8:13,Math.cos(orb)*R);cam.lookAt(0,wide?-1:-3.5,0)}
  if(!PLAY[S.v]&&innerWidth>=900)cam.setViewOffset(innerWidth,innerHeight,-250,0,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset();
  rend.render(scene,cam)}
let lt=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loop=t=>{const dt=Math.min(.1,(t-lt)/1000||0);lt=t;for(let k=dt;k>0;k-=.034)step(Math.min(k,.034));view(still?0:dt);requestAnimationFrame(loop)};
const size=()=>{const w=innerWidth,h=innerHeight;rend.setPixelRatio(Math.min(devicePixelRatio||1,1.75));rend.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:60;cam.updateProjectionMatrix()};
addEventListener('resize',size);
/* ---- controls ---- */
const stickUI=()=>$('stick').firstElementChild.style.transform=`translate(${joy[0]*38}px,${-joy[1]*38}px)`;
const pt=new Map;
const grab=()=>{try{const q=cv.requestPointerLock();q&&q.catch&&q.catch(()=>{})}catch{}};
const look=(dx,dy)=>{yaw-=dx;pit=Math.max(-1.1,Math.min(seeking()?.9:.35,pit-dy))};
document.addEventListener('pointerlockchange',ctl);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&PLAY[S.v]&&Math.abs(e.movementX)<300)look(e.movementX*.0026,e.movementY*.0022)});
cv.addEventListener('click',()=>{if(!PLAY[S.v]||!keyed)return;if(document.pointerLockElement!==cv)grab()});
cv.addEventListener('pointerdown',e=>{if(!PLAY[S.v])return;setKeyed(e.pointerType==='mouse');if(document.pointerLockElement===cv){if(seeking())main();return}try{cv.setPointerCapture(e.pointerId)}catch{}const st=e.pointerType!=='mouse'&&e.clientX<innerWidth*.46&&![...pt.values()].some(p=>p.st);pt.set(e.pointerId,{st,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:performance.now(),far:0})});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.far=Math.max(p.far,Math.hypot(e.clientX-p.ox,e.clientY-p.oy));
  if(p.st){let x=(e.clientX-p.ox)/52,y=-(e.clientY-p.oy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy=[x,y];stickUI()}
  else look(dx*.0062,dy*.005);p.x=e.clientX;p.y=e.clientY});
const up=e=>{const p=pt.get(e.pointerId);if(!p)return;pt.delete(e.pointerId);if(p.st){joy=[0,0];stickUI()}if(e.type==='pointerup'&&p.far<10&&performance.now()-p.t<320&&seeking())shoot(e.clientX,e.clientY)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const duck=()=>{if(me&&!seeking()){if(fx.knees&&!me.duck)return say('Stiff knees! You can\'t duck');me.duck=!me.duck;$('duck').setAttribute('aria-pressed',me.duck);$('duck').textContent=me.duck?'Stand':'Duck'}};
const main=()=>seeking()?shoot(innerWidth/2,innerHeight/2):S.v==='hide'&&!$('main').hidden&&hid();
const press=(id,down,up)=>{const b=$(id);let x,y,t=0,on=false;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setKeyed(e.pointerType==='mouse');try{b.setPointerCapture(e.pointerId)}catch{}x=e.clientX;y=e.clientY;t=performance.now();on=true;b.classList.add('dn');down()});
  b.addEventListener('pointermove',e=>{if(!on||e.pointerType==='mouse')return;look((e.clientX-x)*.0062,(e.clientY-y)*.005);x=e.clientX;y=e.clientY});
  const end=()=>{if(!on)return;on=false;b.classList.remove('dn');up&&up(performance.now()-t)};b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('click',e=>{if(!e.detail&&e.pointerType!=='touch'&&performance.now()-t>800)down()})}; // keyboard and screen readers
press('duck',duck);press('jump',jump);press('main',()=>main());
/* tap Sprint to switch it on or off, or hold it for as long as you want to sprint */
let was=false;press('run',()=>{was=run;setRun(true)},ms=>{if(was||ms>350)setRun(false)});
addEventListener('keydown',e=>{if(!PLAY[S.v]||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();if(e.repeat)return;keys[k]=1;setKeyed(true);if(k==='enter'&&S.v==='hide'&&e.target.tagName!=='BUTTON')main();if(k==='c')duck();if(k==='shift')setRun(true);if(k===' ')jump();if((k==='e'||k==='f')&&seeking())main()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete keys[k];if(k==='shift')setRun(false)});addEventListener('blur',()=>keys={});
const go0=go;const resetDuck=new MutationObserver(()=>{$('duck').textContent=me&&me.duck?'Stand':'Duck';$('duck').setAttribute('aria-pressed',!!(me&&me.duck))});resetDuck.observe($('act'),{attributes:true,attributeFilter:['hidden']});
let sure=0;$('hm').onclick=()=>{if(net&&S.v!=='lobby'&&S.v!=='owin'&&performance.now()-sure>3000){sure=performance.now();$('hm').textContent='Leave party?';setTimeout(()=>$('hm').textContent='Home',3000);return}$('hm').textContent='Home';leave();history.replaceState(null,'','/');S={v:'home'};go({})};
const invited=()=>{const c=/^#join-([A-Z]{5})$/i.exec(location.hash);if(c&&!net){S={v:'online',code:c[1].toUpperCase()};go({});return true}};addEventListener('hashchange',invited);
build('jungle');size();invited()||go({});requestAnimationFrame(loop);
}}
