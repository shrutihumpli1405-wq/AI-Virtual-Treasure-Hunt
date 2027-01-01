// [place name, riddle, answer, hint, x, z]
const C=[
['The barrels','What has hands but cannot clap?','clock','It tells you something all day.',-13,8],
['The old well','Decode: 01000111 01000101 01001101','gem','Binary: eight digits make one letter.',11,5],
['The hay cart','Each letter moved three places forward: JROG','gold','Move each letter three places back.',-10,-9],
['The royal banner','What gets wetter the more it dries?','towel','Think about after a bath.',13,-10],
['The treasure chest','Unscramble the word on the lock: NORCW','crown','A king wears it.',0,-15]];
const spots=C.slice(0,4).map(c=>[c[0],c[4],c[5]]);
// new search order each game
function shuffle(){
  const s=[...spots].sort(()=>Math.random()-.5);
  s.forEach((p,i)=>{C[i][0]=p[0];C[i][4]=p[1];C[i][5]=p[2]});
}

const scene=new THREE.Scene();
scene.background=new THREE.Color(0xd9805f);
scene.fog=new THREE.Fog(0xd9805f,30,70);
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,200);
const view=new THREE.WebGLRenderer({antialias:true});
view.setSize(innerWidth,innerHeight);
view.shadowMap.enabled=true;
document.body.prepend(view.domElement);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();view.setSize(innerWidth,innerHeight)};
scene.add(new THREE.HemisphereLight(0xffd9b3,0x3a3a2a,.8));
const moon=new THREE.DirectionalLight(0xfff1d0,.8);
moon.position.set(15,30,10);moon.castShadow=true;
Object.assign(moon.shadow.camera,{left:-25,right:25,top:25,bottom:-25});
scene.add(moon);

function mesh(geo,color,x,y,z,parent=scene){
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color}));
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
const box=(w,h,d,c,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,p);
const cyl=(a,b,h,c,x,y,z,p,s=16)=>mesh(new THREE.CylinderGeometry(a,b,h,s),c,x,y,z,p);

// castle
box(60,1,60,0x4a5240,0,-.5,0);
const stone=0x808691;
box(40,6,1,stone,0,3,-20);box(1,6,40,stone,-20,3,0);box(1,6,40,stone,20,3,0);
box(16,6,1,stone,-12,3,20);box(16,6,1,stone,12,3,20);
for(let i=-18;i<=18;i+=3){box(1.4,1,1,stone,i,6.5,-20);box(1,1,1.4,stone,-20,6.5,i);box(1,1,1.4,stone,20,6.5,i)}
for(const x of[-20,20])for(const z of[-20,20]){
  cyl(2.5,2.8,10,0x6b7280,x,5,z);
  cyl(0,3.3,4,0x8b2e2e,x,12,z);
}
box(5,9,5,0x6b7280,-6,4.5,-22);box(5,9,5,0x6b7280,6,4.5,-22);box(8,12,4,stone,0,6,-23);
for(const x of[-5,5,-12,12]){const f=cyl(.15,.35,.8,0xffa833,x,4,-19.3);f.material.emissive.set(0xff7700)}

// trees and path
for(const[x,z]of[[-16,16],[16,15],[-16,-3],[16,2],[8,16],[-7,15]]){cyl(.3,.4,2,0x5a3a1a,x,1,z);cyl(0,1.5,3,0x2f5d34,x,3.4,z)}
box(3,.05,34,0x9a8a6a,0,.03,2);

// places to search
for(const[x,z]of[[-14,8],[-13.5,9.3],[-12.5,8.2]])cyl(.6,.6,1.4,0x8a5a2b,x,.7,z);
cyl(1.2,1.2,1,stone,11,.5,5);box(.2,2.5,.2,0x5a3a1a,10,1.8,5);box(.2,2.5,.2,0x5a3a1a,12,1.8,5);cyl(0,1.8,1,0x8b2e2e,11,3.5,5);
box(2.6,.7,1.6,0x8a5a2b,-10,.9,-9);box(2.2,.8,1.3,0xd9b44a,-10,1.6,-9);
for(const x of[-11,-9])cyl(.6,.6,.2,0x3b2a1a,x,.6,-8).rotation.x=Math.PI/2;
box(.2,5,.2,0x5a3a1a,13,2.5,-10);box(1.8,2.4,.1,0x8b2e2e,14,3.5,-10);
box(2,1.1,1.3,0x8a5a2b,0,.55,-15);
const lid=new THREE.Group();lid.position.set(0,1.1,-15.65);scene.add(lid);
box(2,.4,1.3,0xa8702f,0,.2,.65,lid);box(.3,.45,1.35,0xd9ad52,0,.2,.65,lid);
const gold=cyl(.8,.8,.2,0xffd34d,0,1.12,-15);gold.material.emissive.set(0x996600);gold.visible=false;

