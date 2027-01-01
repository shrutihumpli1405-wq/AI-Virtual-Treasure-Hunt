// [place, riddle, answer, hint, x%, y%]  x and y are positions on the picture
const C=[ // [place, x%, y%]
['the stone bridge',66,80],['the castle gate',43,66],['the left watchtower',16,46],['the tall round tower',66,28],['the blue-roofed keep',37,33]];
// ===== AI: adaptive difficulty (online logistic model) =====
// Q[place] = [easy, medium, hard], each is [riddle, answer, hint]
const Q=[
[['I have four legs but cannot walk. You eat on me.','table','It is furniture.'],['What has hands but cannot clap?','clock','It tells the time.'],['The more you take, the more you leave behind. What are they?','footsteps','Think about walking.']],
[['Unscramble: YEK','key','It opens a lock.'],['Decode: 01000111 01000101 01001101','gem','Eight digits make one letter.'],['Decode: 01000110 01001100 01000001 01000111','flag','Eight digits make one letter.']],
[['Each letter moved one place forward: HPME','gold','Move each letter one place back.'],['Each letter moved three places forward: JROG','gold','Move each letter three places back.'],['Each letter moved seven places forward: ZDVYK','sword','Move each letter seven places back.']],
[['What is full of holes but still holds water?','sponge','You wash with it.'],['What gets wetter the more it dries?','towel','Think about after a bath.'],['I speak without a mouth and hear without ears. What am I?','echo','Shout in a cave.']],
[['Unscramble: GNIK','king','He rules the castle.'],['Unscramble: NORCW','crown','A king wears it.'],['Unscramble: EAUERSTR','treasure','Every hunter wants it.']]];
const LEVELS=['Easy','Medium','Hard'];
let skill=0; // the model's estimate of the player, starts average
// chance of success = sigmoid(skill - difficulty); difficulty is -1, 0 or 1
const predict=d=>1/(1+Math.exp(d-skill));
const chooseLevel=()=>skill<-0.4?0:skill>0.4?2:1;
// learn: move skill by the gap between what happened and what was predicted
function learn(level,wrong,hint){
  const result=Math.max(0,1-0.3*wrong-(hint?0.4:0));
  skill+=1.5*(result-predict(level-1));
}
const $=id=>document.getElementById(id);
const hud=$('hud'),hero=$('hero'),panel=$('panel'),world=$('world');
let n,score,used,busy;
function place(x,y){
  hero.style.left=x+'%';hero.style.top=y+'%';
  hero.style.width=(4+y*.07)+'%'; // smaller when farther away
}
function show(html){busy=true;panel.innerHTML=html;panel.style.display='block'}
function hide(){busy=false;panel.style.display='none'}
const say=extra=>hud.textContent=`Clue ${n+1} of 5: search ${C[n][0]}. Score ${score}. ${extra}`;
function intro(){
  n=0;score=0;skill=0;$('chest').style.display='none';place(85,97);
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
    const d=Math.hypot(x-C[n][1],(y-C[n][2])*1.4);
    if(d<10)clue();else say(d<25?'You are very close.':'Not here yet.');
  },1200);
};
function clue(){
  const level=chooseLevel(),[q,a,h]=Q[n][level];let wrong=0;used=false;
  show(`<small>AI picked: ${LEVELS[level]} (predicted success ${Math.round(predict(level-1)*100)}%)</small><p>${q}</p><form id="f"><input id="a" aria-label="Your answer" autocomplete="off" required><button>Check answer</button><button type="button" id="h">Hint (−20)</button><button type="button" id="ask">Ask the AI wizard (−20)</button></form><p id="msg"></p>`);
  $('h').onclick=()=>{used=true;$('msg').textContent=h};
  $('ask').onclick=()=>{used=true;askAI(q,a,h,$('a').value)};
  $('f').onsubmit=e=>{
    e.preventDefault();
    if($('a').value.trim().toLowerCase()!==a){wrong++;$('msg').textContent='Not that one. Try again.';return}
    learn(level,wrong,used);score+=used?80:100;n++;
    if(n<C.length){hide();say('Well done!');return}
    $('chest').style.display='block';hud.textContent='Treasure found!';
    show(`<h2>The treasure is yours</h2><p>Score: ${score} of 500</p><button id="again">Play again</button>`);
    $('again').onclick=intro;
  };
}
intro();
