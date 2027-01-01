// [place, riddle, answer, hint, x%, y%]  x and y are positions on the picture
const C=[
['the stone bridge','What has hands but cannot clap?','clock','It tells the time.',66,80],
['the castle gate','Decode: 01000111 01000101 01001101','gem','Binary: eight digits make one letter.',43,66],
['the left watchtower','Each letter moved three places forward: JROG','gold','Move each letter three places back.',16,46],
['the tall round tower','What gets wetter the more it dries?','towel','Think about after a bath.',66,28],
['the blue-roofed keep','Unscramble: NORCW','crown','A king wears it.',37,33]];
const $=id=>document.getElementById(id);
const hud=$('hud'),hero=$('hero'),panel=$('panel'),world=$('world');
let n,score,used,busy;
function place(x,y){
  hero.style.left=x+'%';hero.style.top=y+'%';
  hero.scrollIntoView({block:'center',behavior:'smooth'});
  hero.style.width=(4+y*.07)+'%'; // smaller when farther away
}
function show(html){busy=true;panel.innerHTML=html;panel.style.display='block'}
function hide(){busy=false;panel.style.display='none'}
const say=extra=>hud.textContent=`Clue ${n+1} of 5: search ${C[n][0]}. Score ${score}. ${extra}`;
function intro(){
  n=0;score=0;$('chest').style.display='none';place(85,97);
  show('<h2>The Castle Treasure</h2><p>Tap the picture to move your explorer. Search each place to uncover five clues and the treasure.</p><button id="go">Enter the castle</button>');
  $('go').onclick=e=>{e.stopPropagation();hide();say('Tap to walk.')};
}
world.onclick=e=>{
  if(busy)return;
  const r=world.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
  place(x,y);busy=true;hero.classList.add('walk');
  setTimeout(()=>{
    busy=false;hero.classList.remove('walk');
    const d=Math.hypot(x-C[n][4],(y-C[n][5])*1.4);
    if(d<10)clue();else say(d<25?'You are very close.':'Not here yet.');
  },1200);
};
function clue(){
  const[,q,a,h]=C[n];used=false;
  show(`<p>${q}</p><form id="f"><input id="a" aria-label="Your answer" autocomplete="off" required><button>Check answer</button><button type="button" id="h">Hint (−20)</button></form><p id="msg"></p>`);
  $('h').onclick=()=>{used=true;$('msg').textContent=h};
  $('f').onsubmit=e=>{
    e.preventDefault();
    if($('a').value.trim().toLowerCase()!==a){$('msg').textContent='Not that one. Try again.';return}
    score+=used?80:100;n++;
    if(n<C.length){hide();say('Well done!');return}
    $('chest').style.display='block';hud.textContent='Treasure found!';
    show(`<h2>The treasure is yours</h2><p>Score: ${score} of 500</p><button id="again">Play again</button>`);
    $('again').onclick=intro;
  };
}
intro();