// explorer
const hero=new THREE.Group();scene.add(hero);
box(.8,1,.5,0x2f7f73,0,1.25,0,hero);
mesh(new THREE.SphereGeometry(.35,16,12),0xe8b98a,0,2.1,0,hero);
cyl(.6,.6,.08,0x8a5a2b,0,2.35,0,hero);cyl(.3,.35,.35,0x8a5a2b,0,2.55,0,hero);
box(.6,.7,.3,0x6b4423,0,1.3,-.4,hero);
const legs=[-.22,.22].map(x=>box(.28,.8,.3,0x2b2b3a,x,.4,0,hero));
const lamp=new THREE.PointLight(0xffb347,1.2,10);lamp.position.set(.7,1.6,.5);hero.add(lamp);

const ring=mesh(new THREE.TorusGeometry(1.8,.08,8,40),0xffd34d,0,.1,0);
ring.rotation.x=Math.PI/2;ring.material.emissive.set(0xffaa00);

// game
const hud=document.getElementById('hud'),panel=document.getElementById('panel'),keys={};
let n,score,start,used,open,end;
function show(html){open=true;for(const k in keys)keys[k]=false;panel.innerHTML=html;panel.style.display='block'}
function hide(){open=false;panel.style.display='none'}
function intro(){
  shuffle();n=0;score=0;start=0;end=0;gold.visible=false;lid.rotation.x=0;hero.position.set(0,0,15);hero.rotation.y=Math.PI;
  show('<h2>The Castle Treasure</h2><p>Search the courtyard for five hidden clues. Walk with the arrow keys, WASD or the on-screen buttons. A golden ring appears when you are close.</p><button id="go">Start searching</button>');
  document.getElementById('go').onclick=()=>{start=Date.now();hide()};
}
function clue(){
  const[t,q,a,h]=C[n];used=false;
  show(`<h2>${t}</h2><p>${q}</p><form id="f"><input id="a" aria-label="Your answer" autocomplete="off" required><button>Check answer</button><button type="button" id="h">Show hint (−20)</button></form><p id="msg" role="status"></p>`);
  const msg=document.getElementById('msg');
  document.getElementById('h').onclick=()=>{used=true;msg.textContent=h};
  document.getElementById('f').onsubmit=e=>{
    e.preventDefault();
    if(document.getElementById('a').value.trim().toLowerCase()!==a){msg.textContent='Not that one. Try again.';return}
    score+=used?80:100;n++;
    if(n<C.length){hide();return}
    end=Date.now();gold.visible=true;lid.rotation.x=-1.9;
    show(`<h2>You found the treasure</h2><p>Score: ${score} of 500<br>Time: ${Math.round((end-start)/1000)} seconds</p><button id="again">Play again</button>`);
    document.getElementById('again').onclick=intro;
  };
}
addEventListener('keydown',e=>{if(!open)keys[e.key.toLowerCase()]=true});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
for(const b of document.querySelectorAll('#pad button')){
  b.onpointerdown=()=>{if(!open)keys[b.dataset.k]=true};
  b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=false;
}
const clock=new THREE.Clock();
function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(clock.getDelta(),.05),p=hero.position;
  const dx=!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft);
  const dz=!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup);
  const moving=(dx||dz)&&!open;
  if(moving){
    const l=Math.hypot(dx,dz);
    p.x=THREE.MathUtils.clamp(p.x+dx/l*7*dt,-18.5,18.5);
    p.z=THREE.MathUtils.clamp(p.z+dz/l*7*dt,-18.5,18.5);
    hero.rotation.y=Math.atan2(dx,dz);
  }
  legs.forEach((g,i)=>g.rotation.x=moving?Math.sin(Date.now()/90+i*Math.PI)*.6:0);
  let text='Treasure found';
  if(n<C.length){
    const[name,,,,x,z]=C[n],d=Math.hypot(p.x-x,p.z-z);
    ring.position.set(x,.1,z);ring.visible=d<7;
    text=`Clue ${n+1} of 5. Search for ${name.toLowerCase()}: ${d<7?'hot':d<14?'warm':'cold'}. Score ${score}`;
    // open once on arrival; walking away and back is not needed after solving
    if(!open&&start&&d<2.2)clue();
  }else ring.visible=false;
  if(hud.textContent!==text)hud.textContent=text;
  cam.position.set(p.x,9,p.z+11);cam.lookAt(p.x,1,p.z-2);
  view.render(scene,cam);
}
intro();loop();
