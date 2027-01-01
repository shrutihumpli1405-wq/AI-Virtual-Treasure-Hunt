// Paste your Cloudflare Worker address between the quotes
const HINT_URL='';

async function askAI(riddle,answer,stored,guess){
  const msg=document.getElementById('msg');
  if(!HINT_URL){msg.textContent='AI not connected. Saved hint: '+stored;return}
  msg.textContent='The AI is thinking…';
  try{
    const r=await fetch(HINT_URL,{method:'POST',body:JSON.stringify({riddle,answer,guess})});
    if(!r.ok)throw 0;
    const {hint}=await r.json();
    if(!hint||hint.toLowerCase().includes(answer))throw 0; // never reveal the answer
    msg.textContent='AI: '+hint;
  }catch(e){msg.textContent='AI unavailable. Saved hint: '+stored}
}

// Hand control: MediaPipe finds the index fingertip. Hold still to walk there.
const cam=document.createElement('button'),video=document.createElement('video'),dot=document.createElement('div');
cam.textContent='✋ Hand control';cam.id='cam';dot.id='dot';video.muted=true;video.playsInline=true;
document.body.append(cam,video,dot);
cam.onclick=async()=>{
  cam.disabled=true;cam.textContent='Loading…';
  try{
    const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    const {FilesetResolver,HandLandmarker}=await import(base+'/vision_bundle.mjs');
    const model=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
      baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},
      runningMode:'VIDEO',numHands:1});
    video.srcObject=await navigator.mediaDevices.getUserMedia({video:true});
    await video.play();video.style.display='block';
    cam.textContent='Point and hold still';
    const world=document.getElementById('world');
    const scale=v=>Math.min(1,Math.max(0,(v-.2)/.6));
    let ax=0,ay=0,since=0,done=false;
    const loop=()=>{
      const tip=model.detectForVideo(video,performance.now()).landmarks[0]?.[8];
      dot.style.display=tip?'block':'none';
      if(tip){
        const r=world.getBoundingClientRect();
        const x=r.left+scale(1-tip.x)*r.width,y=r.top+scale(tip.y)*r.height;
        dot.style.left=x+'px';dot.style.top=y+'px';
        if(Math.hypot(x-ax,y-ay)>30){ax=x;ay=y;since=Date.now();done=false}
        else if(!done&&Date.now()-since>1500){done=true;world.onclick({clientX:x,clientY:y})}
      }
      requestAnimationFrame(loop);
    };
    loop();
  }catch(e){cam.textContent='Camera failed. Try again';cam.disabled=false}
};
