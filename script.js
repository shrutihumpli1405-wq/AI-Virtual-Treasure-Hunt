const C=[
['The gatehouse','I have keys but open no locks. I have space but no room. What am I?','keyboard','You are probably near one if you are using a computer.'],
['The wizard’s tower','Decode this: 01001011 01000101 01011001','key','It is binary. Each group of eight is one letter.'],
['The royal library','Each letter has been moved three places forward: PDS','map','Move each letter three places back in the alphabet.'],
['The dungeon passage','The more you take, the more you leave behind. What are they?','footsteps','Think about walking on a dusty floor.'],
['The treasure room','Unscramble the word on the door: SURETREA','treasure','It is what every hunter is after.']];
const app=document.getElementById('app');
let n,score,hints,start,used,tick;
let best=0;try{best=+localStorage.getItem('vaultBest')||0}catch(e){}
const clock=()=>{const s=Math.floor((Date.now()-start)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function move(step){
document.getElementById('hero').style.transform=`translateX(${50+step*55}px)`;
document.getElementById('lid').style.transform=step===5?'translateY(-12px)':'none';
}
function home(){
move(0);
app.innerHTML=`<h1>The Castle Treasure</h1><p>A king hid his treasure deep inside this castle. Solve five puzzles to lead the explorer to it.</p><div class="card">Each solved clue earns 100 points. Each hint costs 20.${best?`<br>Your best score: ${best}`:''}</div><button id="go">Start the hunt</button>`;
document.getElementById('go').onclick=()=>{n=0;score=0;hints=0;start=Date.now();play()};
}
function play(){
clearInterval(tick);used=false;move(n);
const [t,q]=C[n];
app.innerHTML=`<div class="path" aria-label="${n} of 5 solved">${C.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><div class="stats"><span>Score ${score}</span><span>Time <b id="t">${clock()}</b></span></div><h2>${t}</h2><div class="card clue" id="card">${q}</div><form id="f"><input id="a" aria-label="Your answer" placeholder="Type your answer" autocomplete="off" required><button>Check answer</button><button type="button" class="alt" id="h">Show hint (−20)</button></form><p id="msg" role="status"></p>`;
tick=setInterval(()=>document.getElementById('t').textContent=clock(),1000);
const msg=document.getElementById('msg'),card=document.getElementById('card');
document.getElementById('h').onclick=e=>{if(!used){used=true;hints++;msg.textContent=C[n][3];e.target.disabled=true}};
document.getElementById('f').onsubmit=e=>{
e.preventDefault();
if(document.getElementById('a').value.trim().toLowerCase()===C[n][2]){
score+=used?80:100;n++;n<5?play():win();
}else{msg.textContent='Not that one. Try again or take a hint.';card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake')}
};
}
function win(){
clearInterval(tick);move(5);const time=clock();
best=Math.max(best,score);try{localStorage.setItem('vaultBest',best)}catch(e){}
app.innerHTML=`<h1>The treasure is yours</h1><div class="card"><p class="clue">The explorer opened the king’s chest.</p>Score: ${score} of 500<br>Time: ${time}<br>Hints used: ${hints}</div><button id="again">Play again</button>`;
document.getElementById('again').onclick=home;
}
home();
